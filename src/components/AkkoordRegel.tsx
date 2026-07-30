import { getTranslations } from 'next-intl/server'
import { Link } from '@/i18n/navigation'

// Zichtbare voorwaardenregel bij elke koopknop: de voorwaarden moeten vóór het
// sluiten van de overeenkomst beschikbaar zijn (art. 6:230v / 6:234 BW). De
// uitdrukkelijke instemming zelf wordt in de Stripe-checkout verzameld.
export default async function AkkoordRegel() {
  const t = await getTranslations('Checkout')
  return (
    <p style={{ fontSize: 12, color: '#6b7280', lineHeight: 1.6, marginTop: 10, maxWidth: 520 }}>
      {t.rich('akkoordRegel', {
        link: chunks => <Link href="/voorwaarden" style={{ color: '#a78bfa' }}>{chunks}</Link>,
      })}
    </p>
  )
}
