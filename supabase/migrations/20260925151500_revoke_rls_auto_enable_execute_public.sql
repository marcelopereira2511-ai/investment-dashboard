-- Follow-up: the previous migration revoked EXECUTE from anon/authenticated directly, but
-- PUBLIC still had it, and anon/authenticated inherit through PUBLIC by default — so the
-- RPC was still callable afterward (verified: same "cannot display a value of type
-- event_trigger" response as before, not a permission-denied error). Revoke from PUBLIC too.
revoke execute on function public.rls_auto_enable() from public;
