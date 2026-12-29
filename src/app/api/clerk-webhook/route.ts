import { NextResponse } from 'next/server'
import { Webhook } from 'svix'
import { createClient } from '@supabase/supabase-js'
import { clerkClient } from '@clerk/nextjs/server'
import { klaviyoActief, upsertProfiel, vindOfMaakLijst, voegToeAanLijst, LIJST } from '@/lib/klaviyo'
import { stuurMetaEvent } from '@/lib/metaCapi'

// Clerk-webhook voor AVG-naleving: als een gebruiker zijn account verwijdert,
// ruimen we zijn leergegevens (voortgang, streaks) op. Aankopen bewaren we —
// die vallen onder de wettelijke fiscale bewaarplicht (7 jaar) en zijn
// gepseudonimiseerd (alleen een Clerk-user-id, geen naam/e-mail).
//
// Verwerkt ook "user.created" (nieuw Klaviyo-profiel op de gratis-lijst) en
// "session.created" (bijhouden van laatste_login, voor Flow 3 — inactieve
// gebruikers). Beide zijn best effort; faalt Klaviyo, dan blijft de webhook
// gewoon 200 geven.
//
// Configuratie (eenmalig, handmatig):
//   1. Clerk Dashboard → Webhooks → endpoint https://www.clavify.io/api/clerk-webhook
//   2. Abonneer op de events "user.created", "user.deleted" én "session.created"
//   3. Zet de signing secret als CLERK_WEBHOOK_SECRET in Vercel

function adminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } }
  )
}

