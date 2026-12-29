// Blogartikel (alleen Nederlands): kruimelpad, kop, kort antwoord, tekst, veelgestelde vragen, één vervolgstap
// en "Lees ook". Schema: BlogPosting, BreadcrumbList en (bij vragen) FAQPage. Inhoud uit src/content/blog/<slug>.md.
import { auth } from '@clerk/nextjs/server'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { setRequestLocale } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import LandingNav from '@/components/LandingNav'
import Footer from '@/components/Footer'
import BlogTeller from '@/components/BlogTeller'
import { blog } from '@/data/blog'
import { artikel, artikelen, datumTekst, gerelateerd, isoDatum, leestijd, naarHtml, overzichtUrl, url } from '@/lib/blog'

type Params = { params: Promise<{ locale: string; slug: string }> }
const BASIS = 'https://clavify.io'

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale, slug } = await params
  const a = locale === 'nl' ? artikel(slug) : null
  if (!a) return {}
  return {
    // seoTitel is een volledige paginatitel (zonder "— Clavify" erachter); anders de titel met het sjabloon.
    title: a.seoTitel ? { absolute: a.seoTitel } : a.titel,
    description: a.omschrijving,
    alternates: { canonical: url(a) },
    openGraph: {
      type: 'article',
      locale: 'nl_NL',
      siteName: 'Clavify',
      title: a.seoTitel ?? a.titel,
      description: a.omschrijving,
      url: url(a),
      publishedTime: isoDatum(a.datum),
      ...(a.bijgewerkt ? { modifiedTime: isoDatum(a.bijgewerkt) } : {}),
    },
  }
}

const kop = { fontFamily: 'var(--font-display)', color: '#f3f4f6' } as const

