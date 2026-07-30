'use client'

import { useMemo, useState } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import { cursusUren, type Niveau, type TrackId } from '@/data/cursussen'
import { cursussenVoorLocale, tracksVoorLocale } from '@/data/cursussen-en'
import { prijs, STANDAARD_VALUTA, type Valuta } from '@/lib/valuta'
import NiveauBadge from '@/components/NiveauBadge'
import CursusCheckoutButton from '@/components/CursusCheckoutButton'

const niveaus: Niveau[] = ['Beginner', 'Gevorderd', 'Expert']

export default function CursusCatalogus({ valuta = STANDAARD_VALUTA }: { valuta?: Valuta }) {
  const [track, setTrack] = useState<TrackId | 'alle'>('alle')
  const [niveau, setNiveau] = useState<Niveau | 'alle'>('alle')
  const [zoek, setZoek] = useState('')
  const t = useTranslations('Catalogus')
  const tn = useTranslations('Niveau')
  const locale = useLocale()

  const cursussen = useMemo(() => cursussenVoorLocale(locale), [locale])
  const tracks = useMemo(() => tracksVoorLocale(locale), [locale])

  const resultaten = useMemo(() => {
    const term = zoek.trim().toLowerCase()
    return cursussen.filter(c => {
      if (track !== 'alle' && c.track !== track) return false
      if (niveau !== 'alle' && c.niveau !== niveau) return false
      if (term && !`${c.titel} ${c.omschrijving} ${c.watJeLeert.join(' ')}`.toLowerCase().includes(term)) return false
      return true
    })
  }, [cursussen, track, niveau, zoek])

  return (
    <div>
      {/* Filters */}
      <div className="flex flex-col gap-4 mb-8">
        {/* Zoekveld */}
        <input
          type="search"
          value={zoek}
          onChange={e => setZoek(e.target.value)}
          aria-label={t('zoekLabel')}
          placeholder={t('zoekPlaceholder')}
          style={{
            width: '100%', maxWidth: 440, margin: '0 auto',
            background: '#16161f', border: '1px solid #2a2a3a', borderRadius: 12,
            padding: '12px 18px', fontSize: 16, color: '#e5e7eb', outline: 'none',
          }}
        />

        {/* Track-filters */}
        <div className="flex flex-wrap justify-center gap-2">
          <FilterChip actief={track === 'alle'} onClick={() => setTrack('alle')}>{t('alleTracks')}</FilterChip>
          {tracks.map(tr => (
            <FilterChip key={tr.id} actief={track === tr.id} onClick={() => setTrack(tr.id)}>
              {tr.emoji} {tr.naam}
            </FilterChip>
          ))}
        </div>

        {/* Niveau-filters */}
        <div className="flex flex-wrap justify-center gap-2">
          <FilterChip actief={niveau === 'alle'} onClick={() => setNiveau('alle')} klein>{t('alleNiveaus')}</FilterChip>
          {niveaus.map(n => (
            <FilterChip key={n} actief={niveau === n} onClick={() => setNiveau(n)} klein>{tn(n)}</FilterChip>
          ))}
        </div>
      </div>

      {/* Resultaten */}
      {resultaten.length === 0 ? (
        <div className="text-center py-16" style={{ color: '#6b7280' }}>
          {t('geenResultaten')}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {resultaten.map(c => {
            const trackInfo = tracks.find(tr => tr.id === c.track)!
            return (
              <div
                key={c.slug}
                className="cursus-card flex flex-col h-full"
                style={{
                  background: '#111118', border: '1px solid #1e1e30', borderRadius: 18,
                  padding: '24px 22px',
                  transition: 'transform .25s cubic-bezier(.22,1,.36,1), border-color .25s, box-shadow .25s',
                }}
              >
                <Link href={`/cursussen/${c.slug}`} className="flex flex-col flex-1" style={{ textDecoration: 'none', color: 'inherit' }}>
                  <div className="flex items-center gap-2 mb-3 flex-wrap">
                    <NiveauBadge niveau={c.niveau} />
                    <span style={{ fontSize: 11, color: '#6b7280' }}>{trackInfo.emoji} {trackInfo.naam}</span>
                  </div>

                  <div className="font-bold text-base mb-2">{c.titel}</div>
                  <p style={{ color: '#6b7280', fontSize: 13, lineHeight: 1.6, flex: 1 }}>{c.omschrijving}</p>

                  <div className="flex items-center justify-between mt-4 pt-4" style={{ borderTop: '1px solid #1e1e30' }}>
                    <div style={{ fontSize: 12, color: '#6b7280' }}>
                      {t('lessenUur', { lessen: c.lessen.length, uur: cursusUren(c) })}
                    </div>
                    <div style={{ fontSize: 18, fontWeight: 800, color: '#e5e7eb' }}>{prijs(c.prijs, valuta)}</div>
                  </div>
                </Link>

                <div className="mt-4">
                  <CursusCheckoutButton
                    product={c.slug}
                    label={t('kaartKoop', { prijs: prijs(c.prijs, valuta) })}
                    fullWidth
                  />
                </div>
              </div>
            )
          })}
        </div>
      )}

      <style>{`
        .cursus-card:hover {
          transform: translateY(-4px);
          border-color: rgba(124,58,237,.4) !important;
          box-shadow: 0 16px 44px rgba(0,0,0,.4), 0 0 24px rgba(124,58,237,.12);
        }
        @media (prefers-reduced-motion: reduce) {
          .cursus-card, .cursus-card:hover { transform: none; }
        }
      `}</style>
    </div>
  )
}

function FilterChip({ actief, onClick, children, klein }: { actief: boolean; onClick: () => void; children: React.ReactNode; klein?: boolean }) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: klein ? '6px 14px' : '8px 18px',
        borderRadius: 999,
        fontSize: klein ? 12 : 13,
        fontWeight: 600,
        cursor: 'pointer',
        background: actief ? 'rgba(124,58,237,.18)' : '#16161f',
        color: actief ? '#c4b5fd' : '#6b7280',
        border: `1px solid ${actief ? 'rgba(124,58,237,.45)' : '#2a2a3a'}`,
        transition: 'all .2s',
      }}
    >
      {children}
    </button>
  )
}