export async function POST(req: Request) {
  const secret = process.env.CLERK_WEBHOOK_SECRET
  if (!secret) {
    console.error('CLERK_WEBHOOK_SECRET niet geconfigureerd')
    return NextResponse.json({ error: 'Webhook niet geconfigureerd', code: 'not_configured' }, { status: 503 })
  }

  const body = await req.text()
  const headers = {
    'svix-id': req.headers.get('svix-id') ?? '',
    'svix-timestamp': req.headers.get('svix-timestamp') ?? '',
    'svix-signature': req.headers.get('svix-signature') ?? '',
  }

  let event: {
    type: string
    data: {
      id?: string
      user_id?: string // aanwezig op session.*-events
      email_addresses?: { id: string; email_address: string }[]
      primary_email_address_id?: string | null
      first_name?: string | null
      last_name?: string | null
      unsafe_metadata?: { locale?: string; marketingOptIn?: boolean; pixelConsent?: boolean } | null
    }
  }
  try {
    event = new Webhook(secret).verify(body, headers) as typeof event
  } catch (e) {
    console.error('Clerk-webhook signatuur ongeldig:', e instanceof Error ? e.message : e)
    return NextResponse.json({ error: 'Invalid signature', code: 'invalid_signature' }, { status: 400 })
  }

  try {
    if (event.type === 'user.deleted') {
      const userId = event.data.id
      if (userId) {
        const db = adminClient()
        // Leergegevens verwijderen (recht op vergetelheid). Aankopen blijven
        // staan voor de boekhoudkundige bewaarplicht.
        await Promise.all([
          db.from('user_progress').delete().eq('user_id', userId),
          db.from('user_streaks').delete().eq('user_id', userId),
          db.from('page_views').delete().eq('user_id', userId),
        ])
        console.log(`Leergegevens opgeruimd na accountverwijdering: ${userId}`)
      }
    }

    // Nieuwe gebruiker → Klaviyo-profiel op de gratis-lijst. Best effort:
    // eigen try/catch zodat een Klaviyo-hapering de webhook niet laat falen
    // (anders zou Clerk blijven retryen voor iets puur marketing-gerelateerds).
    if (event.type === 'user.created' && klaviyoActief()) {
      try {
        const d = event.data
        const primair = d.email_addresses?.find(e => e.id === d.primary_email_address_id)
        const email = primair?.email_address ?? d.email_addresses?.[0]?.email_address
        if (email) {
          const taal = d.unsafe_metadata?.locale === 'en' ? 'en' : 'nl'
          const optIn = d.unsafe_metadata?.marketingOptIn === true
          const nu = new Date().toISOString()
          const profielId = await upsertProfiel(email, {
            voornaam: d.first_name,
            achternaam: d.last_name,
            properties: {
              clavify_status: 'gratis',
              registratie_datum: nu,
              laatste_login: nu, // startwaarde, zodat iedereen vanaf dag 1 een waarde heeft
              taal,
              clerk_user_id: d.id,
              marketing_optin: optIn,
              ...(optIn ? { marketing_optin_op: nu } : {}), // tijdstip = bewijs van de toestemming
            },
          })
          // Marketinglijst alleen bij expliciete opt-in (art. 11.7 Tw). Het profiel
          // zelf blijft wél aangemaakt: dat voedt de transactionele aankoopmails.
          if (profielId && optIn) {
            const lijstId = await vindOfMaakLijst(LIJST.GRATIS)
            if (lijstId) await voegToeAanLijst(lijstId, profielId)
          }
          console.log(`Klaviyo-profiel aangemaakt voor nieuwe gebruiker (${email})`)
        }
      } catch (e) {
        console.error('Klaviyo-registratiekoppeling mislukt:', e instanceof Error ? e.message : e)
      }
    }

    // Meta Conversions API: CompleteRegistration (server-side). Staat los van
    // Klaviyo — dit is de conversie waarop de advertentiecampagne optimaliseert.
    // Zelfde eventId als het browser-event in RegistratieTracker.tsx, zodat Meta
    // dedupliceert. Best effort: een Meta-storing mag de webhook niet laten falen.
    //
    // Toestemming: de webhook heeft geen toegang tot de cookies van de bezoeker,
    // dus we lezen de pixeltoestemming die bij het registreren is meegestuurd
    // (SignUpMetOptIn). Ontbreekt of is die false, dan sturen we niets — geen
    // advertentietracking zonder toestemming (AVG).
    if (event.type === 'user.created') {
      try {
        const d = event.data
        if (d.id && d.unsafe_metadata?.pixelConsent === true) {
          const primair = d.email_addresses?.find(e => e.id === d.primary_email_address_id)
          const email = primair?.email_address ?? d.email_addresses?.[0]?.email_address
          const prefix = d.unsafe_metadata?.locale === 'en' ? '/en' : ''
          await stuurMetaEvent({
            eventName: 'CompleteRegistration',
            email,
            eventId: `signup_${d.id}`,
            eventSourceUrl: `${process.env.NEXT_PUBLIC_APP_URL}${prefix}/welkom`,
          })
        }
      } catch (e) {
        console.error('Meta CompleteRegistration mislukt:', e instanceof Error ? e.message : e)
      }
    }

    // Nieuwe sessie (inlog) → laatste_login bijwerken. Voedt Flow 3
    // (inactieve gebruikers). Best effort, zelfde reden als hierboven.
    if (event.type === 'session.created' && klaviyoActief()) {
      try {
        const userId = event.data.user_id
        if (userId) {
          const clerk = await clerkClient()
          const u = await clerk.users.getUser(userId)
          const primair = u.emailAddresses.find(e => e.id === u.primaryEmailAddressId)
          const email = primair?.emailAddress ?? u.emailAddresses[0]?.emailAddress
          if (email) {
            await upsertProfiel(email, { properties: { laatste_login: new Date().toISOString() } })
          }
        }
      } catch (e) {
        console.error('Klaviyo laatste_login-update mislukt:', e instanceof Error ? e.message : e)
      }
    }
  } catch (e) {
    console.error('Clerk-webhook verwerking mislukt:', e instanceof Error ? e.message : e)
    return NextResponse.json({ error: 'Processing failed', code: 'processing_failed' }, { status: 500 })
  }

  return NextResponse.json({ received: true })
}
