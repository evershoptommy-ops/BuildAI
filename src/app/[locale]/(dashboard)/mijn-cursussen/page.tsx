import type { Metadata } from 'next'
import { currentUser } from '@clerk/nextjs/server'
import { getLocale, getTranslations } from 'next-intl/server'
import { ArrowRight, BookOpen, Clock, Lock } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import { cursussen, cursusUren } from '@/data/cursussen'
import { cursussenVoorLocale, tracksVoorLocale, bundelsVoorLocale } from '@/data/cursussen-en'
import { getCursusToegang } from '@/lib/cursusToegang'
import { getIsAdmin } from '@/lib/isAdmin'
import { prijs } from '@/lib/valuta'
import { huidigeValuta } from '@/lib/valutaServer'
import NiveauBadge from '@/components/NiveauBadge'

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale()
  return { title: locale === 'en' ? 'My courses' : 'Mijn cursussen', robots: { index: false, follow: false } }
}


export default async function MijnCursussenPage() {
  const user = await currentUser()
  const locale = await getLocale()
  const t = await getTranslations('MijnCursussen')
  const isAdmin = await getIsAdmin()
  const valuta = await huidigeValuta()

  let toegang = new Set<string>()
  if (isAdmin) {
    cursussen.forEach(c => toegang.add(c.slug))
  } else if (user) {
    toegang = await getCursusToegang(user.id)
  }

  const alleCursussen = cursussenVoorLocale(locale)
  const tracks = tracksVoorLocale(locale)
  const eigenCursussen = alleCursussen.filter(c => toegang.has(c.slug))
  const allesInEen = bundelsVoorLocale(locale).find(b => b.id === 'bundel-alles-in-een')!

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-4 sm:px-6 md:px-9 py-4 md:py-5" style={{ borderBottom: '1px solid #1e1e30' }}>
        <div>
          <div className="text-sm mb-1" style={{ color: '#6b7280' }}>{t('eyebrow')}</div>
          <h2 className="text-lg md:text-xl font-bold">{t('titel')}</h2>
        </div>
        <div className="text-sm" style={{ color: '#6b7280' }}>
          {eigenCursussen.length > 0
            ? t('toegangTelling', { eigen: eigenCursussen.length, totaal: alleCursussen.length })
            : t('geenToegang', { totaal: alleCursussen.length })}
        </div>
      </div>

      <div className="p-4 sm:p-6 md:p-9">
        {/* Jouw cursussen */}
        {eigenCursussen.length > 0 && (
          <>
            <div className="text-base font-bold mb-4">{t('jouwCursussen')}</div>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 md:gap-4 mb-10">
              {eigenCursussen.map(c => {
                const track = tracks.find(tr => tr.id === c.track)!
                return (
                  <Link key={c.slug} href={`/cursussen/${c.slug}/les/1`} style={{ textDecoration: 'none', color: 'inherit' }}>
                    <div className="flex flex-col h-full" style={{ background: '#111118', border: '1px solid rgba(124,58,237,.3)', borderRadius: 16, padding: '20px 20px' }}>
                      <div className="flex items-center gap-2 mb-2 flex-wrap">
                        <NiveauBadge niveau={c.niveau} klein />
                        <span style={{ fontSize: 11, color: '#a78bfa', fontWeight: 600 }}>{track.emoji} {track.naam}</span>
                      </div>
                      <div className="font-semibold text-sm mb-2">{c.titel}</div>
                      <div className="flex items-center gap-4 mt-auto pt-3" style={{ fontSize: 12, color: '#6b7280' }}>
                        <span className="flex items-center gap-1"><BookOpen size={12} /> {t('lessen', { aantal: c.lessen.length })}</span>
                        <span className="flex items-center gap-1"><Clock size={12} /> {t('uur', { aantal: cursusUren(c) })}</span>
                        <span className="flex items-center gap-1 ml-auto" style={{ color: '#a78bfa', fontWeight: 600 }}>
                          {t('verderLeren')} <ArrowRight size={12} />
                        </span>
                      </div>
                    </div>
                  </Link>
                )
              })}
            </div>
          </>
        )}

        {/* Catalogus per track */}
        {tracks.map(track => {
          const rest = alleCursussen.filter(c => c.track === track.id && !toegang.has(c.slug))
          if (rest.length === 0) return null
          return (
            <div key={track.id} className="mb-8">
              <div className="text-base font-bold mb-1">{track.emoji} {track.naam}</div>
              <div className="text-xs mb-4" style={{ color: '#6b7280' }}>{track.tagline}</div>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 md:gap-4">
                {rest.map(c => (
                  <div key={c.slug} className="flex flex-col h-full" style={{ background: '#111118', border: '1px solid #1e1e30', borderRadius: 16, padding: '20px 20px' }}>
                    <div className="flex items-center justify-between mb-2">
                      <NiveauBadge niveau={c.niveau} />
                      <span className="flex items-center gap-1" style={{ fontSize: 12, color: '#6b7280' }}><Lock size={11} /> {prijs(c.prijs, valuta)}</span>
                    </div>
                    <div className="font-semibold text-sm mb-2">{c.titel}</div>
                    <p style={{ color: '#6b7280', fontSize: 12.5, lineHeight: 1.6, marginBottom: 14, flex: 1 }}>{c.omschrijving}</p>
                    <div className="flex items-center gap-2">
                      <Link href={`/cursussen/${c.slug}/les/1`} className="flex-1">
                        <button style={{ width: '100%', background: 'transparent', border: '1px solid #2a2a3a', color: '#e5e7eb', borderRadius: 9, padding: '9px 0', fontSize: 12.5, fontWeight: 600, cursor: 'pointer' }}>
                          {t('les1Gratis')}
                        </button>
                      </Link>
                      <Link href={`/cursussen/${c.slug}`} className="flex-1">
                        <button style={{ width: '100%', background: '#7c3aed', border: 'none', color: '#fff', borderRadius: 9, padding: '9px 0', fontSize: 12.5, fontWeight: 600, cursor: 'pointer' }}>
                          {t('bekijkCursus')}
                        </button>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )
        })}

        {/* Alles-in-één banner (alleen tonen als er nog iets te kopen valt) */}
        {eigenCursussen.length < alleCursussen.length && (
          <div style={{ background: 'rgba(124,58,237,.06)', border: '1px solid rgba(124,58,237,.3)', borderRadius: 16, padding: '24px 26px', marginTop: 8 }} className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="flex-1">
              <div className="font-bold text-sm mb-1">🚀 {allesInEen.naam} — {prijs(allesInEen.prijs, valuta)}</div>
              <div style={{ fontSize: 13, color: '#9ca3af' }}>{allesInEen.omschrijving}</div>
            </div>
            <Link href="/cursussen">
              <button style={{ background: 'linear-gradient(135deg, #7c3aed, #a855f7)', border: 'none', color: '#fff', borderRadius: 10, padding: '11px 22px', fontSize: 13, fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap' }}>
                {t('bekijkPakket')}
              </button>
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
