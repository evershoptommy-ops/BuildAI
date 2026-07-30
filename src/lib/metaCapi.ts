import crypto from 'node:crypto'
import type Stripe from 'stripe'

// Meta Conversions API — server-side conversietracking. Stuurt Purchase,
// InitiateCheckout en CompleteRegistration rechtstreeks naar Meta, zodat
// advertenties geoptimaliseerd kunnen worden ook als de browser-pixel geblokkt
// wordt (iOS/adblockers). Alles is best effort: faalt Meta, dan loggen we en
// gaan we door — nooit een kernproces (betaling/toegang) blokkeren.
//
// Activatie (eenmalig): META_PIXEL_ID + META_CAPI_TOKEN in Vercel. Zonder die
// twee doet deze module niets.
//
// AVG: er worden gehashte klant-e-mails naar Meta gestuurd voor advertentie-
// matching. Dat vergt vermelding in de privacyverklaring en toestemming
// (cookiebanner). Zet de env-vars pas als dat geregeld is.

const VERSION = 'v25.0'

export function metaActief(): boolean {
  return Boolean(process.env.META_PIXEL_ID && process.env.META_CAPI_TOKEN)
}

// SHA-256 na normalisatie (Meta-vereiste: trimmen + lowercasen).
function hash(waarde: string | null | undefined): string | undefined {
  if (!waarde) return undefined
  const norm = waarde.trim().toLowerCase()
  if (!norm) return undefined
  return crypto.createHash('sha256').update(norm).digest('hex')
}

interface MetaEventInput {
  eventName: 'Purchase' | 'InitiateCheckout' | 'CompleteRegistration'
  email?: string | null
  eventId: string // deterministisch → dedup met een eventuele browser-pixel
  value?: number
  currency?: string
  contentIds?: string[]
  eventSourceUrl?: string
  clientIp?: string
  userAgent?: string
  fbp?: string
  fbc?: string
}

export async function stuurMetaEvent(input: MetaEventInput): Promise<void> {
  if (!metaActief()) return
  try {
    const user_data: Record<string, unknown> = {}
    const em = hash(input.email)
    if (em) user_data.em = [em]
    if (input.clientIp) user_data.client_ip_address = input.clientIp
    if (input.userAgent) user_data.client_user_agent = input.userAgent
    if (input.fbp) user_data.fbp = input.fbp
    if (input.fbc) user_data.fbc = input.fbc

    const custom_data: Record<string, unknown> = {}
    if (typeof input.value === 'number') custom_data.value = input.value
    if (input.currency) custom_data.currency = input.currency
    if (input.contentIds?.length) {
      custom_data.content_ids = input.contentIds
      custom_data.content_type = 'product'
    }

    const event: Record<string, unknown> = {
      event_name: input.eventName,
      event_time: Math.floor(Date.now() / 1000),
      action_source: 'website',
      event_id: input.eventId,
      user_data,
    }
    if (input.eventSourceUrl) event.event_source_url = input.eventSourceUrl
    if (Object.keys(custom_data).length) event.custom_data = custom_data

    // Token in de body (niet in de URL) — voorkomt dat hij ooit in een log belandt.
    const res = await fetch(`https://graph.facebook.com/${VERSION}/${process.env.META_PIXEL_ID}/events`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ data: [event], access_token: process.env.META_CAPI_TOKEN }),
    })
    if (!res.ok) {
      console.error('Meta CAPI event mislukt:', res.status, (await res.text()).slice(0, 300))
    }
  } catch (e) {
    console.error('Meta CAPI fout:', e instanceof Error ? e.message : e)
  }
}

// Aankoop-event vanuit een geverifieerde, betaalde Stripe-sessie.
// Alleen versturen als de klant toestemming gaf (in de metadata gezet bij het
// aanmaken van de checkout-sessie) — AVG-vereiste voor advertentietracking.
export async function metaCapiPurchase(session: Stripe.Checkout.Session): Promise<void> {
  if (!metaActief()) return
  if (session.metadata?.consent !== 'yes') return
  const email = session.customer_details?.email ?? session.customer_email ?? undefined
  const product = session.metadata?.product ?? 'premium'
  await stuurMetaEvent({
    eventName: 'Purchase',
    email,
    eventId: `purchase_${session.id}`,
    value: (session.amount_total ?? 0) / 100,
    currency: (session.currency ?? 'eur').toUpperCase(),
    contentIds: [product],
    eventSourceUrl: 'https://www.clavify.io/success',
  })
}
