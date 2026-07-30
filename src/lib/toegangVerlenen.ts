import { createClient } from '@supabase/supabase-js'
import type Stripe from 'stripe'
import { klaviyoNaAankoop } from '@/lib/klaviyoAankoop'
import { metaCapiPurchase } from '@/lib/metaCapi'

// Kent de gekochte cursus/bundel toe op basis van een geverifieerde,
// betaalde Stripe-checkout-sessie. Idempotent via de unique constraint
// (user_id, product): tweemaal aanroepen levert nooit een dubbele rij op.
//
// Wordt vanuit twee plekken aangeroepen:
//  1. de Stripe-webhook (checkout.session.completed) — het normale pad
//  2. de succespagina, als fallback wanneer de webhook wegvalt (Stripe down,
//     deploy-moment). Zo krijgt een klant die betaalde altijd toegang.
export async function verleenToegangUitSessie(session: Stripe.Checkout.Session): Promise<void> {
  if (session.payment_status !== 'paid') return
  const userId = session.metadata?.userId
  const product = session.metadata?.product ?? 'premium'
  if (!userId) return

  const db = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } }
  )

  // amount staat in de kleinste eenheid van de afgerekende valuta (centen/pence);
  // valuta legt vast welke, zodat de admin-omzet £/$/€ uit elkaar kan houden.
  const valuta = session.metadata?.valuta ?? (session.currency ?? 'eur').toUpperCase()
  const basisRij = {
    user_id: userId,
    product,
    stripe_session_id: session.id,
    amount: session.amount_total,
    purchased_at: new Date().toISOString(),
  }

  const { error } = await db.from('user_purchases').upsert(
    { ...basisRij, valuta },
    { onConflict: 'user_id,product' }
  )
  if (error) {
    // Vangnet: bestaat de valuta-kolom nog niet (migratie nog niet gedraaid),
    // dan alsnog opslaan zónder valuta — toegang mag hier nooit op stuklopen.
    const kolomOntbreekt = error.code === 'PGRST204' || /valuta/i.test(error.message)
    if (!kolomOntbreekt) throw error
    const { error: fallbackError } = await db.from('user_purchases').upsert(
      basisRij,
      { onConflict: 'user_id,product' }
    )
    if (fallbackError) throw fallbackError
    console.warn('user_purchases.valuta-kolom ontbreekt — aankoop opgeslagen zonder valuta. Draai de migratie.')
  }

  // Marketing (Klaviyo): Placed Order + profiel bijwerken. Best effort en
  // idempotent via de sessie-id — mag hier ná de toegang, nooit ervoor.
  await klaviyoNaAankoop(session)
  // Meta Conversions API: Purchase-event (server-side). Ook best effort.
  await metaCapiPurchase(session)
}
