import fs from 'fs/promises'
import path from 'path'
import { notFound } from 'next/navigation'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { auth } from '@clerk/nextjs/server'
import { createClient } from '@supabase/supabase-js'
import { Link } from '@/i18n/navigation'
import LesNav from '@/components/LesNav'
import CursusCheckoutButton from '@/components/CursusCheckoutButton'
import AkkoordRegel from '@/components/AkkoordRegel'
import LesVoltooien from '@/components/LesVoltooien'
import { getCursus } from '@/data/cursussen'
import { vertaalCursus } from '@/data/cursussen-en'
import { prijs } from '@/lib/valuta'
import { huidigeValuta } from '@/lib/valutaServer'
import { markdownToHtml } from '@/lib/markdown'
import { getIsAdmin } from '@/lib/isAdmin'
import { parseLesId } from '@/lib/cursusVoortgang'
import Breadcrumbs from '@/components/Breadcrumbs'
import CodeKopieerknoppen from '@/components/CodeKopieerknoppen'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string; nummer: string }> }) {
  const { locale, slug, nummer } = await params
  const basis = getCursus(slug)
  const cursus = basis ? vertaalCursus(basis, locale) : undefined
  const les = cursus?.lessen.find(l => l.nummer === Number(nummer))
  if (!cursus || !les) return {}
  const isEn = locale === 'en'
  return {
    title: `${les.titel} — ${cursus.titel}`,
    description: isEn
      ? `Lesson ${les.nummer} of ${cursus.lessen.length} in the course ${cursus.titel}. ${cursus.omschrijving}`
      : `Les ${les.nummer} van ${cursus.lessen.length} uit de cursus ${cursus.titel}. ${cursus.omschrijving}`,
    // Lesinhoud zit achter een login en is niet indexeerbaar
    robots: { index: false, follow: false },
  }
}

function supabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } }
  )
}

async function heeftToegang(userId: string, slug: string, track: string): Promise<boolean> {
  const producten = [slug, `bundel-${track}`, 'bundel-alles-in-een', 'premium']
  const { data } = await supabase()
    .from('user_purchases')
    .select('product')
    .eq('user_id', userId)
    .in('product', producten)
  return (data?.length ?? 0) > 0
}

async function getVoltooideLessen(userId: string, slug: string): Promise<Set<number>> {
  const { data } = await supabase()
    .from('user_progress')
    .select('lesson_id')
    .eq('user_id', userId)
    .like('lesson_id', `${slug}:%`)
  const nummers = new Set<number>()
  for (const row of data ?? []) {
    const parsed = parseLesId(row.lesson_id)
    if (parsed?.slug === slug) nummers.add(parsed.nummer)
  }
  return nummers
}

