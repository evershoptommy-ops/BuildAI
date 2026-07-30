# Clavify — UX & Pagina Audit Report

**Datum:** 7 juli 2026 · **Scope:** volledige site — pagina's, navigatie, betaalflow, auth, leeromgeving, SEO, taal, juridisch en foutafhandeling
**Vorige audit:** de technische audit van 6 juli (beveiliging, performance, a11y) blijft onderaan dit rapport staan als bijlage-verwijzing; deze audit bouwt daarop voort.

---

## Samenvatting

| | Aantal |
|---|---|
| Gevonden problemen | 19 |
| Direct gefixt | 17 |
| Handmatig af te ronden | 2 (KVK/btw-gegevens, Stripe-bevestigingsmail aanzetten) |
| Pagina's aangemaakt | 4 (privacy, voorwaarden, cookiebeleid, global-error) |
| Redirects aangemaakt | 5 (/inloggen, /registreren, /wachtwoord-vergeten, /succes, /privacybeleid) |
| MDX-lessen aangemaakt | 0 — alle 143 lessen bestonden al en zijn geverifieerd tegen de data |

---

## Fase 1 — Pagina-inventarisatie

**Bestond al:** homepage, catalogus, alle 14 cursuspagina's (SSG), alle 143 lespagina's, dashboard (+ mijn-cursussen, voortgang, prestaties, certificaten, instellingen, upgraden, welkom), auth via Clerk (/sign-in, /sign-up incl. wachtwoord-vergeten-flow), /success met Stripe-validatie, 404 en error boundary.

