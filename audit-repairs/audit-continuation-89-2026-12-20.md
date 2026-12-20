# Verified Vegan audit continuation — finding 89
December 20, 2026 Pacific

**89 — additional-food candidate identity/category inconsistency.** The strict additional-food importer could retain whichever duplicate category appeared first even when identical canonical barcodes carried incompatible food categories. It also accepted C1/DEL control characters in names/brands that the shared identity screen already rejected. Commit 250d8848 holds a category conflict across both occurrence orders and rejects C1/DEL characters in the identity fields, preserving current real ingredient and canonical GTIN screening. Commit 61c7a217 additionally runs the strict classifier's own fixtures in read-only audit CI using the checked-out application classifier; it does not change the app.

Verification: all 34 strict tests passed with the exact unchanged current classifier extracted from index.html, all 42 shell/embedded checks and existing photo/preview/archive tests passed. Exact committed readback confirmed. Strict repair CI 50647232580 succeeded; new CI 50647268863 pending at time of record. Photo audits #87–88 CI 50647066310 and 50647067939 succeeded. Live photo and additional-food workflow verification after the changes remains pending; prior run 50643036639 still streaming on its earlier revision, not interrupted.

No changes to the app, front page/scanner, approved records, schedules, 80,000 bulk and 20,000 other writer caps, storage ceiling, shared writer exclusion, billing, or licensing. Next new finding #90.
