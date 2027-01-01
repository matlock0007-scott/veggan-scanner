# Owner-directed 10,000-record screening, 2027-01-01
- Current live edge version 49 ACTIVE; exact catalog-screen.mjs and screen-core.mjs matched GitHub main c35331bf153c656a247bd5ad78bc0ffad2a57a37. Catalog v28 (552aa7c22fcccea1-catalog-v28). No code alteration, no physical device testing.
- Baseline live legacy holds: OFF 27,121, USDA 3,512, alternatives 0, total 30,633.
- Screened 10,000 distinct OFF source records (ingredient length 8–180, nonmanual, existing Needs Verification); 22 binary proposals. Deferred two uncertain records (buttery popcorn with unclear flavor/formulation and rice/corn wafer with non-totaling percent declarations). Checked duplicate identities across all three bulk tables and protected product sources. Three matching USDA duplicates: two already Vegan, one resolved through same exact evidence.
- Guarded transaction: 19 Vegan and 2 Not Vegan = 21 resolved records. Exact status, source hash, reasons, warnings and version all independently verified after write. No new import activity asserted, no inserts, no manual records overwritten. Remaining holds 30,612 (OFF 27,101, USDA 3,511, alternatives 0); null classification status 0 in all three tables.
- Of the 10,000 OFF screening records, 9,980 remain held (current classifier and evidence did not safely resolve them). Increase throughput by targeted system-wide rule improvements and obtaining trustworthy missing labels, not guessing.
## Verified write receipts
| Source | Code | Country | Status | Evidence hash |
|---|---|---|---|---|
| vv_bulk_off | 00048176641016 | en:united-states | Vegan | 93930d070cc363bf6694e031f9d93426 |
| vv_bulk_off | 00070404001682 | en:united-states | Vegan | c3e2857a8262644f6f69f20d6b1939f9 |
| vv_bulk_off | 00400000238197 | en:united-states | Vegan | 24ffb0733f355ac7d0e337e0f26e86b6 |
| vv_bulk_off | 00606110986922 | en:brazil | Vegan | 24eb7e7196215c29867477b7a001d28a |
| vv_bulk_off | 00000020884697 | en:france | Vegan | 5c318c7e90499d84b31e995791f1f70a |
| vv_bulk_off | 03038680056601 | en:france | Not Vegan | 8c7f8b5c9d28a960f5c6e9858a23af71 |
| vv_bulk_off | 03038680704922 | en:france | Not Vegan | fdb7273ff6d2c45ec1f479a1508fcd8c |
| vv_bulk_off | 03263859870218 | en:france | Vegan | 0a8022bfb46877374cddad250ecb72d3 |
| vv_bulk_off | 03350033448124 | en:france | Vegan | de4a1ab0e13b6faa95dcd0c0bd183bfa |
| vv_bulk_off | 04337256906487 | en:germany | Vegan | f1baae2661d26d7265e2d2ec885a7b12 |
| vv_bulk_off | 05022374048711 | en:switzerland | Vegan | cd34672711a65371f2f71a697999cb4f |
| vv_bulk_off | 05022374058208 | en:united-kingdom | Vegan | 54093356ca76e1c3b1fec58eebd88ccd |
| vv_bulk_off | 05022374058222 | en:united-kingdom | Vegan | 3ad26de9b06ca37db7fea8af2f998f44 |
| vv_bulk_off | 00015400171762 | en:united-states | Vegan | 23e045fb39b59c21807490c963311c52 |
| vv_bulk_off | 05400141683691 | en:belgium | Vegan | dbf35260c10dcf38ddb0397a4963be45 |
| vv_bulk_off | 05400141715828 | en:belgium | Vegan | 1ccb952360a162bea7ec131dbc5911e1 |
| vv_bulk_off | 05430002478968 | en:belgium | Vegan | f1628ca037b6469639b83f77dc5ed11b |
| vv_bulk_off | 05430002478982 | en:belgium | Vegan | 94a1d30e11e65dbd746b44aca8b24b16 |
| vv_bulk_off | 06807071000007 | en:brazil | Vegan | 8ae5eedaba5f6b94bc47761b20b81df6 |
| vv_bulk_off | 07318690495727 | en:united-states | Vegan | 85eaf0704c53d80743f75f90210824c9 |
| vv_bulk_usda | 00400000238197 | en:united-states | Vegan | e4385e2dbb096566593ec2247519de6f |
