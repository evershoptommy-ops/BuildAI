import { GraduationCap, CheckCircle2, Clock, Flame, ArrowRight, Bot, Megaphone, Workflow } from 'lucide-react'
import { DemoSidebar, demoParams } from '../demo-ui'

export const dynamic = 'force-dynamic'

const inhoud = {
  nl: {
    groet: 'Goedemiddag, Tommy 👋',
    sub: 'Je bent goed bezig — 4 lessen voltooid deze week',
    stats: ['Cursussen gestart', 'Lessen voltooid', 'Uren geleerd', 'Huidige streak'],
    streakWaarde: '7 dagen',
    actiefKop: 'Actieve cursussen',
    gaVerder: 'Ga verder',
    cursussen: [
      { titel: 'AI Agents Bouwen met Claude', les: 'Les 5: Self-annealing loops' },
      { titel: 'Meta Advertenties met AI', les: 'Les 7: A/B-test varianten' },
      { titel: 'n8n AI Automation', les: 'Les 2: Je eerste workflow' },
    ],
    grafiekKop: 'Activiteit — 14 dagen',
    tooltip: 'Ma 7 juli · 45 minuten',
    datums: ['24 jun', '30 jun', '7 jul'],
    bannerTitel: 'Klaar voor de volgende stap?',
    bannerTekst: 'Op basis van je voortgang raden we aan:',
    bannerCursus: 'MCP Bouwen met Claude',
    bannerCta: 'Bekijk cursus',
  },
  en: {
    groet: 'Good afternoon, Tommy 👋',
    sub: 'You\'re doing great — 4 lessons completed this week',
    stats: ['Courses started', 'Lessons completed', 'Hours learned', 'Current streak'],
    streakWaarde: '7 days',
    actiefKop: 'Active courses',
    gaVerder: 'Continue',
    cursussen: [
      { titel: 'Building AI Agents with Claude', les: 'Lesson 5: Self-annealing loops' },
      { titel: 'Meta Ads with AI', les: 'Lesson 7: A/B test variants' },
      { titel: 'n8n AI Automation', les: 'Lesson 2: Your first workflow' },
    ],
    grafiekKop: 'Activity — 14 days',
    tooltip: 'Mon Jul 7 · 45 minutes',
    datums: ['Jun 24', 'Jun 30', 'Jul 7'],
    bannerTitel: 'Ready for the next step?',
    bannerTekst: 'Based on your progress we recommend:',
    bannerCursus: 'Building MCP Servers with Claude',
    bannerCta: 'View course',
  },
}

const statStijl = [
  { icoon: <GraduationCap size={19} />, kleur: '#a855f7', bg: 'rgba(139,92,246,.14)', waarde: '3' },
  { icoon: <CheckCircle2 size={19} />, kleur: '#34d399', bg: 'rgba(16,185,129,.14)', waarde: '18' },
  { icoon: <Clock size={19} />, kleur: '#60a5fa', bg: 'rgba(59,130,246,.14)', waarde: '12.5' },
  { icoon: <Flame size={19} />, kleur: '#fb923c', bg: 'rgba(249,115,22,.14)', waarde: '' },
]

const cursusStijl = [
  { pct: 33, icoon: <Bot size={20} />, gradient: 'linear-gradient(135deg, #8b5cf6, #6366f1)' },
  { pct: 58, icoon: <Megaphone size={20} />, gradient: 'linear-gradient(135deg, #f97316, #ef4444)' },
  { pct: 17, icoon: <Workflow size={20} />, gradient: 'linear-gradient(135deg, #10b981, #14b8a6)' },
]

// Minuten geleerd per dag, laatste 14 dagen (voor de grafiek)
const activiteit = [20, 35, 0, 45, 30, 55, 25, 40, 0, 50, 45, 65, 45, 38]

