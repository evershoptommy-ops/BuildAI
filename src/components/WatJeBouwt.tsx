import { getTranslations } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import { stats, getTrack } from '@/data/cursussen'
import { cursussenVoorLocale, vertaalTrack } from '@/data/cursussen-en'

// Vervangt de testimonial-slider (audit 1B.3, Optie A): geen verzonnen reviews,
// maar verifieerbaar productbewijs — de echte eindopdrachten uit de cursusdata.
export default async function WatJeBouwt({ locale }: { locale: string }) {
  const t = await getTranslations('WatJeBouwt')
  const td = await getTranslations('CursusDetail')
  const uitgelicht = cursussenVoorLocale(locale).filter(c => c.uitgelicht)

  return (
    <section style={{ borderTop: '1px solid #1e1e30' }} className="px-5 sm:px-8 md:px-12 py-14 md:py-20">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-10 md:mb-14">
          <h2 className="text-2xl md:text-3xl font-bold mb-3">{t('titel')}</h2>
          <p style={{ color: '#6b7280', fontSize: 15 }}>{t('subtekst')}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {uitgelicht.map(c => {
            const track = vertaalTrack(getTrack(c.track), locale)
            return (
              <Link key={c.slug} href={`/cursussen/${c.slug}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                <div className="h-full" style={{ background: '#111118', border: '1px solid #1e1e30', borderLeft: '3px solid #7c3aed', borderRadius: 14, padding: '20px 22px' }}>
                  <div className="flex items-center gap-2 mb-2" style={{ fontSize: 12, color: '#a78bfa', fontWeight: 600 }}>
                    <span>{track.emoji}</span>
                    <span>{c.titel}</span>
                  </div>
                  <p style={{ fontSize: 14, color: '#d1d5db', lineHeight: 1.7, margin: 0 }}>
                    <span style={{ color: '#a855f7', fontWeight: 700 }}>{td('eindopdrachtLabel')}</span>{' '}
                    {c.eindopdracht}
                  </p>
                </div>
              </Link>
            )
          })}
        </div>

        <div className="text-center mt-8">
          <Link href="/cursussen" style={{ color: '#a78bfa', fontSize: 14, fontWeight: 600, textDecoration: 'none' }}>
            {t('cta', { aantal: stats.aantalCursussen })}
          </Link>
        </div>
      </div>
    </section>
  )
}
