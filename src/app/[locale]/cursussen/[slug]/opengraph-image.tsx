import { ImageResponse } from 'next/og'
import { getCursus } from '@/data/cursussen'
import { vertaalCursus } from '@/data/cursussen-en'

export const alt = 'Clavify'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

// Zie de toelichting in ../../opengraph-image.tsx voor de Satori-regels.
// Geen prijs op de kaart: die is valuta-afhankelijk en deze route wordt gecached.
export default async function Image({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}) {
  const { locale, slug } = await params
  const isEn = locale === 'en'
  const basis = getCursus(slug)
  const cursus = basis ? vertaalCursus(basis, locale) : null

  const titel = cursus?.titel ?? 'Clavify'
  const omschrijving = (cursus?.omschrijving ?? '').slice(0, 110)
  const regel = cursus
    ? `${cursus.lessen.length} ${isEn ? 'lessons' : 'lessen'} | ${isEn ? 'first lesson free' : 'eerste les gratis'}`
    : (isEn ? 'AI courses for entrepreneurs' : 'AI-cursussen voor ondernemers')

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '0 80px',
          background: '#0a0a0f',
        }}
      >
        <div style={{ display: 'flex', fontSize: 30, fontWeight: 700, color: '#a855f7' }}>Clavify</div>
        <div style={{ display: 'flex', fontSize: 58, fontWeight: 800, lineHeight: 1.15, color: '#ffffff', marginTop: 24 }}>{titel}</div>
        <div style={{ display: 'flex', fontSize: 26, color: '#9ca3af', marginTop: 22 }}>{omschrijving}</div>
        <div style={{ display: 'flex', fontSize: 24, color: '#6b7280', marginTop: 30 }}>{regel}</div>
      </div>
    ),
    { ...size }
  )
}
