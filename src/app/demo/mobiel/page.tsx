import { Check, Menu, Zap, Copy, ChevronRight, Home, BookOpen, TrendingUp, User } from 'lucide-react'
import { demoParams } from '../demo-ui'

export const dynamic = 'force-dynamic'

const inhoud = {
  nl: {
    cursus: 'AI Agents Bouwen met Claude',
    label: 'Les 5 van 12 · 25 min',
    titel: 'Self-annealing loops: fouten automatisch herstellen',
    intro: 'Een agent die bij de eerste fout stopt, is geen agent maar een script. In deze les bouw je het mechanisme dat agents betrouwbaar maakt.',
    protipLabel: 'Pro tip:',
    protip: 'gebruik exponential backoff zodat je API-limieten niet overschrijdt.',
    volgende: 'Volgende les',
    voltooid: 'Markeer als voltooid',
    nav: ['Home', 'Cursussen', 'Voortgang', 'Profiel'],
  },
  en: {
    cursus: 'Building AI Agents with Claude',
    label: 'Lesson 5 of 12 · 25 min',
    titel: 'Self-annealing loops: recovering from errors automatically',
    intro: 'An agent that stops at the first error is not an agent but a script. In this lesson you build the mechanism that makes agents reliable.',
    protipLabel: 'Pro tip:',
    protip: 'use exponential backoff so you don\'t exceed API rate limits.',
    volgende: 'Next lesson',
    voltooid: 'Mark as complete',
    nav: ['Home', 'Courses', 'Progress', 'Profile'],
  },
}

