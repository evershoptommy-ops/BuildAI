import { NextResponse } from 'next/server'
import { checkAdminKey, adminClient, vindGebruikerOpEmail, jsonFout } from '@/lib/adminApi'
import { parseLesId } from '@/lib/cursusVoortgang'

// GET /api/admin/user?email=...  — alle data van één gebruiker (support/debug).
// Bewust geen wachtwoorden of tokens; alleen Clerk-profiel + aankopen + voortgang.
export async function GET(req: Request) {
  const fout = checkAdminKey(req)
  if (fout) return fout

  const email = new URL(req.url).searchParams.get('email')?.trim() ?? ''
  if (!email) return jsonFout('email queryparameter verplicht', 'missing_email', 400)

  const gebruiker = await vindGebruikerOpEmail(email)
  if (!gebruiker) return jsonFout('Gebruiker niet gevonden', 'user_not_found', 404)

  const db = adminClient()
  const [{ data: aankopen }, { data: voortgang }, { data: streak }] = await Promise.all([
    db.from('user_purchases').select('product, amount, purchased_at').eq('user_id', gebruiker.id),
    db.from('user_progress').select('lesson_id, completed_at').eq('user_id', gebruiker.id),
    db.from('user_streaks').select('current_streak, longest_streak, last_activity').eq('user_id', gebruiker.id).maybeSingle(),
  ])

  // Voltooide lessen per cursus samenvatten (geen ruwe ledenlijst exposen)
  const perCursus: Record<string, number> = {}
  for (const rij of voortgang ?? []) {
    const p = parseLesId(rij.lesson_id)
    if (p) perCursus[p.slug] = (perCursus[p.slug] ?? 0) + 1
  }

  return NextResponse.json({
    user: {
      id: gebruiker.id,
      email,
      voornaam: gebruiker.firstName,
      achternaam: gebruiker.lastName,
      aangemaakt: new Date(gebruiker.createdAt).toISOString(),
      laatst_actief: gebruiker.lastActiveAt ? new Date(gebruiker.lastActiveAt).toISOString() : null,
    },
    aankopen: aankopen ?? [],
    voortgang_per_cursus: perCursus,
    totaal_lessen_voltooid: (voortgang ?? []).length,
    streak: streak ?? null,
  })
}
