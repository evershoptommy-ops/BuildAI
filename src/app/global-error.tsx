'use client'

// Vangnet voor fouten in de root-layout zelf — moet een eigen <html> renderen.
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="nl">
      <body style={{ margin: 0, background: '#0a0a0f', color: '#e5e7eb', fontFamily: 'system-ui, sans-serif', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
        <div style={{ maxWidth: 440, textAlign: 'center' }}>
          <div style={{ fontSize: 44, marginBottom: 20 }}>⚡</div>
          <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 12 }}>Er ging iets mis</h1>
          <p style={{ color: '#9ca3af', fontSize: 15, lineHeight: 1.7, marginBottom: 28 }}>
            De site kon niet geladen worden. Probeer het opnieuw — blijft het misgaan, mail dan naar{' '}
            <a href="mailto:support@clavify.io" style={{ color: '#a855f7' }}>support@clavify.io</a>.
          </p>
          <button
            onClick={reset}
            style={{ background: '#7c3aed', border: 'none', color: '#fff', borderRadius: 12, padding: '13px 32px', fontSize: 15, fontWeight: 600, cursor: 'pointer' }}
          >
            Probeer opnieuw
          </button>
        </div>
      </body>
    </html>
  )
}
