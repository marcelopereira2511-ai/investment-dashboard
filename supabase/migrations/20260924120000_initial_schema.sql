-- Initial schema for the investment dashboard (BUILD_PROMPT.md §6).
-- Single-user app: RLS policies gate on `authenticated` rather than a per-row owner_id,
-- since there is exactly one account by design (BUILD_PROMPT §9).

create table if not exists assets (
  id text primary key, -- ticker, e.g. 'VWCE'
  name text not null,
  block text not null check (block in ('Core', 'Satellite', 'Protection', 'Bitcoin')),
  asset_type text not null check (asset_type in ('etf', 'metal', 'crypto')),
  is_scored boolean not null default false,
  is_synced boolean not null default true,
  currency text not null default 'EUR'
);

alter table assets enable row level security;

create policy "assets readable by authenticated" on assets
  for select to authenticated using (true);

-- Versioned target allocation. Append-only: a new row per change, never an update/delete
-- of an existing row (BUILD_PROMPT §8 Settings screen). Callers must pick the row per
-- asset with the latest valid_from that is <= today.
create table if not exists target_allocations (
  id uuid primary key default gen_random_uuid(),
  asset_id text not null references assets(id),
  target_pct numeric(5, 2) not null check (target_pct >= 0 and target_pct <= 100),
  valid_from date not null,
  created_at timestamptz not null default now()
);

create index if not exists target_allocations_asset_valid_from_idx
  on target_allocations (asset_id, valid_from desc);

alter table target_allocations enable row level security;

create policy "target_allocations readable by authenticated" on target_allocations
  for select to authenticated using (true);

create policy "target_allocations insertable by authenticated" on target_allocations
  for insert to authenticated with check (true);

-- One row per sync attempt (BUILD_PROMPT §7.6). Written only by the Edge Function via the
-- service_role key — no insert/update policy is granted to `authenticated`.
create table if not exists sync_runs (
  id uuid primary key default gen_random_uuid(),
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  status text check (status in ('ok', 'error')),
  error_code text,
  error_message text,
  statement_date date
);

alter table sync_runs enable row level security;

create policy "sync_runs readable by authenticated" on sync_runs
  for select to authenticated using (true);

-- Append-only broker snapshots (BUILD_PROMPT §2 rule 2 — IBKR is the single source of
-- truth; the app never edits positions). Unique on (snapshot_date, asset_id) so a re-run
-- for the same statement date upserts instead of duplicating (BUILD_PROMPT §6, §10).
create table if not exists position_snapshots (
  id uuid primary key default gen_random_uuid(),
  sync_run_id uuid not null references sync_runs(id),
  snapshot_date date not null,
  asset_id text not null references assets(id),
  quantity numeric not null,
  close_price numeric not null,
  price_currency text not null,
  fx_rate_to_eur numeric not null,
  value_eur numeric not null,
  cost_basis_eur numeric,
  unique (snapshot_date, asset_id)
);

alter table position_snapshots enable row level security;

create policy "position_snapshots readable by authenticated" on position_snapshots
  for select to authenticated using (true);

-- Deposits/withdrawals from the Flex report, used to split monthly change into
-- contributions vs. market gain/loss (BUILD_PROMPT §7.5). Written only by the Edge
-- Function; source_ref is the idempotency key for re-run safety.
create table if not exists cash_flows (
  id uuid primary key default gen_random_uuid(),
  date date not null,
  amount_eur numeric not null,
  type text not null check (type in ('deposit', 'withdrawal')),
  source_ref text not null unique
);

alter table cash_flows enable row level security;

create policy "cash_flows readable by authenticated" on cash_flows
  for select to authenticated using (true);

-- Manually entered ETF metrics (BUILD_PROMPT §5.4). One row per (asset, metric); each
-- monthly review updates reviewed_at. metric_key values match the scored/informational
-- names in §5.4 (e.g. 'ter_pct', 'tracking_diff_pct', 'domicile', 'sharpe_ratio', ...).
create table if not exists etf_metrics (
  id uuid primary key default gen_random_uuid(),
  asset_id text not null references assets(id),
  metric_key text not null,
  value_numeric numeric,
  value_text text,
  reviewed_at date not null,
  unique (asset_id, metric_key)
);

alter table etf_metrics enable row level security;

create policy "etf_metrics readable by authenticated" on etf_metrics
  for select to authenticated using (true);

create policy "etf_metrics insertable by authenticated" on etf_metrics
  for insert to authenticated with check (true);

create policy "etf_metrics updatable by authenticated" on etf_metrics
  for update to authenticated using (true) with check (true);

-- Which DCA method the user chose for a given month (BUILD_PROMPT §7.2). The dashboard
-- never places orders; this only records the decision.
create table if not exists dca_decisions (
  id uuid primary key default gen_random_uuid(),
  month date not null unique, -- first day of the month
  amount_eur numeric not null,
  method_chosen text not null check (method_chosen in ('proportional', 'rebalance')),
  created_at timestamptz not null default now()
);

alter table dca_decisions enable row level security;

create policy "dca_decisions readable by authenticated" on dca_decisions
  for select to authenticated using (true);

create policy "dca_decisions insertable by authenticated" on dca_decisions
  for insert to authenticated with check (true);
