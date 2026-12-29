'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Check } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import { prosePrijs } from '@/lib/valuta'
import { useValuta } from '@/lib/useValuta'

// Showcase van de leeromgeving: vier tabs met screenshots uit /public/demo/.
// Het belangrijkste conversiemiddel op de homepage — kopers zien wat ze krijgen.
// De Engelse homepage toont de Engelse schermvarianten (-en suffix).
export default function LeeromgevingShowcase() {
  const t = useTranslations('Showcase')
  const locale = useLocale()
  const valuta = useValuta()
  const [actief, setActief] = useState(0)
  const sufx = locale === 'en' ? '-en' : ''

  const tabs = [
    { label: t('tab1'), src: `/demo/screenshot-catalogus${sufx}.png`, alt: t('alt1'), url: 'app.clavify.io/cursussen', breed: 1440, hoog: 900, bullets: [t('tab1b1'), t('tab1b2'), t('tab1b3')] },
    { label: t('tab2'), src: `/demo/screenshot-lesviewer${sufx}.png`, alt: t('alt2'), url: 'app.clavify.io/cursussen/ai-agents/les/5', breed: 1440, hoog: 900, bullets: [t('tab2b1'), t('tab2b2'), t('tab2b3')] },
    { label: t('tab3'), src: `/demo/screenshot-voortgang${sufx}.png`, alt: t('alt3'), url: 'app.clavify.io/voortgang', breed: 1440, hoog: 900, bullets: [t('tab3b1'), t('tab3b2'), t('tab3b3')] },
    { label: t('tab4'), src: `/demo/screenshot-mobiel${sufx}.png`, alt: t('alt4'), url: 'app.clavify.io', breed: 390, hoog: 844, mobiel: true, bullets: [t('tab4b1'), t('tab4b2'), t('tab4b3')] },
  ]
  const tab = tabs[actief]

  return (
    <section style={{ borderTop: '1px solid #1e1e30' }} className="px-5 sm:px-8 md:px-12 py-14 md:py-20">
      <style>{`
        @keyframes showcaseFade { from { opacity: 0; } to { opacity: 1; } }
        .showcase-paneel { animation: showcaseFade .3s ease; will-change: opacity; }
        @media (prefers-reduced-motion: reduce) { .showcase-paneel { animation: none; } }
      `}</style>

      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <div style={{ color: '#a855f7', fontSize: 13, fontWeight: 600, marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.1em' }}>{t('eyebrow')}</div>
          <h2 className="text-2xl md:text-3xl font-bold mb-3">{t('titel')}</h2>
          <p className="max-w-2xl mx-auto" style={{ color: '#6b7280', fontSize: 15, lineHeight: 1.7 }}>{t('subtekst')}</p>
        </div>

        {/* Tabs */}
        <div className="flex justify-center gap-1 sm:gap-2 mb-8 flex-wrap" role="tablist">
          {tabs.map((tb, i) => (
            <button
              key={tb.label}
              role="tab"
              aria-selected={i === actief}
              onClick={() => setActief(i)}
              style={{
                padding: '10px 18px', minHeight: 44, background: 'transparent', border: 'none', cursor: 'pointer',
                fontSize: 14, fontWeight: 600, fontFamily: 'inherit',
                color: i === actief ? '#a855f7' : '#6b7280',
                borderBottom: i === actief ? '2px solid #a855f7' : '2px solid transparent',
                transition: 'color .2s, border-color .2s',
              }}
            >
              {tb.label}
            </button>
          ))}
        </div>

        {/* Screenshot met browser chrome */}
        <div key={actief} className="showcase-paneel">
          {tab.mobiel ? (
            /* Telefoon-frame voor de mobiele tab */
            <div className="flex justify-center">
              <div style={{
                width: 300, borderRadius: 28, overflow: 'hidden',
                border: '1px solid rgba(124,58,237,.3)',
                boxShadow: '0 25px 50px rgba(0,0,0,0.5), 0 0 80px rgba(139,92,246,0.15)',
              }}>
                <Image src={tab.src} alt={tab.alt} width={tab.breed} height={tab.hoog} sizes="300px" style={{ width: '100%', height: 'auto', display: 'block' }} />
              </div>
            </div>
          ) : (
            <div style={{
              borderRadius: 12, overflow: 'hidden',
              border: '1px solid rgba(124,58,237,.25)',
              boxShadow: '0 25px 50px rgba(0,0,0,0.5), 0 0 80px rgba(139,92,246,0.15)',
            }}>
              {/* Browser chrome */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', background: '#16161f', borderBottom: '1px solid #1e1e30' }}>
                <div style={{ display: 'flex', gap: 6 }}>
                  <span style={{ width: 11, height: 11, borderRadius: '50%', background: '#ef4444' }} />
                  <span style={{ width: 11, height: 11, borderRadius: '50%', background: '#eab308' }} />
                  <span style={{ width: 11, height: 11, borderRadius: '50%', background: '#22c55e' }} />
                </div>
                <div style={{ flex: 1, maxWidth: 380, margin: '0 auto', background: '#0f0f16', border: '1px solid #24243a', borderRadius: 8, padding: '5px 14px', fontSize: 12, color: '#6b7280', textAlign: 'center' }}>
                  {tab.url}
                </div>
                <div style={{ width: 45 }} />
              </div>
              <Image src={tab.src} alt={tab.alt} width={tab.breed} height={tab.hoog} sizes="(max-width: 640px) 100vw, (max-width: 1024px) 90vw, 1024px" style={{ width: '100%', height: 'auto', display: 'block' }} />
            </div>
          )}

          {/* Feature bullets */}
          <div className="flex flex-wrap justify-center gap-x-8 gap-y-3 mt-8">
            {tab.bullets.map(b => (
              <div key={b} className="flex items-center gap-2" style={{ fontSize: 14, color: '#9ca3af' }}>
                <Check size={15} style={{ color: '#34d399', flexShrink: 0 }} />
                {b}
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="text-center mt-10">
          <Link href="/cursussen">
            <button style={{ background: '#7c3aed', border: 'none', color: '#fff', borderRadius: 12, padding: '14px 36px', fontSize: 16, fontWeight: 600, cursor: 'pointer', boxShadow: '0 4px 24px rgba(124,58,237,.35)' }}>
              {prosePrijs(t('cta'), valuta)}
            </button>
          </Link>
        </div>
      </div>
    </section>
  )
}
