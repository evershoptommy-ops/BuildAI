import { getTranslations } from 'next-intl/server'
import { prosePrijs } from '@/lib/valuta'
import { huidigeValuta } from '@/lib/valutaServer'

const items = [1, 2, 3, 4, 5, 6, 7, 8] as const

// Server component met <details>: nul client-JS in plaats van verplaatste JS.
// De open/dicht-animatie zat in React-state en staat nu in globals.css.
// Ook belangrijk: prosePrijs draait hier server-side, dus de bedragen staan
// meteen in de juiste valuta in de HTML (useValuta() gaf één render lang EUR).
export default async function FAQ() {
  const t = await getTranslations('FAQ')
  const valuta = await huidigeValuta()

  return (
    <section id="faq" style={{ borderTop: '1px solid #1e1e30', background: '#111118' }} className="px-5 sm:px-8 md:px-12 py-14 md:py-20">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-10 md:mb-14">
          <div style={{ color: '#a855f7', fontSize: 13, fontWeight: 600, marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.1em' }}>{t('eyebrow')}</div>
          <h2 className="text-2xl md:text-3xl font-bold">{t('titel')}</h2>
        </div>

        <div className="flex flex-col gap-3">
          {items.map(i => (
            <details key={i} className="faq-item">
              <summary className="faq-vraag">
                <span style={{ fontSize: 15, fontWeight: 500 }}>{prosePrijs(t(`v${i}`), valuta)}</span>
                <span aria-hidden="true" className="faq-chevron">∨</span>
              </summary>
              <p className="faq-antwoord">{prosePrijs(t(`a${i}`), valuta)}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
