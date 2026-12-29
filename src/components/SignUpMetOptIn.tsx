'use client'

import { useEffect, useState } from 'react'
import { SignUp } from '@clerk/nextjs'
import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import { CONSENT_COOKIE, normaliseerConsent, magMarketing } from '@/lib/consent'

// Registratie met expliciete marketing-opt-in (art. 11.7 Tw): de checkbox staat
// standaard UIT (een voorgevinkt vakje is geen geldige toestemming). De keuze
// reist mee via unsafeMetadata en wordt in /api/clerk-webhook gelezen — alleen
// bij true komt het profiel op de Klaviyo-marketinglijst.
export default function SignUpMetOptIn({ locale, prefix }: { locale: string; prefix: string }) {
  const t = useTranslations('Registratie')
  const [optIn, setOptIn] = useState(false)
  // Cookie-/pixeltoestemming is juridisch iets ánders dan de e-mail-opt-in
  // hieronder (art. 11.7 Tw). We geven hem apart mee, zodat de clerk-webhook
  // kan bepalen of het CompleteRegistration-event naar de Meta-CAPI mag —
  // die webhook heeft zelf geen toegang tot de cookies van de bezoeker.
  // In een effect gelezen: document.cookie bestaat niet tijdens SSR.
  const [pixelConsent, setPixelConsent] = useState(false)
  useEffect(() => {
    const rauw = document.cookie
      .split('; ')
      .find(c => c.startsWith(`${CONSENT_COOKIE}=`))
      ?.split('=')[1]
    setPixelConsent(magMarketing(normaliseerConsent(rauw)))
  }, [])

  return (
    <div className="flex flex-col items-center gap-5">
      <SignUp
        fallbackRedirectUrl={`${prefix}/welkom`}
        signInUrl={`${prefix}/sign-in`}
        unsafeMetadata={{ locale, marketingOptIn: optIn, pixelConsent }}
      />

      <label className="flex items-start gap-3" style={{ maxWidth: 400, cursor: 'pointer', fontSize: 13, color: '#9ca3af', lineHeight: 1.6 }}>
        <input
          type="checkbox"
          checked={optIn}
          onChange={e => setOptIn(e.target.checked)}
          style={{ marginTop: 3, width: 16, height: 16, accentColor: '#7c3aed', flexShrink: 0 }}
        />
        <span>{t('optIn')}</span>
      </label>

      <p style={{ maxWidth: 400, fontSize: 12, color: '#6b7280', lineHeight: 1.6, textAlign: 'center', margin: 0 }}>
        {t.rich('juridisch', {
          voorwaarden: chunks => <Link href="/voorwaarden" style={{ color: '#a78bfa' }}>{chunks}</Link>,
          privacy: chunks => <Link href="/privacy" style={{ color: '#a78bfa' }}>{chunks}</Link>,
        })}
      </p>
    </div>
  )
}
