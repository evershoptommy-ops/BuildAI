import { createClient } from '@supabase/supabase-js'
import { cursussen, bundels } from '@/data/cursussen'

// Bepaalt tot welke cursussen een gebruiker toegang heeft op basis van
// zijn aankopen: losse cursus, track-bundel, alles-in-één of legacy premium.
export async function getCursusToegang(userId: string): Promise<Set<string>> {
  const client = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } }
  )

  const { data } = await client
    .from('user_purchases')
    .select('product')
    .eq('user_id', userId)

  const producten = new Set((data ?? []).map(p => p.product as string))
  const toegang = new Set<string>()

  // Legacy premium (€197 alle modules) en alles-in-één geven alles
  if (producten.has('premium') || producten.has('bundel-alles-in-een')) {
    cursussen.forEach(c => toegang.add(c.slug))
    return toegang
  }

  for (const bundel of bundels) {
    if (producten.has(bundel.id)) {
      bundel.cursusSlugs.forEach(s => toegang.add(s))
    }
  }
  for (const cursus of cursussen) {
    if (producten.has(cursus.slug)) toegang.add(cursus.slug)
  }

  return toegang
}
