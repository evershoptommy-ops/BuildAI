// Blog: artikelen uit src/content/blog/*.md (geplaatst via het JAVAKA portaal), adressen, leestijd en datums.
// Frontmatter zoals het portaal hem schrijft: titel, seoTitel?, omschrijving, intro, kort, categorie, datum,
// bijgewerkt?, faq [{vraag, antwoord}], tonen. Een bestand dat niet klopt, wordt overgeslagen (de site blijft werken).
import fs from 'node:fs'
import path from 'node:path'
import { Marked } from 'marked'
import { parse } from 'yaml'
import { blog } from '@/data/blog'

export interface Artikel {
  slug: string
  titel: string
  seoTitel?: string
  omschrijving: string
  intro: string
  kort: string[]
  categorie: string
  datum: Date
  bijgewerkt?: Date
  faq: { vraag: string; antwoord: string }[]
  tekst: string
}

const MAP = path.join(process.cwd(), 'src/content/blog')
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/

const tekst = (v: unknown) => (typeof v === 'string' ? v.trim() : '')

function datumVan(v: unknown): Date | undefined {
  if (v instanceof Date && !isNaN(v.getTime())) return v
  const s = tekst(v)
  if (!/^\d{4}-\d{2}-\d{2}/.test(s)) return undefined
  const d = new Date(`${s.slice(0, 10)}T12:00:00Z`)
  return isNaN(d.getTime()) ? undefined : d
}

function leesBestand(naam: string): Artikel | null {
  const slug = naam.replace(/\.md$/, '')
  if (!SLUG.test(slug)) return null
  const bron = fs.readFileSync(path.join(MAP, naam), 'utf8')
  const m = bron.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/)
  if (!m) return null
  let fm: Record<string, unknown>
  try {
    const d = parse(m[1])
    if (!d || typeof d !== 'object') return null
    fm = d as Record<string, unknown>
  } catch {
    return null
  }
  if (fm.tonen === false) return null
  const titel = tekst(fm.titel)
  const datum = datumVan(fm.datum)
  if (!titel || !datum) return null
  const kort = Array.isArray(fm.kort) ? fm.kort.map(tekst).filter(Boolean) : []
  const faq = Array.isArray(fm.faq)
    ? fm.faq
        .map((f) => (f && typeof f === 'object' ? { vraag: tekst((f as Record<string, unknown>).vraag), antwoord: tekst((f as Record<string, unknown>).antwoord) } : null))
        .filter((f): f is { vraag: string; antwoord: string } => Boolean(f?.vraag && f.antwoord))
    : []
  return {
    slug,
    titel,
    seoTitel: tekst(fm.seoTitel) || undefined,
    omschrijving: tekst(fm.omschrijving),
    intro: tekst(fm.intro),
    kort,
    categorie: tekst(fm.categorie),
    datum,
    bijgewerkt: datumVan(fm.bijgewerkt),
    faq,
    tekst: m[2].trim(),
  }
}

/** Zichtbare artikelen, nieuwste eerst. */
export function artikelen(): Artikel[] {
  let namen: string[] = []
  try {
    namen = fs.readdirSync(MAP).filter((n) => n.endsWith('.md'))
  } catch {
    return []
  }
  return namen
    .map(leesBestand)
    .filter((a): a is Artikel => a !== null)
    .sort((a, b) => b.datum.getTime() - a.datum.getTime() || a.titel.localeCompare(b.titel, 'nl'))
}

export function artikel(slug: string): Artikel | null {
  return SLUG.test(slug) ? (artikelen().find((a) => a.slug === slug) ?? null) : null
}

/** Adressen zoals Next.js ze schrijft (zonder slash aan het eind); /blog/x/ stuurt Next door naar /blog/x. */
export const overzichtUrl = blog.pad.replace(/\/$/, '')
export const url = (a: Pick<Artikel, 'slug'>) => `${overzichtUrl}/${a.slug}`

/** Leestijd in minuten (ca. 220 woorden per minuut). */
export const leestijd = (a: Artikel) => Math.max(1, Math.round(a.tekst.split(/\s+/).filter(Boolean).length / 220))

export const datumTekst = (d: Date) => d.toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Amsterdam' })
export const isoDatum = (d: Date) => d.toISOString().slice(0, 10)

/** Andere artikelen: eerst uit dezelfde categorie, dan de nieuwste. */
export function gerelateerd(a: Artikel, alle: Artikel[], n = 3) {
  const rest = alle.filter((x) => x.slug !== a.slug)
  const zelfde = a.categorie ? rest.filter((x) => x.categorie === a.categorie) : []
  return [...zelfde, ...rest.filter((x) => !zelfde.includes(x))].slice(0, n)
}

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

// Markdown → HTML. Ruwe HTML in de tekst wordt als tekst getoond (net als in de editor van het portaal),
// alleen http(s)-, mailto- en interne links, en externe links openen in een nieuw tabblad.
const md = new Marked({
  gfm: true,
  renderer: {
    html({ text }) {
      return escape(text)
    },
    link({ href, title, tokens }) {
      const inhoud = this.parser.parseInline(tokens)
      const h = href.trim()
      const intern = h.startsWith('/') && !h.startsWith('//')
      if (!intern && !/^(https?:|mailto:)/i.test(h)) return inhoud
      const t = title ? ` title="${escape(title)}"` : ''
      const extern = intern ? '' : ' target="_blank" rel="noopener noreferrer"'
      return `<a href="${escape(h)}"${t}${extern}>${inhoud}</a>`
    },
    image({ text }) {
      return escape(text)
    },
  },
})

export function naarHtml(tekst: string): string {
  return md.parse(tekst, { async: false }) as string
}
