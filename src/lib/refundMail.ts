import { Resend } from 'resend'

// Gedeelde opbouw + verzending van de terugbetaal-bevestigingsmail.
// Gebruikt door de echte refund-route én de preview-route.

export function bouwRefundMail(locale: string, naam: string, bedragCenten: number, voornaam: string | null) {
  const bedrag = `€${(bedragCenten / 100).toFixed(2).replace('.', ',')}`
  const engels = locale === 'en'
  const groet = engels ? `Hi${voornaam ? ' ' + voornaam : ''},` : `Hoi${voornaam ? ' ' + voornaam : ''},`
  const subject = engels ? 'Your refund — and thank you' : 'Je terugbetaling — en bedankt'

  const text = engels
    ? `${groet}\n\n` +
      `Your refund for "${naam}" has been processed. ${bedrag} will be back on your account within 5–10 business days, depending on your bank.\n\n` +
      `We're sorry to see you go — and genuinely, thank you for giving Clavify your trust. You're always welcome back.\n\n` +
      `Any questions, or anything we can help with? Just reply to this email; we read every one ourselves.\n\n` +
      `Warm regards,\nThe Clavify team`
    : `${groet}\n\n` +
      `Je terugbetaling voor "${naam}" is verwerkt. ${bedrag} staat binnen 5–10 werkdagen weer op je rekening, afhankelijk van je bank.\n\n` +
      `We vinden het jammer je te zien gaan — en echt, bedankt dat je Clavify je vertrouwen hebt gegeven. Je bent altijd welkom terug.\n\n` +
      `Vragen, of kunnen we ergens mee helpen? Beantwoord gerust deze mail; we lezen alles zelf.\n\n` +
      `Hartelijke groet,\nTeam Clavify`

  const teruggebetaald = engels ? 'Amount refunded' : 'Bedrag terugbetaald'
  const opRekening = engels
    ? 'Back on your account within 5–10 business days.'
    : 'Binnen 5–10 werkdagen terug op je rekening.'
  const dank = engels
    ? `We're sorry to see you go — and genuinely, <strong>thank you for giving Clavify your trust</strong>. You're always welcome back.`
    : `We vinden het jammer je te zien gaan — en echt, <strong>bedankt dat je Clavify je vertrouwen hebt gegeven</strong>. Je bent altijd welkom terug.`
  const helpen = engels
    ? 'Any questions, or anything we can help with? Just reply to this email — we read every one ourselves.'
    : 'Vragen, of kunnen we ergens mee helpen? Beantwoord gerust deze mail — we lezen alles zelf.'
  const verwerkt = engels
    ? `Your refund for <strong>${naam}</strong> has been processed.`
    : `Je terugbetaling voor <strong>${naam}</strong> is verwerkt.`
  const afsluiting = engels ? 'Warm regards,<br>The Clavify team' : 'Hartelijke groet,<br>Team Clavify'

  const html = `
<div style="background:#f4f4f7;padding:32px 0;font-family:-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;margin:0 auto;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #ececf1;">
    <tr><td style="background:#7c3aed;padding:22px 32px;">
      <span style="color:#ffffff;font-size:20px;font-weight:700;letter-spacing:-0.02em;">Clavify</span>
    </td></tr>
    <tr><td style="padding:32px;color:#1a1a2e;font-size:15px;line-height:1.65;">
      <p style="margin:0 0 16px;">${groet}</p>
      <p style="margin:0 0 20px;">${verwerkt}</p>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f7f5ff;border-radius:10px;margin:0 0 22px;">
        <tr><td style="padding:16px 18px;color:#4b3f6b;font-size:14px;line-height:1.5;">
          ${teruggebetaald}: <strong style="color:#7c3aed;">${bedrag}</strong><br>
          <span style="color:#6b7280;">${opRekening}</span>
        </td></tr>
      </table>
      <p style="margin:0 0 16px;">${dank}</p>
      <p style="margin:0 0 24px;">${helpen}</p>
      <p style="margin:0;color:#1a1a2e;">${afsluiting}</p>
    </td></tr>
    <tr><td style="padding:18px 32px;border-top:1px solid #ececf1;color:#9aa0ac;font-size:12px;">
      Clavify · <a href="https://www.clavify.io" style="color:#7c3aed;text-decoration:none;">clavify.io</a>
    </td></tr>
  </table>
</div>`

  return { subject, text, html }
}

// Verstuurt de mail. Faalt dit, dan gooit hij — de aanroeper vangt dat af.
export async function stuurRefundMail(email: string, locale: string, naam: string, bedragCenten: number, voornaam: string | null) {
  if (!process.env.RESEND_API_KEY) return
  const { subject, text, html } = bouwRefundMail(locale, naam, bedragCenten, voornaam)
  const resend = new Resend(process.env.RESEND_API_KEY)
  await resend.emails.send({
    from: 'Clavify <support@clavify.io>',
    to: email,
    subject,
    text,
    html,
  })
}
