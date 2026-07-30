import { NextResponse } from 'next/server'
import { getCursus, bundels } from '@/data/cursussen'
import { checkAdminKey, adminClient, vindGebruikerOpEmail, jsonFout } from '@/lib/adminApi'

// POST /api/admin/grant-access  { user_email, cursus_slug }
// Verleent een gebruiker handmatig toegang tot een cursus of bundel.
// Idempotent via de unique constraint (user_id, product).
export async function POST(req: Request) {
  const fout = checkAdminKey(req)
  if (fout) return fout

  let body: { user_email?: unknown; cursus_slug?: unknown }
  try { body = await req.json() } catch { return jsonFout('Ongeldige body', 'bad_json', 400) }

  const email = typeof body.user_email === 'string' ? body.user_email.trim() : ''
  const slug = typeof body.cursus_slug === 'string' ? body.cursus_slug.trim() : ''
  if (!email || !slug) return jsonFout('user_email en cursus_slug verplicht', 'missing_fields', 400)

  // Valideer dat het product bestaat (cursus, bundel of legacy premium)
  const geldig = slug === 'premium' || !!getCursus(slug) || bundels.some(b => b.id === slug)
  if (!geldig) return jsonFout('Onbekende cursus_slug', 'unknown_product', 400)

  const gebruiker = await vindGebruikerOpEmail(email)
  if (!gebruiker) return jsonFout('Gebruiker niet gevonden', 'user_not_found', 404)

  const { error } = await adminClient().from('user_purchases').upsert(
    { user_id: gebruiker.id, product: slug, stripe_session_id: `admin-${Date.now()}`, amount: 0, purchased_at: new Date().toISOString() },
    { onConflict: 'user_id,product' }
  )
  if (error) return jsonFout('Opslaan mislukt', 'db_error', 500)

  return NextResponse.json({ ok: true, user_id: gebruiker.id, product: slug })
}
