import { NextResponse } from 'next/server'
import { adminClient } from '@/lib/adminApi'

// Retentie voor de eigen bezoekersstatistieken (Vercel Cron, dagelijks 02:30).
// page_views bevat een sessiekenmerk en (bij ingelogde bezoekers) het Clerk
// user_id; het cookiebeleid belooft een bewaartermijn van maximaal 90 dagen.
//
// Beveiliging: Vercel Cron stuurt automatisch `Authorization: Bearer <CRON_SECRET>`
// mee zodra de env-var CRON_SECRET gezet is. Zonder geldige sleutel: 401.

export const dynamic = 'force-dynamic'

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET
  if (!secret) {
    console.error('CRON_SECRET niet geconfigureerd')
    return NextResponse.json({ error: 'Cron niet geconfigureerd', code: 'not_configured' }, { status: 503 })
  }
  if (req.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'Unauthorized', code: 'unauthorized' }, { status: 401 })
  }

  const grens = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString()
  const { error, count } = await adminClient()
    .from('page_views')
    .delete({ count: 'exact' })
    .lt('last_seen', grens)

  if (error) {
    console.error('page_views opruimen mislukt:', error.message)
    return NextResponse.json({ error: 'Opruimen mislukt', code: 'cleanup_failed' }, { status: 500 })
  }

  console.log(`page_views opgeruimd: ${count ?? 0} rijen ouder dan 90 dagen`)
  return NextResponse.json({ ok: true, verwijderd: count ?? 0 })
}
