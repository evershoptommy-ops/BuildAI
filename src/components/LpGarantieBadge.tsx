import { getTranslations } from 'next-intl/server'
import { Check, ShieldCheck } from 'lucide-react'

// Geruststelling pal onder de koopknop — daar zit de twijfel, niet onderaan
// de pagina. Beide claims zijn feitelijk: de 14-dagen-garantie staat in de
// voorwaarden en de betaling loopt echt via Stripe.
export default async function LpGarantieBadge() {
  const t = await getTranslations('LP')
  return (
    <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 5 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 12.5, color: '#34d399', lineHeight: 1.45 }}>
        <ShieldCheck size={15} style={{ flexShrink: 0 }} aria-hidden />
        <span>{t('garantie')}</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 12, color: '#6b7280', lineHeight: 1.45 }}>
        <Check size={14} style={{ flexShrink: 0 }} aria-hidden />
        <span>{t('veiligBetalen')}</span>
      </div>
    </div>
  )
}
