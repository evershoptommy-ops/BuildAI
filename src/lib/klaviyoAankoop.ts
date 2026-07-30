import { createClient } from '@supabase/supabase-js'
import type Stripe from 'stripe'
import { getCursus, tracks } from '@/data/cursussen'
import { productNaam } from '@/lib/productNaam'
import {
  klaviyoActief, stuurEvent, upsertProfiel,
  vindOfMaakLijst, voegToeAanLijst, verwijderUitLijst, LIJST,
} from '@/lib/klaviyo'
import { berekenEnZetUpsell } from '@/lib/klaviyoUpsell'

// Klaviyo-koppeling rond aankopen. Alles hier is best effort: een Klaviyo-
// hapering mag nooit de betaalflow of toegangverlening raken.

const ALLE_TRACK_IDS = tracks.map(t => t.id)

// Welke track(s) dekt een product? Bundel-id's zijn 'bundel-<track-id>';
// alles-in-één en legacy premium dekken alle tracks.
function trackIdsVoorProduct(product: string): string[] {
  if (product === 'bundel-alles-in-een' || product === 'premium') return [...ALLE_TRACK_IDS]
  if (product.startsWith('bundel-')) return [product.slice('bundel-'.length)]
  const cursus = getCursus(product)
  return cursus ? [cursus.track] : []
}

// Zet het Klaviyo-profiel in lijn met de wérkelijke aankopen in de database
// (bron van waarheid), en verplaatst het tussen de gratis/betaald-lijsten.
// Werkt dus ook correct na een refund.
export async function syncKoopProfiel(userId: string, email: string): Promise<void> {
  if (!klaviyoActief() || !email) return
  try {
    const db = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      { auth: { persistSession: false } }
    )
    const { data } = await db.from('user_purchases').select('product').eq('user_id', userId)
    const producten = (data ?? []).map(r => r.product as string)
    const cursusSlugs = producten.filter(p => Boolean(getCursus(p)))
    const bundelIds = producten.filter(p => p.startsWith('bundel-') || p === 'premium')
    const trackIds = [...new Set(producten.flatMap(trackIdsVoorProduct))]
    const status = producten.length === 0 ? 'gratis' : bundelIds.length > 0 ? 'bundel' : 'betaald'

    const profielId = await upsertProfiel(email, {
      properties: {
        clavify_status: status,
        gekochte_cursussen: cursusSlugs,
        gekochte_bundels: bundelIds,
        gekochte_tracks: trackIds,
      },
    })
    if (!profielId) return

    const [gratisId, betaaldId] = await Promise.all([
      vindOfMaakLijst(LIJST.GRATIS),
      vindOfMaakLijst(LIJST.BETAALD),
    ])
    if (producten.length > 0) {
      if (betaaldId) await voegToeAanLijst(betaaldId, profielId)
      if (gratisId) await verwijderUitLijst(gratisId, profielId)
    } else {
      if (gratisId) await voegToeAanLijst(gratisId, profielId)
      if (betaaldId) await verwijderUitLijst(betaaldId, profielId)
    }
  } catch (e) {
    console.error('Klaviyo syncKoopProfiel fout:', e instanceof Error ? e.message : e)
  }
}

// Verstuurt Placed Order + Ordered Product en synct het profiel na een
// betaalde checkout-sessie. Idempotent via unique_id (sessie-id): de webhook
// én de succespagina mogen dit allebei aanroepen zonder dubbele events.
export async function klaviyoNaAankoop(session: Stripe.Checkout.Session): Promise<void> {
  if (!klaviyoActief()) return
  try {
    const userId = session.metadata?.userId
    const product = session.metadata?.product ?? 'premium'
    const email = session.customer_details?.email ?? session.customer_email ?? ''
    if (!userId || !email) return

    const locale = session.locale === 'en' ? 'en' : 'nl'
    const waarde = (session.amount_total ?? 0) / 100
    const valuta = session.metadata?.valuta ?? (session.currency ?? 'eur').toUpperCase()
    const naam = productNaam(product, locale)
    const props = { product, productnaam: naam, taal: locale, valuta }

    await stuurEvent({ email, metric: 'Placed Order', value: waarde, uniqueId: session.id, properties: props })
    await stuurEvent({ email, metric: 'Ordered Product', value: waarde, uniqueId: `${session.id}:${product}`, properties: props })
    await syncKoopProfiel(userId, email)
    // Alvast de gepersonaliseerde track-upsell klaarzetten voor Flow 2 (dag 7) —
    // op aankoopmoment berekend, zodat de flow zelf geen live webhook nodig heeft.
    await berekenEnZetUpsell(userId, email, product, locale, valuta)
  } catch (e) {
    console.error('Klaviyo klaviyoNaAankoop fout:', e instanceof Error ? e.message : e)
  }
}
