'use client'

import { useEffect, useRef, useState } from 'react'
import { UserButton } from '@clerk/nextjs'
import { useLocale, useTranslations } from 'next-intl'
import { Link, usePathname } from '@/i18n/navigation'
import { ArrowRight, Menu, X, ChevronDown } from 'lucide-react'
import { tracksVoorLocale, cursussenVoorLocale } from '@/data/cursussen-en'
import NiveauBadge from '@/components/NiveauBadge'

export function Taalwisselaar({ compact }: { compact?: boolean }) {
  const locale = useLocale()
  const pathname = usePathname()
  const t = useTranslations('Nav')

  function wissel(naarLocale: 'nl' | 'en') {
    if (naarLocale === locale) return
    // Handmatige keuze vastleggen zodat de geo-redirect hem nooit overschrijft
    document.cookie = `NEXT_LOCALE=${naarLocale}; path=/; max-age=${60 * 60 * 24 * 365}`
    // Zelfde pagina in de andere taal (usePathname is locale-vrij)
    const prefix = naarLocale === 'en' ? '/en' : ''
    window.location.href = `${prefix}${pathname === '/' ? (prefix ? '' : '/') : pathname}` || '/'
  }

  return (
    <div role="group" aria-label={t('taalwisselaar')} className="flex items-center" style={{ background: '#16161f', border: '1px solid #2a2a3a', borderRadius: 9, padding: 2, gap: 2 }}>
      {(['nl', 'en'] as const).map(taal => (
        <button
          key={taal}
          onClick={() => wissel(taal)}
          aria-pressed={locale === taal}
          style={{
            padding: compact ? '10px 12px' : '10px 14px',
            borderRadius: 7,
            fontSize: 12,
            fontWeight: 700,
            textTransform: 'uppercase',
            cursor: 'pointer',
            border: 'none',
            background: locale === taal ? 'rgba(124,58,237,.25)' : 'transparent',
            color: locale === taal ? '#c4b5fd' : '#6b7280',
            transition: 'all .15s',
          }}
        >
          {taal}
        </button>
      ))}
    </div>
  )
}

