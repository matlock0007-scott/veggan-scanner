-- Verified Vegan: durable private sponsorship inbox (additive)
CREATE TABLE public.vv_sponsor_applications (
 id uuid PRIMARY KEY,
 business_name text NOT NULL CHECK (char_length(trim(business_name)) BETWEEN 1 AND 150),
 contact_name text NOT NULL CHECK (char_length(trim(contact_name)) BETWEEN 1 AND 120),
 contact_email text NOT NULL CHECK (char_length(trim(contact_email)) BETWEEN 3 AND 254),
 website text NOT NULL DEFAULT '' CHECK (website = '' OR (website ~* '^https?://' AND char_length(website)<=300)),
 interest text NOT NULL CHECK (char_length(trim(interest)) BETWEEN 1 AND 150),
 details text NOT NULL CHECK (char_length(trim(details)) BETWEEN 1 AND 2500),
 consent boolean NOT NULL CHECK (consent),
 status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
 notification_status text NOT NULL DEFAULT 'pending' CHECK (notification_status IN ('pending','sent','failed','unconfirmed')),
 notification_provider_id text,
 review_notes text NOT NULL DEFAULT '' CHECK(char_length(review_notes)<=3000),
 created_at timestamptz NOT NULL DEFAULT now(),
 reviewed_at timestamptz,
 reviewed_by uuid REFERENCES auth.users(id) ON DELETE SET NULL
);
CREATE UNIQUE INDEX vv_sponsor_unique_pending ON public.vv_sponsor_applications(lower(trim(contact_email)), lower(trim(business_name))) WHERE status='pending';
CREATE INDEX vv_sponsor_status_created ON public.vv_sponsor_applications(status,created_at);
ALTER TABLE public.vv_sponsor_applications ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.vv_sponsor_applications FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.vv_sponsor_applications TO authenticated;
GRANT UPDATE(status, review_notes, reviewed_at, reviewed_by) ON public.vv_sponsor_applications TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.vv_sponsor_applications TO service_role;
CREATE POLICY vv_sponsor_admin_read ON public.vv_sponsor_applications FOR SELECT TO authenticated USING (EXISTS(SELECT 1 FROM public.vv_admins a WHERE a.user_id=(SELECT auth.uid())));
CREATE POLICY vv_sponsor_admin_decide ON public.vv_sponsor_applications FOR UPDATE TO authenticated USING (EXISTS(SELECT 1 FROM public.vv_admins a WHERE a.user_id=(SELECT auth.uid()))) WITH CHECK (EXISTS(SELECT 1 FROM public.vv_admins a WHERE a.user_id=(SELECT auth.uid())));
CREATE FUNCTION public.vv_decide_sponsor_application(p_id uuid,p_decision text,p_notes text DEFAULT '') RETURNS text
LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
DECLARE v_status text;
BEGIN
 IF NOT EXISTS(SELECT 1 FROM public.vv_admins a WHERE a.user_id=(SELECT auth.uid())) THEN RAISE EXCEPTION 'Administrator access required' USING ERRCODE='42501'; END IF;
 v_status:=CASE lower(trim(coalesce(p_decision,''))) WHEN 'approve' THEN 'approved' WHEN 'reject' THEN 'rejected' WHEN 'pending' THEN 'pending' ELSE NULL END;
 IF v_status IS NULL THEN RAISE EXCEPTION 'Invalid decision'; END IF;
 IF v_status='rejected' AND char_length(trim(coalesce(p_notes,'')))=0 THEN RAISE EXCEPTION 'Rejection reason required'; END IF;
 UPDATE public.vv_sponsor_applications SET status=v_status,review_notes=left(trim(coalesce(p_notes,'')),3000),reviewed_at=CASE WHEN v_status='pending' THEN NULL ELSE now() END,reviewed_by=CASE WHEN v_status='pending' THEN NULL ELSE auth.uid() END WHERE id=p_id;
 IF NOT FOUND THEN RAISE EXCEPTION 'Application not found'; END IF;
 RETURN v_status;
END;$$;
REVOKE ALL ON FUNCTION public.vv_decide_sponsor_application(uuid,text,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.vv_decide_sponsor_application(uuid,text,text) TO authenticated;
