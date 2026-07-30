'use client'
import { useState } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { bundels } from '@/data/cursussen'
import { prijs } from '@/lib/valuta'
import { useValuta } from '@/lib/useValuta'

export default function CheckoutButton({ className }: { className?: string }) {
  const t = useTranslations('Checkout')
  const locale = useLocale()
  const valuta = useValuta()
  const [loading, setLoading] = useState(false)

  async function handleCheckout() {
    setLoading(true)
    const res = await fetch('/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ product: 'bundel-alles-in-een', locale }),
    })
    const { url } = await res.json()
    if (url) window.location.href = url
    else setLoading(false)
  }

  return (
    <button
      onClick={handleCheckout}
      disabled={loading}
      className={className}
      style={{
        background: loading ? '#5b21b6' : '#7c3aed',
        border: 'none', color: '#fff', borderRadius: 10,
        padding: '12px 24px', fontSize: 15, fontWeight: 600,
        cursor: loading ? 'not-allowed' : 'pointer',
        display: 'inline-flex', alignItems: 'center', gap: 8,
      }}
    >
      {loading ? t('laden') : t('allesInEenKnop', { prijs: prijs(bundels.find(b => b.id === 'bundel-alles-in-een')!.prijs, valuta) })}
    </button>
  )
}
