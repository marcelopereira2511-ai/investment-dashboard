-- Milestone 4: the Monthly DCA screen lets the user change their chosen method for the
-- current month (with a confirm step in the UI), which needs an upsert on the `month`
-- unique constraint. `dca_decisions` only had select/insert — Postgres requires an UPDATE
-- policy for the ON CONFLICT DO UPDATE path of an upsert to succeed at all.
create policy "dca_decisions updatable by authenticated" on dca_decisions
  for update to authenticated using (true) with check (true);
