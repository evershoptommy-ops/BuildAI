import type { Metadata, Viewport } from 'next'
import { notFound } from 'next/navigation'
import { hasLocale, NextIntlClientProvider } from 'next-intl'
import { setRequestLocale } from 'next-intl/server'
import { ClerkProvider } from '@clerk/nextjs'
import { nlNL, enUS } from '@clerk/localizations'
import { Inter, Plus_Jakarta_Sans } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { routing } from '@/i18n/routing'
import { stats } from '@/data/cursussen'
import '../globals.css'
import ScrollProgress from '@/components/ScrollProgress'
import CookieBanner from '@/components/CookieBanner'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  display: 'swap',
  weight: ['400', '500', '600', '700', '800'],
})

export function generateStaticParams() {
  return routing.locales.map(locale => ({ locale }))
}

// viewport-fit=cover is vereist om env(safe-area-inset-*) te laten werken op
// iPhones met home-indicator (o.a. de sticky koopbalk).
export const viewport: Viewport = { viewportFit: 'cover' }

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const isEn = locale === 'en'
  return {
    metadataBase: new URL('https://clavify.io'),
    title: {
      default: isEn
        ? 'Clavify — Build AI tools and sell them to clients'
        : 'Clavify — Bouw AI-tools en verkoop ze aan klanten',
      template: '%s — Clavify',
    },
    description: isEn
      ? `${stats.aantalCursussen} hands-on AI courses. Learn to build AI tools, agents and automations with Claude and VS Code — and sell them to clients.`
      : `${stats.aantalCursussen} praktische AI-cursussen in het Nederlands. Leer AI-tools, agents en automatiseringen bouwen met Claude en VS Code — en verkoop ze aan klanten.`,
    openGraph: {
      type: 'website',
      locale: isEn ? 'en_US' : 'nl_NL',
      siteName: 'Clavify',
      title: isEn
        ? 'Clavify — Build AI tools and sell them to clients'
        : 'Clavify — Bouw AI-tools en verkoop ze aan klanten',
      description: isEn
        ? `${stats.aantalCursussen} hands-on AI courses. From Chrome extension to AI agency.`
        : `${stats.aantalCursussen} praktische AI-cursussen in het Nederlands. Van Chrome-extensie tot AI-bureau.`,
      // Geen expliciete images-config: de bestandsconventie (opengraph-image.tsx)
      // wint daar hoe dan ook van. Die genereert op de NL-site een /nl-URL die
      // 307't naar de prefixloze variant — geverifieerd dat Facebook, LinkedIn,
      // Twitter en WhatsApp die redirect volgen en de PNG correct ophalen.
    },
    twitter: {
      card: 'summary_large_image',
      title: isEn
        ? 'Clavify — Build AI tools and sell them to clients'
        : 'Clavify — Bouw AI-tools en verkoop ze aan klanten',
      description: isEn
        ? `${stats.aantalCursussen} hands-on AI courses. From Chrome extension to AI agency.`
        : `${stats.aantalCursussen} praktische AI-cursussen in het Nederlands. Van Chrome-extensie tot AI-bureau.`,
    },
  }
}

const gaId = process.env.NEXT_PUBLIC_GA_ID
// Dataset-/pixel-id is niet geheim (staat sowieso in de paginabron). Doorgeven
// als prop vanuit de server-env volstaat — geen aparte NEXT_PUBLIC-var nodig.
const metaPixelId = process.env.META_PIXEL_ID

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  setRequestLocale(locale)

  return (
    <ClerkProvider
      localization={locale === 'en' ? enUS : nlNL}
      signUpFallbackRedirectUrl="/welkom"
      signInFallbackRedirectUrl="/dashboard"
    >
      <html lang={locale} className={`h-full ${inter.variable} ${jakarta.variable}`}>
        <body className="min-h-full flex flex-col">
          <NextIntlClientProvider>
            {children}
            <ScrollProgress />
            <Analytics />
            {/* GA4 + Meta-pixel worden binnen de banner pas geladen ná toestemming (AVG) */}
            <CookieBanner gaId={gaId} metaPixelId={metaPixelId} />
          </NextIntlClientProvider>
        </body>
      </html>
    </ClerkProvider>
  )
}
