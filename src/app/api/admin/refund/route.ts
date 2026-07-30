import { NextResponse } from 'next/server'
import Stripe from 'stripe'
import { clerkClient } from '@clerk/nextjs/server'
import { getIsAdmin } from '@/lib/isAdmin'
import { adminClient } from '@/lib/adminApi'
import { productNaam } from '@/lib/productNaam'
import { stuurRefundMail } from '@/lib/refundMail'

export const dynamic = 'force-dynamic'

// POST /api/admin/refund  { user_id, product }
// Betaalt één aankoop terug via Stripe, trekt de toegang in, en mailt de klant
// een bevestiging (in zijn eigen taal). Sessie-beveiligd: alleen ingelogde
// admins. Onomkeerbaar (echte refund).
//
// De charge.refunded-webhook verwijdert de aankoop óók, maar we doen het hier
// meteen zelf zodat de admin direct effect ziet (dubbele delete = onschadelijk).

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

export async function POST(req: Request) {
  if (!(await getIsAdmin())) {
    return NextResponse.json({ error: 'Geen toegang', code: 'forbidden' }, { status: 403 })
  }

  let body: { user_id?: unknown; product?: unknown }
  try { body = await req.json() } catch {
    return NextResponse.json({ error: 'Ongeldige body', code: 'bad_json' }, { status: 400 })
  }
  const userId = typeof body.user_id === 'string' ? body.user_id.trim() : ''
  const product = typeof body.product === 'string' ? body.product.trim() : ''
  if (!userId || !product) {
    return NextResponse.json({ error: 'user_id en product verplicht', code: 'missing_fields' }, { status: 400 })
  }

  const db = adminClient()

  // De aankoop ophalen om de Stripe-sessie te vinden.
  const { data: aankoop, error: leesFout } = await db
    .from('user_purchases')
    .select('stripe_session_id, amount')
    .eq('user_id', userId)
    .eq('product', product)
    .maybeSingle()
  if (leesFout) return NextResponse.json({ error: 'Databasefout', code: 'db_error' }, { status: 500 })
  if (!aankoop) return NextResponse.json({ error: 'Aankoop niet gevonden', code: 'not_found' }, { status: 404 })
  if (!aankoop.stripe_session_id) {
    return NextResponse.json(
      { error: 'Geen Stripe-betaling gekoppeld — deze toegang is handmatig verleend. Gebruik "Toegang intrekken".', code: 'no_payment' },
      { status: 400 }
    )
  }

  // Van sessie → payment intent → refund. Onderweg pakken we e-mail + taal mee.
  let refundBedrag = aankoop.amount ?? 0
  let klantEmail = ''
  let klantLocale = 'nl'
  try {
    const sessie = await stripe.checkout.sessions.retrieve(aankoop.stripe_session_id)
    klantEmail = sessie.customer_details?.email ?? sessie.customer_email ?? ''
    klantLocale = sessie.locale === 'en' ? 'en' : 'nl'
    const paymentIntent = typeof sessie.payment_intent === 'string' ? sessie.payment_intent : sessie.payment_intent?.id
    if (!paymentIntent) {
      return NextResponse.json({ error: 'Geen betaling om terug te storten', code: 'no_payment_intent' }, { status: 400 })
    }
    const refund = await stripe.refunds.create({ payment_intent: paymentIntent })
    if (typeof refund.amount === 'number') refundBedrag = refund.amount
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'onbekend'
    console.error('Refund via Stripe mislukt:', msg)
    // Stripe geeft o.a. "charge already refunded" terug — dat tonen we netjes.
    return NextResponse.json({ error: `Terugbetalen mislukt: ${msg}`, code: 'stripe_error' }, { status: 502 })
  }

  // Toegang meteen intrekken (webhook doet dit later nog eens, idempotent).
  const { error: delFout } = await db
    .from('user_purchases')
    .delete()
    .eq('user_id', userId)
    .eq('product', product)
  if (delFout) console.error('Aankoop verwijderen na refund mislukt:', delFout.message)

  // Voornaam ophalen uit Clerk (voor een persoonlijke aanhef), en meteen het
  // e-mailadres als de Stripe-sessie er geen had — dat hoort altijd bij de userId.
  let voornaam: string | null = null
  try {
    const clerk = await clerkClient()
    const u = await clerk.users.getUser(userId)
    voornaam = u.firstName || null
    if (!klantEmail) {
      klantEmail = u.emailAddresses.find(e => e.id === u.primaryEmailAddressId)?.emailAddress
        ?? u.emailAddresses[0]?.emailAddress ?? ''
    }
  } catch (e) {
    console.error('Clerk-gegevens ophalen mislukt:', e instanceof Error ? e.message : e)
  }

  // Bevestigingsmail — niet-fataal. Refund is hoe dan ook al verwerkt.
  let mailVerstuurd = false
  if (klantEmail) {
    try {
      await stuurRefundMail(klantEmail, klantLocale, productNaam(product, klantLocale), refundBedrag, voornaam)
      mailVerstuurd = true
    } catch (e) {
      console.error('Refund-bevestigingsmail mislukt:', e instanceof Error ? e.message : e)
    }
  }

  console.log(`Refund verwerkt: ${product} voor ${userId} (mail: ${mailVerstuurd ? 'ja' : 'nee'})`)
  return NextResponse.json({ ok: true, refunded: true, access_removed: !delFout, mail_sent: mailVerstuurd })
}
