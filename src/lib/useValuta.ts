'use client'

import { useEffect, useState } from 'react'
import { STANDAARD_VALUTA, valutaUitCookieString, type Valuta } from '@/lib/valuta'

// Client-hook voor de huidige valuta. De middleware (proxy.ts) heeft de
// clavify-currency-cookie al gezet (niet httpOnly), dus we kunnen die uit
// document.cookie lezen. Start op de standaard om hydration-mismatch te
// voorkomen en werkt na mount bij naar de echte waarde.
export function useValuta(): Valuta {
  const [valuta, setValuta] = useState<Valuta>(STANDAARD_VALUTA)
  useEffect(() => {
    setValuta(valutaUitCookieString(document.cookie))
  }, [])
  return valuta
}
