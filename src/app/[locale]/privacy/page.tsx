import { auth } from '@clerk/nextjs/server'
import type { Metadata } from 'next'
import { setRequestLocale } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import LandingNav from '@/components/LandingNav'
import Footer from '@/components/Footer'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const isEn = locale === 'en'
  return {
    title: isEn ? 'Privacy policy' : 'Privacyverklaring',
    description: isEn
      ? 'How Clavify handles your personal data: what we collect, why, how long we keep it and what rights you have.'
      : 'Hoe Clavify omgaat met je persoonsgegevens: wat we verzamelen, waarom, hoe lang we het bewaren en welke rechten je hebt.',
    alternates: {
      canonical: isEn ? '/en/privacy' : '/privacy',
      languages: { nl: '/privacy', en: '/en/privacy', 'x-default': '/privacy' },
    },
  }
}

const laatstBijgewerkt = '29 december 2026'
const lastUpdated = 'December 29, 2026'

function PrivacyNl() {
  return (
    <article className="prose prose-clavify max-w-none">
      <h2>1. Wie zijn wij</h2>
      <p>
        Clavify (clavify.io) is een Nederlands online cursusplatform waar ondernemers en zzp&apos;ers leren
        AI-tools te bouwen en te verkopen. Clavify is een handelsnaam van <strong>Javaka</strong>,
        gevestigd aan Ekelcamp 7, 5737 CL Lieshout, Nederland (KvK 42031123). Javaka is de
        verwerkingsverantwoordelijke voor de gegevens die op dit platform worden verwerkt. Voor vragen
        over deze privacyverklaring of je gegevens kun je terecht op{' '}
        <a href="mailto:support@clavify.io">support@clavify.io</a>.
      </p>

      <h2>2. Welke gegevens we verzamelen</h2>
      <p>We verwerken de volgende persoonsgegevens:</p>
      <ul>
        <li><strong>Accountgegevens:</strong> je naam en e-mailadres wanneer je een account aanmaakt. Onze accountomgeving draait op Clerk (auth-dienstverlener).</li>
        <li><strong>Leervoortgang:</strong> welke lessen je hebt afgerond en je leerstreak, gekoppeld aan je account. Deze gegevens staan in onze database (Supabase, servers in de EU).</li>
        <li><strong>Betaalgegevens:</strong> betalingen verlopen volledig via Stripe. Wij zien nooit je kaart- of bankgegevens; wij bewaren alleen wélk product je hebt gekocht en het bijbehorende transactiekenmerk.</li>
        <li><strong>Contactgegevens:</strong> als je het contactformulier gebruikt, verwerken we je naam, e-mailadres en bericht om je vraag te beantwoorden (verzending via Resend).</li>
        <li><strong>Gebruiksgegevens:</strong> geanonimiseerde statistieken over paginabezoek (Vercel Analytics, cookieloos). Google Analytics gebruiken we alleen als je daar via de cookiebanner toestemming voor geeft.</li>
        <li><strong>Bezoekstatistieken:</strong> als je daar toestemming voor geeft, houden we bij welke pagina je bekijkt en wanneer je voor het laatst actief was, gekoppeld aan een willekeurig sessiekenmerk en — als je bent ingelogd — aan je account. We gebruiken dit voor onze eigen live-bezoekersweergave; deze gegevens worden niet gedeeld.</li>
        <li><strong>Blogstatistieken:</strong> op de blogpagina&apos;s tellen we zonder cookies hoe vaak een artikel gelezen wordt en naar welke pagina van Clavify lezers daarna klikken. Daarvoor gaat alleen het adres van de pagina naar ons eigen blogportaal (portaal.javakawebsites.nl). We slaan geen account of ander kenmerk van jou op; je IP-adres gebruiken we alleen versleuteld (als hash) en hooguit een uur, om misbruik te beperken.</li>
      </ul>

      <h2>3. Waarom we deze gegevens verwerken</h2>
      <ul>
        <li>Om je account en toegang tot gekochte cursussen te leveren (uitvoering van de overeenkomst)</li>
        <li>Om je leervoortgang, certificaten en streaks bij te houden (uitvoering van de overeenkomst)</li>
        <li>Om betalingen af te handelen en onze administratie te voeren (wettelijke verplichting)</li>
        <li>Om vragen via het contactformulier te beantwoorden (gerechtvaardigd belang)</li>
        <li>Om de site te verbeteren op basis van geanonimiseerde statistieken (gerechtvaardigd belang, en bij Google Analytics: jouw toestemming)</li>
        <li>Om te zien hoeveel bezoekers er op de site zijn en welke pagina's zij bekijken (jouw toestemming via de cookiebanner)</li>
        <li>Om je per e-mail op de hoogte te houden van nieuwe cursussen en tips (jouw toestemming, die je bij registratie geeft en via de afmeldlink in elke e-mail weer kunt intrekken)</li>
      </ul>

      <h2>4. Hoe lang we gegevens bewaren</h2>
      <ul>
        <li><strong>Accountgegevens en voortgang:</strong> zolang je account bestaat. Verwijder je je account, dan verwijderen wij de gekoppelde gegevens binnen 30 dagen.</li>
        <li><strong>Betaalgegevens:</strong> 7 jaar, vanwege de wettelijke fiscale bewaarplicht.</li>
        <li><strong>Contactberichten:</strong> maximaal 2 jaar na afhandeling.</li>
        <li><strong>Analytische gegevens:</strong> Vercel Analytics is geanonimiseerd; Google Analytics-gegevens maximaal 14 maanden.</li>
        <li><strong>Bezoekstatistieken:</strong> maximaal 90 dagen; daarna verwijderen we ze automatisch. Verwijder je je account, dan verwijderen we de aan jou gekoppelde bezoekgegevens direct.</li>
      </ul>

      <h2>5. Met wie we gegevens delen</h2>
      <p>
        We verkopen je gegevens nooit. We delen ze alleen met dienstverleners die nodig zijn om het platform
        te laten werken: Clerk (accounts), Supabase (database), Stripe (betalingen), Vercel (hosting en
        statistieken), Resend (e-mail), Klaviyo (e-mailmarketing) en — alleen na jouw toestemming — Google
        Analytics en Meta (Facebook/Instagram). Voor advertentiemeting delen we in dat laatste geval gehashte
        (onomkeerbaar versleutelde) gegevens zoals je e-mailadres met Meta, zodat we kunnen zien welke
        advertenties tot een aankoop leiden. Je kunt dit weigeren via de cookiebanner. Met deze partijen
        zijn verwerkersovereenkomsten van toepassing. Sommige partijen verwerken gegevens buiten de EU;
        daarvoor gelden de EU-standaardcontractbepalingen.
      </p>

      <h2>6. Jouw rechten</h2>
      <p>Onder de AVG heb je het recht om:</p>
      <ul>
        <li>je gegevens in te zien, te corrigeren of te laten verwijderen</li>
        <li>je toestemming (bijvoorbeeld voor cookies) op elk moment in te trekken</li>
        <li>bezwaar te maken tegen verwerking of om beperking te vragen</li>
        <li>je gegevens in een leesbaar formaat te ontvangen (dataportabiliteit)</li>
        <li>een klacht in te dienen bij de <a href="https://www.autoriteitpersoonsgegevens.nl" target="_blank" rel="noopener noreferrer">Autoriteit Persoonsgegevens</a></li>
      </ul>
      <p>
        Mail je verzoek naar <a href="mailto:support@clavify.io">support@clavify.io</a> — we reageren binnen 30 dagen.
      </p>

      <h2>7. Beveiliging</h2>
      <p>
        Alle verbindingen verlopen via HTTPS. Toegang tot gegevens is beperkt tot wat noodzakelijk is,
        wachtwoorden worden nooit door ons opgeslagen (dat doet Clerk versleuteld) en betaalgegevens
        raken onze systemen niet.
      </p>

      <h2>8. Cookies</h2>
      <p>
        Welke cookies we gebruiken en hoe je ze kunt weigeren lees je in ons <Link href="/cookiebeleid">cookiebeleid</Link>.
      </p>

      <h2>9. Wijzigingen</h2>
      <p>
        We kunnen deze verklaring aanpassen. De actuele versie staat altijd op deze pagina, met de datum
        bovenaan.
      </p>
    </article>
  )
}

