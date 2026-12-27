# Priority 1: Same-scan Serper recovery — 2026-12-26 Pacific

## Confirmed repair
- Root cause: full lookup queued trusted-source recovery in background. Client only re-read durable evidence when immediate edge products were nonempty, and could settle before recovery was saved.
- Commit 0989169853ed7b172aeec1fe600a26d303fd9f79 fixes result lookup only. When a permitted structured source may be recovering, current scan waits up to six additional seconds, polling only already-saved exact-barcode evidence. Unrelated retailer pointers do not trigger a wait. No additional paid queries. Old/new scan serial guarded; existing reliable labels and conflict safeguards retained. No changes to locked homepage or scanner.
- Mocked same-scan cases cover delayed and empty initial product, saved fast path, no candidate, timeout, conflict, wrong barcode, untrusted sources, and stale scan cancellation.
- Full audit run 52056644424 succeeded. New same-scan regression and public index verification run 52056678558 succeeded (job 160960005086). Public site served new code. Database reservation ledger unchanged: 1 text, 1 photo, 2 total.
## Still outstanding
- Positive new live Serper search returning and persisting a usable label has not yet been verified. Mocked end-to-end lookup succeeded; physical-device scan still untested.
- Serper discovers web pointers, not automatically licensed product data. Only independently verified permitted structured source records can be automatically saved. Unknown or conflicting evidence must still produce Needs Verification, never a guess. Current nonfood direct-source paths may bypass the Serper full lookup; broaden carefully in future with tests.
