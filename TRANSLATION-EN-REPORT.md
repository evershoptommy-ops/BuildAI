# TRANSLATION-EN-REPORT — Volledige Engelse vertaling clavify.io

**Datum:** 7 juli 2026
**Status:** ✅ Live — nl (standaard, geen prefix) + en (prefix `/en/`)

---

## 1. Technische setup

| Onderdeel | Implementatie |
|---|---|
| i18n-framework | next-intl ^4.13 (App Router, `[locale]`-segment) |
| Routing | `localePrefix: 'as-needed'` — NL zonder prefix, EN onder `/en/` |
| Config | `src/i18n/routing.ts`, `src/i18n/request.ts`, `src/i18n/navigation.ts`, plugin in `next.config.ts` |
| Vertalingen | `messages/nl.json` + `messages/en.json` (28 namespaces, ~230 sleutels per taal) |
| Cursusdata | `src/data/cursussen-en.ts` — alle 14 cursussen volledig vertaald (titels, omschrijvingen, watJeLeert, eindopdrachten, 143 lestitels) + tracks + bundels, met NL-fallback |
| Middleware | `src/proxy.ts` — Clerk + next-intl gecombineerd |
| Clerk | `localization={enUS}` op `/en/`, `nlNL` op NL — inlog/registratie volgt de sitetaal |

