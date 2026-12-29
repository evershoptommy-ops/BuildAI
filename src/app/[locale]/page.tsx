import { auth } from '@clerk/nextjs/server'
import type { Metadata } from 'next'
import { Fragment, type ReactNode } from 'react'
import { ArrowRight, Zap, Bot, TrendingUp, Check } from 'lucide-react'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import LandingNav from '@/components/LandingNav'
import WatJeBouwt from '@/components/WatJeBouwt'
import FoundingMemberBanner from '@/components/FoundingMemberBanner'
import { foundingAantal } from '@/lib/foundingMember'
import FAQ from '@/components/FAQ'
import Footer from '@/components/Footer'
import HeroSection from '@/components/HeroSection'
import NumberTicker from '@/components/NumberTicker'
import StickyCTA from '@/components/StickyCTA'
import LeeromgevingShowcase from '@/components/LeeromgevingShowcase'
import { stats, bundels, cursusUren } from '@/data/cursussen'
import { cursussenVoorLocale, tracksVoorLocale } from '@/data/cursussen-en'
import { prijs, prosePrijs, type Valuta } from '@/lib/valuta'
import { huidigeValuta } from '@/lib/valutaServer'
import NiveauBadge from '@/components/NiveauBadge'

// Zet het valutasymbool om in rich-text-prose (bevat een <link>). Alleen de
// tekstdelen krijgen het symbool geswapt; het link-element bevat geen prijs.
function swapValutaInRich(node: ReactNode, valuta: Valuta): ReactNode {
  if (valuta === 'EUR') return node
  if (typeof node === 'string') return prosePrijs(node, valuta)
  if (Array.isArray(node)) return node.map((n, i) => <Fragment key={i}>{swapValutaInRich(n, valuta)}</Fragment>)
  return node
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  return {
    alternates: {
      canonical: locale === 'en' ? '/en' : '/',
      languages: { nl: '/', en: '/en', 'x-default': '/' },
    },
  }
}

