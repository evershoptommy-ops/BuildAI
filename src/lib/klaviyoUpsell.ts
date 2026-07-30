import { createClient } from '@supabase/supabase-js'
import Stripe from 'stripe'
import { bundels, getCursus, getTrack } from '@/data/cursussen'
import { vertaalTrack } from '@/data/cursussen-en'
import { productNaam } from '@/lib/productNaam'
import { klaviyoActief, upsertProfiel } from '@/lib/klaviyo'
import { isValuta, stripeValuta, valutaSymbool, STANDAARD_VALUTA } from '@/lib/valuta'

// Berekent en zet de gepersonaliseerde track-upsell voor Flow 2 (dag 7).
// Draait direct na aankoop (niet pas op dag 7) zodat we geen live webhook
// hoeven te doen tijdens de flow — de mail leest gewoon de klaarstaande
// profiel-eigenschappen uit. Best effort: nooit de checkout laten falen.
//
// Logica: bij aankoop van één losse cursus kijken we of de klant de bijbehorende
// trackbundel nog niet heeft. Zo niet: 10% korting op de bundelprijs, met het
// al betaalde bedrag er nog eens vanaf — een eenmalige, persoonlijke Stripe-code.
// Bewust geen kunstmatige vervaltermijn (zelfde eerlijke aanpak als WELKOM15).

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

function adminClient() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } })
}

function willekeurigeCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789' // zonder verwarrende tekens (0/O, 1/I)
  let s = 'UPGRADE-'
  for (let i = 0; i < 6; i++) s += chars[Math.floor(Math.random() * chars.length)]
  return s
}

export async function berekenEnZetUpsell(userId: string, email: string, product: string, locale: string, valuta?: string): Promise<void> {
  if (!klaviyoActief() || !email) return

  // Valuta waarin de klant afrekende. Een Stripe amount_off-coupon is valuta-
  // gebonden: hij geldt alleen bij een checkout in dezelfde valuta. We maken de
  // coupon dus in de valuta van de koper (zelfde getal, ander symbool).
  const valutaCode = (valuta ?? '').toUpperCase()
  const kortingValuta = isValuta(valutaCode) ? valutaCode : STANDAARD_VALUTA

  try {
    const cursus = getCursus(product)
    if (!cursus) return // alleen relevant bij losse cursus-aankoop, niet bij bundels

    const bundel = bundels.find(b => b.id === `bundel-${cursus.track}`)
    if (!bundel) return

    const db = adminClient()
    const { data: aankopen } = await db.from('user_purchases').select('product, amount').eq('user_id', userId)
    const producten = (aankopen ?? []).map(a => a.product as string)

    // Heeft de klant de bundel (of alles-in-één) al? Dan geen upsell nodig.
    if (producten.includes(bundel.id) || producten.includes('bundel-alles-in-een')) return

    // Al betaald voor cursussen die IN deze track zitten.
    const alBetaaldCent = (aankopen ?? [])
      .filter(a => bundel.cursusSlugs.includes(a.product))
      .reduce((som, a) => som + (a.amount ?? 0), 0)

    const bundelPrijsCent = bundel.prijs * 100
    const kortingCent = Math.round(bundelPrijsCent * 0.10)
    let upsellBedragCent = bundelPrijsCent - kortingCent - alBetaaldCent
    // Nooit onder een bodemgrens (voorkomt een absurd lage/negatieve prijs
    // bij randgevallen waarbij iemand al veel losse cursussen uit de track heeft).
    upsellBedragCent = Math.max(upsellBedragCent, 1000)

    const aftrekCent = bundelPrijsCent - upsellBedragCent // wat de coupon in Stripe moet aftrekken

    const coupon = await stripe.coupons.create({
      amount_off: aftrekCent,
      currency: stripeValuta(kortingValuta),
      duration: 'once',
      // Stripe staat max. 40 tekens toe voor coupon-namen — altijd afkappen,
      // ongeacht hoe lang een bundelnaam ooit wordt.
      name: `Upgrade — ${bundel.naam}`.slice(0, 40),
      max_redemptions: 1,
    })
    const code = willekeurigeCode()
    await stripe.promotionCodes.create({ promotion: { type: 'coupon', coupon: coupon.id }, code, max_redemptions: 1 })

    await upsertProfiel(email, {
      properties: {
        kortingscode: code,
        upsell_bundel_id: bundel.id,
        upsell_bundel_naam: productNaam(bundel.id, locale),
        upsell_track_naam: vertaalTrack(getTrack(cursus.track), locale).naam,
        upsell_normale_prijs: bundel.prijs,
        upsell_korting: kortingCent / 100,
        upsell_bedrag: upsellBedragCent / 100,
        upsell_valuta: kortingValuta,
        upsell_valuta_symbool: valutaSymbool(kortingValuta),
        upsell_aangeboden: true,
      },
    })
  } catch (e) {
    console.error('Upsell-berekening mislukt:', e instanceof Error ? e.message : e)
  }
}
