-- Restrict trigger-only privileged functions from public API roles.
REVOKE EXECUTE ON FUNCTION public.rls_auto_enable() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.vv_sync_approved_photo() FROM PUBLIC, anon, authenticated;