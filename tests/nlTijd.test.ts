import { describe, it, expect } from 'vitest'
import { nlDatum, nlWeekdagIndex, nlUur } from '@/lib/nlTijd'

// De tijd-helpers bepalen de streak-logica. Ze moeten in Nederlandse tijd
// rekenen, niet in UTC — anders telt een les rond middernacht verkeerd.
describe('nlTijd', () => {
  it('nlDatum geeft een geldig YYYY-MM-DD formaat', () => {
    expect(nlDatum()).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })

  it('nlDatum(1) is precies één dag vóór nlDatum(0)', () => {
    const vandaag = new Date(nlDatum())
    const gisteren = new Date(nlDatum(1))
    const verschilDagen = Math.round((vandaag.getTime() - gisteren.getTime()) / 86_400_000)
    expect(verschilDagen).toBe(1)
  })

  it('nlWeekdagIndex ligt tussen 0 (maandag) en 6 (zondag)', () => {
    const i = nlWeekdagIndex()
    expect(i).toBeGreaterThanOrEqual(0)
    expect(i).toBeLessThanOrEqual(6)
  })

  it('nlUur ligt tussen 0 en 23', () => {
    const u = nlUur()
    expect(u).toBeGreaterThanOrEqual(0)
    expect(u).toBeLessThanOrEqual(23)
  })
})
