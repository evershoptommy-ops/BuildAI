import { auth, currentUser } from '@clerk/nextjs/server'
import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import { getCursus, bundels } from '@/data/cursussen'
import { vertaalBundel, vertaalCursus } from '@/data/cursussen-en'
import { rateLimit } from '@/lib/rateLimit'
import { stuurEvent } from '@/lib/klaviyo'
import { stuurMetaEvent } from '@/lib/metaCapi'
import { VALUTA_COOKIE, STANDAARD_VALUTA, isValuta, stripeValuta } from '@/lib/valuta'
import { CONSENT_COOKIE, normaliseerConsent, magMarketing } from '@/lib/consent'
import { FOUNDING, foundingAantal } from '@/lib/foundingMember'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

// Uitdrukkelijke instemming met directe levering + afstand van het herroepingsrecht
// (art. 6:230p sub e BW). Max 1200 tekens (Stripe-limiet). Vereist dat de
// Terms-of-service-URL is ingesteld in het Stripe Dashboard → Settings → Public details.
const AKKOORD_TEKST = {
  nl: 'Ik ga akkoord met de algemene voorwaarden. Mijn toegang start direct na betaling; ik stem daar uitdrukkelijk mee in en erken dat ik daardoor mijn wettelijke herroepingsrecht verlies voor het deel dat is geleverd. De 14-dagen-garantie van Clavify blijft daarnaast gewoon gelden.',
  en: 'I agree to the terms and conditions. My access starts immediately after payment; I expressly consent to this and acknowledge that I therefore lose my statutory right of withdrawal for the part that has been delivered. Clavify’s 14-day guarantee still applies on top of this.',
} as const

interface ProductInfo {
  name: string
  description: string
  amount: number // centen
}

// Bepaalt wat er afgerekend wordt: legacy premium, een losse cursus of een bundel.
// Naam en omschrijving volgen de taal waarin de koper de site gebruikt.
function resolveProduct(product: string, locale: string): ProductInfo | null {
  if (product === 'premium') {
    return {
      name: 'Clavify Premium',
      description: locale === 'en'
        ? 'Access to all modules + certificate'
        : 'Toegang tot alle modules + certificaat',
      amount: 19700,
    }
  }

  const bundel = bundels.find(b => b.id === product)
  if (bundel) {
    const vertaald = vertaalBundel(bundel, locale)
    return {
      name: vertaald.naam,
      description: vertaald.omschrijving,
      amount: bundel.prijs * 100,
    }
  }

  const cursus = getCursus(product)
  if (cursus) {
    const vertaald = vertaalCursus(cursus, locale)
    return {
      name: `Clavify — ${vertaald.titel}`,
      description: vertaald.omschrijving,
      amount: cursus.prijs * 100,
    }
  }

  return null
}

