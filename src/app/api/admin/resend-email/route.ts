import { NextResponse } from 'next/server'
import { checkAdminKey, vindGebruikerOpEmail, jsonFout } from '@/lib/adminApi'

// POST /api/admin/resend-email  { user_email, type }
//
// Clavify verstuurt op dit moment GEEN transactionele mails (aankoop-
// bevestiging, welkom) — Stripe stuurt zelf een betaalbewijs, en Resend
// wordt alleen voor het contactformulier gebruikt. Deze route valideert de
// admin-key en het bestaan van de gebruiker, maar meldt eerlijk dat er nog
// geen mailflow is om opnieuw te versturen. Zodra die er is, komt de
// daadwerkelijke verzending hier. Zo verkopen we geen "verzonden" die niet bestaat.
export async function POST(req: Request) {
  const fout = checkAdminKey(req)
  if (fout) return fout

  let body: { user_email?: unknown; type?: unknown }
  try { body = await req.json() } catch { return jsonFout('Ongeldige body', 'bad_json', 400) }

  const email = typeof body.user_email === 'string' ? body.user_email.trim() : ''
  const type = typeof body.type === 'string' ? body.type.trim() : ''
  if (!email || !type) return jsonFout('user_email en type verplicht', 'missing_fields', 400)

  const gebruiker = await vindGebruikerOpEmail(email)
  if (!gebruiker) return jsonFout('Gebruiker niet gevonden', 'user_not_found', 404)

  return NextResponse.json(
    { error: 'Geen transactionele mailflow geconfigureerd — niets om opnieuw te versturen', code: 'not_implemented' },
    { status: 501 }
  )
}
