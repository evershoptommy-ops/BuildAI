// Lichtgewicht in-memory rate limiter — geen externe dependency.
// Let op: op serverless (Vercel) leeft het geheugen per instance, dus dit
// is best-effort bescherming tegen misbruik/bursts, geen harde globale limiet.
// Voor de kritieke routes (checkout) geldt bovendien dat auth al vereist is.

interface Bucket {
  count: number
  reset: number
}

const buckets = new Map<string, Bucket>()

// Voorkomt onbeperkte geheugengroei: ruim verlopen buckets af en toe op
function opschonen(nu: number) {
  if (buckets.size < 5000) return
  for (const [k, b] of buckets) if (b.reset < nu) buckets.delete(k)
}

/**
 * Geeft true als het verzoek is toegestaan, false als de limiet is bereikt.
 * @param sleutel unieke identifier (bijv. `checkout:${userId}` of `contact:${ip}`)
 * @param max     maximaal aantal verzoeken binnen het venster
 * @param vensterMs venster in milliseconden
 */
export function rateLimit(sleutel: string, max: number, vensterMs: number): boolean {
  const nu = Date.now()
  opschonen(nu)
  const bucket = buckets.get(sleutel)

  if (!bucket || bucket.reset < nu) {
    buckets.set(sleutel, { count: 1, reset: nu + vensterMs })
    return true
  }
  if (bucket.count >= max) return false
  bucket.count++
  return true
}

// Beste-gok van het client-IP achter de Vercel/Proxy-headers
export function clientIp(req: Request): string {
  const fwd = req.headers.get('x-forwarded-for')
  if (fwd) return fwd.split(',')[0].trim()
  return req.headers.get('x-real-ip') ?? 'onbekend'
}
