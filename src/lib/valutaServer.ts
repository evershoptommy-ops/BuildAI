import { cookies } from 'next/headers'
import { VALUTA_COOKIE, STANDAARD_VALUTA, isValuta, type Valuta } from '@/lib/valuta'

// Huidige valuta voor server-componenten. De middleware (proxy.ts) heeft de
// cookie al gezet op basis van het land van de bezoeker.
export async function huidigeValuta(): Promise<Valuta> {
  const store = await cookies()
  const waarde = store.get(VALUTA_COOKIE)?.value
  return isValuta(waarde) ? waarde : STANDAARD_VALUTA
}
