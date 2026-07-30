'use client'

import { useEffect, useState, useCallback } from 'react'
import { BookOpen, User, RefreshCw, CreditCard } from 'lucide-react'
import { valutaSymbool, isValuta } from '@/lib/valuta'

function bedragMetSymbool(bedrag: number, valuta?: string): string {
  const up = (valuta ?? 'EUR').toUpperCase()
  const symbool = isValuta(up) ? valutaSymbool(up) : `${up} `
  return `${symbool}${(bedrag / 100).toFixed(0)}`
}

interface LiveGebruiker {
  naam: string
  email: string
  locatie: string
  cursus: string | null
  in_les: boolean
  last_seen: string
}

interface Betalend {
  naam: string
  email: string
  product: string
  bedrag: number
  valuta?: string
  minuten_geleden: number
}

function geledenTekst(iso: string): string {
  const sec = Math.round((Date.now() - new Date(iso).getTime()) / 1000)
  if (sec < 60) return 'nu actief'
  return `${Math.round(sec / 60)} min geleden`
}

export default function LiveUsersView() {
  const [gebruikers, setGebruikers] = useState<LiveGebruiker[]>([])
  const [betalend, setBetalend] = useState<Betalend[]>([])
  const [status, setStatus] = useState<'laden' | 'klaar' | 'fout'>('laden')
  const [ververst, setVerverst] = useState<Date | null>(null)

  const laad = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/live-users', { cache: 'no-store' })
      if (!res.ok) { setStatus('fout'); return }
      const data = await res.json()
      setGebruikers(data.gebruikers ?? [])
      setBetalend(data.betalend ?? [])
      setStatus('klaar')
      setVerverst(new Date())
    } catch {
      setStatus('fout')
    }
  }, [])

  // Elke 12 seconden verversen — een echte live-weergave.
  useEffect(() => {
    laad()
    const id = setInterval(laad, 12_000)
    return () => clearInterval(id)
  }, [laad])

  const inLes = gebruikers.filter(g => g.in_les).length

  return (
    <div style={{ minHeight: '100vh', background: '#0a0a0f', color: '#e5e7eb', padding: '24px' }}>
      <div style={{ maxWidth: 720, margin: '0 auto' }}>

        {/* Header */}
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#22c55e', boxShadow: '0 0 10px #22c55e' }} />
            <div>
              <h1 className="text-xl font-bold">Live in de cursussen</h1>
              <div style={{ fontSize: 12, color: '#6b7280' }}>
                {ververst ? `Laatst ververst ${ververst.toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit', second: '2-digit' })} · ververst elke 12s` : 'Laden…'}
              </div>
              <div style={{ fontSize: 11, color: '#4b5563', marginTop: 2 }}>
                Exclusief bezoekers zonder analytics-toestemming (cookiebanner)
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <a href="/admin" style={{ fontSize: 13, color: '#a855f7', textDecoration: 'none' }}>← Dashboard</a>
            <button onClick={laad} style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#1e1e30', border: '1px solid #2a2a40', color: '#d1d5db', borderRadius: 8, padding: '6px 12px', fontSize: 13, cursor: 'pointer' }}>
              <RefreshCw size={13} /> Ververs
            </button>
          </div>
        </div>

        {/* Tellers */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          <div style={{ background: '#0d1117', border: '1px solid #1a2a1a', borderRadius: 14, padding: '18px 20px' }}>
            <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 6 }}>Online nu</div>
            <div className="text-3xl font-bold" style={{ color: '#22c55e' }}>{gebruikers.length}</div>
          </div>
          <div style={{ background: '#0d0d18', border: '1px solid #1a1a2a', borderRadius: 14, padding: '18px 20px' }}>
            <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 6 }}>In een les</div>
            <div className="text-3xl font-bold" style={{ color: '#a855f7' }}>{inLes}</div>
          </div>
          <div style={{ background: '#14110a', border: '1px solid #2a2410', borderRadius: 14, padding: '18px 20px' }}>
            <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 6 }}>Aan het betalen</div>
            <div className="text-3xl font-bold" style={{ color: '#fbbf24' }}>{betalend.length}</div>
          </div>
        </div>

        {/* Aan het betalen */}
        {betalend.length > 0 && (
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-2" style={{ fontSize: 13, color: '#fbbf24' }}>
              <CreditCard size={15} /> Nu aan het afrekenen
            </div>
            <div className="flex flex-col gap-2">
              {betalend.map((b, i) => (
                <div key={i} className="flex items-center gap-3" style={{ background: '#14110a', border: '1px solid #2a2410', borderRadius: 12, padding: '14px 16px' }}>
                  <div style={{ width: 38, height: 38, borderRadius: '50%', background: '#fbbf2422', border: '1px solid #fbbf2455', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: '#fbbf24' }}>
                    <CreditCard size={17} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold truncate">{b.naam}</div>
                    <div style={{ fontSize: 12, color: '#9ca3af' }} className="truncate">{b.email}</div>
                  </div>
                  <div className="text-right">
                    <div style={{ fontSize: 13, color: '#fcd34d' }} className="truncate">{b.product}</div>
                    <div style={{ fontSize: 11, color: '#6b7280' }}>
                      {bedragMetSymbool(b.bedrag, b.valuta)} · {b.minuten_geleden === 0 ? 'net gestart' : `${b.minuten_geleden} min bezig`}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Lijst */}
        {status === 'fout' && <div style={{ color: '#f87171', fontSize: 14 }}>Kon de live-gegevens niet laden.</div>}
        {status !== 'fout' && gebruikers.length === 0 && (
          <div style={{ background: '#111118', border: '1px solid #1e1e30', borderRadius: 14, padding: '32px', textAlign: 'center', color: '#6b7280' }}>
            Er is nu niemand ingelogd actief. Zodra iemand een cursus opent, verschijnt hij hier.
          </div>
        )}

        <div className="flex flex-col gap-2">
          {gebruikers.map((g, i) => (
            <div key={i} className="flex items-center gap-3" style={{ background: '#111118', border: `1px solid ${g.in_les ? '#3b2a5c' : '#1e1e30'}`, borderRadius: 12, padding: '14px 16px' }}>
              <div style={{ width: 38, height: 38, borderRadius: '50%', background: g.in_les ? '#7c3aed22' : '#1e1e30', border: `1px solid ${g.in_les ? '#7c3aed55' : '#2a2a40'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: g.in_les ? '#a855f7' : '#6b7280' }}>
                {g.in_les ? <BookOpen size={17} /> : <User size={17} />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold truncate">{g.naam}</div>
                <div style={{ fontSize: 12, color: '#9ca3af' }} className="truncate">{g.email}</div>
              </div>
              <div className="text-right" style={{ minWidth: 0 }}>
                <div style={{ fontSize: 13, color: g.in_les ? '#c4b5fd' : '#9ca3af' }} className="truncate">
                  {g.cursus ? `${g.cursus} · ${g.locatie}` : g.locatie}
                </div>
                <div style={{ fontSize: 11, color: '#6b7280' }}>{geledenTekst(g.last_seen)}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
