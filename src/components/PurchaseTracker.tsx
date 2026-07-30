'use client'

import { useEffect } from 'react'
import { trackEvent } from '@/lib/gtag'

interface Props {
  transactionId: string
  value: number
  currency?: string
}

// Vuurt na een geslaagde betaling het browser-purchase-event af voor GA4 én de
// Meta-pixel. Het Meta-event krijgt hetzelfde event_id als het server-side
// Conversions-API-event (`purchase_{sessie}`), zodat Meta beide dedupliceert.
export default function PurchaseTracker({ transactionId, value, currency = 'EUR' }: Props) {
  useEffect(() => {
    // Dedupe: bij een refresh van /success mag het purchase event
    // niet nog een keer afgevuurd worden
    const key = `ga_purchase_${transactionId}`
    try {
      if (localStorage.getItem(key)) return
      localStorage.setItem(key, '1')
    } catch {
      // localStorage niet beschikbaar (private mode) — event toch sturen
    }

    trackEvent('purchase', {
      transaction_id: transactionId,
      value,
      currency,
      items: [{ item_name: 'Clavify Cursus', price: value }],
    })

    // Meta-pixel Purchase — alleen als de pixel geladen is (dat gebeurt enkel
    // ná cookie-toestemming, dus dit is meteen de consent-gate). Hetzelfde
    // event_id als het server-event zorgt voor deduplicatie bij Meta. De pixel
    // laadt 'afterInteractive', dus we wachten kort tot fbq beschikbaar is.
    let pogingen = 0
    const vuurMeta = () => {
      const fbq = (window as unknown as { fbq?: (...a: unknown[]) => void }).fbq
      if (fbq) {
        fbq('track', 'Purchase',
          { value, currency, content_type: 'product' },
          { eventID: `purchase_${transactionId}` },
        )
        return
      }
      if (pogingen++ < 20) setTimeout(vuurMeta, 150) // max ~3s wachten op de pixel
    }
    vuurMeta()
  }, [transactionId, value, currency])

  return null
}
