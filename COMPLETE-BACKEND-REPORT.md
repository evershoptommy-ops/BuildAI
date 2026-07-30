# COMPLETE-BACKEND-REPORT — Clavify

**Datum:** 9 juli 2026
**Scope:** Fase 1–20 (Stripe, webhooks, content unlocking, database, server-side logica, caching, integraties, admin, AVG, systeemtests)

---

## Vooraf: architectuur vs. de aanname in de audit-prompt

De audit-prompt gaat uit van een architectuur die Clavify **bewust niet heeft**. Dat is geen tekortkoming maar een keuze — en het bepaalt wat wél en niet zinvol was om te fixen. Het verschil, expliciet:

| Prompt neemt aan | Werkelijkheid bij Clavify |
|---|---|
| Tabellen `users`, `cursussen`, `lessen`, `enrollments`, `reviews`, `email_logs` | Cursus-/les-/bundeldata leven in **code** (`src/data/cursussen.ts`); gebruikers in **Clerk**. De DB bewaart enkel `user_purchases`, `user_progress`, `user_streaks` |
| Klaviyo-integratie (lijsten, events, cron) | **Geen Klaviyo.** Analytics loopt via GA4 + Vercel Analytics |
| Abonnementen (`subscription`, vervaldatums) | **Alleen eenmalige aankopen** — levenslange toegang |
| Resend voor transactionele mails (aankoop/welkom) | Resend **alleen** voor het contactformulier; Stripe stuurt zelf het betaalbewijs |
| `/inloggen`, `/registreren` als auth-URL's | Clavify gebruikt `/sign-in`, `/sign-up` |

Ik heb daarom **niet** tien spooktabellen en een dode Klaviyo-koppeling aangemaakt die de app nooit aanroept. In plaats daarvan: het echte systeem doorgelicht, echte gaten gedicht, en concreet nuttige backend-functies gebouwd (admin-API, AVG-opruiming, rate limiting, refund-afhandeling).

---

## Executive summary

- **Kritieke problemen gevonden & gefixt:** 3
- **Gemiddelde problemen (werkt, maar niet optimaal) gefixt:** 5
- **Kleine verbeteringen:** 4
- **Vereist jóúw handmatige actie (buiten code):** 4 (zie onderaan)

De kern — betalingen, toegangscontrole en dataveiligheid — was al fundamenteel gezond: auth op elke gevoelige route, RLS volledig dicht, webhook-signatuurverificatie aanwezig, content unlocking server-side afgedwongen. De fixes maken het robuuster (refunds, async betalingen, rate limiting) en vullen ontbrekende operationele stukken aan (admin, AVG).

---

## Database status

| Onderdeel | Status |
|---|---|
| `user_purchases` (id, user_id, product, stripe_session_id, amount, purchased_at) | ✅ Aanwezig, unique (user_id, product) |
| `user_progress` (id, user_id, lesson_id, module_id, completed_at) | ✅ Aanwezig, unique (user_id, lesson_id) |
| `user_streaks` (id, user_id, current_streak, longest_streak, last_activity, updated_at) | ✅ Aanwezig, unique (user_id) |
| RLS op alle tabellen | ✅ Volledig dicht — anon-key krijgt HTTP 401 op SELECT én INSERT (live geverifieerd) |
| Unique constraints (idempotentie) | ✅ Geverifieerd: 2× upsert = 1 rij; dubbele streak-insert = 409 |
| `schema.sql` (reproduceerbaar schema) | ✅ **Aangemaakt** in de root |
| `.env.example` | ✅ **Aangemaakt** |
| Aparte users/cursussen/lessen/enrollments/reviews/email_logs | ⚪ N.v.t. — bewuste architectuurkeuze (data in code + Clerk) |

---

## Backend status per component

| Component | Status | Toelichting |
|---|---|---|
| Stripe checkout | 🟠 → ✅ | Werkte; nu + rate limiting (10/min/user), nette error-codes, Stripe-down afgevangen (502). **Draait in TESTMODUS** — zie kritieke bevindingen |
| Stripe webhooks | 🔴 → ✅ | Verwerkte alleen `checkout.session.completed` zonder `payment_status`-check en zonder refund-afhandeling. Nu: paid-check, `async_payment_succeeded` (iDEAL), `charge.refunded` → toegang intrekken, 500-bij-fout zodat Stripe retry't |
| Content unlocking | ✅ | Server-side afgedwongen: `force-dynamic`, `auth()` + `heeftToegang()` + `notFound()`, MDX alleen gelezen als toegang=true. Geen client-lek |
| Klaviyo | ⚪ | Niet aanwezig en niet gebouwd — geen onderdeel van dit product |
| Resend e-mail | 🟠 | Code correct; **`RESEND_API_KEY` ontbreekt in Vercel** → contactformulier gooit berichten stil weg. Geen transactionele mailflow (bewust) |
| Admin-functionaliteit | ❌ → ✅ | **Nieuw gebouwd:** 5 routes onder `/api/admin/*`, beveiligd met `ADMIN_API_KEY` |
| AVG-compliance | 🟠 → ✅ | **Nieuw:** Clerk `user.deleted`-webhook ruimt leergegevens op; aankopen blijven (fiscale bewaarplicht 7 jaar) |

---

## Top 5 kritieke bevindingen (gevonden & opgelost)

