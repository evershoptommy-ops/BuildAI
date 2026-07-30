'use client'

import { useState } from 'react'
import { Search, Mail, Calendar, ShoppingBag, BookOpen, Flame } from 'lucide-react'
import { valutaSymbool, isValuta } from '@/lib/valuta'

// Bedrag (in centen/pence) met het juiste symbool op basis van de valutacode.
function bedragMetSymbool(bedrag: number, valuta?: string): string {
  const up = (valuta ?? 'EUR').toUpperCase()
  const symbool = isValuta(up) ? valutaSymbool(up) : `${up} `
  return `${symbool}${(bedrag / 100).toFixed(0)}`
}

interface Aankoop { product: string; naam: string; bedrag: number; valuta?: string; datum: string; kan_terugbetalen: boolean }
interface Gebruiker {
  id: string
  naam: string
  email: string
  aangemaakt: string
  laatst_actief: string | null
  aankopen: Aankoop[]
  voortgang_per_cursus: Record<string, number>
  totaal_lessen_voltooid: number
  streak: { current_streak: number; longest_streak: number; last_activity: string } | null
}

function datum(iso: string | null): string {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('nl-NL', { day: 'numeric', month: 'short', year: 'numeric' })
}

export default function AdminUserLookup() {
  const [q, setQ] = useState('')
  const [status, setStatus] = useState<'idle' | 'zoeken' | 'klaar' | 'fout'>('idle')
  const [gebruikers, setGebruikers] = useState<Gebruiker[]>([])
  const [bezig, setBezig] = useState<string | null>(null)   // sleutel van de rij die verwerkt wordt
  const [melding, setMelding] = useState<string | null>(null)

  const zoek = async (e: React.FormEvent) => {
    e.preventDefault()
    if (q.trim().length < 2) return
    setStatus('zoeken')
    setMelding(null)
    try {
      const res = await fetch(`/api/admin/lookup?q=${encodeURIComponent(q.trim())}`)
      if (!res.ok) { setStatus('fout'); return }
      const data = await res.json()
      setGebruikers(data.gebruikers ?? [])
      setStatus('klaar')
    } catch {
      setStatus('fout')
    }
  }

  // Verwijder een aankoop uit de weergave na een geslaagde actie.
  const verwijderAankoopUitWeergave = (userId: string, product: string) => {
    setGebruikers(prev => prev.map(g =>
      g.id === userId ? { ...g, aankopen: g.aankopen.filter(a => a.product !== product) } : g
    ))
  }

  const voerActie = async (g: Gebruiker, a: Aankoop, actie: 'refund' | 'revoke') => {
    const bevestiging = actie === 'refund'
      ? `"${a.naam}" terugbetalen aan ${g.naam || g.email}?\n\nDe klant krijgt €${(a.bedrag / 100).toFixed(0)} terug via Stripe en verliest de toegang. Dit kan NIET ongedaan worden gemaakt.`
      : `Toegang tot "${a.naam}" intrekken bij ${g.naam || g.email}?\n\nEr wordt GEEN geld terugbetaald — alleen de toegang vervalt.`
    if (!window.confirm(bevestiging)) return

    const sleutel = `${g.id}:${a.product}:${actie}`
    setBezig(sleutel)
    setMelding(null)
    try {
      const res = await fetch(`/api/admin/${actie}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: g.id, product: a.product }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setMelding(`❌ ${data.error ?? 'Actie mislukt'}`)
        return
      }
      verwijderAankoopUitWeergave(g.id, a.product)
      setMelding(actie === 'refund'
        ? `✅ €${(a.bedrag / 100).toFixed(0)} terugbetaald en toegang tot "${a.naam}" ingetrokken.${data.mail_sent ? ' Klant is per mail geïnformeerd.' : ' (Let op: bevestigingsmail kon niet verstuurd worden.)'}`
        : `✅ Toegang tot "${a.naam}" ingetrokken.`)
    } catch {
      setMelding('❌ Er ging iets mis. Probeer opnieuw.')
    } finally {
      setBezig(null)
    }
  }

  return (
    <div style={{ background: '#111118', border: '1px solid #1e1e30', borderRadius: 16, padding: '22px 24px', marginBottom: 24 }}>
      <div className="text-xs font-semibold uppercase tracking-wider mb-4" style={{ color: '#6b7280' }}>
        Klant opzoeken
      </div>

      <form onSubmit={zoek} className="flex gap-2 mb-4">
        <div className="flex-1 flex items-center gap-2" style={{ background: '#0a0a0f', border: '1px solid #1e1e30', borderRadius: 10, padding: '0 12px' }}>
          <Search size={16} color="#6b7280" />
          <input
            value={q}
            onChange={e => setQ(e.target.value)}
            placeholder="Naam of e-mailadres…"
            style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none', color: '#e5e7eb', fontSize: 14, padding: '10px 0' }}
          />
        </div>
        <button
          type="submit"
          disabled={status === 'zoeken' || q.trim().length < 2}
          style={{ background: '#7c3aed', color: '#fff', border: 'none', borderRadius: 10, padding: '0 20px', fontSize: 14, fontWeight: 600, cursor: 'pointer', opacity: status === 'zoeken' || q.trim().length < 2 ? 0.5 : 1 }}
        >
          {status === 'zoeken' ? 'Zoeken…' : 'Zoek'}
        </button>
      </form>

      {melding && <div style={{ fontSize: 13, marginBottom: 12, color: melding.startsWith('✅') ? '#34d399' : '#f87171' }}>{melding}</div>}
      {status === 'fout' && <div style={{ color: '#f87171', fontSize: 13 }}>Er ging iets mis bij het zoeken.</div>}
      {status === 'klaar' && gebruikers.length === 0 && (
        <div style={{ color: '#6b7280', fontSize: 13 }}>Geen klant gevonden voor &ldquo;{q}&rdquo;.</div>
      )}

      <div className="flex flex-col gap-4">
        {gebruikers.map(g => (
          <div key={g.id} style={{ background: '#0d0d14', border: '1px solid #1e1e30', borderRadius: 12, padding: '18px 20px' }}>
            {/* Kop: naam + e-mail */}
            <div className="flex items-start justify-between mb-3 flex-wrap gap-2">
              <div>
                <div className="text-base font-semibold">{g.naam}</div>
                <div className="flex items-center gap-1.5 mt-0.5" style={{ color: '#9ca3af', fontSize: 13 }}>
                  <Mail size={13} /> {g.email}
                </div>
              </div>
              <div className="text-right" style={{ fontSize: 11, color: '#6b7280' }}>
                <div className="flex items-center gap-1 justify-end"><Calendar size={11} /> Lid sinds {datum(g.aangemaakt)}</div>
                <div className="mt-0.5">Laatst actief: {datum(g.laatst_actief)}</div>
              </div>
            </div>

            {/* Aankopen */}
            <div className="mb-3">
              <div className="flex items-center gap-1.5 mb-2" style={{ fontSize: 12, color: '#6b7280' }}>
                <ShoppingBag size={13} /> Aankopen ({g.aankopen.length})
              </div>
              {g.aankopen.length === 0 && <div style={{ fontSize: 13, color: '#6b7280' }}>Geen actieve aankopen.</div>}
              <div className="flex flex-col gap-2">
                {g.aankopen.map((a, i) => {
                  const refundBezig = bezig === `${g.id}:${a.product}:refund`
                  const revokeBezig = bezig === `${g.id}:${a.product}:revoke`
                  const rijBezig = refundBezig || revokeBezig
                  return (
                    <div key={i} className="flex items-center justify-between flex-wrap gap-2" style={{ fontSize: 13, borderBottom: i < g.aankopen.length - 1 ? '1px solid #16161f' : 'none', paddingBottom: 8 }}>
                      <div className="flex-1 min-w-0">
                        <span style={{ color: '#d1d5db' }}>{a.naam}</span>
                        <span style={{ color: '#6b7280' }}> · {bedragMetSymbool(a.bedrag, a.valuta)} · {datum(a.datum)}</span>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => voerActie(g, a, 'refund')}
                          disabled={rijBezig || !a.kan_terugbetalen}
                          title={a.kan_terugbetalen ? 'Geld terug via Stripe + toegang intrekken' : 'Geen Stripe-betaling gekoppeld'}
                          style={{ background: 'transparent', color: '#f59e0b', border: '1px solid #f59e0b55', borderRadius: 8, padding: '4px 10px', fontSize: 12, fontWeight: 600, cursor: rijBezig || !a.kan_terugbetalen ? 'not-allowed' : 'pointer', opacity: rijBezig || !a.kan_terugbetalen ? 0.4 : 1 }}
                        >
                          {refundBezig ? 'Bezig…' : 'Terugbetalen'}
                        </button>
                        <button
                          onClick={() => voerActie(g, a, 'revoke')}
                          disabled={rijBezig}
                          title="Alleen toegang intrekken (geen geld terug)"
                          style={{ background: 'transparent', color: '#9ca3af', border: '1px solid #ffffff22', borderRadius: 8, padding: '4px 10px', fontSize: 12, fontWeight: 600, cursor: rijBezig ? 'not-allowed' : 'pointer', opacity: rijBezig ? 0.4 : 1 }}
                        >
                          {revokeBezig ? 'Bezig…' : 'Toegang intrekken'}
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Voortgang + streak */}
            <div className="flex flex-wrap gap-4" style={{ fontSize: 12, color: '#9ca3af', borderTop: '1px solid #1e1e30', paddingTop: 12 }}>
              <div className="flex items-center gap-1.5">
                <BookOpen size={13} /> {g.totaal_lessen_voltooid} lessen voltooid
                {Object.keys(g.voortgang_per_cursus).length > 0 && (
                  <span style={{ color: '#6b7280' }}>
                    ({Object.entries(g.voortgang_per_cursus).map(([t, n]) => `${t}: ${n}`).join(', ')})
                  </span>
                )}
              </div>
              {g.streak && (
                <div className="flex items-center gap-1.5">
                  <Flame size={13} color="#fbbf24" /> Streak {g.streak.current_streak}d (langste {g.streak.longest_streak}d)
                </div>
              )}
            </div>

            <div style={{ fontSize: 10, color: '#4b5563', marginTop: 10, fontFamily: 'monospace' }}>{g.id}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
