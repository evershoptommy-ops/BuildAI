import type { Metadata } from 'next'
import { setRequestLocale } from 'next-intl/server'
import SignUpMetOptIn from '@/components/SignUpMetOptIn'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  return { title: locale === 'en' ? 'Create account' : 'Account aanmaken', robots: { index: false, follow: true } }
}


export default async function SignUpPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  setRequestLocale(locale)
  const prefix = locale === 'en' ? '/en' : ''

  return (
    <main className="min-h-screen flex items-center justify-center py-10" style={{ background: '#0a0a0f' }}>
      <div className="flex flex-col items-center gap-6">
        <div className="text-2xl font-bold">
          <span style={{ color: '#a855f7' }}>✦ Clavify</span>
        </div>
        {/* Taalbewuste redirects: nieuwe gebruiker in dezelfde taal naar /welkom.
            fallback (geen force) zodat een les-gedreven signup terugkeert naar de les
            en de checkout-hervat-route zijn redirect_url behoudt. */}
        <SignUpMetOptIn locale={locale} prefix={prefix} />
      </div>
    </main>
  )
}