**Gevonden & gefixt:**
1. ❌ `/privacybeleid` en `/voorwaarden` werden gelinkt vanuit de footer maar **bestonden niet** (broken links + wettelijk verplichte pagina's ontbraken) → drie volwaardige juridische pagina's aangemaakt: [/privacy](src/app/privacy/page.tsx), [/voorwaarden](src/app/voorwaarden/page.tsx), [/cookiebeleid](src/app/cookiebeleid/page.tsx) — echte AVG-conforme Nederlandse inhoud die klopt met de werkelijke stack (Clerk, Supabase, Stripe, Vercel, Resend, GA4-na-toestemming)
2. Nederlandse aliassen toegevoegd als 308-redirects: `/inloggen`→`/sign-in`, `/registreren`→`/sign-up`, `/wachtwoord-vergeten`→`/sign-in` (Clerk bevat de resetflow), `/succes`→`/success`, `/privacybeleid`→`/privacy`
3. Juridische pagina's publiek gemaakt in de Clerk-middleware

**Afwijking van de prompt (bewust):** de prompt vraagt om losse /inloggen-, /registreren- en /wachtwoord-vergeten-pagina's — auth draait hier op Clerk-componenten op /sign-in en /sign-up (inclusief resetflow). Nieuwe parallelle pagina's bouwen zou de werkende auth breken; redirects lossen de vindbaarheid op.

## Fase 2 — Navigatie & links

**Gevonden & gefixt:**
4. Footer `#faq`-anchor was broken (FAQ-sectie had geen id, en de anchor werkte alleen op de homepage) → `id="faq"` toegevoegd + link naar `/#faq`
5. Geen actieve state in de hoofdnavigatie → "Cursussen" krijgt nu een paarse underline op cursuspagina's (usePathname)
6. Geen breadcrumbs → [Breadcrumbs-component](src/components/Breadcrumbs.tsx) met JSON-LD BreadcrumbList op alle cursus- én lespagina's (Home › Cursussen › Cursus › Les)
7. Footer-links geüpdatet naar de nieuwe juridische pagina's + Cookiebeleid-link toegevoegd

**Al in orde:** mobiel menu sluit na klik ✓ · nav is sticky ✓ · dropdown werkt op desktop en mobiel ✓ · geen localhost- of "#"-links ✓ · geen social-media-links aanwezig (dus ook niets te fixen)

## Fase 3 — Eerste indruk

**Gevonden & gefixt:**
8. Doelgroep stond nergens above the fold → hero-subtekst begint nu met "Voor Nederlandse ondernemers en zzp'ers" + "zonder programmeerervaring"
9. Btw werd nergens vermeld → "Alle prijzen zijn inclusief btw" bij de prijssectie, "incl. btw" op cursuspagina's
10. Losse-cursus-prijskaart miste de garantie → "14 dagen niet-goed-geld-terug" toegevoegd

**Al in orde:** propositie concreet ✓ · testimonials vóór de prijzen ✓ · stats tellen correct ✓ · FAQ dekt de top-bezwaren ✓ · CTA's actiegericht ✓ · sticky CTA na 400px ✓

## Fase 4 — Mobiel

**Gevonden & gefixt:**
11. Footer-links waren krappe touch-targets → padding toegevoegd

**Al in orde (vorige audit):** horizontale overflow gefixt met `overflow-x: clip` · grids responsive · `prefers-reduced-motion` globaal · geen canvas/particles op de site
**Opmerking:** beschrijvende teksten van 13-14px op kaarten zijn een bewuste designkeuze; de leesteksten in lessen (prose) zijn 16px+.

## Fase 5 — Betalingsflow

**Gevonden & gefixt:**
12. Stripe-checkout stond niet expliciet op Nederlands → `locale: 'nl'` (checkout + foutmeldingen nu NL)
13. E-mailadres werd niet vooringevuld → `customer_email` uit het Clerk-account

**Al in orde:** iDEAL actief ✓ · productnaam/omschrijving/prijs op de Stripe-pagina ✓ · /success server-side afgeschermd (ongeldige of onbetaalde sessie → redirect) ✓ · directe toegang na betaling via webhook ✓

**Handmatig:** ⚠️ zet in het Stripe-dashboard (Settings → Emails) de **betalingsbevestiging** aan — er is geen Klaviyo in dit project (zie onder), Stripe's eigen bonnetjes-mail is de juiste eerste stap.

## Fase 6 — Inloggen & accounts

**Gevonden & gefixt:**
14. Clerk-schermen (inloggen, registreren, wachtwoord vergeten, foutmeldingen) waren Engels → `@clerk/localizations` nlNL toegevoegd; alles nu Nederlands, inclusief "Dit e-mailadres is al in gebruik"

**Al in orde:** redirect terug naar de bezochte pagina na login (Clerk `redirect_url`) ✓ · persistent sessions ✓ · betaalde lessen tonen een paywall i.p.v. content ✓ · API's geven nette 401's ✓

**Niet van toepassing:** de prompt noemt Klaviyo (`/api/klaviyo/register`, welkomstmails) — **Klaviyo zit niet in dit project**. E-mail loopt via Resend (contactformulier) en Clerk (accountmails). Als je Klaviyo wilt, is dat een aparte integratie-opdracht.

## Fase 7 — Leeromgeving

**Gevonden & gefixt:**
15. Codeblokken hadden geen kopieerknop → [CodeKopieerknoppen](src/components/CodeKopieerknoppen.tsx): hover-knop op desktop, altijd zichtbaar op touch, met "✓ Gekopieerd"-feedback

**Al in orde:** voltooid-knop + voortgang per cursus (opgeslagen in Supabase, hersteld na sluiten browser) ✓ · vorige/volgende-navigatie ✓ · laatste les → "Cursus afronden 🎉" → overzicht met upsell-banner ✓ · alle 143 MDX-lessen aanwezig met echte inhoud (geautomatiseerd geverifieerd) ✓ · lessen bevatten geen afbeeldingen (dus geen next/image-werk)

**Aanbeveling (niet gedaan):** syntax highlighting vergt een parser-dependency (shiki/prism) — zie aanbevelingen.

## Fase 8 — SEO

**Gevonden & gefixt:**
16. Geen structured data → **Course-schema** (incl. Offer, prijs, niveau, werklast) op alle 14 cursuspagina's, **Organization-schema** op de homepage, **BreadcrumbList** op cursus- en lespagina's
17. Nieuwe juridische pagina's toegevoegd aan de sitemap (nu 33 URL's)

**Al in orde (vorige audit):** sitemap.xml · robots.txt · unieke titles/descriptions per pagina · canonicals · OG-tags · next/font · next/image · noindex op betaalde lessen en /success

## Fase 9 — Taal & consistentie

