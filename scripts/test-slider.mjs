// Test de testimonials-slider met echte muis- en touch-events tegen de
// live site, en meet de transform van de track bij elke stap.
import puppeteer from 'puppeteer-core'

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const URL = 'https://www.clavify.io/'
const slaap = ms => new Promise(r => setTimeout(r, ms))

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true })
const fouten = []

async function voorbereiden(page) {
  page.on('pageerror', e => fouten.push(`pageerror: ${e.message}`))
  page.on('console', m => { if (m.type() === 'error') fouten.push(`console: ${m.text()}`) })
  await page.goto(URL, { waitUntil: 'networkidle2', timeout: 60000 })
  // Cookiebanner wegklikken
  await page.evaluate(() => {
    const knop = [...document.querySelectorAll('button')].find(b => /Accepteren|Accept/.test(b.textContent))
    knop?.click()
  })
  await slaap(300)
  await page.evaluate(() => document.querySelector('.t-viewport').scrollIntoView({ block: 'center' }))
  await slaap(300)
}

async function tx(page) {
  return page.evaluate(() => {
    const m = new DOMMatrixReadOnly(getComputedStyle(document.querySelector('.t-track')).transform)
    return Math.round(m.m41)
  })
}

// ── DESKTOP (1440x900, muis) ─────────────────────────────────────
console.log('══ DESKTOP ══')
const d = await browser.newPage()
await d.setViewport({ width: 1440, height: 900 })
await voorbereiden(d)

const kaartBreedte = await d.evaluate(() => document.querySelector('.t-slide').getBoundingClientRect().width)
console.log(`kaartbreedte: ${Math.round(kaartBreedte)}px`)
let voor = await tx(d)
console.log(`start-transform: ${voor}px`)

// 1. Pijl volgende
await d.click('button[aria-label="Volgende reviews"]')
await slaap(700)
let na = await tx(d)
console.log(`pijl-volgende: ${voor} -> ${na}  (verschil ${na - voor}, verwacht -${Math.round(kaartBreedte)})`)

// 2. Pijl vorige, twee keer (kruist de ring-grens terug)
voor = na
await d.click('button[aria-label="Vorige reviews"]')
await slaap(600)
await d.click('button[aria-label="Vorige reviews"]')
await slaap(700)
na = await tx(d)
console.log(`2x pijl-vorige: ${voor} -> ${na}  (verschil ${na - voor}, verwacht +${Math.round(kaartBreedte * 2)})`)

// 3. Muis-drag naar links, mét meting halverwege (volgt de track live?)
const box = await (await d.$('.t-viewport')).boundingBox()
const cx = box.x + box.width / 2, cy = box.y + box.height / 2
voor = await tx(d)
await d.mouse.move(cx, cy)
await d.mouse.down()
for (let i = 1; i <= 8; i++) { await d.mouse.move(cx - i * 25, cy); await slaap(16) }
const tijdens = await tx(d)
await d.screenshot({ path: 'public/../.next/drag-mid.png' }).catch(() => {})
await d.mouse.up()
await slaap(700)
na = await tx(d)
console.log(`drag -200px: voor=${voor}, TIJDENS=${tijdens} (moet ~${voor - 200} zijn -> volgt ${tijdens !== voor ? 'JA' : 'NEE'}), na snap=${na} (verschil ${na - voor})`)

// 4. Korte snelle flick (60px in ~80ms) — moet ook een stap zijn
voor = na
await d.mouse.move(cx, cy)
await d.mouse.down()
for (let i = 1; i <= 4; i++) { await d.mouse.move(cx - i * 15, cy); await slaap(15) }
await d.mouse.up()
await slaap(700)
na = await tx(d)
console.log(`flick -60px snel: ${voor} -> ${na}  (stap gemaakt: ${na !== voor ? 'JA' : 'NEE'})`)

// 5. Mini-sleep van 20px langzaam — moet NIET stappen (terugveren)
voor = na
await d.mouse.move(cx, cy)
await d.mouse.down()
await d.mouse.move(cx - 20, cy); await slaap(400)
await d.mouse.up()
await slaap(700)
na = await tx(d)
console.log(`mini-sleep 20px traag: ${voor} -> ${na}  (teruggeveerd: ${na === voor ? 'JA' : 'NEE'})`)

// 6. Dot 4 aanklikken
voor = na
await d.click('button[aria-label="Ga naar review 4"]')
await slaap(700)
na = await tx(d)
const dotActief = await d.evaluate(() => [...document.querySelectorAll('button[aria-label^="Ga naar review"]')].findIndex(b => b.getAttribute('aria-current') === 'true'))
console.log(`dot-4 klik: ${voor} -> ${na}, actieve dot is nu index ${dotActief} (verwacht 3)`)

// 7. Tien keer snel op volgende rammen (stress-test ring-grens)
voor = await tx(d)
for (let i = 0; i < 10; i++) { await d.click('button[aria-label="Volgende reviews"]'); await slaap(80) }
await slaap(1200)
na = await tx(d)
const binnenBereik = await d.evaluate(() => {
  const track = document.querySelector('.t-track')
  const m = new DOMMatrixReadOnly(getComputedStyle(track).transform)
  return Math.abs(m.m41) < track.getBoundingClientRect().width
})
console.log(`10x snel volgende: eind-transform ${na}px, track nog binnen bereik: ${binnenBereik ? 'JA' : 'NEE (KAPOT)'}`)

await d.close()

// ── MOBIEL (390x844, touch) ──────────────────────────────────────
console.log('\n══ MOBIEL ══')
const m = await browser.newPage()
await m.emulate({
  viewport: { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
  userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
})
await voorbereiden(m)

const mbox = await (await m.$('.t-viewport')).boundingBox()
const mx = mbox.x + mbox.width / 2, my = mbox.y + mbox.height / 2
const cdp = await m.createCDPSession()

async function veeg(vanX, naarX, y, stappen = 8, tempo = 15) {
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: vanX, y }] })
  for (let i = 1; i <= stappen; i++) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: vanX + ((naarX - vanX) * i) / stappen, y }] })
    await slaap(tempo)
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
}

// 1. Veeg naar links (volgende)
voor = await tx(m)
await veeg(mx + 100, mx - 100, my)
await slaap(700)
na = await tx(m)
console.log(`touch-veeg links (200px): ${voor} -> ${na}  (stap: ${na !== voor ? 'JA' : 'NEE'})`)

// 2. Veeg naar rechts (vorige)
voor = na
await veeg(mx - 100, mx + 100, my)
await slaap(700)
na = await tx(m)
console.log(`touch-veeg rechts (200px): ${voor} -> ${na}  (stap terug: ${na !== voor ? 'JA' : 'NEE'})`)

// 3. Verticaal scrollen óver de slider moet blijven werken (touch-action: pan-y)
const scrollVoor = await m.evaluate(() => window.scrollY)
await veeg(mx, mx, my - 150, 8, 15) // verticale veeg omhoog op de slider zelf
// verticale beweging: x gelijk, y varieert — aparte implementatie:
await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: mx, y: my + 100 }] })
for (let i = 1; i <= 8; i++) {
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: mx, y: my + 100 - i * 30 }] })
  await slaap(15)
}
await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
await slaap(500)
const scrollNa = await m.evaluate(() => window.scrollY)
console.log(`verticaal scrollen over slider: scrollY ${scrollVoor} -> ${scrollNa}  (werkt: ${scrollNa > scrollVoor ? 'JA' : 'NEE'})`)

await m.close()

console.log(`\nJS-fouten tijdens tests: ${fouten.length === 0 ? 'geen' : fouten.join(' | ')}`)
await browser.close()
