-- Real portfolio configuration from BUILD_PROMPT.md §3 — this is the user's actual target
-- allocation, not invented data. Position values, cash flows, and metrics are never seeded
-- here; they only ever come from a real Flex sync or a real manual review (BUILD_PROMPT
-- rule 2.5 — no fake data in production).
--
-- Bitcoin removed from v1 entirely (BUILD_PROMPT §5.3, decided 2026-09-25) — VWCE absorbs
-- its 5pp (60% -> 65%) so the 7 assets still sum to exactly 100.00.
--
-- owner_id (20260925160000_owner_scoped_rls.sql) is NOT NULL with no seed-time default —
-- auth.uid() is null outside a real authenticated request, so it can't backfill itself here.
-- On a fresh environment this means: create the one user first (Supabase dashboard), THEN
-- run this seed — the subquery below fails loudly (not silently) if no user exists yet.
do $$
declare
  the_owner uuid;
begin
  select id into the_owner from auth.users limit 1;
  if the_owner is null then
    raise exception 'seed.sql requires the single app user to already exist in auth.users — create it in the Supabase dashboard first';
  end if;

  insert into assets (id, name, block, asset_type, is_scored, is_synced, currency, owner_id) values
    ('VWCE', 'FTSE All-World (Acc)', 'Core', 'etf', true, true, 'EUR', the_owner),
    ('XAIX', 'AI & Big Data', 'Satellite', 'etf', true, true, 'EUR', the_owner),
    ('XDWH', 'MSCI World Health Care', 'Satellite', 'etf', true, true, 'EUR', the_owner),
    ('XDWS', 'MSCI World Consumer Staples', 'Satellite', 'etf', true, true, 'EUR', the_owner),
    ('EIMI', 'MSCI EM IMI', 'Satellite', 'etf', true, true, 'EUR', the_owner),
    ('IGLN', 'Physical Gold', 'Protection', 'metal', false, true, 'EUR', the_owner),
    ('WSLV', 'Physical Silver', 'Protection', 'metal', false, true, 'EUR', the_owner)
  on conflict (id) do nothing;

  insert into target_allocations (asset_id, target_pct, valid_from, owner_id) values
    ('VWCE', 65.00, '2026-01-01', the_owner),
    ('XAIX', 6.25, '2026-01-01', the_owner),
    ('XDWH', 6.25, '2026-01-01', the_owner),
    ('XDWS', 6.25, '2026-01-01', the_owner),
    ('EIMI', 6.25, '2026-01-01', the_owner),
    ('IGLN', 6.00, '2026-01-01', the_owner),
    ('WSLV', 4.00, '2026-01-01', the_owner)
  -- Explicit conflict target matching the unique constraint added in
  -- 20260925090000_remove_bitcoin.sql — without it, re-running this seed would silently
  -- insert duplicate rows instead of being a no-op (target_allocations.id is always fresh).
  on conflict (asset_id, valid_from) do nothing;
end $$;
