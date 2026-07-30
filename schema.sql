-- ============================================================
--  CLAVIFY — Databaseschema (Supabase / PostgreSQL)
-- ============================================================
--  Dit bestand documenteert het WERKELIJKE schema van Clavify en
--  reproduceert het op een lege database.
--
--  Architectuurkeuze: cursus-, les- en bundeldata leven in de code
--  (src/data/cursussen.ts), niet in de database. Gebruikers leven in
--  Clerk. De database bewaart alleen wat per gebruiker persistent moet
--  zijn: aankopen, lesvoortgang en leerstreaks. De `user_id` is telkens
--  het Clerk-user-id (tekst, bv. "user_3FUf..."), geen foreign key.
-- ============================================================

-- ── Aankopen: welke producten een gebruiker bezit ──
-- product = cursus-slug | bundel-id | 'premium' (legacy)
create table if not exists public.user_purchases (
  id                 uuid primary key default gen_random_uuid(),
  user_id            text not null,
  product            text not null,
  stripe_session_id  text,
  amount             integer,               -- kleinste eenheid van `valuta`; 0 = handmatig verleend
  valuta             text not null default 'EUR',  -- EUR | GBP | USD (waarin `amount` staat)
  purchased_at       timestamptz not null default now(),
  unique (user_id, product)                 -- idempotentie webhook + admin
);
create index if not exists idx_user_purchases_user on public.user_purchases(user_id);

-- ── Lesvoortgang: welke lessen zijn voltooid ──
-- lesson_id heeft het formaat "slug:nummer" (bv. "vibe-coding:3")
create table if not exists public.user_progress (
  id            uuid primary key default gen_random_uuid(),
  user_id       text not null,
  lesson_id     text not null,
  module_id     integer,
  completed_at  timestamptz not null default now(),
  unique (user_id, lesson_id)               -- idempotentie "les voltooien"
);
create index if not exists idx_user_progress_user on public.user_progress(user_id);

-- ── Leerstreaks: dagen-op-rij per gebruiker ──
create table if not exists public.user_streaks (
  id              uuid primary key default gen_random_uuid(),
  user_id         text not null unique,     -- één streakrij per gebruiker
  current_streak  integer not null default 0,
  longest_streak  integer not null default 0,
  last_activity   date,
  updated_at      timestamptz not null default now()
);

-- ── Pageviews: eigen live-analytics voor /admin en /admin/live ──
-- Eén rij per (session_id, path); last_seen wordt elke 30s door /api/beacon
-- bijgewerkt. BEWUST géén unique constraint op (session_id, path): de route
-- doet update-dan-insert in plaats van upsert (src/app/api/beacon/route.ts).
-- user_id is het Clerk-user-id en is null voor uitgelogde bezoekers.
-- Retentie: 90 dagen via /api/cron/page-views-opruimen.
create table if not exists public.page_views (
  id          uuid primary key default gen_random_uuid(),
  session_id  text not null,             -- client-side sessionStorage-id, geen account
  path        text not null,             -- pad inclusief eventuele /en-prefix
  user_id     text,                      -- nullable: alleen bij ingelogde bezoekers
  last_seen   timestamptz not null default now()
);
create index if not exists idx_page_views_last_seen on public.page_views(last_seen desc);
create index if not exists idx_page_views_sessie_pad on public.page_views(session_id, path);
create index if not exists idx_page_views_user on public.page_views(user_id) where user_id is not null;

-- ============================================================
--  Beveiliging (Row Level Security)
-- ============================================================
--  Alle tabellen worden UITSLUITEND benaderd via de service-role key in
--  server-side code (API-routes, server components). De publieke anon-key
--  heeft GEEN rechten op deze tabellen — geverifieerd: SELECT/INSERT met
--  de anon-key geeft HTTP 401 (privileges ingetrokken op rol-niveau).
--
--  RLS staat daarom bewust "gesloten": geen enkele policy voor de anon-rol,
--  waardoor de client niets kan lezen/schrijven. De service-role omzeilt RLS
--  per definitie. Dit is functioneel gelijk aan restrictieve per-user policies,
--  omdat de client de tabellen nooit rechtstreeks aanraakt.
alter table public.user_purchases enable row level security;
alter table public.user_progress  enable row level security;
alter table public.user_streaks    enable row level security;
alter table public.page_views      enable row level security;
-- (geen policies voor anon/authenticated = volledig dicht voor de client)
