import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { auth } from '@clerk/nextjs/server'
import { rateLimit, clientIp } from '@/lib/rateLimit'

function adminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } }
  )
}

export async function POST(req: NextRequest) {
  try {
    // Publiek endpoint dat met de service-role key schrijft. De client pingt
    // elke 30 s per pad, dus 60/min per IP is ruim (audit G12).
    if (!rateLimit(`beacon:${clientIp(req)}`, 60, 60_000)) {
      return NextResponse.json({ ok: false }, { status: 429 })
    }

    const { session_id, path } = await req.json()
    // Strikte validatie: dit is een publiek endpoint
    if (
      typeof session_id !== 'string' || session_id.length < 8 || session_id.length > 64 ||
      typeof path !== 'string' || path.length > 200 || !path.startsWith('/')
    ) {
      return NextResponse.json({ ok: false }, { status: 400 })
    }
    // user_id komt UITSLUITEND uit de sessie — nooit uit de body, anders kan
    // iedereen pageviews aan een willekeurige gebruiker toeschrijven.
    const { userId } = await auth()
    const uid = userId ?? null

    const db = adminClient()
    const nu = new Date().toISOString()

    // page_views heeft géén unique constraint op (session_id, path), dus geen
    // upsert. Eén rij per (session_id, path): eerst last_seen updaten, en alleen
    // invoegen als die combinatie nog niet bestaat.
    const velden: { last_seen: string; user_id?: string } = { last_seen: nu }
    if (uid) velden.user_id = uid
    const { data: bijgewerkt } = await db
      .from('page_views')
      .update(velden)
      .eq('session_id', session_id)
      .eq('path', path)
      .select('id')

    if (!bijgewerkt || bijgewerkt.length === 0) {
      const nieuw: { session_id: string; path: string; last_seen: string; user_id?: string } = { session_id, path, last_seen: nu }
      if (uid) nieuw.user_id = uid
      await db.from('page_views').insert(nieuw)
    }

    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 })
  }
}