export async function POST(req: NextRequest) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized', code: 'unauthorized' }, { status: 401 })

  // Max 10 checkout-sessies per minuut per gebruiker — voorkomt misbruik
  if (!rateLimit(`checkout:${userId}`, 10, 60_000)) {
    return NextResponse.json({ error: 'Te veel verzoeken, probeer het zo opnieuw', code: 'rate_limited' }, { status: 429 })
  }

  // Zonder body blijft het gedrag identiek aan de oude premium-checkout
  let product = 'premium'
  let locale = 'nl'
  try {
    const body = await req.json()
    if (typeof body?.product === 'string') product = body.product
    if (body?.locale === 'en') locale = 'en'
  } catch {
    // geen JSON body — legacy premium flow
  }

  const info = resolveProduct(product, locale)
  if (!info) return NextResponse.json({ error: 'Onbekend product', code: 'unknown_product' }, { status: 400 })

  // Founding-cap: zodra de cap bereikt is, rekent de sessie de aangekondigde
  // prijs. Alleen voor losse cursussen — bundels en legacy premium vallen
  // erbuiten. Zonder deze koppeling is "vanaf aanmelding 51 is de prijs X" een
  // lege mededeling. Bekende, aanvaarde marge: door de cache van 60 s kan plek
  // 51 nog net de founding-prijs krijgen — in het voordeel van de consument.
  let bedrag = info.amount
  if (FOUNDING.actief && getCursus(product)) {
    const foundingKopers = await foundingAantal()
    if (foundingKopers !== null && foundingKopers >= FOUNDING.cap) {
      bedrag = FOUNDING.naCapBedrag * 100
    }
  }

  const user = await currentUser()
  const email = user?.emailAddresses?.[0]?.emailAddress

  // Toestemming voor marketing/advertentietracking (cookiebanner). Bepaalt of
  // we Meta-events mogen sturen. Reizen mee in de sessie-metadata zodat de
  // webhook het Purchase-event straks óók alleen bij toestemming stuurt.
  const consent = normaliseerConsent(req.cookies.get(CONSENT_COOKIE)?.value)
  const marketingConsent = magMarketing(consent)

  // Valuta van de bezoeker (door de middleware gezet o.b.v. land, of handmatig
  // gekozen). Zelfde getal per valuta — alleen currency + symbool verschillen.
  const cookieValuta = req.cookies.get(VALUTA_COOKIE)?.value
  const valuta = isValuta(cookieValuta) ? cookieValuta : STANDAARD_VALUTA

  // iDEAL rekent alleen in euro af; buiten de eurozone bieden we alleen kaart aan.
  const betaalmethoden: Stripe.Checkout.SessionCreateParams.PaymentMethodType[] =
    valuta === 'EUR' ? ['card', 'ideal'] : ['card']

  const prefix = locale === 'en' ? '/en' : ''
  const sessieParams: Stripe.Checkout.SessionCreateParams = {
    mode: 'payment',
    locale: locale === 'en' ? 'en' : 'nl',
    customer_email: email,
    payment_method_types: betaalmethoden,
    line_items: [
      {
        price_data: {
          currency: stripeValuta(valuta),
          unit_amount: bedrag,
          product_data: {
            name: info.name,
            description: info.description,
            images: [],
          },
        },
        quantity: 1,
      },
    ],
    allow_promotion_codes: true,
    // Verplicht akkoord-vinkje: uitdrukkelijke instemming met directe levering
    // en verlies van het herroepingsrecht (art. 6:230p sub e BW).
    consent_collection: { terms_of_service: 'required' },
    custom_text: {
      terms_of_service_acceptance: { message: AKKOORD_TEKST[locale === 'en' ? 'en' : 'nl'] },
    },
    metadata: { userId, product, consent: marketingConsent ? 'yes' : 'no', valuta },
    success_url: `${process.env.NEXT_PUBLIC_APP_URL}${prefix}/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}${prefix || '/'}`,
  }

  let session: Stripe.Checkout.Session
  try {
    try {
      session = await stripe.checkout.sessions.create(sessieParams)
    } catch (e) {
      // Vangnet: consent_collection vereist een Terms-of-service-URL in het
      // Stripe Dashboard (Settings → Public details). Ontbreekt die, dan mag
      // de checkout NIET breken — één retry zonder vinkje, met luide log.
      if (e instanceof Error && /terms of service/i.test(e.message)) {
        console.error(
          'LET OP: Stripe ToS-URL ontbreekt in het Dashboard — checkout draait ZONDER akkoord-vinkje. ' +
          'Zet https://clavify.io/voorwaarden in https://dashboard.stripe.com/settings/public'
        )
        const { consent_collection: _c, custom_text: _t, ...zonderConsent } = sessieParams
        session = await stripe.checkout.sessions.create(zonderConsent)
      } else {
        throw e
      }
    }
  } catch (e) {
    // Stripe onbereikbaar of geweigerd — nette foutmelding i.p.v. een crash
    console.error('Stripe checkout-sessie aanmaken mislukt:', e instanceof Error ? e.message : e)
    return NextResponse.json({ error: 'Betaalprovider tijdelijk niet bereikbaar', code: 'stripe_error' }, { status: 502 })
  }

  // Klaviyo: "Started Checkout" — voedt de verlaten-checkout-flow. De
  // checkout_url laat een herinneringsmail direct terugkeren naar déze sessie.
  // stuurEvent is best effort en gooit nooit; de checkout merkt hier niks van.
  if (email) {
    await stuurEvent({
      email,
      metric: 'Started Checkout',
      value: bedrag / 100,
      uniqueId: session.id,
      properties: { product, productnaam: info.name, taal: locale, valuta, checkout_url: session.url },
    })
  }

  // Meta Conversions API: InitiateCheckout (server-side) — alleen mét
  // toestemming. Hier hebben we de request-context, dus we sturen ook
  // IP/user-agent + fbp/fbc mee voor betere match-kwaliteit. Best effort.
  if (marketingConsent) {
    await stuurMetaEvent({
      eventName: 'InitiateCheckout',
      email,
      eventId: `checkout_${session.id}`,
      value: bedrag / 100,
      currency: valuta,
      contentIds: [product],
      eventSourceUrl: `${process.env.NEXT_PUBLIC_APP_URL}${prefix || '/'}`,
      clientIp: req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || undefined,
      userAgent: req.headers.get('user-agent') || undefined,
      fbp: req.cookies.get('_fbp')?.value,
      fbc: req.cookies.get('_fbc')?.value,
    })
  }

  return NextResponse.json({ url: session.url })
}
