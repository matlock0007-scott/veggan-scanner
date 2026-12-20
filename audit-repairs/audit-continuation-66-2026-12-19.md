# Verified Vegan audit finding 66 — non-food preview eligibility
December 19, 2026 Pacific

Confirmed defect: the universal non-food preview excluded only the two bulk tables and core products, allowing already-known codes in the product catalog, alternatives and identity-only table to inflate its new-candidate total. It also accepted missing brands, obsolete products and silently truncated long identity text.

Repair main 26e54f081388779b62f015e4251d045e4f44373f: read existing normalized keys from all six known catalog sources; require nonempty bounded exact name/brand and a valid nonzero GTIN, exclude reserved placeholder identities, controls, obsolete records and mismatched product types. Preserve source-specific URLs, license-verification flags, conflicts and Needs Verification status; no database writes. The weekly preview schedule and all hourly import schedules are unchanged.

Verification: exact file readback, YAML and Bash syntax, embedded Python compilation, isolated positive/negative identity fixtures, and source-query coverage pass. No source download, preview dispatch, or non-food production publication occurred. The existing app's identity lookup accepts only exact world.openfoodfacts.org product URLs, so non-food source-domain publication through that table must remain held until compatibility is explicitly approved and tested. Do not relabel other source-domain URLs as food-source URLs.

Prior finding 65: read-only GitHub Actions validation runs 50578527439 and 50578523725 completed successfully. Scheduled production execution on the newly repaired workflows is still pending; the last observed scheduled import runs are on older commits.
