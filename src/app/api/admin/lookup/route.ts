import { NextResponse } from 'next/server'
import { clerkClient } from '@clerk/nextjs/server'
import { getIsAdmin } from '@/lib/isAdmin'
import { adminClient } from '@/lib/adminApi'
import { parseLesId } from '@/lib/cursusVoortgang'
import { getCursus } from '@/data/cursussen'
import { productNaam } from '@/lib/productNaam'

export const dynamic = 'force-dynamic'

// GET /api/admin/lookup?q=...  — zoek een klant op naam of e-mail en toon
// zijn account (profiel + aankopen + voortgang). Sessie-beveiligd: alleen
// ingelogde admins (ADMIN_EMAILS). Geen geheime sleutel nodig in de browser.

export async function GET(req: Request) {
  if (!(await getIsAdmin())) {
    return NextResponse.json({ error: 'Geen toegang', code: 'forbidden' }, { status: 403 })
  }

  const q = new URL(req.url).searchParams.get('q')?.trim() ?? ''
  if (q.length < 2) {
    return NextResponse.json({ error: 'Zoekterm te kort', code: 'query_too_short' }, { status: 400 })
  }

  // Clerk doorzoekt op naam én e-mail met de query-parameter.
  const clerk = await clerkClient()
  const lijst = await clerk.users.getUserList({ query: q, limit: 10 })

  const db = adminClient()
  const resultaten = await Promise.all(
    lijst.data.map(async gebruiker => {
      const [{ data: aankopen }, { data: voortgang }, { data: streak }] = await Promise.all([
        db.from('user_purchases').select('*').eq('user_id', gebruiker.id),
        db.from('user_progress').select('lesson_id').eq('user_id', gebruiker.id),
        db.from('user_streaks').select('current_streak, longest_streak, last_activity').eq('user_id', gebruiker.id).maybeSingle(),
      ])

      const perCursus: Record<string, number> = {}
      for (const rij of voortgang ?? []) {
        const p = parseLesId(rij.lesson_id)
        if (p) {
          const titel = getCursus(p.slug)?.titel ?? p.slug
          perCursus[titel] = (perCursus[titel] ?? 0) + 1
        }
      }

      return {
        id: gebruiker.id,
        naam: [gebruiker.firstName, gebruiker.lastName].filter(Boolean).join(' ') || '—',
        email: gebruiker.emailAddresses[0]?.emailAddress ?? '—',
        aangemaakt: new Date(gebruiker.createdAt).toISOString(),
        laatst_actief: gebruiker.lastActiveAt ? new Date(gebruiker.lastActiveAt).toISOString() : null,
        aankopen: (aankopen ?? []).map(a => ({
          product: a.product,
          naam: productNaam(a.product),
          bedrag: a.amount ?? 0,
          valuta: (a.valuta as string | undefined) ?? 'EUR',
          datum: a.purchased_at,
          // Terugbetalen kan alleen als er een Stripe-betaling aan hangt
          // (niet bij handmatig toegekende of oude 'premium'-toegang).
          kan_terugbetalen: Boolean(a.stripe_session_id),
        })),
        voortgang_per_cursus: perCursus,
        totaal_lessen_voltooid: (voortgang ?? []).length,
        streak: streak ?? null,
      }
    })
  )

  return NextResponse.json({ aantal: resultaten.length, gebruikers: resultaten })
}
