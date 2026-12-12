-- Bitcoin removed from v1 entirely (BUILD_PROMPT §5.3, decided 2026-09-25) — not "unsynced",
-- the row itself is gone. It will be reintroduced only once the IBKR account is upgraded to
-- professional and the Flex/custody question is re-verified. Existing target_allocations
-- version history for the other 7 assets is untouched — only Bitcoin's rows go.
--
-- On a fresh database (via `supabase db reset`) these DELETE/UPDATE statements run before
-- seed.sql populates any data, so they affect 0 rows there — seed.sql alone defines the
-- correct final state for a new environment. On the already-seeded remote project, they fix
-- the live data in place.
delete from target_allocations where asset_id = 'BTC';
delete from assets where id = 'BTC';

-- VWCE absorbs Bitcoin's 5pp so the remaining 7 assets still sum to exactly 100.00.
update target_allocations set target_pct = 65.00 where asset_id = 'VWCE';

-- Incidental fix found while touching this table: nothing enforced one target_pct per
-- (asset_id, valid_from), so re-running seed.sql would have silently inserted duplicate
-- rows (target_allocations.id is always a fresh random uuid, so it never conflicts).
alter table target_allocations
  add constraint target_allocations_asset_valid_from_key unique (asset_id, valid_from);
