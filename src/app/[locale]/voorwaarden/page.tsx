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
    title: isEn ? 'Terms & conditions' : 'Algemene voorwaarden',
    description: isEn
      ? 'The Clavify terms and conditions: what you buy, how payment works, your right of withdrawal and our guarantee.'
      : 'De algemene voorwaarden van Clavify: wat je koopt, hoe betalen werkt, je herroepingsrecht en onze garantie.',
    alternates: {
      canonical: isEn ? '/en/voorwaarden' : '/voorwaarden',
      languages: { nl: '/voorwaarden', en: '/en/voorwaarden', 'x-default': '/voorwaarden' },
    },
  }
}

const laatstBijgewerkt = '7 juli 2026'
const lastUpdated = 'July 7, 2026'

function VoorwaardenNl() {
  return (
    <article className="prose prose-clavify max-w-none">
      <h2>1. Wie wij zijn en wat we verkopen</h2>
      <p>
        Clavify (clavify.io) is een handelsnaam van <strong>Javaka</strong>, gevestigd aan
        Ekelcamp 7, 5737 CL Lieshout, Nederland — KvK-nummer 42031123, btw-identificatienummer
        NL005443169B44. We verkopen online cursussen waarin je leert AI-tools te bouwen en te verkopen.
        Je koopt digitale toegang tot lesmateriaal: losse cursussen, track-bundels of het alles-in-één
        pakket. Contact: <a href="mailto:support@clavify.io">support@clavify.io</a>.
      </p>

      <h2>2. Toegang en account</h2>
      <ul>
        <li>Voor toegang tot gekochte cursussen heb je een gratis account nodig.</li>
        <li>Na succesvolle betaling krijg je direct en voor onbepaalde tijd toegang tot het gekochte materiaal (&quot;levenslang toegang&quot; betekent: zolang Clavify bestaat, minimaal 24 maanden na aankoop).</li>
        <li>Je account is persoonlijk. Het delen van inloggegevens of lesmateriaal is niet toegestaan.</li>
        <li>De eerste les van elke cursus is gratis toegankelijk, ook zonder aankoop.</li>
      </ul>

      <h2>3. Prijzen en betaling</h2>
      <ul>
        <li>Alle prijzen op de site zijn in euro&apos;s en inclusief btw, tenzij anders vermeld.</li>
        <li>Betaling verloopt via Stripe (o.a. iDEAL en creditcard). De koop komt tot stand zodra de betaling is bevestigd.</li>
        <li>Eenmalige betaling — geen abonnement, geen verlenging, geen verborgen kosten.</li>
      </ul>

      <h2>4. Herroepingsrecht en garantie</h2>
      <p>
        Voor digitale inhoud geldt wettelijk een bedenktijd van 14 dagen. Door direct na aankoop toegang
        te nemen tot het lesmateriaal stem je in met directe levering en doe je afstand van het wettelijke
        herroepingsrecht voor het geleverde deel.
      </p>
      <p>
        Daarbovenop geven wij een <strong>14-dagen niet-goed-geld-terug-garantie</strong>: ben je binnen
        14 dagen na aankoop niet tevreden, mail dan naar{' '}
        <a href="mailto:support@clavify.io">support@clavify.io</a> en je krijgt het volledige aankoopbedrag
        terug — of, als je dat liever hebt, een persoonlijke sessie om je verder te helpen. Terugbetaling
        gebeurt binnen 14 dagen via de oorspronkelijke betaalmethode.
      </p>

      <h2>5. Gebruik van het materiaal</h2>
      <ul>
        <li>Al het lesmateriaal is auteursrechtelijk beschermd. Je mag het gebruiken voor eigen leren en voor je eigen (klant)projecten.</li>
        <li>Het is niet toegestaan lesmateriaal te kopiëren, door te verkopen, te publiceren of aan derden beschikbaar te stellen.</li>
        <li>De code-voorbeelden uit de lessen mag je vrij gebruiken in je eigen projecten en producten, ook commercieel.</li>
      </ul>

      <h2>6. Wat je van ons mag verwachten (en wat niet)</h2>
      <ul>
        <li>We houden het lesmateriaal actueel naar redelijkheid; AI-diensten van derden (zoals API&apos;s en platformen die in lessen worden behandeld) kunnen wijzigen buiten onze invloed.</li>
        <li>De cursussen zijn praktijkgericht onderwijs. Resultaten (zoals omzet uit verkochte AI-tools) zijn afhankelijk van je eigen inzet en situatie — wij garanderen geen specifieke uitkomsten.</li>
        <li>Onze aansprakelijkheid is in alle gevallen beperkt tot het bedrag dat je voor het betreffende product hebt betaald. We zijn niet aansprakelijk voor indirecte schade.</li>
      </ul>

      <h2>7. Beschikbaarheid</h2>
      <p>
        We streven naar maximale beschikbaarheid van het platform, maar kunnen onderbrekingen voor
        onderhoud of door storingen niet volledig uitsluiten. Bij langdurige onbeschikbaarheid zoeken we
        samen met jou naar een passende oplossing.
      </p>

      <h2>8. Klachten en toepasselijk recht</h2>
      <ul>
        <li>Klachten? Mail <a href="mailto:support@clavify.io">support@clavify.io</a> — we reageren binnen 2 werkdagen en doen ons best er samen uit te komen.</li>
        <li>Op deze voorwaarden is Nederlands recht van toepassing. Geschillen worden voorgelegd aan de bevoegde Nederlandse rechter.</li>
        <li>Als consument kun je ook terecht bij het <a href="https://ec.europa.eu/consumers/odr" target="_blank" rel="noopener noreferrer">Europese ODR-platform</a> voor onlinegeschillen.</li>
      </ul>

      <h2>9. Wijzigingen</h2>
      <p>
        We kunnen deze voorwaarden wijzigen. Voor bestaande aankopen blijven de voorwaarden gelden zoals
        ze waren op het moment van aankoop.
      </p>
    </article>
  )
}

