# Audit #105–106 continuation — 2026-12-20 Pacific

## #105 Non-food catalog rollout (staged; NOT production deployed)

Authoritative publisher evidence now found: Open Food Facts organization's own dataset listings on France's public data portal name Open Food Facts as producer and specify ODbL for all three:
- https://www.data.gouv.fr/datasets/open-beauty-facts
- https://www.data.gouv.fr/datasets/open-pet-food-facts
- https://www.data.gouv.fr/datasets/open-products-facts
- https://www.data.gouv.fr/organizations/open-food-facts/datasets
The Product Opener documentation also confirms product-type/source-specific base URLs and separate domains: https://github.com/openfoodfacts/openfoodfacts-server/blob/main/docs/api/tutorials/scanning-cosmetics-pet-food-and-other-products.md
This resolves database license evidence, not sister-project photo terms. Public adapted data must remain separable, carry source/ODbL attribution, and be obtainable under ODbL; do not merge private/approved records into the open derivative, and do not yet publish photos under unverified source terms.

Actual live database currently requires food-only source URL even though product type enumerates food/beauty/petfood/product/unknown. Live app similarly accepts only the food URL and labels every imported identity as Open Food Facts. All current 618819 identity rows are food. A source-specific host + exact path + canonical code contract is staged on branch audit-105-nonfood-identity-review: app e0357a920e0cc0c0e3a13ac52b7a6442b0d57793; review-only SQL 2db1266853cc667fd8a979a92eaf8a45c4f24eed. The existing barcode/identity checksum, source-key constraint, RLS/read grants, photos and writer rules are unchanged. Food-only photo lookup stays food-only; non-food identities do not get ingredients or vegan status merely from this lookup. JS 47 isolated source/lookup checks, full actual inline script node syntax pass, read-only SQL 11/11 contract cases with zero mismatch across current rows. Exact branch file readback and unchanged main index blob verified. No live DDL, product imports, protected UI or camera changes. Before deploying: verify separate public ODbL export/attribution and source provenance, screen fresh candidates against all six catalogs with existing writer lock, transactional capacity and five-million cap, never insert a false food source, preserve existing approved rows, stage date-named app backup, verify whole exact-lookup path and phone regression. Do not merge a stale branch or apply schema while an import is running.

## #106 False identity result source (staged; NOT production deployed)

Actual app result-message override hardcodes Arizona WIC for EVERY supplemental identity. Thus OFF imported identity-only rows can display false Arizona WIC attribution when the complete ingredient list is absent. Replace the inaccurate hardcoded message with actual validated external source and preserve notice of saved record when present. Staged in the same review branch commit e0357a920e0cc0c0e3a13ac52b7a6442b0d57793; additional 10 source/saved-record notice fixtures passed. Main index.html unchanged; actual device regression pending. No UI layout, scanner, protected header, rewards or state changes.

Continue next with ODbL export and source attribution review; do not count the 74075 preview candidates as live. Keep active barcode/photo writers and hourly schedules uninterrupted, and verify actual committed data. Continue numbering from #107 for new findings, while finishing #105–106 review deployment.
