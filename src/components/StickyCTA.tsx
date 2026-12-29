'use client'

import { useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import CursusCheckoutButton from '@/components/CursusCheckoutButton'

interface Props {
  /** cursus-slug of bundel-id; ontbreekt → Link naar /cursussen (homepage-gedrag) */
  product?: string
  /** knoptekst; ontbreekt → t('knop') */
  label?: string
  /** korte propositie onder sm; ontbreekt → t('tekstMobiel') */
  tekstMobiel?: string
  /** propositie vanaf sm; ontbreekt → t.rich('tekst', …) */
  tekstDesktop?: React.ReactNode
  /** scrollafstand voordat de balk verschijnt; default 400 */
  drempel?: number
  /** Optioneel data-cta voor de gedelegeerde LP-tracking (LpTracking.tsx). */
  dataCta?: string
}

export default function StickyCTA({ product, label, tekstMobiel, tekstDesktop, drempel = 400, dataCta }: Props) {
  const [show, setShow] = useState(false)
  const t = useTranslations('StickyCta')

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > drempel)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [drempel])

  return (
    <div
      className="sticky-cta"
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 80,
        opacity: show ? 1 : 0,
        transform: show ? 'translateY(0)' : 'translateY(100%)',
        transition: 'opacity .4s ease, transform .4s cubic-bezier(.22,1,.36,1)',
        willChange: 'transform, opacity',
        pointerEvents: show ? 'auto' : 'none',
        background: 'rgba(10,10,15,.92)',
        WebkitBackdropFilter: 'blur(16px)',
        backdropFilter: 'blur(16px)',
        borderTop: '1px solid rgba(124,58,237,.25)',
        paddingBottom: 'max(0px, env(safe-area-inset-bottom))',
      }}
    >
      <style>{`
        @media (prefers-reduced-motion: reduce) {
          .sticky-cta { transition: none !important; }
        }
      `}</style>
      <div className="max-w-5xl mx-auto flex items-center justify-between gap-4 px-5 sm:px-8 py-3">
        <div className="hidden sm:block" style={{ fontSize: 13, color: '#9ca3af' }}>
          {tekstDesktop ?? t.rich('tekst', {
            merk: chunks => <span style={{ fontWeight: 700, color: '#e5e7eb' }}>{chunks}</span>,
          })}
        </div>
        <div className="sm:hidden" style={{ fontSize: 12, color: '#9ca3af', flexShrink: 1, minWidth: 0 }}>
          {tekstMobiel ?? t('tekstMobiel')}
        </div>
        {product ? (
          <div className="shrink-0">
            <CursusCheckoutButton product={product} label={label ?? t('knop')} dataCta={dataCta} />
          </div>
        ) : (
          <Link href="/cursussen" className="shrink-0">
            <button data-cta={dataCta} style={{
              background: 'linear-gradient(135deg, #7c3aed, #a855f7)',
              border: 'none', color: '#fff', borderRadius: 10,
              padding: '11px 24px', fontSize: 14, fontWeight: 700,
              minHeight: 48, display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', whiteSpace: 'nowrap',
              boxShadow: '0 4px 20px rgba(124,58,237,.35)',
            }}>
              {label ?? t('knop')}
            </button>
          </Link>
        )}
      </div>
    </div>
  )
}
