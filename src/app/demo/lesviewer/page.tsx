import { Check, Play, Copy, Zap, ChevronLeft, ChevronRight } from 'lucide-react'
import { demoParams } from '../demo-ui'

export const dynamic = 'force-dynamic'

const inhoud = {
  nl: {
    cursus: 'AI Agents Bouwen met Claude',
    voortgang: '4 van 12 lessen voltooid',
    lessen: [
      'Wat is een AI-agent? Architectuur uitgelegd',
      'De 3-laags architectuur: theorie en praktijk',
      'Plain-language directives schrijven',
      'Claude als orchestrator: system prompts',
      'Self-annealing loops: fouten automatisch herstellen',
      'Sub-agents bouwen: taakverdeling',
      'Agents laten communiceren via API',
      'Geheugen toevoegen aan je agent',
      'Logging en monitoring instellen',
      'Python-executiescripts: de basis',
      'Deployen op Raspberry Pi of VPS',
      'Je agent verkopen als dienst',
    ],
    duur: 'min',
    label: 'LES 5 VAN 12 · 25 MIN · GEVORDERD',
    titel: 'Self-annealing loops: fouten automatisch herstellen',
    intro: 'Een agent die bij de eerste fout stopt, is geen agent maar een script. In deze les bouw je het mechanisme dat agents betrouwbaar maakt: de self-annealing loop — automatisch opnieuw proberen, slimmer worden van elke fout, en pas escaleren als het echt niet lukt.',
    kop1: 'Waarom retries alleen niet genoeg zijn',
    tekst1: 'Domweg drie keer hetzelfde proberen lost niets op als de oorzaak blijft bestaan. Een self-annealing loop doet twee dingen extra: hij wacht steeds langer tussen pogingen (exponential backoff) en geeft Claude de foutmelding terug, zodat de volgende poging een aangepaste aanpak gebruikt.',
    protip: 'gebruik exponential backoff in je retry-logica zodat je API-limieten niet overschrijdt bij meerdere pogingen achter elkaar.',
    protipLabel: 'Pro tip:',
    kopieer: 'Kopieer',
    vorige: 'Vorige les',
    voltooid: 'Markeer als voltooid',
    volgende: 'Volgende les',
    fout: '"Agent kon de taak niet voltooien"',
  },
  en: {
    cursus: 'Building AI Agents with Claude',
    voortgang: '4 of 12 lessons completed',
    lessen: [
      'What is an AI agent? Architecture explained',
      'The 3-layer architecture: theory and practice',
      'Writing plain-language directives',
      'Claude as orchestrator: system prompts',
      'Self-annealing loops: recovering from errors',
      'Building sub-agents: dividing the work',
      'Letting agents communicate via an API',
      'Adding memory to your agent',
      'Setting up logging and monitoring',
      'Python execution scripts: the basics',
      'Deploying on a Raspberry Pi or VPS',
      'Selling your agent as a service',
    ],
    duur: 'min',
    label: 'LESSON 5 OF 12 · 25 MIN · INTERMEDIATE',
    titel: 'Self-annealing loops: recovering from errors automatically',
    intro: 'An agent that stops at the first error is not an agent but a script. In this lesson you build the mechanism that makes agents reliable: the self-annealing loop — retrying automatically, getting smarter with every failure, and only escalating when it truly cannot recover.',
    kop1: 'Why retries alone are not enough',
    tekst1: 'Blindly trying the same thing three times solves nothing if the cause persists. A self-annealing loop does two extra things: it waits longer between attempts (exponential backoff) and feeds the error back to Claude, so the next attempt uses an adjusted approach.',
    protip: 'use exponential backoff in your retry logic so you don\'t exceed API rate limits with multiple attempts in a row.',
    protipLabel: 'Pro tip:',
    kopieer: 'Copy',
    vorige: 'Previous lesson',
    voltooid: 'Mark as complete',
    volgende: 'Next lesson',
    fout: '"Agent could not complete the task"',
  },
}

