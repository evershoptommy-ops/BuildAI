// Cookie-toestemming — gedeeld tussen client (CookieBanner) en server
// (checkout-route). Importeer hier GEEN next/headers: dit bestand moet in
// beide werelden bruikbaar zijn.

export const CONSENT_COOKIE = 'clavify-cookie-consent'
// 12 maanden — gelijk aan wat het cookiebeleid publiceert (zie 1B.7)
export const CONSENT_MAX_AGE = 31536000

export type Consent = 'all' | 'analytics' | 'declined'

/**
 * Normaliseert ook de legacy-waarde 'accepted' → 'all' (vóór de granulaire
 * banner dekte één accept zowel GA als de Meta-pixel — zelfde omvang, geen
 * uitbreiding, dus bestaande bezoekers worden niet opnieuw gevraagd).
 * Onbekend/leeg → null (banner tonen).
 */
export function normaliseerConsent(waarde: string | undefined | null): Consent | null {
  if (waarde === 'all' || waarde === 'analytics' || waarde === 'declined') return waarde
  if (waarde === 'accepted') return 'all'
  return null
}

export function magAnalytics(c: Consent | null): boolean {
  return c === 'all' || c === 'analytics'
}

export function magMarketing(c: Consent | null): boolean {
  return c === 'all'
}
