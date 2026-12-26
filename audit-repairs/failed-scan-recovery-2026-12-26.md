# Priority 1 — actual failed-scan recovery, December 26, 2026
## Live results
Three new distinct exact UPCs inserted into public.products after checking the other three live product tables and the unique canonical barcode index. Separate SELECT read-back returned all three (IDs 152–154). Database size 1629 MB, within existing 5 GiB limit. This is identity recovery, not blanket vegan verification.
- 827854005919 / 00827854005919, Tom's of Maine Rose & Vanilla Deodorant 3.25 oz: Needs Verification; exact identity from https://greensnutrition.com/products/rose-vanilla-deodorant-274680 and https://mastervaluewholesale.com/products/toms-of-maine-deodorant-rose-vanilla-325-oz-pack-of-12 . Current complete ingredients not established; no photo.
- 087614029863 / 00087614029863, Swanson Synergistic Eye Health, Lutein & Zeaxanthin, 60 softgels: Needs Verification; same UPC has conflicting gelatin and vegan softgel listings. https://www.vitacost.com/products/swanson-vitamins-synergistic-eye-health-60-softgels-109055 ; https://www.target.com/p/-/A-1006440752 ; https://www.drmax.pl/swanson-luteina-i-zeaksantyna-suplement-diety-60-kapsulek-100014345 . No imported ingredients/photo.
- 309047281602 / 00309047281602, Major Pharmaceuticals Docusate Sodium 250 mg, 100 softgels: Not Vegan, confirmed gelatin on manufacturer label hosted by NIH DailyMed (effective 2026-03-31, NDC 0904-7281-60), exact UPC/100 count corroborated by https://www.target.com/p/-/A-1008419376 and https://fda.report/DailyMed/93ef6486-0930-41e3-a2c6-44af7e37e98b . Primary label https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=93ef6486-0930-41e3-a2c6-44af7e37e98b . Factual ingredient names stored, no photo.
Source links and review dates persisted in vegan_reason; no private scan identifiers or user details queried or exported. No live app code change or spend. Database write/readback confirmed. Live anonymous manual barcode lookup on https://verifiedvegan.app for 827854005919 subsequently displayed Rose & Vanilla Deodorant, 3.25 oz, Tom's of Maine, Product: Supabase, Needs Verification and the stored evidence reason. No account required. Physical phone-camera scan and the other two UI lookups remain pending.

## Repeatable priority work
Run the aggregate read-only query below at beginning of hourly recovery; it selects missing previously scanned valid GTINs, not users or sessions. Revalidate cross-source absence and current source evidence before any insert. Do not use the truncated 8-digit suffix of a longer code as an equivalent; only use a shorter representation when the removed characters are leading zero padding. Prefer manufacturer/official open data or independent corroboration of exact identity, only store permitted factual fields and source URLs, do not copy photos or protected descriptions. In the absence of complete reliable ingredient evidence use Needs Verification with explicit reason; conflicting evidence never marked Vegan. Do not promote a search snippet alone, names without UPC, similar variants, or suspicious/duplicate storefronts. Keep a dated reviewed-code ledger in audit notes so unresolvable codes do not consume successive runs without new evidence. No paid APIs or quota increases. Use bounded atomic duplicate-guarded inserts and confirm read-back. As before, preserve source rights, global caps, existing import writer locks and all approved scanner/homepage protections.

```sql
WITH failed AS (
 SELECT public.vv_barcode_key(code) AS key, count(*) AS scans,
        max(created_at) AS last_scan
 FROM public.vv_analytics_events
 WHERE kind='scan'
   AND nullif(trim(coalesce(product_name,'')),'') IS NULL
   AND created_at >= now()-interval '30 days'
   AND public.vv_barcode_key(code) IS NOT NULL
 GROUP BY 1
)
SELECT f.key, f.scans, f.last_scan
FROM failed f
WHERE NOT EXISTS (SELECT 1 FROM public.products p WHERE public.vv_barcode_key(p.barcode)=f.key)
  AND NOT EXISTS (SELECT 1 FROM public.vv_catalog_identity i WHERE i.code=f.key)
  AND NOT EXISTS (SELECT 1 FROM public.vv_bulk_off o WHERE o.code IN(f.key, CASE WHEN left(f.key,1)='0' THEN right(f.key,13) END, CASE WHEN left(f.key,2)='00' THEN right(f.key,12) END, CASE WHEN left(f.key,6)='000000' THEN right(f.key,8) END))
  AND NOT EXISTS (SELECT 1 FROM public.vv_bulk_usda u WHERE u.code IN(f.key, CASE WHEN left(f.key,1)='0' THEN right(f.key,13) END, CASE WHEN left(f.key,2)='00' THEN right(f.key,12) END, CASE WHEN left(f.key,6)='000000' THEN right(f.key,8) END))
ORDER BY f.scans DESC,f.last_scan DESC LIMIT 20;
```

Investigated but insufficient independent exact evidence this pass: 194346571031, 500300458001, 071117002751 (one retailer), 544000003536, 029294627335, 003852219750, 030772219850 (suspicious repeated storefront content), 013562072699, 898220066414, 800046663043, 850030995001, 160000502789, 041833004834, 005453004834, 089836165428, 089836173331, 089836187826, 089833173426. Do not guess or substitute a near barcode.
## Broader automatic discovery
Prior edge checkpoint priority1-barcode-fallback-2026-12-26.md remains open: server lookup connectivity repaired but open-food server currently food-only and client filter food-only. Official Product Opener v3 universal query product_type=all is documented at https://openfoodfacts.github.io/documentation/docs/Product-Opener/v3/products/get-api-v3-product-code/ ; Datakick CC0 metadata license https://gtinsearch.org/download and API https://www.gtinsearch.org/api . Direct API checks were unavailable through search, no live Datakick response confirmed, no integration claimed. Next review authorized testable exact server identity adapters, cautious client acceptance and persistent provenance, preserve food/non-food and prevent false identity. A one-off manual recovery is not a universal fix. 
