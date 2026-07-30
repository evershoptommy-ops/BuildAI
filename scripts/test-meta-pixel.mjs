// Testscript voor de Meta Conversions API.
// Gebruik:
//   node scripts/test-meta-pixel.mjs                 → vuurt een test-event, toont events_received
//   node scripts/test-meta-pixel.mjs TEST12345       → zelfde, maar zichtbaar in Events Manager → Test Events
//
// Leest META_PIXEL_ID + META_CAPI_TOKEN uit .env.local. Stuurt een InitiateCheckout
// met een gehashte dummy-e-mail (net als de echte code). Verzint niets aan echte data.

import { readFileSync } from 'node:fs'
import crypto from 'node:crypto'

const VERSION = 'v25.0'

// .env.local minimaal parsen (geen dependency nodig)
const env = Object.fromEntries(
  readFileSync(new URL('../.env.local', import.meta.url), 'utf8')
    .split('\n')
    .map(r => r.match(/^([A-Z0-9_]+)=(.*)$/))
    .filter(Boolean)
    .map(m => [m[1], m[2].trim()])
)

const PIXEL = env.META_PIXEL_ID
const TOKEN = env.META_CAPI_TOKEN
const testCode = process.argv[2] // optioneel

if (!PIXEL || !TOKEN) {
  console.error('❌ META_PIXEL_ID of META_CAPI_TOKEN ontbreekt in .env.local')
  process.exit(1)
}

const hash = v => crypto.createHash('sha256').update(v.trim().toLowerCase()).digest('hex')

const event = {
  event_name: 'InitiateCheckout',
  event_time: Math.floor(Date.now() / 1000),
  action_source: 'website',
  event_id: `test_${Date.now()}`,
  event_source_url: 'https://www.clavify.io/cursussen',
  user_data: { em: [hash('pixeltest@clavify.io')] },
  custom_data: { value: 97, currency: 'EUR', content_ids: ['test-cursus'], content_type: 'product' },
}

const body = { data: [event], access_token: TOKEN }
if (testCode) body.test_event_code = testCode

const res = await fetch(`https://graph.facebook.com/${VERSION}/${PIXEL}/events`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
})
const json = await res.json()

console.log('HTTP', res.status)
console.log(JSON.stringify(json, null, 2))
if (json.events_received >= 1) {
  console.log(`\n✅ Meta heeft het event ontvangen (events_received=${json.events_received}).`)
  if (testCode) console.log(`   → Kijk in Events Manager → Test Events (code ${testCode}) voor het live event.`)
  else console.log('   → Geef een testcode mee om het live in "Test Events" te zien.')
} else {
  console.log('\n⚠️ Geen event ontvangen — zie de foutmelding hierboven.')
}