function PrivacyEn() {
  return (
    <article className="prose prose-clavify max-w-none">
      <h2>1. Who we are</h2>
      <p>
        Clavify (clavify.io) is a Dutch online course platform where entrepreneurs and freelancers learn
        to build and sell AI tools. Clavify is a trade name of <strong>Javaka</strong>, located at
        Ekelcamp 7, 5737 CL Lieshout, The Netherlands (Chamber of Commerce no. 42031123). Javaka is the
        data controller for the data processed on this platform. For questions about this privacy policy
        or your data, contact us at <a href="mailto:support@clavify.io">support@clavify.io</a>.
      </p>

      <h2>2. What data we collect</h2>
      <p>We process the following personal data:</p>
      <ul>
        <li><strong>Account details:</strong> your name and email address when you create an account. Our account system runs on Clerk (authentication provider).</li>
        <li><strong>Learning progress:</strong> which lessons you have completed and your learning streak, linked to your account. This data is stored in our database (Supabase, servers in the EU).</li>
        <li><strong>Payment details:</strong> payments are handled entirely by Stripe. We never see your card or bank details; we only store which product you purchased and the associated transaction reference.</li>
        <li><strong>Contact details:</strong> if you use the contact form, we process your name, email address and message to answer your question (sent via Resend).</li>
        <li><strong>Usage data:</strong> anonymized statistics about page visits (Vercel Analytics, cookieless). We only use Google Analytics if you consent to it via the cookie banner.</li>
        <li><strong>Visit statistics:</strong> if you consent, we record which page you are viewing and when you were last active, linked to a random session identifier and — if you are signed in — to your account. We use this for our own live visitor view; this data is not shared.</li>
        <li><strong>Blog statistics:</strong> on the blog pages we count, without cookies, how often an article is read and which Clavify page readers click to next. Only the page address is sent to our own blog portal (portaal.javakawebsites.nl). We do not store your account or any other identifier; your IP address is only used in hashed form and for at most one hour, to limit abuse.</li>
      </ul>

      <h2>3. Why we process this data</h2>
      <ul>
        <li>To provide your account and access to purchased courses (performance of the contract)</li>
        <li>To track your learning progress, certificates and streaks (performance of the contract)</li>
        <li>To process payments and keep our records (legal obligation)</li>
        <li>To answer questions submitted via the contact form (legitimate interest)</li>
        <li>To improve the site based on anonymized statistics (legitimate interest, and for Google Analytics: your consent)</li>
        <li>To see how many visitors are on the site and which pages they view (your consent via the cookie banner)</li>
        <li>To keep you informed about new courses and tips by email (your consent, given at sign-up and withdrawable via the unsubscribe link in every email)</li>
      </ul>

      <h2>4. How long we keep your data</h2>
      <ul>
        <li><strong>Account details and progress:</strong> for as long as your account exists. If you delete your account, we delete the associated data within 30 days.</li>
        <li><strong>Payment details:</strong> 7 years, due to the statutory tax retention obligation in the Netherlands.</li>
        <li><strong>Contact messages:</strong> no longer than 2 years after resolution.</li>
        <li><strong>Analytics data:</strong> Vercel Analytics is anonymized; Google Analytics data is kept for a maximum of 14 months.</li>
        <li><strong>Visit statistics:</strong> a maximum of 90 days, after which we delete them automatically. If you delete your account, we remove the visit data linked to you immediately.</li>
      </ul>

      <h2>5. Who we share data with</h2>
      <p>
        We never sell your data. We only share it with service providers needed to run the platform:
        Clerk (accounts), Supabase (database), Stripe (payments), Vercel (hosting and analytics),
        Resend (email), Klaviyo (email marketing) and — only with your consent — Google Analytics and
        Meta (Facebook/Instagram). For ad measurement, in that last case we share hashed (irreversibly
        encrypted) data such as your email address with Meta, so we can see which ads lead to a purchase.
        You can decline this via the cookie banner. Data processing agreements are in place with these
        parties. Some parties process data outside the EU; the EU Standard Contractual Clauses apply in
        those cases.
      </p>

      <h2>6. Your rights</h2>
      <p>Under the GDPR you have the right to:</p>
      <ul>
        <li>access, correct or delete your data</li>
        <li>withdraw your consent (for example for cookies) at any time</li>
        <li>object to processing or request restriction of processing</li>
        <li>receive your data in a machine-readable format (data portability)</li>
        <li>lodge a complaint with the Dutch Data Protection Authority (<a href="https://www.autoriteitpersoonsgegevens.nl" target="_blank" rel="noopener noreferrer">Autoriteit Persoonsgegevens</a>)</li>
      </ul>
      <p>
        Email your request to <a href="mailto:support@clavify.io">support@clavify.io</a> — we respond within 30 days.
      </p>

      <h2>7. Security</h2>
      <p>
        All connections use HTTPS. Access to data is limited to what is strictly necessary, we never
        store passwords ourselves (Clerk stores them encrypted) and payment details never touch our systems.
      </p>

      <h2>8. Cookies</h2>
      <p>
        Which cookies we use and how to decline them is explained in our <Link href="/cookiebeleid">cookie policy</Link>.
      </p>

      <h2>9. Changes</h2>
      <p>
        We may update this policy. The current version is always available on this page, with the date at the top.
      </p>
    </article>
  )
}

export default async function PrivacyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  setRequestLocale(locale)
  const { userId } = await auth()
  const isEn = locale === 'en'

  return (
    <main className="min-h-screen" style={{ background: '#0a0a0f', color: '#e5e7eb' }}>
      <LandingNav isSignedIn={!!userId} />

      <div className="max-w-3xl mx-auto px-5 sm:px-8 py-14">
        <div className="mb-10">
          <div className="flex items-center gap-2 mb-4" style={{ fontSize: 13, color: '#6b7280' }}>
            <Link href="/" style={{ color: '#6b7280', textDecoration: 'none' }}>Home</Link>
            <span>›</span>
            <span>{isEn ? 'Privacy policy' : 'Privacyverklaring'}</span>
          </div>
          <h1 className="text-3xl font-extrabold mb-3" style={{ letterSpacing: '-0.5px' }}>{isEn ? 'Privacy policy' : 'Privacyverklaring'}</h1>
          <p style={{ color: '#6b7280', fontSize: 14 }}>{isEn ? `Last updated: ${lastUpdated}` : `Laatst bijgewerkt: ${laatstBijgewerkt}`}</p>
        </div>

        {isEn ? <PrivacyEn /> : <PrivacyNl />}
      </div>

      <Footer />
    </main>
  )
}