const duurtijden = ['10', '15', '20', '25', '25', '30', '20', '25', '15', '20', '20', '15']

function CodeBlok({ label, kopieer, fout }: { label: string; kopieer: string; fout: string }) {
  const k = { kw: '#c586c0', fn: '#dcdcaa', cls: '#4ec9b0', num: '#b5cea8', str: '#ce9178', txt: '#d4d4d4' }
  return (
    <div style={{ background: '#1A1A1A', border: '1px solid rgba(255,255,255,.07)', borderRadius: 12, overflow: 'hidden' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '9px 16px', borderBottom: '1px solid rgba(255,255,255,.06)', background: 'rgba(255,255,255,.02)' }}>
        <span style={{ fontSize: 11.5, color: '#8b8b93', fontFamily: 'monospace' }}>{label}</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11.5, color: '#8b8b93' }}>
          <Copy size={12} /> {kopieer}
        </div>
      </div>
      <pre style={{ margin: 0, padding: '16px 18px', fontSize: 12.5, lineHeight: 1.65, fontFamily: 'Consolas, Monaco, monospace', overflow: 'hidden' }}>
        <span style={{ color: k.kw }}>async def </span><span style={{ color: k.fn }}>self_healing_agent</span><span style={{ color: k.txt }}>(task, max_retries=</span><span style={{ color: k.num }}>3</span><span style={{ color: k.txt }}>):{'\n'}</span>
        <span style={{ color: k.kw }}>    for </span><span style={{ color: k.txt }}>attempt </span><span style={{ color: k.kw }}>in </span><span style={{ color: k.fn }}>range</span><span style={{ color: k.txt }}>(max_retries):{'\n'}</span>
        <span style={{ color: k.kw }}>        try</span><span style={{ color: k.txt }}>:{'\n'}</span>
        <span style={{ color: k.txt }}>            result = </span><span style={{ color: k.kw }}>await </span><span style={{ color: k.txt }}>claude.execute(task){'\n'}</span>
        <span style={{ color: k.kw }}>            return </span><span style={{ color: k.txt }}>result{'\n'}</span>
        <span style={{ color: k.kw }}>        except </span><span style={{ color: k.cls }}>Exception </span><span style={{ color: k.kw }}>as </span><span style={{ color: k.txt }}>e:{'\n'}</span>
        <span style={{ color: k.txt }}>            wait_time = </span><span style={{ color: k.num }}>2 </span><span style={{ color: k.txt }}>** attempt{'\n'}</span>
        <span style={{ color: k.kw }}>            await </span><span style={{ color: k.txt }}>asyncio.sleep(wait_time){'\n'}</span>
        <span style={{ color: k.kw }}>    raise </span><span style={{ color: k.cls }}>MaxRetriesExceeded</span><span style={{ color: k.txt }}>(</span><span style={{ color: k.str }}>{fout}</span><span style={{ color: k.txt }}>)</span>
      </pre>
    </div>
  )
}

