-- Protect the three documented statuses used by the core product table.
-- Bulk source tables and identity-only staging remain unaffected.
ALTER TABLE public.products ADD CONSTRAINT vv_products_canonical_vegan_status CHECK (vegan_status IS NOT NULL AND vegan_status IN ('Vegan','Not Vegan','Needs Verification'));