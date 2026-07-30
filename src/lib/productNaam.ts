import { bundels, getCursus } from '@/data/cursussen'
import { vertaalBundel, vertaalCursus } from '@/data/cursussen-en'

// Zet een product-identifier (cursus-slug, bundel-id, of 'premium') om naar een
// leesbare naam, in de gevraagde taal. Gebruikt door het admin-panel (NL) en de
// terugbetaal-mail (taal van de klant).
export function productNaam(product: string, locale: string = 'nl'): string {
  if (product === 'premium') return 'Premium'

  const bundel = bundels.find(b => b.id === product)
  if (bundel) return locale === 'en' ? vertaalBundel(bundel, 'en').naam : bundel.naam

  const cursus = getCursus(product)
  if (cursus) return locale === 'en' ? vertaalCursus(cursus, 'en').titel : cursus.titel

  return product
}
