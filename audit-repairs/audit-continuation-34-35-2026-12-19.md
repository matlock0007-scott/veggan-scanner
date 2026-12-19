# Verified Vegan audit continuation — December 19, 2026 (Pacific)

Resumed after finding 33, as Scott directed. The locked front page and scanner remain byte-for-byte unchanged (index.html blob 755a2ff9b200c2aa5a97938c14482eede57ed2bc).

| Finding | Confirmed issue | Repair and verification |
|---|---|---|
| 34 | The app registers ./sw.js, while the only worker in the repository had the filename sw. js, preventing registration. | Added correctly named sw.js, scoped to static app-shell navigations, network-first with offline fallback and no caching of query/auth callbacks, other pages, or API traffic. Main commit 3af37ae8d3cfe6d75503992ba8031829898fa871. 11 local regression checks passed; persistent test ed94cdd7fc8131c22664f33b590cf38b4225e004. Existing malformed legacy file retained rather than deleting a historical file. Actual phone/offline test still outstanding. |
| 35 | Read-only audit CI triggered only when its own YAML changed on the old review branch, not when main app, script or migration files changed. | Main commit c8fff3c96dbf76e672c757acb9d5134f89a14c82 adds main path triggers and the worker regression test, with read-only permissions and no production credentials. YAML assertions passed; independent GitHub Actions validation run 50506601158 completed successfully. Pages deployment 50506600101 was in progress when this record was created. |

## Import and storage readback
- All four hourly GitHub workflows verified active. Latest committed bulk run 50502917096 finished 7:37 AM Pacific: 1,202 screened bulk barcodes and 18,798 identity-only codes, total 20,000. USDA run 50501998424 committed 20,000 additional barcodes. Photo run 50494073242 committed 830 unique barcode photo updates. Food run 50478578846 committed 20,000 new barcodes.
- Supabase readback: 285,987 OFF rows; 135,984 USDA rows; 379,931 distinct bulk barcodes; 18,850 identity-only rows; 398,890 distinct canonical catalog barcodes across all six catalog tables (identity-only rows not verified vegan). Database size 353.19 MiB. User's authorized 450 MiB ceiling remains; notify at 445 MiB. No billing changes.
- Storage MIME/size bucket restriction and real-device testing remain outstanding. No app HTML, scanner, front-page, import schedule, classification or production database changes in this audit session.

Next numbered finding: 36.
