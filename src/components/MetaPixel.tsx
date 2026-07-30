'use client'

import Script from 'next/script'
import { usePathname } from 'next/navigation'
import { useEffect, useRef } from 'react'

// Meta (Facebook) browser-pixel. Wordt UITSLUITEND gerenderd nadat de bezoeker
// cookies accepteerde (zie CookieBanner) — dat is meteen de AVG-consent-gate.
//
// Werkt samen met de server-side Conversions API (src/lib/metaCapi.ts):
//  - de pixel zet de fbp/fbc-cookies die de server-events meesturen → betere match
//  - Purchase vuurt van beide kanten met hetzelfde event_id → Meta dedupliceert
//    (browser: {eventID} in PurchaseTracker, server: `purchase_{sessie}`)
export default function MetaPixel({ pixelId }: { pixelId: string }) {
  const pathname = usePathname()
  const eerste = useRef(true)

  // PageView bij elke client-side navigatie. De eerste PageView doet het
  // basissnippet al, dus die slaan we hier over.
  useEffect(() => {
    if (eerste.current) {
      eerste.current = false
      return
    }
    const fbq = (window as unknown as { fbq?: (...a: unknown[]) => void }).fbq
    if (fbq) fbq('track', 'PageView')
  }, [pathname])

  return (
    <Script id="meta-pixel" strategy="afterInteractive">
      {`
        !function(f,b,e,v,n,t,s)
        {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
        n.callMethod.apply(n,arguments):n.queue.push(arguments)};
        if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
        n.queue=[];t=b.createElement(e);t.async=!0;
        t.src=v;s=b.getElementsByTagName(e)[0];
        s.parentNode.insertBefore(t,s)}(window, document,'script',
        'https://connect.facebook.net/en_US/fbevents.js');
        fbq('init', '${pixelId}');
        fbq('track', 'PageView');
      `}
    </Script>
  )
}
