-- Real per-row ownership scoping. Every permissive policy so far has been `USING (true)`
-- for any `authenticated` user — with exactly one account only because enable_signup=false,
-- a setting that already failed silently once today (it was never actually pushed to the
-- remote project despite being declared locally since Milestone 1). This replaces "there is
-- only one user" as an assumption with a real per-row check: auth.uid() = owner_id.

-- Fail loudly instead of guessing if this ever runs against a state other than the single
-- user this app is built for (BUILD_PROMPT §9) — e.g. zero users, or a second one that
-- shouldn't exist.
do $$
declare
  user_count int;
begin
  select count(*) into user_count from auth.users;
  if user_count <> 1 then
    raise exception 'owner_id backfill expects exactly 1 auth.users row, found %', user_count;
  end if;
end $$;

-- 1. Add the column (nullable first — auth.uid() is null in this migration's own session,
--    since there is no request JWT context here, so it cannot be used as the ADD COLUMN
--    default for backfilling existing rows).
alter table assets add column owner_id uuid references auth.users(id);
alter table target_allocations add column owner_id uuid references auth.users(id);
alter table sync_runs add column owner_id uuid references auth.users(id);
alter table position_snapshots add column owner_id uuid references auth.users(id);
alter table cash_flows add column owner_id uuid references auth.users(id);
alter table etf_metrics add column owner_id uuid references auth.users(id);
alter table dca_decisions add column owner_id uuid references auth.users(id);

-- 2. Backfill every existing row with the one real user's id.
update assets set owner_id = (select id from auth.users limit 1);
update target_allocations set owner_id = (select id from auth.users limit 1);
update sync_runs set owner_id = (select id from auth.users limit 1);
update position_snapshots set owner_id = (select id from auth.users limit 1);
update cash_flows set owner_id = (select id from auth.users limit 1);
update etf_metrics set owner_id = (select id from auth.users limit 1);
update dca_decisions set owner_id = (select id from auth.users limit 1);

-- 3. Now that every row has a value, enforce NOT NULL and default new inserts to the
--    calling user automatically (auth.uid() resolves correctly for real API requests,
--    which do carry a JWT — unlike this migration's own session).
alter table assets alter column owner_id set not null, alter column owner_id set default auth.uid();
alter table target_allocations alter column owner_id set not null, alter column owner_id set default auth.uid();
alter table sync_runs alter column owner_id set not null, alter column owner_id set default auth.uid();
alter table position_snapshots alter column owner_id set not null, alter column owner_id set default auth.uid();
alter table cash_flows alter column owner_id set not null, alter column owner_id set default auth.uid();
alter table etf_metrics alter column owner_id set not null, alter column owner_id set default auth.uid();
alter table dca_decisions alter column owner_id set not null, alter column owner_id set default auth.uid();

-- 4. Replace every USING(true)/WITH CHECK(true) permissive policy with an owner check.
--    The existing `require_aal2` restrictive policy on each table is untouched — it already
--    ANDs with these, so the effective rule becomes "aal2 AND owner match", not either alone.
alter policy "assets readable by authenticated" on assets
  using (auth.uid() = owner_id);

alter policy "target_allocations readable by authenticated" on target_allocations
  using (auth.uid() = owner_id);
alter policy "target_allocations insertable by authenticated" on target_allocations
  with check (auth.uid() = owner_id);

alter policy "sync_runs readable by authenticated" on sync_runs
  using (auth.uid() = owner_id);

alter policy "position_snapshots readable by authenticated" on position_snapshots
  using (auth.uid() = owner_id);

alter policy "cash_flows readable by authenticated" on cash_flows
  using (auth.uid() = owner_id);

alter policy "etf_metrics readable by authenticated" on etf_metrics
  using (auth.uid() = owner_id);
alter policy "etf_metrics insertable by authenticated" on etf_metrics
  with check (auth.uid() = owner_id);
alter policy "etf_metrics updatable by authenticated" on etf_metrics
  using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

alter policy "dca_decisions readable by authenticated" on dca_decisions
  using (auth.uid() = owner_id);
alter policy "dca_decisions insertable by authenticated" on dca_decisions
  with check (auth.uid() = owner_id);
alter policy "dca_decisions updatable by authenticated" on dca_decisions
  using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
