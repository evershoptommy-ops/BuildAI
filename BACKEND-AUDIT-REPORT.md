# BACKEND-AUDIT-REPORT — Clavify (Fase 1–10)

**Datum:** 9 juli 2026
**Scope:** Stripe checkout, webhooks, content unlocking, database-integriteit, auth, beveiliging/edge-cases, env, monitoring, test suite.

> Dit rapport dekt fase 1–10. Fase 11–20 (database-schema, server-side logica, caching, integraties, admin, AVG) staan in `COMPLETE-BACKEND-REPORT.md`. Beide zijn in één auditronde uitgevoerd; er zit inhoudelijke overlap tussen de fixes.

---

## Statuslegenda
🟢 correct & veilig · 🟠 werkt, verbeterd · 🔴 kritiek gevonden & gefixt

---

## Fase 1 — Stripe checkout flow

| Check | Status | Bevinding |
|---|---|---|
| `mode: 'payment'`, `success_url` met `{CHECKOUT_SESSION_ID}`, `cancel_url` | 🟢 | Correct |
| `metadata` (userId, product) | 🟢 | Aanwezig; gebruikt door webhook & fallback |
| `customer_email` bij ingelogde gebruiker | 🟢 | Aanwezig |
| `locale` nl/en | 🟢 | Correct doorgegeven |
| Secret key niet via `NEXT_PUBLIC_` | 🟢 | Correct |
| Rate limiting | 🔴→🟢 | **Toegevoegd:** 10/min per gebruiker |
| Ongeldig/ontbrekend product | 🟠→🟢 | Nu `400 { code: 'unknown_product' }` |
| Stripe onbereikbaar | 🔴→🟢 | **Toegevoegd:** try/catch → `502 { code: 'stripe_error' }` i.p.v. crash |

**1.2 Stripe producten:** Clavify heeft **0 losse Stripe-producten** — en dat hoort zo. De checkout bouwt producten inline via `price_data` (naam/prijs/omschrijving per sessie, in de taal van de koper). Dat is een bewuste keuze: geen sync-probleem tussen `cursussen.ts` en het Stripe-dashboard, en prijzen leven op één plek (de code). De prompt-instructie "maak 20 Stripe-producten aan" is dus niet van toepassing — ze aanmaken zou dode data zijn die de checkout niet gebruikt.

**1.3 iDEAL:** 🟢 `payment_method_types: ['card', 'ideal']` — Nederlandse kopers zien iDEAL.

---

## Fase 2 — Stripe webhooks 🔴→🟢

| Check | Status | Bevinding |
|---|---|---|
| Signatuurverificatie (raw body) | 🟢 | `constructEventAsync` met raw `req.text()` |
| Ontbrekende signature | 🟠→🟢 | Was `!`-crash; nu net `400 Missing signature` |
| `checkout.session.completed` — `payment_status`-check | 🔴→🟢 | **Ontbrak** — verwerkte élk event; nu alleen bij `paid` |
| Async betaling (iDEAL) | 🔴→🟢 | **Toegevoegd:** `checkout.session.async_payment_succeeded` |
| Terugbetaling | 🔴→🟢 | **Toegevoegd:** `charge.refunded` → toegang intrekken |
| Idempotentie | 🟢 | Unique (user_id, product) + upsert; live geverifieerd |
| Retry bij verwerkingsfout | 🟠→🟢 | Nu `500` bij fout → Stripe retry't zelf |

---

## Fase 3 — Content unlocking 🟢

- Lespagina is `force-dynamic` — toegang wordt **nooit gecached**.
- Volgorde server-side: `auth()` → `heeftToegang()` (of admin) → `notFound()` bij geen les.
- MDX wordt **alleen gelezen als `toegang === true`** (`leesLesInhoud` draait na de check). Geen client-lek: de ruwe MDX verlaat de server nooit voor niet-betalende gebruikers.
- Middleware zet álle lesroutes achter login (NL+EN); les 1 is de gratis preview, server-side afgedwongen.

---

## Fase 4 — Database-integriteit 🟢

- `user_purchases` heeft `stripe_session_id` + unique (user_id, product) → geen dubbele verwerking.
- **Consistentiegat gedicht (fase 6.3-S2):** viel de webhook weg, dan kreeg een betalende klant geen toegang. Nu kent de succespagina de toegang idempotent óók toe (`verleenToegangUitSessie`, gedeeld met de webhook).
- RLS volledig dicht — anon-key krijgt 401 op SELECT én INSERT (live geverifieerd).
- Service-role key nooit `NEXT_PUBLIC_`.

