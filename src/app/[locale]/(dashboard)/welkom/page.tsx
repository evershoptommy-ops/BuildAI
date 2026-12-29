'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { useRouter } from '@/i18n/navigation'
import RegistratieTracker from '@/components/RegistratieTracker'

const emojis = ['👋', '🤖', '🚀']

export default function WelkomPage() {
  const t = useTranslations('Welkom')
  const [step, setStep] = useState(0)
  const router = useRouter()
  const isLast = step === emojis.length - 1

  const titel = t(`s${step + 1}Titel`)
  const tekst = t(`s${step + 1}Tekst`)

  return (
    <div style={{ minHeight: '100vh', background: '#0a0a0f', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <RegistratieTracker />
      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .onboard-card { animation: fadeInUp 0.5s cubic-bezier(0.22,1,0.36,1) both; }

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

      <div className="onboard-card" key={step} style={{ maxWidth: 480, width: '100%', background: '#111118', border: '1px solid #1e1e30', borderRadius: 24, padding: '48px 40px', textAlign: 'center' }}>
        {/* Glow */}
        <div style={{ position: 'absolute', top: '30%', left: '50%', transform: 'translate(-50%,-50%)', width: 400, height: 300, background: 'radial-gradient(ellipse, rgba(124,58,237,0.12) 0%, transparent 70%)', pointerEvents: 'none' }} />

        <div style={{ fontSize: 52, marginBottom: 24 }}>{emojis[step]}</div>

        <h1 className="animated-gradient" style={{ fontSize: 26, fontWeight: 800, marginBottom: 16, lineHeight: 1.3 }}>
          {titel}
        </h1>

        <p style={{ color: '#9ca3af', fontSize: 15, lineHeight: 1.8, marginBottom: 36, whiteSpace: 'pre-line' }}>
          {tekst}
        </p>

        {/* Dots */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginBottom: 32 }}>
          {emojis.map((_, i) => (
            <div key={i} style={{ width: i === step ? 24 : 8, height: 8, borderRadius: 999, background: i === step ? '#a855f7' : '#2a2a3a', transition: 'all 0.3s ease' }} />
          ))}
        </div>

        <button
          onClick={() => isLast ? router.push('/mijn-cursussen') : setStep(s => s + 1)}
          style={{ width: '100%', background: 'linear-gradient(135deg, #7c3aed, #a855f7)', border: 'none', color: '#fff', borderRadius: 12, padding: '14px 28px', fontSize: 16, fontWeight: 600, cursor: 'pointer', transition: 'transform 0.15s, box-shadow 0.15s', boxShadow: '0 4px 20px rgba(124,58,237,0.3)' }}
          onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(-1px)'; (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 8px 30px rgba(124,58,237,0.45)' }}
          onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(0)'; (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 4px 20px rgba(124,58,237,0.3)' }}
        >
          {isLast ? t('start') : t('volgende')}
        </button>

        {step > 0 && (
          <button onClick={() => setStep(s => s - 1)} style={{ background: 'none', border: 'none', color: '#4b5563', fontSize: 13, cursor: 'pointer', marginTop: 16 }}>
            {t('terug')}
          </button>
        )}
      </div>
    </div>
  )
}
