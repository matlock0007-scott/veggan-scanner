-- Quarantine three historical image associations that conflict with the submitted barcode.
-- Original storage files and approved contribution history are retained.
WITH candidates AS (
 SELECT DISTINCT p.id,p.image_url FROM public.products p
 JOIN public.vv_public_corrections c ON p.image_url=c.image_url AND public.vv_barcode_key(p.barcode)=public.vv_barcode_key(c.barcode)
 WHERE c.status='approved' AND c.contribution_type='product_photo'
 AND c.barcode IN ('04056489906179','0074305055164','0074305011283')
 AND split_part(regexp_replace(c.image_url,'^.*/',''),'-',1)='074305001161'
 AND NOT public.vv_photo_matches(c.image_url,c.barcode)
), updated AS (
 UPDATE public.products p SET image_url=NULL,updated_at=now()
 FROM candidates c WHERE p.id=c.id AND p.image_url=c.image_url RETURNING p.barcode
)
SELECT count(*) AS quarantined FROM updated;