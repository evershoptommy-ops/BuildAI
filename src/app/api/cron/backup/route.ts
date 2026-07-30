import { NextResponse } from 'next/server'
import { Resend } from 'resend'
import { adminClient } from '@/lib/adminApi'

// Nachtelijke database-back-up (Vercel Cron).
// Het gratis Supabase-plan maakt géén back-ups. Deze route exporteert de drie
// data-tabellen naar JSON en mailt die off-site naar de eigenaar (buiten
// Supabase), zodat er altijd een herstelpunt is. Terugzetten kan met het
// tegenoverliggende importscript (zie scripts/restore-backup.mjs).
//
// Beveiliging: Vercel Cron stuurt automatisch `Authorization: Bearer <CRON_SECRET>`
// mee zodra de env-var CRON_SECRET gezet is. Zonder geldige sleutel: 401.
//
// Configuratie (eenmalig): CRON_SECRET in Vercel + de crons-regel in vercel.json.

export const dynamic = 'force-dynamic'
export const maxDuration = 60

// De tabellen die we back-uppen. user_purchases is het belangrijkst (aankopen);
// user_progress en user_streaks zijn leergegevens.
const TABELLEN = ['user_purchases', 'user_progress', 'user_streaks'] as const

// Haalt álle rijen op, in blokken van 1000, zodat de back-up niet stilletjes
// afkapt op de standaardlimiet van de Supabase-client.
async function haalAlleRijen(db: ReturnType<typeof adminClient>, tabel: string) {
  const rijen: unknown[] = []
  const blok = 1000
  for (let start = 0; ; start += blok) {
    const { data, error } = await db.from(tabel).select('*').range(start, start + blok - 1)
    if (error) throw new Error(`${tabel}: ${error.message}`)
    if (!data || data.length === 0) break
    rijen.push(...data)
    if (data.length < blok) break
  }
  return rijen
}

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET
  if (!secret) {
    console.error('CRON_SECRET niet geconfigureerd')
    return NextResponse.json({ error: 'Cron niet geconfigureerd', code: 'not_configured' }, { status: 503 })
  }
  if (req.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'Unauthorized', code: 'unauthorized' }, { status: 401 })
  }

  if (!process.env.RESEND_API_KEY) {
    console.error('Back-up mislukt: RESEND_API_KEY ontbreekt')
    return NextResponse.json({ error: 'Mail niet geconfigureerd', code: 'no_mailer' }, { status: 503 })
  }

  let snapshot: Record<string, unknown>
  const tellingen: Record<string, number> = {}
  try {
    const db = adminClient()
    const data: Record<string, unknown[]> = {}
    for (const tabel of TABELLEN) {
      const rijen = await haalAlleRijen(db, tabel)
      data[tabel] = rijen
      tellingen[tabel] = rijen.length
    }
    snapshot = { exported_at: new Date().toISOString(), tables: data }
  } catch (e) {
    console.error('Back-up: ophalen mislukt:', e instanceof Error ? e.message : e)
    return NextResponse.json({ error: 'Export mislukt', code: 'export_failed' }, { status: 500 })
  }

  const datum = new Date().toISOString().slice(0, 10)
  const bestandsnaam = `clavify-backup-${datum}.json`
  const inhoud = Buffer.from(JSON.stringify(snapshot, null, 2), 'utf8')
  const ontvanger = process.env.BACKUP_EMAIL || 'clavify.io@gmail.com'

  try {
    const resend = new Resend(process.env.RESEND_API_KEY)
    await resend.emails.send({
      from: 'Clavify Backup <support@clavify.io>',
      to: ontvanger,
      subject: `Clavify database-back-up ${datum}`,
      text:
        `Automatische nachtelijke back-up.\n\n` +
        TABELLEN.map(t => `${t}: ${tellingen[t]} rijen`).join('\n') +
        `\n\nDe volledige export zit als bijlage (${bestandsnaam}).`,
      attachments: [{ filename: bestandsnaam, content: inhoud }],
    })
  } catch (e) {
    console.error('Back-up: mailen mislukt:', e instanceof Error ? e.message : e)
    return NextResponse.json({ error: 'Verzenden mislukt', code: 'mail_failed' }, { status: 500 })
  }

  // Alleen tellingen loggen — nooit rij-inhoud (geen klantdata in de logs).
  console.log(`Back-up verstuurd (${datum}):`, tellingen)
  return NextResponse.json({ ok: true, exported: tellingen })
}
