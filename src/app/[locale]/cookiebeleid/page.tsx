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
    title: isEn ? 'Cookie policy' : 'Cookiebeleid',
    description: isEn
      ? 'Which cookies clavify.io sets, what they are for and how to decline or delete them.'
      : 'Welke cookies clavify.io plaatst, waarvoor ze dienen en hoe je ze kunt weigeren of verwijderen.',
    alternates: {
      canonical: isEn ? '/en/cookiebeleid' : '/cookiebeleid',
      languages: { nl: '/cookiebeleid', en: '/en/cookiebeleid', 'x-default': '/cookiebeleid' },
    },
  }
}

const laatstBijgewerkt = '7 juli 2026'
const lastUpdated = 'July 7, 2026'

function CookiebeleidNl() {
  return (
    <article className="prose prose-clavify max-w-none">
      <h2>1. Wat zijn cookies</h2>
      <p>
        Cookies zijn kleine tekstbestanden die bij een bezoek aan een website op je apparaat worden
        opgeslagen. Vergelijkbare technieken zoals localStorage vallen in dit beleid ook onder de term
        &quot;cookies&quot;.
      </p>

      <h2>2. Welke cookies clavify.io gebruikt</h2>

      <h3>Noodzakelijke cookies (altijd actief)</h3>
      <p>Zonder deze cookies werkt de site niet. Hiervoor is geen toestemming vereist:</p>
      <ul>
        <li><strong>Inlogsessie (Clerk):</strong> houdt je ingelogd op je account. Bewaartermijn: maximaal 7 dagen na je laatste bezoek.</li>
        <li><strong>Cookievoorkeur:</strong> onthoudt jouw keuze in de cookiebanner, zodat we er niet elke keer opnieuw om vragen. Bewaartermijn: 12 maanden.</li>
        <li><strong>Taalvoorkeur:</strong> onthoudt in welke taal (Nederlands of Engels) je de site wilt zien. Bewaartermijn: 12 maanden.</li>
        <li><strong>Betaalsessie (Stripe):</strong> alleen tijdens het afrekenen, voor een veilige betaling en fraudepreventie.</li>
      </ul>

      <h3>Analytische cookies (alleen na jouw toestemming)</h3>
      <ul>
        <li><strong>Google Analytics 4:</strong> geeft ons inzicht in hoe bezoekers de site gebruiken (welke pagina&apos;s, hoe lang, waarvandaan). Wordt uitsluitend geladen na jouw toestemming via de cookiebanner. Bewaartermijn: maximaal 14 maanden.</li>
        <li><strong>Bezoekersteller van Clavify zelf:</strong> slaat in je browser een willekeurig sessiekenmerk op (<code>clavify_sid</code>) om te tellen hoeveel mensen tegelijk op de site zijn. Geen advertentiegebruik, geen derde partij. Bewaartermijn in onze database: maximaal 90 dagen.</li>
      </ul>

      <h3>Marketingcookies (alleen na jouw toestemming)</h3>
      <ul>
        <li><strong>Meta-pixel (Facebook/Instagram):</strong> meet welke advertenties tot een bezoek of aankoop leiden, zodat we onze advertenties kunnen verbeteren. Zet de cookies <code>_fbp</code> en <code>_fbc</code>. Wordt uitsluitend geladen nadat je op &quot;Accepteren&quot; hebt geklikt. Bewaartermijn: maximaal 90 dagen.</li>
      </ul>

      <h3>Cookieloze statistieken</h3>
      <ul>
        <li><strong>Vercel Analytics:</strong> volledig geanonimiseerde paginastatistieken zónder cookies en zonder individuele tracking. Hiervoor is geen toestemming nodig.</li>
      </ul>

      <h2>3. Jouw keuze</h2>
      <p>
        Bij je eerste bezoek kun je via de cookiebanner kiezen uit drie opties: <strong>alles accepteren</strong>
        (analytics én marketing), <strong>alleen analytics</strong> (Google Analytics en onze eigen bezoekersteller,
        geen Meta-pixel) of <strong>weigeren</strong> (alleen noodzakelijke cookies). Weiger je, dan werkt de site
        verder volledig normaal.
      </p>
      <p>
        Wil je je keuze later aanpassen of intrekken? Klik onderaan elke pagina op
        <strong> &quot;Cookievoorkeuren aanpassen&quot;</strong>. De banner verschijnt dan opnieuw en je nieuwe keuze
        geldt direct. Intrekken kan altijd en is net zo eenvoudig als geven.
      </p>

      <h2>4. Cookies verwijderen in je browser</h2>
      <p>
        Je kunt alle cookies altijd zelf verwijderen of blokkeren via de instellingen van je browser
        (Chrome, Firefox, Safari of Edge → instellingen → privacy). Let op: als je noodzakelijke cookies
        blokkeert, kun je niet meer inloggen.
      </p>

      <h2>5. Vragen</h2>
      <p>
        Vragen over dit beleid? Mail naar <a href="mailto:support@clavify.io">support@clavify.io</a>.
        Hoe we verder met je gegevens omgaan lees je in de <Link href="/privacy">privacyverklaring</Link>.
      </p>
    </article>
  )
}

