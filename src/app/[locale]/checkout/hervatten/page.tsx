import type { Metadata } from 'next'
import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { setRequestLocale } from 'next-intl/server'
import { getCursus, bundels } from '@/data/cursussen'
import CheckoutHervatten from '@/components/CheckoutHervatten'

export const metadata: Metadata = { robots: { index: false, follow: false } }

// Hervat een checkout die door de registratie werd onderbroken: de koopknop
// stuurt een uitgelogde bezoeker naar /sign-up met deze pagina als redirect_url,
// zodat het gekozen product (cursus-slug of bundel-id) de registratie overleeft.
export default async function HervattenPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>
  searchParams: Promise<{ product?: string }>
}) {
  const { locale } = await params
  setRequestLocale(locale)
  const prefix = locale === 'en' ? '/en' : ''
  const { product } = await searchParams

  // Server-side whitelist: nooit een willekeurige string doorgeven aan de client.
  const geldig = !!product && (
    product === 'premium' ||
    !!getCursus(product) ||
    bundels.some(b => b.id === product)
  )
  if (!geldig) redirect(`${prefix}/cursussen`)

  const { userId } = await auth()
  if (!userId) {
    const terug = `${prefix}/checkout/hervatten?product=${encodeURIComponent(product!)}`
    redirect(`${prefix}/sign-up?redirect_url=${encodeURIComponent(terug)}`)
  }

  return <CheckoutHervatten product={product!} locale={locale} />
}
