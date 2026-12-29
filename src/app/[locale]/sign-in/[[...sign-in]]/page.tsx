import type { Metadata } from 'next'
import { SignIn } from '@clerk/nextjs'
import { setRequestLocale } from 'next-intl/server'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  return { title: locale === 'en' ? 'Sign in' : 'Inloggen', robots: { index: false, follow: true } }
}


export default async function SignInPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  setRequestLocale(locale)
  const prefix = locale === 'en' ? '/en' : ''

  return (
    <main className="min-h-screen flex items-center justify-center" style={{ background: '#0a0a0f' }}>
      <div className="flex flex-col items-center gap-6">
        <div className="text-2xl font-bold">
          <span style={{ color: '#a855f7' }}>✦ Clavify</span>
        </div>
        {/* Taalbewuste redirects: standaard naar het dashboard in dezelfde taal.
            fallback (geen force) zodat een les-gedreven login terugkeert naar de les. */}
        <SignIn
          fallbackRedirectUrl={`${prefix}/dashboard`}
          signUpUrl={`${prefix}/sign-up`}
        />
      </div>
    </main>
  )
}
