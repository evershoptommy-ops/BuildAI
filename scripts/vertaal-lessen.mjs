// Vertaalt de MDX-lesinhoud van content/cursussen/ naar content/cursussen-en/
// met Claude via de Anthropic API. Hervatbaar: bestaande vertalingen worden
// overgeslagen, dus je kunt het script gerust opnieuw draaien na een fout.
//
// Gebruik:
//   node scripts/vertaal-lessen.mjs             # alles wat nog ontbreekt
//   node scripts/vertaal-lessen.mjs vibe-coding # alleen die cursus
//
// Vereist: ANTHROPIC_API_KEY in .env.local (staat er al voor de chatbot).

import fs from 'node:fs/promises'
import path from 'node:path'

const MODEL = 'claude-sonnet-5'
const BRON = 'content/cursussen'
const DOEL = 'content/cursussen-en'
const PARALLEL = 3 // aantal gelijktijdige API-calls

// .env.local inlezen (geen dotenv-dependency nodig)
async function laadEnv() {
  if (process.env.ANTHROPIC_API_KEY) return
  const inhoud = await fs.readFile('.env.local', 'utf-8')
  const regel = inhoud.split('\n').find(r => r.startsWith('ANTHROPIC_API_KEY='))
  if (!regel) throw new Error('ANTHROPIC_API_KEY niet gevonden in .env.local')
  process.env.ANTHROPIC_API_KEY = regel.split('=')[1].trim()
}

const SYSTEEM = `You translate Dutch course lessons (MDX) into English for Clavify, a course platform that teaches entrepreneurs and freelancers to build and sell AI tools with Claude and VS Code.

Rules:
- Produce natural, native-sounding English with a professional but accessible tone — like a skilled teacher, not a literal translation.
- Preserve the MDX structure EXACTLY: same headings hierarchy, same lists, same blockquotes, same code fences. Do not add or remove sections.
- Inside code fences: translate Dutch prose/instructions (these are prompts the student types), but keep code, URLs, env var names, file names and API endpoints unchanged. Dutch example values like "jouwsite.nl" become "yoursite.com", "jouw@email.nl" becomes "you@email.com".
- Keep AI terms in English as-is: agent, RAG, MCP, prompt engineering, vibe coding, embedding, chunking.
- Terminology: cursus→course, les→lesson, leerpad→learning path, ZZP'er→freelancer, ondernemer→entrepreneur or business owner, Btw→VAT, KvK→Chamber of Commerce, AVG→GDPR, mkb→small and mid-sized businesses.
- Standard section headings: "## Samenvatting"→"## Recap", "## Opdracht"→"## Assignment", "**Pro tip:**" stays "**Pro tip:**".
- Prices stay in euros; use English number formatting (€1,358 not €1.358).
- Dutch-specific context (iDEAL, Dutch market references) may stay when factually relevant, but generalize "Nederlandse mkb'ers" style phrasing to a neutral international equivalent unless the fact is specifically about the Netherlands.
- Consistent "you", action-oriented phrasing.

Return ONLY the translated MDX, no commentary, no code fence around the whole document.`

async function vertaal(mdx) {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'x-api-key': process.env.ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 8000,
      system: SYSTEEM,
      messages: [{ role: 'user', content: `Translate this lesson to English:\n\n${mdx}` }],
    }),
  })
  if (!res.ok) throw new Error(`API ${res.status}: ${await res.text()}`)
  const data = await res.json()
  return data.content.map(b => b.text ?? '').join('')
}

// Sanity checks: structuur moet overeind blijven vóór we het bestand schrijven
function controleer(bron, vertaling, bestand) {
  const fouten = []
  const kopjes = s => (s.match(/^#{1,3} /gm) ?? []).length
  const fences = s => (s.match(/^```/gm) ?? []).length
  if (kopjes(vertaling) !== kopjes(bron)) fouten.push(`kopjes: ${kopjes(bron)} → ${kopjes(vertaling)}`)
  if (fences(vertaling) !== fences(bron)) fouten.push(`codeblokken: ${fences(bron)} → ${fences(vertaling)}`)
  if (vertaling.length < bron.length * 0.6) fouten.push('vertaling verdacht kort')
  if (/\b(deze les|de cursus leert|je leert)\b/i.test(vertaling)) fouten.push('Nederlands restant gevonden')
  if (fouten.length) throw new Error(`${bestand}: ${fouten.join(' · ')}`)
}

async function main() {
  await laadEnv()
  const filterSlug = process.argv[2]

  const slugs = (await fs.readdir(BRON)).filter(s => !filterSlug || s === filterSlug)
  const taken = []
  for (const slug of slugs) {
    for (const bestand of await fs.readdir(path.join(BRON, slug))) {
      if (!bestand.endsWith('.mdx')) continue
      const doelPad = path.join(DOEL, slug, bestand)
      try {
        await fs.access(doelPad)
        continue // bestaat al — overslaan (hervatbaar)
      } catch { /* nog niet vertaald */ }
      taken.push({ slug, bestand, bronPad: path.join(BRON, slug, bestand), doelPad })
    }
  }

  console.log(`${taken.length} lessen te vertalen (model: ${MODEL})`)
  let klaar = 0
  const fouten = []

  // Simpele worker-pool
  const wachtrij = [...taken]
  async function worker() {
    for (;;) {
      const taak = wachtrij.shift()
      if (!taak) return
      try {
        const bron = await fs.readFile(taak.bronPad, 'utf-8')
        const vertaling = await vertaal(bron)
        controleer(bron, vertaling, `${taak.slug}/${taak.bestand}`)
        await fs.mkdir(path.dirname(taak.doelPad), { recursive: true })
        await fs.writeFile(taak.doelPad, vertaling.trimEnd() + '\n')
        console.log(`✓ ${++klaar}/${taken.length} ${taak.slug}/${taak.bestand}`)
      } catch (e) {
        fouten.push(`${taak.slug}/${taak.bestand}: ${e.message}`)
        console.error(`✗ ${taak.slug}/${taak.bestand}: ${e.message}`)
      }
    }
  }
  await Promise.all(Array.from({ length: PARALLEL }, worker))

  if (fouten.length) {
    console.error(`\n${fouten.length} mislukt — draai het script opnieuw voor alleen die bestanden.`)
    process.exit(1)
  }
  console.log('\nAlles vertaald. Controleer een steekproef en draai daarna: npm run build && npx vercel --prod')
}

main().catch(e => { console.error(e); process.exit(1) })
