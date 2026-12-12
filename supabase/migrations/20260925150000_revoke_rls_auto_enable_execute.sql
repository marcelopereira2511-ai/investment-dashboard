-- Security Advisor WARN: public.rls_auto_enable() (a Supabase-platform event-trigger
-- function that auto-enables RLS on newly created tables, not something this app wrote)
-- had EXECUTE granted to anon/authenticated, making it callable via
-- /rest/v1/rpc/rls_auto_enable. Verified via a real RPC call as anon that this was not
-- actually exploitable (Postgres rejects it: "cannot display a value of type
-- event_trigger", since its return type isn't serialisable over PostgREST) — but there is
-- no reason for these roles to have EXECUTE on it at all, so revoke it. This does not
-- affect the event trigger itself, which fires automatically on DDL regardless of
-- EXECUTE grants; it only closes the unnecessary REST exposure.
revoke execute on function public.rls_auto_enable() from anon, authenticated;
