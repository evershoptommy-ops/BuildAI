import { describe, it, expect } from 'vitest'
import { parseLesId } from '@/lib/cursusVoortgang'

// parseLesId splitst het les-id "slug:nummer" — de sleutel achter de
// idempotentie van voortgang en de toegangscontrole per cursus.
describe('parseLesId', () => {
  it('parseert een geldig les-id', () => {
    expect(parseLesId('vibe-coding:3')).toEqual({ slug: 'vibe-coding', nummer: 3 })
  })

  it('werkt met slugs die zelf koppeltekens bevatten', () => {
    expect(parseLesId('ai-content-strategie:10')).toEqual({ slug: 'ai-content-strategie', nummer: 10 })
  })

  it('gebruikt de laatste dubbele punt als scheiding', () => {
    // Verdedigt tegen onverwachte extra dubbele punten
    expect(parseLesId('a:b:5')).toEqual({ slug: 'a:b', nummer: 5 })
  })

  it('geeft null bij een ontbrekend nummer', () => {
    expect(parseLesId('vibe-coding')).toBeNull()
  })

  it('geeft null bij een niet-numeriek nummer', () => {
    expect(parseLesId('vibe-coding:x')).toBeNull()
  })
})
