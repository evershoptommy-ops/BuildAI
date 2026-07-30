'use client'

import { useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'
import { stats } from '@/data/cursussen'
import ShimmerButton from './ShimmerButton'

function RotatingPhrase() {
  const t = useTranslations('Hero')
  const rotatingPhrases = [t('roterend1'), t('roterend2'), t('roterend3')]
  const [index, setIndex] = useState(0)
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const interval = setInterval(() => {
      setVisible(false)
      setTimeout(() => {
        setIndex(i => (i + 1) % rotatingPhrases.length)
        setVisible(true)
      }, 350)
    }, 2500)
    return () => clearInterval(interval)
  }, [])

  return (
    <div
      className="rotating-phrase"
      style={{
        height: 26,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        fontSize: 14,
        fontWeight: 600,
        color: '#a78bfa',
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(6px)',
        transition: 'opacity .35s ease, transform .35s ease',
        willChange: 'transform, opacity',
      }}
      aria-live="polite"
    >
      <span style={{ color: '#a855f7' }}>→</span> {rotatingPhrases[index]}
    </div>
  )
}

export default function HeroSection() {
  const t = useTranslations('Hero')
  return (
    <section className="flex flex-col items-center text-center px-5 sm:px-8 md:px-12 py-16 sm:py-20 md:py-28 relative" style={{ overflow: 'hidden' }}>
      {/* Glow */}
      <div style={{ position: 'absolute', top: 0, left: '50%', transform: 'translateX(-50%)', width: 700, height: 500, background: 'radial-gradient(ellipse, rgba(124,58,237,0.15) 0%, transparent 70%)', pointerEvents: 'none' }} />

      <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(24px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .hero-item { animation: fadeUp 0.6s cubic-bezier(0.22,1,0.36,1) both; will-change: transform; }
        .hero-item:nth-child(1) { animation-delay: 0ms; }
        .hero-item:nth-child(2) { animation-delay: 120ms; }
        .hero-item:nth-child(3) { animation-delay: 240ms; }
        .hero-item:nth-child(4) { animation-delay: 360ms; }
        .hero-item:nth-child(5) { animation-delay: 480ms; }

        @keyframes gradientShift {
          0%   { background-position: 0% 50%; }
          50%  { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        .animated-gradient {
          background: linear-gradient(270deg, #a855f7, #7c3aed, #c084fc, #6d28d9);
          background-size: 300% 300%;
          animation: gradientShift 4s ease infinite;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
      `}</style>

      {/* Badge */}
      <div className="hero-item" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 14px', borderRadius: 999, fontSize: 12, fontWeight: 500, background: 'rgba(124,58,237,.15)', color: '#a78bfa', border: '1px solid rgba(124,58,237,.3)', marginBottom: 20 }}>
        ✦ {t('badge')}
      </div>

      {/* Headline */}
      <h1 className="hero-item text-3xl sm:text-4xl md:text-5xl xl:text-6xl font-extrabold leading-tight max-w-3xl mb-5 md:mb-6" style={{ letterSpacing: '-1px' }}>
        {t('titelDeel1')}{' '}
        <em className="animated-gradient" style={{ fontStyle: 'normal' }}>{t('titelDeel2')}</em>
      </h1>

      {/* Subtekst */}
      <p className="hero-item text-base md:text-lg max-w-xl mb-4 leading-relaxed" style={{ color: '#6b7280' }}>
        {t('subtekst')}
      </p>

      {/* Roterende zin */}
      <div className="hero-item mb-8 md:mb-10">
        <RotatingPhrase />
      </div>

      {/* CTA knoppen */}
      <div className="hero-item flex flex-col sm:flex-row gap-3 sm:gap-4 items-center w-full sm:w-auto">
        <ShimmerButton href="/sign-up" fullWidth>
          {t('ctaPrimair')}
        </ShimmerButton>
        <a href="#cursus" className="w-full sm:w-auto">
          <button style={{ background: 'transparent', border: '1px solid #1e1e30', color: '#e5e7eb', borderRadius: 12, padding: '12px 24px', fontSize: 14, fontWeight: 500, cursor: 'pointer', width: '100%', minHeight: 48, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {t('ctaSecundair')}
          </button>
        </a>
      </div>

      {/* Verifieerbare feiten — geen verzonnen cursistenaantal (audit 1B.3) */}
      <div className="hero-item flex items-center gap-3 mt-8" style={{ fontSize: 13, color: '#6b7280' }}>
        <span>{t('socialProof', { cursussen: stats.aantalCursussen, lessen: stats.aantalLessen })}</span>
      </div>
    </section>
  )
}
