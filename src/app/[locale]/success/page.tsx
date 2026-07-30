import { redirect } from 'next/navigation'
import type { Metadata } from 'next'
import Stripe from 'stripe'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import PurchaseTracker from '@/components/PurchaseTracker'
import { verleenToegangUitSessie } from '@/lib/toegangVerlenen'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  return {
    title: locale === 'en' ? 'Payment successful' : 'Betaling gelukt',
    robots: { index: false, follow: false },
  }
}

export default async function SuccessPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>
  searchParams: Promise<{ session_id?: string }>
}) {
  const { locale } = await params
  setRequestLocale(locale)
  const { session_id } = await searchParams
  if (!session_id) redirect('/')

  const t = await getTranslations('Succes')

  // Server-side validatie bij Stripe — voorkomt dat iemand met een
  // verzonnen session_id een succespagina (en purchase event) triggert
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)
  let session: Stripe.Checkout.Session
  try {
    session = await stripe.checkout.sessions.retrieve(session_id)
  } catch {
    redirect('/')
  }

  if (session.payment_status !== 'paid') redirect('/')

  // Fallback voor als de Stripe-webhook wegvalt: ken de toegang hier ook toe.
  // Idempotent — draaide de webhook al, dan gebeurt er niets dubbels.
  try {
    await verleenToegangUitSessie(session)
  } catch (e) {
    console.error('Toegang toekennen op succespagina mislukt:', e instanceof Error ? e.message : e)
  }

  const amount = (session.amount_total ?? 19700) / 100
  const currency = (session.currency ?? 'eur').toUpperCase()

  return (
    <main className="min-h-screen flex items-center justify-center px-5" style={{ background: '#0a0a0f', color: '#e5e7eb' }}>
      {/* GA4 + Meta purchase event — vuurt eenmalig client-side (met dedup) */}
      <PurchaseTracker transactionId={session.id} value={amount} currency={currency} />

      <div style={{ maxWidth: 480, width: '100%', textAlign: 'center', position: 'relative' }}>
        <div style={{ position: 'absolute', top: '20%', left: '50%', transform: 'translate(-50%,-50%)', width: 400, height: 300, background: 'radial-gradient(ellipse, rgba(124,58,237,0.15) 0%, transparent 70%)', pointerEvents: 'none' }} />

        <div style={{ background: '#111118', border: '1px solid rgba(124,58,237,.3)', borderRadius: 24, padding: '48px 40px', position: 'relative' }}>
          <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'rgba(16,185,129,.12)', border: '1px solid rgba(16,185,129,.35)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, margin: '0 auto 24px' }}>
            ✓
          </div>

          <h1 className="text-2xl font-extrabold mb-3" style={{ letterSpacing: '-0.5px' }}>
            {t('titel')}
          </h1>

          <p style={{ color: '#9ca3af', fontSize: 15, lineHeight: 1.8, marginBottom: 8 }}>
            {t.rich('welkom', {
              sterk: chunks => <strong style={{ color: '#e5e7eb' }}>{chunks}</strong>,
            })}
          </p>
          <p style={{ color: '#6b7280', fontSize: 13, marginBottom: 32 }}>
            {t('bevestiging')}
          </p>

          <Link href="/dashboard">
            <button style={{ width: '100%', background: 'linear-gradient(135deg, #7c3aed, #a855f7)', border: 'none', color: '#fff', borderRadius: 12, padding: '14px 28px', fontSize: 16, fontWeight: 600, cursor: 'pointer', boxShadow: '0 4px 20px rgba(124,58,237,0.3)' }}>
              {t('cta')}
            </button>
          </Link>

          <div style={{ marginTop: 20, fontSize: 12, color: '#6b7280' }}>
            {t('vragen')} <a href="mailto:support@clavify.io" style={{ color: '#a855f7' }}>support@clavify.io</a>
          </div>
        </div>
      </div>
    </main>
  )
}
