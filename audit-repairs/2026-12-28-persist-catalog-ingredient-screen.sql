-- Applied to production with Supabase migration persist_catalog_ingredient_screen; reference for audit, not rerun blindly.
ALTER TABLE public.vv_bulk_off ADD COLUMN IF NOT EXISTS screen_status text CHECK (screen_status IN ('Vegan','Not Vegan','Needs Verification')), ADD COLUMN IF NOT EXISTS screen_reasons jsonb, ADD COLUMN IF NOT EXISTS screen_warnings jsonb, ADD COLUMN IF NOT EXISTS screen_version text, ADD COLUMN IF NOT EXISTS screen_evidence_hash text, ADD COLUMN IF NOT EXISTS screened_at timestamptz;
ALTER TABLE public.vv_bulk_usda ADD COLUMN IF NOT EXISTS screen_status text CHECK (screen_status IN ('Vegan','Not Vegan','Needs Verification')), ADD COLUMN IF NOT EXISTS screen_reasons jsonb, ADD COLUMN IF NOT EXISTS screen_warnings jsonb, ADD COLUMN IF NOT EXISTS screen_version text, ADD COLUMN IF NOT EXISTS screen_evidence_hash text, ADD COLUMN IF NOT EXISTS screened_at timestamptz;
ALTER TABLE public.vv_alternative_catalog ADD COLUMN IF NOT EXISTS screen_status text CHECK (screen_status IN ('Vegan','Not Vegan','Needs Verification')), ADD COLUMN IF NOT EXISTS screen_reasons jsonb, ADD COLUMN IF NOT EXISTS screen_warnings jsonb, ADD COLUMN IF NOT EXISTS screen_version text, ADD COLUMN IF NOT EXISTS screen_evidence_hash text, ADD COLUMN IF NOT EXISTS screened_at timestamptz;
CREATE OR REPLACE FUNCTION public.vv_invalidate_catalog_screen() RETURNS trigger LANGUAGE plpgsql SET search_path TO '' AS $$
BEGIN
 IF (to_jsonb(NEW)-ARRAY['screen_status','screen_reasons','screen_warnings','screen_version','screen_evidence_hash','screened_at','image']) IS DISTINCT FROM
    (to_jsonb(OLD)-ARRAY['screen_status','screen_reasons','screen_warnings','screen_version','screen_evidence_hash','screened_at','image']) THEN
   NEW.screen_status=NULL; NEW.screen_reasons=NULL; NEW.screen_warnings=NULL; NEW.screen_version=NULL; NEW.screen_evidence_hash=NULL; NEW.screened_at=NULL;
 END IF;
 RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.vv_invalidate_catalog_screen() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER vv_invalidate_catalog_screen BEFORE UPDATE ON public.vv_bulk_off FOR EACH ROW EXECUTE FUNCTION public.vv_invalidate_catalog_screen();
CREATE TRIGGER vv_invalidate_catalog_screen BEFORE UPDATE ON public.vv_bulk_usda FOR EACH ROW EXECUTE FUNCTION public.vv_invalidate_catalog_screen();
CREATE TRIGGER vv_invalidate_catalog_screen BEFORE UPDATE ON public.vv_alternative_catalog FOR EACH ROW EXECUTE FUNCTION public.vv_invalidate_catalog_screen();
CREATE SCHEMA IF NOT EXISTS vv_screen_private;
REVOKE ALL ON SCHEMA vv_screen_private FROM PUBLIC,anon,authenticated;
CREATE TABLE IF NOT EXISTS vv_screen_private.review_results (
 source text NOT NULL CHECK(source IN ('products','vv_product_catalog')),
 barcode text NOT NULL,
 evidence_hash text NOT NULL, screen_version text NOT NULL,
 screen_status text NOT NULL CHECK(screen_status IN ('Vegan','Not Vegan','Needs Verification')),
 screen_reasons jsonb NOT NULL, screen_warnings jsonb NOT NULL, screened_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(source,barcode,evidence_hash)
);
ALTER TABLE vv_screen_private.review_results ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE vv_screen_private.review_results FROM PUBLIC,anon,authenticated;
