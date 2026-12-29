import type { Metadata } from 'next'
import Image from 'next/image'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import { prijs, prosePrijs } from '@/lib/valuta'
import { getLpData } from '@/lib/lpData'
import { getTrack } from '@/data/cursussen'
import { vertaalTrack } from '@/data/cursussen-en'
import CursusCheckoutButton from '@/components/CursusCheckoutButton'
import AkkoordRegel from '@/components/AkkoordRegel'
import FoundingMemberBanner from '@/components/FoundingMemberBanner'
import StickyCTA from '@/components/StickyCTA'
import ExitIntentPopup from '@/components/ExitIntentPopup'
import LpJuridisch from '@/components/LpJuridisch'
import LpGarantieBadge from '@/components/LpGarantieBadge'
import LpTracking from '@/components/LpTracking'

export const metadata: Metadata = { robots: { index: false, follow: false } }

export default async function LpDesktop({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations('LP')
  const th = await getTranslations('HoeHetWerkt')
  const tf = await getTranslations('FAQ')
  const tsh = await getTranslations('Showcase')
  const tc = await getTranslations('CtaSectie')
  const td = await getTranslations('CursusDetail')
  const d = await getLpData(locale)
  const sufx = locale === 'en' ? '-en' : ''

  const stap = (n: 1 | 2 | 3) => ({ titel: th(`stap${n}Titel`), tekst: th(`stap${n}Tekst`) })

  return (
    <main className="min-h-screen" style={{ background: '#0a0a0f', color: '#e5e7eb' }}>
      {/* D1 — top-balk */}
      <div style={{ position: 'sticky', top: 0, zIndex: 40, background: '#7c3aed', color: '#fff', textAlign: 'center', fontSize: 14, fontWeight: 600, padding: '2px 16px' }}>
        <span>{t('bewijs', { cursussen: d.stats.aantalCursussen, lessen: d.stats.aantalLessen })}</span>
        <Link href="/sign-up" style={{ display: 'inline-block', padding: '12px 10px', color: '#fff', marginLeft: 14, textDecoration: 'underline', fontWeight: 700 }} data-cta="lp-desktop-topbar-1">
          {t('headerCta')}
        </Link>
      </div>

      {/* D2 — hero (twee kolommen) */}
      <section className="px-8 py-20" style={{ background: 'radial-gradient(ellipse at top left, rgba(124,58,237,0.15) 0%, transparent 55%)' }}>
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-14 items-center">
          <div>
            <div style={{ display: 'inline-block', fontSize: 13, color: '#a78bfa', fontWeight: 600, background: 'rgba(124,58,237,.12)', border: '1px solid rgba(124,58,237,.3)', borderRadius: 999, padding: '6px 14px', marginBottom: 22 }}>
              {t('badge')}
            </div>
            <h1 style={{ fontSize: 52, fontWeight: 800, lineHeight: 1.08, letterSpacing: '-1.5px', marginBottom: 18 }}>{t('h1')}</h1>
            <p style={{ color: '#9ca3af', fontSize: 18, lineHeight: 1.6, marginBottom: 30, maxWidth: 500 }}>
              {t('h1Sub', { lessen: d.lpCursus.lessen.length, uren: d.lpUren })}
            </p>
            <div className="flex items-center gap-4">
              <Link href="/sign-up" className="inline-block">
                <button style={{ minHeight: 56, padding: '0 34px', background: 'linear-gradient(135deg, #7c3aed, #a855f7)', border: 'none', color: '#fff', borderRadius: 12, fontSize: 17, fontWeight: 700, cursor: 'pointer', boxShadow: '0 4px 24px rgba(124,58,237,.4)' }} data-cta="lp-desktop-hero-1">
                  {t('ctaGratis')}
                </button>
              </Link>
              <span style={{ color: '#6b7280', fontSize: 13.5 }}>{t('ctaMicro')}</span>
            </div>
          </div>
          <div className="flex justify-center">
            <div style={{ borderRadius: 16, overflow: 'hidden', border: '1px solid rgba(124,58,237,.25)', boxShadow: '0 30px 70px rgba(0,0,0,.5)' }}>
              <Image src={`/demo/screenshot-catalogus${sufx}.png`} alt={tsh('alt1')} width={1200} height={750} priority sizes="(max-width: 768px) 90vw, 560px" style={{ width: '100%', height: 'auto', display: 'block', maxWidth: 560 }} />
            </div>
          </div>
        </div>
      </section>

      {/* D3 — founding member */}
      <section className="px-8 pb-6">
        <FoundingMemberBanner aantal={d.foundingAantalNu} valuta={d.valuta} locale={locale} ctaHref="/sign-up" dataCta="lp-desktop-founding-1" />
      </section>

      {/* D4 — wat je bouwt (echte eindopdrachten) */}
      <section className="px-8 py-20" style={{ borderTop: '1px solid #1e1e30' }}>
        <div className="max-w-6xl mx-auto">
          <h2 style={{ fontSize: 34, fontWeight: 800, marginBottom: 6, textAlign: 'center' }}>{t('watJeBouwtTitel')}</h2>
          <p style={{ color: '#6b7280', fontSize: 16, marginBottom: 40, textAlign: 'center' }}>{t('watJeBouwtSub')}</p>
          <div className="grid md:grid-cols-3 gap-5">
            {d.uitgelicht.slice(0, 3).map(c => {
              const track = vertaalTrack(getTrack(c.track), locale)
              return (
                <Link key={c.slug} href={`/cursussen/${c.slug}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                  <div style={{ height: '100%', background: '#111118', border: '1px solid #1e1e30', borderTop: '3px solid #7c3aed', borderRadius: 16, padding: '24px 22px' }}>
                    <div style={{ fontSize: 13, color: '#a78bfa', fontWeight: 600, marginBottom: 10 }}>{track.emoji} {c.titel}</div>
                    <p style={{ fontSize: 14.5, color: '#d1d5db', lineHeight: 1.65, margin: 0 }}>
                      <span style={{ color: '#a855f7', fontWeight: 700 }}>{td('eindopdrachtLabel')}</span> {c.eindopdracht}
                    </p>
                  </div>
                </Link>
              )
            })}
          </div>
          <div className="text-center mt-8">
            <Link href="/cursussen" style={{ display: 'inline-block', padding: '12px 8px', color: '#a78bfa', fontSize: 15, fontWeight: 600, textDecoration: 'none' }}>
              {t('watJeBouwtAlle', { aantal: d.stats.aantalCursussen })}
            </Link>
          </div>
        </div>
      </section>

      {/* D5 — kies je startpunt */}
      <section className="px-8 py-20" style={{ borderTop: '1px solid #1e1e30', background: '#0d0d14' }}>
        <div className="max-w-5xl mx-auto text-center">
          <h2 style={{ fontSize: 28, fontWeight: 700, marginBottom: 8 }}>{t('startpuntTitel')}</h2>
          <p style={{ color: '#6b7280', fontSize: 15, marginBottom: 28 }}>{t('startpuntSub', { prijs: d.losPrijs })}</p>
          <div className="flex flex-wrap justify-center gap-3">
            {d.cursussen.map(c => {
              const track = vertaalTrack(getTrack(c.track), locale)
              return (
                <Link key={c.slug} href={`/cursussen/${c.slug}`} style={{ textDecoration: 'none' }}>
                  <div style={{ minHeight: 48, display: 'flex', alignItems: 'center', gap: 8, background: '#16161f', border: '1px solid #2a2a3a', borderRadius: 999, padding: '11px 18px', fontSize: 14, color: '#d1d5db' }}>
                    <span>{track.emoji}</span><span>{c.titel}</span>
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
      </section>

      {/* D6 — hoe het werkt */}
      <section className="px-8 py-20" style={{ borderTop: '1px solid #1e1e30' }}>
        <div className="max-w-5xl mx-auto">
          <h2 style={{ fontSize: 28, fontWeight: 700, marginBottom: 40, textAlign: 'center' }}>{t('hoeTitel')}</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {([1, 2, 3] as const).map(n => {
              const s = stap(n)
              return (
                <div key={n}>
                  <div style={{ width: 44, height: 44, borderRadius: 12, background: 'rgba(124,58,237,.15)', border: '1px solid rgba(124,58,237,.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#a855f7', fontWeight: 800, fontSize: 17, marginBottom: 16 }}>{n}</div>
                  <div style={{ fontWeight: 600, fontSize: 18, marginBottom: 8 }}>{s.titel}</div>
                  <div style={{ color: '#6b7280', fontSize: 14.5, lineHeight: 1.65 }}>{s.tekst}</div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* D7 — leeromgeving (echte screenshots) */}
      <section className="px-8 py-20" style={{ borderTop: '1px solid #1e1e30', background: '#0d0d14' }}>
        <div className="max-w-6xl mx-auto text-center">
          <h2 style={{ fontSize: 28, fontWeight: 700, marginBottom: 8 }}>{tsh('titel')}</h2>
          <p style={{ color: '#6b7280', fontSize: 15, marginBottom: 36 }}>{tsh('subtekst')}</p>
          <div className="grid md:grid-cols-2 gap-6">
            {[{ src: `screenshot-lesviewer${sufx}`, alt: tsh('alt2') }, { src: `screenshot-voortgang${sufx}`, alt: tsh('alt3') }].map(s => (
              <div key={s.src} style={{ borderRadius: 14, overflow: 'hidden', border: '1px solid rgba(124,58,237,.2)', boxShadow: '0 20px 50px rgba(0,0,0,.4)' }}>
                <Image src={`/demo/${s.src}.png`} alt={s.alt} width={1200} height={750} sizes="(max-width: 768px) 90vw, 540px" style={{ width: '100%', height: 'auto', display: 'block' }} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* D8 — pricing (3 tiers) */}
      <section className="px-8 py-20" style={{ borderTop: '1px solid #1e1e30' }}>
        <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-6 items-start">
          {/* Gratis */}
          <div style={{ background: '#111118', border: '1px solid #1e1e30', borderRadius: 18, padding: '30px 26px' }}>
            <div style={{ fontSize: 15, fontWeight: 600, color: '#9ca3af' }}>{t('gratisLabel')}</div>
            <div style={{ fontSize: 38, fontWeight: 800, margin: '6px 0' }}>{prijs(0, d.valuta)}</div>
            <div style={{ fontSize: 13, color: '#6b7280', marginBottom: 18 }}>{t('gratisPeriode')}</div>
            {[t('gratisF1'), t('gratisF2'), t('gratisF3')].map(f => (
              <div key={f} style={{ fontSize: 14, color: '#d1d5db', marginBottom: 10 }}>✓ {f}</div>
            ))}
            <Link href="/sign-up" className="block">
              <button style={{ width: '100%', minHeight: 50, marginTop: 12, background: 'transparent', border: '1px solid #2a2a3a', color: '#e5e7eb', borderRadius: 10, fontSize: 15, fontWeight: 600, cursor: 'pointer' }} data-cta="lp-desktop-prijzen-gratis">
                {t('gratisCta')}
              </button>
            </Link>
          </div>
          {/* Losse cursus — uitgelicht */}
          <div style={{ background: '#111118', border: '1px solid rgba(124,58,237,.5)', borderRadius: 18, padding: '30px 26px', boxShadow: '0 0 50px rgba(124,58,237,.15)', transform: 'scale(1.03)' }}>
            <div style={{ fontSize: 15, fontWeight: 600, color: '#a855f7' }}>{t('losLabel')}</div>
            <div style={{ fontSize: 38, fontWeight: 800, margin: '6px 0' }}>{d.losPrijs}</div>
            <div className="mt-1 mb-3">
              <FoundingMemberBanner aantal={d.foundingAantalNu} valuta={d.valuta} variant="compact" locale={locale} />
            </div>
            {[t('losFeatureDuur', { lessen: d.lpCursus.lessen.length, uren: d.lpUren }), t('losF2'), t('losF3'), t('losF4')].map(f => (
              <div key={f} style={{ fontSize: 14, color: '#d1d5db', marginBottom: 10 }}>✓ {f}</div>
            ))}
            <div className="mt-3">
              <CursusCheckoutButton product={d.lpCursus.slug} label={t('losCta', { prijs: d.losPrijs })} fullWidth dataCta="lp-desktop-prijzen-los" />
            </div>
            <LpGarantieBadge />
            <AkkoordRegel />
          </div>
          {/* Alles-in-één bundel */}
          <div style={{ background: '#111118', border: '1px solid #1e1e30', borderRadius: 18, padding: '30px 26px' }}>
            <div style={{ fontSize: 15, fontWeight: 600, color: '#9ca3af' }}>{t('allesLabel')}</div>
            <div style={{ fontSize: 38, fontWeight: 800, margin: '6px 0 2px' }}>{d.allesPrijs}</div>
            {/* Geen doorstreepte "was"-prijs: {losTotaal} is geen eerdere prijs van
                dit pakket maar de som van de losse cursussen. Expliciet labelen. */}
            <div style={{ fontSize: 13, color: '#6b7280', marginBottom: 8 }}>{t('allesVergelijk', { losTotaal: d.losTotaal })}</div>
            <div style={{ display: 'inline-block', fontSize: 12.5, fontWeight: 700, color: '#34d399', background: 'rgba(52,211,153,.1)', border: '1px solid rgba(52,211,153,.3)', borderRadius: 999, padding: '5px 12px', marginBottom: 12 }}>
              {t('allesBesparing', { besparing: d.besparing, pct: d.besparingPct })}
            </div>
            <div style={{ fontSize: 13, color: '#6b7280', marginBottom: 18 }}>{t('allesUitleg', { allesPrijs: d.allesPrijs, losTotaal: d.losTotaal, aantal: d.stats.aantalCursussen, losPrijs: d.losPrijs })}</div>
            <CursusCheckoutButton product={d.alles.id} label={t('allesCta')} fullWidth dataCta="lp-desktop-prijzen-alles" />
            <LpGarantieBadge />
            <AkkoordRegel />
          </div>
        </div>
      </section>

      {/* D9 — FAQ */}
      <section className="px-8 py-20" style={{ borderTop: '1px solid #1e1e30', background: '#0d0d14' }}>
        <div className="max-w-3xl mx-auto">
          <h2 style={{ fontSize: 28, fontWeight: 700, marginBottom: 24, textAlign: 'center' }}>{tf('titel')}</h2>
          <div className="flex flex-col gap-3">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <details key={i} className="faq-item">
                <summary className="faq-vraag"><span style={{ fontSize: 15.5, fontWeight: 500 }}>{prosePrijs(tf(`v${i}`), d.valuta)}</span><span aria-hidden className="faq-chevron">∨</span></summary>
                <p className="faq-antwoord">{prosePrijs(tf(`a${i}`), d.valuta)}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* D10 — finale CTA */}
      <section className="px-8 py-24 text-center" style={{ background: 'linear-gradient(135deg, rgba(124,58,237,.15), rgba(168,85,247,.05))', borderTop: '1px solid #1e1e30' }}>
        <div className="max-w-2xl mx-auto">
          <h2 style={{ fontSize: 34, fontWeight: 800, marginBottom: 12 }}>{tc('titel')}</h2>
          <p style={{ color: '#9ca3af', fontSize: 16, marginBottom: 28 }}>{tc('subtekst', { cursussen: d.stats.aantalCursussen, lessen: d.stats.aantalLessen })}</p>
          <Link href="/sign-up" className="inline-block">
            <button style={{ minHeight: 56, padding: '0 40px', background: '#fff', border: 'none', color: '#0a0a0f', borderRadius: 12, fontSize: 17, fontWeight: 700, cursor: 'pointer' }} data-cta="lp-desktop-finale-1">
              {tc('cta')}
            </button>
          </Link>
          <div className="mt-8"><LpJuridisch /></div>
        </div>
      </section>

      <StickyCTA product={d.lpCursus.slug} label={t('losCta', { prijs: d.losPrijs })} tekstDesktop={t('stickyTekst', { prijs: d.losPrijs })} drempel={500} dataCta="lp-desktop-sticky-1" />
      <ExitIntentPopup />
      <LpTracking variant="desktop" locale={locale} valuta={d.valuta} />
    </main>
  )
}
