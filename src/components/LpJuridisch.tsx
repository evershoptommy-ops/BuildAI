import { getTranslations } from 'next-intl/server'
import { Link } from '@/i18n/navigation'

// Brede juridische regel onderaan elke LP: de landingspagina's hebben geen
// footer, dus dit is de enige plek met links naar voorwaarden/privacy/cookies
// vóór het sluiten van de overeenkomst (art. 6:230v / 6:234 BW).
export default async function LpJuridisch() {
  const t = await getTranslations('LP')
  return (
    <p style={{ fontSize: 12, color: '#6b7280', lineHeight: 1.7, maxWidth: 560, margin: '0 auto' }} className="text-center">
      {t.rich('juridisch', {
        voorwaarden: c => <Link href="/voorwaarden" style={{ color: '#a78bfa' }}>{c}</Link>,
        privacy: c => <Link href="/privacy" style={{ color: '#a78bfa' }}>{c}</Link>,
        cookies: c => <Link href="/cookiebeleid" style={{ color: '#a78bfa' }}>{c}</Link>,
      })}
      <br />
      {t('garantie')} · {t('veiligBetalen')}
    </p>
  )
}