**Resultaat: schoon.** Geen Engelse UI-teksten (treffers waren variabelenamen), geen $-prijzen, datums via `nl-NL`, consequent je-vorm, geen placeholders/TODO's. Knoppen, iconen (lucide) en spacing consistent via de gedeelde componenten.

## Fase 10 — Juridisch & AVG

**Gevonden & gefixt:**
18. **Geen cookiebanner terwijl GA4 onvoorwaardelijk laadde** (AVG-overtreding zodra `NEXT_PUBLIC_GA_ID` gezet wordt) → [CookieBanner](src/components/CookieBanner.tsx): GA4 laadt **uitsluitend na "Accepteren"**, keuze bewaard in localStorage (12 mnd), weigeren = site werkt volledig zonder GA. Vercel Analytics is cookieloos en mag zonder toestemming (zo ook beschreven in het cookiebeleid).
19. Juridische pagina's (zie Fase 1) — inclusief herroepingsrecht (14 dagen, met digitale-content-uitzondering + de eigen niet-goed-geld-terug-garantie), aansprakelijkheid en Nederlands recht

**Handmatig:** ⚠️ **KVK-nummer, btw-nummer en vestigings-/postadres** zijn wettelijk verplicht op de site maar zijn bedrijfsgegevens die ik niet kan verzinnen. Plek: de footer-onderbalk en sectie 1 van /voorwaarden en /privacy. Lever ze aan, dan zet ik ze erin (5 minuten werk).

## Fase 11 — Foutafhandeling

**Gevonden & gefixt:**
20. Geen vangnet voor fouten in de root-layout → [global-error.tsx](src/app/global-error.tsx) toegevoegd (het "/500"-equivalent in de App Router)

**Al in orde:** not-found.tsx + error.tsx in merkstijl ✓ · API-routes met try/catch en Nederlandse JSON-fouten zonder gevoelige details ✓ · formuliervalidatie NL ✓
**Niet van toepassing:** Klaviyo-mails (bestaat niet in dit project — zie Fase 6).

---

## Handmatig te doen (2)

1. **KVK + btw-nummer + adres** aanleveren → footer + juridische pagina's (wettelijk verplicht voor een NL-webshop)
2. **Stripe dashboard:** betalingsbevestigings-mails aanzetten (Settings → Emails → "Successful payments")

Eerder openstaand en nog steeds actueel: `NEXT_PUBLIC_GA_ID` en `RESEND_API_KEY` in Vercel invullen; OG-afbeelding (1200×630) toevoegen als `src/app/opengraph-image.png`.

## Top 5 aanbevelingen (buiten scope, wel conversie-impact)

1. **Syntax highlighting in lessen** (shiki, server-side) — de doelgroep kijkt uren naar codeblokken; gekleurde code leest aanzienlijk prettiger
2. **Per-cursus OG-afbeeldingen** via `next/og` — gedeelde cursuslinks op LinkedIn/WhatsApp krijgen dan een visuele kaart met titel + prijs
3. **E-mail-flows**: welkomstmail na registratie en een "je cursus staat klaar"-mail na aankoop (via Resend of alsnog Klaviyo) — nu is Stripe's bonnetje het enige contactmoment
4. **Reviews/testimonials per cursus** op de detailpagina's (nu alleen site-breed op de homepage) + AggregateRating in het Course-schema zodra er echte reviews zijn
5. **Zoekfunctie in de lesviewer-sidebar** zodra studenten meerdere cursussen bezitten (143 lessen wordt veel scrollen)

**Technische schuld:** rate limiting op publieke API's (Upstash) · avatar-bronbestanden verkleinen (500-600 KB in git) · de resterende `#4b5563`-contrasten in het ingelogde dashboard.

## Lighthouse-schatting (homepage, mobiel)

| Categorie | Vóór deze audit | Ná |
|---|---|---|
| Performance | ~85-95 | ~85-95 (ongewijzigd — cookiebanner is licht) |
| Accessibility | ~95 | ~95+ (breadcrumb-nav, touch-targets) |
| Best Practices | ~95 | ~100 (consent vóór tracking) |
| SEO | ~100 | ~100 (nu ook structured data — telt vooral voor rich results, niet de score) |

*De grootste sprongen zaten in de audit van 6 juli (SEO 75→100, Performance 60→90). Draai na deploy een echte Lighthouse-run voor exacte cijfers.*
