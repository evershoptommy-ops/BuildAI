// SERVER component — géén 'use client'. Het aantal komt uit de database en moet
// in de HTML staan; de prijs moet server-side (huidigeValuta) zodat hij niet
// flikkert en klopt met wat /api/checkout afrekent; er is geen interactie nodig.
import { getTranslations } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import { prijs, type Valuta } from '@/lib/valuta'
import { FOUNDING } from '@/lib/foundingMember'

interface Props {
  /** Uit foundingAantal(). null = query mislukt → banner rendert niets. */
  aantal: number | null
  /** Uit huidigeValuta() op de pagina; niet nog eens zelf ophalen. */
  valuta: Valuta
  variant?: 'full' | 'compact'
  /** Locale-vrij pad; <Link> uit @/i18n/navigation zet de prefix. */
  ctaHref?: string
  /** Voor de datumopmaak. */
  locale: string
  /** data-cta op de knop; default 'founding-cta' (homepage). LP's geven een variant-specifieke waarde. */
  dataCta?: string
}

export default async function FoundingMemberBanner({
  aantal, valuta, variant = 'full', ctaHref = '/cursussen', locale, dataCta = 'founding-cta',
}: Props) {
  // STOP-condities — alle drie leveren "geen banner", nooit een verzonnen getal.
  if (!FOUNDING.actief) return null
  if (aantal === null) return null

  const t = await getTranslations('Founding')
  const bezet = Math.min(aantal, FOUNDING.cap)
  const resterend = Math.max(FOUNDING.cap - aantal, 0)
  const vulling = bezet / FOUNDING.cap
  const toonBalk = vulling >= FOUNDING.balkDrempel

  const prijsNu = prijs(FOUNDING.prijsBedrag, valuta)
  const prijsNa = prijs(FOUNDING.naCapBedrag, valuta)

  // Datumvariant alleen bij een geldige, ingevulde datum. Nooit een placeholder.
  const datum = FOUNDING.ingangsdatum ? new Date(FOUNDING.ingangsdatum) : null
  const datumGeldig = !!datum && !Number.isNaN(datum.getTime())
  const stijgingsRegel = datumGeldig
    ? t('stijgingDatum', {
        datum: new Intl.DateTimeFormat(locale === 'en' ? 'en-GB' : 'nl-NL',
          { day: 'numeric', month: 'long', year: 'numeric' }).format(datum!),
        nieuwePrijs: prijsNa,
      })
    : t('stijgingAantal', { volgnummer: FOUNDING.cap + 1, nieuwePrijs: prijsNa })

  if (resterend === 0) {
    return (
      <p style={{ color: '#9ca3af', fontSize: 14 }}>
        {t('vol', { cap: FOUNDING.cap, nieuwePrijs: prijsNa })}
      </p>
    )
  }

  if (variant === 'compact') {
    return (
      <p style={{ color: '#a855f7', fontSize: 13, fontWeight: 600 }}>
        {t('compact', { resterend, cap: FOUNDING.cap, prijs: prijsNu })}
      </p>
    )
  }

  return (
    <section
      aria-labelledby="founding-titel"
      style={{ background: '#16161f', border: '1px solid #1e1e30', borderRadius: 16, padding: 20 }}
      className="max-w-3xl mx-auto"
    >
      <h2 id="founding-titel" style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>
        {t('titel', { cap: FOUNDING.cap })}
      </h2>

      <p style={{ color: '#e5e7eb', fontSize: 15 }}>
        {t('resterend', { resterend, cap: FOUNDING.cap, prijs: prijsNu })}
      </p>

      {toonBalk && (
        <div
          role="progressbar"
          aria-valuenow={bezet}
          aria-valuemin={0}
          aria-valuemax={FOUNDING.cap}
          aria-label={t('voortgangLabel', { bezet, cap: FOUNDING.cap })}
          style={{ height: 8, borderRadius: 999, background: '#1e1e30', overflow: 'hidden', margin: '12px 0' }}
        >
          <div
            style={{
              width: `${Math.round(vulling * 100)}%`,
              height: '100%',
              background: 'linear-gradient(90deg, #7c3aed, #a855f7)',
              transition: 'width .6s ease',
            }}
          />
        </div>
      )}

      <p style={{ color: '#9ca3af', fontSize: 14, marginTop: toonBalk ? 0 : 10 }}>{stijgingsRegel}</p>
      <p style={{ color: '#9ca3af', fontSize: 14 }}>{t('behoudt', { prijs: prijsNu })}</p>
      <p style={{ color: '#6b7280', fontSize: 12, fontStyle: 'italic', marginTop: 8 }}>{t('herkomst')}</p>

      <Link href={ctaHref} data-cta={dataCta}>
        <button
          type="button"
          style={{
            marginTop: 14, minHeight: 48, width: '100%',
            background: 'linear-gradient(135deg, #7c3aed, #a855f7)', color: '#fff',
            border: 'none', borderRadius: 12, fontSize: 15, fontWeight: 600, cursor: 'pointer',
          }}
        >
          {t('cta', { prijs: prijsNu })}
        </button>
      </Link>
    </section>
  )
}
