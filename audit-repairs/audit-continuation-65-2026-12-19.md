# Verified Vegan audit finding 65 — barcode integrity in imported and cached candidates
December 19, 2026 (Pacific time)

Confirmed defect: the shared legacy GTIN validator and international preview accepted all-zero IDs because their check digit was mathematically consistent. Cached screened bulk and USDA selection also relied on digit count alone, and the bulk OFF candidate check accepted any URL with the source prefix without comparing the URL's barcode. The live OFF and USDA tables were queried read-only and contain zero all-zero barcode rows; this repair is preventative, not a claim of deleting or correcting existing products.

Repairs: reject all-zero identifiers in shared legacy and full international screening; validate canonical nonzero and checksum-correct cached USDA/bulk identifiers; enforce exact OFF source barcode matching and reasonable USDA field bounds. The classifier, trusted source rules, capacity limits, schedules, shared writer exclusion, app, scanner, and front page remain unchanged. No data deleted or production import manually started.

Main commits, all exact file readback verified:
- 95cd794c — shared legacy rejection and zero-ID source fixtures.
- 71a6ba15 — full international identity and label screening rejection fixtures.
- 91262ecb — cached USDA identity/label-bounds validation.
- 552787bf — screened and identity-only bulk candidate exact source and checksum validation.

Validation: rebuilt current shared app classifier in an isolated scratch directory using exact app readback; complete original synthetic OFF and USDA importer fixtures still produce 4 OFF and 2 USDA expected rows including the added rejected all-zero fixtures; preview classification and identity tests pass; screened bulk tests reject all-zero, wrong check digit, mismatched source barcode and unexpected URL queries; USDA cache tests accept valid code and reject all-zero, wrong checksum and oversized ingredients. Workflow YAML and Bash syntax pass. Latest CI run 50578527439 pending as of the commit; actual scheduled write/import remains unverified.

Prior finding 64: live read-only audit validation run 50578252447 on commit 8ca71f55 completed successfully. This verifies CI execution without production credentials or import dispatch, not actual scheduled import success.
