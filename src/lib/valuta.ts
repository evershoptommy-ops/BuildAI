// Meervoudige valuta — bewuste keuze: hetzelfde prijsgetal per valuta, alleen
// het symbool en de Stripe-valuta verschillen (geen omrekening/afronding).
// Dit bestand bevat alleen pure helpers, zodat het zowel in server- als
// client-componenten geïmporteerd kan worden.

export type Valuta = 'EUR' | 'GBP' | 'USD'

export const VALUTA_COOKIE = 'clavify-currency'
export const STANDAARD_VALUTA: Valuta = 'EUR'

const SYMBOOL: Record<Valuta, string> = { EUR: '€', GBP: '£', USD: '$' }
const STRIPE: Record<Valuta, string> = { EUR: 'eur', GBP: 'gbp', USD: 'usd' }

export function isValuta(x: unknown): x is Valuta {
  return x === 'EUR' || x === 'GBP' || x === 'USD'
}

// Land (ISO-2, uit x-vercel-ip-country) → valuta. Alles buiten GB/US = euro.
export function landNaarValuta(land?: string | null): Valuta {
  const l = (land ?? '').toUpperCase()
  if (l === 'GB') return 'GBP'
  if (l === 'US') return 'USD'
  return 'EUR'
}

// Stripe-valutacode (lowercase) voor de checkout-sessie.
export function stripeValuta(valuta: Valuta): string {
  return STRIPE[valuta]
}

export function valutaSymbool(valuta: Valuta): string {
  return SYMBOOL[valuta]
}

// Formatteert een bedrag met het juiste symbool: €97 / £97 / $97.
export function prijs(bedrag: number, valuta: Valuta): string {
  return `${SYMBOOL[valuta]}${bedrag}`
}

// Lokaliseert het valutasymbool in vrije prose (FAQ-teksten, vergelijkingen).
// Omdat het prijsGETAL per valuta identiek is, volstaat het om elk €-teken te
// vervangen door het juiste symbool — de getallen blijven kloppen. Voor EUR
// een no-op.
export function prosePrijs(tekst: string, valuta: Valuta): string {
  if (valuta === 'EUR') return tekst
  return tekst.replaceAll('€', SYMBOOL[valuta])
}

// Leest de gekozen valuta uit een ruwe cookie-string (document.cookie of de
// Cookie-header). Valt terug op de standaard als er niets (geldigs) staat.
export function valutaUitCookieString(cookieString: string | null | undefined): Valuta {
  if (!cookieString) return STANDAARD_VALUTA
  const match = cookieString.match(new RegExp(`(?:^|; )${VALUTA_COOKIE}=([^;]+)`))
  const waarde = match?.[1]
  return isValuta(waarde) ? waarde : STANDAARD_VALUTA
}