export default async function DemoLesviewer({ searchParams }: { searchParams: Promise<{ preview?: string; lang?: string }> }) {
  const taal = await demoParams(searchParams)
  const c = inhoud[taal]

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#0F0F0F', fontFamily: 'var(--font-inter)' }}>
      {/* Lessen-zijbalk */}
      <aside style={{ width: 300, flexShrink: 0, borderRight: '1px solid rgba(255,255,255,.06)', background: '#111111', padding: '24px 14px', overflow: 'hidden' }}>
        <div style={{ padding: '0 10px', marginBottom: 18 }}>
          <div style={{ fontSize: 15, fontWeight: 700, lineHeight: 1.35, marginBottom: 14 }}>{c.cursus}</div>
          <div style={{ height: 6, background: 'rgba(255,255,255,.07)', borderRadius: 999, overflow: 'hidden' }}>
            <div style={{ height: '100%', width: '33%', background: 'linear-gradient(90deg, #7c3aed, #a855f7)', borderRadius: 999 }} />
          </div>
          <div style={{ fontSize: 12, color: '#8b8b93', marginTop: 8 }}>{c.voortgang}</div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {c.lessen.map((titel, i) => {
            const nr = i + 1
            const voltooid = nr <= 4
            const actief = nr === 5
            return (
              <div key={nr} style={{
                display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', borderRadius: 9,
                background: actief ? 'rgba(139,92,246,.16)' : 'transparent',
                border: actief ? '1px solid rgba(139,92,246,.35)' : '1px solid transparent',
              }}>
                <div style={{
                  width: 20, height: 20, borderRadius: '50%', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 9.5, fontWeight: 700,
                  background: voltooid ? '#7c3aed' : actief ? 'rgba(139,92,246,.3)' : 'rgba(255,255,255,.06)',
                  color: voltooid ? '#fff' : actief ? '#c4b5fd' : '#6b6b73',
                }}>
                  {voltooid ? <Check size={11} strokeWidth={3} /> : actief ? <Play size={9} fill="currentColor" /> : nr}
                </div>
                <span style={{ flex: 1, fontSize: 12, lineHeight: 1.35, color: voltooid ? '#8b8b93' : actief ? '#fff' : '#6b6b73', fontWeight: actief ? 600 : 400 }}>
                  {titel}
                </span>
                <span style={{ fontSize: 10, color: '#55555d', flexShrink: 0 }}>{duurtijden[i]} {c.duur}</span>
              </div>
            )
          })}
        </div>
      </aside>

      {/* Hoofdinhoud — tekstles zoals het echte product */}
      <main style={{ flex: 1, padding: '36px 48px', maxWidth: 880 }}>
        <div style={{ color: '#a855f7', fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.1em', marginBottom: 12 }}>
          {c.label}
        </div>
        <h1 style={{ fontSize: 27, fontWeight: 800, letterSpacing: '-0.6px', lineHeight: 1.2, margin: '0 0 18px', fontFamily: 'var(--font-jakarta)' }}>
          {c.titel}
        </h1>

        <p style={{ fontSize: 14.5, lineHeight: 1.75, color: '#c9c9cf', margin: '0 0 24px' }}>{c.intro}</p>

        <h2 style={{ fontSize: 18, fontWeight: 700, margin: '0 0 10px', fontFamily: 'var(--font-jakarta)' }}>{c.kop1}</h2>
        <p style={{ fontSize: 14.5, lineHeight: 1.75, color: '#c9c9cf', margin: '0 0 20px' }}>{c.tekst1}</p>

        {/* Pro tip */}
        <div style={{ display: 'flex', gap: 14, background: 'rgba(26,26,26,.9)', border: '1px solid rgba(255,255,255,.07)', borderLeft: '3px solid #a855f7', borderRadius: 12, padding: '16px 18px', marginBottom: 20 }}>
          <Zap size={17} style={{ color: '#a855f7', flexShrink: 0, marginTop: 2 }} />
          <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.65, color: '#c9c9cf' }}>
            <strong style={{ color: '#fff' }}>{c.protipLabel}</strong> {c.protip}
          </p>
        </div>

        <CodeBlok label="agent.py" kopieer={c.kopieer} fout={c.fout} />

        {/* Navigatie */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 28, paddingTop: 22, borderTop: '1px solid rgba(255,255,255,.06)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#8b8b93', fontSize: 13.5 }}>
            <ChevronLeft size={15} /> {c.vorige}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, border: '1px solid rgba(139,92,246,.5)', color: '#c4b5fd', borderRadius: 10, padding: '10px 20px', fontSize: 13.5, fontWeight: 600 }}>
            <Check size={14} /> {c.voltooid}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'linear-gradient(135deg, #7c3aed, #a855f7)', color: '#fff', borderRadius: 10, padding: '10px 20px', fontSize: 13.5, fontWeight: 600, boxShadow: '0 4px 20px rgba(139,92,246,.35)' }}>
            {c.volgende} <ChevronRight size={15} />
          </div>
        </div>
      </main>
    </div>
  )
}
