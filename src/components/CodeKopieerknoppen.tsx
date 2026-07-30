'use client'

import { useEffect } from 'react'

interface Props {
  kopieer: string
  gekopieerd: string
  ariaLabel: string
  mislukt: string
}

// Voegt na het renderen een kopieerknop toe aan elk codeblok in de les.
// De lesinhoud komt uit MDX via de server — dit is de client-verrijking.
// Labels komen als props binnen zodat ze de taal van de pagina volgen.
export default function CodeKopieerknoppen({ kopieer, gekopieerd, ariaLabel, mislukt }: Props) {
  useEffect(() => {
    const blokken = document.querySelectorAll<HTMLPreElement>('article.prose pre')
    blokken.forEach(pre => {
      if (pre.querySelector('.kopieer-knop')) return

      const knop = document.createElement('button')
      knop.className = 'kopieer-knop'
      knop.type = 'button'
      knop.textContent = kopieer
      knop.setAttribute('aria-label', ariaLabel)

      knop.addEventListener('click', async () => {
        const code = pre.querySelector('code')?.textContent ?? ''
        try {
          await navigator.clipboard.writeText(code)
          knop.textContent = gekopieerd
          knop.classList.add('gekopieerd')
          setTimeout(() => {
            knop.textContent = kopieer
            knop.classList.remove('gekopieerd')
          }, 2000)
        } catch {
          knop.textContent = mislukt
          setTimeout(() => { knop.textContent = kopieer }, 2000)
        }
      })

      pre.style.position = 'relative'
      pre.appendChild(knop)
    })
  }, [kopieer, gekopieerd, ariaLabel, mislukt])

  return null
}