export default async function LandingPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  setRequestLocale(locale)
  const { userId } = await auth()

  const t = await getTranslations('HoeHetWerkt')
  const ts = await getTranslations('Stats')
  const tu = await getTranslations('Uitgelicht')
  const tl = await getTranslations('Leerpad')
  const tv = await getTranslations('VoorWie')
  const tp = await getTranslations('Prijzen')
  const tc = await getTranslations('CtaSectie')
  const tn = await getTranslations('Niveau')
  const valuta = await huidigeValuta()
  const foundingAantalNu = await foundingAantal()

  const cursussen = cursussenVoorLocale(locale)
  const tracks = tracksVoorLocale(locale)
  const allesPrijs = bundels.find(b => b.id === 'bundel-alles-in-een')!.prijs
  const losTotaal = 97 * stats.aantalCursussen
  // Grootste besparing van een track-bundel t.o.v. de cursussen los kopen
  const trackBesparing = Math.max(
    ...bundels.filter(b => b.id !== 'bundel-alles-in-een').map(b => 97 * b.cursusSlugs.length - b.prijs)
  )

  const steps = [
    { n: '01', title: t('stap1Titel'), desc: t('stap1Tekst') },
    { n: '02', title: t('stap2Titel'), desc: t('stap2Tekst') },
    { n: '03', title: t('stap3Titel'), desc: t('stap3Tekst') },
  ]

  const losseFeatures = [
    tp('losFeature1'),
    tp('losFeature2'),
    tp('losFeature3'),
    tp('losFeature4'),
    tp('losFeature5'),
  ]

  const trackFeatures = [
    tp('trackFeature1'),
    prosePrijs(tp('trackFeature2'), valuta),
    tp('trackFeature3'),
    tp('trackFeature4'),
    tp('trackFeature5'),
  ]

  const allesFeatures = [
    tp('allesFeature1'),
    tp('allesFeature2', { lessen: stats.aantalLessen, uur: stats.totaalUren }),
    tp('allesFeature3'),
    tp('allesFeature4'),
    tp('allesFeature5'),
    tp('allesFeature6'),
  ]

  // Vul SOCIALE_PROFIELEN alleen met URL's die echt bestaan — een verzonnen of
  // dood profiel is een fout in het schema. Idem LOGO_URL: pas invullen als
  // public/logo.png er echt staat (een 404-logo is slechter dan geen logo).
  const SOCIALE_PROFIELEN: string[] = []
  const LOGO_URL: string | null = null

  const organizationSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Clavify',
    url: 'https://clavify.io',
    description: locale === 'en'
      ? 'Course platform where entrepreneurs and freelancers learn to build and sell AI tools with Claude and VS Code.'
      : 'Nederlands cursusplatform waar ondernemers en zzp\'ers leren AI-tools te bouwen en te verkopen met Claude en VS Code.',
    email: 'support@clavify.io',
    ...(LOGO_URL ? { logo: { '@type': 'ImageObject', url: LOGO_URL, width: 512, height: 512 } } : {}),
    ...(SOCIALE_PROFIELEN.length ? { sameAs: SOCIALE_PROFIELEN } : {}),
    // 'Worldwide' bestaat niet in schema.org; areaServed verwacht een Place.
    // Op de Engelse site is er geen geografische beperking, dus weglaten.
    ...(locale === 'en'
      ? {}
      : { areaServed: [{ '@type': 'Country', name: 'NL' }, { '@type': 'Country', name: 'BE' }] }),
  }

  // FAQPage-markup uit de echte, platte keys (FAQ.v1..v8 / FAQ.a1..a8).
  // Server-side, want prosePrijs heeft de valuta uit de cookie nodig —
  // useValuta() zou bij de eerste render altijd EUR opleveren.
  const tf = await getTranslations('FAQ')
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [1, 2, 3, 4, 5, 6, 7, 8].map(i => ({
      '@type': 'Question',
      name: prosePrijs(tf(`v${i}`), valuta),
      acceptedAnswer: { '@type': 'Answer', text: prosePrijs(tf(`a${i}`), valuta) },
    })),
  }

  return (
    <main className="min-h-screen pb-24 sm:pb-20" style={{ background: '#0a0a0f', color: '#e5e7eb' }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

      {/* NAV — client component met hamburger menu */}
      <LandingNav isSignedIn={!!userId} />

      {/* HERO */}
      <HeroSection />

      {/* STATS BAR */}
      <div style={{ borderTop: '1px solid #1e1e30', borderBottom: '1px solid #1e1e30', background: '#111118' }} className="px-5 sm:px-8 md:px-12 py-5">
        <div className="max-w-5xl mx-auto flex flex-wrap justify-center gap-x-10 gap-y-4">
          {[
            { icon: '🎓', value: stats.aantalCursussen, suffix: '', label: ts('cursussen') },
            { icon: '📖', value: stats.aantalLessen, suffix: '', label: ts('lessen') },
            { icon: '⏱️', value: stats.totaalUren, suffix: '+', label: ts('uurMateriaal') },
          ].map((item) => (
            <div key={item.label} className="flex items-center gap-3">
              <span style={{ fontSize: 20 }}>{item.icon}</span>
              <div>
                <div style={{ color: '#e5e7eb', fontSize: 20, fontWeight: 800, lineHeight: 1 }}>
                  <NumberTicker value={item.value} suffix={item.suffix} />
                </div>
                <div style={{ color: '#6b7280', fontSize: 12, marginTop: 2 }}>{item.label}</div>
              </div>
            </div>
          ))}
          <div className="flex items-center gap-3">
            <span style={{ fontSize: 20 }}>🎁</span>
            <div>
              <div style={{ color: '#e5e7eb', fontSize: 15, fontWeight: 700, lineHeight: 1 }}>{ts('gratis')}</div>
              <div style={{ color: '#6b7280', fontSize: 12, marginTop: 2 }}>{ts('teStarten')}</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span style={{ fontSize: 20 }}>∞</span>
            <div>
              <div style={{ color: '#e5e7eb', fontSize: 15, fontWeight: 700, lineHeight: 1 }}>{ts('levenslang')}</div>
              <div style={{ color: '#6b7280', fontSize: 12, marginTop: 2 }}>{ts('toegang')}</div>
            </div>
          </div>
        </div>
      </div>

      {/* FOUNDING MEMBER — rendert niets zolang FOUNDING.actief false is */}
      <div className="px-5 sm:px-8 md:px-12 pt-10">
        <FoundingMemberBanner aantal={foundingAantalNu} valuta={valuta} locale={locale} ctaHref="/cursussen" />
      </div>

      {/* HOE HET WERKT */}
      <section id="hoe-het-werkt" style={{ borderTop: '1px solid #1e1e30', background: '#111118' }} className="px-5 sm:px-8 md:px-12 py-14 md:py-20">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-10 md:mb-14">
            <div style={{ color: '#a855f7', fontSize: 13, fontWeight: 600, marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.1em' }}>{t('eyebrow')}</div>
            <h2 className="text-2xl md:text-3xl font-bold">{t('titel')}</h2>
          </div>
          <div className="flex flex-col gap-4">
            {steps.map((step) => (
              <div key={step.n} className="flex gap-4 md:gap-6 items-start" style={{ background: '#16161f', border: '1px solid #1e1e30', borderRadius: 16, padding: '20px 20px' }}>
                <div style={{ width: 40, height: 40, borderRadius: 12, background: 'rgba(124,58,237,.15)', border: '1px solid rgba(124,58,237,.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#a855f7', fontWeight: 800, fontSize: 13, flexShrink: 0 }}>
                  {step.n}
                </div>
                <div>
                  <div className="font-semibold text-sm md:text-base mb-1">{step.title}</div>
                  <div style={{ color: '#6b7280', fontSize: 13, lineHeight: 1.6 }}>{step.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* UITGELICHTE CURSUSSEN */}
      <section id="cursus" style={{ borderTop: '1px solid #1e1e30' }} className="px-5 sm:px-8 md:px-12 py-14 md:py-20">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-10 md:mb-14">
            <div style={{ color: '#a855f7', fontSize: 13, fontWeight: 600, marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.1em' }}>{tu('eyebrow')}</div>
            <h2 className="text-2xl md:text-3xl font-bold mb-3">{tu('titel', { aantal: stats.aantalCursussen })}</h2>
            <p style={{ color: '#6b7280', fontSize: 15 }}>{tu('subtekst')}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mb-10">
            {cursussen.filter(c => c.uitgelicht).map(c => {
              const track = tracks.find(t => t.id === c.track)!
              return (
                <Link key={c.slug} href={`/cursussen/${c.slug}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                  <div className="flex flex-col h-full" style={{ background: '#111118', border: '1px solid rgba(124,58,237,.25)', borderRadius: 18, padding: '26px 24px' }}>
                    <div className="flex items-center gap-2 mb-3 flex-wrap">
                      <NiveauBadge niveau={c.niveau} />
                      <span style={{ fontSize: 12, color: '#a78bfa', fontWeight: 600 }}>{track.emoji} {track.naam}</span>
                    </div>
                    <div className="font-bold text-base mb-2">{c.titel}</div>
                    <p style={{ color: '#6b7280', fontSize: 13, lineHeight: 1.6, flex: 1 }}>{c.omschrijving}</p>
                    <div className="flex items-center justify-between mt-4 pt-4" style={{ borderTop: '1px solid #1e1e30' }}>
                      <span style={{ fontSize: 12, color: '#6b7280' }}>{tu('lessenUur', { lessen: c.lessen.length, uur: cursusUren(c) })}</span>
                      <span style={{ fontSize: 16, fontWeight: 800 }}>{prijs(c.prijs, valuta)}</span>
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>

          <div className="text-center">
            <Link href="/cursussen">
              <button style={{ background: 'transparent', border: '1px solid rgba(124,58,237,.4)', color: '#a78bfa', borderRadius: 12, padding: '12px 28px', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
                {tu('bekijkAlle', { aantal: stats.aantalCursussen })} <ArrowRight size={14} style={{ display: 'inline', marginLeft: 4 }} />
              </button>
            </Link>
          </div>
        </div>
      </section>

      {/* LEERPAD */}
      <section style={{ borderTop: '1px solid #1e1e30', background: '#111118' }} className="px-5 sm:px-8 md:px-12 py-14 md:py-20">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-10 md:mb-14">
            <div style={{ color: '#a855f7', fontSize: 13, fontWeight: 600, marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.1em' }}>{tl('eyebrow')}</div>
            <h2 className="text-2xl md:text-3xl font-bold mb-3">{tl('titel')}</h2>
            <p style={{ color: '#6b7280', fontSize: 15 }}>{tl('subtekst')}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
            {tracks.map(track => (
              <div key={track.id} style={{ background: '#16161f', border: '1px solid #1e1e30', borderRadius: 18, padding: '24px 22px' }}>
                <div className="mb-5">
                  <div style={{ fontSize: 22, marginBottom: 8 }}>{track.emoji}</div>
                  <div className="font-bold text-base mb-1">{track.naam}</div>
                  <div style={{ fontSize: 12, color: '#6b7280' }}>{track.tagline}</div>
                </div>

                {/* Tijdlijn */}
                <div style={{ position: 'relative', paddingLeft: 22 }}>
                  <div style={{ position: 'absolute', left: 7, top: 8, bottom: 8, width: 2, background: 'linear-gradient(180deg, rgba(124,58,237,.5), rgba(124,58,237,.08))' }} />
                  {cursussen.filter(c => c.track === track.id).map((c, i) => (
                    <Link key={c.slug} href={`/cursussen/${c.slug}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                      <div className="flex items-start gap-3 relative" style={{ padding: '8px 0', marginLeft: -22 }}>
                        <div style={{
                          width: 16, height: 16, borderRadius: '50%', flexShrink: 0, marginTop: 2,
                          background: i === 0 ? '#7c3aed' : '#16161f',
                          border: `2px solid ${i === 0 ? '#a855f7' : '#2a2a3a'}`,
                          zIndex: 1,
                        }} />
                        <div>
                          <div style={{ fontSize: 13, fontWeight: 600, color: '#d1d5db', lineHeight: 1.4 }}>{c.titel}</div>
                          <div style={{ fontSize: 11, color: '#6b7280' }}>{tn(c.niveau)} · {tl('lessenLabel', { aantal: c.lessen.length })}</div>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* VOOR WIE */}
      <section style={{ borderTop: '1px solid #1e1e30', background: '#111118' }} className="px-5 sm:px-8 md:px-12 py-14 md:py-20">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-10 md:mb-14">
            <div style={{ color: '#a855f7', fontSize: 13, fontWeight: 600, marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.1em' }}>{tv('eyebrow')}</div>
            <h2 className="text-2xl md:text-3xl font-bold">{tv('titel')}</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { icon: <Zap size={20} />, title: tv('beginnersTitel'), desc: tv('beginnersTekst') },
              { icon: <Bot size={20} />, title: tv('freelancersTitel'), desc: tv('freelancersTekst') },
              { icon: <TrendingUp size={20} />, title: tv('ondernemersTitel'), desc: tv('ondernemersTekst') },
            ].map((item, i) => (
              <div key={i} style={{ background: '#16161f', border: '1px solid #1e1e30', borderRadius: 16, padding: '24px 20px' }}>
                <div style={{ width: 44, height: 44, background: 'rgba(124,58,237,.12)', border: '1px solid rgba(124,58,237,.25)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#a855f7', marginBottom: 16 }}>
                  {item.icon}
                </div>
                <div className="font-semibold mb-2">{item.title}</div>
                <div style={{ color: '#6b7280', fontSize: 13, lineHeight: 1.6 }}>{item.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <WatJeBouwt locale={locale} />

      {/* LEEROMGEVING SHOWCASE */}
      <LeeromgevingShowcase />

      {/* PRIJZEN */}
      <section id="prijzen" style={{ borderTop: '1px solid #1e1e30' }} className="px-5 sm:px-8 md:px-12 py-14 md:py-20">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-10 md:mb-14">
            <div style={{ color: '#a855f7', fontSize: 13, fontWeight: 600, marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.1em' }}>{tp('eyebrow')}</div>
            <h2 className="text-2xl md:text-3xl font-bold mb-3">{tp('titel')}</h2>
            <p style={{ color: '#6b7280', fontSize: 15 }}>{tp('subtekst')}</p>
            <div className="mt-4">
              <FoundingMemberBanner aantal={foundingAantalNu} valuta={valuta} variant="compact" locale={locale} />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-5">
            {/* Losse cursus */}
            <div style={{ background: '#111118', border: '1px solid #1e1e30', borderRadius: 20, padding: '28px 24px' }}>
              <div className="text-sm font-semibold mb-1" style={{ color: '#6b7280' }}>{tp('losLabel')}</div>
              <div className="text-4xl font-bold mb-1">{prijs(97, valuta)}</div>
              <div className="text-sm mb-6" style={{ color: '#6b7280' }}>{tp('losPeriode')}</div>
              <div className="flex flex-col gap-3 mb-8">
                {losseFeatures.map(f => (
                  <div key={f} className="flex items-start gap-3 text-sm">
                    <Check size={15} style={{ color: '#34d399', marginTop: 2, flexShrink: 0 }} />
                    <span style={{ color: '#9ca3af' }}>{f}</span>
                  </div>
                ))}
              </div>
              <Link href="/cursussen">
                <button style={{ width: '100%', background: 'transparent', border: '1px solid #2a2a3a', color: '#e5e7eb', borderRadius: 10, padding: '11px 0', fontSize: 14, fontWeight: 600, cursor: 'pointer', minHeight: 48, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {tp('losCta')}
                </button>
              </Link>
            </div>
            {/* Track-bundel */}
            <div className="flex flex-col" style={{ background: '#111118', border: '1px solid #1e1e30', borderRadius: 20, padding: '28px 24px' }}>
              <div className="text-sm font-semibold mb-1" style={{ color: '#a78bfa' }}>{tp('trackLabel')}</div>
              <div className="text-4xl font-bold mb-1">{prosePrijs(tp('trackVanaf'), valuta)}</div>
              <div className="text-sm mb-6" style={{ color: '#6b7280' }}>{tp('trackPeriode')}</div>
              <div className="flex flex-col gap-3 mb-8 flex-1">
                {trackFeatures.map(f => (
                  <div key={f} className="flex items-start gap-3 text-sm">
                    <Check size={15} style={{ color: '#34d399', marginTop: 2, flexShrink: 0 }} />
                    <span style={{ color: '#9ca3af' }}>{f}</span>
                  </div>
                ))}
              </div>
              <Link href="/cursussen#bundels">
                <button style={{ width: '100%', background: 'transparent', border: '1px solid rgba(124,58,237,.4)', color: '#a78bfa', borderRadius: 10, padding: '11px 0', fontSize: 14, fontWeight: 600, cursor: 'pointer', minHeight: 48, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {tp('trackCta')}
                </button>
              </Link>
            </div>
            {/* Alles-in-één */}
            <div style={{ position: 'relative' }}>
              <style>{`
                @keyframes ringPulse {
                  0%, 100% { transform: scale(1); opacity: .85; }
                  50%      { transform: scale(1.018); opacity: .3; }
                }
                .pulse-ring {
                  animation: ringPulse 2.6s ease-in-out infinite;
                  will-change: transform, opacity;
                }
                @media (prefers-reduced-motion: reduce) {
                  .pulse-ring { animation: none; opacity: .6; }
                }
              `}</style>
              <div className="pulse-ring" aria-hidden style={{ position: 'absolute', inset: -3, borderRadius: 23, border: '2px solid rgba(168,85,247,.5)', pointerEvents: 'none' }} />
              <div style={{ background: 'rgba(124,58,237,.06)', border: '1px solid rgba(124,58,237,.35)', borderRadius: 20, padding: '28px 24px', position: 'relative', overflow: 'hidden', boxShadow: '0 0 40px rgba(124,58,237,.15)', height: '100%' }}>
              <div style={{ position: 'absolute', top: 16, right: 16, fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 999, background: '#7c3aed', color: '#fff' }}>{tp('allesBadge')}</div>
              <div className="text-sm font-semibold mb-1" style={{ color: '#a855f7' }}>{tp('allesLabel')}</div>
              <div className="text-4xl font-bold mb-1">{prijs(allesPrijs, valuta)} <span style={{ fontSize: 16, fontWeight: 500, color: '#6b7280', textDecoration: 'line-through' }}>{prijs(losTotaal, valuta)}</span></div>
              <div className="text-sm mb-6" style={{ color: '#6b7280' }}>{tp('allesPeriode')}</div>
              <div className="flex flex-col gap-3 mb-8">
                {allesFeatures.map(f => (
                  <div key={f} className="flex items-start gap-3 text-sm">
                    <Check size={15} style={{ color: '#a855f7', marginTop: 2, flexShrink: 0 }} />
                    <span style={{ color: '#e5e7eb' }}>{f}</span>
                  </div>
                ))}
              </div>
              <Link href="/cursussen">
                <button style={{ width: '100%', background: '#7c3aed', border: 'none', color: '#fff', borderRadius: 10, padding: '12px 0', fontSize: 14, fontWeight: 600, cursor: 'pointer', minHeight: 48, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {tp('allesCta')}
                </button>
              </Link>
              </div>
            </div>
          </div>

          {/* Track-bundels */}
          <p className="text-center mt-6" style={{ color: '#6b7280', fontSize: 13 }}>
            {swapValutaInRich(tp.rich('trackBundels', {
              link: chunks => <Link href="/cursussen" style={{ color: '#a78bfa' }}>{chunks}</Link>,
            }), valuta)}
          </p>

          {/* Feature-vergelijking */}
          <div className="mt-10" style={{ background: '#111118', border: '1px solid #1e1e30', borderRadius: 16, overflow: 'hidden' }}>
            <div className="grid grid-cols-[1fr_58px_58px_58px] sm:grid-cols-[1fr_90px_90px_90px]" style={{ borderBottom: '1px solid #1e1e30', background: '#16161f' }}>
              <div style={{ padding: '12px 20px', fontSize: 12, fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '.08em' }}>{tp('vergelijkKop')}</div>
              <div style={{ padding: '12px 4px', fontSize: 12, fontWeight: 700, color: '#9ca3af', textAlign: 'center' }}>{prosePrijs(tp('vergelijkLos'), valuta)}</div>
              <div style={{ padding: '12px 4px', fontSize: 12, fontWeight: 700, color: '#a78bfa', textAlign: 'center' }}>{prosePrijs(tp('vergelijkTrack'), valuta)}</div>
              <div style={{ padding: '12px 4px', fontSize: 12, fontWeight: 700, color: '#a855f7', textAlign: 'center' }}>{prosePrijs(tp('vergelijkAlles'), valuta)}</div>
            </div>
            {[
              { f: tp('rij1'), free: true, track: true, premium: true },
              { f: tp('rij2'), free: true, track: true, premium: true },
              { f: tp('rij3'), free: true, track: true, premium: true },
              { f: tp('rij4'), free: true, track: true, premium: true },
              { f: tp('rijTrack', { bedrag: trackBesparing }), free: false, track: true, premium: true },
              { f: tp('rij5', { cursussen: stats.aantalCursussen, lessen: stats.aantalLessen }), free: false, track: false, premium: true },
              { f: tp('rij6'), free: false, track: false, premium: true },
              { f: tp('rij7'), free: false, track: false, premium: true },
              { f: tp('rij8', { bedrag: losTotaal - allesPrijs }), free: false, track: false, premium: true },
            ].map((row, i, arr) => (
              <div key={row.f} className="grid grid-cols-[1fr_58px_58px_58px] sm:grid-cols-[1fr_90px_90px_90px]" style={{ borderBottom: i < arr.length - 1 ? '1px solid #1e1e30' : 'none' }}>
                <div style={{ padding: '11px 20px', fontSize: 13, color: '#9ca3af' }}>{row.f}</div>
                <div style={{ padding: '11px 4px', textAlign: 'center' }}>
                  {row.free
                    ? <Check size={15} style={{ color: '#34d399', display: 'inline' }} />
                    : <span style={{ color: '#3f3f50', fontSize: 14 }}>—</span>}
                </div>
                <div style={{ padding: '11px 4px', textAlign: 'center' }}>
                  {row.track
                    ? <Check size={15} style={{ color: '#34d399', display: 'inline' }} />
                    : <span style={{ color: '#3f3f50', fontSize: 14 }}>—</span>}
                </div>
                <div style={{ padding: '11px 4px', textAlign: 'center', background: 'rgba(124,58,237,.04)' }}>
                  {row.premium
                    ? <Check size={15} style={{ color: '#34d399', display: 'inline' }} />
                    : <span style={{ color: '#3f3f50', fontSize: 14 }}>—</span>}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <FAQ />

      {/* CTA */}
      <section style={{ borderTop: '1px solid #1e1e30', background: '#111118' }} className="px-5 sm:px-8 py-14 md:py-20 text-center">
        <div style={{ position: 'relative' }}>
          <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', width: 500, height: 300, background: 'radial-gradient(ellipse, rgba(124,58,237,0.2) 0%, transparent 70%)', pointerEvents: 'none' }} />
          <h2 className="text-3xl md:text-4xl font-bold mb-4 relative">{tc('titel')}</h2>
          <p className="text-base md:text-lg mb-8 max-w-xl mx-auto relative" style={{ color: '#6b7280' }}>
            {tc('subtekst', { cursussen: stats.aantalCursussen, lessen: stats.aantalLessen })}
          </p>
          <Link href="/cursussen">
            <button style={{ background: '#7c3aed', border: 'none', color: '#fff', borderRadius: 12, padding: '14px 36px', fontSize: 16, fontWeight: 600, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 8, position: 'relative' }}>
              {tc('cta')} <ArrowRight size={16} />
            </button>
          </Link>
          <p className="mt-5 text-sm relative" style={{ color: '#6b7280' }}>
            {tc('vraag')} <a href="mailto:support@clavify.io" style={{ color: '#a855f7', textDecoration: 'underline' }}>support@clavify.io</a>
          </p>
        </div>
      </section>

      <Footer />

      {/* Sticky CTA — verschijnt na 400px scroll */}
      <StickyCTA />

    </main>
  )
}
