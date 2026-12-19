-- Finding 41: enforce validated contribution entry points; remove legacy column-only bypass.
REVOKE INSERT (barcode, contribution_type, description, image_url, user_id) ON public.vv_contributions FROM authenticated;
-- Existing authenticated SELECT/review RPC permissions and the server-side write role are unchanged.
DO $$
BEGIN
 IF has_any_column_privilege('authenticated','public.vv_contributions','INSERT') OR
 NOT has_function_privilege('authenticated','public.vv_submit_contribution_v2(text,text,text,text,text,text,text)','EXECUTE') OR
 NOT has_function_privilege('authenticated','public.vv_submit_contribution(text,text,text,text,text)','EXECUTE') OR
 NOT has_table_privilege('authenticated','public.vv_contributions','SELECT') THEN
  RAISE EXCEPTION 'Unexpected contribution permission state';
 END IF;
END $$;
-- Production migration succeeded. Transactional tests under authenticated role: normal RPC submission, duplicate idempotency, pending points and direct insert denial passed. Rolled back fixture.
