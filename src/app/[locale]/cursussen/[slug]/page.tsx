import { auth } from '@clerk/nextjs/server'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { Check, Clock, BookOpen, Award } from 'lucide-react'
import LandingNav from '@/components/LandingNav'
import Footer from '@/components/Footer'
import LessenAccordion from '@/components/LessenAccordion'
import CursusCheckoutButton from '@/components/CursusCheckoutButton'
import StickyCTA from '@/components/StickyCTA'
import AkkoordRegel from '@/components/AkkoordRegel'
import { cursussen, getCursus, cursusMinuten, cursusUren } from '@/data/cursussen'
import { vertaalCursus, vertaalTrack, bundelsVoorLocale } from '@/data/cursussen-en'
import { getTrack } from '@/data/cursussen'
import { prijs } from '@/lib/valuta'
import { huidigeValuta } from '@/lib/valutaServer'
import { routing } from '@/i18n/routing'
import NiveauBadge from '@/components/NiveauBadge'
import Breadcrumbs from '@/components/Breadcrumbs'

export function generateStaticParams() {
  return routing.locales.flatMap(locale => cursussen.map(c => ({ locale, slug: c.slug })))
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale, slug } = await params
  const basis = getCursus(slug)
  if (!basis) return {}
  const cursus = vertaalCursus(basis, locale)
  const isEn = locale === 'en'
  const pad = isEn ? `/en/cursussen/${cursus.slug}` : `/cursussen/${cursus.slug}`
  return {
    title: cursus.titel,
    description: cursus.omschrijving,
    alternates: {
      canonical: pad,
      languages: {
        nl: `/cursussen/${cursus.slug}`,
        en: `/en/cursussen/${cursus.slug}`,
        'x-default': `/cursussen/${cursus.slug}`,
      },
    },
    openGraph: {
      type: 'website',
      locale: isEn ? 'en_US' : 'nl_NL',
      siteName: 'Clavify',
      title: `${cursus.titel} — Clavify`,
      description: cursus.omschrijving,
      url: pad,
    },
  }
}

