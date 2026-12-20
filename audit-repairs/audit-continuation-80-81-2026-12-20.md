# Verified Vegan audit continuation — findings 80–81
December 20, 2026 Pacific

| # | Confirmed issue | Repair and verification |
|---:|---|---|
| 80 | The shared OFF archive cache used only HEAD before and after the download as revision evidence. It did not inspect the actual GET response, so matching HEAD responses were not proof that the retrieved file carried the same revision. | Capture the final GET headers and prove the exact same nonempty revision as both HEAD responses before marking the archive cacheable. Move archive cache namespace to v2 so older HEAD-only entries cannot provide proof. Exact v2 cache hits must pass gzip integrity; freshly downloaded valid archives without revision proof remain usable for the current screen but are not cached as verified revisions. |
| 81 | The bulk candidate cache checked outer HEAD responses without proving the actual archive revision. Photo zero-match cache used the archive's initial HEAD even if GET provenance differed. | Require the shared archive-revision proof marker to match the outer source revision before caching derived candidate or zero-match results; absent/mismatched proof prevents reuse on a later run. Restrict bulk HEAD connections and redirects to HTTPS. |

Verification: all 42 local shell/embedded syntax checks passed, preview source/identity fixtures passed, synthetic matching/mismatched HTTP responses, redirect, partial response, missing response and mismatched proof tests passed, and mocked composite fresh download, exact cache restoration and mismatched GET tests passed without network or database access. The automated validator now runs the archive regression fixtures.

No changes to app, scanner, protected functionality, write limits (40,000 bulk), storage ceiling (5 GiB), schedules, data licensing, photo limits, or shared writer exclusion. Existing production run 50630805572 was screening the full official source on the previous revision at last observation. No new production run was triggered and no new committed product count is claimed.
