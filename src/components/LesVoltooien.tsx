'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { useRouter } from '@/i18n/navigation'
import { CheckCircle2, ChevronRight } from 'lucide-react'

interface Props {
  slug: string
  nummer: number
  isVoltooid: boolean
  volgendeUrl: string // volgende les, of cursusoverzicht bij de laatste les
  isLaatste: boolean
}

export default function LesVoltooien({ slug, nummer, isVoltooid, volgendeUrl, isLaatste }: Props) {
  const [saving, setSaving] = useState(false)
  const router = useRouter()
  const t = useTranslations('Les')

  async function voltooiEnVerder() {
    setSaving(true)
    try {
      await fetch('/api/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug, nummer }),
      })
    } catch {
      // opslaan mislukt — navigeren mag alsnog, voortgang pakt het de volgende keer
    }
    router.push(volgendeUrl)
    router.refresh()
  }

  if (isVoltooid) {
    return (
      <button
        onClick={() => router.push(volgendeUrl)}
        style={{ background: '#111118', border: '1px solid rgba(16,185,129,.4)', color: '#34d399', borderRadius: 10, padding: '12px 24px', fontSize: 14, fontWeight: 600, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6 }}
      >
        <CheckCircle2 size={15} /> {isLaatste ? t('voltooidOverzicht') : t('voltooidVolgende')} <ChevronRight size={14} />
      </button>
    )
  }

  return (
    <button
      onClick={voltooiEnVerder}
      disabled={saving}
      style={{ background: saving ? '#4a2d8a' : 'linear-gradient(135deg, #7c3aed, #a855f7)', border: 'none', color: '#fff', borderRadius: 10, padding: '12px 26px', fontSize: 14, fontWeight: 600, cursor: saving ? 'wait' : 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6, boxShadow: '0 4px 18px rgba(124,58,237,.3)' }}
    >
      <CheckCircle2 size={15} /> {saving ? t('opslaan') : isLaatste ? t('cursusAfronden') : t('voltooiDoorgaan')} {!saving && <ChevronRight size={14} />}
    </button>
  )
}
