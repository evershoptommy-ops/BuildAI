// SERVERCODE. Nooit importeren vanuit een 'use client'-bestand — dit trekt
// @supabase/supabase-js + de service-role key de bundel in.
import { createClient } from '@supabase/supabase-js'
import { cursussen } from '@/data/cursussen'

// ─────────────────────────────────────────────────────────────────────────────
// (b) COMMITMENT — besluiten van de eigenaar. Deze waarden zijn beloftes aan de
//     consument en moeten daadwerkelijk worden nagekomen. Nooit achteraf
//     versoepelen, verhogen of verlengen: dat maakt een eerdere mededeling
//     retroactief onwaar (art. 6:193g BW / Bijlage I punt 7 Rl. 2005/29/EG).
// ─────────────────────────────────────────────────────────────────────────────
export const FOUNDING = {
  /** Aantal unieke kopers dat de founding-prijs krijgt. Klein en echt. */
  cap: 50,

  /** Founding-prijs = de gewone losse cursusprijs, afgeleid uit de datalaag (97). */
  prijsBedrag: cursussen[0].prijs,

  /** Prijs zodra de cap bereikt is. Wordt server-side afgedwongen in /api/checkout. */
  naCapBedrag: 147,

  /**
   * Optionele harde einddatum, formaat YYYY-MM-DD.
   * ⚠️ EIGENAAR INVULLEN of leeg laten. Leeg = we communiceren alléén het aantal
   * ("vanaf aanmelding 51"), geen datum. Een niet-nagekomen datum is de zwaarste
   * variant van de overtreding.
   */
  ingangsdatum: '',

  /** Onder deze vullingsgraad tonen we GEEN balk, alleen tekst. */
  balkDrempel: 0.4,

  /**
   * Hoofdschakelaar. Mag pas op `true` als ALLE drie waar zijn:
   *  1. de cap wordt afgedwongen in src/app/api/checkout/route.ts;
   *  2. `naCapBedrag` (en zo nodig `ingangsdatum`) is een vastgelegd besluit;
   *  3. er staat nergens meer een verzonnen getal (grep op "840").
   * Zolang dit false is rendert FoundingMemberBanner niets en verandert
   * /api/checkout de prijs niet.
   */
  actief: false,
} as const

// ─────────────────────────────────────────────────────────────────────────────
// (a) GEMETEN — uitsluitend uit de database. Geen enkel getal hieronder mag ooit
//     een literal in deze file worden.
// ─────────────────────────────────────────────────────────────────────────────
const CACHE_MS = 60_000       // sluit aan op de copy "wordt elke minuut bijgewerkt"
const FOUT_CACHE_MS = 10_000  // korte cache bij fouten, voorkomt hameren
let cache: { waarde: number | null; tot: number } | null = null

/**
 * Aantal unieke kopers (PERSONEN, niet aankooprijen — de copy spreekt over leden).
 * Retourneert `null` als de query mislukt. NOOIT 0 teruggeven bij een fout:
 * 0 zou "nog 50 van 50 plekken" renderen en dat is dan een onware mededeling.
 */
export async function foundingAantal(): Promise<number | null> {
  const nu = Date.now()
  if (cache && cache.tot > nu) return cache.waarde
  try {
    const db = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      { auth: { persistSession: false } }
    )
    const { data, error } = await db
      .from('user_purchases')
      .select('user_id')
      .limit(5000)

    if (error || !data) {
      cache = { waarde: null, tot: nu + FOUT_CACHE_MS }
      return null
    }
    const aantal = new Set(data.map(r => r.user_id as string)).size
    cache = { waarde: aantal, tot: nu + CACHE_MS }
    return aantal
  } catch {
    cache = { waarde: null, tot: nu + FOUT_CACHE_MS }
    return null
  }
}
