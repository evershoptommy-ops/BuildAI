import type { Metadata } from 'next'
import { currentUser } from '@clerk/nextjs/server'
import { getLocale, getTranslations } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import { stats as cursusStats } from '@/data/cursussen'
import { getVoortgang } from '@/lib/cursusVoortgang'

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale()
  return { title: locale === 'en' ? 'Achievements' : 'Prestaties', robots: { index: false, follow: false } }
}


export default async function PrestatiesPage() {
  const user = await currentUser()
  const t = await getTranslations('PrestatiesPagina')
  const { perCursus, totaalVoltooid, cursussenAfgerond, streak } = await getVoortgang(user!.id)
  const currentStreak = streak.current_streak ?? 0

  const trackAfgerond = (trackId: string) =>
    perCursus.some(c => c.cursus.track === trackId && c.afgerond)

  const badges = [
    { icon: '🚀', name: t('b1Naam'), desc: t('b1Tekst'), unlocked: totaalVoltooid >= 1 },
    { icon: '⚡', name: t('b2Naam'), desc: t('b2Tekst'), unlocked: totaalVoltooid >= 5 },
    { icon: '📚', name: t('b3Naam'), desc: t('b3Tekst'), unlocked: totaalVoltooid >= 25 },
    { icon: '🎓', name: t('b4Naam'), desc: t('b4Tekst'), unlocked: cursussenAfgerond >= 1 },
    { icon: '🛠️', name: t('b5Naam'), desc: t('b5Tekst'), unlocked: trackAfgerond('bouwen-met-claude') },
    { icon: '⚙️', name: t('b6Naam'), desc: t('b6Tekst'), unlocked: trackAfgerond('automation-agents') },
    { icon: '📈', name: t('b7Naam'), desc: t('b7Tekst'), unlocked: trackAfgerond('ondernemen-met-ai') },
    { icon: '🔥', name: t('b8Naam'), desc: t('b8Tekst'), unlocked: currentStreak >= 7 },
    { icon: '🏅', name: t('b9Naam'), desc: t('b9Tekst'), unlocked: cursussenAfgerond >= 3 },
    { icon: '📱', name: t('b10Naam'), desc: t('b10Tekst'), unlocked: trackAfgerond('social-media-ads') },
    { icon: '🏆', name: t('b11Naam'), desc: t('b11Tekst'), unlocked: trackAfgerond('bouwen-met-claude') && trackAfgerond('automation-agents') && trackAfgerond('ondernemen-met-ai') && trackAfgerond('social-media-ads') },
  ]

  const milestones = [
    { label: t('mijlpaalLessen', { aantal: 10 }), unlocked: totaalVoltooid >= 10 },
    { label: t('mijlpaalLessen', { aantal: 25 }), unlocked: totaalVoltooid >= 25 },
    { label: t('mijlpaalLessen', { aantal: 50 }), unlocked: totaalVoltooid >= 50 },
    { label: t('mijlpaalLessen', { aantal: 100 }), unlocked: totaalVoltooid >= 100 },
    { label: t('mijlpaalAlle', { aantal: cursusStats.aantalLessen }), unlocked: totaalVoltooid >= cursusStats.aantalLessen },
  ]

  const unlockedBadges = badges.filter(b => b.unlocked).length

  return (
    <div className="flex flex-col h-full">
      <div className="px-4 sm:px-6 md:px-9 py-5 md:py-6" style={{ borderBottom: '1px solid #1e1e30' }}>
        <h2 className="text-xl font-bold">{t('titel')}</h2>
        <p className="text-sm mt-1" style={{ color: '#6b7280' }}>{t('subtitel')}</p>
      </div>

      <div className="p-4 sm:p-6 md:p-9">

        {/* SCORE HEADER */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-5 p-5 md:p-6 mb-6 md:mb-8 rounded-2xl" style={{ background: '#111118', border: '1px solid #1e1e30' }}>
          <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'linear-gradient(135deg, #7c3aed, #a855f7)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, flexShrink: 0 }}>
            🏆
          </div>
          <div className="flex-1">
            <div className="text-xl font-bold mb-1">{t('badgesBehaald', { behaald: unlockedBadges, totaal: badges.length })}</div>
            <div style={{ height: 8, background: '#1e1e30', borderRadius: 999, overflow: 'hidden', maxWidth: 320 }}>
              <div style={{ height: '100%', width: `${Math.round((unlockedBadges / badges.length) * 100)}%`, background: 'linear-gradient(90deg, #7c3aed, #a855f7)', borderRadius: 999, transition: 'width 0.6s ease' }} />
            </div>
            <div className="text-sm mt-2" style={{ color: '#6b7280' }}>{t('samenvatting', { cursussen: cursussenAfgerond, lessen: totaalVoltooid })}</div>
          </div>
          <div className="flex gap-8 text-center">
            <div>
              <div className="text-2xl font-bold">{unlockedBadges}</div>
              <div className="text-xs mt-1" style={{ color: '#6b7280' }}>{t('badges')}</div>
            </div>
            <div>
              <div className="text-2xl font-bold" style={{ color: '#fbbf24' }}>🔥 {currentStreak}</div>
              <div className="text-xs mt-1" style={{ color: '#6b7280' }}>{t('streak')}</div>
            </div>
            <div>
              <div className="text-2xl font-bold">{totaalVoltooid}</div>
              <div className="text-xs mt-1" style={{ color: '#6b7280' }}>{t('lessen')}</div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 md:gap-6">

          {/* BADGES */}
          <div className="lg:col-span-2" style={{ background: '#111118', border: '1px solid #1e1e30', borderRadius: 16, padding: 24 }}>
            <div className="text-xs font-semibold uppercase tracking-wider mb-5" style={{ color: '#6b7280' }}>{t('badges')}</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {badges.map(badge => (
                <div key={badge.name} className="flex items-center gap-4 p-4 rounded-xl" style={{
                  background: badge.unlocked ? 'rgba(124,58,237,.08)' : '#16161f',
                  border: `1px solid ${badge.unlocked ? 'rgba(124,58,237,.3)' : '#1e1e30'}`,
                  opacity: badge.unlocked ? 1 : 0.45,
                }}>
                  <div style={{ fontSize: 28, width: 44, height: 44, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 12, background: badge.unlocked ? 'rgba(124,58,237,.15)' : '#1e1e30', flexShrink: 0 }}>
                    {badge.unlocked ? badge.icon : '🔒'}
                  </div>
                  <div>
                    <div className="text-sm font-semibold">{badge.name}</div>
                    <div className="text-xs mt-0.5" style={{ color: '#6b7280' }}>{badge.desc}</div>
                    {badge.unlocked && (
                      <div className="text-xs mt-1" style={{ color: '#a855f7' }}>{t('behaald')}</div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* RECHTER KOLOM */}
          <div className="flex flex-col gap-5">

            {/* MIJLPALEN */}
            <div style={{ background: '#111118', border: '1px solid #1e1e30', borderRadius: 16, padding: 24 }}>
              <div className="text-xs font-semibold uppercase tracking-wider mb-4" style={{ color: '#6b7280' }}>{t('mijlpalen')}</div>
              <div className="flex flex-col gap-3">
                {milestones.map(m => (
                  <div key={m.label} className="flex items-center gap-3">
                    <div style={{
                      width: 28, height: 28, borderRadius: '50%', flexShrink: 0,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 12,
                      background: m.unlocked ? 'rgba(16,185,129,.15)' : '#1e1e30',
                      border: `1px solid ${m.unlocked ? 'rgba(16,185,129,.4)' : '#2a2a3a'}`,
                      color: m.unlocked ? '#34d399' : '#6b7280',
                    }}>
                      {m.unlocked ? '✓' : '·'}
                    </div>
                    <div className="text-sm" style={{ color: m.unlocked ? '#e5e7eb' : '#6b7280' }}>{m.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* CERTIFICATEN */}
            <div style={{ background: '#111118', border: `1px solid ${cursussenAfgerond > 0 ? 'rgba(124,58,237,.4)' : '#1e1e30'}`, borderRadius: 16, padding: 24 }}>
              <div className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: '#6b7280' }}>{t('certificaten')}</div>
              {cursussenAfgerond > 0 ? (
                <>
                  <div className="text-sm mb-3">{t('certVerdiend', { aantal: cursussenAfgerond })}</div>
                  <Link href="/certificaat">
                    <button style={{ width: '100%', background: '#7c3aed', border: 'none', color: '#fff', borderRadius: 10, padding: '10px 0', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
                      {t('bekijkCertificaten')}
                    </button>
                  </Link>
                </>
              ) : (
                <div className="text-sm" style={{ color: '#6b7280' }}>{t('rondAf')}</div>
              )}
            </div>

          </div>
        </div>
      </div>
    </div>
  )
}
