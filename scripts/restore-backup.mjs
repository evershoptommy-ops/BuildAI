// Zet een nachtelijke back-up (JSON, verstuurd door /api/cron/backup) terug in
// Supabase. Upsert op de unieke sleutels, dus veilig om opnieuw te draaien —
// bestaande rijen worden bijgewerkt, niet gedupliceerd.
//
// Gebruik:
//   node scripts/restore-backup.mjs clavify-backup-2026-07-09.json
//   node scripts/restore-backup.mjs pad/naar/backup.json --dry-run   # alleen tellen
//
// Vereist: NEXT_PUBLIC_SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY in .env.local

import fs from 'node:fs/promises'
import { createClient } from '@supabase/supabase-js'

// Unieke sleutel per tabel — bepaalt waarop upsert samenvoegt.
const ONCONFLICT = {
  user_purchases: 'user_id,product',
  user_progress: 'user_id,lesson_id',
  user_streaks: 'user_id',
}

async function laadEnv() {
  if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) return
  const inhoud = await fs.readFile('.env.local', 'utf-8')
  for (const sleutel of ['NEXT_PUBLIC_SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY']) {
    if (process.env[sleutel]) continue
    const regel = inhoud.split('\n').find(r => r.startsWith(`${sleutel}=`))
    if (!regel) throw new Error(`${sleutel} niet gevonden in .env.local`)
    process.env[sleutel] = regel.slice(regel.indexOf('=') + 1).trim()
  }
}

async function main() {
  const bestand = process.argv[2]
  const dryRun = process.argv.includes('--dry-run')
  if (!bestand) {
    console.error('Geef het back-upbestand op: node scripts/restore-backup.mjs <bestand.json>')
    process.exit(1)
  }

  await laadEnv()
  const snapshot = JSON.parse(await fs.readFile(bestand, 'utf-8'))
  if (!snapshot.tables) throw new Error('Ongeldig back-upbestand: geen "tables"')

  console.log(`Back-up van ${snapshot.exported_at}${dryRun ? ' (dry-run)' : ''}`)
  const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false },
  })

  for (const [tabel, rijen] of Object.entries(snapshot.tables)) {
    const onConflict = ONCONFLICT[tabel]
    if (!onConflict) {
      console.warn(`Onbekende tabel "${tabel}" overgeslagen`)
      continue
    }
    if (!Array.isArray(rijen) || rijen.length === 0) {
      console.log(`${tabel}: 0 rijen`)
      continue
    }
    if (dryRun) {
      console.log(`${tabel}: ${rijen.length} rijen (zou upserten)`)
      continue
    }
    // In blokken upserten om payload-limieten te vermijden.
    const blok = 500
    for (let i = 0; i < rijen.length; i += blok) {
      const { error } = await db.from(tabel).upsert(rijen.slice(i, i + blok), { onConflict })
      if (error) throw new Error(`${tabel}: ${error.message}`)
    }
    console.log(`${tabel}: ${rijen.length} rijen teruggezet`)
  }
  console.log('Klaar.')
}

main().catch(e => {
  console.error('Herstel mislukt:', e.message)
  process.exit(1)
})
