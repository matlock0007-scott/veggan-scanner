-- Canonical GTIN identity must be unique in the core authoritative product table.
CREATE UNIQUE INDEX vv_products_unique_barcode_key ON public.products (public.vv_barcode_key(barcode));