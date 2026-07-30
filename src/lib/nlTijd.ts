// Datum/tijd-helpers in Nederlandse tijd. De server draait op UTC,
// waardoor "vandaag" zonder deze helpers 1-2 uur verschuift — funest
// voor streaks (een les om 00:30 NL telde als de dag ervoor).

const TZ = 'Europe/Amsterdam'

// YYYY-MM-DD in Nederlandse tijd, optioneel n dagen terug
export function nlDatum(dagenTerug = 0): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(new Date(Date.now() - dagenTerug * 86_400_000))
}

// Uur van de dag (0-23) in Nederlandse tijd
export function nlUur(): number {
  return Number(new Intl.DateTimeFormat('en-US', { timeZone: TZ, hour: 'numeric', hour12: false }).format(new Date())) % 24
}

// Weekdag-index in Nederlandse tijd: 0 = maandag … 6 = zondag
export function nlWeekdagIndex(): number {
  const dag = new Intl.DateTimeFormat('en-US', { timeZone: TZ, weekday: 'short' }).format(new Date())
  return ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(dag)
}
