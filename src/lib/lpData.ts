// Gedeelde databron voor beide landingspagina's. Server-only (huidigeValuta
// gebruikt cookies). Alle bedragen lopen door de valuta-laag; nul hardcoded euro.
import { stats, bundels, cursusUren, cursusMinuten } from '@/data/cursussen'
import { cursussenVoorLocale, tracksVoorLocale } from '@/data/cursussen-en'
import { prijs } from '@/lib/valuta'
import { huidigeValuta } from '@/lib/valutaServer'
import { foundingAantal } from '@/lib/foundingMember'

export async function getLpData(locale: string) {
  const valuta = await huidigeValuta()
  const foundingAantalNu = await foundingAantal()
  const cursussen = cursussenVoorLocale(locale)
  const tracks = tracksVoorLocale(locale)

  // De cursus die de LP als instapproduct verkoopt.
  const lpCursus = cursussen.find(c => c.slug === 'eerste-ai-tool') ?? cursussen[0]
  const lpUren = cursusUren(lpCursus)          // 2.6 — nooit duurUren
  const lpMinuten = cursusMinuten(lpCursus)

  const alles = bundels.find(b => b.id === 'bundel-alles-in-een')!

  // Echte besparing van de bundel t.o.v. alle cursussen los. Geen verzonnen
  // "vanaf"-prijs: losTotaalRuw is de som die je daadwerkelijk zou betalen als
  // je ze stuk voor stuk koopt (dat is de prijs die we ook echt rekenen).
  // Het percentage is valuta-onafhankelijk omdat beide bedragen met dezelfde
  // koers schalen.
  const losTotaalRuw = lpCursus.prijs * stats.aantalCursussen
  const besparingRuw = losTotaalRuw - alles.prijs
  const besparingPct = Math.round((besparingRuw / losTotaalRuw) * 100)

  return {
    valuta,
    foundingAantalNu,
    cursussen,
    tracks,
    uitgelicht: cursussen.filter(c => c.uitgelicht),
    lpCursus,
    lpUren,
    lpMinuten,
    stats,
    alles,
    losPrijs: prijs(lpCursus.prijs, valuta),
    losPrijsRuw: lpCursus.prijs,
    allesPrijs: prijs(alles.prijs, valuta),
    losTotaal: prijs(losTotaalRuw, valuta),
    besparing: prijs(besparingRuw, valuta),
    besparingPct,
  }
}

export type LpData = Awaited<ReturnType<typeof getLpData>>
