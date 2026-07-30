'use client'

import { useState } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { CONSENT_COOKIE } from '@/lib/consent'
import { Link } from '@/i18n/navigation'
import { cursussenVoorLocale } from '@/data/cursussen-en'

export default function Footer() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const t = useTranslations('Contact')
  const f = useTranslations('Footer')
  const locale = useLocale()

  const uitgelicht = ['eerste-ai-tool', 'n8n-automation', 'vibe-coding', 'ai-bureau']
  const cursusLinks = cursussenVoorLocale(locale).filter(c => uitgelicht.includes(c.slug))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setStatus('sending')
    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, message, locale }),
    })
    if (res.ok) {
      setStatus('sent')
      setName(''); setEmail(''); setMessage('')
    } else {
      setStatus('error')
    }
  }

  const linkStijl: React.CSSProperties = { color: '#9ca3af', fontSize: 14, textDecoration: 'none', padding: '4px 0', display: 'inline-block' }

  return (
    <>
      {/* Contact sectie */}
      <section style={{ borderTop: '1px solid #1e1e30', background: '#111118' }} className="px-5 sm:px-8 md:px-12 py-14 md:py-20">
        <div className="max-w-2xl mx-auto text-center">
          <div style={{ color: '#a855f7', fontSize: 13, fontWeight: 600, marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.1em' }}>{t('eyebrow')}</div>
          <h2 className="text-2xl md:text-3xl font-bold mb-2">{t('titel')}</h2>
          <p style={{ color: '#6b7280', fontSize: 15, marginBottom: 32 }}>{t('subtekst')}</p>

          {status === 'sent' ? (
            <div style={{ background: 'rgba(168,85,247,0.1)', border: '1px solid rgba(168,85,247,0.3)', borderRadius: 14, padding: '24px 28px', color: '#c4b5fd' }}>
              {t('verzonden')}
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14, textAlign: 'left' }}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="contact-naam" style={{ fontSize: 13, color: '#9ca3af', display: 'block', marginBottom: 6 }}>{t('naamLabel')}</label>
                  <input
                    id="contact-naam"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder={t('naamPlaceholder')}
                    required
                    maxLength={100}
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" style={{ fontSize: 13, color: '#9ca3af', display: 'block', marginBottom: 6 }}>{t('emailLabel')}</label>
                  <input
                    id="contact-email"
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder={t('emailPlaceholder')}
                    required
                    maxLength={200}
                    style={inputStyle}
                  />
                </div>
              </div>
              <div>
                <label htmlFor="contact-bericht" style={{ fontSize: 13, color: '#9ca3af', display: 'block', marginBottom: 6 }}>{t('berichtLabel')}</label>
                <textarea
                  id="contact-bericht"
                  value={message}
                  onChange={e => setMessage(e.target.value)}
                  placeholder={t('berichtPlaceholder')}
                  required
                  rows={4}
                  maxLength={5000}
                  style={{ ...inputStyle, resize: 'vertical' }}
                />
              </div>
              {status === 'error' && (
                <p style={{ color: '#f87171', fontSize: 13 }}>{t('fout')}</p>
              )}
              <button
                type="submit"
                disabled={status === 'sending'}
                style={{ background: '#7c3aed', border: 'none', color: '#fff', borderRadius: 10, padding: '13px 28px', fontSize: 15, fontWeight: 600, cursor: status === 'sending' ? 'not-allowed' : 'pointer', opacity: status === 'sending' ? 0.7 : 1, alignSelf: 'flex-start' }}
              >
                {status === 'sending' ? t('bezig') : t('verstuur')}
              </button>
            </form>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer style={{ borderTop: '1px solid #1e1e30', background: '#0a0a0f' }} className="px-5 sm:px-8 md:px-12 pt-12 pb-6">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-10 mb-10">

            {/* Kolom 1 */}
            <div>
              <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 12 }}>
                <span style={{ color: '#a855f7' }}>✦</span> <span style={{ color: '#a855f7' }}>Clavify</span>
              </div>
              <p style={{ color: '#6b7280', fontSize: 13, lineHeight: 1.7 }}>
                {f('tagline')}
              </p>
            </div>

            {/* Kolom 2 */}
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 14 }}>{f('cursussenKop')}</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <Link href="/cursussen" style={linkStijl}>{f('alleCursussen')}</Link>
                {cursusLinks.map(c => (
                  <Link key={c.slug} href={`/cursussen/${c.slug}`} style={linkStijl}>{c.titel}</Link>
                ))}
              </div>
            </div>

            {/* Kolom 3 */}
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 14 }}>{f('supportKop')}</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <Link href="/#faq" style={linkStijl}>{f('faq')}</Link>
                <a href="mailto:support@clavify.io" style={linkStijl}>support@clavify.io</a>
                <Link href="/privacy" style={linkStijl}>{f('privacy')}</Link>
                <Link href="/voorwaarden" style={linkStijl}>{f('voorwaarden')}</Link>
                <Link href="/cookiebeleid" style={linkStijl}>{f('cookies')}</Link>
                {/* Toestemming intrekken moet even eenvoudig zijn als geven (AVG art. 7 lid 3).
                    Herladen is bewust: al geïnjecteerde GA/Meta-scripts verdwijnen pas dan. */}
                <button
                  type="button"
                  style={{ ...linkStijl, background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', font: 'inherit', fontSize: 14, minHeight: 44, padding: 0 }}
                  onClick={() => {
                    try { localStorage.removeItem(CONSENT_COOKIE) } catch {}
                    document.cookie = `${CONSENT_COOKIE}=; path=/; max-age=0; SameSite=Lax`
                    window.location.reload()
                  }}
                >
                  {f('cookievoorkeuren')}
                </button>
              </div>
            </div>
          </div>

          {/* Onderbalk */}
          <div style={{ borderTop: '1px solid #1e1e30', paddingTop: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 10 }}>
              <span style={{ color: '#6b7280', fontSize: 13 }}>{f('copyright')}</span>
              <div style={{ display: 'flex', gap: 20, alignItems: 'center' }}>
                <span style={{ color: '#6b7280', fontSize: 13, display: 'flex', alignItems: 'center', gap: 5 }}>
                  {f('stripe')}
                </span>
                <span style={{ color: '#6b7280', fontSize: 13, display: 'flex', alignItems: 'center', gap: 5 }}>
                  {f('garantie')}
                </span>
              </div>
            </div>
            {/* Wettelijk verplichte bedrijfsgegevens */}
            <p style={{ color: '#6b7280', fontSize: 12, margin: 0, lineHeight: 1.6 }}>
              {f('bedrijfsgegevens')}
            </p>
          </div>
        </div>
      </footer>
    </>
  )
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  background: '#16161f',
  border: '1px solid #2a2a3a',
  borderRadius: 10,
  padding: '11px 14px',
  fontSize: 16, // <16px laat iOS Safari inzoomen bij focus
  color: '#e5e7eb',
  outline: 'none',
}
