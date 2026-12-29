'use client'

import { useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'

// Desktop-only exit-intent: verschijnt éénmaal per sessie wanneer de muis de
// viewport bovenaan verlaat (richting tabbladen/adresbalk). Puur UI — er wordt
// hier niets getrackt, dus geen consent-afhankelijkheid. sessionStorage zodat
// hij niet blijft terugkomen binnen dezelfde sessie.
const SLEUTEL = 'lp-exit-getoond'

export default function ExitIntentPopup() {
  const [open, setOpen] = useState(false)
  const t = useTranslations('LP')

  useEffect(() => {
    // Touch-apparaten hebben geen exit-intent; niet activeren.
    if (window.matchMedia('(pointer: coarse)').matches) return
    if (sessionStorage.getItem(SLEUTEL)) return

    const onLeave = (e: MouseEvent) => {
      if (e.clientY > 0) return
      if (sessionStorage.getItem(SLEUTEL)) return
      sessionStorage.setItem(SLEUTEL, '1')
      setOpen(true)
    }
    document.addEventListener('mouseout', onLeave)
    return () => document.removeEventListener('mouseout', onLeave)
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  if (!open) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t('exitAria')}
      onClick={() => setOpen(false)}
      style={{
        position: 'fixed', inset: 0, zIndex: 90,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'rgba(5,5,10,.7)', backdropFilter: 'blur(4px)', padding: 20,
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          position: 'relative', maxWidth: 440, width: '100%',
          background: '#111118', border: '1px solid rgba(124,58,237,.4)',
          borderRadius: 20, padding: '36px 32px', textAlign: 'center',
          boxShadow: '0 30px 80px rgba(0,0,0,.6)',
        }}
      >
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label={t('exitSluiten')}
          style={{
            position: 'absolute', top: 14, right: 14, width: 34, height: 34,
            background: 'transparent', border: 'none', color: '#6b7280',
            fontSize: 22, lineHeight: 1, cursor: 'pointer',
          }}
        >
          ×
        </button>
        <h2 style={{ fontSize: 24, fontWeight: 800, marginBottom: 10 }}>{t('exitTitel')}</h2>
        <p style={{ color: '#a78bfa', fontSize: 15, fontWeight: 600, marginBottom: 12 }}>{t('exitSub')}</p>
        <p style={{ color: '#9ca3af', fontSize: 14, lineHeight: 1.6, marginBottom: 24 }}>{t('exitBody')}</p>
        <Link href="/sign-up" onClick={() => setOpen(false)}>
          <button
            data-cta="lp-desktop-exit-1"
            style={{
              width: '100%', minHeight: 52,
              background: 'linear-gradient(135deg, #7c3aed, #a855f7)', border: 'none',
              color: '#fff', borderRadius: 12, fontSize: 16, fontWeight: 700, cursor: 'pointer',
              boxShadow: '0 4px 20px rgba(124,58,237,.35)',
            }}
          >
            {t('exitCta')}
          </button>
        </Link>
      </div>
    </div>
  )
}
