// GA4 event helper — overal aan te roepen vanuit client components.
// Doet niets als GA niet geladen is (bijv. lokaal zonder NEXT_PUBLIC_GA_ID).

export const GA_ID = process.env.NEXT_PUBLIC_GA_ID ?? ''

type EventParams = Record<string, unknown>

declare global {
  interface Window {
    gtag?: (command: string, ...args: unknown[]) => void
  }
}

export function trackEvent(name: string, params: EventParams = {}) {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return
  window.gtag('event', name, params)
}