export default async function DemoMobiel({ searchParams }: { searchParams: Promise<{ preview?: string; lang?: string }> }) {
  const taal = await demoParams(searchParams)
  const c = inhoud[taal]

  return (
    <div style={{ maxWidth: 390, minHeight: '100vh', margin: '0 auto', background: '#0F0F0F', fontFamily: 'var(--font-inter)', display: 'flex', flexDirection: 'column', position: 'relative' }}>
      {/* Header */}
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 18px', borderBottom: '1px solid rgba(255,255,255,.06)', background: '#111111' }}>
        <div style={{ fontSize: 19, fontWeight: 800 }}>
          Clavi<span style={{ color: '#a855f7' }}>fy</span>
        </div>
        <Menu size={22} style={{ color: '#c9c9cf' }} />
      </header>

      {/* Sticky voortgangsbalk */}
      <div style={{ padding: '10px 18px', background: '#111111', borderBottom: '1px solid rgba(255,255,255,.06)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, color: '#8b8b93', marginBottom: 6 }}>
          <span style={{ fontWeight: 600, color: '#c9c9cf' }}>{c.cursus}</span>
          <span>4/12</span>
        </div>
        <div style={{ height: 5, background: 'rgba(255,255,255,.07)', borderRadius: 999, overflow: 'hidden' }}>
          <div style={{ height: '100%', width: '33%', background: 'linear-gradient(90deg, #7c3aed, #a855f7)', borderRadius: 999 }} />
        </div>
      </div>

      <main style={{ flex: 1, paddingBottom: 84 }}>
        {/* Lesinhoud */}
        <div style={{ padding: '22px 18px' }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#a855f7', textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: 8 }}>{c.label}</div>
          <h1 style={{ fontSize: 20, fontWeight: 800, lineHeight: 1.25, letterSpacing: '-0.4px', margin: '0 0 14px', fontFamily: 'var(--font-jakarta)' }}>
            {c.titel}
          </h1>

          <p style={{ fontSize: 13.5, lineHeight: 1.7, color: '#c9c9cf', margin: '0 0 18px' }}>{c.intro}</p>

          {/* Pro tip */}
          <div style={{ display: 'flex', gap: 11, background: 'rgba(26,26,26,.9)', border: '1px solid rgba(255,255,255,.07)', borderLeft: '3px solid #a855f7', borderRadius: 11, padding: '13px 14px', marginBottom: 16 }}>
            <Zap size={15} style={{ color: '#a855f7', flexShrink: 0, marginTop: 2 }} />
            <p style={{ margin: 0, fontSize: 12.5, lineHeight: 1.6, color: '#c9c9cf' }}>
              <strong style={{ color: '#fff' }}>{c.protipLabel}</strong> {c.protip}
            </p>
          </div>

          {/* Codeblok */}
          <div style={{ background: '#1A1A1A', border: '1px solid rgba(255,255,255,.07)', borderRadius: 11, overflow: 'hidden', marginBottom: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 13px', borderBottom: '1px solid rgba(255,255,255,.06)' }}>
              <span style={{ fontSize: 10.5, color: '#8b8b93', fontFamily: 'monospace' }}>agent.py</span>
              <Copy size={12} style={{ color: '#8b8b93' }} />
            </div>
            <pre style={{ margin: 0, padding: '13px 14px', fontSize: 10.5, lineHeight: 1.6, fontFamily: 'Consolas, monospace', overflow: 'hidden' }}>
              <span style={{ color: '#c586c0' }}>async def </span><span style={{ color: '#dcdcaa' }}>self_healing_agent</span><span style={{ color: '#d4d4d4' }}>(task):{'\n'}</span>
              <span style={{ color: '#c586c0' }}>    for </span><span style={{ color: '#d4d4d4' }}>attempt </span><span style={{ color: '#c586c0' }}>in </span><span style={{ color: '#dcdcaa' }}>range</span><span style={{ color: '#d4d4d4' }}>(</span><span style={{ color: '#b5cea8' }}>3</span><span style={{ color: '#d4d4d4' }}>):{'\n'}</span>
              <span style={{ color: '#c586c0' }}>        try</span><span style={{ color: '#d4d4d4' }}>:{'\n'}</span>
              <span style={{ color: '#c586c0' }}>            return await </span><span style={{ color: '#d4d4d4' }}>claude.execute(task){'\n'}</span>
              <span style={{ color: '#c586c0' }}>        except </span><span style={{ color: '#4ec9b0' }}>Exception</span><span style={{ color: '#d4d4d4' }}>:{'\n'}</span>
              <span style={{ color: '#c586c0' }}>            await </span><span style={{ color: '#d4d4d4' }}>sleep(</span><span style={{ color: '#b5cea8' }}>2 </span><span style={{ color: '#d4d4d4' }}>** attempt)</span>
            </pre>
          </div>

          {/* Grote aanraakbare knoppen */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, minHeight: 52, background: 'linear-gradient(135deg, #7c3aed, #a855f7)', color: '#fff', borderRadius: 13, fontSize: 15, fontWeight: 700, boxShadow: '0 4px 20px rgba(139,92,246,.35)' }}>
              {c.volgende} <ChevronRight size={17} />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, minHeight: 52, border: '1px solid rgba(139,92,246,.5)', color: '#c4b5fd', borderRadius: 13, fontSize: 14.5, fontWeight: 600 }}>
              <Check size={16} /> {c.voltooid}
            </div>
          </div>
        </div>
      </main>

      {/* Bottom navigation */}
      <nav style={{ position: 'fixed', bottom: 0, left: '50%', transform: 'translateX(-50%)', width: '100%', maxWidth: 390, display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', background: 'rgba(17,17,17,.97)', borderTop: '1px solid rgba(255,255,255,.07)', padding: '10px 0 22px', backdropFilter: 'blur(14px)' }}>
        {[<Home key="h" size={20} />, <BookOpen key="b" size={20} />, <TrendingUp key="t" size={20} />, <User key="u" size={20} />].map((icoon, i) => (
          <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, color: i === 1 ? '#a855f7' : '#6b6b73' }}>
            {icoon}
            <span style={{ fontSize: 10, fontWeight: i === 1 ? 700 : 500 }}>{c.nav[i]}</span>
          </div>
        ))}
      </nav>
    </div>
  )
}
