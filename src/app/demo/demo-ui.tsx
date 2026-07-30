import { notFound } from 'next/navigation'
import { LayoutDashboard, BookOpen, GraduationCap, TrendingUp, Settings } from 'lucide-react'

export type DemoTaal = 'nl' | 'en'

// Demo-schermen zijn alleen bereikbaar in development of met ?preview=true —
// het zijn screenshot-bronnen, geen echte pagina's. ?lang=en geeft de
// Engelse variant (voor de screenshots op de Engelse homepage).
export async function demoParams(searchParams: Promise<{ preview?: string; lang?: string }>): Promise<DemoTaal> {
  const { preview, lang } = await searchParams
  if (process.env.NODE_ENV !== 'development' && preview !== 'true') notFound()
  return lang === 'en' ? 'en' : 'nl'
}

const navTeksten = {
  nl: ['Dashboard', 'Mijn cursussen', 'Catalogus', 'Voortgang', 'Instellingen'],
  en: ['Dashboard', 'My courses', 'Catalog', 'Progress', 'Settings'],
}

// Linkerzijbalk van de demo-leeromgeving (280px)
export function DemoSidebar({ actief, taal }: { actief: number; taal: DemoTaal }) {
  const iconen = [<LayoutDashboard key="d" size={17} />, <BookOpen key="m" size={17} />, <GraduationCap key="c" size={17} />, <TrendingUp key="v" size={17} />, <Settings key="i" size={17} />]

  return (
    <aside style={{ width: 280, flexShrink: 0, borderRight: '1px solid rgba(255,255,255,.06)', background: '#111111', display: 'flex', flexDirection: 'column', padding: '24px 16px' }}>
      <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: '-0.5px', padding: '0 12px', marginBottom: 32 }}>
        Clavi<span style={{ color: '#a855f7' }}>fy</span>
      </div>

      <nav style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: 1 }}>
        {navTeksten[taal].map((naam, i) => {
          const isActief = i === actief
          return (
            <div key={naam} style={{
              display: 'flex', alignItems: 'center', gap: 12, padding: '11px 14px', borderRadius: 10,
              fontSize: 14, fontWeight: isActief ? 600 : 500,
              color: isActief ? '#fff' : '#8b8b93',
              background: isActief ? 'rgba(139,92,246,.16)' : 'transparent',
              border: isActief ? '1px solid rgba(139,92,246,.35)' : '1px solid transparent',
              boxShadow: isActief ? '0 0 24px rgba(139,92,246,.15)' : 'none',
            }}>
              <span style={{ color: isActief ? '#a855f7' : '#8b8b93', display: 'flex' }}>{iconen[i]}</span>
              {naam}
            </div>
          )
        })}
      </nav>

      {/* Gebruikersprofiel */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 12px', borderTop: '1px solid rgba(255,255,255,.06)', marginTop: 16 }}>
        <div style={{ width: 38, height: 38, borderRadius: '50%', background: 'linear-gradient(135deg, #7c3aed, #a855f7)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, fontWeight: 700, flexShrink: 0 }}>
          T
        </div>
        <div>
          <div style={{ fontSize: 13.5, fontWeight: 600 }}>Tommy</div>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#a855f7', background: 'rgba(139,92,246,.15)', border: '1px solid rgba(139,92,246,.3)', borderRadius: 999, padding: '1px 8px', display: 'inline-block', marginTop: 3 }}>
            {taal === 'en' ? 'Pro member' : 'Pro lid'}
          </div>
        </div>
      </div>
    </aside>
  )
}
