import { describe, it, expect } from 'vitest'
import { rateLimit } from '@/lib/rateLimit'

describe('rateLimit', () => {
  it('staat verzoeken toe tot de limiet en blokkeert daarna', () => {
    const key = `test-${Math.random()}`
    // Eerste 3 mogen, 4e wordt geweigerd
    expect(rateLimit(key, 3, 1000)).toBe(true)
    expect(rateLimit(key, 3, 1000)).toBe(true)
    expect(rateLimit(key, 3, 1000)).toBe(true)
    expect(rateLimit(key, 3, 1000)).toBe(false)
  })

  it('houdt aparte tellers per sleutel', () => {
    const a = `a-${Math.random()}`
    const b = `b-${Math.random()}`
    expect(rateLimit(a, 1, 1000)).toBe(true)
    expect(rateLimit(a, 1, 1000)).toBe(false)
    // b staat los van a
    expect(rateLimit(b, 1, 1000)).toBe(true)
  })

  it('reset na afloop van het venster', async () => {
    const key = `reset-${Math.random()}`
    expect(rateLimit(key, 1, 30)).toBe(true)
    expect(rateLimit(key, 1, 30)).toBe(false)
    await new Promise(r => setTimeout(r, 40))
    expect(rateLimit(key, 1, 30)).toBe(true)
  })
})
