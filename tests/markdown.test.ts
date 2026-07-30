import { describe, it, expect } from 'vitest'
import { markdownToHtml } from '../src/lib/markdown'

describe('markdownToHtml — codeblokken', () => {
  it('bewaart de taal-identifier als class', () => {
    const html = markdownToHtml('```json\n{"a": 1}\n```')
    expect(html).toContain('<code class="language-json">')
  })

  it('laat de class weg bij een fence zonder taal', () => {
    const html = markdownToHtml('```\nplat\n```')
    expect(html).toContain('<pre><code>')
    expect(html).not.toContain('class="language-')
  })

  it('weigert een taal die geen veilige class-naam is', () => {
    const html = markdownToHtml('```js"onload=alert(1)\ncode\n```')
    expect(html).not.toContain('onload')
    expect(html).toContain('<pre><code>')
  })

  it('escapet HTML binnen een codeblok', () => {
    const html = markdownToHtml('```html\n<script>x</script>\n```')
    expect(html).toContain('&lt;script&gt;')
    expect(html).not.toContain('<script>')
  })

  it('sluit een niet-afgesloten fence alsnog netjes af', () => {
    const html = markdownToHtml('```python\nprint(1)')
    expect(html).toContain('<code class="language-python">')
  })
})

describe('markdownToHtml — tabellen', () => {
  const tabel = [
    '| Situatie | Kies |',
    '|----------|------|',
    '| Snel iets **testen** | Lovable |',
    '| Volledige controle | VS Code |',
  ].join('\n')

  it('rendert een echte table in een scrollbare wrapper', () => {
    const html = markdownToHtml(tabel)
    expect(html).toContain('<div class="tabel-scroll">')
    expect(html).toContain('<table>')
    expect(html).toContain('<thead>')
    expect(html).toContain('<th>Situatie</th>')
    expect(html).toContain('<td>Lovable</td>')
  })

  it('laat geen pipes in een paragraaf achter', () => {
    const html = markdownToHtml(tabel)
    expect(html).not.toMatch(/<p>[^<]*\|/)
  })

  it('past inline-opmaak toe binnen cellen', () => {
    const html = markdownToHtml(tabel)
    expect(html).toContain('<strong>testen</strong>')
  })

  it('sluit de tabel af bij de volgende alinea', () => {
    const html = markdownToHtml(`${tabel}\n\nTekst erna.`)
    expect(html).toContain('</table></div>')
    expect(html).toContain('<p>Tekst erna.</p>')
  })

  it('werkt zonder scheidingsrij (alles in de body)', () => {
    const html = markdownToHtml('| a | b |\n| c | d |')
    expect(html).toContain('<table>')
    expect(html).not.toContain('<thead>')
    expect(html).toContain('<td>a</td>')
  })

  it('vult ontbrekende cellen aan in plaats van te crashen', () => {
    const html = markdownToHtml('| a | b | c |\n|---|---|---|\n| 1 |')
    expect(html).toContain('<td>1</td>')
    expect(html).toContain('<td></td>')
  })

  it('escapet HTML in cellen', () => {
    const html = markdownToHtml('| <img src=x> |\n|---|\n| ok |')
    expect(html).toContain('&lt;img')
    expect(html).not.toContain('<img')
  })

  it('behandelt een tabelregel binnen een codeblok als code', () => {
    const html = markdownToHtml('```\n| geen | tabel |\n```')
    expect(html).not.toContain('<table>')
    expect(html).toContain('<pre><code>')
  })
})

describe('markdownToHtml — bestaand gedrag blijft intact', () => {
  it('rendert koppen, lijsten en blockquotes', () => {
    const html = markdownToHtml('## Kop\n\n- een\n- twee\n\n> tip')
    expect(html).toContain('<h2>Kop</h2>')
    expect(html).toContain('<ul>')
    expect(html).toContain('<li>een</li>')
    expect(html).toContain('<blockquote><p>tip</p></blockquote>')
  })

  it('rendert links en inline code', () => {
    const html = markdownToHtml('Zie [docs](https://example.com) en `npm i`.')
    expect(html).toContain('<a href="https://example.com" target="_blank" rel="noopener noreferrer">docs</a>')
    expect(html).toContain('<code>npm i</code>')
  })
})
