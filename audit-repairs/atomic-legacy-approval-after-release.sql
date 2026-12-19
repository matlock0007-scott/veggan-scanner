-- Applied after successful GitHub Pages deployment of 09cae96.
-- Legacy clients can submit and reject; approving now requires the updated app.
CREATE OR REPLACE FUNCTION public.vv_submit_contribution(p_barcode text,p_type text,p_description text DEFAULT NULL,p_image_url text DEFAULT NULL,p_ingredients text DEFAULT NULL)
RETURNS bigint LANGUAGE sql SECURITY DEFINER SET search_path='' AS $$
 SELECT public.vv_submit_contribution_v2(p_barcode,p_type,p_description,p_image_url,p_ingredients,NULL,NULL)
$$;
CREATE OR REPLACE FUNCTION public.vv_review_public_correction(p_id uuid,p_approve boolean)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
 IF p_approve IS DISTINCT FROM false THEN RAISE EXCEPTION 'Refresh Verified Vegan to approve using the atomic review'; END IF;
 PERFORM public.vv_review_public_correction_v2(p_id,false,NULL,NULL,NULL,NULL,NULL);
END $$;
CREATE OR REPLACE FUNCTION public.vv_review_contribution(p_id bigint,p_approve boolean)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
 IF p_approve IS DISTINCT FROM false THEN RAISE EXCEPTION 'Refresh Verified Vegan to approve using the atomic review'; END IF;
 PERFORM public.vv_review_contribution_v2(p_id,false,NULL,NULL,NULL,NULL,NULL);
END $$;
REVOKE ALL ON FUNCTION public.vv_submit_contribution(text,text,text,text,text) FROM PUBLIC,anon;
REVOKE ALL ON FUNCTION public.vv_review_contribution(bigint,boolean),public.vv_review_public_correction(uuid,boolean) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.vv_submit_contribution(text,text,text,text,text),public.vv_review_contribution(bigint,boolean),public.vv_review_public_correction(uuid,boolean) TO authenticated;
