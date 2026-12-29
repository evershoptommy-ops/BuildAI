import type { Metadata } from 'next'
import { currentUser } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { getLocale, getTranslations } from 'next-intl/server'
import { getVoortgang } from '@/lib/cursusVoortgang'
import { getCursusToegang } from '@/lib/cursusToegang'
import { getIsAdmin } from '@/lib/isAdmin'
import { vertaalCursus } from '@/data/cursussen-en'
import CertificaatClient from './CertificaatClient'

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale()
  return { title: locale === 'en' ? 'Certificate' : 'Certificaat', robots: { index: false, follow: false } }
}


export default async function CertificaatPage() {
  const user = await currentUser()
  if (!user) redirect('/sign-in')

  const locale = await getLocale()
  const t = await getTranslations('CertificatenPagina')
  const [{ perCursus }, toegang, isAdmin] = await Promise.all([
    getVoortgang(user.id),
    getCursusToegang(user.id),
    getIsAdmin(),
  ])

  // Alleen cursussen met voortgang ÉN eigendom — een certificaat voor een
  // niet-gekochte cursus mag niet bestaan (audit K7). Admin ziet alles.
  const relevant = perCursus
    .filter(c => c.voltooid > 0 && (isAdmin || toegang.has(c.cursus.slug)))
    .sort((a, b) => b.pct - a.pct)
    .map(c => ({
      slug: c.cursus.slug,
      titel: vertaalCursus(c.cursus, locale).titel,
      voltooid: c.voltooid,
      totaal: c.totaal,
      pct: c.pct,
      afgerond: c.afgerond,
    }))

  const defaultName = [user.firstName, user.lastName].filter(Boolean).join(' ') ||
    user.emailAddresses[0]?.emailAddress?.split('@')[0] || 'Student'

  return (
    <div className="min-h-screen p-6 md:p-10" style={{ background: '#0a0a0f', color: '#e5e7eb' }}>
      <div className="max-w-3xl mx-auto">
        <div className="mb-8">
          <div className="text-xs font-semibold uppercase tracking-widest mb-1" style={{ color: '#a855f7' }}>{t('eyebrow')}</div>
          <h1 className="text-2xl font-bold">{t('titel')}</h1>
          <p className="text-sm mt-1" style={{ color: '#6b7280' }}>{t('subtitel')}</p>
        </div>

        <CertificaatClient
          defaultName={defaultName}
          userId={user.id}
          cursussen={relevant}
        />
      </div>
    </div>
  )
}