export default async function BlogArtikel({ params }: Params) {
  const { locale, slug } = await params
  if (locale !== 'nl') notFound()
  setRequestLocale(locale)
  const a = artikel(slug)
  if (!a) notFound()
  const { userId } = await auth()
  const ook = gerelateerd(a, artikelen())
  const pagina = `${BASIS}${url(a)}`
  const bedrijf = { '@type': 'Organization', name: blog.bedrijf, url: BASIS }

  const schema = [
    {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: a.titel,
      description: a.omschrijving,
      url: pagina,
      mainEntityOfPage: pagina,
      datePublished: isoDatum(a.datum),
      dateModified: isoDatum(a.bijgewerkt ?? a.datum),
      inLanguage: 'nl-NL',
      ...(a.categorie ? { articleSection: a.categorie } : {}),
      author: bedrijf,
      publisher: bedrijf,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: BASIS },
        { '@type': 'ListItem', position: 2, name: blog.naam, item: `${BASIS}${overzichtUrl}` },
        { '@type': 'ListItem', position: 3, name: a.titel, item: pagina },
      ],
    },
    ...(a.faq.length
      ? [{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: a.faq.map((f) => ({ '@type': 'Question', name: f.vraag, acceptedAnswer: { '@type': 'Answer', text: f.antwoord } })) }]
      : []),
  ]

  return (
    <main className="min-h-screen" style={{ background: '#0a0a0f', color: '#e5e7eb' }}>
      <LandingNav isSignedIn={!!userId} />

      <article className="max-w-3xl mx-auto px-5 sm:px-8 py-14" aria-labelledby="art-titel">
        <header className="mb-10">
          <nav aria-label="Kruimelpad" className="flex flex-wrap items-center gap-2 mb-4" style={{ fontSize: 13, color: '#6b7280' }}>
            <Link href="/" style={{ color: '#6b7280', textDecoration: 'none' }}>Home</Link>
            <span aria-hidden="true">›</span>
            <Link href={overzichtUrl} style={{ color: '#6b7280', textDecoration: 'none' }}>{blog.naam}</Link>
            {a.categorie && (
              <>
                <span aria-hidden="true">›</span>
                <span aria-current="page">{a.categorie}</span>
              </>
            )}
          </nav>
          <h1 id="art-titel" className="text-3xl sm:text-4xl font-extrabold mb-4" style={{ ...kop, letterSpacing: '-0.5px', lineHeight: 1.15, textWrap: 'balance' }}>{a.titel}</h1>
          {a.intro && <p style={{ color: '#9ca3af', fontSize: 18, lineHeight: 1.6 }}>{a.intro}</p>}
          <p className="mt-4" style={{ color: '#6b7280', fontSize: 13 }}>
            <time dateTime={isoDatum(a.datum)}>{datumTekst(a.datum)}</time>
            {a.bijgewerkt && <> · Bijgewerkt <time dateTime={isoDatum(a.bijgewerkt)}>{datumTekst(a.bijgewerkt)}</time></>}
            {' · '}{leestijd(a)} min lezen
          </p>
        </header>

        {a.kort.length > 0 && (
          <section aria-labelledby="kort-titel" className="mb-10" style={{ background: '#111118', border: '1px solid #1e1e30', borderRadius: 14, padding: '20px 24px' }}>
            <h2 id="kort-titel" style={{ ...kop, fontSize: 13, fontWeight: 700, letterSpacing: '.06em', textTransform: 'uppercase', color: '#a78bfa', marginBottom: 10 }}>Kort antwoord</h2>
            <ul className="list-disc pl-5 grid gap-1.5" style={{ color: '#e5e7eb', fontSize: 15, lineHeight: 1.6 }}>
              {a.kort.map((k) => <li key={k}>{k}</li>)}
            </ul>
          </section>
        )}

        <div className="prose prose-clavify max-w-none" dangerouslySetInnerHTML={{ __html: naarHtml(a.tekst) }} />

        {a.faq.length > 0 && (
          <section aria-labelledby="faq-titel" className="mt-12">
            <h2 id="faq-titel" className="text-2xl font-bold mb-4" style={kop}>Veelgestelde vragen</h2>
            <div className="grid gap-3">
              {a.faq.map((f) => (
                <details key={f.vraag} className="faq-item">
                  <summary className="faq-vraag">
                    <span style={{ fontWeight: 500, fontSize: 15 }}>{f.vraag}</span>
                    <span className="faq-chevron" aria-hidden="true">∨</span>
                  </summary>
                  <p className="faq-antwoord">{f.antwoord}</p>
                </details>
              ))}
            </div>
          </section>
        )}

        <section aria-labelledby="slot-titel" className="mt-12 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4" style={{ borderTop: '1px solid #1e1e30', borderBottom: '1px solid #1e1e30', padding: '28px 0' }}>
          <h2 id="slot-titel" className="text-xl font-bold" style={kop}>{blog.actie.titel}</h2>
          <Link href={blog.actie.href} style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', minHeight: 48, padding: '0 22px', borderRadius: 10, background: '#7c3aed', color: '#fff', fontWeight: 600, textDecoration: 'none', whiteSpace: 'nowrap' }}>
            {blog.actie.knop} →
          </Link>
        </section>

        {ook.length > 0 && (
          <section aria-labelledby="ook-titel" className="mt-12">
            <h2 id="ook-titel" className="text-2xl font-bold mb-2" style={kop}>Lees ook</h2>
            <ul className="list-none p-0 m-0">
              {ook.map((o) => (
                <li key={o.slug} style={{ borderBottom: '1px solid #1e1e30' }} className="py-4">
                  <Link href={url(o)} className="blog-titellink" style={{ color: '#f3f4f6', textDecoration: 'none', fontWeight: 600, fontFamily: 'var(--font-display)' }}>{o.titel}</Link>
                  <p style={{ color: '#9ca3af', fontSize: 14, lineHeight: 1.6, marginTop: 4 }}>{o.omschrijving}</p>
                </li>
              ))}
            </ul>
          </section>
        )}
      </article>

      <style>{`.blog-titellink:hover, .blog-titellink:focus-visible { color: #c4b5fd !important; text-decoration: underline !important; text-underline-offset: 4px; }`}</style>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }} />
      <Footer />
      <BlogTeller />
    </main>
  )
}
