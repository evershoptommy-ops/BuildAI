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
import LpJuridisch from '@/components/LpJuridisch'
import LpGarantieBadge from '@/components/LpGarantieBadge'
import LpTracking from '@/components/LpTracking'

export const metadata: Metadata = { robots: { index: false, follow: false } }

export default async function LpMobiel({ params }: { params: Promise<{ locale: string }> }) {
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
    <main className="min-h-screen pb-28" style={{ background: '#0a0a0f', color: '#e5e7eb' }}>
      {/* M1 — sticky mini-banner */}
      <div style={{ position: 'sticky', top: 0, zIndex: 40, background: '#7c3aed', color: '#fff', textAlign: 'center', fontSize: 13, fontWeight: 600, padding: '11px 12px' }}>
        {t('bewijs', { cursussen: d.stats.aantalCursussen, lessen: d.stats.aantalLessen })}
      </div>

      {/* M2 — hero */}
      <section className="px-5 pt-10 pb-8" style={{ background: 'radial-gradient(ellipse at top, rgba(124,58,237,0.15) 0%, transparent 60%)' }}>
        <div style={{ display: 'inline-block', fontSize: 12, color: '#a78bfa', fontWeight: 600, background: 'rgba(124,58,237,.12)', border: '1px solid rgba(124,58,237,.3)', borderRadius: 999, padding: '5px 12px', marginBottom: 18 }}>
          {t('badge')}
        </div>
        <h1 style={{ fontSize: 32, fontWeight: 800, lineHeight: 1.15, letterSpacing: '-1px', marginBottom: 14 }}>{t('h1')}</h1>
        <p style={{ color: '#9ca3af', fontSize: 15, lineHeight: 1.6, marginBottom: 24 }}>
          {t('h1Sub', { lessen: d.lpCursus.lessen.length, uren: d.lpUren })}
        </p>
        <Link href="/sign-up" className="block">
          <button style={{ width: '100%', minHeight: 56, background: 'linear-gradient(135deg, #7c3aed, #a855f7)', border: 'none', color: '#fff', borderRadius: 12, fontSize: 16, fontWeight: 700, cursor: 'pointer', boxShadow: '0 4px 20px rgba(124,58,237,.35)' }} data-cta="lp-mobiel-hero-1">
            {t('ctaGratis')}
          </button>
        </Link>
        <p style={{ color: '#6b7280', fontSize: 12.5, textAlign: 'center', marginTop: 10 }}>{t('ctaMicro')}</p>
      </section>

      {/* M3 — founding member (rendert niets zolang actief:false) */}
      <div className="px-5 pb-2">
        <FoundingMemberBanner aantal={d.foundingAantalNu} valuta={d.valuta} locale={locale} ctaHref="/sign-up" dataCta="lp-mobiel-founding-1" />
      </div>

      {/* M4 — wat je bouwt (echte eindopdrachten) */}
      <section className="px-5 py-10" style={{ borderTop: '1px solid #1e1e30' }}>
        <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 4 }}>{t('watJeBouwtTitel')}</h2>
        <p style={{ color: '#6b7280', fontSize: 14, marginBottom: 20 }}>{t('watJeBouwtSub')}</p>
        <div className="flex flex-col gap-3">
          {d.uitgelicht.slice(0, 3).map(c => {
            const track = vertaalTrack(getTrack(c.track), locale)
            return (
              <Link key={c.slug} href={`/cursussen/${c.slug}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                <div style={{ background: '#111118', border: '1px solid #1e1e30', borderLeft: '3px solid #7c3aed', borderRadius: 14, padding: '16px 18px' }}>
                  <div style={{ fontSize: 12, color: '#a78bfa', fontWeight: 600, marginBottom: 6 }}>{track.emoji} {c.titel}</div>
                  <p style={{ fontSize: 13.5, color: '#d1d5db', lineHeight: 1.6, margin: 0 }}>
                    <span style={{ color: '#a855f7', fontWeight: 700 }}>{td('eindopdrachtLabel')}</span> {c.eindopdracht}
                  </p>
                </div>
              </Link>
            )
          })}
        </div>
        <div className="text-center mt-6">
          <Link href="/cursussen" style={{ display: 'inline-block', padding: '12px 8px', color: '#a78bfa', fontSize: 14, fontWeight: 600, textDecoration: 'none' }}>
            {t('watJeBouwtAlle', { aantal: d.stats.aantalCursussen })}
          </Link>
        </div>
      </section>

      {/* M5 — kies je startpunt (pill-grid uit echte cursussen) */}
      <section className="px-5 py-10" style={{ borderTop: '1px solid #1e1e30' }}>
        <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 16, textAlign: 'center' }}>{t('startpuntTitel')}</h2>
        <div className="grid grid-cols-2 gap-2.5">
          {d.cursussen.slice(0, 6).map(c => {
            const track = vertaalTrack(getTrack(c.track), locale)
            return (
              <Link key={c.slug} href={`/cursussen/${c.slug}`} style={{ textDecoration: 'none' }}>
                <div style={{ minHeight: 48, display: 'flex', alignItems: 'center', gap: 6, background: '#16161f', border: '1px solid #2a2a3a', borderRadius: 999, padding: '10px 14px', fontSize: 12.5, color: '#d1d5db' }}>
                  <span>{track.emoji}</span><span className="truncate">{c.titel}</span>
                </div>
              </Link>
            )
          })}
        </div>
        <p style={{ color: '#6b7280', fontSize: 13, textAlign: 'center', marginTop: 16 }}>{t('startpuntSub', { prijs: d.losPrijs })}</p>
      </section>

      {/* M6 — hoe het werkt */}
      <section className="px-5 py-10" style={{ borderTop: '1px solid #1e1e30', background: '#111118' }}>
        <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 20, textAlign: 'center' }}>{t('hoeTitel')}</h2>
        <div className="flex flex-col gap-4">
          {([1, 2, 3] as const).map(n => {
            const s = stap(n)
            return (
              <div key={n} className="flex gap-4 items-start">
                <div style={{ width: 34, height: 34, flexShrink: 0, borderRadius: 10, background: 'rgba(124,58,237,.15)', border: '1px solid rgba(124,58,237,.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#a855f7', fontWeight: 800, fontSize: 13 }}>{n}</div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 3 }}>{s.titel}</div>
                  <div style={{ color: '#6b7280', fontSize: 13.5, lineHeight: 1.6 }}>{s.tekst}</div>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* M7 — pricing (2 kaarten) */}
      <section className="px-5 py-10" style={{ borderTop: '1px solid #1e1e30' }}>
        <div className="flex flex-col gap-4">
          {/* Gratis */}
          <div style={{ background: '#111118', border: '1px solid #1e1e30', borderRadius: 16, padding: '22px 20px' }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#9ca3af' }}>{t('gratisLabel')}</div>
            <div style={{ fontSize: 32, fontWeight: 800, margin: '4px 0' }}>{prijs(0, d.valuta)}</div>
            <div style={{ fontSize: 12.5, color: '#6b7280', marginBottom: 14 }}>{t('gratisPeriode')}</div>
            {[t('gratisF1'), t('gratisF2'), t('gratisF3')].map(f => (
              <div key={f} style={{ fontSize: 13.5, color: '#d1d5db', marginBottom: 8 }}>✓ {f}</div>
            ))}
            <Link href="/sign-up" className="block">
              <button style={{ width: '100%', minHeight: 48, marginTop: 8, background: 'transparent', border: '1px solid #2a2a3a', color: '#e5e7eb', borderRadius: 10, fontSize: 14, fontWeight: 600, cursor: 'pointer' }} data-cta="lp-mobiel-prijzen-gratis">
                {t('gratisCta')}
              </button>
            </Link>
          </div>
          {/* Losse cursus */}
          <div style={{ background: '#111118', border: '1px solid rgba(124,58,237,.4)', borderRadius: 16, padding: '22px 20px', boxShadow: '0 0 40px rgba(124,58,237,.12)' }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#a855f7' }}>{t('losLabel')}</div>
            <div style={{ fontSize: 32, fontWeight: 800, margin: '4px 0' }}>{d.losPrijs}</div>
            <div className="mt-2 mb-3">
              <FoundingMemberBanner aantal={d.foundingAantalNu} valuta={d.valuta} variant="compact" locale={locale} />
            </div>
            {[t('losFeatureDuur', { lessen: d.lpCursus.lessen.length, uren: d.lpUren }), t('losF2'), t('losF3'), t('losF4')].map(f => (
              <div key={f} style={{ fontSize: 13.5, color: '#d1d5db', marginBottom: 8 }}>✓ {f}</div>
            ))}
            <CursusCheckoutButton product={d.lpCursus.slug} label={t('losCta', { prijs: d.losPrijs })} fullWidth dataCta="lp-mobiel-prijzen-los" />
            <LpGarantieBadge />
            <AkkoordRegel />
          </div>
          {/* Alles-in-één — het prijsanker. Stond alleen op desktop, waardoor een
              mobiele bezoeker €97 als hoogste bedrag zag. De besparing is echt:
              losTotaal is wat de cursussen los daadwerkelijk kosten. */}
          <div style={{ background: '#111118', border: '1px solid #1e1e30', borderRadius: 16, padding: '22px 20px' }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#9ca3af' }}>{t('allesLabel')}</div>
            <div style={{ fontSize: 32, fontWeight: 800, margin: '4px 0 2px' }}>{d.allesPrijs}</div>
            {/* Geen doorstreepte "was"-prijs: {losTotaal} is geen eerdere prijs van
                dit pakket maar de som van de losse cursussen. Expliciet labelen. */}
            <div style={{ fontSize: 12.5, color: '#6b7280', marginBottom: 8 }}>{t('allesVergelijk', { losTotaal: d.losTotaal })}</div>
            <div style={{ display: 'inline-block', fontSize: 12, fontWeight: 700, color: '#34d399', background: 'rgba(52,211,153,.1)', border: '1px solid rgba(52,211,153,.3)', borderRadius: 999, padding: '4px 10px', marginBottom: 12 }}>
              {t('allesBesparing', { besparing: d.besparing, pct: d.besparingPct })}
            </div>
            <div style={{ fontSize: 12.5, color: '#6b7280', marginBottom: 14 }}>
              {t('allesUitleg', { allesPrijs: d.allesPrijs, losTotaal: d.losTotaal, aantal: d.stats.aantalCursussen, losPrijs: d.losPrijs })}
            </div>
            <CursusCheckoutButton product={d.alles.id} label={t('allesCta')} fullWidth dataCta="lp-mobiel-prijzen-alles" />
            <LpGarantieBadge />
            <AkkoordRegel />
          </div>
        </div>
      </section>

      {/* M8 — leeromgeving (echte screenshot) */}
      <section className="px-5 py-10" style={{ borderTop: '1px solid #1e1e30', background: '#111118' }}>
        <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 6, textAlign: 'center' }}>{tsh('titel')}</h2>
        <p style={{ color: '#6b7280', fontSize: 13.5, textAlign: 'center', marginBottom: 22 }}>{tsh('subtekst')}</p>
        <div className="flex flex-col gap-6">
          {/* Desktop-dashboards gestapeld — ook op mobiel zichtbaar (op /lp/desktop staan ze naast elkaar) */}
          {[
            { src: `screenshot-lesviewer${sufx}`, alt: tsh('alt2'), label: tsh('tab2') },
            { src: `screenshot-voortgang${sufx}`, alt: tsh('alt3'), label: tsh('tab3') },
          ].map(s => (
            <div key={s.src}>
              <div style={{ fontSize: 11, color: '#a78bfa', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 8 }}>{s.label}</div>
              <div style={{ borderRadius: 12, overflow: 'hidden', border: '1px solid rgba(124,58,237,.25)', boxShadow: '0 12px 30px rgba(0,0,0,.45)' }}>
                <Image src={`/demo/${s.src}.png`} alt={s.alt} width={1440} height={900} sizes="(max-width: 640px) 100vw, 600px" style={{ width: '100%', height: 'auto', display: 'block' }} />
              </div>
            </div>
          ))}
          {/* Telefoon-mockup: laat zien dat het óók op mobiel werkt */}
          <div className="flex flex-col items-center pt-1">
            <div style={{ fontSize: 11, color: '#a78bfa', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 10 }}>{tsh('tab4')}</div>
            <div style={{ width: 240, borderRadius: 24, overflow: 'hidden', border: '1px solid rgba(124,58,237,.3)', boxShadow: '0 20px 50px rgba(0,0,0,.5)' }}>
              <Image src={`/demo/screenshot-mobiel${sufx}.png`} alt={tsh('alt4')} width={390} height={844} sizes="240px" style={{ width: '100%', height: 'auto', display: 'block' }} />
            </div>
          </div>
        </div>
      </section>

      {/* M9 — FAQ (details, 5 items) */}
      <section className="px-5 py-10" style={{ borderTop: '1px solid #1e1e30' }}>
        <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 16, textAlign: 'center' }}>{tf('titel')}</h2>
        <div className="flex flex-col gap-3">
          {[1, 2, 3, 4, 5].map(i => (
            <details key={i} className="faq-item">
              <summary className="faq-vraag"><span style={{ fontSize: 14.5, fontWeight: 500 }}>{prosePrijs(tf(`v${i}`), d.valuta)}</span><span aria-hidden className="faq-chevron">∨</span></summary>
              <p className="faq-antwoord">{prosePrijs(tf(`a${i}`), d.valuta)}</p>
            </details>
          ))}
        </div>
      </section>

      {/* M10 — finale CTA */}
      <section className="px-5 py-12 text-center" style={{ background: 'linear-gradient(135deg, rgba(124,58,237,.15), rgba(168,85,247,.06))', borderTop: '1px solid #1e1e30' }}>
        <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 10 }}>{tc('titel')}</h2>
        <p style={{ color: '#9ca3af', fontSize: 14, marginBottom: 20 }}>{tc('subtekst', { cursussen: d.stats.aantalCursussen, lessen: d.stats.aantalLessen })}</p>
        <Link href="/sign-up" className="block">
          <button style={{ width: '100%', minHeight: 56, background: '#fff', border: 'none', color: '#0a0a0f', borderRadius: 12, fontSize: 16, fontWeight: 700, cursor: 'pointer' }} data-cta="lp-mobiel-finale-1">
            {tc('cta')}
          </button>
        </Link>
        <div className="mt-6"><LpJuridisch /></div>
      </section>

      <StickyCTA product={d.lpCursus.slug} label={t('stickyTekst', { prijs: d.losPrijs })} tekstMobiel={t('ctaMicro')} drempel={300} dataCta="lp-mobiel-sticky-1" />
      <LpTracking variant="mobiel" locale={locale} valuta={d.valuta} />
    </main>
  )
}
