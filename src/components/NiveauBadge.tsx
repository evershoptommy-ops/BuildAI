import { useTranslations } from 'next-intl'
import type { Niveau } from '@/data/cursussen'

const kleuren: Record<Niveau, { bg: string; text: string; border: string }> = {
  Beginner:  { bg: 'rgba(16,185,129,.12)',  text: '#34d399', border: 'rgba(16,185,129,.3)' },
  Gevorderd: { bg: 'rgba(124,58,237,.12)',  text: '#a78bfa', border: 'rgba(124,58,237,.3)' },
  Expert:    { bg: 'rgba(245,158,11,.12)',  text: '#fbbf24', border: 'rgba(245,158,11,.3)' },
}

export default function NiveauBadge({ niveau, klein }: { niveau: Niveau; klein?: boolean }) {
  const t = useTranslations('Niveau')
  const kleur = kleuren[niveau]
  return (
    <span style={{
      fontSize: klein ? 10 : 11,
      fontWeight: 600,
      padding: klein ? '1px 7px' : '3px 10px',
      borderRadius: 999,
      background: kleur.bg,
      color: kleur.text,
      border: `1px solid ${kleur.border}`,
      whiteSpace: 'nowrap',
      flexShrink: 0,
    }}>
      {t(niveau)}
    </span>
  )
}
