# Verified Vegan audit continuation — findings 57–64
December 19, 2026 (Pacific time)

The previously recorded database audits 46–56 remain unchanged. The following workflow-only repairs are assigned unique numbers to reconcile the later interactive and scheduled audit commits. A follow-up to the same issue is not counted twice.

| Finding | Confirmed issue and repair | Main commit(s) | Verification |
|---|---|---|---|
| 57 | Additional-food importer treated an exhausted eligible candidate set as failure. Empty candidates now produce a successful no-write run. | 67dabcdf | File readback; local screening/empty behavior tests; live new-commit run pending. |
| 58 | Bulk import retained unnecessary staging through capacity verification. Drop scratch relations after extracting counts; follow-up eliminates redundant staging relations and reports successful commit explicitly. The 450 MiB guard remains. | ee13fc35, 5bb3eb82 (follow-up) | Code readback; live new-commit run pending; do not assume drop immediately frees all physical storage. |
| 59 | Photo importer raised an error on an empty valid set. Now skips the database write and reports zero eligible candidates. | 598678a7 | Readback; 12 photo screening fixtures and zero/one-row tests pass; live pending. |
| 60 | USDA importer used a fixed release and opened empty transactions. Discover the latest dated USDA official branded archive with pinned fallback; skip empty write. | c1f94ff8 | Readback; local latest/rejected future/failed discovery and zero/one-row tests pass; live pending. |
| 61 | Bulk importer opened transactions even for empty screened and identity-only batches. Gate writes on actual combined count. | 94162b06 | Readback; empty/screened/identity-only fixtures pass; live pending. |
| 62 | Photo source download began before confirming any missing photo targets. Read-only target preflight now prevents empty-target downloads. | 1f5d5782 | Readback; zero/one-target preflight and Bash syntax pass; live pending. |
| 63 | OFF screened candidate cache key omitted the original importer and checkpoint helper. Include both and invalidate previous cache revision. | 0e64e03d | Readback; restore/save key and dependency tests pass; live pending. |
| 64 | Read-only audit CI did not automatically validate hourly import workflow edits. Added validator for all four recurring imports and shared source action, schedule/lock/capacity/empty-write protections, and embedded code syntax. Read-only CI runs on relevant changes; no production credentials or dispatch. | 85693139, 8ca71f55 | 31 local syntax checks and all invariants pass; negative cadence and Python syntax tests rejected; live CI result pending. |

All four schedules are active; their hourly cron values and writer-exclusion group are unchanged. Real scheduled runs on the latest commits must still be observed. No locked front page, scanner, billing, or capacity threshold changed.

Dec 19 interactive Supabase read-only snapshot: 421,502 distinct OFF/USDA bulk codes; 440,461 distinct catalog codes; 126,804 attributed photo rows; 382.95 MiB. These are database counts, not proof that every code has been device-tested.

Current latest observed old-commit scheduled runs: extra food 50567886864 (failed), bulk 50564512825 (failed), USDA 50562265684 (successful), photos 50557622624 (successful). Do not rerun outdated failed jobs; verify new runs on the current main revision. Direct manual dispatch is not available through connected GitHub tools; browser session is signed out. No app or financial settings changed.
