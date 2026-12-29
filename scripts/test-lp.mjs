// Responsive- en interactiemeting van de landingspagina's tegen de lokale
// productiebuild (localhost:3999). Model: scripts/test-slider.mjs.
// Meet: hero boven de vouw, touch-targets, sticky vs cookiebanner (geen
// overlap), horizontale overflow, JS-fouten, en de desktop exit-intent.
import puppeteer from 'puppeteer-core'

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const BASE = 'http://localhost:3999'
const slaap = ms => new Promise(r => setTimeout(r, ms))

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true })

function luister(page, bak) {
  page.on('pageerror', e => bak.push(`pageerror: ${e.message}`))
  // De generieke console-regel "Failed to load resource: 404" bevat geen URL;
  // netwerk-4xx tracken we hieronder mét URL, dus die console-regel slaan we over.
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) bak.push(`console: ${m.text()}`) })
  page.on('response', r => {
    // /_vercel/insights/script.js bestaat alleen op Vercel-edge; lokaal 404't hij.
    // Geen echte fout — enige verwachte 4xx lokaal.
    if (r.status() >= 400 && !/_vercel\/insights/.test(r.url())) bak.push(`${r.status()} ${r.url()}`)
  })
}

// Meet touch-targets: elk zichtbaar a/button/summary/[data-cta].
async function touchTargets(page, minPrimair) {
  return page.evaluate((minPrimair) => {
    const zichtbaar = el => {
      const r = el.getBoundingClientRect()
      return r.width > 0 && r.height > 0 && el.offsetParent !== null
    }
    const els = [...document.querySelectorAll('a,button,summary,[data-cta]')].filter(zichtbaar)
    const faal = []
    for (const el of els) {
      const r = el.getBoundingClientRect()
      // Spec: alles >= 44px; PRIMAIRE CTA's >= 48px. Primair = een conversie-knop
      // (een <button> mét data-cta): hero/checkout/finale. Consent-knoppen,
      // nav-links en tekstlinks vallen onder de 44px-vloer (WCAG 2.5.5 AAA).
      const isPrimaireCta = el.tagName === 'BUTTON' && el.hasAttribute('data-cta')
      const drempel = isPrimaireCta ? minPrimair : 44
      // Inline tekstlinks binnen een alinea zijn een erkende WCAG-uitzondering (2.5.5).
      const inlineInParagraaf = el.tagName === 'A' && el.closest('p') && !el.hasAttribute('data-cta')
      if (r.height < drempel && !inlineInParagraaf) {
        const cta = el.getAttribute('data-cta')
        faal.push(`${el.tagName}${cta ? '[cta=' + cta + ']' : ''} h=${Math.round(r.height)}px (drempel ${drempel}) "${(el.textContent || '').trim().slice(0, 30)}"`)
      }
    }
    return { totaal: els.length, faal }
  }, minPrimair)
}

async function overflow(page, breedte) {
  return page.evaluate(b => ({
    scrollWidth: document.documentElement.scrollWidth,
    overflow: document.documentElement.scrollWidth > b,
  }), breedte)
}

// ── MOBIEL 375×812 ────────────────────────────────────────────────
console.log('══ MOBIEL /lp/mobiel (375×812) ══')
const foutenM = []
const m = await browser.newPage()
luister(m, foutenM)
await m.emulate({
  viewport: { width: 375, height: 812, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
  userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
})
await m.goto(`${BASE}/lp/mobiel`, { waitUntil: 'networkidle2', timeout: 60000 })

// 1. Hero-CTA boven de vouw
const heroBottom = await m.evaluate(() => {
  const el = document.querySelector('[data-cta="lp-mobiel-hero-1"]')
  return el ? Math.round(el.getBoundingClientRect().bottom) : -1
})
console.log(`1. hero-CTA onderkant: ${heroBottom}px (<=812 = boven de vouw: ${heroBottom > 0 && heroBottom <= 812 ? 'JA' : 'NEE'})`)

// 2. Touch-targets
const ttM = await touchTargets(m, 48)
console.log(`2. touch-targets: ${ttM.totaal} gemeten, ${ttM.faal.length} te klein`)
ttM.faal.forEach(f => console.log(`     ✗ ${f}`))

// 3. Sticky bar vs cookiebanner — geen overlap
await m.evaluate(() => window.scrollTo(0, 600))
await slaap(600)
const overlap = await m.evaluate(() => {
  const sticky = document.querySelector('.sticky-cta')
  const dialog = document.querySelector('[role="dialog"]')
  if (!sticky) return 'geen sticky-bar zichtbaar'
  if (!dialog) return 'geen cookiebanner (al weggeklikt of niet aanwezig)'
  const a = sticky.getBoundingClientRect(), b = dialog.getBoundingClientRect()
  const overlapt = !(a.bottom <= b.top || a.top >= b.bottom || a.right <= b.left || a.left >= b.right)
  return overlapt ? 'OVERLAP' : 'geen overlap'
})
console.log(`3. sticky bar vs cookiebanner: ${overlap}`)

// 4. Horizontale overflow
const ovM = await overflow(m, 375)
console.log(`4. horizontale overflow: scrollWidth=${ovM.scrollWidth} (>375 = ${ovM.overflow ? 'OVERFLOW' : 'geen'})`)

// 5. JS-fouten
console.log(`5. JS-fouten mobiel: ${foutenM.length === 0 ? 'geen' : foutenM.join(' | ')}`)
await m.close()

// ── DESKTOP 1280×900 ──────────────────────────────────────────────
console.log('\n══ DESKTOP /lp/desktop (1280×900) ══')
const foutenD = []
const d = await browser.newPage()
luister(d, foutenD)
await d.setViewport({ width: 1280, height: 900 })
await d.goto(`${BASE}/lp/desktop`, { waitUntil: 'networkidle2', timeout: 60000 })

// 2. Touch-targets
const ttD = await touchTargets(d, 48)
console.log(`2. touch-targets: ${ttD.totaal} gemeten, ${ttD.faal.length} te klein`)
ttD.faal.forEach(f => console.log(`     ✗ ${f}`))

// 4. Horizontale overflow
const ovD = await overflow(d, 1280)
console.log(`4. horizontale overflow: scrollWidth=${ovD.scrollWidth} (>1280 = ${ovD.overflow ? 'OVERFLOW' : 'geen'})`)

// Exit-intent: muis verlaat de viewport bovenlangs (clientY<=0)
const exitVoor = await d.evaluate(() => !!document.querySelector('[role="dialog"][aria-modal="true"]'))
await d.evaluate(() => {
  document.dispatchEvent(new MouseEvent('mouseout', { clientY: 0, bubbles: true }))
})
await slaap(400)
const exitNa = await d.evaluate(() => {
  const dlg = document.querySelector('[role="dialog"][aria-modal="true"]')
  return dlg ? (dlg.textContent || '').includes(document.querySelector('[data-cta="lp-desktop-exit-1"]') ? '' : '') || true : false
})
const exitCta = await d.evaluate(() => !!document.querySelector('[data-cta="lp-desktop-exit-1"]'))
console.log(`exit-intent: vóór=${exitVoor ? 'zichtbaar' : 'verborgen'}, ná mouseout(y=0)=${exitCta ? 'popup verschenen (cta aanwezig)' : 'geen popup'}`)

// 5. JS-fouten
console.log(`5. JS-fouten desktop: ${foutenD.length === 0 ? 'geen' : foutenD.join(' | ')}`)
await d.close()

await browser.close()
console.log('\nklaar.')
