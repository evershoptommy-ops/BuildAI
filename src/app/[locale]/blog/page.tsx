// Blogoverzicht (alleen Nederlands). De artikelen komen uit src/content/blog/ en worden geplaatst via het JAVAKA portaal.
import { auth } from '@clerk/nextjs/server'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { setRequestLocale } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import LandingNav from '@/components/LandingNav'
import Footer from '@/components/Footer'
import BlogTeller from '@/components/BlogTeller'
import { blog } from '@/data/blog'
import { artikelen, datumTekst, isoDatum, leestijd, overzichtUrl, url } from '@/lib/blog'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  if (locale !== 'nl') return {}
  const leeg = artikelen().length === 0
  return {
    title: blog.seoTitel,
    description: blog.omschrijving,
    alternates: { canonical: overzichtUrl },
    // Zonder artikelen nog niet in Google.
    robots: leeg ? { index: false, follow: true } : undefined,
    openGraph: { type: 'website', locale: 'nl_NL', siteName: 'Clavify', title: `${blog.seoTitel} — Clavify`, description: blog.omschrijving, url: overzichtUrl },
  }
}

export default async function BlogOverzicht({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (locale !== 'nl') notFound()
  setRequestLocale(locale)
  const { userId } = await auth()
  const lijst = artikelen()

  return (
    <main className="min-h-screen" style={{ background: '#0a0a0f', color: '#e5e7eb' }}>
      <LandingNav isSignedIn={!!userId} />

      <div className="max-w-3xl mx-auto px-5 sm:px-8 py-14">
        <header className="mb-10">
          <nav aria-label="Kruimelpad" className="flex items-center gap-2 mb-4" style={{ fontSize: 13, color: '#6b7280' }}>
            <Link href="/" style={{ color: '#6b7280', textDecoration: 'none' }}>Home</Link>
            <span aria-hidden="true">›</span>
            <span aria-current="page">{blog.naam}</span>
          </nav>
          <h1 className="text-3xl sm:text-4xl font-extrabold mb-3" style={{ letterSpacing: '-0.5px', fontFamily: 'var(--font-display)' }}>{blog.titel}</h1>
          <p style={{ color: '#9ca3af', fontSize: 17, lineHeight: 1.6, maxWidth: '38rem' }}>{blog.intro}</p>
        </header>

        {lijst.length === 0 ? (
          <p style={{ color: '#9ca3af', borderTop: '1px solid #1e1e30', paddingTop: 24 }}>De eerste artikelen verschijnen hier binnenkort.</p>
        ) : (
          <ol className="list-none p-0 m-0" style={{ borderTop: '1px solid #1e1e30' }}>
            {lijst.map((a) => (
              <li key={a.slug} style={{ borderBottom: '1px solid #1e1e30' }}>
                <article className="py-6 grid gap-2 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-6">
                  <p style={{ color: '#6b7280', fontSize: 13, lineHeight: 1.6 }}>
                    <time dateTime={isoDatum(a.datum)}>{datumTekst(a.datum)}</time>
                    <span className="sm:block"><span className="sm:hidden"> · </span>{leestijd(a)} min lezen</span>
                  </p>
                  <div>
                    {a.categorie && <p style={{ color: '#a78bfa', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>{a.categorie}</p>}
                    <h2 className="text-xl font-bold mb-2" style={{ fontFamily: 'var(--font-display)', lineHeight: 1.3 }}>
                      <Link href={url(a)} className="blog-titellink" style={{ color: '#f3f4f6', textDecoration: 'none' }}>{a.titel}</Link>
                    </h2>
                    <p style={{ color: '#9ca3af', fontSize: 15, lineHeight: 1.65 }}>{a.omschrijving}</p>
                  </div>
                </article>
              </li>
            ))}
          </ol>
        )}
      </div>

      <style>{`.blog-titellink:hover, .blog-titellink:focus-visible { color: #c4b5fd !important; text-decoration: underline !important; text-underline-offset: 4px; }`}</style>
      <Footer />
      <BlogTeller />
    </main>
  )
}
