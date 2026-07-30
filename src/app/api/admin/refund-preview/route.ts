import { NextResponse } from 'next/server'
import { getIsAdmin } from '@/lib/isAdmin'
import { stuurRefundMail } from '@/lib/refundMail'

export const dynamic = 'force-dynamic'

// GET /api/admin/refund-preview[?locale=en&to=...]  — stuurt één voorbeeld van
// de terugbetaal-mail (zelfde template als de echte). Alleen voor ingelogde
// admins. Handig om de opmaak te bekijken zonder een echte refund te doen.
export async function GET(req: Request) {
  if (!(await getIsAdmin())) {
    return NextResponse.json({ error: 'Geen toegang', code: 'forbidden' }, { status: 403 })
  }

  const params = new URL(req.url).searchParams
  const locale = params.get('locale') === 'en' ? 'en' : 'nl'
  const ontvanger = params.get('to')?.trim() || 'clavify.io@gmail.com'

  try {
    await stuurRefundMail(ontvanger, locale, 'Bouw je eerste AI-tool', 9700, 'Tommy')
  } catch (e) {
    return NextResponse.json({ error: 'Versturen mislukt', detail: e instanceof Error ? e.message : String(e) }, { status: 502 })
  }

  return NextResponse.json({ ok: true, verstuurd_naar: ontvanger, taal: locale })
}