export default function LandingNav({ isSignedIn = false }: { isSignedIn?: boolean }) {
  const [open, setOpen] = useState(false)
  const [dropdown, setDropdown] = useState(false)
  const sluitTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const hamburgerRef = useRef<HTMLButtonElement>(null)

  // Open mobiel menu: Escape sluit (focus terug naar de hamburger) en de
  // pagina eronder scrollt niet mee. De vorige overflow-waarde wordt bewaard
  // zodat een scroll-lock van een ander component niet stil wordt opgeheven.
  useEffect(() => {
    if (!open) return
    const opEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        hamburgerRef.current?.focus()
      }
    }
    const vorigeOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', opEscape)
    return () => {
      document.body.style.overflow = vorigeOverflow
      document.removeEventListener('keydown', opEscape)
    }
  }, [open])
  const pathname = usePathname()
  const locale = useLocale()
  const t = useTranslations('Nav')
  // Blog alleen in het Nederlands, en pas als er een artikel staat (zie next.config.ts).
  const toonBlog = locale === 'nl' && process.env.NEXT_PUBLIC_HEEFT_BLOG === '1'
  const opCursussen = pathname.startsWith('/cursussen')

  const tracks = tracksVoorLocale(locale)
  const cursussen = cursussenVoorLocale(locale)
  const cursussenVanTrack = (trackId: string) => cursussen.filter(c => c.track === trackId)

  function openDropdown() {
    if (sluitTimer.current) clearTimeout(sluitTimer.current)
    setDropdown(true)
  }
  function sluitDropdown() {
    sluitTimer.current = setTimeout(() => setDropdown(false), 150)
  }

  return (
    <nav style={{ borderBottom: '1px solid #1e1e30', position: 'sticky', top: 0, zIndex: 50, background: 'rgba(10,10,15,0.95)', WebkitBackdropFilter: 'blur(10px)', backdropFilter: 'blur(10px)' }}>
      <div className="flex items-center justify-between px-5 md:px-12 py-4 md:py-5">
        <Link href="/" style={{ textDecoration: 'none', color: 'inherit' }}>
          <div className="text-xl font-bold tracking-tight">
            Clavi<span style={{ color: '#a855f7' }}>fy</span>
          </div>
        </Link>

        {/* Desktop links */}
        <div className="hidden md:flex gap-8 items-center">
          {/* Cursussen dropdown */}
          <div
            style={{ position: 'relative' }}
            onMouseEnter={openDropdown}
            onMouseLeave={sluitDropdown}
          >
            <button
              className="text-sm hover:text-white transition-colors flex items-center gap-1"
              aria-expanded={dropdown}
              aria-haspopup="true"
              style={{ color: dropdown || opCursussen ? '#e5e7eb' : '#6b7280', background: 'transparent', border: 'none', cursor: 'pointer', fontFamily: 'inherit', fontSize: 14, borderBottom: opCursussen ? '2px solid #a855f7' : '2px solid transparent', paddingBottom: 2 }}
            >
              {t('cursussen')} <ChevronDown size={13} style={{ transform: dropdown ? 'rotate(180deg)' : 'none', transition: 'transform .2s' }} />
            </button>

            {dropdown && (
              <div style={{
                position: 'absolute', top: 'calc(100% + 14px)', left: '50%', transform: 'translateX(-50%)',
                width: 920, maxWidth: 'calc(100vw - 48px)', background: '#111118', border: '1px solid #1e1e30', borderRadius: 16,
                padding: 20, display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 16,
                boxShadow: '0 24px 64px rgba(0,0,0,.5)',
              }}>
                {tracks.map(track => (
                  <div key={track.id}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: '#a78bfa', textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: 10, paddingBottom: 8, borderBottom: '1px solid #1e1e30' }}>
                      {track.emoji} {track.naam}
                    </div>
                    {cursussenVanTrack(track.id).map(c => (
                      <Link key={c.slug} href={`/cursussen/${c.slug}`} onClick={() => setDropdown(false)} style={{ textDecoration: 'none' }}>
                        <div className="nav-cursus-link flex items-center gap-2" style={{ fontSize: 12.5, color: '#9ca3af', padding: '6px 8px', borderRadius: 8, lineHeight: 1.4, transition: 'all .15s' }}>
                          <NiveauBadge niveau={c.niveau} klein />
                          <span>{c.titel}</span>
                        </div>
                      </Link>
                    ))}
                  </div>
                ))}
                <div style={{ gridColumn: 'span 4', borderTop: '1px solid #1e1e30', paddingTop: 12, textAlign: 'center' }}>
                  <Link href="/cursussen" onClick={() => setDropdown(false)} style={{ fontSize: 13, color: '#a78bfa', fontWeight: 600, textDecoration: 'none' }}>
                    {t('volledigeCatalogus')}
                  </Link>
                </div>
              </div>
            )}
          </div>

          <Link href="/#hoe-het-werkt" style={{ color: '#6b7280', textDecoration: 'none' }} className="text-sm hover:text-white transition-colors">{t('hoeHetWerkt')}</Link>
          <Link href="/#prijzen" style={{ color: '#6b7280', textDecoration: 'none' }} className="text-sm hover:text-white transition-colors">{t('prijzen')}</Link>
          {toonBlog && <Link href="/blog" style={{ color: pathname.startsWith('/blog') ? '#e5e7eb' : '#6b7280', textDecoration: 'none' }} className="text-sm hover:text-white transition-colors">{t('blog')}</Link>}
        </div>

        {/* Desktop CTA — wisselt mee met inlogstatus */}
        <div className="hidden md:flex gap-3 items-center">
          <Taalwisselaar />
          {isSignedIn ? (
            <>
              <Link href="/dashboard">
                <button style={{ background: '#7c3aed', border: 'none', color: '#fff', borderRadius: 10, padding: '10px 22px', fontSize: 14, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}>
                  {t('naarDashboard')} <ArrowRight size={15} />
                </button>
              </Link>
              <UserButton />
            </>
          ) : (
            <>
              <Link href="/sign-in">
                <button style={{ background: 'transparent', border: '1px solid #1e1e30', color: '#e5e7eb', borderRadius: 10, padding: '9px 20px', fontSize: 14, fontWeight: 500, cursor: 'pointer' }}>
                  {t('inloggen')}
                </button>
              </Link>
              <Link href="/sign-up">
                <button style={{ background: '#7c3aed', border: 'none', color: '#fff', borderRadius: 10, padding: '10px 22px', fontSize: 14, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}>
                  {t('gratisStarten')} <ArrowRight size={15} />
                </button>
              </Link>
            </>
          )}
        </div>

        {/* Mobile: taal + login + hamburger */}
        <div className="flex md:hidden items-center gap-2">
          <Taalwisselaar compact />
          {isSignedIn ? (
            <UserButton />
          ) : (
            <Link href="/sign-in">
              <button style={{ background: 'transparent', border: '1px solid #2a2a3a', color: '#e5e7eb', borderRadius: 8, padding: '12px 16px', fontSize: 13, minHeight: 44, cursor: 'pointer' }}>
                {t('inloggen')}
              </button>
            </Link>
          )}
          <button
            ref={hamburgerRef}
            onClick={() => setOpen(o => !o)}
            aria-label={open ? t('menuSluiten') : t('menuOpenen')}
            aria-expanded={open}
            style={{ background: 'transparent', border: '1px solid #2a2a3a', color: '#e5e7eb', borderRadius: 8, padding: '12px', minHeight: 44, minWidth: 44, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      <style>{`
        .nav-cursus-link:hover { background: rgba(124,58,237,.1); color: #e5e7eb !important; }
      `}</style>

      {/* Mobile dropdown menu */}
      {open && (
        <div className="md:hidden flex flex-col" style={{ borderTop: '1px solid #1e1e30', background: 'rgba(10,10,15,0.98)', padding: '12px 20px 20px', maxHeight: '70dvh', overflowY: 'auto' }}>
          {tracks.map(track => (
            <div key={track.id} style={{ borderBottom: '1px solid #1e1e30', padding: '12px 0' }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#a78bfa', textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: 8 }}>
                {track.emoji} {track.naam}
              </div>
              {cursussenVanTrack(track.id).map(c => (
                <Link key={c.slug} href={`/cursussen/${c.slug}`} onClick={() => setOpen(false)} style={{ textDecoration: 'none' }}>
                  <div className="flex items-center gap-2" style={{ color: '#9ca3af', fontSize: 14, padding: '12px 0', minHeight: 44 }}>
                    <NiveauBadge niveau={c.niveau} klein />
                    <span>{c.titel}</span>
                  </div>
                </Link>
              ))}
            </div>
          ))}
          <Link href="/cursussen" onClick={() => setOpen(false)} style={{ color: '#a78bfa', fontSize: 14, fontWeight: 600, padding: '14px 0', textDecoration: 'none', borderBottom: '1px solid #1e1e30' }}>
            {t('volledigeCatalogus')}
          </Link>
          {[['/#hoe-het-werkt', t('hoeHetWerkt')], ['/#prijzen', t('prijzen')], ...(toonBlog ? [['/blog', t('blog')]] : [])].map(([href, label]) => (
            <Link key={href} href={href} onClick={() => setOpen(false)} style={{ color: '#9ca3af', fontSize: 15, padding: '12px 0', borderBottom: '1px solid #1e1e30', display: 'block', textDecoration: 'none' }}>
              {label}
            </Link>
          ))}
          {isSignedIn ? (
            <Link href="/dashboard" onClick={() => setOpen(false)}>
              <button style={{ width: '100%', background: '#7c3aed', border: 'none', color: '#fff', borderRadius: 10, padding: '13px', fontSize: 15, fontWeight: 600, cursor: 'pointer', marginTop: 16 }}>
                {t('naarDashboard')} →
              </button>
            </Link>
          ) : (
            <Link href="/sign-up" onClick={() => setOpen(false)}>
              <button style={{ width: '100%', background: '#7c3aed', border: 'none', color: '#fff', borderRadius: 10, padding: '13px', fontSize: 15, fontWeight: 600, cursor: 'pointer', marginTop: 16 }}>
                🚀 {t('gratisStarten')}
              </button>
            </Link>
          )}
        </div>
      )}
    </nav>
  )
}
