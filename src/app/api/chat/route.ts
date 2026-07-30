import { anthropic } from '@ai-sdk/anthropic'
import { streamText, type ModelMessage } from 'ai'
import { auth } from '@clerk/nextjs/server'
import { cursusUren } from '@/data/cursussen'
import { cursussenVoorLocale, tracksVoorLocale } from '@/data/cursussen-en'
import { valutaSymbool, valutaUitCookieString, type Valuta } from '@/lib/valuta'
import { rateLimit } from '@/lib/rateLimit'

// Catalogus-overzicht als kennis voor de assistent: alle cursussen,
// leerdoelen en lestitels (geen volledige lesteksten — te groot)
function buildCatalogus(locale: string, symbool: string): string {
  const lines: string[] = []
  const cursussen = cursussenVoorLocale(locale)
  for (const track of tracksVoorLocale(locale)) {
    lines.push(`\n## Track: ${track.naam} — ${track.tagline}`)
    for (const c of cursussen.filter(x => x.track === track.id)) {
      lines.push(`\n### Cursus: ${c.titel} (${c.niveau}, ${c.lessen.length} lessen, ~${cursusUren(c)} uur, ${symbool}${c.prijs})`)
      lines.push(c.omschrijving)
      lines.push('Wat je leert: ' + c.watJeLeert.join('; '))
      lines.push('Lessen: ' + c.lessen.map(l => `${l.nummer}. ${l.titel}`).join(' | '))
      lines.push(`Eindopdracht: ${c.eindopdracht}`)
    }
  }
  return lines.join('\n')
}

// De catalogusdump is groot; bouw hem per taal+valuta één keer.
const catalogusCache = new Map<string, string>()
function catalogus(locale: string, valuta: Valuta): string {
  const sleutel = `${locale}:${valuta}`
  let dump = catalogusCache.get(sleutel)
  if (!dump) {
    dump = buildCatalogus(locale, valutaSymbool(valuta))
    catalogusCache.set(sleutel, dump)
  }
  return dump
}

const SYSTEM_PROMPT_BASIS = `Je bent de Clavify AI-assistent — vriendelijk, kort en praktisch. Je helpt studenten van clavify.io die leren AI-tools bouwen met Claude en VS Code.

## Hoe je schrijft
- Maximaal 3-4 zinnen per antwoord. Geen lappen tekst.
- Gebruik eenvoudig Nederlands, geen jargon tenzij nodig.
- Wees warm en aanmoedigend, niet formeel.
- Geen opsommingen tenzij er echt meerdere stappen zijn (max 3).
- Kom direct to the point — geen inleidingen zoals "Goede vraag!" of "Dat begrijp ik!".

## Keuze-opties sturen
Als je meer context nodig hebt, of als er meerdere richtingen mogelijk zijn, kun je de student een keuze geven. Doe dit door je bericht te eindigen met:

[OPTIES: optie één | optie twee | optie drie]

Maximaal 4 opties. Kort en concreet. Gebruik dit spaarzaam — alleen als het echt helpt.

Voorbeeld:
"Op welk systeem werk je?"
[OPTIES: Windows | Mac]

## Bij problemen
Stel eerst één gerichte vraag als je de oorzaak niet weet. Geef dan een korte oplossing. Verwijs naar de cursus of les als dat helpt (bijv. "zie les 3 van de SEO Agent-cursus").

## De cursuscatalogus
`

export async function POST(req: Request) {
  const { userId } = await auth()
  if (!userId) return new Response('Unauthorized', { status: 401 })

  // Elk gratis account kan de chatbot gebruiken — zonder limiet is dat een
  // open Anthropic-kostenpost (audit K8). In-memory per instance: een
  // kostenrem, geen harde quota.
  if (!rateLimit(`chat:${userId}`, 20, 60_000)) {
    return new Response('Te veel verzoeken — probeer het over een minuut opnieuw', { status: 429 })
  }

  let messages: unknown, context: unknown, locale: unknown
  try {
    ;({ messages, context, locale } = await req.json())
  } catch {
    return new Response('Ongeldige aanvraag', { status: 400 })
  }

  // Begrens de invoer: voorkomt misbruik van de API-kosten via enorme payloads
  if (!Array.isArray(messages) || messages.length === 0 || messages.length > 40) {
    return new Response('Ongeldige berichten', { status: 400 })
  }
  const totaleLengte = messages.reduce((sum: number, m) => {
    const inhoud = typeof m?.content === 'string' ? m.content : JSON.stringify(m?.content ?? '')
    return sum + inhoud.length
  }, 0)
  if (totaleLengte > 24_000) {
    return new Response('Gesprek te lang — start een nieuw gesprek', { status: 400 })
  }
  const veiligeContext = typeof context === 'string' ? context.slice(0, 2_000) : ''

  // Antwoord in de taal waarin de student de site gebruikt, en noem de prijzen
  // in de valuta die /api/checkout ook echt afrekent (dezelfde cookie).
  const taal = locale === 'en' ? 'en' : 'nl'
  const valuta = valutaUitCookieString(req.headers.get('cookie'))
  const taalInstructie = taal === 'en'
    ? '\n\n## Language\nThe student uses the English version of the site. Always answer in English.'
    : '\n\n## Taal\nAntwoord altijd in het Nederlands.'

  const result = streamText({
    model: anthropic('claude-haiku-4-5-20251001'),
    system: SYSTEM_PROMPT_BASIS + '\n' + catalogus(taal, valuta) + taalInstructie + veiligeContext,
    messages: messages as ModelMessage[],
    maxOutputTokens: 1024,
  })

  return result.toTextStreamResponse()
}
