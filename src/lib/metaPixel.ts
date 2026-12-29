// Meta-pixel helper — spiegelt src/lib/gtag.ts. Doet niets als de pixel niet
// geladen is, en de pixel laadt alléén na marketing-toestemming (CookieBanner
// rendert <MetaPixel> achter magMarketing()). Dat is meteen de consent-gate:
// geen extra check nodig, en geen enkel verzoek naar facebook.com zolang de
// bezoeker niet heeft toegestemd.

declare global {
  interface Window {
    // Ruime signature: de pixel wordt ook aangeroepen als
    // fbq('track', naam, data, { eventID }) — zie PurchaseTracker.tsx.
    fbq?: (command: string, ...args: unknown[]) => void
  }
}

type PixelParams = Record<string, unknown>

/**
 * Custom Meta-event.
 * Vuur NOOIT 'PageView' via deze helper — MetaPixel.tsx doet dat al
 * (bij load én bij elke client-side routewissel).
 * Geef nooit e-mail, userId of andere persoonsgegevens mee als parameter.
 *
 * @param wachten  wacht max ~3 s tot de pixel geladen is. Alleen voor
 *                 mount-events; bij kliks fire-and-forget, anders houd je
 *                 20 timers per klik aan voor bezoekers zonder toestemming.
 */
export function trackMetaCustom(naam: string, params: PixelParams = {}, wachten = false) {
  if (typeof window === 'undefined') return
  if (typeof window.fbq === 'function') {
    window.fbq('trackCustom', naam, params)
    return
  }
  if (!wachten) return

  let pogingen = 0
  const vuur = () => {
    if (typeof window.fbq === 'function') {
      window.fbq('trackCustom', naam, params)
      return
    }
    if (pogingen++ < 20) setTimeout(vuur, 150)
  }
  setTimeout(vuur, 150)
}

/**
 * Meta STANDAARD-event (Purchase, CompleteRegistration, …) mét eventID.
 * Het eventID moet deterministisch zijn en identiek aan dat van het
 * server-side CAPI-event, anders telt Meta de conversie dubbel.
 * Vuur hier nooit 'PageView' mee — MetaPixel.tsx doet dat al.
 */
export function trackMetaStandaard(
  naam: string,
  params: PixelParams,
  eventId: string,
  wachten = true,
) {
  if (typeof window === 'undefined') return
  const vuurNu = () => window.fbq!('track', naam, params, { eventID: eventId })

  if (typeof window.fbq === 'function') {
    vuurNu()
    return
  }
  if (!wachten) return

  // De pixel laadt 'afterInteractive'; kort wachten tot fbq bestaat (max ~3 s).
  let pogingen = 0
  const vuur = () => {
    if (typeof window.fbq === 'function') {
      vuurNu()
      return
    }
    if (pogingen++ < 20) setTimeout(vuur, 150)
  }
  setTimeout(vuur, 150)
}
