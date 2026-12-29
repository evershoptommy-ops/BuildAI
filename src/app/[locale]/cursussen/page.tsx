import { auth } from '@clerk/nextjs/server'
import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import LandingNav from '@/components/LandingNav'
import Footer from '@/components/Footer'
import CursusCatalogus from '@/components/CursusCatalogus'
import { stats, cursussen } from '@/data/cursussen'
import { bundelsVoorLocale, tracksVoorLocale } from '@/data/cursussen-en'
import { prijs } from '@/lib/valuta'
import { huidigeValuta } from '@/lib/valutaServer'
import CursusCheckoutButton from '@/components/CursusCheckoutButton'
import AkkoordRegel from '@/components/AkkoordRegel'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const isEn = locale === 'en'
  const pad = isEn ? '/en/cursussen' : '/cursussen'
  return {
    title: isEn ? 'All courses' : 'Alle cursussen',
    description: isEn
      ? `${stats.aantalCursussen} hands-on AI courses across 4 tracks: Building with Claude, Automation & Agents, AI Entrepreneurship and AI Social Media & Ads.`
      : `${stats.aantalCursussen} praktische AI-cursussen in 4 tracks: Bouwen met Claude, Automation & Agents, Ondernemen met AI en AI Social Media & Ads.`,
    alternates: {
      canonical: pad,
      languages: { nl: '/cursussen', en: '/en/cursussen', 'x-default': '/cursussen' },
    },
    openGraph: {
      type: 'website',
      locale: isEn ? 'en_US' : 'nl_NL',
      siteName: 'Clavify',
      title: isEn ? 'All courses — Clavify' : 'Alle cursussen — Clavify',
      description: isEn
        ? `${stats.aantalCursussen} hands-on AI courses across 4 tracks.`
        : `${stats.aantalCursussen} praktische AI-cursussen in 4 tracks.`,
      url: pad,
    },
  }
}

export default async function CursussenPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  setRequestLocale(locale)
  const { userId } = await auth()
  const t = await getTranslations('Catalogus')
  const valuta = await huidigeValuta()

  const bundels = bundelsVoorLocale(locale)
  const tracks = tracksVoorLocale(locale)
  const allesInEen = bundels.find(b => b.id === 'bundel-alles-in-een')!
  const trackBundels = bundels.filter(b => b.id !== 'bundel-alles-in-een')

  return (
    <main className="min-h-screen" style={{ background: '#0a0a0f', color: '#e5e7eb' }}>
      <LandingNav isSignedIn={!!userId} />

      {/* Header */}
      <section className="px-5 sm:px-8 md:px-12 pt-16 pb-10 text-center relative" style={{ overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: 0, left: '50%', transform: 'translateX(-50%)', width: 600, height: 400, background: 'radial-gradient(ellipse, rgba(124,58,237,0.12) 0%, transparent 70%)', pointerEvents: 'none' }} />
        <div style={{ color: '#a855f7', fontSize: 13, fontWeight: 600, marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.1em' }} className="relative">{t('eyebrow')}</div>
        <h1 className="text-3xl md:text-4xl font-extrabold mb-4 relative" style={{ letterSpacing: '-1px' }}>
          {t('titel', { cursussen: stats.aantalCursussen, lessen: stats.aantalLessen, uur: stats.totaalUren })}
        </h1>
        <p className="max-w-xl mx-auto relative" style={{ color: '#6b7280', fontSize: 15, lineHeight: 1.7 }}>
          {t('subtekst')}
        </p>
      </section>

      {/* Catalogus met filters */}
      <section className="px-5 sm:px-8 md:px-12 pb-16">
        <div className="max-w-6xl mx-auto">
          <CursusCatalogus valuta={valuta} />
          <AkkoordRegel />
        </div>
      </section>

      {/* Track-bundels */}
      <section id="bundels" className="px-5 sm:px-8 md:px-12 py-14" style={{ borderTop: '1px solid #1e1e30' }}>
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-2xl md:text-3xl font-bold mb-3">{t('bundelsTitel')}</h2>
            <p style={{ color: '#6b7280', fontSize: 15 }}>{t('bundelsSubtekst')}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            {trackBundels.map(bundel => {
              const trackId = bundel.id.replace('bundel-', '')
              const track = tracks.find(tr => tr.id === trackId)
              const bundelCursussen = cursussen.filter(c => bundel.cursusSlugs.includes(c.slug))
              const lessen = bundelCursussen.reduce((s, c) => s + c.lessen.length, 0)
              const losTotaal = 97 * bundel.cursusSlugs.length
              return (
                <div key={bundel.id} className="flex flex-col" style={{ background: '#111118', border: '1px solid rgba(124,58,237,.25)', borderRadius: 18, padding: '26px 24px' }}>
                  <div style={{ fontSize: 26, marginBottom: 10 }}>{track?.emoji}</div>
                  <div className="font-bold text-base mb-1">{track?.naam}</div>
                  <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 12 }}>{t('bundelCursussen', { aantal: bundel.cursusSlugs.length, lessen })}</div>
                  <p style={{ color: '#9ca3af', fontSize: 13, lineHeight: 1.6, flex: 1 }}>{bundel.omschrijving}</p>
                  <div className="mt-5 mb-2">
                    <span style={{ fontSize: 28, fontWeight: 800 }}>{prijs(bundel.prijs, valuta)}</span>
                    <span style={{ color: '#6b7280', fontSize: 13, marginLeft: 8, textDecoration: 'line-through' }}>{prijs(losTotaal, valuta)}</span>
                  </div>
                  <div style={{ fontSize: 12, color: '#34d399', fontWeight: 600, marginBottom: 16 }}>{t('bundelBesparing', { bedrag: prijs(losTotaal - bundel.prijs, valuta) })}</div>
                  <CursusCheckoutButton product={bundel.id} label={t('bundelKoop', { prijs: prijs(bundel.prijs, valuta) })} fullWidth />
                  <AkkoordRegel />
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Alles-in-één bundel */}
      <section className="px-5 sm:px-8 md:px-12 py-14" style={{ borderTop: '1px solid #1e1e30', background: '#111118' }}>
        <div className="max-w-3xl mx-auto text-center">
          <div style={{ background: 'rgba(124,58,237,.06)', border: '1px solid rgba(124,58,237,.35)', borderRadius: 20, padding: '36px 28px', position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', width: 400, height: 250, background: 'radial-gradient(ellipse, rgba(124,58,237,0.15) 0%, transparent 70%)', pointerEvents: 'none' }} />
            <div className="relative">
              <div style={{ fontSize: 11, fontWeight: 700, padding: '3px 12px', borderRadius: 999, background: '#7c3aed', color: '#fff', display: 'inline-block', marginBottom: 16 }}>{t('bundelBadge')}</div>
              <h2 className="text-2xl font-bold mb-2">{allesInEen.naam}</h2>
              <p style={{ color: '#9ca3af', fontSize: 14, marginBottom: 8 }}>{allesInEen.omschrijving}</p>
              <div className="mb-6">
                <span style={{ fontSize: 36, fontWeight: 800 }}>{prijs(allesInEen.prijs, valuta)}</span>
                <span style={{ color: '#6b7280', fontSize: 14, marginLeft: 8, textDecoration: 'line-through' }}>{t('bundelDoorstreept', { bedrag: prijs(97 * stats.aantalCursussen, valuta) })}</span>
              </div>
              <CursusCheckoutButton product={allesInEen.id} label={t('bundelCta', { prijs: prijs(allesInEen.prijs, valuta) })} />
              <div className="flex justify-center"><AkkoordRegel /></div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  )
}
