import { ImageResponse } from 'next/og'
import { stats } from '@/data/cursussen'

export const alt = 'Clavify'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

// Satori-regels: elke div met meer dan één kind heeft display:flex nodig, en
// tekst moet als één string binnenkomen ({`${a} ${b}`}, niet {a} {b}) — anders
// crasht de render en krijgen social crawlers een afgebroken response.
// Geen emoji en geen prijzen: er zijn geen fonts meegegeven, en de valuta is
// request-afhankelijk terwijl deze route gecached wordt.
export default async function Image({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const isEn = locale === 'en'

  const titel = isEn
    ? 'Build AI tools and sell them to clients'
    : 'Bouw AI-tools en verkoop ze aan klanten'
  const regel = isEn
    ? `${stats.aantalCursussen} hands-on courses | ${stats.aantalLessen} lessons | first lesson free`
    : `${stats.aantalCursussen} praktische cursussen | ${stats.aantalLessen} lessen | eerste les gratis`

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
        <div style={{ display: 'flex', fontSize: 34, fontWeight: 700, color: '#a855f7' }}>Clavify</div>
        <div style={{ display: 'flex', fontSize: 64, fontWeight: 800, lineHeight: 1.1, color: '#ffffff', marginTop: 28 }}>{titel}</div>
        <div style={{ display: 'flex', fontSize: 28, color: '#9ca3af', marginTop: 28 }}>{regel}</div>
        <div style={{ display: 'flex', width: 220, height: 6, background: '#a855f7', borderRadius: 3, marginTop: 44 }} />
      </div>
    ),
    { ...size }
  )
}
