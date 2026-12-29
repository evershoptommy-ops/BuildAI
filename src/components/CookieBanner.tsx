'use client'

import { useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import { GoogleAnalytics } from '@next/third-parties/google'
import MetaPixel from '@/components/MetaPixel'
import Beacon from '@/components/Beacon'
import {
  CONSENT_COOKIE, CONSENT_MAX_AGE,
  type Consent, normaliseerConsent, magAnalytics, magMarketing,
} from '@/lib/consent'

function schrijfKeuze(waarde: Consent) {
  try {
    localStorage.setItem(CONSENT_COOKIE, waarde)
  } catch {
    // localStorage niet beschikbaar — de cookie is dan de enige bron
  }
  // Ook als cookie: zo kan de server (checkout/webhook) de toestemming lezen
  // voor consent-gebonden tracking zoals de Meta Conversions API.
  document.cookie = `${CONSENT_COOKIE}=${waarde}; path=/; max-age=${CONSENT_MAX_AGE}; SameSite=Lax; Secure`
}

function leesKeuze(): Consent | null {
  try {
    return normaliseerConsent(localStorage.getItem(CONSENT_COOKIE))
  } catch {
    return null
  }
}

// Cookiebanner + consent-gated scripts in één component. Drie keuzes:
//  - 'all'       → GA + Meta-pixel + eigen bezoekersteller (Beacon)
//  - 'analytics' → GA + Beacon, géén Meta
//  - 'declined'  → niets
// De legacy-waarde 'accepted' wordt genormaliseerd naar 'all' (zelfde omvang
// als destijds geaccepteerd), zodat bestaande bezoekers de banner niet opnieuw
// zien. Vercel Analytics is cookieloos en valt buiten de toestemmingsplicht.
export default function CookieBanner({ gaId, metaPixelId }: { gaId?: string; metaPixelId?: string }) {
  const t = useTranslations('Cookies')
  const [keuze, setKeuze] = useState<Consent | null>(null)
  const [geladen, setGeladen] = useState(false)

  useEffect(() => {
    const k = leesKeuze()
    setKeuze(k)
    setGeladen(true)
    // Backfill: legacy 'accepted'/'declined' of een keuze van vóór de cookie
    // bestond → beide opslagplaatsen herschrijven naar de genormaliseerde
    // waarde, zodat de server nooit meer 'accepted' ziet.
    if (k) schrijfKeuze(k)
  }, [])

  function kies(nieuweKeuze: Consent) {
    schrijfKeuze(nieuweKeuze)
    setKeuze(nieuweKeuze)
  }

  const knopBasis: React.CSSProperties = {
    flex: 1, borderRadius: 10, padding: '10px 0', fontSize: 13, cursor: 'pointer', minHeight: 44,
  }

  return (
    <>
      {/* Scripts uitsluitend na de bijbehorende toestemming (AVG) */}
      {gaId && magAnalytics(keuze) && <GoogleAnalytics gaId={gaId} />}
      {metaPixelId && magMarketing(keuze) && <MetaPixel pixelId={metaPixelId} />}
      {magAnalytics(keuze) && <Beacon />}

      {/* Banner alleen tonen zolang er geen keuze is (en pas na hydration) */}
      {geladen && keuze === null && (
        <div
          role="dialog"
          aria-label={t('dialoogLabel')}
          className="bottom-[108px] sm:bottom-4"
          style={{
            position: 'fixed', left: 16, right: 16, zIndex: 300,
            maxWidth: 480, margin: '0 auto',
            background: '#16161f', border: '1px solid #2a2a3a', borderRadius: 16,
            padding: '18px 20px', boxShadow: '0 16px 48px rgba(0,0,0,.5)',
          }}
        >
          <div className="text-sm font-semibold mb-1">{t('titel')}</div>
          <p style={{ fontSize: 13, color: '#9ca3af', lineHeight: 1.6, margin: '0 0 14px' }}>
            {t.rich('tekst', {
              link: chunks => <Link href="/cookiebeleid" style={{ color: '#a78bfa' }}>{chunks}</Link>,
            })}
          </p>
          <div className="flex flex-col sm:flex-row gap-2">
            <button
              onClick={() => kies('all')}
              style={{ ...knopBasis, background: 'linear-gradient(135deg, #7c3aed, #a855f7)', border: 'none', color: '#fff', fontWeight: 600, padding: '10px 14px' }}
            >
              {t('allesAccepteren')}
            </button>
            <button
              onClick={() => kies('analytics')}
              style={{ ...knopBasis, background: 'transparent', border: '1px solid #2a2a3a', color: '#e5e7eb', fontWeight: 500, padding: '10px 14px' }}
            >
              {t('alleenAnalytics')}
            </button>
            <button
              onClick={() => kies('declined')}
              style={{ ...knopBasis, background: 'transparent', border: '1px solid #2a2a3a', color: '#e5e7eb', fontWeight: 500, padding: '10px 14px' }}
            >
              {t('weigeren')}
            </button>
          </div>
        </div>
      )}
    </>
  )
}