function VoorwaardenEn() {
  return (
    <article className="prose prose-clavify max-w-none">
      <h2>1. Who we are and what we sell</h2>
      <p>
        Clavify (clavify.io) is a trade name of <strong>Javaka</strong>, located at
        Ekelcamp 7, 5737 CL Lieshout, The Netherlands — Chamber of Commerce (KvK) no. 42031123,
        VAT ID NL005443169B44. We sell online courses that teach you to build and sell AI tools.
        You purchase digital access to course material: individual courses, track bundles or the
        all-access bundle. Contact: <a href="mailto:support@clavify.io">support@clavify.io</a>.
      </p>

      <h2>2. Access and account</h2>
      <ul>
        <li>You need a free account to access purchased courses.</li>
        <li>After successful payment you get immediate access to the purchased material for an indefinite period (&quot;lifetime access&quot; means: for as long as Clavify exists, and at least 24 months after purchase).</li>
        <li>Your account is personal. Sharing login credentials or course material is not permitted.</li>
        <li>The first lesson of every course is freely accessible, even without a purchase.</li>
      </ul>

      <h2>3. Prices and payment</h2>
      <ul>
        <li>All prices on the site are in euros and include VAT, unless stated otherwise.</li>
        <li>Payment is handled by Stripe (including iDEAL and credit card). The purchase is complete once the payment is confirmed.</li>
        <li>One-time payment — no subscription, no renewal, no hidden fees.</li>
      </ul>

      <h2>4. Right of withdrawal and guarantee</h2>
      <p>
        For digital content, a statutory 14-day cooling-off period applies under EU law. By accessing the
        course material immediately after purchase, you consent to immediate delivery and waive the
        statutory right of withdrawal for the part that has been delivered.
      </p>
      <p>
        On top of that, we offer a <strong>14-day money-back guarantee</strong>: if you're not satisfied
        within 14 days of purchase, email <a href="mailto:support@clavify.io">support@clavify.io</a> and
        you'll receive a full refund — or, if you prefer, a personal session to help you move forward.
        Refunds are issued within 14 days via the original payment method.
      </p>

      <h2>5. Use of the material</h2>
      <ul>
        <li>All course material is protected by copyright. You may use it for your own learning and for your own (client) projects.</li>
        <li>Copying, reselling, publishing or making course material available to third parties is not permitted.</li>
        <li>You may freely use the code examples from the lessons in your own projects and products, including commercially.</li>
      </ul>

      <h2>6. What you can expect from us (and what not)</h2>
      <ul>
        <li>We keep the course material reasonably up to date; third-party AI services (such as APIs and platforms covered in lessons) may change beyond our control.</li>
        <li>The courses are practical education. Results (such as revenue from AI tools you sell) depend on your own effort and situation — we do not guarantee specific outcomes.</li>
        <li>Our liability is in all cases limited to the amount you paid for the product in question. We are not liable for indirect damages.</li>
      </ul>

      <h2>7. Availability</h2>
      <p>
        We aim for maximum availability of the platform, but cannot fully rule out interruptions for
        maintenance or due to outages. In the event of prolonged unavailability, we will work with you
        to find an appropriate solution.
      </p>

      <h2>8. Complaints and applicable law</h2>
      <ul>
        <li>Complaints? Email <a href="mailto:support@clavify.io">support@clavify.io</a> — we respond within 2 business days and will do our best to work it out together.</li>
        <li>These terms are governed by Dutch law. Disputes will be submitted to the competent Dutch court.</li>
        <li>As a consumer you can also use the <a href="https://ec.europa.eu/consumers/odr" target="_blank" rel="noopener noreferrer">European ODR platform</a> for online dispute resolution.</li>
      </ul>

      <h2>9. Changes</h2>
      <p>
        We may change these terms. For existing purchases, the terms as they were at the time of purchase
        continue to apply.
      </p>
    </article>
  )
}

export default async function VoorwaardenPage({ params }: { params: Promise<{ locale: string }> }) {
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
            <span>{isEn ? 'Terms & conditions' : 'Algemene voorwaarden'}</span>
          </div>
          <h1 className="text-3xl font-extrabold mb-3" style={{ letterSpacing: '-0.5px' }}>{isEn ? 'Terms & conditions' : 'Algemene voorwaarden'}</h1>
          <p style={{ color: '#6b7280', fontSize: 14 }}>{isEn ? `Last updated: ${lastUpdated}` : `Laatst bijgewerkt: ${laatstBijgewerkt}`}</p>
        </div>

        {isEn ? <VoorwaardenEn /> : <VoorwaardenNl />}
      </div>

      <Footer />
    </main>
  )
}
