'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { prosePrijs } from '@/lib/valuta'
import { useValuta } from '@/lib/useValuta'

const items = [1, 2, 3, 4, 5, 6, 7, 8] as const

export default function FAQ() {
  const [open, setOpen] = useState<number | null>(null)
  const t = useTranslations('FAQ')
  const valuta = useValuta()

  return (
    <section id="faq" style={{ borderTop: '1px solid #1e1e30', background: '#111118' }} className="px-5 sm:px-8 md:px-12 py-14 md:py-20">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-10 md:mb-14">
          <div style={{ color: '#a855f7', fontSize: 13, fontWeight: 600, marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.1em' }}>{t('eyebrow')}</div>
          <h2 className="text-2xl md:text-3xl font-bold">{t('titel')}</h2>
        </div>

        <div className="flex flex-col gap-3">
          {items.map(i => (
            <div
              key={i}
              style={{ background: '#16161f', border: `1px solid ${open === i ? 'rgba(168,85,247,0.3)' : '#1e1e30'}`, borderRadius: 14, overflow: 'hidden', transition: 'border-color 0.2s ease' }}
            >
              <button
                onClick={() => setOpen(open === i ? null : i)}
                aria-expanded={open === i}
                style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 20px', background: 'none', border: 'none', cursor: 'pointer', color: '#e5e7eb', textAlign: 'left', gap: 12 }}
              >
                <span style={{ fontSize: 15, fontWeight: 500 }}>{prosePrijs(t(`v${i}`), valuta)}</span>
                <span aria-hidden="true" style={{ color: '#a855f7', fontSize: 18, flexShrink: 0, transform: open === i ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.25s ease' }}>
                  ∨
                </span>
              </button>
              <div style={{
                maxHeight: open === i ? 260 : 0,
                overflow: 'hidden',
                transition: 'max-height 0.3s ease',
              }}>
                <p style={{ padding: '0 20px 18px', color: '#9ca3af', fontSize: 14, lineHeight: 1.7, margin: 0 }}>
                  {prosePrijs(t(`a${i}`), valuta)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
