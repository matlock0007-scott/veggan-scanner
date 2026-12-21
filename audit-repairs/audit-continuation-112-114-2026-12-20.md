# Audit continuation 112–114 — 2026-12-20 (Pacific)

## Confirmed production repair: 112
- Universal non-food preview rejects barcode-level stale, invalid and conflicting identities regardless of ordering or source lane, and rejects control characters and meaningless placeholders.
- Main commits `a5a19f49aa82d3cb9cc588e2563eb3357ece0041` and `a4888607e4262d391550af159ec6fcc7aea339b3`. Main audit CI run 50710548139 passed; Pages run 50710547120 passed. Front page and scanner not changed. No new non-food records asserted.

## Staged controlled non-food identity import: 113
Review branch `audit-105-nonfood-identity-review` (do not merge stale branch wholesale):
- `8575978eeffea7f9f4d8b3666453f20ea51cdb7d`: preparation requires complete official exports from three independent sister projects, source agreement, strict identity fields, no conflicting keys, and a maximum 1,000 initial records. Excludes photo URLs, claims, ingredients and guessed metadata.
- `ea1e25d67e1d054b6a36b428cb4b69c8b0a74306`: seven isolated regression cases passed locally.
- `25156b3782fe795d13a69a147403288ff15c47d1`: draft transaction, review only. Existing shared writer exclusion, 5 GiB maximum, actual inserted count and 5M catalog target clamp. Production table columns inspected; read-only database cap fixtures gave 1000, 1, 0, 0 respectively at totals 0, 4,999,999, 5,000,000, 5,000,001. Canonical EAN and check-digit validation function fixtures passed.
- `34bf5e7428e92a506a4a58ced08d1b6cd46827e4`: adds preparation tests to review CI (run 50710994314 queued at time of record). Earlier review CI runs 50710989096 and 50710990533 passed.
- No production schema mutation, deployment of the staged app, new non-food writer launch, or non-food insert. The writer draft requires fresh corrected main preview; do not use the older branch's preview. Require all three source completions, app/constraint rollout independently verified, safe attribution, and no competing writer before an actual bounded trial. Image licensing still requires separate confirmation.

## CI coverage repair: 114
- The previous main CI trigger watched the universal non-food preview but did not actually execute its specific embedded fixtures. Main commit `68c76e8632f47c8cd5816f1f604587fe34a9cc3b` runs those fixtures offline with no database credentials or source downloads; isolated execution and Python compile passed. Full CI run 50711080781 queued at time of record.

## Download and photo handoff
- Last verified actual distinct catalog count: 1,120,528 (including +80,000 from completed run 50709289505), 698,819 identity-only rows; 180,000 identity photos; 288,205 distinct photo-attributed codes. 126,804 bulk photo credits; database size 601,601,715 bytes at that snapshot.
- Photo writer run 50709643451 was still discovering source-matched missing photos (archive retrieval succeeded); do not count new photos until committed and confirmed. Do not start a competing writer.
- Hourly scheduled Database Growth task kept active, updated handoff with multi-issue audit continuation; hourly existing imports remain authorized and guarded. Continue actual work on each invocation, not status-only reporting; verify commits separately from live results.
- The locked front page and scanner remain untouched. No deployment of a new index in this continuation. No new user approval needed for routine existing guarded imports; all protections remain mandatory.
