import { defineRouting } from 'next-intl/routing'

export const routing = defineRouting({
  locales: ['nl', 'en'],
  defaultLocale: 'nl',
  // nl zonder prefix (clavify.io/...), en met prefix (clavify.io/en/...)
  localePrefix: 'as-needed',
  // Detectie regelen we zelf in de middleware (geo + NEXT_LOCALE cookie),
  // niet via accept-language — anders redirect next-intl op eigen houtje
  localeDetection: false,
})

export type Locale = (typeof routing.locales)[number]
