# Audit 260 — 2027-01-01 — complete held labels, targeted v22 recovery

- Main merge `751afb8c51e2a00fb508ad17297fea56145f14d6`, PR #9. Catalog classifier `552aa7c22fcccea1-catalog-v22`; live classifier `c097a7fe83760c28`; Supabase edge vv-live-product-lookup-v1 ACTIVE version 43, JWT verification unchanged, exact three deployed files independently matched against merge. CI 53157076832 integration success, post-merge 53157194846 audit success. Local catalog/customer tests, generator parity, mocked live identity persistence/open evidence and nested advisories passed. No scanner control or home-page layout changes.
- Previous scheduled workflow 53144642899 actually saved 32,460 rows, of which 46 resolved a previously held classification. Net holds increased after stricter v21 safeguards. Before this repair: OFF 28,138, USDA 3,496, alternatives 0 (31,634). Do not equate rescreened rows with resolved holds.
- Reviewed 58 distinct complete exact product/ingredient labels as 63 source rows, with identity, full label, and alternate-source conflict checks. Four additional source rows resolved with the reusable, strictly bounded rehydrated dried-fruit identity grammar. Each batched mutation required an exact v21 hold, exact raw name/brand/ingredients/type/language, prior evidence hash AND recomputed evidence hash, storage budget and lack of a competing catalog query; it skipped locked rows and required all expected rows to match. No existing primary products or contradictory cross-source identities for these barcodes. No row creation or deletion.
- Independent readback: 67 resolved, 64 Vegan and 3 Not Vegan, all 67 exact evidence hashes valid, version v22. Remaining source rows held: OFF 28,071; USDA 3,496; alternatives 0; total **31,567**. All unresolved records remain subject to existing import/publication gate. Three explicit unspecified flavor warnings retained. Not all holdings are bad data or missing ingredients; many require language interpretation. Do not weaken gate, assume vegan status for unknown evidence, or allow unclassified new data into active catalog.
- v22 stale predicate does not replay unaffected current v21 receipts; retries only v21 holds matching new reviewed exact label text or the rehydrated fruit family, while existing older version targeting remains. Candidate labels are applied across catalog, edge lookup and embedded browser classifier. Continue bounded review of remaining complete labels (including rehydrated variants with complete, clearly identified preservatives), extend shared parsing with narrow grammar and negative controls, verify actual persisted resolved counts, then ensure new imports resume only through existing automatic classification gate. No parallel bulk writers. Separate unresolved and incomplete evidence. The existing hourly workflow is unchanged. No live physical-device scanner test performed in this pass.
- The following rows were independently verified after update (country-specific source rows; duplicates across countries are legitimate, not distinct products).

