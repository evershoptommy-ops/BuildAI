'use client'

import { useEffect } from 'react'
import { useUser } from '@clerk/nextjs'
import { trackMetaStandaard } from '@/lib/metaPixel'
import { trackEvent } from '@/lib/gtag'

// Vuurt CompleteRegistration ná een voltooide registratie. Staat op /welkom
// (de pagina waar Clerk een nieuwe gebruiker heen stuurt) en NIET op /sign-up:
// daar is de registratie nog niet voltooid, dus dat zou te vroeg zijn.
//
// Consent: de pixel laadt alleen achter magMarketing() (CookieBanner), dus
// zonder toestemming bestaat window.fbq niet en gebeurt er niets.
//
// eventID = signup_<clerk user id> — exact hetzelfde id dat de clerk-webhook
// server-side naar de CAPI stuurt, zodat Meta dedupliceert.
//
// /welkom is een gewone dashboardpagina die je vaker kunt bezoeken; de
// localStorage-vlag zorgt dat het event precies één keer per account vuurt.
export default function RegistratieTracker() {
  const { isLoaded, user } = useUser()

  useEffect(() => {
    if (!isLoaded || !user) return

    const sleutel = `clavify-reg-getrackt-${user.id}`
    try {
      if (localStorage.getItem(sleutel)) return
      localStorage.setItem(sleutel, '1')
    } catch {
      // localStorage geblokkeerd: liever één keer te vaak meten dan nooit
    }

    // Geen e-mail of naam als parameter — Meta krijgt alleen het event zelf.
    trackMetaStandaard('CompleteRegistration', {}, `signup_${user.id}`)
    trackEvent('sign_up', { method: 'clerk' })
  }, [isLoaded, user])

  return null
}
