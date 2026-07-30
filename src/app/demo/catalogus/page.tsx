import { Search, Wrench, Bot, Plug, Workflow, Megaphone, Clapperboard } from 'lucide-react'
import { DemoSidebar, demoParams } from '../demo-ui'

export const dynamic = 'force-dynamic'

const inhoud = {
  nl: {
    titel: 'Cursuscatalogus',
    sub: '20 cursussen · 4 tracks',
    filters: ['Alle tracks', 'Beginner', 'Gevorderd', 'Expert'],
    zoek: 'Zoek een cursus...',
    lessen: 'lessen', uur: 'uur',
    cursussen: [
      { titel: 'Bouw je eerste AI-tool', track: 'Bouwen met Claude', lessen: 10, uur: 4, niveau: 'Beginner' },
      { titel: 'AI Agents Bouwen met Claude', track: 'Bouwen met Claude', lessen: 12, uur: 6, niveau: 'Gevorderd' },
      { titel: 'MCP Bouwen met Claude', track: 'Bouwen met Claude', lessen: 10, uur: 5, niveau: 'Gevorderd' },
      { titel: 'n8n AI Automation', track: 'Automation & Agents', lessen: 12, uur: 6, niveau: 'Beginner' },
      { titel: 'Meta Advertenties met AI', track: 'AI Social Media & Ads', lessen: 12, uur: 6, niveau: 'Gevorderd' },
      { titel: 'AI Video Productie Pipeline', track: 'AI Social Media & Ads', lessen: 12, uur: 6, niveau: 'Gevorderd' },
    ],
  },
  en: {
    titel: 'Course catalog',
    sub: '20 courses · 4 tracks',
    filters: ['All tracks', 'Beginner', 'Intermediate', 'Advanced'],
    zoek: 'Search courses...',
    lessen: 'lessons', uur: 'hrs',
    cursussen: [
      { titel: 'Build Your First AI Tool', track: 'Building with Claude', lessen: 10, uur: 4, niveau: 'Beginner' },
      { titel: 'Building AI Agents with Claude', track: 'Building with Claude', lessen: 12, uur: 6, niveau: 'Intermediate' },
      { titel: 'Building MCP Servers with Claude', track: 'Building with Claude', lessen: 10, uur: 5, niveau: 'Intermediate' },
      { titel: 'n8n AI Automation', track: 'Automation & Agents', lessen: 12, uur: 6, niveau: 'Beginner' },
      { titel: 'Meta Ads with AI', track: 'AI Social Media & Ads', lessen: 12, uur: 6, niveau: 'Intermediate' },
      { titel: 'AI Video Production Pipeline', track: 'AI Social Media & Ads', lessen: 12, uur: 6, niveau: 'Intermediate' },
    ],
  },
}

const stijl = [
  { gradient: 'linear-gradient(120deg, #7c3aed, #3b82f6)', icoon: <Wrench size={26} /> },
  { gradient: 'linear-gradient(120deg, #8b5cf6, #6366f1)', icoon: <Bot size={26} /> },
  { gradient: 'linear-gradient(120deg, #3b82f6, #06b6d4)', icoon: <Plug size={26} /> },
  { gradient: 'linear-gradient(120deg, #10b981, #14b8a6)', icoon: <Workflow size={26} /> },
  { gradient: 'linear-gradient(120deg, #f97316, #ef4444)', icoon: <Megaphone size={26} /> },
  { gradient: 'linear-gradient(120deg, #ec4899, #8b5cf6)', icoon: <Clapperboard size={26} /> },
]

const niveauKleur: Record<string, { bg: string; border: string; tekst: string }> = {
  Beginner: { bg: 'rgba(16,185,129,.14)', border: 'rgba(16,185,129,.35)', tekst: '#34d399' },
  Gevorderd: { bg: 'rgba(249,115,22,.14)', border: 'rgba(249,115,22,.35)', tekst: '#fb923c' },
  Intermediate: { bg: 'rgba(249,115,22,.14)', border: 'rgba(249,115,22,.35)', tekst: '#fb923c' },
  Expert: { bg: 'rgba(239,68,68,.14)', border: 'rgba(239,68,68,.35)', tekst: '#f87171' },
  Advanced: { bg: 'rgba(239,68,68,.14)', border: 'rgba(239,68,68,.35)', tekst: '#f87171' },
}

export default async function DemoCatalogus({ searchParams }: { searchParams: Promise<{ preview?: string; lang?: string }> }) {
  const taal = await demoParams(searchParams)
  const c = inhoud[taal]

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#0F0F0F', fontFamily: 'var(--font-inter)' }}>
      <DemoSidebar actief={2} taal={taal} />

      <main style={{ flex: 1, padding: '32px 36px', overflow: 'hidden' }}>
        <div style={{ marginBottom: 24 }}>
          <h1 style={{ fontSize: 26, fontWeight: 800, letterSpacing: '-0.5px', margin: 0, fontFamily: 'var(--font-jakarta)' }}>{c.titel}</h1>
          <p style={{ color: '#8b8b93', fontSize: 14, margin: '6px 0 0' }}>{c.sub}</p>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, gap: 16 }}>
          <div style={{ display: 'flex', gap: 8 }}>
            {c.filters.map((f, i) => (
              <div key={f} style={{
                padding: '8px 18px', borderRadius: 999, fontSize: 13, fontWeight: 600,
                background: i === 0 ? 'rgba(139,92,246,.2)' : 'rgba(255,255,255,.04)',
                color: i === 0 ? '#c4b5fd' : '#8b8b93',
                border: `1px solid ${i === 0 ? 'rgba(139,92,246,.5)' : 'rgba(255,255,255,.08)'}`,
              }}>
                {f}
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'rgba(255,255,255,.04)', border: '1px solid rgba(255,255,255,.08)', borderRadius: 12, padding: '10px 16px', width: 280 }}>
            <Search size={15} style={{ color: '#8b8b93' }} />
            <span style={{ color: '#6b6b73', fontSize: 13.5 }}>{c.zoek}</span>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 18 }}>
          {c.cursussen.map((cursus, i) => {
            const nk = niveauKleur[cursus.niveau]
            return (
              <div key={cursus.titel} style={{ background: 'rgba(26,26,26,.9)', border: '1px solid rgba(255,255,255,.07)', borderRadius: 16, overflow: 'hidden', backdropFilter: 'blur(12px)' }}>
                <div style={{ height: 86, background: stijl[i].gradient, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,.95)' }}>
                  <div style={{ width: 48, height: 48, borderRadius: 13, background: 'rgba(0,0,0,.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(4px)' }}>
                    {stijl[i].icoon}
                  </div>
                </div>

                <div style={{ padding: '16px 18px 18px' }}>
                  <div style={{ fontSize: 15.5, fontWeight: 700, marginBottom: 6, lineHeight: 1.3 }}>{cursus.titel}</div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: '#a855f7', marginBottom: 10 }}>{cursus.track}</div>
                  <div style={{ fontSize: 12.5, color: '#8b8b93', marginBottom: 16 }}>{cursus.lessen} {c.lessen} · {cursus.uur} {c.uur} · {cursus.niveau}</div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 999, background: nk.bg, border: `1px solid ${nk.border}`, color: nk.tekst }}>
                      {cursus.niveau}
                    </span>
                    <span style={{ fontSize: 17, fontWeight: 800 }}>€97</span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </main>
    </div>
  )
}
