'use client'

import { useEffect, useRef, useState } from 'react'
import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'

export default function CheckoutHervatten({ product, locale }: { product: string; locale: string }) {
  const t = useTranslations('Checkout')
  const tn = useTranslations('Nav')
  const [fout, setFout] = useState(false)
  const gestart = useRef(false) // StrictMode mount 2x in dev → anders 2 Stripe-sessies

  useEffect(() => {
    if (gestart.current) return
    gestart.current = true
    ;(async () => {
      try {
        const res = await fetch('/api/checkout', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ product, locale }),
        })
        const data = await res.json()
        if (data?.url) {
          window.location.href = data.url
          return
        }
      } catch {
        /* val door naar de foutweergave */
      }
      setFout(true)
    })()
  }, [product, locale])

  return (
    <main className="min-h-screen flex items-center justify-center px-5" style={{ background: '#0a0a0f', color: '#e5e7eb' }}>
      <div className="text-center">
        {fout ? (
          <>
            <p role="alert" style={{ fontSize: 15, marginBottom: 16 }}>{t('foutAlgemeen')}</p>
            <Link href="/cursussen" style={{ color: '#a78bfa', fontSize: 14, fontWeight: 600 }}>
              {tn('volledigeCatalogus')}
            </Link>
          </>
        ) : (
          <p style={{ fontSize: 15, color: '#9ca3af' }}>{t('bezig')}</p>
        )}
      </div>
    </main>
  )
}
