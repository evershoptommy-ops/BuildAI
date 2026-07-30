'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import CertificaatDownload from './CertificaatDownload'

interface CursusStatus {
  slug: string
  titel: string
  voltooid: number
  totaal: number
  pct: number
  afgerond: boolean
}

interface Props {
  defaultName: string
  userId: string
  cursussen: CursusStatus[]
}

export default function CertificaatClient({ defaultName, userId, cursussen }: Props) {
  const t = useTranslations('CertificatenPagina')
  const [name, setName] = useState(defaultName)
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(defaultName)

  const afgerond = cursussen.filter(c => c.afgerond)
  const bezig = cursussen.filter(c => !c.afgerond)

  return (
    <div>
      {/* Naam invoer */}
      <div className="mb-8 p-5 rounded-2xl" style={{ background: '#111118', border: '1px solid #1e1e30' }}>
        <div className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: '#6b7280' }}>{t('naamOp')}</div>
        {editing ? (
          <div className="flex gap-3 items-center">
            <input
              value={draft}
              onChange={e => setDraft(e.target.value)}
              autoFocus
              placeholder={t('naamPlaceholder')}
              style={{ flex: 1, background: '#1a1a28', border: '1px solid #7c3aed', borderRadius: 10, padding: '10px 14px', fontSize: 15, color: '#e5e7eb', outline: 'none' }}
            />
            <button
              onClick={() => { setName(draft); setEditing(false) }}
              disabled={!draft.trim()}
              style={{ background: 'linear-gradient(135deg, #7c3aed, #a855f7)', border: 'none', borderRadius: 10, padding: '10px 18px', color: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}
            >
              {t('opslaan')}
            </button>
            <button
              onClick={() => { setDraft(name); setEditing(false) }}
              style={{ background: 'transparent', border: '1px solid #2a2a3a', borderRadius: 10, padding: '10px 14px', color: '#6b7280', fontSize: 13, cursor: 'pointer' }}
            >
              {t('annuleren')}
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-4">
            <div style={{ fontSize: 18, fontWeight: 700, color: '#e5e7eb' }}>{name}</div>
            <button
              onClick={() => { setDraft(name); setEditing(true) }}
              style={{ background: 'transparent', border: '1px solid #2a2a3a', borderRadius: 8, padding: '5px 12px', color: '#a855f7', fontSize: 12, cursor: 'pointer' }}
            >
              {t('aanpassen')}
            </button>
          </div>
        )}
        <div className="text-xs mt-2" style={{ color: '#6b7280' }}>{t('naamUitleg')}</div>
      </div>

      {/* Geen voortgang */}
      {cursussen.length === 0 && (
        <div style={{ background: '#111118', border: '1px solid #1e1e30', borderRadius: 20, padding: '36px 28px', textAlign: 'center' }}>
          <div style={{ fontSize: 36, marginBottom: 12 }}>🎓</div>
          <div className="font-bold mb-2">{t('geenTitel')}</div>
          <p className="text-sm mb-5" style={{ color: '#6b7280', maxWidth: 380, margin: '0 auto 20px' }}>
            {t('geenTekst')}
          </p>
          <Link href="/mijn-cursussen">
            <button style={{ background: 'linear-gradient(135deg, #7c3aed, #a855f7)', border: 'none', color: '#fff', borderRadius: 10, padding: '11px 24px', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
              {t('bekijkCursussen')}
            </button>
          </Link>
        </div>
      )}

      {/* Behaalde certificaten */}
      {afgerond.length > 0 && (
        <>
          <div className="text-sm font-bold mb-4">{t('behaaldKop', { aantal: afgerond.length })}</div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            {afgerond.map(c => (
              <div key={c.slug} style={{ background: '#111118', border: '1px solid rgba(168,85,247,0.35)', borderRadius: 16, padding: 22, position: 'relative', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: 'linear-gradient(90deg, #7c3aed, #a855f7, #6366f1)' }} />
                <div className="flex items-center gap-3 mb-4">
                  <div style={{ width: 44, height: 44, borderRadius: 12, background: 'linear-gradient(135deg, #7c3aed, #a855f7)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>
                    🎓
                  </div>
                  <div>
                    <div className="font-semibold text-sm">{c.titel}</div>
                    <div className="text-xs" style={{ color: '#34d399' }}>{t('alleLessenVoltooid', { aantal: c.totaal })}</div>
                  </div>
                </div>
                <CertificaatDownload
                  name={name}
                  type="module"
                  moduleTitle={c.titel}
                  certId={`CL-${c.slug.slice(0, 8).toUpperCase()}-${userId.slice(-6).toUpperCase()}`}
                />
              </div>
            ))}
          </div>
        </>
      )}

      {/* In uitvoering */}
      {bezig.length > 0 && (
        <>
          <div className="text-sm font-bold mb-4">{t('inUitvoering', { aantal: bezig.length })}</div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {bezig.map(c => (
              <Link key={c.slug} href={`/cursussen/${c.slug}/les/1`} style={{ textDecoration: 'none', color: 'inherit' }}>
                <div style={{ background: '#111118', border: '1px solid #1e1e30', borderRadius: 16, padding: 22 }}>
                  <div className="flex items-center gap-3 mb-3">
                    <div style={{ width: 40, height: 40, borderRadius: 12, background: '#1e1e30', border: '1px solid #2a2a3a', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, flexShrink: 0, color: '#6b7280' }}>
                      🔒
                    </div>
                    <div>
                      <div className="font-semibold text-sm">{c.titel}</div>
                      <div className="text-xs" style={{ color: '#6b7280' }}>{t('lessenTelling', { voltooid: c.voltooid, totaal: c.totaal })}</div>
                    </div>
                  </div>
                  <div style={{ height: 4, background: '#1e1e30', borderRadius: 999, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${c.pct}%`, background: 'linear-gradient(90deg, #7c3aed, #a855f7)', borderRadius: 999 }} />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
