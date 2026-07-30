// Server-side Klaviyo-koppeling. Praat rechtstreeks met de Klaviyo API
// (geen SDK-dependency). Alle functies zijn "best effort": faalt Klaviyo, dan
// loggen we en gaan we door — marketing mag nooit een kernproces breken.

const BASE = 'https://a.klaviyo.com/api'
const REVISION = '2024-10-15'

export const LIJST = {
  GRATIS: 'Clavify — Gratis Gebruikers',
  BETAALD: 'Clavify — Betaalde Gebruikers',
} as const

export function klaviyoActief(): boolean {
  return Boolean(process.env.KLAVIYO_API_KEY)
}

function headers() {
  return {
    Authorization: `Klaviyo-API-Key ${process.env.KLAVIYO_API_KEY}`,
    revision: REVISION,
    'Content-Type': 'application/json',
    accept: 'application/json',
  }
}

// Lijst-id's cachen per serverless-instance, zodat we niet elke keer opnieuw
// hoeven op te zoeken.
const lijstCache = new Map<string, string>()

// Vindt een lijst op naam of maakt hem aan. Retourneert het lijst-id.
export async function vindOfMaakLijst(naam: string): Promise<string | null> {
  const gecached = lijstCache.get(naam)
  if (gecached) return gecached

  try {
    const filter = encodeURIComponent(`equals(name,"${naam}")`)
    const zoek = await fetch(`${BASE}/lists/?filter=${filter}`, { headers: headers() })
    if (zoek.ok) {
      const d = await zoek.json()
      if (d.data?.length) {
        lijstCache.set(naam, d.data[0].id)
        return d.data[0].id
      }
    }

    const body = { data: { type: 'list', attributes: { name: naam } } }
    const maak = await fetch(`${BASE}/lists/`, { method: 'POST', headers: headers(), body: JSON.stringify(body) })
    if (maak.status === 201) {
      const d = await maak.json()
      lijstCache.set(naam, d.data.id)
      return d.data.id
    }
    console.error('Klaviyo vindOfMaakLijst:', maak.status, await maak.text())
  } catch (e) {
    console.error('Klaviyo vindOfMaakLijst fout:', e instanceof Error ? e.message : e)
  }
  return null
}

interface ProfielInput {
  voornaam?: string | null
  achternaam?: string | null
  properties?: Record<string, unknown>
}

// Maakt of werkt een profiel bij op e-mail. Retourneert het profiel-id.
export async function upsertProfiel(email: string, input: ProfielInput): Promise<string | null> {
  const attributes: Record<string, unknown> = { email }
  if (input.voornaam) attributes.first_name = input.voornaam
  if (input.achternaam) attributes.last_name = input.achternaam
  if (input.properties) attributes.properties = input.properties

  try {
    const res = await fetch(`${BASE}/profiles/`, {
      method: 'POST',
      headers: headers(),
      body: JSON.stringify({ data: { type: 'profile', attributes } }),
    })
    if (res.status === 201) {
      const d = await res.json()
      return d.data.id as string
    }
    // Bestaat al → id uit de fout halen en bijwerken (PATCH).
    if (res.status === 409) {
      const err = await res.json()
      const id: string | undefined = err?.errors?.[0]?.meta?.duplicate_profile_id
      if (!id) return null
      const patchAttr = { ...attributes }
      delete patchAttr.email // e-mail is de identifier, niet muteren
      await fetch(`${BASE}/profiles/${id}/`, {
        method: 'PATCH',
        headers: headers(),
        body: JSON.stringify({ data: { type: 'profile', id, attributes: patchAttr } }),
      })
      return id
    }
    console.error('Klaviyo upsertProfiel:', res.status, await res.text())
  } catch (e) {
    console.error('Klaviyo upsertProfiel fout:', e instanceof Error ? e.message : e)
  }
  return null
}

// Voegt een profiel toe aan een lijst (idempotent).
export async function voegToeAanLijst(lijstId: string, profielId: string): Promise<void> {
  try {
    const res = await fetch(`${BASE}/lists/${lijstId}/relationships/profiles/`, {
      method: 'POST',
      headers: headers(),
      body: JSON.stringify({ data: [{ type: 'profile', id: profielId }] }),
    })
    if (res.status !== 204 && res.status !== 200) {
      console.error('Klaviyo voegToeAanLijst:', res.status, await res.text())
    }
  } catch (e) {
    console.error('Klaviyo voegToeAanLijst fout:', e instanceof Error ? e.message : e)
  }
}

// Haalt een profiel van een lijst (bv. gratis → betaald verplaatsen).
export async function verwijderUitLijst(lijstId: string, profielId: string): Promise<void> {
  try {
    const res = await fetch(`${BASE}/lists/${lijstId}/relationships/profiles/`, {
      method: 'DELETE',
      headers: headers(),
      body: JSON.stringify({ data: [{ type: 'profile', id: profielId }] }),
    })
    if (res.status !== 204) {
      console.error('Klaviyo verwijderUitLijst:', res.status, await res.text())
    }
  } catch (e) {
    console.error('Klaviyo verwijderUitLijst fout:', e instanceof Error ? e.message : e)
  }
}

// Verstuurt een event (bv. Placed Order, Started Checkout). Klaviyo maakt het
// profiel en de metric automatisch aan als ze nog niet bestaan.
export async function stuurEvent(opts: {
  email: string
  metric: string
  properties?: Record<string, unknown>
  value?: number
  uniqueId?: string
}): Promise<void> {
  if (!klaviyoActief()) return
  try {
    const attributes: Record<string, unknown> = {
      metric: { data: { type: 'metric', attributes: { name: opts.metric } } },
      profile: { data: { type: 'profile', attributes: { email: opts.email } } },
      properties: opts.properties ?? {},
      time: new Date().toISOString(),
    }
    if (typeof opts.value === 'number') attributes.value = opts.value
    if (opts.uniqueId) attributes.unique_id = opts.uniqueId

    const res = await fetch(`${BASE}/events/`, {
      method: 'POST',
      headers: headers(),
      body: JSON.stringify({ data: { type: 'event', attributes } }),
    })
    if (res.status !== 202) {
      console.error('Klaviyo stuurEvent:', res.status, await res.text())
    }
  } catch (e) {
    console.error('Klaviyo stuurEvent fout:', e instanceof Error ? e.message : e)
  }
}
