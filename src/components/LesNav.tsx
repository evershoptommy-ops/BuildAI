'use client'

import { UserButton } from '@clerk/nextjs'
import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import { ArrowRight } from 'lucide-react'
import { Taalwisselaar } from '@/components/LandingNav'

// Rustige navigatie voor de leeromgeving: geen marketinglinks, wél de weg
// terug naar het dashboard. Lespagina's zijn altijd ingelogd (middleware),
// dus de uitgelogde variant bestaat hier niet.
export default function LesNav() {
  const t = useTranslations('Nav')

  return (
    <nav style={{ borderBottom: '1px solid #1e1e30', position: 'sticky', top: 0, zIndex: 50, background: 'rgba(10,10,15,0.95)', WebkitBackdropFilter: 'blur(10px)', backdropFilter: 'blur(10px)' }}>
      <div className="flex items-center justify-between px-5 md:px-12 py-4">
        <Link href="/dashboard" style={{ textDecoration: 'none', color: 'inherit' }}>
          <div className="text-xl font-bold tracking-tight">
            Clavi<span style={{ color: '#a855f7' }}>fy</span>
          </div>
        </Link>

        <div className="flex items-center gap-2 md:gap-3">
          <Taalwisselaar compact />
          <Link href="/dashboard" className="hidden sm:block">
            <button style={{ background: 'transparent', border: '1px solid #2a2a3a', color: '#e5e7eb', borderRadius: 10, padding: '8px 18px', fontSize: 13, fontWeight: 500, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}>
              {t('naarDashboard')} <ArrowRight size={13} />
            </button>
          </Link>
          <UserButton />
        </div>
      </div>
    </nav>
  )
}
