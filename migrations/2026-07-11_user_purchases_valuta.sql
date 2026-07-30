-- ============================================================
--  Migratie: valuta-kolom op user_purchases
--  Datum: 2026-07-11
-- ============================================================
--  Meervoudige valuta (EUR/GBP/USD): `amount` staat in de kleinste
--  eenheid van de afgerekende valuta (centen/pence). Deze kolom legt
--  vast wélke valuta dat is, zodat de admin-omzet £/$/€ uit elkaar houdt.
--
--  Bestaande rijen zijn allemaal in euro afgerekend → default 'EUR'.
--  Veilig om meermaals te draaien (add column if not exists).
-- ============================================================

alter table public.user_purchases
  add column if not exists valuta text not null default 'EUR';
