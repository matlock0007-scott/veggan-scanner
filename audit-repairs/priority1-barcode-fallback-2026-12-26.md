# Priority 1 exact-barcode fallback checkpoint — December 26, 2026, 12:59 PM Pacific

Owner's standing priority: exact barcode discovery on missing/incomplete records, progressive permitted field enrichment, no incorrect matches, keep locked homepage and scanner unchanged, no additional spend.

## Confirmed repair
- Live edge function vv-live-product-lookup-v1 version 10 contained an Access-Control-Allow-Origin header only for the old GitHub Pages hostname. Production https://verifiedvegan.app browser calls were not allowed.
- Narrow fix: explicit origin allowlist for https://verifiedvegan.app, https://www.verifiedvegan.app, and https://matlock0007-scott.github.io; per-request headers, Vary: Origin; existing JWT and lookup logic unchanged.
- 13 mocked tests passed with Node type stripping (script scripts/test-live-lookup-cors.mjs).
- Git commit b0f78725180ed94d5cc9f179b9ce01854379439a preserved the new function source and exact old source rollback file audit-repairs/vv-live-product-lookup-v1-version10.rollback.ts.
- Supabase version 11 confirmed ACTIVE, verify_jwt=true, read-back source matched exact tested candidate. Live anonymous manual lookup at verifiedvegan.app for 827854005919 reached edge v11: OPTIONS HTTP 204 (350 ms) and GET HTTP 200 (2053 ms), confirmed by function logs. This proves connectivity, NOT successful product discovery.
- Live result still Needs Verification, name and brand blank. Automatic recovery of Tom's of Maine Rose Vanilla Deodorant therefore remains open. No ingredient decision or new record was invented.
- index.html unchanged (9e8e21f719951d0ae69017b222a5f6539c8fc67f); no scanner or homepage modification, no spending, no product import.

## Continuing priority
- Actual live edge source currently searches Open Food Facts and USDA plus optional Tavily evidence candidates (never automatically promoted to verified products); its 5-minute in-memory cache is not persistent field-provenance enrichment. Current public client only accepts food from this edge, so non-food discovery requires a separate tested compatible path.
- Web Data Commons 2024 Product subset is 242.98 GB in 1,658 chunks, organized by pay-level domain, not a barcode lookup API. Publisher URL https://webdatacommons.org/structureddata/2024-12/stats/schema_org_subsets.html. Do not attempt full processing or storage without cost/rights review; public crawl extraction does not establish image/content redistribution permission.
- Datakick/GTINsearch describes its data (6,561 items) as CC0, with images separately copyrighted. Sources https://www.gtinsearch.org/download and https://www.gtinsearch.org/api. Exact API response not yet tested; no claim it contains failing UPC. Next: inspect actual exact response and benchmark a permitted identity-only adapter; preserve source, GTIN and timestamps, no automatic vegan verdict, reject conflicting identity. Add persistent caching only with DB constraints, RLS and verified source rights, not unrestricted public writes. UPCitemdb free tier is 100 combined requests/day; caching/redistribution permission not established, so no integration.
- For the known failing barcode, prefer a verified exact manufacturer/authorized source or permission-granted data. Continue broad discovery, not a hard-coded one-item fix. Preserve no-account scanning and no paid services without approval.
