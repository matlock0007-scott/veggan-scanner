-- Finding 32: six policies unnecessarily repeated session identity/JWT expressions per row.
-- Roles, commands, ownership, pending-state and administrator criteria retained exactly.
SET LOCAL lock_timeout='5s';
ALTER POLICY "Create own profile" ON public.vv_profiles WITH CHECK ((SELECT auth.uid())=user_id);
ALTER POLICY "Update own profile" ON public.vv_profiles USING ((SELECT auth.uid())=user_id) WITH CHECK ((SELECT auth.uid())=user_id);
ALTER POLICY "View own profile" ON public.vv_profiles USING ((SELECT auth.uid())=user_id);
ALTER POLICY "View own contributions" ON public.vv_contributions USING ((SELECT auth.uid())=user_id);
ALTER POLICY "Admin reads public corrections" ON public.vv_public_corrections USING (EXISTS (SELECT 1 FROM public.vv_admins a WHERE a.user_id=(SELECT auth.uid())));
ALTER POLICY vv_animal_app_submit ON public.vv_animal_applications WITH CHECK (applicant_id=(SELECT auth.uid()) AND COALESCE((SELECT auth.jwt())->>'is_anonymous','false')='false' AND status='pending');

-- Live readback confirmed predicates; Supabase auth_rls_initplan warning cleared.
