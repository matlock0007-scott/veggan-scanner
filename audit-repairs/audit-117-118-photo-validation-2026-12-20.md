# Audit 117–118 and verified photo/import results — 2026-12-20 Pacific

## Live results
- One-time photo import run 50709643451 succeeded, including actual transaction. Photo identity table count increased from 180,000 to **260,000**, an actual 80,000 new photo references. Distinct barcode codes with populated identity or bulk photo links: **368,207** (database query verified). This means database-linked photo references, not proof that every remote image byte was downloaded or every URL still serves a picture.
- Identity records remain 698,819 and database size 632,968,883 bytes. Last exact distinct valid catalog count was 1,120,526 (audit #115). USDA run 50711898259 succeeded but skipped its insertion step because there were no eligible new USDA barcodes; no new records credited.
- With no current or queued competing writer at the time of launch, reused the existing one-time guarded OFF workflow to start another up-to-80,000 barcode import. Commit 4d8e9cb1db142f42ef07fb1b760ec22b4603889d, run 50713044770 actually in progress on shared official archive retrieval. Shared writer lock, 5 GiB cap and 5M goal retained. Do not credit rows before actual verified commit or launch duplicate writers.

## Audit 117
- Direct front image links could pass with revision 0, unbounded revision digits, or raw control/whitespace stripped by the URL parser; metadata-generated links already required a positive bounded revision.
- Main commit 4724a2481adc0c4d215fba1504155680d8e89780 tightened both front URLs and source URL parser; actual embedded local fixtures and GitHub CI run 50712971217 passed.
- Live strict-format query: all 260,000 identity photo references passed. Two older bulk USDA attribution rows with preview_run_id=0 point to raw-upload /1.jpg links rather than selected front metadata. Preserved them (not enough evidence they are wrong product photos); do not count such raw uploads as newly verified selected-front evidence. No new invalid direct URL was found.
- The photo workflow hash changed, so prior candidate checkpoints may require reconstruction once under the corrected rules; safety and exact source matching preserved.

## Audit 118
- Added independent transaction-stage validation of GTIN, barcode-matched front URL with positive revision, official source page and correct photo license before any row changes, so a malformed stage candidate cannot bypass the offline matcher.
- Actual read-only PostgreSQL fixtures passed seven cases: valid, zero revision, wrong barcode, raw upload, wrong source, wrong license, overlong revision. Bash/YAML and single-transaction guard ordering passed.
- Main commit 8725e426be5f35712396a43326307441b04c24e9; GitHub CI run 50713200361 queued. No live table schema changes. No existing image deletions. The new gate is not yet verified on a production photo write.

The main UI index, locked front page and scanner remain unchanged. Branch #116 full CI 50712207071 also succeeded (intermediate commit's test failed before fixture update; final branch passed). Continue with actual substantive multi-issue audits and hourly import operations; no repeated permission requests for already authorized routine work.
