'use client'
// Teller van het JAVAKA portaal: hoe vaak blogs gelezen worden en waar lezers daarna heen klikken.
// Zonder cookies en zonder opslag in de browser; er gaat alleen de sitecode, het adres van de pagina en (bij een klik)
// het interne doeladres naar het portaal. Bots en geautomatiseerde browsers tellen niet mee.
import { useEffect } from 'react'
import { blog } from '@/data/blog'

const EIND = 'https://portaal.javakawebsites.nl/api/teller'

export default function BlogTeller() {
  useEffect(() => {
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(blog.site)) return
    if (navigator.webdriver || /bot|crawl|spider|slurp|preview|lighthouse|headless/i.test(navigator.userAgent)) return
    const stuur = (d: Record<string, string>) => {
      const tekst = JSON.stringify({ ...d, s: blog.site })
      try {
        if (navigator.sendBeacon && navigator.sendBeacon(EIND, new Blob([tekst], { type: 'text/plain' }))) return
      } catch {}
      fetch(EIND, { method: 'POST', body: tekst, keepalive: true, mode: 'no-cors' }).catch(() => {})
    }
    const pad = location.pathname
    const lezen = () => stuur({ t: 'lezen', p: pad })
    const zichtbaar = () => {
      if (document.visibilityState !== 'visible') return
      document.removeEventListener('visibilitychange', zichtbaar)
      lezen()
    }
    if (document.visibilityState === 'visible') lezen()
    else document.addEventListener('visibilitychange', zichtbaar)
    const klik = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null
      if (!a) return
      let u: URL
      try {
        u = new URL(a.href, location.href)
      } catch {
        return
      }
      if (u.origin !== location.origin || u.pathname === pad) return
      stuur({ t: 'klik', p: pad, n: u.pathname })
    }
    document.addEventListener('click', klik)
    return () => {
      document.removeEventListener('visibilitychange', zichtbaar)
      document.removeEventListener('click', klik)
    }
  }, [])
  return null
}
