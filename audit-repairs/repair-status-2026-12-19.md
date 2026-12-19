# Verified Vegan — repair implementation checkpoint (December 19, 2026 Pacific)
Review branch: `verified-vegan-audit-repairs-2026-12-18`. Main remained at e2f5b1b1adcc511c9e962ee896ff930589975817 during this session. No new production workflow was manually triggered, no database schema change was applied during this repair session, and no storage plan or billing setting was changed. This review branch is NOT merged or deployed.

## Original 20 findings
| # | Implementation status | Evidence / release gate |
|---:|---|---|
| 1 | Previously live | Broadened food screening and 20k cap; prior run reported 20k committed. Latest additional-food branch fixtures passed 25 cases. |
| 2 | Staged | Exact photo identity/revision/source matching, empty-only writes and attribution; 12 local fixtures passed against branch readback. Actual image availability and write run pending. |
| 3 | Staged | Main bulk cron hourly; distinct-code cap 20k. Measure actual duration and queue depth before relying on throughput. |
| 4 | Staged | Pre-exclude canonical existing keys across catalogs, deterministic market choice and conflict holds; SQL transaction rechecks keys. |
| 5 | Staged | Public identity-only table with explicit RLS read permissions, exact source checks, no private proposed data; importer produces bounded identity candidates, app reads by exact code. Implement SQL before deploying app/workflows. |
| 6 | Staged | Explicit type and label language fields; non-English or unknown evidence is not treated as English; public identities do not classify missing ingredients. Historical bulk food/en defaults reflect the original English-food import paths; sample audit required before release. Separate non-food expansion remains a later task. |
| 7 | Staged | Identity no longer depends on vegan status or English-label eligibility; distinct screened and identity-only lanes. Never treat source identity tags as vegan evidence. |
| 8 | Staged | All 17 workflows sharing catalog concurrency group now use queue:max. GitHub queue has finite capacity (100); benchmark runtime/backlog, especially with new USDA job. |
| 9 | Staged | Exact revision-keyed OFF archive shared across automatic bulk, food and photo jobs, bounded screened candidate checkpoint, durable canonical known-key progress, reusable USDA candidate snapshot. If revision unavailable or archive >6 GiB, download instead of storing it. Full cache hit, source freshness, GitHub cache usage/allowance and time need verification. |
| 10 | Deferred by Scott | 300 MiB soft / 350 MiB ceiling retained, 3M cap retained. No billing change. |
| 11 | Staged | Official October 29 2026 USDA Branded Food CSV release; hourly append-only source workflow and revision-keyed candidate selection. Fixture selection and workflow syntax passed; live archive/import untested. |
| 12 | Previously live | Destructive legacy TRUNCATE publish option removed in main e2f5b1b1adcc511c9e962ee896ff930589975817. |
| 13 | Staged | Legacy importer builds classifier from actual app pure functions instead of stale embedded rules; old importer fixtures and classifier parity fixtures passed locally. Additional-food already uses current app rules. |
| 14 | Staged | Read-only benchmark showed 6192 ms and 57 rows on existing US noodle/rice substring search, using parallel sequential scan. Proposed trigram indexes retain exact brand/name substring semantics; test query results and capacity before deploying. No index applied yet. |
| 15 | Staged | Corrected broken SQL and canonical distinct reporting across all known catalog sources, including new public identity-only lane; upgraded identity-only rows reported separately. Count still not proof of verified vegan records or usable scan results. |
| 16 | Previously live | Anonymous products INSERT false; admin-only authenticated INSERT confirmed again. |
| 17 | Staged | All nonadmin new Scan Save actions route to review; no direct product INSERT/PATCH through that branch; signed-in rewards preserved. Staged SQL supports atomic reviewed product write and reward approval. |
| 18 | Previously live | Existing pending signed-in contribution deduplication migration remains in place; v2 preserves lock and normalized ingredient comparison with new identity fields. Historical duplicates not deleted. |
| 19 | Staged | Four misleading legacy expansion workflow titles explicitly identify preview/default per-source bounds; legacy workflows remain available rather than deleting manual tools. |
| 20 | Staged | Proposed product name and brand columns, v2 submit/review RPC, admin review display and verified ingredient handling. No live migration or device test yet. |

## Verification performed
- Re-fetched 27 branch files (19 YAML/action files, app, scripts and SQL); all retrieved; app exact readback; all shared group files queue:max.
- Parsed 19 workflow/action YAMLs and Bash blocks, parsed app executable JS with node --check, checked front-page markup before app script byte-for-byte.
- Ran photo fixtures (12), additional-food screening fixtures (25), app-derived classifier fixtures, existing legacy import fixtures (OFF 4 rows/USDA 2 synthetic rows), international identity fixtures, bounded identity selection fixture, checkpoint checks and USDA new-code selection fixture.
- No production import, migration, paid cache/storage change, app deployment, or end-to-end test occurred.

