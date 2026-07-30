import { timingSafeEqual } from 'node:crypto'
import { clerkClient } from '@clerk/nextjs/server'
import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'

// Gedeelde helpers voor de admin-API (/api/admin/*).
// Beveiliging: een geheime sleutel in de x-admin-key header, vergeleken met
// ADMIN_API_KEY. Ontbreekt de env-var, dan is de hele admin-API dicht.

export function adminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } }
  )
}

// Retourneert null als geautoriseerd, anders een 401/403-response.
export function checkAdminKey(req: Request): NextResponse | null {
  const verwacht = process.env.ADMIN_API_KEY
  if (!verwacht) {
    return NextResponse.json({ error: 'Admin-API niet geconfigureerd', code: 'not_configured' }, { status: 503 })
  }
  const gegeven = req.headers.get('x-admin-key')
  if (!gegeven || !gelijkInConstanteTijd(gegeven, verwacht)) {
    return NextResponse.json({ error: 'Forbidden', code: 'forbidden' }, { status: 403 })
  }
  return null
}

// timingSafeEqual eist gelijke lengtes en gooit anders. Eerst de lengte
// vergelijken lekt alleen de sleutellengte, niet de inhoud.
function gelijkInConstanteTijd(a: string, b: string): boolean {
  const ba = Buffer.from(a, 'utf8')
  const bb = Buffer.from(b, 'utf8')
  if (ba.length !== bb.length) return false
  return timingSafeEqual(ba, bb)
}

// Zoekt een Clerk-gebruiker op e-mailadres. Gebruikers leven in Clerk,
// niet in een database-tabel, dus dit is de brug van e-mail naar userId.
export async function vindGebruikerOpEmail(email: string) {
  const client = await clerkClient()
  const lijst = await client.users.getUserList({ emailAddress: [email], limit: 1 })
  return lijst.data[0] ?? null
}

export function jsonFout(bericht: string, code: string, status: number) {
  return NextResponse.json({ error: bericht, code }, { status })
}
