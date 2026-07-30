import { NextResponse } from 'next/server'
import { getIsAdmin } from '@/lib/isAdmin'
import { adminClient } from '@/lib/adminApi'

export const dynamic = 'force-dynamic'

// POST /api/admin/revoke  { user_id, product }
// Trekt de toegang tot één product in ZONDER terug te betalen.
// Sessie-beveiligd (ingelogde admins). Voor misbruik/fraude.
// (De header-key-variant /api/admin/revoke-access blijft bestaan voor scripts.)

export async function POST(req: Request) {
  if (!(await getIsAdmin())) {
    return NextResponse.json({ error: 'Geen toegang', code: 'forbidden' }, { status: 403 })
  }

  let body: { user_id?: unknown; product?: unknown }
  try { body = await req.json() } catch {
    return NextResponse.json({ error: 'Ongeldige body', code: 'bad_json' }, { status: 400 })
  }
  const userId = typeof body.user_id === 'string' ? body.user_id.trim() : ''
  const product = typeof body.product === 'string' ? body.product.trim() : ''
  if (!userId || !product) {
    return NextResponse.json({ error: 'user_id en product verplicht', code: 'missing_fields' }, { status: 400 })
  }

  const { error, count } = await adminClient()
    .from('user_purchases')
    .delete({ count: 'exact' })
    .eq('user_id', userId)
    .eq('product', product)
  if (error) return NextResponse.json({ error: 'Verwijderen mislukt', code: 'db_error' }, { status: 500 })

  console.log(`Toegang ingetrokken (zonder refund): ${product} voor ${userId}`)
  return NextResponse.json({ ok: true, verwijderd: count ?? 0 })
}
