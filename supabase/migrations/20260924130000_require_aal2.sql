-- Defense in depth: require aal2 (MFA already completed) at the RLS level, not just at the
-- frontend auth gate (src/lib/useAuth.ts). A restrictive policy combines with AND across all
-- existing permissive policies, so an aal1-only session (password verified, TOTP not yet
-- challenged this session) is rejected by Postgres itself even if it holds a valid JWT.
do $$
declare
  t text;
begin
  foreach t in array array[
    'assets',
    'target_allocations',
    'sync_runs',
    'position_snapshots',
    'cash_flows',
    'etf_metrics',
    'dca_decisions'
  ]
  loop
    execute format(
      'create policy %I on %I as restrictive for all to authenticated '
      || 'using ((select auth.jwt() ->> ''aal'') = ''aal2'') '
      || 'with check ((select auth.jwt() ->> ''aal'') = ''aal2'');',
      'require_aal2', t
    );
  end loop;
end $$;
