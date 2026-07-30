import { NextResponse } from 'next/server'
import { checkAdminKey, adminClient, vindGebruikerOpEmail, jsonFout } from '@/lib/adminApi'

// POST /api/admin/revoke-access  { user_email, cursus_slug }
// Trekt de toegang van een gebruiker tot een cursus of bundel in.
export async function POST(req: Request) {
  const fout = checkAdminKey(req)
  if (fout) return fout

  let body: { user_email?: unknown; cursus_slug?: unknown }
  try { body = await req.json() } catch { return jsonFout('Ongeldige body', 'bad_json', 400) }

  const email = typeof body.user_email === 'string' ? body.user_email.trim() : ''
  const slug = typeof body.cursus_slug === 'string' ? body.cursus_slug.trim() : ''
  if (!email || !slug) return jsonFout('user_email en cursus_slug verplicht', 'missing_fields', 400)

  const gebruiker = await vindGebruikerOpEmail(email)
  if (!gebruiker) return jsonFout('Gebruiker niet gevonden', 'user_not_found', 404)

  const { error, count } = await adminClient()
    .from('user_purchases')
    .delete({ count: 'exact' })
    .eq('user_id', gebruiker.id)
    .eq('product', slug)
  if (error) return jsonFout('Verwijderen mislukt', 'db_error', 500)

  return NextResponse.json({ ok: true, user_id: gebruiker.id, product: slug, verwijderd: count ?? 0 })
}