// Leest de lesinhoud in de gevraagde taal. Engels staat in content/cursussen-en/
// en valt per les terug op het Nederlands zolang er nog geen vertaling is.
async function leesLesInhoud(slug: string, nummer: number, locale: string): Promise<{ inhoud: string; taal: 'nl' | 'en' } | null> {
  const mappen: Array<{ map: string; taal: 'nl' | 'en' }> =
    locale === 'en'
      ? [{ map: 'cursussen-en', taal: 'en' }, { map: 'cursussen', taal: 'nl' }]
      : [{ map: 'cursussen', taal: 'nl' }]

  for (const { map, taal } of mappen) {
    try {
      const bestand = path.join(process.cwd(), 'content', map, slug, `les-${nummer}.mdx`)
      const inhoud = await fs.readFile(bestand, 'utf-8')
      // De pagina toont de lestitel al als header — strip de eerste H1 uit het MDX
      return { inhoud: inhoud.replace(/^#\s+.*\n/, ''), taal }
    } catch {
      // volgende map proberen
    }
  }
  return null
}

export default async function LesPage({ params }: { params: Promise<{ locale: string; slug: string; nummer: string }> }) {
  const { locale, slug, nummer: nummerStr } = await params
  setRequestLocale(locale)
  const nummer = Number(nummerStr)
  const basis = getCursus(slug)
  if (!basis || !Number.isInteger(nummer)) notFound()

  const cursus = vertaalCursus(basis, locale)
  const les = cursus.lessen.find(l => l.nummer === nummer)
  if (!les) notFound()

  const t = await getTranslations('Les')
  const tb = await getTranslations('Breadcrumbs')
  const valuta = await huidigeValuta()

  // De middleware garandeert een ingelogde gebruiker op deze route
  const { userId } = await auth()
  if (!userId) notFound()

  // Toegang: les 1 is gratis preview; de rest vereist aankoop of admin
  let koper = await heeftToegang(userId, cursus.slug, cursus.track)
  if (!koper) koper = await getIsAdmin()
  const voltooid = await getVoltooideLessen(userId, cursus.slug)
  const toegang = nummer === 1 || koper

  const volgende = cursus.lessen.find(l => l.nummer === nummer + 1)
  const vorige = cursus.lessen.find(l => l.nummer === nummer - 1)
  const volgendeUrl = volgende ? `/cursussen/${cursus.slug}/les/${volgende.nummer}` : `/mijn-cursussen`
  const pct = Math.round((voltooid.size / cursus.lessen.length) * 100)

  const les_ = toegang ? await leesLesInhoud(slug, nummer, locale) : null
  const inhoud = les_?.inhoud ?? null
  const inhoudIsNederlands = les_?.taal === 'nl'

  // Eén lessenlijst, twee plaatsen: de sidebar (≥lg) en een <details> op mobiel.
  const lessenLijst = () => cursus.lessen.map(l => {
    const done = voltooid.has(l.nummer)
    const actief = l.nummer === nummer
    const vergrendeld = l.nummer !== 1 && !koper
    return (
      <Link key={l.nummer} href={`/cursussen/${cursus.slug}/les/${l.nummer}`} style={{ textDecoration: 'none' }}>
        <div className="flex items-center gap-3 px-3 py-[9px] rounded-lg text-sm mb-1"
          style={{
            background: actief ? 'rgba(124,58,237,.12)' : 'transparent',
            color: done ? '#34d399' : actief ? '#fff' : '#6b7280',
          }}>
          <div style={{
            width: 20, height: 20, borderRadius: '50%', flexShrink: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 9, fontWeight: 700,
            background: done ? 'rgba(16,185,129,.15)' : actief ? 'rgba(124,58,237,.3)' : '#1e1e30',
            color: done ? '#34d399' : actief ? '#a78bfa' : '#6b7280',
            border: `1px solid ${done ? 'rgba(16,185,129,.3)' : actief ? 'rgba(124,58,237,.5)' : '#2a2a3a'}`,
          }}>
            {done ? '✓' : vergrendeld ? '🔒' : l.nummer}
          </div>
          <span className="flex-1 text-xs leading-tight">{l.titel}</span>
          <span style={{ fontSize: 10, color: '#4b5563', flexShrink: 0 }}>{l.duur}m</span>
        </div>
      </Link>
    )
  })

  return (
    <main className="min-h-screen" style={{ background: '#0a0a0f', color: '#e5e7eb' }}>
      <LesNav />

      <div className="flex max-w-6xl mx-auto">
        {/* SIDEBAR — lessenlijst */}
        <aside className="hidden lg:flex flex-col" style={{ width: 300, borderRight: '1px solid #1e1e30', flexShrink: 0, minHeight: 'calc(100dvh - 70px)' }}>
          <div className="p-5" style={{ borderBottom: '1px solid #1e1e30' }}>
            <Link href="/mijn-cursussen" style={{ color: '#6b7280', fontSize: 12, textDecoration: 'none' }}>
              {t('terugMijnCursussen')}
            </Link>
            <div className="text-sm font-bold mt-3 mb-3">{cursus.titel}</div>
            <div style={{ height: 5, background: '#1e1e30', borderRadius: 999, overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${pct}%`, background: 'linear-gradient(90deg, #7c3aed, #a855f7)', borderRadius: 999 }} />
            </div>
            <div className="text-xs mt-2" style={{ color: '#6b7280' }}>{t('voltooidVanTotaal', { voltooid: voltooid.size, totaal: cursus.lessen.length })}</div>
          </div>

          <div className="flex-1 overflow-auto p-3">
            {lessenLijst()}
          </div>
        </aside>

        {/* INHOUD */}
        <div className="flex-1 min-w-0 px-5 sm:px-8 py-10">
          {/* Lessenlijst op mobiel/tablet — de sidebar is hidden onder lg */}
          <details className="lg:hidden mb-6" style={{ background: '#111118', border: '1px solid #1e1e30', borderRadius: 12 }}>
            <summary className="px-4 text-sm font-semibold cursor-pointer list-none" style={{ minHeight: 44, display: 'flex', alignItems: 'center' }}>
              {t('voltooidVanTotaal', { voltooid: voltooid.size, totaal: cursus.lessen.length })}
            </summary>
            <div style={{ height: 5, background: '#1e1e30', margin: '0 16px 8px', borderRadius: 999, overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${pct}%`, background: 'linear-gradient(90deg, #7c3aed, #a855f7)', borderRadius: 999 }} />
            </div>
            <div className="p-3 pt-0" style={{ maxHeight: '60dvh', overflowY: 'auto' }}>
              {lessenLijst()}
            </div>
          </details>

          {/* Kruimelpad: JSON-LD altijd, zichtbaar alleen op mobiel (desktop heeft de sidebar) */}
          <div className="mb-6">
            <Breadcrumbs
              alleenMobiel
              items={[
                { naam: tb('home'), href: '/' },
                { naam: tb('cursussen'), href: '/cursussen' },
                { naam: cursus.titel, href: `/cursussen/${cursus.slug}` },
                { naam: tb('les', { nummer, titel: les.titel }) },
              ]}
            />
          </div>

          <div className="max-w-3xl">
            <div style={{ color: '#a855f7', fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.1em', marginBottom: 12 }}>
              {t('lesVan', { nummer, totaal: cursus.lessen.length, duur: les.duur })}
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold mb-8" style={{ letterSpacing: '-0.5px' }}>{les.titel}</h1>

            {/* Alleen melden als deze les daadwerkelijk nog Nederlands is */}
            {toegang && inhoud && locale === 'en' && inhoudIsNederlands && (
              <div style={{ background: 'rgba(168,85,247,.08)', border: '1px solid rgba(168,85,247,.25)', borderRadius: 12, padding: '14px 18px', marginBottom: 28, fontSize: 13, color: '#c4b5fd', lineHeight: 1.6 }}>
                🌐 {t('engelsNogNiet')}
              </div>
            )}

            {toegang ? (
              inhoud ? (
                <>
                  <article
                    className="prose prose-clavify max-w-none"
                    dangerouslySetInnerHTML={{ __html: markdownToHtml(inhoud) }}
                  />
                  <CodeKopieerknoppen
                    kopieer={t('kopieer')}
                    gekopieerd={t('gekopieerd')}
                    ariaLabel={t('kopieerAria')}
                    mislukt={t('kopierenMislukt')}
                  />
                </>
              ) : (
                <div style={{ background: '#111118', border: '1px solid #1e1e30', borderRadius: 16, padding: '32px 28px', textAlign: 'center' }}>
                  <div style={{ fontSize: 32, marginBottom: 12 }}>🚧</div>
                  <p style={{ color: '#9ca3af', fontSize: 15, margin: 0 }}>
                    {t('inProductie')}
                  </p>
                </div>
              )
            ) : (
              /* Paywall */
              <div style={{ background: 'rgba(124,58,237,.06)', border: '1px solid rgba(124,58,237,.3)', borderRadius: 20, padding: '40px 32px', textAlign: 'center' }}>
                <div style={{ fontSize: 36, marginBottom: 16 }}>🔒</div>
                <h2 className="text-xl font-bold mb-3">{t('paywallTitel')}</h2>
                <p style={{ color: '#9ca3af', fontSize: 14, lineHeight: 1.7, maxWidth: 400, margin: '0 auto 28px' }}>
                  {t('paywallTekst', { cursus: cursus.titel, prijs: prijs(cursus.prijs, valuta), lessen: cursus.lessen.length })}
                </p>
                <CursusCheckoutButton product={cursus.slug} label={t('paywallCta', { prijs: prijs(cursus.prijs, valuta) })} />
                <div className="flex justify-center"><AkkoordRegel /></div>
              </div>
            )}

            {/* Navigatie + voltooien */}
            <div className="flex items-center justify-between gap-4 mt-12 pt-8 flex-wrap" style={{ borderTop: '1px solid #1e1e30' }}>
              {vorige ? (
                <Link href={`/cursussen/${cursus.slug}/les/${vorige.nummer}`} style={{ color: '#9ca3af', fontSize: 14, textDecoration: 'none' }}>
                  {t('vorigeLes', { nummer: vorige.nummer })}
                </Link>
              ) : <span />}

              {toegang ? (
                <LesVoltooien
                  slug={cursus.slug}
                  nummer={nummer}
                  isVoltooid={voltooid.has(nummer)}
                  volgendeUrl={volgendeUrl}
                  isLaatste={!volgende}
                />
              ) : volgende ? (
                <span style={{ color: '#4b5563', fontSize: 14 }}>{t('volgendeLes', { nummer: volgende.nummer, titel: volgende.titel })}</span>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
