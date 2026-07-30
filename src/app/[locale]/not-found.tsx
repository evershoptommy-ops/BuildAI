import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'

export default function NotFound() {
  const t = useTranslations('NietGevonden')

  return (
    <main className="min-h-screen flex items-center justify-center px-5" style={{ background: '#0a0a0f', color: '#e5e7eb' }}>
      <div style={{ maxWidth: 440, width: '100%', textAlign: 'center' }}>
        <div style={{ fontSize: 44, fontWeight: 800, color: '#a855f7', marginBottom: 12, fontFamily: 'var(--font-display)' }}>404</div>
        <h1 className="text-2xl font-extrabold mb-3" style={{ letterSpacing: '-0.5px' }}>{t('titel')}</h1>
        <p style={{ color: '#9ca3af', fontSize: 15, lineHeight: 1.7, marginBottom: 28 }}>
          {t('tekst')}
        </p>
        <div className="flex gap-3 justify-center flex-wrap">
          <Link href="/cursussen">
            <button style={{ background: 'linear-gradient(135deg, #7c3aed, #a855f7)', border: 'none', color: '#fff', borderRadius: 12, padding: '13px 28px', fontSize: 15, fontWeight: 600, cursor: 'pointer' }}>
              {t('ctaCursussen')}
            </button>
          </Link>
          <Link href="/">
            <button style={{ background: 'transparent', border: '1px solid #2a2a3a', color: '#e5e7eb', borderRadius: 12, padding: '13px 28px', fontSize: 15, fontWeight: 500, cursor: 'pointer' }}>
              {t('ctaHome')}
            </button>
          </Link>
        </div>
      </div>
    </main>
  )
}