| Barcode | Country | Product | Result |
|---|---|---|---|
| 00000000194877 | en:united-states | Unsweetened Apple Sauce | Vegan |
| 00000000201186 | en:united-states | Non-Sorbate Pitted Prunes | Vegan |
| 00000000221269 | en:united-kingdom | Mixed Herbs | Vegan |
| 00000000267564 | en:france | Soft Eating Prunes | Vegan |
| 00000000437790 | en:france | Pistachio nuts in-shell | Vegan |
| 00000000463072 | en:united-kingdom | soft eating apricot | Vegan |
| 00000000477833 | en:united-kingdom | Greengages | Vegan |
| 00000000514682 | en:united-states | Organic chamomile herbal tea | Vegan |
| 00000000579278 | en:united-states | Herbes de Provence | Vegan |
| 00000000586627 | en:united-states | WALNUT HALVES & PIECES UNROASTED & UNSALTED | Vegan |
| 00000000613736 | en:france | M&S -FOOD- Chilli Flakes add vibrant heat to any d | Vegan |
| 00000000643603 | en:germany | Selection MANGO The Passion of Fruit | Vegan |
| 00000000652230 | en:united-kingdom | Cooked Beetroot | Vegan |
| 00000000805889 | en:united-kingdom | Balsamic Vinegar of Modena | Vegan |
| 00000000805902 | en:france | GLAZE WITH BALSAMIC VINEGAR OF MODENA | Vegan |
| 00000000805902 | en:united-kingdom | GLAZE WITH BALSAMIC VINEGAR OF MODENA | Vegan |
| 00000000805926 | en:united-kingdom | Balsamic Vinegar of Modena | Vegan |
| 00000000828178 | en:france | SWEET PEPPER MEDLEY | Vegan |
| 00000000862752 | en:united-kingdom | 2 Cape Hake Fillets | Not Vegan |
| 00000000872621 | en:france | Still Scottish Mountain Water | Vegan |
| 00000000930840 | en:united-states | Trader joe's, rainbow peppercorns | Vegan |
| 00000000959032 | en:united-kingdom | Cajun seasoning | Vegan |
| 00000000989060 | en:france | Soft Prunes | Vegan |
| 00000001213560 | en:united-kingdom | Organic Prunes | Vegan |
| 00000001251425 | en:united-kingdom | SO Organic Figs | Vegan |
| 00000001251449 | en:france | SO Organic Dates | Vegan |
| 00000001251449 | en:united-kingdom | SO Organic Dates | Vegan |
| 00000001307351 | en:united-kingdom | Ripe & ready avocados | Vegan |
| 00000001848885 | en:united-kingdom | Sea bass fillets | Not Vegan |
| 00000001889468 | en:united-kingdom | Cornflour | Vegan |
| 00000003223734 | en:ireland | Soft Pitted Dates | Vegan |
| 00000003223734 | en:united-kingdom | Soft Pitted Dates | Vegan |
| 00000003234761 | en:united-kingdom | Peppery watercress, spinash & rocket salad | Vegan |
| 00000003235997 | en:united-kingdom | Aged Balsamic Vinegar of Modena | Vegan |
| 00000003269787 | en:united-kingdom | Organic Pink Lady Apples | Vegan |
| 00000003339459 | en:united-states | Melon & Grapes | Vegan |
| 00000003590140 | en:latvia | Chickpeas in Brine | Vegan |
| 00000004064398 | en:france | Vinaigre basalmique | Vegan |
| 00000004803270 | en:french-polynesia | Skippy Creamy Peanut Butter | Vegan |
| 00000006277529 | en:united-states | Tomato Ketchup | Vegan |
| 00000006861063 | en:germany | 2:1 Gelierzucker | Vegan |
| 00000007113178 | en:france | pop corn sucré | Vegan |
| 00000007264009 | en:brazil | Mix Buka Vegetales Original 100% Artesanales | Vegan |
| 00000007279928 | en:france | torsades bio semi complète | Vegan |
| 00000007946653 | en:brazil | Wild Soul Bar Maní | Vegan |
| 00000008719072 | en:france | Pain bis demi complet | Vegan |
| 00000009018051 | en:united-kingdom | Melon | Vegan |
| 00000010037607 | en:ireland | Organic Medjool Dates | Vegan |
| 00000010110720 | en:france | Soft Apricots | Vegan |
| 00000010210475 | en:france | Sweet chilli sauce | Vegan |
| 00000010699003 | en:france | Olives vertes denoyautees | Vegan |
| 00000011302087 | en:brazil | Smoothie Açaí Boost | Vegan |
| 00000011411383 | en:czech-republic | Mozzarella Light | Not Vegan |
| 00000011526360 | en:germany | Erdnüsse geröstet und gesalzen | Vegan |
| 00000012765553 | en:france | Asperges des sables des Landes IGP | Vegan |
| 00000014887758 | en:brazil | Inca Kola | Vegan |
| 00000015283979 | en:ireland | Vanilla extract | Vegan |
| 00000016020641 | en:italy | Peanut Butter 100% Crunchy | Vegan |
| 00000017744775 | en:france | Arôme naturel de fleur d'oranger | Vegan |
| 00000018348811 | en:united-states | Organic Apple Sauce | Vegan |
| 00000020000400 | en:austria | Kania Orégano Picado | Vegan |
| 00000020000400 | en:france | Kania Orégano Picado | Vegan |
| 00000020000400 | en:germany | Kania Orégano Picado | Vegan |
| 05059604644504 | en:united-kingdom | Organic Dried Dates | Vegan |
| 00000010057742 | en:france | Soft figs | Vegan |
| 05059604644283 | en:united-kingdom | Soft apricots | Vegan |
| 00000000471404 | en:france | Soft figs | Vegan |