export default async function DemoVoortgang({ searchParams }: { searchParams: Promise<{ preview?: string; lang?: string }> }) {
  const taal = await demoParams(searchParams)
  const c = inhoud[taal]

  const maxMin = Math.max(...activiteit)
  const punten = activiteit.map((m, i) => `${(i / (activiteit.length - 1)) * 100},${42 - (m / maxMin) * 36}`)
  const lijn = punten.join(' ')
  const vlak = `0,44 ${lijn} 100,44`

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#0F0F0F', fontFamily: 'var(--font-inter)' }}>
      <DemoSidebar actief={3} taal={taal} />

      <main style={{ flex: 1, padding: '30px 36px', overflow: 'hidden' }}>
        {/* Header */}
        <div style={{ marginBottom: 22 }}>
          <h1 style={{ fontSize: 25, fontWeight: 800, letterSpacing: '-0.5px', margin: 0, fontFamily: 'var(--font-jakarta)' }}>{c.groet}</h1>
          <p style={{ color: '#8b8b93', fontSize: 14, margin: '6px 0 0' }}>{c.sub}</p>
        </div>

        {/* Stats row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 22 }}>
          {c.stats.map((label, i) => (
            <div key={label} style={{ background: 'rgba(26,26,26,.9)', border: '1px solid rgba(255,255,255,.07)', borderRadius: 14, padding: '16px 18px', backdropFilter: 'blur(12px)' }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: statStijl[i].bg, color: statStijl[i].kleur, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 12 }}>
                {statStijl[i].icoon}
              </div>
              <div style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.5px' }}>{i === 3 ? c.streakWaarde : statStijl[i].waarde}</div>
              <div style={{ fontSize: 12, color: '#8b8b93', marginTop: 3 }}>{label}</div>
            </div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1.35fr 1fr', gap: 16, marginBottom: 16 }}>
          {/* Actieve cursussen */}
          <div style={{ background: 'rgba(26,26,26,.9)', border: '1px solid rgba(255,255,255,.07)', borderRadius: 14, padding: '18px 20px' }}>
            <div style={{ fontSize: 11.5, fontWeight: 700, color: '#8b8b93', textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: 14 }}>{c.actiefKop}</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {c.cursussen.map((cursus, i) => (
                <div key={cursus.titel} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <div style={{ width: 42, height: 42, borderRadius: 11, background: cursusStijl[i].gradient, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', flexShrink: 0 }}>
                    {cursusStijl[i].icoon}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                      <span style={{ fontSize: 13.5, fontWeight: 600 }}>{cursus.titel}</span>
                      <span style={{ fontSize: 12, color: '#a855f7', fontWeight: 700 }}>{cursusStijl[i].pct}%</span>
                    </div>
                    <div style={{ height: 5, background: 'rgba(255,255,255,.07)', borderRadius: 999, overflow: 'hidden', marginBottom: 5 }}>
                      <div style={{ height: '100%', width: `${cursusStijl[i].pct}%`, background: 'linear-gradient(90deg, #7c3aed, #a855f7)', borderRadius: 999 }} />
                    </div>
                    <div style={{ fontSize: 11.5, color: '#8b8b93' }}>{cursus.les}</div>
                  </div>
                  <div style={{ background: 'linear-gradient(135deg, #7c3aed, #a855f7)', color: '#fff', borderRadius: 9, padding: '8px 16px', fontSize: 12.5, fontWeight: 600, flexShrink: 0, boxShadow: '0 4px 16px rgba(139,92,246,.3)' }}>
                    {c.gaVerder}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Activiteitsgrafiek */}
          <div style={{ background: 'rgba(26,26,26,.9)', border: '1px solid rgba(255,255,255,.07)', borderRadius: 14, padding: '18px 20px', display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <div style={{ fontSize: 11.5, fontWeight: 700, color: '#8b8b93', textTransform: 'uppercase', letterSpacing: '.08em' }}>{c.grafiekKop}</div>
              <div style={{ fontSize: 11, color: '#c4b5fd', background: 'rgba(139,92,246,.15)', border: '1px solid rgba(139,92,246,.3)', borderRadius: 7, padding: '3px 9px' }}>
                {c.tooltip}
              </div>
            </div>
            <svg viewBox="0 0 100 46" preserveAspectRatio="none" style={{ flex: 1, width: '100%', minHeight: 120 }}>
              <defs>
                <linearGradient id="vlakGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="rgba(139,92,246,.35)" />
                  <stop offset="100%" stopColor="rgba(139,92,246,0)" />
                </linearGradient>
              </defs>
              <polygon points={vlak} fill="url(#vlakGrad)" />
              <polyline points={lijn} fill="none" stroke="#a855f7" strokeWidth="1.4" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
              {punten.map((p, i) => {
                const [x, y] = p.split(',').map(Number)
                return i === 12 ? <circle key={i} cx={x} cy={y} r="1.8" fill="#a855f7" stroke="#fff" strokeWidth="0.6" /> : null
              })}
            </svg>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: '#55555d', marginTop: 6 }}>
              {c.datums.map(d => <span key={d}>{d}</span>)}
            </div>
          </div>
        </div>

        {/* Aanbevolen volgende cursus */}
        <div style={{ position: 'relative', overflow: 'hidden', background: 'rgba(139,92,246,.08)', border: '1px solid rgba(139,92,246,.3)', borderRadius: 14, padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ position: 'absolute', top: '50%', left: '15%', transform: 'translateY(-50%)', width: 300, height: 200, background: 'radial-gradient(ellipse, rgba(139,92,246,.18) 0%, transparent 70%)', pointerEvents: 'none' }} />
          <div style={{ position: 'relative' }}>
            <div style={{ fontSize: 16.5, fontWeight: 800, marginBottom: 4, fontFamily: 'var(--font-jakarta)' }}>{c.bannerTitel}</div>
            <div style={{ fontSize: 13, color: '#a9a9b3' }}>{c.bannerTekst} <strong style={{ color: '#c4b5fd' }}>{c.bannerCursus}</strong></div>
          </div>
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 7, background: 'linear-gradient(135deg, #7c3aed, #a855f7)', color: '#fff', borderRadius: 10, padding: '11px 22px', fontSize: 13.5, fontWeight: 600, flexShrink: 0, boxShadow: '0 4px 20px rgba(139,92,246,.35)' }}>
            {c.bannerCta} <ArrowRight size={14} />
          </div>
        </div>
      </main>
    </div>
  )
}
