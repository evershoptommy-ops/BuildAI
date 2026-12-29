'use client'

import { useEffect, useState, useRef } from 'react'
import { usePathname } from '@/i18n/navigation'

// Paden waar de ring nut heeft: lange publieke marketingpagina's.
// In het dashboard scrollt het vénster niet (binnencontainer) en op
// lespagina's/mobiel botst hij met vaste balken — daar renderen we niets.
function isPubliekePagina(pathname: string): boolean {
  if (pathname === '/' || pathname === '/cursussen') return true
  if (/^\/cursussen\/[^/]+$/.test(pathname)) return true
  return ['/privacy', '/voorwaarden', '/cookiebeleid'].includes(pathname)
}

export default function ScrollProgress() {
  const pathname = usePathname()
  const [progress, setProgress] = useState(0)
  const [active, setActive] = useState(false)
  const [desktop, setDesktop] = useState(false)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    const check = () => setDesktop(window.innerWidth >= 768)
    check()
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [])

  // rAF-throttle: één meting per frame in plaats van per scroll-event, anders
  // forceert het lezen van scrollHeight een layout bij elk event.
  useEffect(() => {
    if (!desktop) return
    let frame = 0
    function onScroll() {
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        const total = document.body.scrollHeight - window.innerHeight
        setProgress(total > 0 ? Math.min(window.scrollY / total, 1) : 0)
        setActive(true)
        if (timerRef.current) clearTimeout(timerRef.current)
        timerRef.current = setTimeout(() => setActive(false), 800)
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (frame) cancelAnimationFrame(frame)
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [desktop])

  // Maatvoering per breakpoint via JS (responsive zonder Tailwind op SVG-attrs)
  const [size, setSize] = useState(36)
  const [stroke, setStroke] = useState(2.5)

  useEffect(() => {
    function updateSize() {
      const w = window.innerWidth
      if (w >= 1280) { setSize(44); setStroke(3) }
      else if (w >= 768) { setSize(40); setStroke(3) }
      else { setSize(36); setStroke(2.5) }
    }
    updateSize()
    window.addEventListener('resize', updateSize)
    return () => window.removeEventListener('resize', updateSize)
  }, [])

  const padding = 4
  const viewBox = size + padding * 2
  const center = viewBox / 2
  const radius = size / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference * (1 - progress)

  const opacity = active ? 0.65 : 0.35
  const offsetPx = size <= 36 ? 16 : 24

  // Alleen op publieke pagina's en desktop — elders is de ring ruis
  if (!isPubliekePagina(pathname) || !desktop) return null

  return (
    <div
      style={{
        position: 'fixed',
        left: offsetPx,
        bottom: offsetPx,
        zIndex: 50,
        pointerEvents: 'none',
        userSelect: 'none',
        opacity,
        transition: 'opacity 0.4s ease',
        width: viewBox,
        height: viewBox,
      }}
      aria-hidden="true"
    >
      <svg
        width={viewBox}
        height={viewBox}
        viewBox={`0 0 ${viewBox} ${viewBox}`}
        fill="none"
        style={{ display: 'block' }}
      >
        {/* Track ring */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          stroke="#a855f7"
          strokeOpacity={0.15}
          strokeWidth={stroke}
          fill="none"
        />
        {/* Progress ring */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          stroke="#a855f7"
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${center} ${center})`}
          style={{ transition: 'stroke-dashoffset 0.08s linear' }}
        />
        {/* ✦ merkteken */}
        <text
          x={center}
          y={center}
          textAnchor="middle"
          dominantBaseline="central"
          fill="#a855f7"
          fontSize={size * 0.38}
          fontWeight="700"
          style={{ fontFamily: 'system-ui, sans-serif' }}
        >
          ✦
        </text>
      </svg>
    </div>
  )
}
