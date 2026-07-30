import { createClient } from '@supabase/supabase-js'
import { cursussen, type Cursus } from '@/data/cursussen'
import { nlDatum } from '@/lib/nlTijd'

export interface CursusVoortgang {
  cursus: Cursus
  voltooid: number
  totaal: number
  pct: number
  afgerond: boolean
  laatsteActiviteit: string | null
  volgendeLes: number // eerste niet-voltooide les (of 1)
}

// Les-id's in user_progress hebben het formaat "slug:nummer"
export function parseLesId(lessonId: string): { slug: string; nummer: number } | null {
  const i = lessonId.lastIndexOf(':')
  if (i === -1) return null
  const nummer = Number(lessonId.slice(i + 1))
  if (!Number.isInteger(nummer)) return null
  return { slug: lessonId.slice(0, i), nummer }
}

export async function getVoortgang(userId: string) {
  const client = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } }
  )

  const [{ data: rows }, { data: streakRij }] = await Promise.all([
    client.from('user_progress').select('lesson_id, completed_at').eq('user_id', userId),
    client.from('user_streaks').select('current_streak, longest_streak, last_activity').eq('user_id', userId).maybeSingle(),
  ])

  // Een streak is alleen nog geldig als de laatste activiteit vandaag of
  // gisteren was — anders is hij gebroken en tonen we 0 (de databasewaarde
  // wordt pas bij de volgende voltooide les bijgewerkt)
  const streakGeldig = streakRij?.last_activity === nlDatum() || streakRij?.last_activity === nlDatum(1)
  const streak = {
    current_streak: streakGeldig ? (streakRij?.current_streak ?? 0) : 0,
    longest_streak: streakRij?.longest_streak ?? 0,
    vandaagActief: streakRij?.last_activity === nlDatum(),
  }

  const voltooidPerCursus = new Map<string, Set<number>>()
  const laatstePerCursus = new Map<string, string>()
  for (const row of rows ?? []) {
    const parsed = parseLesId(row.lesson_id)
    if (!parsed) continue // oude module-rijen negeren
    if (!voltooidPerCursus.has(parsed.slug)) voltooidPerCursus.set(parsed.slug, new Set())
    voltooidPerCursus.get(parsed.slug)!.add(parsed.nummer)
    const bestaand = laatstePerCursus.get(parsed.slug)
    if (row.completed_at && (!bestaand || row.completed_at > bestaand)) {
      laatstePerCursus.set(parsed.slug, row.completed_at)
    }
  }

  const perCursus: CursusVoortgang[] = cursussen.map(cursus => {
    const voltooideNummers = voltooidPerCursus.get(cursus.slug) ?? new Set<number>()
    const voltooid = cursus.lessen.filter(l => voltooideNummers.has(l.nummer)).length
    const volgende = cursus.lessen.find(l => !voltooideNummers.has(l.nummer))
    return {
      cursus,
      voltooid,
      totaal: cursus.lessen.length,
      pct: Math.round((voltooid / cursus.lessen.length) * 100),
      afgerond: voltooid === cursus.lessen.length,
      laatsteActiviteit: laatstePerCursus.get(cursus.slug) ?? null,
      volgendeLes: volgende?.nummer ?? 1,
    }
  })

  const totaalVoltooid = perCursus.reduce((s, c) => s + c.voltooid, 0)
  const cursussenAfgerond = perCursus.filter(c => c.afgerond).length

  // "Actieve" cursus: meest recente activiteit die nog niet af is
  const actief = perCursus
    .filter(c => c.voltooid > 0 && !c.afgerond)
    .sort((a, b) => (b.laatsteActiviteit ?? '').localeCompare(a.laatsteActiviteit ?? ''))[0] ?? null

  return {
    perCursus,
    totaalVoltooid,
    cursussenAfgerond,
    actief,
    streak,
    voltooidPerCursus,
  }
}