function CookiebeleidEn() {
  return (
    <article className="prose prose-clavify max-w-none">
      <h2>1. What cookies are</h2>
      <p>
        Cookies are small text files that are stored on your device when you visit a website. Similar
        techniques such as localStorage are also covered by the term &quot;cookies&quot; in this policy.
      </p>

      <h2>2. Which cookies clavify.io uses</h2>

      <h3>Essential cookies (always active)</h3>
      <p>The site doesn't work without these cookies. No consent is required for them:</p>
      <ul>
        <li><strong>Login session (Clerk):</strong> keeps you logged in to your account. Retention: up to 7 days after your last visit.</li>
        <li><strong>Cookie preference:</strong> remembers your choice in the cookie banner, so we don't ask again on every visit. Retention: 12 months.</li>
        <li><strong>Language preference:</strong> remembers which language (Dutch or English) you want to see the site in. Retention: 12 months.</li>
        <li><strong>Payment session (Stripe):</strong> only during checkout, for secure payment and fraud prevention.</li>
      </ul>

      <h3>Analytics cookies (only with your consent)</h3>
      <ul>
        <li><strong>Google Analytics 4:</strong> gives us insight into how visitors use the site (which pages, how long, from where). Only loaded after your consent via the cookie banner. Retention: up to 14 months.</li>
        <li><strong>Clavify&apos;s own visitor counter:</strong> stores a random session identifier in your browser (<code>clavify_sid</code>) to count how many people are on the site at the same time. Not used for advertising, no third party. Retention in our database: a maximum of 90 days.</li>
      </ul>

      <h3>Marketing cookies (only with your consent)</h3>
      <ul>
        <li><strong>Meta pixel (Facebook/Instagram):</strong> measures which ads lead to a visit or purchase, so we can improve our advertising. Sets the cookies <code>_fbp</code> and <code>_fbc</code>. Only loaded after you click &quot;Accept&quot;. Retention: up to 90 days.</li>
      </ul>

      <h3>Cookieless statistics</h3>
      <ul>
        <li><strong>Vercel Analytics:</strong> fully anonymized page statistics without cookies and without individual tracking. No consent is required for this.</li>
      </ul>

      <h2>3. Your choice</h2>
      <p>
        On your first visit, the cookie banner offers three options: <strong>accept all</strong> (analytics and
        marketing), <strong>analytics only</strong> (Google Analytics and our own visitor counter, no Meta pixel)
        or <strong>decline</strong> (essential cookies only). If you decline, the site continues to work completely
        normally.
      </p>
      <p>
        Want to change or withdraw your choice later? Click <strong>&quot;Change cookie preferences&quot;</strong> at
        the bottom of any page. The banner reappears and your new choice takes effect immediately. Withdrawing is
        always possible and just as easy as giving consent.
      </p>

      <h2>4. Deleting cookies in your browser</h2>
      <p>
        You can always delete or block cookies yourself via your browser settings
        (Chrome, Firefox, Safari or Edge → settings → privacy). Note: if you block essential cookies,
        you won't be able to log in anymore.
      </p>

      <h2>5. Questions</h2>
      <p>
        Questions about this policy? Email <a href="mailto:support@clavify.io">support@clavify.io</a>.
        How we handle your data in general is explained in the <Link href="/privacy">privacy policy</Link>.
      </p>
    </article>
  )
}

export default async function CookiebeleidPage({ params }: { params: Promise<{ locale: string }> }) {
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
            <span>{isEn ? 'Cookie policy' : 'Cookiebeleid'}</span>
          </div>
          <h1 className="text-3xl font-extrabold mb-3" style={{ letterSpacing: '-0.5px' }}>{isEn ? 'Cookie policy' : 'Cookiebeleid'}</h1>
          <p style={{ color: '#6b7280', fontSize: 14 }}>{isEn ? `Last updated: ${lastUpdated}` : `Laatst bijgewerkt: ${laatstBijgewerkt}`}</p>
        </div>

        {isEn ? <CookiebeleidEn /> : <CookiebeleidNl />}
      </div>

      <Footer />
    </main>
  )
}