## Release sequence (requires separate authorization to deploy)
1. Review and test staged SQL on nonproduction data first. Apply `public-identity-catalog.sql`, `imported-source-metadata.sql`, and `contribution-identity-and-review.sql` before app/workflow release. Index SQL separate due to database capacity and lock considerations.
2. Verify public identities cannot expose private staging data or produce a Vegan label without reliable evidence. Validate normalized barcode counts, identity upgrades, rollback limits and exact name+brand.
3. Test signed-in/anonymous submissions, review approvals/rejections, idempotency, product photo replacement, rewards and all existing scanner/front-page behaviors on real devices; confirm no unauthorized writes.
4. Measure cache size, Actions usage, queue duration and first-run source schema. Do not change paid storage without Scott's authorization. Merge/deploy only once explicitly approved. Count actual committed distinct barcodes and real lookup success, not processed records, candidate counts or configured caps.

Status: 4 previously live, 15 staged implementations, 1 deferred. Implementation is not end-to-end verification. Resume audit with finding 21 as Scott directs; do not declare production repaired until deployment and validation are complete.

## December 19 production release checkpoint (findings 21–28)
Scott explicitly authorized publication. The earlier staged-only description above is historical.
- Production database migration `vv_audit_release_barcode_identity_and_review` succeeded: 52 pending OFF identity-only entries copied, 2 genuine invalid private barcodes retained and recorded in restricted reconciliation table, existing valid UPC-E 00189819 preserved; normalized barcode enforcement for new product/staging/submission writes; unnecessary TRUNCATE/TRIGGER/REFERENCES grants removed; dormant product_tests public permissions revoked; pending catalog RPC returns sourced identity only; authenticated and anonymous product image insert paths now require a valid barcode; public correction deduplication and atomic signed/public review RPCs installed.
- Readback verified role permissions and exact photo target; isolated transactional integration tests passed for public deduplication, approval/rejection, missing ingredient protection, signed duplicate prevention, approved points and photo identity. Synthetic writes rolled back; no fixture rows remain.
- Index migration succeeded: 4 trigram indexes installed; representative same US noodle/rice query 57 rows at 94.133 ms compared to 6192 ms previously. Database size after index install: 269,031,091 bytes. Existing soft/hard capacity gates remain; no plan or billing change.
- App now uses exact validated barcode variants and atomic review RPCs; alternatives photo uploads name the correct product barcode. Re-fetched final app exactly, executable JS parsed; markup before script unchanged. Real phone tests and import throughput verification remain outstanding.
- Storage bucket-level content type and size limits still require the supported Storage settings API/dashboard. Path policies deployed; bucket remains public and existing files untouched. No claim that the bucket restriction is complete.
- Release branch is ready to fast-forward to main. GitHub Pages update and live import workflows must be independently verified after publishing. Do not confuse row counts or test fixture successes with live import results.

## Follow-up checkpoint — December 19, 2026, 12:50 AM Pacific
- Production main advanced to `15f4c74b2899620382b2d9069c37c4fbf27101b1`: queue retention is now enabled across all 16 existing catalog workflows. YAML semantic comparisons passed, and independent read-only GitHub Actions validation run 50467159738 passed. No app markup or import logic was deployed in this queue-only change. Bulk and universal preview push triggers were removed to avoid premature runs; their schedules remain unchanged until the full implementation is ready. The audit branch is not yet merged.
- New production food run 50467305524 began at 12:49 AM Pacific; photo run 50467305529 was pending behind it. Do not count uncommitted candidates. Prior completed food run 50446405489 committed 20,000 new unique barcodes, Supabase confirmed 258,729 distinct bulk barcodes, and photo run 50457470783 updated 5,081 unique barcodes. Database size 232,412,851 bytes; no billing changes.
- Finding 5: hardened public identity SQL primary-key checksum, nonzero GTIN, source URL exact canonical match, conflict hold, and explicit service role grants. SQL expression fixtures passed 4/4 and existing candidate preflight returned 52 distinct eligible identities; no table/migration deployed. App identity lookup also checks the exact canonical source URL, and the branch's complete original HTML blob was verified before patch and executable JS parsed; app update remains staged.
- Finding 8 queue configuration is live; measure actual hourly schedule and backlog. Five previous/follow-up items now live or previously live, fourteen remain staged, one storage change deferred. Do not count queue retention as proof of execution or claim full repair complete until release gates pass. No new production database schema changes, front-page edits, or scanner changes.