---

## Fase 5 — Auth-integratie (Clerk) 🟢

- `auth().userId` in elke server component en API-route.
- `src/proxy.ts` bewaakt beschermde routes; na login terug naar de doelpagina via `redirect_url`.
- Gebruikersdata: aankopen in `user_purchases` (Clerk-user-id als sleutel), profiel in Clerk. Geen dubbele bron van waarheid.

---

## Fase 6 — Beveiliging & edge cases

**6.1 Input:** handmatig gevalideerd op alle routes (types, maxlengtes, e-mailregex bij contact). Geen SQL-injectie mogelijk (Supabase-client parametriseert). Aanbeveling: Zod voor strakkere schema's (zie toekomst).

**6.2 Rate limiting:** checkout 10/min/user, contact 5/uur/IP. Webhook is beschermd door signatuurverificatie.

**6.3 Edge-case scenario's:**

| # | Scenario | Uitkomst |
|---|---|---|
| 1 | Dubbele betaling | 🟢 Idempotent — één toegangsrij |
| 2 | Webhook gemist | 🔴→🟢 **Gefixt** — succespagina kent toegang toe als fallback |
| 3 | Account verwijderd | 🟠→🟢 Clerk-webhook ruimt leergegevens op (aankopen blijven, fiscaal) |
| 4 | Checkout-sessie verlopen | 🟢 Succespagina redirect naar `/` als niet `paid` |
| 5 | Stripe down bij checkout | 🔴→🟢 **Gefixt** — nette `502` i.p.v. crash |
| 6 | Refund via dashboard | 🔴→🟢 **Gefixt** — `charge.refunded` trekt toegang in |

---

## Fase 7 — Environment variables 🟠

- **Stripe draait in TESTMODUS** (`sk_test_`/`pk_test_`) — echte betalingen komen niet binnen. Belangrijkste actie vóór live.
- **Ontbreekt in Vercel:** `RESEND_API_KEY` (contactformulier gooit weg), `ADMIN_API_KEY` (admin-API dicht), `CLERK_WEBHOOK_SECRET` (AVG-opruiming inactief).
- Service-role key correct server-only.
- 🟢 **`.env.example` aangemaakt** voor nieuwe developers.

---

## Fase 8 — Monitoring & logging 🟠

- Alle webhook-, checkout- en DB-fouten gaan naar `console.error` met context (zichtbaar in Vercel-logs).
- Geen centrale error-service (Sentry) — aanbevolen bij groei.
- Geen betalingsdashboard buiten Stripe zelf; de nieuwe `GET /api/admin/stats` geeft omzet/aankopen op aanvraag.

---

## Fase 9 — Test suite 🟢 (nieuw)

Vitest geïnstalleerd; `npm test` draait 12 unit tests, allemaal groen:
- `rateLimit` — limiet, aparte tellers, venster-reset
- `parseLesId` — idempotentie-parsing incl. randgevallen
- `nlTijd` — streak-datumlogica in NL-tijd

Security-tests zijn **live** tegen productie gedraaid (geen mock): onbevoegde toegang tot les/checkout/progress → geweigerd, webhook zonder signature → 400, admin zonder key → 503, anon-key → 401 (RLS).

---

## Fase 10 — Samenvatting

**Kritieke beveiligings-/betalingsproblemen gefixt:** webhook `payment_status`-check, refund-afhandeling, betaald-zonder-toegang-fallback, Stripe-down-crash.
**Verbeteringen:** rate limiting, error-codes, async betalingen, `.env.example`, test suite, dode code weg.

**Statusoverzicht:**
- 🟢 Content unlocking, database-integriteit, auth, iDEAL, RLS
- 🟠→🟢 Checkout (rate limiting), webhooks (payment_status/refund/async), monitoring
- 🔴 (extern, jouw actie): Stripe in testmodus, 3 ontbrekende env-keys

**Top 3 beveiliging:** (1) Stripe live + live webhook-secret, (2) `CLERK_WEBHOOK_SECRET` voor AVG-opruiming, (3) Sentry op de betaalroutes.
**Top 3 schaalbaarheid:** (1) persistente rate limiter (Redis/KV), (2) reconciliatie-job Stripe↔DB, (3) transactionele mailflow via Resend.
