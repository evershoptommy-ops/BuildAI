import { NextResponse } from 'next/server'
import { clerkClient } from '@clerk/nextjs/server'
import { checkAdminKey, adminClient, jsonFout } from '@/lib/adminApi'

// GET /api/admin/stats — geaggregeerde cijfers: gebruikers, aankopen, omzet.
export async function GET(req: Request) {
  const fout = checkAdminKey(req)
  if (fout) return fout

  try {
    const db = adminClient()
    const clerk = await clerkClient()

    const [gebruikersTotaal, { data: aankopen, count: aankoopCount }] = await Promise.all([
      clerk.users.getCount(),
      db.from('user_purchases').select('*', { count: 'exact' }),
    ])

    const rijen = aankopen ?? []

    // Omzet per valuta — £/$/€ zijn verschillende eenheden en mag je niet
    // optellen. Bedragen staan in de kleinste eenheid (centen/pence).
    const omzetPerValutaMinor: Record<string, number> = {}
    for (const r of rijen) {
      const cur = ((r.valuta as string | undefined) ?? 'EUR').toUpperCase()
      omzetPerValutaMinor[cur] = (omzetPerValutaMinor[cur] ?? 0) + (r.amount ?? 0)
    }
    const omzetPerValuta: Record<string, number> = {}
    for (const [cur, minor] of Object.entries(omzetPerValutaMinor)) {
      omzetPerValuta[cur] = Math.round(minor) / 100
    }

    const perProduct: Record<string, number> = {}
    for (const r of rijen) perProduct[r.product] = (perProduct[r.product] ?? 0) + 1

    return NextResponse.json({
      gebruikers: gebruikersTotaal,
      aankopen: aankoopCount ?? rijen.length,
      omzet_per_valuta: omzetPerValuta,
      omzet_eur: omzetPerValuta.EUR ?? 0, // backward compat
      aankopen_per_product: perProduct,
    })
  } catch (e) {
    console.error('Admin-stats mislukt:', e instanceof Error ? e.message : e)
    return jsonFout('Statistieken ophalen mislukt', 'stats_error', 500)
  }
}
