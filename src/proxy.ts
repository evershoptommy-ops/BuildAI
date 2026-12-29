import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'
import createIntlMiddleware from 'next-intl/middleware'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { routing } from '@/i18n/routing'
import { VALUTA_COOKIE, landNaarValuta } from '@/lib/valuta'

const intlMiddleware = createIntlMiddleware(routing)

// Zet de valuta-cookie op basis van het land van de bezoeker, tenzij die er al
// staat (zodat een handmatige keuze later blijft staan). Niet httpOnly, zodat
// client-componenten de prijs ook kunnen tonen. Wordt op de uitgaande response
// gezet — daarom geven we die door.
function zetValutaCookie(request: NextRequest, response: NextResponse): NextResponse {
  if (!request.cookies.has(VALUTA_COOKIE)) {
    const valuta = landNaarValuta(request.headers.get('x-vercel-ip-country'))
    response.cookies.set(VALUTA_COOKIE, valuta, { maxAge: 60 * 60 * 24 * 365, path: '/' })
  }
  return response
}

// Beschermde routes — alles wat een account vereist (dashboard-omgeving).
// Onbekende paden vallen hierbuiten en krijgen zo de nette 404-pagina.
const isProtectedRoute = createRouteMatcher([
  // Lesinhoud vereist een (gratis) account; catalogus en detailpagina's blijven openbaar
  '/cursussen/:slug/les/:nummer',
  '/en/cursussen/:slug/les/:nummer',
  '/dashboard(.*)',
  '/en/dashboard(.*)',
  '/mijn-cursussen(.*)',
  '/en/mijn-cursussen(.*)',
  '/certificaat(.*)',
  '/en/certificaat(.*)',
  '/prestaties(.*)',
  '/en/prestaties(.*)',
  '/voortgang(.*)',
  '/en/voortgang(.*)',
  '/instellingen(.*)',
  '/en/instellingen(.*)',
  '/upgraden(.*)',
  '/en/upgraden(.*)',
  '/welkom(.*)',
  '/en/welkom(.*)',
  '/checkout(.*)',
  '/en/checkout(.*)',
  // De adminpagina's doen zelf óók getIsAdmin() + redirect; dit is de eerste
  // laag, zodat een nieuwe adminpagina nooit per ongeluk publiek is.
  '/admin(.*)',
  '/en/admin(.*)',
])

// Alleen op deze publieke marketing-paden doen we geo-redirects;
// ingelogde/diepe paden laten we met rust
const isGeoRedirectPad = createRouteMatcher([
  '/',
  '/cursussen(.*)',
  '/lp(.*)',
  '/privacy',
  '/voorwaarden',
  '/cookiebeleid',
])

export default clerkMiddleware(async (auth, request) => {
  // API-routes, metadata-bestanden en demo-schermen (screenshot-bron,
  // buiten de locale-structuur) hebben geen locale-afhandeling nodig
  const pad = request.nextUrl.pathname
  if (pad.startsWith('/api') || pad.startsWith('/demo') || pad === '/sitemap.xml' || pad === '/robots.txt') {
    return NextResponse.next()
  }

  // Geo-detectie vóór de login-check, zodat een buitenlandse bezoeker die op
  // een beschermd pad landt eerst naar /en gaat en dan pas de Engelse login ziet.
  // Nooit redirecten als er al een NEXT_LOCALE-cookie staat (handmatige keuze wint).
  // Crawlers en linkvoorbeeld-scrapers nooit op taal redirecten: zij moeten de
  // canonieke URL zien die ze opvroegen (Googlebot crawlt vanaf US-IP's, dus
  // anders is de hele NL-site voor Google onbereikbaar). hreflang-alternates
  // koppelen de taalversies al aan elkaar.
  const ua = request.headers.get('user-agent') ?? ''
  const isCrawler = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|whatsapp|embedly|pinterest|lighthouse|headlesschrome/i.test(ua)

  const heeftLocaleCookie = request.cookies.has('NEXT_LOCALE')
  if (!isCrawler && !heeftLocaleCookie && isGeoRedirectPad(request)) {
    const land = request.headers.get('x-vercel-ip-country') ?? ''
    if (land && land !== 'NL' && land !== 'BE') {
      const url = request.nextUrl.clone()
      url.pathname = `/en${url.pathname === '/' ? '' : url.pathname}`
      const response = NextResponse.redirect(url)
      response.cookies.set('NEXT_LOCALE', 'en', { maxAge: 60 * 60 * 24 * 365, path: '/' })
      return zetValutaCookie(request, response)
    }
  }

  // ── /lp: apparaatdetectie voor advertentieverkeer ──────────────────────
  // Staat bewust NA het geo-blok (de locale is dan al bepaald) en VOOR de
  // Clerk-protectie (/lp is publiek en mag niet van auth afhangen).
  if (pad === '/lp' || pad === '/en/lp') {
    const ua = request.headers.get('user-agent') ?? ''
    const isMobile = /Mobile|Android|iPhone|iPad/i.test(ua)
    const override = request.nextUrl.searchParams.get('device')
    const device = override === 'mobiel' || override === 'desktop'
      ? override
      : (isMobile ? 'mobiel' : 'desktop')
    // clone() behoudt de querystring: utm_*, fbclid en gclid moeten de hop overleven.
    const url = request.nextUrl.clone()
    url.pathname = `${pad === '/en/lp' ? '/en' : ''}/lp/${device}`
    return zetValutaCookie(request, NextResponse.redirect(url))
  }

  if (isProtectedRoute(request)) {
    // Engelse bezoekers naar de Engelse loginpagina, mét terugkeer naar de doelpagina
    const isEn = pad === '/en' || pad.startsWith('/en/')
    const loginUrl = new URL(`${isEn ? '/en' : ''}/sign-in`, request.url)
    loginUrl.searchParams.set('redirect_url', request.url)
    await auth.protect({ unauthenticatedUrl: loginUrl.toString() })
  }

  return zetValutaCookie(request, intlMiddleware(request))
})

export const config = {
  matcher: ['/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)', '/(api|trpc)(.*)'],
}
