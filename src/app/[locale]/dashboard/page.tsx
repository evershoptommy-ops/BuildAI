import type { Metadata } from 'next'
import { currentUser } from '@clerk/nextjs/server'
import { getLocale, getTranslations } from 'next-intl/server'
import { ArrowRight, Flame, BookOpen } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import { cursussen, stats as cursusStats } from '@/data/cursussen'
import { cursussenVoorLocale, tracksVoorLocale } from '@/data/cursussen-en'
import { getIsAdmin } from '@/lib/isAdmin'
import { getCursusToegang } from '@/lib/cursusToegang'
import { getVoortgang } from '@/lib/cursusVoortgang'
import { nlUur } from '@/lib/nlTijd'
import NiveauBadge from '@/components/NiveauBadge'

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale()
  return { title: locale === 'en' ? 'Dashboard' : 'Dashboard', robots: { index: false, follow: false } }
}


export default async function DashboardPage() {
  const user = await currentUser()
  const locale = await getLocale()
  const t = await getTranslations('Dash')
  const firstName = user?.firstName ?? '…'
  const isAdmin = await getIsAdmin()

  let toegang = new Set<string>()
  if (isAdmin) cursussen.forEach(c => toegang.add(c.slug))
  else toegang = await getCursusToegang(user!.id)

  const { perCursus, totaalVoltooid, cursussenAfgerond, actief, streak } = await getVoortgang(user!.id)
  const currentStreak = streak.current_streak ?? 0

  const vertaald = new Map(cursussenVoorLocale(locale).map(c => [c.slug, c]))
  const tracks = tracksVoorLocale(locale)

  const hour = nlUur()
  const greeting = hour < 12 ? t('goedemorgen') : hour < 18 ? t('goedemiddag') : t('goedenavond')

  // "Verder gaan": actieve cursus → eerste eigen niet-afgeronde cursus → eerste gratis les
  const verderCursus = actief
    ?? perCursus.find(c => toegang.has(c.cursus.slug) && !c.afgerond)
    ?? null
  const verderUrl = verderCursus
    ? `/cursussen/${verderCursus.cursus.slug}/les/${verderCursus.volgendeLes}`
    : `/cursussen/eerste-ai-tool/les/1`
  const verderLabel = verderCursus ? t('verdergaan') : t('startEerste')

  // Cursussen om te tonen: eigen cursussen, gesorteerd op recente activiteit
  const eigenVoortgang = perCursus
    .filter(c => toegang.has(c.cursus.slug))
    .sort((a, b) => (b.laatsteActiviteit ?? '').localeCompare(a.laatsteActiviteit ?? ''))

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-4 sm:px-6 md:px-9 py-4 md:py-5" style={{ borderBottom: '1px solid #1e1e30' }}>
        <div>
          <div className="text-sm mb-1" style={{ color: '#6b7280' }}>{t('welkomTerug')}</div>
          <h2 className="text-lg md:text-xl font-bold">{greeting}, {firstName}</h2>
        </div>
        <div className="flex items-center gap-3">
          {currentStreak > 0 && (
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '5px 12px', borderRadius: 999, fontSize: 13, fontWeight: 500, background: 'rgba(245,158,11,.12)', color: '#fbbf24', border: '1px solid rgba(245,158,11,.25)' }}>
              <Flame size={14} /> {t('streakBadge', { dagen: currentStreak })}
            </div>
          )}
          <Link href={verderUrl}>
            <button style={{ background: '#7c3aed', border: 'none', color: '#fff', borderRadius: 10, padding: '10px 18px', fontSize: 14, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}>
              {verderLabel} <ArrowRight size={14} />
            </button>
          </Link>
        </div>
      </div>

      <div className="p-4 sm:p-6 md:p-9">
        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4 mb-6 md:mb-8">
          <div style={{ background: '#111118', border: '1px solid #1e1e30', borderRadius: 14, padding: '18px 20px' }}>
            <div className="text-sm mb-2" style={{ color: '#6b7280' }}>{t('lessenVoltooid')}</div>
            <div className="text-3xl font-bold">{totaalVoltooid}</div>
            <div className="text-xs mt-1" style={{ color: '#6b7280' }}>{t('vanLessenCatalogus', { aantal: cursusStats.aantalLessen })}</div>
          </div>
          <div style={{ background: '#111118', border: '1px solid #1e1e30', borderRadius: 14, padding: '18px 20px' }}>
            <div className="text-sm mb-2" style={{ color: '#6b7280' }}>{t('cursussenAfgerond')}</div>
            <div className="text-3xl font-bold">{cursussenAfgerond}</div>
            <div className="text-xs mt-1" style={{ color: '#6b7280' }}>{toegang.size > 0 ? t('vanMetToegang', { aantal: toegang.size }) : t('vanCursussen', { aantal: cursusStats.aantalCursussen })}</div>
          </div>
          <div style={{ background: '#111118', border: '1px solid #1e1e30', borderRadius: 14, padding: '18px 20px' }}>
            <div className="text-sm mb-2" style={{ color: '#6b7280' }}>{t('streak')}</div>
            <div className="text-3xl font-bold" style={{ color: currentStreak > 0 ? '#fbbf24' : undefined }}>{currentStreak > 0 ? `🔥 ${currentStreak}` : '—'}</div>
            <div className="text-xs mt-1" style={{ color: '#6b7280' }}>{currentStreak > 0 ? t('dagenOpRij') : t('rondVandaagAf')}</div>
          </div>
        </div>

        {/* Jouw cursussen */}
        {eigenVoortgang.length > 0 ? (
          <>
            <div className="text-base font-bold mb-4">{t('jouwCursussen')}</div>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 md:gap-4 mb-8">
              {eigenVoortgang.map(({ cursus, voltooid, totaal, pct, afgerond, volgendeLes }) => {
                const track = tracks.find(tr => tr.id === cursus.track)!
                const titel = vertaald.get(cursus.slug)?.titel ?? cursus.titel
                return (
                  <Link key={cursus.slug} href={`/cursussen/${cursus.slug}/les/${volgendeLes}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                    <div className="flex flex-col h-full" style={{ background: '#111118', border: `1px solid ${afgerond ? 'rgba(16,185,129,.35)' : 'rgba(124,58,237,.3)'}`, borderRadius: 16, padding: '20px 20px' }}>
                      <div className="flex items-center justify-between mb-2 gap-2 flex-wrap">
                        <div className="flex items-center gap-2 flex-wrap">
                          <NiveauBadge niveau={cursus.niveau} klein />
                          <span style={{ fontSize: 11, color: '#a78bfa', fontWeight: 600 }}>{track.emoji} {track.naam}</span>
                        </div>
                        {afgerond && <span style={{ fontSize: 11, color: '#34d399', fontWeight: 700 }}>{t('afgerondBadge')}</span>}
                      </div>
                      <div className="font-semibold text-sm mb-3">{titel}</div>
                      <div style={{ height: 5, background: '#1e1e30', borderRadius: 999, overflow: 'hidden', marginBottom: 8 }}>
                        <div style={{ height: '100%', width: `${pct}%`, background: afgerond ? '#10b981' : 'linear-gradient(90deg, #7c3aed, #a855f7)', borderRadius: 999 }} />
                      </div>
                      <div className="flex items-center justify-between mt-auto" style={{ fontSize: 12, color: '#6b7280' }}>
                        <span className="flex items-center gap-1"><BookOpen size={12} /> {t('lessenTelling', { voltooid, totaal })}</span>
                        <span className="flex items-center gap-1" style={{ color: '#a78bfa', fontWeight: 600 }}>
                          {afgerond ? t('opnieuwBekijken') : voltooid > 0 ? t('verdergaan') : t('beginnen')} <ArrowRight size={12} />
                        </span>
                      </div>
                    </div>
                  </Link>
                )
              })}
            </div>
          </>
        ) : (
          <div style={{ background: '#111118', border: '1px solid #1e1e30', borderRadius: 16, padding: '32px 28px', textAlign: 'center', marginBottom: 32 }}>
            <div style={{ fontSize: 36, marginBottom: 12 }}>🎓</div>
            <div className="font-bold mb-2">{t('geenCursussenTitel')}</div>
            <p style={{ color: '#6b7280', fontSize: 14, maxWidth: 420, margin: '0 auto 20px' }}>
              {t('geenCursussenTekst')}
            </p>
            <Link href="/mijn-cursussen">
              <button style={{ background: 'linear-gradient(135deg, #7c3aed, #a855f7)', border: 'none', color: '#fff', borderRadius: 10, padding: '11px 24px', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
                {t('bekijkCursussen')}
              </button>
            </Link>
          </div>
        )}

        {/* Catalogus teaser */}
        {toegang.size < cursussen.length && (
          <div style={{ background: 'rgba(124,58,237,.06)', border: '1px solid rgba(124,58,237,.3)', borderRadius: 16, padding: '22px 24px' }} className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="flex-1">
              <div className="font-bold text-sm mb-1">{t('ontdekTitel')}</div>
              <div style={{ fontSize: 13, color: '#9ca3af' }}>
                {t('ontdekTekst', { cursussen: cursusStats.aantalCursussen, lessen: cursusStats.aantalLessen, uur: cursusStats.totaalUren })}
              </div>
            </div>
            <Link href="/mijn-cursussen">
              <button style={{ background: 'linear-gradient(135deg, #7c3aed, #a855f7)', border: 'none', color: '#fff', borderRadius: 10, padding: '11px 22px', fontSize: 13, fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 6 }}>
                {t('bekijkCursussen')} <ArrowRight size={14} />
              </button>
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
