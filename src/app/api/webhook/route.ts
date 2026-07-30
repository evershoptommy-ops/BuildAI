import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import { createClient } from '@supabase/supabase-js'
import { verleenToegangUitSessie } from '@/lib/toegangVerlenen'
import { syncKoopProfiel } from '@/lib/klaviyoAankoop'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

function adminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } }
  )
}

export async function POST(req: NextRequest) {
  const body = await req.text()
  const sig = req.headers.get('stripe-signature')
  if (!sig) return NextResponse.json({ error: 'Missing signature' }, { status: 400 })

  let event: Stripe.Event
  try {
    event = await stripe.webhooks.constructEventAsync(body, sig, process.env.STRIPE_WEBHOOK_SECRET!)
  } catch (e) {
    console.error('Webhook signature-verificatie mislukt:', e instanceof Error ? e.message : e)
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  try {
    switch (event.type) {
      // ── Betaling geslaagd → toegang toekennen ──
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session

        // Alleen verwerken als de betaling écht rond is. Bij async
        // betaalmethoden (iDEAL) kan het event vroeg binnenkomen; de
        // definitieve bevestiging komt dan via checkout.session.async_payment_succeeded.
        if (session.payment_status !== 'paid') break
        await verleenToegangUitSessie(session)
        // Bewijs van de uitdrukkelijke instemming met directe levering
        // (bewijslast ligt bij de handelaar, art. 6:193j lid 2 BW).
        console.log(`Aankoop ${session.id}: voorwaarden-akkoord = ${session.consent?.terms_of_service ?? 'niet verzameld'}`)
        break
      }

      // Async betaalmethode (iDEAL/SEPA) definitief bevestigd
      case 'checkout.session.async_payment_succeeded': {
        const session = event.data.object as Stripe.Checkout.Session
        await verleenToegangUitSessie(session)
        break
      }

      // ── Terugbetaling → toegang intrekken ──
      // Bij een refund via het Stripe-dashboard zoeken we de bijbehorende
      // checkout-sessie op en verwijderen de aankoop, zodat de toegang vervalt.
      case 'charge.refunded': {
        const charge = event.data.object as Stripe.Charge
        // Stripe vuurt charge.refunded óók bij deelrestituties. Alleen bij een
        // VOLLEDIGE terugbetaling trekken we de toegang in (audit G1) — anders
        // kost een coulancekorting van €20 de klant zijn hele cursus.
        if (charge.amount_refunded < charge.amount) {
          console.log(`Gedeeltelijke refund (${charge.amount_refunded}/${charge.amount}) — toegang blijft`)
          break
        }
        const paymentIntent = typeof charge.payment_intent === 'string' ? charge.payment_intent : charge.payment_intent?.id
        if (!paymentIntent) break

        const sessies = await stripe.checkout.sessions.list({ payment_intent: paymentIntent, limit: 1 })
        const sessie = sessies.data[0]
        if (!sessie) break

        const { error } = await adminClient()
          .from('user_purchases')
          .delete()
          .eq('stripe_session_id', sessie.id)
        if (error) throw error
        console.log(`Toegang ingetrokken na refund voor sessie ${sessie.id}`)

        // Klaviyo-profiel terugzetten (status/lijsten volgen de database).
        // Best effort — een marketingfout mag geen webhook-retry veroorzaken.
        const refundUserId = sessie.metadata?.userId
        const refundEmail = sessie.customer_details?.email ?? sessie.customer_email ?? ''
        if (refundUserId && refundEmail) await syncKoopProfiel(refundUserId, refundEmail)
        break
      }

      default:
        // Overige events negeren we bewust
        break
    }
  } catch (e) {
    // Bij een verwerkingsfout geven we 500 terug — Stripe probeert het
    // dan automatisch opnieuw (retry-mechanisme van Stripe zelf).
    console.error(`Webhook-verwerking mislukt (${event.type}):`, e instanceof Error ? e.message : e)
    return NextResponse.json({ error: 'Processing failed' }, { status: 500 })
  }

  return NextResponse.json({ received: true })
}