**1. 🔴 Webhook verleende toegang zonder `payment_status`-check**
De handler verwerkte élk `checkout.session.completed`-event, ook als de betaling nog niet rond was. Bij async betaalmethoden (iDEAL) kan dat event vroeg binnenkomen. **Fix:** alleen verwerken bij `payment_status === 'paid'`, plus een aparte handler voor `checkout.session.async_payment_succeeded`.

**2. 🔴 Terugbetalingen trokken geen toegang in**
Een refund via het Stripe-dashboard liet de cursustoegang gewoon staan — de klant hield het product na zijn geld terug. **Fix:** `charge.refunded`-handler zoekt de bijbehorende checkout-sessie op en verwijdert de aankoop, waardoor de toegang vervalt.

**3. 🔴 Stripe draait in TESTMODUS**
`STRIPE_SECRET_KEY` en de publishable key beginnen met `sk_test_`/`pk_test_`. Echte betalingen komen niet binnen. Dit is de belangrijkste blokkade vóór live gaan — **vereist jouw actie** (zie onderaan), geen code-fix.

**4. 🟠 Geen rate limiting op publieke API-routes**
`/api/checkout` en `/api/contact` konden ongelimiteerd worden aangeroepen. **Fix:** lichte in-memory limiter — checkout 10/min per gebruiker, contact 5/uur per IP.

**5. 🟠 Geen admin-gereedschap & geen AVG-opruiming**
Er was geen manier om handmatig toegang te verlenen/intrekken of om data op te ruimen bij accountverwijdering. **Fix:** volledige admin-API + Clerk-webhook (details hieronder).

---

## Wat er nieuw gebouwd is

**Admin-API** (`/api/admin/*`, header `x-admin-key: <ADMIN_API_KEY>`):
- `POST /grant-access` `{ user_email, cursus_slug }` — handmatig toegang verlenen (idempotent)
- `POST /revoke-access` `{ user_email, cursus_slug }` — toegang intrekken
- `GET  /user?email=…` — Clerk-profiel + aankopen + voortgang van één gebruiker
- `GET  /stats` — totaal gebruikers, aankopen, omzet, verkoop per product
- `POST /resend-email` — eerlijke 501 (geen transactionele mailflow om opnieuw te sturen)

Zonder `ADMIN_API_KEY` is de hele admin-API dicht (503). Live geverifieerd.

**AVG account-verwijdering** (`/api/clerk-webhook`): op Clerk's `user.deleted`-event worden `user_progress` en `user_streaks` van die gebruiker verwijderd (recht op vergetelheid); `user_purchases` blijft (fiscale bewaarplicht). Svix-signatuurverificatie.

**Overig:** `schema.sql`, `.env.example`, dode anon-Supabaseclient verwijderd, `select('*')` in de progress-route vervangen door expliciete kolommen, consistente `{ error, code }`-responses op de gefixte routes.

---

## Fase 19 — live testresultaten

| Test | Resultaat |
|---|---|
| Betaalde les zonder inloggen | ✅ 307 → `/sign-in` |
| `/api/checkout` zonder auth | ✅ 401 |
| Webhook zonder Stripe-signature | ✅ 400 "Missing signature" |
| `/api/progress` zonder auth | ✅ 401 |
| Andermans voortgang ophalen | ✅ Onmogelijk — query filtert altijd op de eigen `userId` uit `auth()` |
| Admin-routes zonder key | ✅ 503 (dicht) |
| Dubbel webhook-event | ✅ Idempotent via unique (user_id, product) + upsert |
| Anon-key leest gebruikersdata | ✅ 401 (RLS dicht) |

---

## Wat handmatige aandacht vereist (buiten de code)

1. **Stripe naar live-modus** — vervang `sk_test_`/`pk_test_` door `sk_live_`/`pk_live_` in Vercel, en maak een live webhook-endpoint aan (`https://www.clavify.io/api/webhook`) met een nieuwe `STRIPE_WEBHOOK_SECRET`. Abonneer op: `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `charge.refunded`.
2. **`RESEND_API_KEY` in Vercel** — anders blijft het contactformulier berichten wegwerpen.
3. **`ADMIN_API_KEY` in Vercel** — genereer een lange willekeurige waarde; pas dán werkt de admin-API.
4. **`CLERK_WEBHOOK_SECRET` in Vercel** + endpoint in het Clerk-dashboard (`/api/clerk-webhook`, event `user.deleted`) — pas dán draait de AVG-opruiming.
5. **Supabase Point-in-Time Recovery** — controleer in het Supabase-dashboard of automatische backups aanstaan (fase 17); dit valt buiten de codebase.

---

## Aanbevelingen voor de toekomst

1. **Persistente rate limiting** — de huidige in-memory limiter reset per serverless-instance. Bij groei: Upstash Redis of Vercel KV voor een harde globale limiet.
2. **Foutmonitoring** — koppel Sentry (of Vercel's ingebouwde logging-alerts) op de webhook- en checkout-routes; nu leven fouten alleen in `console.error`.
3. **Transactionele mailflow** — een aankoopbevestiging en welkomstmail via Resend (de admin `resend-email`-route staat er al klaar voor). Meteen de plek om de e-mailfunnel voor gratis accounts te bouwen.
4. **Zod-validatie** — de API-inputs worden nu handmatig gevalideerd (werkt prima); Zod-schemas maken het strakker en zelf-documenterend zodra de API's groeien.
5. **Reconciliatie-job** — een periodieke check die Stripe-betalingen vergelijkt met `user_purchases`, zodat een gemiste webhook (Stripe down, deploy-moment) automatisch wordt rechtgezet in plaats van een klant die betaalde zonder toegang.
