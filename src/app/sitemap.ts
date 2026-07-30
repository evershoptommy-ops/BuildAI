import type { MetadataRoute } from 'next'
import { cursussen } from '@/data/cursussen'

// Elke pagina staat er in beide talen in (nl zonder prefix, en met /en),
// mét hreflang-alternates zodat Google de taalversies aan elkaar koppelt.
export default function sitemap(): MetadataRoute.Sitemap {
  const basis = 'https://clavify.io'
  const nu = new Date()

  function beideTalen(
    pad: string,
    changeFrequency: 'weekly' | 'monthly' | 'yearly',
    priority: number
  ): MetadataRoute.Sitemap {
    const nl = pad === '/' ? basis : `${basis}${pad}`
    const en = pad === '/' ? `${basis}/en` : `${basis}/en${pad}`
    const alternates = { languages: { nl, en, 'x-default': nl } }
    return [
      { url: nl, lastModified: nu, changeFrequency, priority, alternates },
      { url: en, lastModified: nu, changeFrequency, priority, alternates },
    ]
  }

  return [
    ...beideTalen('/', 'weekly', 1),
    ...beideTalen('/cursussen', 'weekly', 0.9),
    ...beideTalen('/privacy', 'yearly', 0.2),
    ...beideTalen('/voorwaarden', 'yearly', 0.2),
    ...beideTalen('/cookiebeleid', 'yearly', 0.2),
    ...cursussen.flatMap(c => beideTalen(`/cursussen/${c.slug}`, 'monthly', 0.8)),
    // Lespagina's staan achter een login en horen niet in de sitemap
  ]
}
