'use client'

import { useState } from 'react'
import { useLocale, useTranslations } from 'next-intl'

interface Props {
  product: string // cursus-slug, bundel-id of 'premium'
  label: string
  fullWidth?: boolean
  /** Optioneel data-cta voor de gedelegeerde LP-tracking (LpTracking.tsx). */
  dataCta?: string
}

export default function CursusCheckoutButton({ product, label, fullWidth, dataCta }: Props) {
  const [loading, setLoading] = useState(false)
  const [fout, setFout] = useState<string | null>(null)
  const t = useTranslations('Checkout')
  const locale = useLocale()

  async function afrekenen() {
    setLoading(true)
    setFout(null)
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ product, locale }),
      })
      if (res.status === 401) {
        const prefix = locale === 'en' ? '/en' : ''
        // Productneutraal: /checkout/hervatten accepteert cursus-slugs ÉN bundel-id's.
        // /cursussen/<bundel-id> bestaat niet (notFound op [slug]/page.tsx).
        const terug = `${prefix}/checkout/hervatten?product=${encodeURIComponent(product)}`
        window.location.href = `${prefix}/sign-up?redirect_url=${encodeURIComponent(terug)}`
        return
      }
      const data = await res.json()
      if (data?.url) {
        window.location.href = data.url
        return
      }
      setFout(data?.code === 'rate_limited' ? t('foutDruk') : t('foutAlgemeen'))
    } catch {
      setFout(t('foutAlgemeen'))
    }
    setLoading(false)
  }

  return (
    <>
      <button
        onClick={afrekenen}
        disabled={loading}
        data-cta={dataCta}
        style={{
          width: fullWidth ? '100%' : undefined,
          background: loading ? '#4a2d8a' : 'linear-gradient(135deg, #7c3aed, #a855f7)',
          border: 'none',
          color: '#fff',
          borderRadius: 12,
          padding: '14px 32px',
          fontSize: 15,
          fontWeight: 700,
          minHeight: 48,
          cursor: loading ? 'wait' : 'pointer',
          boxShadow: '0 4px 20px rgba(124,58,237,.3)',
          transition: 'transform .15s, box-shadow .15s',
        }}
      >
        {loading ? t('bezig') : label}
      </button>
      {fout && (
        <p role="alert" style={{ fontSize: 13, color: '#f87171', marginTop: 8 }}>
          {fout}
        </p>
      )}
    </>
  )
}
