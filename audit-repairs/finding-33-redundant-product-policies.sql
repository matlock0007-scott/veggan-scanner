-- Finding 33: duplicate product policies caused redundant permissive checks.
SET LOCAL lock_timeout='5s';
-- Public SELECT true subsumes the redundant admin SELECT. The two UPDATE policies have identical role and admin membership predicates.
DROP POLICY IF EXISTS vv_admin_product_select ON public.products;
DROP POLICY IF EXISTS vv_admin_update_products ON public.products;

-- Readback verified public SELECT, blocked anonymous INSERT and admin-only authenticated INSERT/UPDATE unchanged.
-- Other permissive policy pairs serve different access paths; retain them.
