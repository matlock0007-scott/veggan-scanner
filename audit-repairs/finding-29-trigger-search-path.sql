-- Finding 29: fixed and read back on production, December 19, 2026 Pacific.
-- Bodies and execution privilege mode are unchanged; all table references already qualified.
ALTER FUNCTION public.set_product_updated_at() SET search_path TO '';
ALTER FUNCTION public.vv_exclude_admin_rewards() SET search_path TO '';
-- Supabase security advisor no longer lists function_search_path_mutable.
-- Readback: pg_proc.proconfig shows search_path="" for both functions.
