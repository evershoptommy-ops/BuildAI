import { useLocale, useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'

interface Kruimel {
  naam: string
  href?: string // laatste item heeft geen href
}

// Kruimelpad met JSON-LD BreadcrumbList voor Google.
// alleenMobiel: JSON-LD altijd renderen, het zichtbare pad alleen onder lg
// (voor pagina's met een eigen sidebar-navigatie op desktop).
export default function Breadcrumbs({ items, alleenMobiel }: { items: Kruimel[]; alleenMobiel?: boolean }) {
  const t = useTranslations('Breadcrumbs')
  const locale = useLocale()
  const prefix = locale === 'en' ? '/en' : ''

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.naam,
      ...(item.href ? { item: `https://clavify.io${prefix}${item.href === '/' ? '' : item.href}` } : {}),
    })),
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav aria-label={t('ariaLabel')} className={alleenMobiel ? 'lg:hidden' : undefined}>
        <ol className="flex items-center gap-2 flex-wrap" style={{ fontSize: 13, color: '#6b7280', listStyle: 'none', margin: 0, padding: 0 }}>
          {items.map((item, i) => (
            <li key={i} className="flex items-center gap-2">
              {i > 0 && <span aria-hidden="true">›</span>}
              {item.href ? (
                <Link href={item.href} style={{ color: i === 0 ? '#6b7280' : '#a78bfa', textDecoration: 'none' }}>
                  {item.naam}
                </Link>
              ) : (
                <span aria-current="page">{item.naam}</span>
              )}
            </li>
          ))}
        </ol>
      </nav>
    </>
  )
}
