'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import type { Les } from '@/data/cursussen'

interface Props {
  slug: string
  lessen: Les[]
}

export default function LessenAccordion({ slug, lessen }: Props) {
  const [open, setOpen] = useState<number | null>(null)
  const t = useTranslations('CursusDetail')

  return (
    <div className="flex flex-col gap-2">
      {lessen.map(les => {
        const isOpen = open === les.nummer
        return (
          <div key={les.nummer} style={{ background: '#111118', border: `1px solid ${isOpen ? 'rgba(124,58,237,.4)' : '#1e1e30'}`, borderRadius: 14, overflow: 'hidden', transition: 'border-color .25s' }}>
            <button
              onClick={() => setOpen(isOpen ? null : les.nummer)}
              aria-expanded={isOpen}
              className="w-full flex items-center gap-4 text-left"
              style={{ padding: '16px 18px', background: 'transparent', border: 'none', cursor: 'pointer', color: '#e5e7eb', fontFamily: 'inherit' }}
            >
              <div style={{
                width: 32, height: 32, borderRadius: 9, flexShrink: 0,
                background: isOpen ? 'rgba(124,58,237,.2)' : '#16161f',
                border: `1px solid ${isOpen ? 'rgba(124,58,237,.45)' : '#2a2a3a'}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 12, fontWeight: 800, color: isOpen ? '#a78bfa' : '#6b7280',
                transition: 'all .25s',
              }}>
                {les.nummer}
              </div>
              <span className="flex-1 text-sm font-medium">{les.titel}</span>
              <span style={{ fontSize: 12, color: '#6b7280', flexShrink: 0 }}>{t('minuten', { aantal: les.duur })}</span>
              <span aria-hidden="true" style={{ color: '#a855f7', fontSize: 16, transform: isOpen ? 'rotate(45deg)' : 'none', transition: 'transform .25s', flexShrink: 0 }}>+</span>
            </button>

            <div style={{ maxHeight: isOpen ? 120 : 0, overflow: 'hidden', transition: 'max-height .3s cubic-bezier(.16,1,.3,1)' }}>
              <div style={{ padding: '0 18px 16px 70px', fontSize: 13, color: '#6b7280', lineHeight: 1.7 }}>
                {les.nummer === 1 ? (
                  <>
                    {t('lesGratis')}{' '}
                    <Link href={`/cursussen/${slug}/les/1`} style={{ color: '#a78bfa', fontWeight: 600 }}>
                      {t('startLes1')}
                    </Link>
                  </>
                ) : (
                  <>{t('naAankoop')}</>
                )}
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
