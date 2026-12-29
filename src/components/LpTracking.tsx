'use client'

import { useEffect } from 'react'
import { trackMetaCustom } from '@/lib/metaPixel'
import { trackEvent } from '@/lib/gtag'

// Eén client component per LP-pagina. Vuurt (a) één view-event bij mount en
// (b) via één gedelegeerde click-listener alle elementen met een data-cta.
// Zo blijven de LP-secties server components zonder eigen onClick-handlers.
// Beide helpers zwijgen als hun script niet geladen is (= geen toestemming),
// dus dit component is veilig zonder consent-check.
interface Props {
  variant: 'mobiel' | 'desktop'
  locale: string
  valuta: string // 'EUR' | 'GBP' | 'USD' — als string doorgegeven vanaf de server
}

export default function LpTracking({ variant, locale, valuta }: Props) {
  useEffect(() => {
    // Eén view-event per LP. GEEN PageView — die vuurt MetaPixel al.
    trackMetaCustom('LP_View', { variant, locale, valuta }, true)
    trackEvent('lp_view', { variant, locale, valuta })
  }, [variant, locale, valuta])

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as HTMLElement | null)?.closest('[data-cta]')
      if (!el) return
      const cta = el.getAttribute('data-cta') ?? 'onbekend'
      trackMetaCustom('LP_CTA_Klik', { cta, variant, locale, valuta })
      trackEvent('lp_cta_klik', { cta, variant, locale, valuta })
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [variant, locale, valuta])

  return null
}