export default async function CursusPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params
  setRequestLocale(locale)
  const { userId } = await auth()
  const basis = getCursus(slug)
  if (!basis) notFound()

  const t = await getTranslations('CursusDetail')
  const tb = await getTranslations('Breadcrumbs')
  const valuta = await huidigeValuta()

  const cursus = vertaalCursus(basis, locale)
  const track = vertaalTrack(getTrack(cursus.track), locale)
  const trackBundel = bundelsVoorLocale(locale).find(b => b.id === `bundel-${cursus.track}`)

  const courseSchema = {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: cursus.titel,
    description: cursus.omschrijving,
    url: `https://clavify.io${locale === 'en' ? '/en' : ''}/cursussen/${cursus.slug}`,
    inLanguage: locale,
    provider: {
      '@type': 'Organization',
      name: 'Clavify',
      url: 'https://clavify.io',
    },
    offers: {
      '@type': 'Offer',
      price: cursus.prijs,
      priceCurrency: valuta,
      availability: 'https://schema.org/InStock',
      url: `https://clavify.io${locale === 'en' ? '/en' : ''}/cursussen/${cursus.slug}`,
    },
    hasCourseInstance: {
      '@type': 'CourseInstance',
      courseMode: 'online',
      courseWorkload: `PT${cursusMinuten(cursus)}M`,
    },
    numberOfCredits: cursus.lessen.length,
    educationalLevel: cursus.niveau,
  }

  return (
    <main className="min-h-screen pb-24 sm:pb-20" style={{ background: '#0a0a0f', color: '#e5e7eb' }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(courseSchema) }} />
      <LandingNav isSignedIn={!!userId} />

      {/* HERO */}
      <section className="px-5 sm:px-8 md:px-12 pt-16 pb-12 relative" style={{ overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: 0, left: '50%', transform: 'translateX(-50%)', width: 700, height: 400, background: 'radial-gradient(ellipse, rgba(124,58,237,0.13) 0%, transparent 70%)', pointerEvents: 'none' }} />
        <div className="max-w-4xl mx-auto relative">
          <div className="mb-5">
            <Breadcrumbs items={[
              { naam: tb('home'), href: '/' },
              { naam: tb('cursussen'), href: '/cursussen' },
              { naam: cursus.titel },
            ]} />
          </div>
          <div className="flex items-center gap-2 mb-5 flex-wrap">
            <span style={{ fontSize: 12, color: '#a78bfa', fontWeight: 600 }}>{track.emoji} {track.naam}</span>
            <span style={{ color: '#3f3f50' }}>·</span>
            <NiveauBadge niveau={cursus.niveau} />
          </div>

          <h1 className="text-3xl md:text-4xl xl:text-5xl font-extrabold mb-5 max-w-2xl" style={{ letterSpacing: '-1px', lineHeight: 1.15 }}>
            {cursus.titel}
          </h1>
          <p className="text-base md:text-lg max-w-2xl mb-8 leading-relaxed" style={{ color: '#9ca3af' }}>
            {cursus.omschrijving}
          </p>

          <div className="flex items-center gap-6 mb-8 flex-wrap" style={{ fontSize: 13, color: '#6b7280' }}>
            <span className="flex items-center gap-2"><BookOpen size={14} /> {t('lessen', { aantal: cursus.lessen.length })}</span>
            <span className="flex items-center gap-2"><Clock size={14} /> {t('uur', { aantal: cursusUren(cursus) })}</span>
            <span className="flex items-center gap-2"><Award size={14} /> {t('certificaat')}</span>
          </div>

          <div className="flex items-center gap-5 flex-wrap">
            <CursusCheckoutButton product={cursus.slug} label={t('startCta', { prijs: prijs(cursus.prijs, valuta) })} />
            <span style={{ fontSize: 13, color: '#6b7280' }}>{t('voorwaardenRegel')}</span>
          </div>
          <AkkoordRegel />

          {/* Verifieerbaar productbewijs — bewust geen reviews/aantallen (audit 1B.3) */}
          <ul className="flex flex-wrap gap-x-6 gap-y-2 mt-6 list-none p-0" style={{ fontSize: 13, color: '#9ca3af' }}>
            <li>{t('lessen', { aantal: cursus.lessen.length })} · {t('minuten', { aantal: cursus.lessen.reduce((s, l) => s + l.duur, 0) })}</li>
            <li>{t('bewijsLes1Gratis')}</li>
            <li>{t('certificaat')}</li>
          </ul>
          <p className="mt-4 max-w-2xl" style={{ fontSize: 13, color: '#9ca3af', lineHeight: 1.7 }}>
            <span style={{ color: '#a855f7', fontWeight: 700 }}>{t('eindopdrachtLabel')}</span>{' '}
            {cursus.eindopdracht}
          </p>
        </div>
      </section>

      {/* WAT JE LEERT */}
      <section className="px-5 sm:px-8 md:px-12 py-12" style={{ borderTop: '1px solid #1e1e30', background: '#111118' }}>
        <div className="max-w-4xl mx-auto">
          <h2 className="text-xl md:text-2xl font-bold mb-6">{t('watJeLeertTitel')}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {cursus.watJeLeert.map(item => (
              <div key={item} className="flex items-start gap-3" style={{ background: '#16161f', border: '1px solid #1e1e30', borderRadius: 12, padding: '14px 16px' }}>
                <Check size={16} style={{ color: '#34d399', marginTop: 2, flexShrink: 0 }} />
                <span style={{ fontSize: 14, color: '#d1d5db', lineHeight: 1.6 }}>{item}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* LESSEN */}
      <section className="px-5 sm:px-8 md:px-12 py-12" style={{ borderTop: '1px solid #1e1e30' }}>
        <div className="max-w-4xl mx-auto">
          <h2 className="text-xl md:text-2xl font-bold mb-2">{t('inhoudTitel')}</h2>
          <p style={{ color: '#6b7280', fontSize: 14, marginBottom: 24 }}>
            {t('inhoudSubtekst', { lessen: cursus.lessen.length, minuten: cursus.lessen.reduce((s, l) => s + l.duur, 0) })}
          </p>
          <LessenAccordion slug={cursus.slug} lessen={cursus.lessen} />
        </div>
      </section>

      {/* EINDOPDRACHT */}
      <section className="px-5 sm:px-8 md:px-12 py-12" style={{ borderTop: '1px solid #1e1e30', background: '#111118' }}>
        <div className="max-w-4xl mx-auto">
          <div style={{ background: 'rgba(124,58,237,.06)', border: '1px solid rgba(124,58,237,.25)', borderRadius: 16, padding: '28px 26px' }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#a855f7', textTransform: 'uppercase', letterSpacing: '.1em', marginBottom: 10 }}>{t('eindopdrachtLabel')}</div>
            <p style={{ fontSize: 16, color: '#e5e7eb', fontWeight: 600, lineHeight: 1.6, margin: 0 }}>
              {cursus.eindopdracht}
            </p>
          </div>
        </div>
      </section>

      {/* DOCENT */}
      <section className="px-5 sm:px-8 md:px-12 py-12" style={{ borderTop: '1px solid #1e1e30' }}>
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-5 flex-wrap" style={{ background: '#111118', border: '1px solid #1e1e30', borderRadius: 16, padding: '26px 28px' }}>
            <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'linear-gradient(135deg, #7c3aed, #a855f7)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, fontWeight: 800, color: '#fff', flexShrink: 0 }}>
              T
            </div>
            <div className="flex-1 min-w-[220px]">
              <div className="font-bold text-base">Tommy van Kasteren</div>
              <div style={{ fontSize: 13, color: '#a78bfa', marginBottom: 6 }}>{t('docentRol')}</div>
              <p style={{ fontSize: 13, color: '#6b7280', lineHeight: 1.7, margin: 0 }}>
                {t('docentBio')}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* BUNDEL UPSELL + CTA */}
      <section className="px-5 sm:px-8 md:px-12 py-14 text-center" style={{ borderTop: '1px solid #1e1e30', background: '#111118' }}>
        <div className="max-w-2xl mx-auto">
          <h2 className="text-2xl font-bold mb-3">{t('klaarTitel')}</h2>
          <p style={{ color: '#6b7280', fontSize: 14, marginBottom: 28 }}>
            {t('klaarSubtekst', { lessen: cursus.lessen.length, prijs: prijs(cursus.prijs, valuta) })}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <CursusCheckoutButton product={cursus.slug} label={t('startCta', { prijs: prijs(cursus.prijs, valuta) })} />
            {trackBundel && (
              <CursusCheckoutButton product={trackBundel.id} label={t('heleTrack', { prijs: prijs(trackBundel.prijs, valuta) })} />
            )}
          </div>
          <div className="flex justify-center"><AkkoordRegel /></div>
          {trackBundel && (
            <p style={{ fontSize: 12, color: '#6b7280', marginTop: 16 }}>
              {t('bundelTip', { track: track.naam, aantal: trackBundel.cursusSlugs.length })}
            </p>
          )}
        </div>
      </section>

      <StickyCTA
        product={cursus.slug}
        label={t('startCta', { prijs: prijs(cursus.prijs, valuta) })}
        tekstMobiel={t('lessen', { aantal: cursus.lessen.length })}
        tekstDesktop={t('voorwaardenRegel')}
      />

      <Footer />
    </main>
  )
}
