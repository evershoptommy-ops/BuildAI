// Minimale markdown → HTML renderer voor de MDX-lesbestanden.
// Ondersteunt: koppen, code fences (met taal-class), inline code, bold, links,
// lijsten (ul/ol), blockquotes, tabellen en paragrafen. Geen dependencies.

function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

function inline(s: string): string {
  return escapeHtml(s)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>')
}

// Whitelist i.p.v. escapen: de waarde belandt in een class-attribuut en
// escapeHtml dekt geen aanhalingstekens.
function veiligeTaal(taal: string): string {
  return /^[a-z0-9+#-]{1,20}$/i.test(taal) ? taal.toLowerCase() : ''
}

function codeBlok(taal: string, regels: string[]): string {
  const t = veiligeTaal(taal)
  const cls = t ? ` class="language-${t}"` : ''
  return `<pre><code${cls}>${escapeHtml(regels.join('\n'))}</code></pre>`
}

function tabelCellen(rij: string): string[] {
  return rij.replace(/^\||\|$/g, '').split('|').map(c => c.trim())
}

function isScheidingsRij(rij: string): boolean {
  return /^\|[\s:|-]+\|$/.test(rij.trim())
}

// Markdown-tabel → <table> in een horizontaal scrollbare wrapper (leesbaar op 375px).
// Beperking: een geëscapete pipe binnen een cel wordt niet ondersteund; dat
// komt in content/ niet voor.
function renderTabel(regels: string[]): string {
  const heeftKop = regels.length >= 2 && isScheidingsRij(regels[1])
  const kopRij = heeftKop ? regels[0] : null
  const bodyRijen = (heeftKop ? regels.slice(2) : regels).filter(r => !isScheidingsRij(r))

  const breedte = kopRij
    ? tabelCellen(kopRij).length
    : Math.max(...bodyRijen.map(r => tabelCellen(r).length), 1)

  const maakRij = (rij: string, tag: 'th' | 'td') => {
    const cellen = tabelCellen(rij).slice(0, breedte)
    while (cellen.length < breedte) cellen.push('')
    return `<tr>${cellen.map(c => `<${tag}>${inline(c)}</${tag}>`).join('')}</tr>`
  }

  const thead = kopRij ? `<thead>${maakRij(kopRij, 'th')}</thead>` : ''
  const tbody = `<tbody>${bodyRijen.map(r => maakRij(r, 'td')).join('')}</tbody>`
  return `<div class="tabel-scroll"><table>${thead}${tbody}</table></div>`
}

export function markdownToHtml(md: string): string {
  const lines = md.split('\n')
  const out: string[] = []

  let inCode = false
  let codeLines: string[] = []
  let codeTaal = ''
  let listType: 'ul' | 'ol' | null = null
  let para: string[] = []
  let tabel: string[] = []

  const flushPara = () => {
    if (para.length) {
      out.push(`<p>${inline(para.join(' '))}</p>`)
      para = []
    }
  }
  const flushList = () => {
    if (listType) {
      out.push(`</${listType}>`)
      listType = null
    }
  }
  const flushTabel = () => {
    if (tabel.length) {
      out.push(renderTabel(tabel))
      tabel = []
    }
  }

  for (const line of lines) {
    // Code fences — de taal achter de openings-backticks blijft behouden
    const fence = line.trimStart()
    if (fence.startsWith('```')) {
      if (inCode) {
        out.push(codeBlok(codeTaal, codeLines))
        inCode = false
        codeLines = []
        codeTaal = ''
      } else {
        flushPara()
        flushList()
        flushTabel()
        inCode = true
        codeTaal = fence.slice(3).trim().split(/\s+/)[0] ?? ''
      }
      continue
    }
    if (inCode) {
      codeLines.push(line)
      continue
    }

    const t = line.trim()
    if (!t) {
      flushPara()
      flushList()
      flushTabel()
      continue
    }

    // Koppen
    const h = t.match(/^(#{1,4})\s+(.*)/)
    if (h) {
      flushPara()
      flushList()
      flushTabel()
      const lvl = h[1].length
      out.push(`<h${lvl}>${inline(h[2])}</h${lvl}>`)
      continue
    }

    // Blockquote (pro tips)
    if (t.startsWith('> ')) {
      flushPara()
      flushList()
      flushTabel()
      out.push(`<blockquote><p>${inline(t.slice(2))}</p></blockquote>`)
      continue
    }

    // Tabelrij — vóór de lijst-checks, anders vangt de paragraaf hem op
    if (t.startsWith('|') && t.endsWith('|') && t.length > 2) {
      flushPara()
      flushList()
      tabel.push(t)
      continue
    }

    // Ongeordende lijst
    const ul = t.match(/^[-*]\s+(.*)/)
    if (ul) {
      flushPara()
      flushTabel()
      if (listType !== 'ul') {
        flushList()
        out.push('<ul>')
        listType = 'ul'
      }
      out.push(`<li>${inline(ul[1])}</li>`)
      continue
    }

    // Geordende lijst
    const ol = t.match(/^\d+\.\s+(.*)/)
    if (ol) {
      flushPara()
      flushTabel()
      if (listType !== 'ol') {
        flushList()
        out.push('<ol>')
        listType = 'ol'
      }
      out.push(`<li>${inline(ol[1])}</li>`)
      continue
    }

    flushTabel()
    para.push(t)
  }

  flushPara()
  flushList()
  flushTabel()
  if (inCode) out.push(codeBlok(codeTaal, codeLines))

  return out.join('\n')
}
