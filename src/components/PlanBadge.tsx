'use client'

import { useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'

export default function PlanBadge() {
  const t = useTranslations('PlanBadge')
  const [label, setLabel] = useState('...')

  useEffect(() => {
    fetch('/api/premium')
      .then(r => r.json())
      .then(d => setLabel(d.admin ? t('admin') : d.premium ? t('premium') : t('gratis')))
      .catch(() => setLabel(t('gratis')))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return <div className="text-xs" style={{ color: '#6b7280' }}>{label}</div>
}