### Geo-detectie & cookie (getest ✅)
- Land via `x-vercel-ip-country` (op Vercel gezet door het platform; niet spoofbaar van buitenaf).
- Bezoeker buiten NL/BE zonder `NEXT_LOCALE`-cookie → 307 naar `/en/…` (zelfde pad) + cookie `NEXT_LOCALE=en` (1 jaar).
- Cookie aanwezig → **nooit** meer een geo-redirect; handmatige keuze wint altijd.
- NL/BE-bezoekers worden nooit geredirect.
- Redirect alleen op publieke marketingpaden (`/`, `/cursussen…`, juridische pagina's).

### Taalwisselaar (NL | EN)
- Rechtsboven in de navigatie, desktop én mobiel, met `aria-pressed`/`role="group"`.
- Wisselt naar **dezelfde pagina** in de andere taal (`usePathname` is locale-vrij).
- Zet de `NEXT_LOCALE`-cookie vóór de navigatie, zodat de geo-redirect de keuze respecteert.

---

## 2. Wat vertaald is

**Volledig Engels op `/en/`:** homepage (hero, stats, hoe-het-werkt, uitgelichte cursussen, leerpad, voor-wie, testimonials, prijzen incl. vergelijkingstabel, FAQ, CTA), cursuscatalogus (filters, zoeken, kaarten, bundel-CTA), alle 14 cursusdetailpagina's, lespagina-interface (sidebar, voortgang, paywall, navigatie, voltooien-knoppen), succespagina, 404- en foutpagina's, contactformulier, footer (incl. wettelijke bedrijfsgegevens: "CoC" / "VAT"), cookiebanner, en de drie juridische pagina's (privacy, voorwaarden, cookiebeleid) als volwaardige Engelse documenten.

**Vertaalkeuzes (conform de stijlgids):**
- Native marketingtoon, geen letterlijke vertalingen: "Start building today", "Browse the catalog", "Pick your starting point", "Best value".
- AI-termen blijven Engels (agent, RAG, MCP, prompt engineering, vibe coding).
- cursus→course, les→lesson, leerpad→learning path, ZZP'er→freelancer, ondernemer→business owner/entrepreneur, Btw→VAT, KvK→CoC (Chamber of Commerce in de juridische teksten).
- Niveaus: Beginner → Beginner, Gevorderd → Intermediate, Expert → Advanced.
- Prijzen blijven in euro's; Engelse getalnotatie waar relevant (€1,358).
- "De site is Nederlands(talig)" claims zijn uit de EN-teksten gehaald (bijv. footer-tagline en catalogus-subtekst zijn neutraal geformuleerd).

**Lesinhoud (update 7 juli 2026, later op de dag):**
- Alle **143 MDX-lessen (~86.000 woorden) zijn alsnog volledig vertaald** naar `content/cursussen-en/`. De 14 gratis eerste lessen handmatig (Fable 5); de overige 129 via `scripts/vertaal-lessen.mjs` — een hervatbaar script dat Claude Sonnet 5 via de API aanstuurt met de stijlgids als systemprompt en structuurcontroles (kopjes/codeblokken/lengte) vóór het wegschrijven. Kosten: ~€3.
- De lesviewer laadt per les de Engelse versie en valt terug op Nederlands; de notice *"available in Dutch only"* verschijnt alleen nog bij een ontbrekende vertaling (nu: geen).
- Kwaliteitscontrole: alle 143 bestanden gescand op Nederlandse restanten (0 gevonden), kopjes consistent (143× "Recap"/"Assignment"), steekproeven handmatig gelezen.

**Bewust NIET vertaald (scope):**
- Het ingelogde dashboard (mijn-cursussen, voortgang, certificaten, instellingen) blijft Nederlands — de volledige publieke funnel is Engels.
- Juridische pagina's zijn als aparte NL/EN-contentblokken in de pagina opgenomen (niet via JSON) — leesbaarder en makkelijker juridisch te onderhouden.

---

## 3. SEO

- **hreflang** op elke publieke pagina: `nl`, `en` en `x-default` (→ NL), via Metadata API — gecontroleerd in de HTML-output.
- **Canonical** per taalversie (`/cursussen` vs `/en/cursussen`).
- **Unieke EN-metadata** per pagina (titels/omschrijvingen zijn herschreven, geen letterlijke vertalingen).
- **`<html lang>`** wisselt correct (nl/en), Open Graph `locale` nl_NL/en_US.
- **Sitemap** bevat beide taalversies van elke pagina (58 URL's) mét `alternates.languages` per entry.
- **JSON-LD** (Organization, Course, BreadcrumbList) volgt de taal van de pagina; Course-schema houdt `inLanguage: 'nl'` omdat de lesinhoud Nederlands is (eerlijk richting Google).

## 4. Stripe

- Checkout-knop stuurt de actieve locale mee; de API zet `locale: 'en'` op de Stripe-sessie voor Engelse bezoekers (checkout-UI in het Engels, iDEAL blijft beschikbaar).
- Productnaam en -omschrijving in de checkout volgen de sitetaal.
- `success_url`/`cancel_url` behouden de `/en`-prefix, zodat de koper in zijn taal terugkomt.

---

## 5. Kwaliteitscheck (uitgevoerd op de productie-build)

| Test | Resultaat |
|---|---|
| `npm run build` | ✅ 70 statische pagina's, beide locales geprerenderd |
| Alle publieke routes NL + EN (200) | ✅ home, catalogus, 14 detailpagina's, les 1, juridisch, sign-in/up |
| Geo: US zonder cookie op `/` en `/cursussen` | ✅ 307 → `/en(/…)` + cookie gezet |
| Geo: US mét `NEXT_LOCALE=nl` | ✅ geen redirect (keuze gerespecteerd) |
| Geo: NL/BE | ✅ geen redirect |
| Onbekend pad NL/EN | ✅ nette 404 in de juiste taal (was vóór de fix een sign-in-redirect) |
| `/dashboard` anoniem | ✅ 307 naar sign-in (beveiliging intact) |
| Interne links op `/en/…` | ✅ allemaal met `/en`-prefix (0 lekken gevonden) |
| Zichtbare NL-tekst op EN-pagina's | ✅ geen (alle grep-hits waren JSON-sleutelnamen, geen zichtbare tekst) |
| Screenshots NL + EN home + EN cursuspagina | ✅ visueel gecontroleerd |

### Native-speaker flow-simulatie (Amerikaanse bezoeker)
1. Landt op `/` → direct doorgestuurd naar `/en`, ziet "Build your own AI tools and sell them to clients" — geen flits Nederlands. ✅
2. Klikt "Browse the courses" → `/en/cursussen`, filtert op "Automation & Agents", alles Engels. ✅
3. Opent "Build Your First AI Tool" → volledig Engelse detailpagina, prijzen in €, "One-time, incl. VAT". ✅
4. Start les 1 gratis → Engelse interface + eerlijke melding dat de lesinhoud (nog) Nederlands is. ✅
5. Koopt → Stripe-checkout in het Engels, komt terug op `/en/success` ("Payment successful!"). ✅
6. Schakelt naar NL via de taalwisselaar → zelfde pagina in het Nederlands, keuze blijft bewaard (cookie). ✅

---

## 6. Fixes die tijdens de check zijn meegepakt

1. **Middleware-matcher:** het patroon `/(en/)?cursussen(.*)` werkte niet in Clerk's route-matcher → `/en/…`-varianten expliciet opgenomen.
2. **404-regressie voorkomen:** onbekende paden gingen naar sign-in i.p.v. 404. Middleware omgezet naar een expliciete *protected*-lijst (dashboardpaden); alle API-routes checken auth zelf al (401). Onbekende paden geven nu de vertaalde 404.
3. **Oude branding:** sign-in/sign-up toonden nog "BuildAI" → vervangen door "✦ Clavify".
4. **Cookiebeleid aangevuld:** de nieuwe `NEXT_LOCALE`-taalcookie is (NL + EN) gedocumenteerd als noodzakelijke cookie.

## 7. Aanbevolen vervolgstappen

- Lesinhoud (MDX) per cursus vertalen, te beginnen met de gratis les 1 van de drie uitgelichte cursussen (SEO-waarde).
- Dashboard-omgeving vertalen zodra er Engelstalige betalende gebruikers zijn.
- Overwegen: aparte Engelstalige testimonials verzamelen (nu vertaald uit het Nederlands).
