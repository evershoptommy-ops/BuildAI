import { NextResponse } from 'next/server'
import { Resend } from 'resend'
import { rateLimit, clientIp } from '@/lib/rateLimit'

const MAX = { name: 100, email: 200, message: 5000 }

export async function POST(req: Request) {
  // Max 5 berichten per uur per IP — voorkomt spam via het formulier
  if (!rateLimit(`contact:${clientIp(req)}`, 5, 60 * 60_000)) {
    return NextResponse.json({ error: 'Te veel berichten, probeer het later opnieuw' }, { status: 429 })
  }

  let body: { name?: unknown; email?: unknown; message?: unknown; locale?: unknown }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Ongeldige aanvraag' }, { status: 400 })
  }

  const name = typeof body.name === 'string' ? body.name.trim() : ''
  const email = typeof body.email === 'string' ? body.email.trim() : ''
  const message = typeof body.message === 'string' ? body.message.trim() : ''
  const engels = body.locale === 'en'

  if (!name || !email || !message) {
    return NextResponse.json({ error: 'Vul alle velden in' }, { status: 400 })
  }
  if (name.length > MAX.name || email.length > MAX.email || message.length > MAX.message) {
    return NextResponse.json({ error: 'Bericht te lang' }, { status: 400 })
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: 'Ongeldig e-mailadres' }, { status: 400 })
  }

  if (!process.env.RESEND_API_KEY) {
    console.error(`Contact form (RESEND_API_KEY ontbreekt): ${name} <${email}>`)
    return NextResponse.json({ ok: true })
  }

  try {
    const resend = new Resend(process.env.RESEND_API_KEY)
    // Ontvanger via env-var (zodat het privé-adres niet in de code staat);
    // valt terug op support@clavify.io als hij niet gezet is.
    const ontvanger = process.env.CONTACT_EMAIL || 'support@clavify.io'
    await resend.emails.send({
      from: 'Clavify Contact <support@clavify.io>',
      to: ontvanger,
      replyTo: email,
      subject: engels ? `New message from ${name}` : `Nieuw bericht van ${name}`,
      text: engels
        ? `Name: ${name}\nEmail: ${email}\n\n${message}`
        : `Naam: ${name}\nE-mail: ${email}\n\n${message}`,
    })
  } catch (e) {
    console.error('Contact mail versturen mislukt:', e)
    return NextResponse.json({ error: 'Versturen mislukt — mail ons direct op support@clavify.io' }, { status: 502 })
  }

  return NextResponse.json({ ok: true })
}
