import { NextResponse } from 'next/server'
import Stripe from 'stripe'
import { clerkClient } from '@clerk/nextjs/server'
import { getIsAdmin } from '@/lib/isAdmin'
import { adminClient } from '@/lib/adminApi'
import { getCursus } from '@/data/cursussen'
import { productNaam } from '@/lib/productNaam'

export const dynamic = 'force-dynamic'

// GET /api/admin/live-users — wie is er nu (laatste 5 min) live in de cursussen,
// én wie is er nu aan het afrekenen (open Stripe-checkout, laatste 30 min).
// Sessie-beveiligd: alleen ingelogde admins.

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

// Zet een pad om naar een leesbare beschrijving van wat iemand aan het doen is.
function beschrijfPad(path: string): { locatie: string; cursus: string | null; inLes: boolean } {
  const p = path.replace(/^\/en/, '') || '/'

  const les = p.match(/^\/cursussen\/([^/]+)\/les\/(\d+)/)
  if (les) {
    const titel = getCursus(les[1])?.titel ?? les[1]
    return { locatie: `Les ${les[2]}`, cursus: titel, inLes: true }
  }
  const detail = p.match(/^\/cursussen\/([^/]+)$/)
  if (detail) {
    const titel = getCursus(detail[1])?.titel ?? detail[1]
    return { locatie: 'Bekijkt cursuspagina', cursus: titel, inLes: false }
  }
  if (p === '/cursussen') return { locatie: 'Cursuscatalogus', cursus: null, inLes: false }
  if (p === '/dashboard') return { locatie: 'Dashboard', cursus: null, inLes: false }
  if (p === '/mijn-cursussen') return { locatie: 'Mijn cursussen', cursus: null, inLes: false }
  if (p === '/voortgang') return { locatie: 'Voortgang', cursus: null, inLes: false }
  if (p === '/prestaties') return { locatie: 'Prestaties', cursus: null, inLes: false }
  if (p === '/certificaat') return { locatie: 'Certificaat', cursus: null, inLes: false }
  if (p === '/instellingen') return { locatie: 'Instellingen', cursus: null, inLes: false }
  if (p === '/' || p === '') return { locatie: 'Homepage', cursus: null, inLes: false }
  return { locatie: path, cursus: null, inLes: false }
}

export async function GET() {
  if (!(await getIsAdmin())) {
    return NextResponse.json({ error: 'Geen toegang', code: 'forbidden' }, { status: 403 })
  }

  const vijfMinGeleden = new Date(Date.now() - 5 * 60 * 1000).toISOString()
  const db = adminClient()

  // Live in de cursussen (page_views) + open checkout-sessies (Stripe) parallel.
  const [{ data: rijen }, stripeSessies] = await Promise.all([
    db.from('page_views').select('user_id, path, last_seen')
      .gte('last_seen', vijfMinGeleden).not('user_id', 'is', null)
      .order('last_seen', { ascending: false }),
    stripe.checkout.sessions.list({ limit: 100 }).catch(() => null),
  ])

  // Per gebruiker de meest recente activiteit (rijen zijn al aflopend gesorteerd).
  const perGebruiker = new Map<string, { path: string; last_seen: string }>()
  for (const r of rijen ?? []) {
    if (r.user_id && !perGebruiker.has(r.user_id)) {
      perGebruiker.set(r.user_id, { path: r.path, last_seen: r.last_seen })
    }
  }

  // Open checkout-sessies van de laatste 30 min = "aan het betalen".
  const dertigMinGeleden = Date.now() - 30 * 60 * 1000
  const openSessies = (stripeSessies?.data ?? []).filter(
    s => s.status === 'open' && s.created * 1000 > dertigMinGeleden
  )

  // Alle Clerk-id's die we nodig hebben (live + betalend) in één keer ophalen.
  const alleIds = new Set<string>(perGebruiker.keys())
  for (const s of openSessies) {
    const uid = s.metadata?.userId
    if (uid) alleIds.add(uid)
  }

  const naamVan = new Map<string, { naam: string; email: string }>()
  if (alleIds.size > 0) {
    const clerk = await clerkClient()
    const lijst = await clerk.users.getUserList({ userId: [...alleIds], limit: 100 })
    for (const u of lijst.data) {
      naamVan.set(u.id, {
        naam: [u.firstName, u.lastName].filter(Boolean).join(' ') || (u.emailAddresses[0]?.emailAddress ?? 'Onbekend'),
        email: u.emailAddresses[0]?.emailAddress ?? '—',
      })
    }
  }

  const gebruikers = [...perGebruiker.keys()].map(id => {
    const activiteit = perGebruiker.get(id)!
    const persoon = naamVan.get(id)
    const b = beschrijfPad(activiteit.path)
    return {
      naam: persoon?.naam ?? 'Onbekend',
      email: persoon?.email ?? '—',
      locatie: b.locatie,
      cursus: b.cursus,
      in_les: b.inLes,
      last_seen: activiteit.last_seen,
    }
  })
  gebruikers.sort((a, b) => Number(b.in_les) - Number(a.in_les))

  const betalend = openSessies.map(s => {
    const uid = s.metadata?.userId
    const persoon = uid ? naamVan.get(uid) : undefined
    const product = s.metadata?.product ?? 'premium'
    const locale = s.locale === 'en' ? 'en' : 'nl'
    return {
      naam: persoon?.naam ?? s.customer_details?.name ?? '—',
      email: persoon?.email ?? s.customer_details?.email ?? s.customer_email ?? '—',
      product: productNaam(product, locale),
      bedrag: s.amount_total ?? 0,
      valuta: (s.currency ?? 'eur').toUpperCase(),
      minuten_geleden: Math.max(0, Math.round((Date.now() - s.created * 1000) / 60000)),
    }
  }).sort((a, b) => a.minuten_geleden - b.minuten_geleden)

  return NextResponse.json({ aantal: gebruikers.length, gebruikers, betalend })
}
