import type { Metadata } from 'next'
import { currentUser } from '@clerk/nextjs/server'
import { getLocale, getTranslations } from 'next-intl/server'
import { redirect } from 'next/navigation'
import { Check, ArrowRight } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import { cursussen, stats as cursusStats } from '@/data/cursussen'
import { bundelsVoorLocale, tracksVoorLocale } from '@/data/cursussen-en'
import { getCursusToegang } from '@/lib/cursusToegang'
import { getIsAdmin } from '@/lib/isAdmin'
import { prijs, prosePrijs } from '@/lib/valuta'
import { huidigeValuta } from '@/lib/valutaServer'
import CursusCheckoutButton from '@/components/CursusCheckoutButton'
import AkkoordRegel from '@/components/AkkoordRegel'

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale()
  return { title: locale === 'en' ? 'Upgrade' : 'Upgraden', robots: { index: false, follow: false } }
}


export default async function UpgradenPage() {
  const user = await currentUser()
  const locale = await getLocale()
  const t = await getTranslations('UpgradenPagina')
  const valuta = await huidigeValuta()
  const isAdmin = await getIsAdmin()
  const toegang = isAdmin ? new Set(cursussen.map(c => c.slug)) : await getCursusToegang(user!.id)

  // Alles al? Dan is er niets te upgraden
  if (toegang.size >= cursussen.length) redirect('/mijn-cursussen')

  const bundels = bundelsVoorLocale(locale)
  const tracks = tracksVoorLocale(locale)
  const allesInEen = bundels.find(b => b.id === 'bundel-alles-in-een')!
  const trackBundels = bundels.filter(b => b.id !== 'bundel-alles-in-een')
  const losPrijs = 97 * cursusStats.aantalCursussen

  return (
    <div className="flex flex-col h-full">
      <div className="px-4 sm:px-6 md:px-9 py-5 md:py-6" style={{ borderBottom: '1px solid #1e1e30' }}>
        <h2 className="text-xl font-bold">{t('titel')}</h2>
        <p className="text-sm mt-1" style={{ color: '#6b7280' }}>{t('subtitel')}</p>
      </div>

      <div className="p-4 sm:p-6 md:p-9 max-w-5xl">

        {/* ── Alles-in-één: de held ── */}
        <div style={{ position: 'relative', background: 'linear-gradient(145deg, rgba(124,58,237,.12), rgba(168,85,247,.06))', border: '1px solid rgba(168,85,247,.4)', borderRadius: 20, padding: '26px 28px', overflow: 'hidden', marginBottom: 28 }}>
          <div style={{ position: 'absolute', top: -60, right: -60, width: 260, height: 260, background: 'radial-gradient(ellipse, rgba(168,85,247,0.15) 0%, transparent 70%)', pointerEvents: 'none' }} />

          <div className="flex flex-col lg:flex-row lg:items-center gap-6" style={{ position: 'relative' }}>
            {/* Links: prijs */}
            <div style={{ minWidth: 260 }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '4px 12px', borderRadius: 999, fontSize: 11, fontWeight: 700, background: 'rgba(168,85,247,.2)', color: '#c4b5fd', border: '1px solid rgba(168,85,247,.4)', marginBottom: 12 }}>
                {t('besteDeal')}
              </div>
              <div className="text-sm font-semibold mb-1" style={{ color: '#a855f7' }}>{allesInEen.naam}</div>
              <div className="flex items-end gap-2">
                <div className="text-5xl font-extrabold" style={{ letterSpacing: '-2px' }}>{prijs(allesInEen.prijs, valuta)}</div>
                <div className="text-sm mb-2" style={{ color: '#6b7280', textDecoration: 'line-through' }}>{prijs(losPrijs, valuta)}</div>
              </div>
              <div className="text-xs mt-1 mb-5" style={{ color: '#34d399', fontWeight: 600 }}>{t('voordeel', { bedrag: prijs(losPrijs - allesInEen.prijs, valuta) })}</div>
              <CursusCheckoutButton product="bundel-alles-in-een" label={`💎 ${allesInEen.naam} — ${prijs(allesInEen.prijs, valuta)}`} />
              <AkkoordRegel />
              <div className="flex items-center gap-4 mt-3">
                <span className="text-xs" style={{ color: '#6b7280' }}>{t('stripe')}</span>
                <span className="text-xs" style={{ color: '#6b7280' }}>{t('garantie')}</span>
              </div>
            </div>

            {/* Rechts: wat je krijgt */}
            <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
              {[
                t('i1', { aantal: cursusStats.aantalCursussen }),
                t('i2', { lessen: cursusStats.aantalLessen, uur: cursusStats.totaalUren }),
                t('i3'),
                t('i4'),
                t('i5'),
                t('f3'),
              ].map(item => (
                <div key={item} className="flex items-start gap-3">
                  <Check size={15} style={{ color: '#a855f7', marginTop: 2, flexShrink: 0 }} />
                  <span className="text-sm" style={{ color: '#d1d5db' }}>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Of kies één track ── */}
        <div className="text-base font-bold mb-4">{t('ofTrack')}</div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
          {trackBundels.map(bundel => {
            const trackId = bundel.id.replace('bundel-', '')
            const track = tracks.find(tr => tr.id === trackId)!
            const bundelCursussen = cursussen.filter(c => bundel.cursusSlugs.includes(c.slug))
            const lessen = bundelCursussen.reduce((s, c) => s + c.lessen.length, 0)
            const losTotaal = 97 * bundel.cursusSlugs.length
            const inBezit = bundel.cursusSlugs.every(slug => toegang.has(slug))

            return (
              <div key={bundel.id} className="flex flex-col" style={{
                background: '#111118',
                border: `1px solid ${inBezit ? 'rgba(16,185,129,.35)' : 'rgba(124,58,237,.25)'}`,
                borderRadius: 16, padding: '22px 20px',
                opacity: inBezit ? 0.75 : 1,
              }}>
                <div style={{ fontSize: 24, marginBottom: 8 }}>{track.emoji}</div>
                <div className="font-bold text-sm mb-1">{track.naam}</div>
                <div style={{ fontSize: 11.5, color: '#6b7280', marginBottom: 10 }}>{t('trackKaartRegel', { cursussen: bundel.cursusSlugs.length, lessen })}</div>
                <p style={{ color: '#9ca3af', fontSize: 12.5, lineHeight: 1.6, flex: 1, marginBottom: 14 }}>{track.tagline}</p>

                <div className="mb-1">
                  <span style={{ fontSize: 24, fontWeight: 800 }}>{prijs(bundel.prijs, valuta)}</span>
                  <span style={{ color: '#6b7280', fontSize: 12, marginLeft: 8, textDecoration: 'line-through' }}>{prijs(losTotaal, valuta)}</span>
                </div>
                <div style={{ fontSize: 11.5, color: '#34d399', fontWeight: 600, marginBottom: 14 }}>{t('bespaar', { bedrag: prijs(losTotaal - bundel.prijs, valuta) })}</div>

                {inBezit ? (
                  <div style={{ textAlign: 'center', padding: '11px 0', borderRadius: 10, background: 'rgba(16,185,129,.1)', border: '1px solid rgba(16,185,129,.3)', color: '#34d399', fontSize: 13, fontWeight: 600 }}>
                    {t('inBezit')}
                  </div>
                ) : (
                  <>
                    <CursusCheckoutButton product={bundel.id} label={t('koopTrack', { prijs: prijs(bundel.prijs, valuta) })} fullWidth />
                    <AkkoordRegel />
                  </>
                )}
              </div>
            )
          })}
        </div>

        {/* ── Losse cursussen tip ── */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 p-5 rounded-2xl" style={{ background: '#111118', border: '1px solid #1e1e30' }}>
          <div className="flex-1 text-sm" style={{ color: '#9ca3af' }}>{prosePrijs(t('losseTip'), valuta)}</div>
          <Link href="/mijn-cursussen">
            <button style={{ background: 'transparent', border: '1px solid #2a2a3a', color: '#e5e7eb', borderRadius: 10, padding: '10px 18px', fontSize: 13, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap' }}>
              {t('bekijkLos')} <ArrowRight size={13} />
            </button>
          </Link>
        </div>

      </div>
    </div>
  )
}
