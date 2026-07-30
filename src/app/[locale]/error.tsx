'use client'

import { useEffect } from 'react'
import { useTranslations } from 'next-intl'

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const t = useTranslations('Fout')

  useEffect(() => {
    console.error('Pagina-fout:', error)
  }, [error])

  return (
    <main className="min-h-screen flex items-center justify-center px-5" style={{ background: '#0a0a0f', color: '#e5e7eb' }}>
      <div style={{ maxWidth: 440, width: '100%', textAlign: 'center' }}>
        <div style={{ fontSize: 44, marginBottom: 20 }}>⚡</div>
        <h1 className="text-2xl font-extrabold mb-3" style={{ letterSpacing: '-0.5px' }}>{t('titel')}</h1>
        <p style={{ color: '#9ca3af', fontSize: 15, lineHeight: 1.7, marginBottom: 28 }}>
          {t('tekst')}{' '}
          <a href="mailto:support@clavify.io" style={{ color: '#a855f7' }}>support@clavify.io</a>.
        </p>
        <button
          onClick={reset}
          style={{ background: 'linear-gradient(135deg, #7c3aed, #a855f7)', border: 'none', color: '#fff', borderRadius: 12, padding: '13px 32px', fontSize: 15, fontWeight: 600, cursor: 'pointer' }}
        >
          {t('opnieuw')}
        </button>
      </div>
    </main>
  )
}
