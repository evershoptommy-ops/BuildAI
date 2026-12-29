import type { Metadata } from 'next'
import { currentUser } from '@clerk/nextjs/server'
import { getLocale, getTranslations } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import { cursussen, stats as cursusStats } from '@/data/cursussen'
import { vertaalCursus } from '@/data/cursussen-en'
import { getIsAdmin } from '@/lib/isAdmin'
import { getCursusToegang } from '@/lib/cursusToegang'
import { getVoortgang } from '@/lib/cursusVoortgang'
import { nlWeekdagIndex } from '@/lib/nlTijd'

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale()
  return { title: locale === 'en' ? 'Progress' : 'Voortgang', robots: { index: false, follow: false } }
}


export default async function VoortgangPage() {
  const user = await currentUser()
  const locale = await getLocale()
  const t = await getTranslations('VoortgangPagina')
  const isAdmin = await getIsAdmin()

  let toegang = new Set<string>()
  if (isAdmin) cursussen.forEach(c => toegang.add(c.slug))
  else toegang = await getCursusToegang(user!.id)

  const { perCursus, totaalVoltooid, cursussenAfgerond, streak } = await getVoortgang(user!.id)
  const currentStreak = streak.current_streak ?? 0

  // Toon cursussen met toegang of met voortgang (gratis les 1 telt ook)
  const zichtbaar = perCursus
    .filter(c => toegang.has(c.cursus.slug) || c.voltooid > 0)
    .sort((a, b) => b.pct - a.pct)

  const totaalBeschikbaar = zichtbaar.reduce((s, c) => s + c.totaal, 0)
  const totaalPct = totaalBeschikbaar > 0 ? Math.round((zichtbaar.reduce((s, c) => s + c.voltooid, 0) / totaalBeschikbaar) * 100) : 0

  const days = t('dagen').split('|')
  const todayIndex = nlWeekdagIndex()

  const eersteAfgerond = cursussenAfgerond >= 1
  const lidSinds = new Date(user?.createdAt ?? '').toLocaleDateString(locale === 'en' ? 'en-US' : 'nl-NL', { month: 'long', year: 'numeric' })

  return (
    <div className="flex flex-col h-full">
      <div className="px-4 sm:px-6 md:px-9 py-5 md:py-6" style={{ borderBottom: '1px solid #1e1e30' }}>
        <h2 className="text-xl font-bold">{t('titel')}</h2>
        <p className="text-sm mt-1" style={{ color: '#6b7280' }}>{t('subtitel')}</p>
      </div>

      <div className="p-4 sm:p-6 md:p-9">

        {/* Profiel header */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 p-5 md:p-6 mb-6 rounded-2xl" style={{ background: '#111118', border: '1px solid #1e1e30' }}>
          <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'linear-gradient(135deg, #7c3aed, #a855f7)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, fontWeight: 700, flexShrink: 0 }}>
            {user?.firstName?.[0] ?? 'U'}
          </div>
          <div className="flex-1">
            <div className="text-lg font-bold mb-0.5">{user?.firstName} {user?.lastName}</div>
            <div className="text-sm" style={{ color: '#6b7280' }}>
              {isAdmin ? t('admin') : toegang.size > 0 ? t('cursussenBadge', { aantal: toegang.size }) : t('gratisAccount')} · {t('lidSinds', { datum: lidSinds })}
            </div>
          </div>
          <div className="flex gap-6 sm:gap-10 text-center">
            <div>
              <div className="text-xl md:text-2xl font-bold">{totaalPct}%</div>
              <div className="text-xs mt-1" style={{ color: '#6b7280' }}>{t('voltooid')}</div>
            </div>
            <div>
              <div className="text-xl md:text-2xl font-bold">{totaalVoltooid}</div>
              <div className="text-xs mt-1" style={{ color: '#6b7280' }}>{t('lessen')}</div>
            </div>
            <div>
              <div className="text-xl md:text-2xl font-bold" style={{ color: '#fbbf24' }}>🔥 {currentStreak}</div>
              <div className="text-xs mt-1" style={{ color: '#6b7280' }}>{t('streak')}</div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-6">

          {/* Cursus voortgang */}
          <div style={{ background: '#111118', border: '1px solid #1e1e30', borderRadius: 16, padding: '20px 20px' }}>
            <div className="text-xs font-semibold uppercase tracking-wider mb-5" style={{ color: '#6b7280' }}>{t('cursusVoortgang')}</div>

            {zichtbaar.length === 0 ? (
              <div className="text-center py-6">
                <div style={{ fontSize: 28, marginBottom: 10 }}>🎓</div>
                <p className="text-sm mb-4" style={{ color: '#6b7280' }}>{t('geenVoortgang')}</p>
                <Link href="/mijn-cursussen">
                  <button style={{ background: '#7c3aed', border: 'none', color: '#fff', borderRadius: 10, padding: '10px 20px', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
                    {t('bekijkCursussen')}
                  </button>
                </Link>
              </div>
            ) : (
              zichtbaar.map(({ cursus, voltooid, totaal, pct, afgerond, volgendeLes }) => (
                <Link key={cursus.slug} href={`/cursussen/${cursus.slug}/les/${volgendeLes}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                  <div className="flex items-center gap-3 mb-4">
                    <div style={{ fontSize: 16, width: 22, textAlign: 'center', flexShrink: 0 }}>
                      {afgerond ? '✅' : voltooid > 0 ? '⚡' : '○'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium mb-1 truncate">{vertaalCursus(cursus, locale).titel}</div>
                      <div style={{ height: 4, background: '#1e1e30', borderRadius: 999, overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${pct}%`, background: afgerond ? '#10b981' : 'linear-gradient(90deg, #7c3aed, #a855f7)', borderRadius: 999 }} />
                      </div>
                    </div>
                    <div className="text-xs w-12 text-right" style={{ color: afgerond ? '#34d399' : '#6b7280', flexShrink: 0 }}>
                      {voltooid}/{totaal}
                    </div>
                  </div>
                </Link>
              ))
            )}

            {toegang.size < cursussen.length && zichtbaar.length > 0 && (
              <div className="mt-5 p-4 rounded-xl" style={{ background: 'rgba(124,58,237,.08)', border: '1px solid rgba(124,58,237,.2)' }}>
                <div className="text-sm font-semibold mb-1">{t('meerLeren')}</div>
                <div className="text-xs mb-3" style={{ color: '#6b7280' }}>{t('catalogusHeeft', { aantal: cursusStats.aantalCursussen })}</div>
                <Link href="/mijn-cursussen">
                  <button style={{ background: '#7c3aed', border: 'none', color: '#fff', borderRadius: 10, padding: '10px 20px', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
                    {t('bekijkCatalogus')}
                  </button>
                </Link>
              </div>
            )}
          </div>

          {/* Rechter kolom */}
          <div className="flex flex-col gap-5">

            {/* Streak */}
            <div style={{ background: '#111118', border: '1px solid #1e1e30', borderRadius: 16, padding: '20px 20px' }}>
              <div className="text-xs font-semibold uppercase tracking-wider mb-4" style={{ color: '#6b7280' }}>{t('dagelijkseStreak')}</div>
              <div className="flex justify-center gap-1.5 sm:gap-2 mb-4">
                {days.map((day, i) => {
                  // Streakvenster eindigt op vandaag als er vandaag al een les
                  // is gedaan, anders op gisteren
                  const einde = streak.vandaagActief ? todayIndex : todayIndex - 1
                  const isDone = currentStreak > 0 && i <= einde && i > einde - currentStreak
                  const isToday = i === todayIndex
                  return (
                    <div key={day} style={{
                      width: 34, height: 34, borderRadius: 8,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 11, fontWeight: 600,
                      background: isToday ? '#a855f7' : isDone ? '#7c3aed' : '#1e1e30',
                      color: isDone || isToday ? '#fff' : '#6b7280',
                      boxShadow: isToday ? '0 0 10px rgba(168,85,247,0.4)' : 'none',
                    }}>
                      {day}
                    </div>
                  )
                })}
              </div>
              <div className="text-center">
                <div className="text-4xl font-extrabold" style={{ color: '#a855f7', lineHeight: 1 }}>{currentStreak}</div>
                <div className="text-sm mt-2" style={{ color: '#6b7280' }}>{t('dagenOpRij')}</div>
                {(streak.longest_streak ?? 0) > 0 && (
                  <div className="text-xs mt-1" style={{ color: '#6b7280' }}>{t('langsteStreak', { aantal: streak.longest_streak })}</div>
                )}
              </div>
            </div>

            {/* Prestaties mini */}
            <div style={{ background: '#111118', border: '1px solid #1e1e30', borderRadius: 16, padding: '20px 20px' }}>
              <div className="text-xs font-semibold uppercase tracking-wider mb-4" style={{ color: '#6b7280' }}>{t('prestaties')}</div>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { icon: '🚀', name: t('p1Naam'), desc: t('p1Tekst'), unlocked: totaalVoltooid >= 1 },
                  { icon: '⚡', name: t('p2Naam'), desc: t('p2Tekst'), unlocked: totaalVoltooid >= 5 },
                  { icon: '🎓', name: t('p3Naam'), desc: t('p3Tekst'), unlocked: eersteAfgerond },
                  { icon: '🔥', name: t('p4Naam'), desc: t('p4Tekst'), unlocked: currentStreak >= 7 },
                ].map(a => (
                  <div key={a.name} className="flex items-center gap-2 p-3 rounded-xl" style={{ background: '#16161f', border: '1px solid #1e1e30', opacity: a.unlocked ? 1 : 0.4 }}>
                    <div style={{ fontSize: 20, flexShrink: 0 }}>{a.icon}</div>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold truncate">{a.name}</div>
                      <div className="text-xs mt-0.5 truncate" style={{ color: '#6b7280' }}>{a.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  )
}
