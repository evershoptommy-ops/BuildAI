import { auth } from '@clerk/nextjs/server'
import { createClient } from '@supabase/supabase-js'
import { NextRequest, NextResponse } from 'next/server'
import { cursussen } from '@/data/cursussen'
import { nlDatum } from '@/lib/nlTijd'
import { getCursusToegang } from '@/lib/cursusToegang'
import { getIsAdmin } from '@/lib/isAdmin'
import { rateLimit } from '@/lib/rateLimit'

function adminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } }
  )
}

export async function GET() {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data, error } = await adminClient()
    .from('user_progress')
    .select('lesson_id, module_id, completed_at')
    .eq('user_id', userId)

  if (error) {
    console.error('GET progress error:', JSON.stringify(error))
    return NextResponse.json({ error: 'Voortgang ophalen mislukt' }, { status: 500 })
  }

  const { data: streak } = await adminClient()
    .from('user_streaks')
    .select('current_streak, longest_streak')
    .eq('user_id', userId)
    .single()

  return NextResponse.json({ progress: data, streak })
}

export async function POST(req: NextRequest) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  if (!rateLimit(`progress:${userId}`, 60, 60_000)) {
    return NextResponse.json({ error: 'Te veel verzoeken' }, { status: 429 })
  }

  let slug: unknown, nummer: unknown
  try {
    ;({ slug, nummer } = await req.json())
  } catch {
    return NextResponse.json({ error: 'Ongeldige aanvraag' }, { status: 400 })
  }

  // Valideer tegen de cursuscatalogus — les-id's zijn "slug:nummer"
  const cursusIndex = cursussen.findIndex(c => c.slug === slug)
  const cursus = cursussen[cursusIndex]
  const les = cursus?.lessen.find(l => l.nummer === Number(nummer))
  if (!cursus || !les) {
    return NextResponse.json({ error: 'Onbekende les' }, { status: 400 })
  }

  // Les 1 is de gratis proefles van elke cursus; de rest vereist eigendom
  // (of admin — zelfde uitzondering als de lespagina). Zonder deze check kan
  // elk gratis account een certificaat claimen (audit K7).
  if (les.nummer !== 1) {
    const toegang = await getCursusToegang(userId)   // Set<string> van slugs
    if (!toegang.has(cursus.slug) && !(await getIsAdmin())) {
      return NextResponse.json({ error: 'Geen toegang tot deze cursus' }, { status: 403 })
    }
  }

  const lessonId = `${cursus.slug}:${les.nummer}`
  const client = adminClient()

  const { error } = await client
    .from('user_progress')
    .upsert(
      { user_id: userId, lesson_id: lessonId, module_id: cursusIndex + 1 },
      { onConflict: 'user_id,lesson_id' }
    )

  if (error) {
    console.error('POST progress error:', error)
    return NextResponse.json({ error: 'Opslaan mislukt' }, { status: 500 })
  }

  // Streak-dagen in Nederlandse tijd, niet UTC — anders telt een les
  // na middernacht (00:00-02:00 NL) nog als de dag ervoor
  const today = nlDatum()
  const yesterday = nlDatum(1)

  const { data: streak } = await client
    .from('user_streaks')
    .select('current_streak, longest_streak, last_activity')
    .eq('user_id', userId)
    .single()

  if (!streak) {
    await client.from('user_streaks').insert({
      user_id: userId, current_streak: 1, last_activity: today, longest_streak: 1
    })
  } else {
    const newStreak = streak.last_activity === yesterday
      ? streak.current_streak + 1
      : streak.last_activity === today
        ? streak.current_streak
        : 1
    await client.from('user_streaks').update({
      current_streak: newStreak,
      last_activity: today,
      longest_streak: Math.max(newStreak, streak.longest_streak),
      updated_at: new Date().toISOString()
    }).eq('user_id', userId)
  }

  return NextResponse.json({ success: true })
}
