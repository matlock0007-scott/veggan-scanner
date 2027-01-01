# Audit 263 — Exact meat and seafood component classification and component receipt repair — 2027-01-01

## Verified result
- PR #12 integration workflow 53180921584 passed; merged 825c905505a0baf14f83dc2f6f26696bf357ca27. Post-merge read-only audit 53181066032 passed.
- Catalog classifier 552aa7c22fcccea1-catalog-v25; live classifier a44cf6f4ba11c385; edge vv-live-product-lookup-v1 version 46 ACTIVE, JWT verification unchanged. All three deployed files independently matched the merged GitHub files.
- Reviewed 1,847 distinct source records; final v25 produced 302 selected direct corrections (70 OFF, 232 USDA): 70 formerly Needs Verification (68 OFF, 2 USDA), 232 false Vegan (2 OFF, 230 USDA). Exact evidence hash, identity, original status/version, storage and competing-writer checks passed; independently read back all 302 with Not Vegan v25 and valid evidence hashes.
- Nine additional OFF false Vegan records had incomplete component lists, but shared an exact barcode, country, case-insensitive product name and verbatim ingredient subset with the corresponding complete USDA record. Enriched the nine from the USDA ingredient evidence and preserved the original partial ingredient text and USDA source URL in reasons. Readback independently confirmed all nine Not Vegan v25, full label, evidence hashes and provenance. Nine duplicates explain the difference between 302 unique barcodes and 311 source row repairs.
- Total 311 source row repairs: **70 holds resolved, 241 legacy false Vegan rows corrected**. No row inserted/deleted. Remaining OFF 27,302 + USDA 3,494 + alternatives 0 = **30,796 legacy Needs Verification source rows**, down from 30,866. Private intake staging empty; zero null/unscreened bulk receipts across all three tables at readback. Enabled BEFORE INSERT quarantine gate verified in all three bulk tables. This is not proof of a completed new scheduled download.
- Physical scanner test not performed; locked scanner/front-page controls unchanged.

## Systemic safeguards
Added exact declared English and multilingual meat/seafood components (common poultry/meat cuts, bison, buffalo, venison, elk, translated salmon/tuna and Spanish pork, Italian and Romanian meat names). Flavor-only parenthetical guard, precaution-first corrupted multilingual panel guard, source identity/ingredient boundaries, preserved plant alternatives and cross-contact. Stale predicate includes prior Vegan/Needs Verification results affected by the new terms and earlier version predicates; current-version and manual-audit receipts protected. Catalog/browser shared module parity, mocked live evidence and identity persistence, nested advisory and new regression fixtures passed.

Five candidates were excluded from direct writes: Boneless Veal Cube (buffalo/veal identity conflict), MARINARA SAUCE (description/category inconsistent with tilapia panel), BLACK LABEL PORK LOIN FILET (not decisive in final classifier), Instant Noodles (chicken flavoring is not an explicit cut), and Sandwich-Toast (damaged overlapping multilingual precautions). No claim these exceptions were resolved; confirm exact package/identity. Earlier Audit 262 exceptions remain open.

## Recurring-job repair
During nine component enrichments, the real evidence-invalidation trigger cleared status and metadata during the first ingredient update. A second guarded receipt-only update restored all nine with verified original-component provenance. PR #13 fixes the existing recurring component reconciliation itself: first update ingredient evidence, then separate status/receipt update inside the same transaction; rollback if independent exact receipt, evidence hash or provenance check fails. Prevent manual-audit overwrite. Local catalog tests passed. A rollback-only PostgreSQL fixture using the actual trigger verified clears_status=true, final_not_vegan=true, valid_hash=true, preserved_provenance=true. PR CI run 53182389222 passed, merged a339244e01f71f1e56fe7a175a7c9a58fe8a5433. No separate edge change required. No new scheduled import completion verified in this turn.

## Next priority
Continue review of complete reliable ingredient panels across all remaining legacy holds and false binary statuses. Priority on exact label identity and preventing acceptance of partial component lists as complete formulas. The intake gate remains mandatory; never publish unclassifiable new records. Audit schedule operation with verified run and row counts; no concurrent catalog writers and no paid services. Review five exceptions and Audit 262 exceptions; no physical device validation yet.

## Verified direct writes
| Source | Barcode | Country | Product | Previous result | New result |
|---|---|---|---|---|---|
| vv_bulk_off | 00000009813472 | en:switzerland | club Sandwich | Needs Verification | Not Vegan |
| vv_bulk_off | 00000020092962 | en:norway | Gerookte zalm Saumon fumé naturel | Needs Verification | Not Vegan |
| vv_bulk_off | 00000020422912 | en:germany | Salmon fillets with provencal herbs | Needs Verification | Not Vegan |
| vv_bulk_off | 00000021747960 | en:sweden | Bio Räucherlach | Needs Verification | Not Vegan |
| vv_bulk_off | 00000024016780 | en:spain | Jamon Serrano Reserva. Lonchas extrafinas | Needs Verification | Not Vegan |
| vv_bulk_off | 00000077372468 | en:brazil | Pork Sticks | Needs Verification | Not Vegan |
| vv_bulk_off | 00000080618607 | en:italy | Citterino | Needs Verification | Not Vegan |
| vv_bulk_off | 00400006853578 | en:brazil | JAMÓN SERRANO BODEGA | Needs Verification | Not Vegan |
| vv_bulk_off | 00654721870062 | en:united-states | Bison Burgers | Needs Verification | Not Vegan |
| vv_bulk_off | 00736372162168 | en:brazil | Pork Stick | Needs Verification | Not Vegan |
| vv_bulk_off | 02201130004274 | en:spain | Lomo embuchado | Needs Verification | Not Vegan |
| vv_bulk_off | 03367651008517 | en:france | Bienfait sandwich thon tomates marinées | Needs Verification | Not Vegan |
| vv_bulk_off | 03560070216864 | en:belgium | Thon en Tranches / Tonijn in Sneetjes | Needs Verification | Not Vegan |
| vv_bulk_off | 03760253430623 | en:france | SAUMON ATL ELEVE EN NORVEGE FUME | Needs Verification | Not Vegan |
| vv_bulk_off | 03760324842508 | en:france | Thon albacore | Needs Verification | Not Vegan |
| vv_bulk_off | 04009239501711 | en:germany | Laschsfiletspiess Bacon | Needs Verification | Not Vegan |
| vv_bulk_off | 04009239617276 | en:germany | Lachsstremel | Needs Verification | Not Vegan |
| vv_bulk_off | 04056489235682 | en:germany | Lidl Ocean Sea Lachs-Spitzen ohne Haut | Needs Verification | Not Vegan |
| vv_bulk_off | 04056489530282 | en:germany | Norwegische Lachsfiletportion mit Haut | Needs Verification | Not Vegan |
| vv_bulk_off | 04068262073695 | en:france | Émincés de saumon | Needs Verification | Not Vegan |
| vv_bulk_off | 04069384023018 | en:germany | Räucherlachs | Needs Verification | Not Vegan |
| vv_bulk_off | 04099200124469 | en:germany | Lachsfilet | Needs Verification | Not Vegan |
| vv_bulk_off | 04260046743200 | en:germany | Räucherlachs | Needs Verification | Not Vegan |
| vv_bulk_off | 04260319720426 | en:germany | Räucherfisch | Needs Verification | Not Vegan |
| vv_bulk_off | 04260630710335 | en:switzerland | Norwegischer Räucherlachs | Needs Verification | Not Vegan |
| vv_bulk_off | 04311501004784 | en:germany | Norwegisches Lachsfilet | Needs Verification | Not Vegan |
| vv_bulk_off | 04316268438971 | en:germany | Norwegisches Lachsfilet | Needs Verification | Not Vegan |
| vv_bulk_off | 04316268677561 | en:germany | Sockeye wildlachs | Needs Verification | Not Vegan |
| vv_bulk_off | 04335619054349 | en:romania | Hamburger Irish Angus Meat Only | Needs Verification | Not Vegan |
| vv_bulk_off | 04335619207646 | en:belgium | Norwegian Smoked Salmon | Needs Verification | Not Vegan |
| vv_bulk_off | 04337185451348 | en:germany | Räucherlachs | Needs Verification | Not Vegan |
| vv_bulk_off | 04337256766692 | en:germany | Räucherlachs mit Buchenholz geräuchert | Needs Verification | Not Vegan |
| vv_bulk_off | 04439764736744 | en:austria | Stremel lachs | Needs Verification | Not Vegan |
| vv_bulk_off | 05744000650760 | en:united-states | BIO Norwegischer Räucherlachs (Salmo Salar) | Needs Verification | Not Vegan |
| vv_bulk_off | 07610029175745 | en:switzerland | Filet de saumon norvégien | Needs Verification | Not Vegan |
| vv_bulk_off | 07613269464471 | en:switzerland | Smoked salmon | Needs Verification | Not Vegan |
| vv_bulk_off | 07613404165935 | en:switzerland | Graved Lachs | Needs Verification | Not Vegan |
| vv_bulk_off | 07801926001408 | en:brazil | Jamón Serrano | Needs Verification | Not Vegan |
| vv_bulk_off | 07801926003082 | en:brazil | Jamón Serrano | Needs Verification | Not Vegan |
| vv_bulk_off | 07801926003099 | en:brazil | Jamón Serrano | Needs Verification | Not Vegan |
| vv_bulk_off | 07807910039815 | en:chile | Jamón Serrano Reserva | Needs Verification | Not Vegan |
| vv_bulk_off | 07807910052180 | en:brazil | JAMÓN SERRANO GRAN RESERVA | Needs Verification | Not Vegan |
| vv_bulk_off | 08421395392990 | en:brazil | Jamón Serrano | Needs Verification | Not Vegan |
| vv_bulk_off | 08437004416551 | en:france | Bio organic jamón cocido ecológico sin gluten sin lactosa | Needs Verification | Not Vegan |
| vv_bulk_off | 08480017529749 | en:spain | Croquetas de jamón | Needs Verification | Not Vegan |
| vv_bulk_off | 09010437043601 | en:germany | Lachsrückenfilet | Needs Verification | Not Vegan |
| vv_bulk_usda | 00000000959780 | en:united-states | TRADER JOE'S, BUFFALO JERKY, SWEET & SPICY, SWEET & SPICY | Needs Verification | Not Vegan |
| vv_bulk_usda | 00022655000020 | en:united-states | BUTTERBALL, ROTISSERIE STYLE CHICKEN BREAST, GARLIC & HERB, GARLIC & HERB | Vegan | Not Vegan |
| vv_bulk_usda | 00023700044907 | en:united-states | State Fair Crispitos Fully Cooked Buffalo Style Chicken and Cheese Flour Tortillas | Vegan | Not Vegan |
| vv_bulk_usda | 00040232269721 | en:united-states | ORANGE CRANBERRY CRUNCH SALAD | Vegan | Not Vegan |
| vv_bulk_usda | 00041497046454 | en:united-states | UNCURED BISON DOGS, UNCURED | Vegan | Not Vegan |
| vv_bulk_usda | 00044500339246 | en:united-states | HILLSHIRE, GRILLED CHICKEN BITES C SAUCE | Vegan | Not Vegan |
| vv_bulk_usda | 00075278909416 | en:united-states | ORANGE CHICKEN CHICKEN BREAST PORTIONS WITH RIB MEAT FRITTERS & ORANGE GLAZE | Vegan | Not Vegan |
| vv_bulk_usda | 00075278909812 | en:united-states | BOURBON GLAZED CHICKEN BREAST FRITTERS WITH RIB MEAT, BOURBON CHICKEN | Vegan | Not Vegan |
| vv_bulk_usda | 00794890220852 | en:united-states | UNCURED BISON WIENERS | Vegan | Not Vegan |
| vv_bulk_usda | 00794890260858 | en:united-states | UNCURED BISON WIENERS, UNCURED BISON | Vegan | Not Vegan |
| vv_bulk_usda | 00812154023701 | en:united-states | BISON BREAKFAST SAUSAGE, BISON | Vegan | Not Vegan |
| vv_bulk_usda | 00817820002844 | en:united-states | PCC, PREMIUM BUFFALO JERKY MEAT SNACKS, ORIGINAL, ORIGINAL | Vegan | Not Vegan |
| vv_bulk_usda | 00817820002868 | en:united-states | PCC, TERIYAKI BUFFALO JERKY, SMOKED, SMOKED | Vegan | Not Vegan |
| vv_bulk_usda | 00817820008952 | en:united-states | BUFFALO JERKY, ORIGINAL | Vegan | Not Vegan |
| vv_bulk_usda | 00817820009119 | en:united-states | BUFFALO JERKY, BLACK PEPPER | Vegan | Not Vegan |
| vv_bulk_usda | 00817820009126 | en:united-states | BUFFALO JERKY | Vegan | Not Vegan |
| vv_bulk_usda | 00817820009904 | en:united-states | CITY BUTCHER, BUFFALO JERKY, PREMIUM MEAT SNACK, ORIGINAL, ORIGINAL | Vegan | Not Vegan |
| vv_bulk_usda | 00854545004258 | en:united-states | JERKY + TRAIL MIX, BISON | Vegan | Not Vegan |
| vv_bulk_usda | 00856409002073 | en:united-states | BISON JERKY | Vegan | Not Vegan |
| vv_bulk_usda | 00884730003858 | en:united-states | UNCURED BISON HOT DOGS | Vegan | Not Vegan |
| vv_bulk_usda | 00884730008143 | en:united-states | BISON BREAKFAST SAUSAGE, BISON | Vegan | Not Vegan |
| vv_bulk_usda | 00884730017701 | en:united-states | ORIGINAL BLENDED PATTIES, ORIGINAL | Vegan | Not Vegan |
| vv_bulk_usda | 00884730017725 | en:united-states | SAVORY MUSHROOM BLENDED PATTIES, SAVORY MUSHROOM | Vegan | Not Vegan |
| vv_bulk_usda | 00897737001017 | en:united-states | BUFFALO MEAT WITH CRANBERRIES | Vegan | Not Vegan |
| vv_bulk_usda | 00897737001086 | en:united-states | WARRIOR BUFFALO MEAT BAR | Vegan | Not Vegan |
| vv_bulk_usda | 00897737001109 | en:united-states | NATIVE AMERICAN NATURAL FOODS, TANKA BAR, BUFFALO MEAT WITH CRANBERRIES BAR | Vegan | Not Vegan |
| vv_bulk_usda | 00897737001390 | en:united-states | BUFFALO MEAT WITH CRANBERRIES, APPLE & ORANGE PEEL | Vegan | Not Vegan |
| vv_bulk_usda | 00897737001413 | en:united-states | NATIVE AMERICAN NATURAL FOODS, BUFFALO MEAT TANKA BAR, CRANBERRIES, APPLE & ORANGE PEEL, CRANBERRIES, APPLE & ORANGE PEEL | Vegan | Not Vegan |
| vv_bulk_usda | 00897737001420 | en:united-states | BUFFALO MEAT WITH CRANBERRIES, APPLE & ORANGE PEEL | Vegan | Not Vegan |
| vv_bulk_usda | 00897737001499 | en:united-states | TANKA, BUFFALO CRANBERRY BITES AND BLUEBERRY ALMOND TRAIL MIX, SLOW SMOKED ORIGINAL, SLOW SMOKED ORIGINAL | Vegan | Not Vegan |
| vv_bulk_usda | 00897737001505 | en:united-states | TANKA TRAIL, BUFFALO CRANBERRY BITES AND COCONUT ALMOND TRAIL MIX | Vegan | Not Vegan |
| vv_bulk_off | 00041220977253 | en:united-states | turkey bacon | Needs Verification | Not Vegan |
| vv_bulk_off | 00060383002244 | en:canada | Chicken stripa | Needs Verification | Not Vegan |
| vv_bulk_off | 00061483011419 | en:canada | oven roasted turkey | Needs Verification | Not Vegan |
| vv_bulk_off | 00063100236236 | en:canada | Flakes of chicken | Needs Verification | Not Vegan |
| vv_bulk_off | 00681131429337 | en:united-states | Duck Jerky | Vegan | Not Vegan |
| vv_bulk_off | 00828686012175 | en:united-states | Bacon & cheddar chicken sausage | Needs Verification | Not Vegan |
| vv_bulk_off | 05033665211158 | en:united-kingdom | Moussaka | Needs Verification | Not Vegan |
| vv_bulk_usda | 00011110623096 | en:united-states | SWEET CHILE GARLIC TILAPIA, SWEET CHILE GARLIC | Vegan | Not Vegan |
| vv_bulk_usda | 00011150571005 | en:united-states | ROUNDY'S, FISHERMAN'S, TILAPIA FILLETS | Vegan | Not Vegan |
| vv_bulk_usda | 00011150571012 | en:united-states | WHOLE TILAPIA FILLET, MARINATED LEMON PEPPER | Vegan | Not Vegan |
| vv_bulk_usda | 00011162115150 | en:united-states | BAJA STYLE COD WITH CORN, BROWN RICE, LENTILS, BLACK BEANS & RED PEPPERS SEAFOOD AND VEGGIE MEALS, BAJA STYLE COD | Vegan | Not Vegan |
| vv_bulk_usda | 00011225004421 | en:united-states | FARM RAISED PREMIUM TILAPIA FILLETS | Vegan | Not Vegan |
| vv_bulk_usda | 00011547002358 | en:united-states | CHICKEN LUMPIA WITH SHRIMP SHANGHAI | Vegan | Not Vegan |
| vv_bulk_usda | 00011547011206 | en:united-states | CHICKEN LUMPIA SHANGHAI | Vegan | Not Vegan |
| vv_bulk_usda | 00015292199868 | en:united-states | SEASONED GRILL TILAPIA IN A NATURALLY FLAVORED SMOKY BBQ MARINADE FILLETS, SEASONED GRILL | Vegan | Not Vegan |
| vv_bulk_usda | 00015292219221 | en:united-states | TILAPIA FILLET, LEMON, PEPPER | Vegan | Not Vegan |
| vv_bulk_usda | 00015292219252 | en:united-states | MOREY'S, TILAPIA SEASONED GRILL | Vegan | Not Vegan |
| vv_bulk_usda | 00015292219405 | en:united-states | CAJUN TILAPIA FILLETS | Vegan | Not Vegan |
| vv_bulk_usda | 00015292219481 | en:united-states | CAJUN STYLE TILAPIA, CAJUN STYLE | Vegan | Not Vegan |
| vv_bulk_usda | 00019600922650 | en:united-states | BAJA STYLE COD WITH CORN, BROWN RICE, LENTILS, BLACK BEANS & RED PEPPERS, BAJA STYLE COD | Vegan | Not Vegan |
| vv_bulk_usda | 00020601418721 | en:united-states | BREADED COD FILLETS, BREADED | Vegan | Not Vegan |
| vv_bulk_usda | 00021130065370 | en:united-states | HOME STYLE A BLEND OF PREMIUM BEEF, ONIONS, GREEN PEPPERS & SPICES, TOPPED WITH A SLIGHTLY SWEET & SAVORY TOMATO GLAZE MEATLOAF, HOME STYLE | Vegan | Not Vegan |
| vv_bulk_usda | 00021140032850 | en:united-states | TILAPIA FILLETS, MILD | Vegan | Not Vegan |
| vv_bulk_usda | 00022635603272 | en:united-states | JIM BEAM, BOURBON LIME TILAPIA FILLETS | Vegan | Not Vegan |
| vv_bulk_usda | 00022635603500 | en:united-states | JIM BEAM, BOURBON BLACKENED TILAPIA | Vegan | Not Vegan |
| vv_bulk_usda | 00022635609120 | en:united-states | FIRE ROASTED TILAPIA | Vegan | Not Vegan |
| vv_bulk_usda | 00022635609137 | en:united-states | FIESTA LIME TILAPIA | Vegan | Not Vegan |
| vv_bulk_usda | 00022655228127 | en:united-states | NATURALLY ROASTED SMOKY CHIPOTLE TURKEY BREAST | Vegan | Not Vegan |
| vv_bulk_usda | 00022655320081 | en:united-states | CRACKED PEPPER TURKEY BREAST, CRACKED PEPPER | Vegan | Not Vegan |
| vv_bulk_usda | 00024732296777 | en:united-states | TILAPIA MILANESA FIESTA TACO, TILAPIA MILANESA | Vegan | Not Vegan |
| vv_bulk_usda | 00027182516570 | en:united-states | BEEF MARINARA PENNE KIT, BEEF MARINARA | Vegan | Not Vegan |
| vv_bulk_usda | 00027241593092 | en:united-states | TILAPIA FILLETS | Vegan | Not Vegan |
| vv_bulk_usda | 00028029204339 | en:united-states | TILAPIA BURGERS | Vegan | Not Vegan |
| vv_bulk_usda | 00029714072073 | en:united-states | TILAPIA FILLETS | Vegan | Not Vegan |
| vv_bulk_usda | 00034779401027 | en:united-states | HOMESTYLE BEEF PATTIES, JALAPENO CHEDDAR | Vegan | Not Vegan |
| vv_bulk_usda | 00035493013190 | en:united-states | BEER BATTERED COD FILLETS | Vegan | Not Vegan |
| vv_bulk_usda | 00035493013688 | en:united-states | SEA CUISINE, TILAPIA, GARLIC AND HERB, GARLIC AND HERB | Vegan | Not Vegan |
| vv_bulk_usda | 00035493014685 | en:united-states | TILAPIA, PAN SEAR GARLIC & HERB | Vegan | Not Vegan |
| vv_bulk_usda | 00035493015330 | en:united-states | SPICY KOREAN BBQ WILD COD | Vegan | Not Vegan |
| vv_bulk_usda | 00037600851817 | en:united-states | TERIYAKI SEASONED PORK CUBES, TERIYAKI | Vegan | Not Vegan |
| vv_bulk_usda | 00041130812026 | en:united-states | WILD CAUGHT COD FILLETS | Vegan | Not Vegan |
| vv_bulk_usda | 00041190472628 | en:united-states | BONELESS & SKINLESS TILAPIA FILLETS | Vegan | Not Vegan |
| vv_bulk_usda | 00041190472635 | en:united-states | FARM RAISED BONELESS & SKINLESS TILAPIA FILLETS | Vegan | Not Vegan |
| vv_bulk_usda | 00041190472642 | en:united-states | BONELESS & SKINLESS TILAPIA FILLETS | Vegan | Not Vegan |
| vv_bulk_usda | 00041220934423 | en:united-states | TORTILLA CRUSTED TILAPIA, TORTILLA CRUSTED | Vegan | Not Vegan |
| vv_bulk_usda | 00041322109101 | en:united-states | OVEN CRISPY JUMBO COCONUT SHRIMP | Vegan | Not Vegan |
| vv_bulk_usda | 00041512123283 | en:united-states | SKINLESS TILAPIA FILLETS | Vegan | Not Vegan |
| vv_bulk_usda | 00041512133916 | en:united-states | FARM RAISED SKINLESS TILAPIA FILLETS | Vegan | Not Vegan |
| vv_bulk_usda | 00041625611219 | en:united-states | PANKO BREADED COD TENDERS | Vegan | Not Vegan |
| vv_bulk_usda | 00041625749998 | en:united-states | CRISPY BATTERED COD FISH FILLETS | Vegan | Not Vegan |
| vv_bulk_usda | 00046152126748 | en:united-states | WHOLEY, TILAPIA FILLETS | Vegan | Not Vegan |
| vv_bulk_usda | 00046773750605 | en:united-states | CAJUN SPICE SHRIMP | Vegan | Not Vegan |
| vv_bulk_usda | 00048000002020 | en:united-states | YELLOW CURRY SAUCE TILAPIA SELECT FILLETS, YELLOW CURRY SAUCE | Vegan | Not Vegan |
| vv_bulk_usda | 00048000002044 | en:united-states | TILAPIA SELECT FILLETS, TERIYAKI SESAME SAUCE | Vegan | Not Vegan |
| vv_bulk_usda | 00051933371033 | en:united-states | FARM RAISED TILAPIA | Vegan | Not Vegan |
| vv_bulk_usda | 00058940007504 | en:united-states | EVERYTHING CRUSTED COD LIGHTLY BREADED FILLETS, EVERYTHING CRUSTED COD | Vegan | Not Vegan |
| vv_bulk_usda | 00061763069574 | en:united-states | SAVOURY HERB WILD CAUGHT LIGHTLY BREADED WHOLE COD FILLETS, SAVOURY HERB | Vegan | Not Vegan |
| vv_bulk_usda | 00061763069628 | en:united-states | MEDIUM LIME CHILI LIGHTLY BREADED WHOLE TILAPIA FILLETS, MEDIUM LIME CHILI | Vegan | Not Vegan |
| vv_bulk_usda | 00069455000027 | en:united-states | BONED SALTED COD | Vegan | Not Vegan |
| vv_bulk_usda | 00070038663317 | en:united-states | TILAPIA FILLETS | Vegan | Not Vegan |
| vv_bulk_usda | 00070253008535 | en:united-states | TILAPIA FILLETS, TILAPIA | Vegan | Not Vegan |
| vv_bulk_usda | 00070784030333 | en:united-states | TILAPIA FILLETS | Vegan | Not Vegan |
| vv_bulk_usda | 00072745008672 | en:united-states | OVEN READY WHOLE SEASONED IN COOKING BAG ROASTER BONE-IN BREAST | Vegan | Not Vegan |
| vv_bulk_usda | 00073129965093 | en:united-states | COD WITH VERACRUZ MARINADE | Vegan | Not Vegan |
| vv_bulk_usda | 00073981326711 | en:united-states | ROAST HALF DUCK, ROAST | Vegan | Not Vegan |
| vv_bulk_usda | 00074947972263 | en:united-states | FARM RAISED TILAPIA WITH LEMON PEPPER RUB | Vegan | Not Vegan |
| vv_bulk_usda | 00075391002216 | en:united-states | 16/32 OZ COD FILLETS | Vegan | Not Vegan |
| vv_bulk_usda | 00075391002551 | en:united-states | 5/7 OZ IQF TILAPIA FILLET | Vegan | Not Vegan |
| vv_bulk_usda | 00075391004920 | en:united-states | 3 OZ COD LOINS | Vegan | Not Vegan |
| vv_bulk_usda | 00075391005590 | en:united-states | RET BOX V/P TILAPIA FILL | Vegan | Not Vegan |
| vv_bulk_usda | 00075391008782 | en:united-states | RETAIL BAG TILAPIA FILLET | Vegan | Not Vegan |
| vv_bulk_usda | 00075391013137 | en:united-states | RETAIL BAG V/P COD FILLET | Vegan | Not Vegan |
| vv_bulk_usda | 00075391021156 | en:united-states | RET BAG V/P TILAPIA FILL | Vegan | Not Vegan |
| vv_bulk_usda | 00075391024522 | en:united-states | 4 OZ COD LOINS | Vegan | Not Vegan |
| vv_bulk_usda | 00075391024539 | en:united-states | 7 OZ COD LOINS | Vegan | Not Vegan |
| vv_bulk_usda | 00075391024546 | en:united-states | 5 OZ COD LOINS | Vegan | Not Vegan |
| vv_bulk_usda | 00075391026298 | en:united-states | RET BAG TILAPIA FILLETS | Vegan | Not Vegan |
| vv_bulk_usda | 00075391026755 | en:united-states | COD FILLETS | Vegan | Not Vegan |
| vv_bulk_usda | 00075391029336 | en:united-states | SALT COD | Vegan | Not Vegan |
| vv_bulk_usda | 00075391029343 | en:united-states | BACALAO SALT FISH | Vegan | Not Vegan |
| vv_bulk_usda | 00075391029626 | en:united-states | T/P TILAPIA FILLETS | Vegan | Not Vegan |
| vv_bulk_usda | 00075391032589 | en:united-states | 7/9 IQF TILAPIA FILLETS | Vegan | Not Vegan |
| vv_bulk_usda | 00075391049976 | en:united-states | 8 OZ. COD LOINS | Vegan | Not Vegan |
| vv_bulk_usda | 00075391051993 | en:united-states | RET BAG V/P COD FILLET | Vegan | Not Vegan |
| vv_bulk_usda | 00075391056158 | en:united-states | COD FILLET MSC | Vegan | Not Vegan |
| vv_bulk_usda | 00075391060766 | en:united-states | TILAPIA FILLET SKNL/BNLS | Vegan | Not Vegan |
| vv_bulk_usda | 00075391061350 | en:united-states | BREADED TILAPIA BITES | Vegan | Not Vegan |
| vv_bulk_usda | 00075391951835 | en:united-states | 3/5 OZ V/P TILAPIA FILLET | Vegan | Not Vegan |
| vv_bulk_usda | 00075391964521 | en:united-states | 5/7 OZ V/P TILAPIA FILLET | Vegan | Not Vegan |
| vv_bulk_usda | 00075391964996 | en:united-states | 7/9 OZ V/P TILAPIA FILLET | Vegan | Not Vegan |
| vv_bulk_usda | 00075391967812 | en:united-states | RET BAG V/P TILAPIA FIL | Vegan | Not Vegan |
| vv_bulk_usda | 00075391970980 | en:united-states | 2/3 OZ IQF TILAPIA FILLET | Vegan | Not Vegan |
| vv_bulk_usda | 00075391972137 | en:united-states | 6 OZ COD LOINS | Vegan | Not Vegan |
| vv_bulk_usda | 00075391972151 | en:united-states | 8 OZ COD LOINS | Vegan | Not Vegan |
| vv_bulk_usda | 00075391973110 | en:united-states | 3/5 OZ IQF TILAPIA FILLET | Vegan | Not Vegan |
| vv_bulk_usda | 00075391976012 | en:united-states | 1/3 CT CELLO COD FILLETS | Vegan | Not Vegan |
| vv_bulk_usda | 00075730085009 | en:united-states | PREMIUM COD TENDERS | Vegan | Not Vegan |
| vv_bulk_usda | 00076338993765 | en:united-states | STEAKHOUSE STRIPPLOIN | Vegan | Not Vegan |
| vv_bulk_usda | 00078742021249 | en:united-states | LEMON PEPPER TILAPIA FILLETS, LEMON PEPPER | Vegan | Not Vegan |
| vv_bulk_usda | 00078742126616 | en:united-states | TILAPIA SKINLESS FILLETS | Vegan | Not Vegan |
| vv_bulk_usda | 00078742126623 | en:united-states | TILAPIA SKINLESS FILLETS, TILAPIA | Vegan | Not Vegan |
| vv_bulk_usda | 00078742126647 | en:united-states | SKINLESS TILAPIA FILLETS | Vegan | Not Vegan |
| vv_bulk_usda | 00078742134789 | en:united-states | BONELESS SKINLESS TILAPIA FILLETS | Vegan | Not Vegan |
| vv_bulk_usda | 00078742153407 | en:united-states | WILD CAUGHT COD FILLETS | Vegan | Not Vegan |
| vv_bulk_usda | 00079300813849 | en:united-states | SESAME GINGER WILD CAUGHT COD WITH A SESAME GINGER SEASONING, SESAME GINGER | Vegan | Not Vegan |
| vv_bulk_usda | 00079300893292 | en:united-states | LIME CHILI LIME, CHILI AND A HINT OF NATURAL CILANTRO FLAVOR MEDIUM LIGHTLY BREADED WHOLE TILAPIA FILLETS, LIME CHILI | Vegan | Not Vegan |
| vv_bulk_usda | 00080868007021 | en:united-states | LIGHTLY BREADED TILAPIA FILLETS | Vegan | Not Vegan |
| vv_bulk_usda | 00080868007632 | en:united-states | HERB CRUSTED COD FILLETS | Vegan | Not Vegan |
| vv_bulk_usda | 00085239030318 | en:united-states | CENTER CUT CHOPS BONELESS PORK | Vegan | Not Vegan |
| vv_bulk_usda | 00085239030325 | en:united-states | BONELESS PORK CENTER CUT CHOPS | Vegan | Not Vegan |
| vv_bulk_usda | 00085239030363 | en:united-states | GROUND PORK | Vegan | Not Vegan |
| vv_bulk_usda | 00085239030387 | en:united-states | CENTER CUT CHOPS BONELESS THIN PORK | Vegan | Not Vegan |
| vv_bulk_usda | 00085239030394 | en:united-states | CENTER CUT CHOPS, BONELESS THICK PORK | Vegan | Not Vegan |
| vv_bulk_usda | 00085239030417 | en:united-states | CHEF'S PRIME ROAST BONELESS PORK | Vegan | Not Vegan |
| vv_bulk_usda | 00086600777047 | en:united-states | TILAPIA WITH GARLIC & EXTRA VIRGIN OLIVE OIL, GARLIC & EXTRA VIRGIN OLIVE OIL | Vegan | Not Vegan |
| vv_bulk_usda | 00086600777054 | en:united-states | TILAPIA WITH LEMON, PEPPER & HERBS, LEMON, PEPPER & HERBS | Vegan | Not Vegan |
| vv_bulk_usda | 00088374704670 | en:united-states | BEEF MEATLOAF WITH TOMATO GLAZE | Vegan | Not Vegan |
| vv_bulk_usda | 00090046883101 | en:united-states | PICKLED ROPE BOLOGNA | Vegan | Not Vegan |
| vv_bulk_usda | 00099482453077 | en:united-states | BEER BATTERED COD FILLETS, BEER BATTERED | Vegan | Not Vegan |
| vv_bulk_usda | 00099482480516 | en:united-states | BEER-BATTERED COD FILLETS | Vegan | Not Vegan |
| vv_bulk_usda | 00193968050696 | en:united-states | PACIFIC COD FILLET PORTIONS | Vegan | Not Vegan |
| vv_bulk_usda | 00627900501637 | en:united-states | WILD CAUGHT BONED SALT COD FILLETS | Vegan | Not Vegan |
| vv_bulk_usda | 00636880001518 | en:united-states | TILAPIA FILLET | Vegan | Not Vegan |
| vv_bulk_usda | 00645318911985 | en:united-states | TILAPIA FILLETS | Vegan | Not Vegan |
| vv_bulk_usda | 00659204340032 | en:united-states | CRISPY BATTERED GLUTEN FREE COD, CRISPY BATTERED | Vegan | Not Vegan |
| vv_bulk_usda | 00659204596224 | en:united-states | CRISPY BATTERED WILD CAUGHT COD, CRISPY BATTERED | Vegan | Not Vegan |
| vv_bulk_usda | 00665072642673 | en:united-states | SALTED COD FILLETS, SALTED COD | Vegan | Not Vegan |
| vv_bulk_usda | 00681131714679 | en:united-states | WILD CAUGHT SKINLESS PACIFIC COD FILLETS | Vegan | Not Vegan |
| vv_bulk_usda | 00689076308014 | en:united-states | CAPE GOURMET TILAPIA FILLETS, 16 OZ | Vegan | Not Vegan |
| vv_bulk_usda | 00689076308915 | en:united-states | COD FILLETS | Vegan | Not Vegan |
| vv_bulk_usda | 00689076310611 | en:united-states | CAPE GOURMET TILAPIA FILLETS, 48 OZ | Vegan | Not Vegan |
| vv_bulk_usda | 00689076311212 | en:united-states | TILAPIA FILLETS | Vegan | Not Vegan |
| vv_bulk_usda | 00689076540117 | en:united-states | TILAPIA FILLETS | Vegan | Not Vegan |
| vv_bulk_usda | 00689076540315 | en:united-states | COD FILLETS | Vegan | Not Vegan |
| vv_bulk_usda | 00689076546317 | en:united-states | BREADED TILAPIA FILLETS | Vegan | Not Vegan |
| vv_bulk_usda | 00689076821162 | en:united-states | CAPE GOURMET TILAPIA FILLETS, 32 OZ | Vegan | Not Vegan |
| vv_bulk_usda | 00708820984615 | en:united-states | CHERRY MAPLE ELK JERKY, CHERRY MAPLE | Vegan | Not Vegan |
| vv_bulk_usda | 00713733238946 | en:united-states | COOKED SHRIMP RING | Vegan | Not Vegan |
| vv_bulk_usda | 00731149380752 | en:united-states | HAWAIIAN-STYLE FLAME SEARED TILAPIA, HAWAIIAN-STYLE | Vegan | Not Vegan |
| vv_bulk_usda | 00731149393387 | en:united-states | PUB-STYLE BATTERED COD, PUB-STYLE BATTERED | Vegan | Not Vegan |
| vv_bulk_usda | 00731149393967 | en:united-states | CRISPY BREADED WILD CAUGHT ALASKAN COD, CRISPY BREADED | Vegan | Not Vegan |
| vv_bulk_usda | 00731149394247 | en:united-states | MANGO HABANERO WILD CAUGHT ALASKAN COD FILLETS, MANGO HABANERO | Vegan | Not Vegan |
| vv_bulk_usda | 00731149818125 | en:united-states | BONELESS, SKINLESS TILAPIA FILLETS | Vegan | Not Vegan |
| vv_bulk_usda | 00748252103116 | en:united-states | TILAPIA FILLET WITH LEMON-CRACKED PEPPER RUB | Vegan | Not Vegan |
| vv_bulk_usda | 00754570808848 | en:united-states | COD LOINS | Vegan | Not Vegan |
| vv_bulk_usda | 00778493533915 | en:united-states | FULLY COOKED ROAST DUCK | Vegan | Not Vegan |
| vv_bulk_usda | 00779150000115 | en:united-states | BONED SALTED COD BITS | Vegan | Not Vegan |
| vv_bulk_usda | 00810698543341 | en:united-states | COD PORTIONS | Vegan | Not Vegan |
| vv_bulk_usda | 00812154023725 | en:united-states | LEAN ELK BREAKFAST SAUSAGE, LEAN ELK | Vegan | Not Vegan |
| vv_bulk_usda | 00812255020180 | en:united-states | WILD CAUGHT CHUNKY COD FILLET FINGERS | Vegan | Not Vegan |
| vv_bulk_usda | 00815261010077 | en:united-states | IQF SKINLESS BONELESS PACIFIC COD LOINS | Vegan | Not Vegan |
| vv_bulk_usda | 00815838020140 | en:united-states | TILAPIA FILLETS | Vegan | Not Vegan |
| vv_bulk_usda | 00815838020263 | en:united-states | COD LOINS | Vegan | Not Vegan |
| vv_bulk_usda | 00817678001044 | en:united-states | BONED SALTED CODFISH | Vegan | Not Vegan |
| vv_bulk_usda | 00818371011385 | en:united-states | WILD CAUGHT PACIFIC COD, SRIRACHA | Vegan | Not Vegan |
| vv_bulk_usda | 00818371011392 | en:united-states | WILD CAUGHT PACIFIC COD MARINADE, LEMON HERB BUTTER | Vegan | Not Vegan |
| vv_bulk_usda | 00818371011408 | en:united-states | CHILI LIME WILD CAUGHT PACIFIC COD | Vegan | Not Vegan |
| vv_bulk_usda | 00826504613245 | en:united-states | BONELESS SKINLESS TILAPIA FILLETS | Vegan | Not Vegan |
| vv_bulk_usda | 00826504730027 | en:united-states | TILAPIA FILLETS | Vegan | Not Vegan |
| vv_bulk_usda | 00826504738351 | en:united-states | TILAPIA FILLETS SKINLESS & BONELESS | Vegan | Not Vegan |
| vv_bulk_usda | 00826504739198 | en:united-states | WILD CAUGHT COD FILLETS | Vegan | Not Vegan |
| vv_bulk_usda | 00826504739297 | en:united-states | SKINLESS AND BONELESS FARM RAISED TILAPIA | Vegan | Not Vegan |
| vv_bulk_usda | 00826504847060 | en:united-states | SKINLESS COD | Vegan | Not Vegan |
| vv_bulk_usda | 00826504847343 | en:united-states | TILAPIA FILLETS | Vegan | Not Vegan |
| vv_bulk_usda | 00829944001733 | en:united-states | TILAPIA FILLET SKINLESS | Vegan | Not Vegan |
| vv_bulk_usda | 00829944016218 | en:united-states | TILAPIA IN CHIPOTLE MARINADE | Vegan | Not Vegan |
| vv_bulk_usda | 00829944091147 | en:united-states | GREAT AMERICAN SEAFOOD, WILD CAUGHT COD PORTIONS | Vegan | Not Vegan |
| vv_bulk_usda | 00829944092465 | en:united-states | TILAPIA FILLETS | Vegan | Not Vegan |
| vv_bulk_usda | 00829944094629 | en:united-states | TILAPIA FILLET | Vegan | Not Vegan |
| vv_bulk_usda | 00854591007197 | en:united-states | TILAPIA FILLETS | Vegan | Not Vegan |
| vv_bulk_usda | 00854591007548 | en:united-states | SKINLESS BONELESS WILD CAUGHT COD FILLET PORTIONS | Vegan | Not Vegan |
| vv_bulk_usda | 00855091005041 | en:united-states | LEMON CHICKEN TRIANGLES | Vegan | Not Vegan |
| vv_bulk_usda | 00856382003234 | en:united-states | COD FILLETS WITH LEMON PEPPER | Vegan | Not Vegan |
| vv_bulk_usda | 00856382003241 | en:united-states | TILAPIA FILLET VEGGIES, GARLIC & HERBS | Vegan | Not Vegan |
| vv_bulk_usda | 00856382003258 | en:united-states | COD FILLET WITH VEGGIES & CHIPOTLE | Vegan | Not Vegan |
| vv_bulk_usda | 00856382003265 | en:united-states | COD FILLET WITH VEGGIES & LEMON PEPPER | Vegan | Not Vegan |
| vv_bulk_usda | 00856382003340 | en:united-states | COD FILLET WITH GARLIC & HERBS, VEGGIES & WILD RICE | Vegan | Not Vegan |
| vv_bulk_usda | 00856382003371 | en:united-states | SKINLESS & BONELESS TILAPIA FILLET WITH ZESTY LEMON, VEGGIES & YELLOW RICE | Vegan | Not Vegan |
| vv_bulk_usda | 00856746007670 | en:united-states | WILD CAUGHT ALASKA COD LOINS | Vegan | Not Vegan |
| vv_bulk_usda | 00858640002898 | en:united-states | TILAPIA FILLET | Vegan | Not Vegan |
| vv_bulk_usda | 00876059007167 | en:united-states | TILAPIA FILLETS | Vegan | Not Vegan |
| vv_bulk_usda | 00876059007204 | en:united-states | SKINLESS & BONELESS FARM RAISED TILAPIA FILLETS | Vegan | Not Vegan |
| vv_bulk_usda | 00884853610865 | en:united-states | FARM RAISED TORTILLA LIME CRUSTED TILAPIA | Vegan | Not Vegan |
| vv_bulk_usda | 00884853610926 | en:united-states | BONELESS SKINLESS FARM RAISED TILAPIA FILLETS | Vegan | Not Vegan |
| vv_bulk_usda | 06949384301027 | en:united-states | TILAPIA FILLETS | Vegan | Not Vegan |
| vv_bulk_usda | 07973180000753 | en:united-states | ATLANTIC COD FILLETTS | Vegan | Not Vegan |
| vv_bulk_off | 00000027043370 | en:belgium | Cubes salamis | Needs Verification | Not Vegan |
| vv_bulk_off | 00021130063857 | en:united-states | Turkey club sandwich wrap | Needs Verification | Not Vegan |
| vv_bulk_off | 00067714004335 | en:canada | Ultimate chiken frankfurters | Needs Verification | Not Vegan |
| vv_bulk_off | 04056489174691 | en:united-kingdom | Deluxe Festive Mini Pizzas | Needs Verification | Not Vegan |
| vv_bulk_off | 04056489903444 | en:germany | Chicken Shawarma Bulgar Wheat, Lentils & Giant Couscous | Needs Verification | Not Vegan |
| vv_bulk_off | 04056489939931 | en:united-kingdom | Miso Soup With Vegetables And Chicken | Needs Verification | Not Vegan |
| vv_bulk_off | 04061458160742 | en:germany | Beef Jerky - Classic | Needs Verification | Not Vegan |
| vv_bulk_off | 04335619272040 | en:united-kingdom | Duck Bao Buns | Vegan | Not Vegan |
| vv_bulk_off | 05000354923166 | en:united-kingdom | Bristol beef gravy | Needs Verification | Not Vegan |
| vv_bulk_off | 05019312083934 | en:united-kingdom | T CHICAGO TOWN TAKEAWAY STUFFED CRUST BBQ CHICKEN | Needs Verification | Not Vegan |
| vv_bulk_off | 05051873005819 | en:united-kingdom | Pan Poppin Pasanda & Nutty Pilau Rice | Needs Verification | Not Vegan |
| vv_bulk_off | 15400141187394 | en:belgium | BONI worstenbrood | Needs Verification | Not Vegan |
| vv_bulk_usda | 00018894904984 | en:united-states | ROASTED COD WITH GREEN AND YELLOW BEANS | Vegan | Not Vegan |
| vv_bulk_usda | 00036800142169 | en:united-states | CHUNKY VEGETABLE BEEF READY TO SERVE SOUP, VEGETABLE BEEF | Vegan | Not Vegan |
| vv_bulk_usda | 00036800142183 | en:united-states | CHUNKY STEAK & POTATO READY TO SERVE SOUP, STEAK & POTATO | Vegan | Not Vegan |
| vv_bulk_usda | 00036800142213 | en:united-states | CHUNKY GRILLED CHICKEN & SAUSAGE WITH BEEF GUMBO READY TO SERVE SOUP | Vegan | Not Vegan |
| vv_bulk_usda | 00036800203051 | en:united-states | READY TO SERVE CHUNKY BEEF SOUP WITH HOMESTYLE VEGETABLES, CHUNKY BEEF | Vegan | Not Vegan |
| vv_bulk_usda | 00041220931781 | en:united-states | SALSA VERDE TILAPIA MEXICAN RECIPE TILAPIA WITH CILANTRO RICE, SALSA VERDE SAUCE & ROASTED CORN, SALSA VERDE TILAPIA | Vegan | Not Vegan |
| vv_bulk_usda | 00044300121218 | en:united-states | LA CHOY Beef Pepper Bi Pak, 42 OZ | Vegan | Not Vegan |
| vv_bulk_usda | 00051933130258 | en:united-states | KASKEY'S, CHUNKY BEEF VEGETABLE SOUP | Vegan | Not Vegan |
| vv_bulk_usda | 00052552223581 | en:united-states | FISH CAKES | Vegan | Not Vegan |
| vv_bulk_usda | 00070057366633 | en:united-states | PHILLIPS CRAB RANGOON, 6 OZ | Vegan | Not Vegan |
| vv_bulk_usda | 00085239180952 | en:united-states | ITALIAN-STYLE WEDDING SOUP, ITALIAN-STYLE WEDDING | Vegan | Not Vegan |
| vv_bulk_usda | 00090046884306 | en:united-states | SLICED BOLOGNA | Vegan | Not Vegan |
| vv_bulk_usda | 00090046884405 | en:united-states | BOLOGNA SNACK MADE WITH CHICKEN AND PORK | Vegan | Not Vegan |
| vv_bulk_usda | 00090046885600 | en:united-states | RED HOTS SAUSAGE, RED HOTS | Vegan | Not Vegan |
| vv_bulk_usda | 00090046885907 | en:united-states | SNACK BOLOGNA MADE WITH CHICKEN AND PORK | Vegan | Not Vegan |
| vv_bulk_usda | 00090046886409 | en:united-states | RED HOTS SAUSAGE MADE WITH CHICKEN AND PORK | Vegan | Not Vegan |
| vv_bulk_usda | 00207906709567 | en:united-states | JENNIE-O, HICKORY SMOKED SUN DRIED TOMATO TURKEY BREAST | Vegan | Not Vegan |
| vv_bulk_usda | 00207909709281 | en:united-states | JENNIE-O, OVER ROASTED TURKEY BREAST | Vegan | Not Vegan |
| vv_bulk_usda | 00643130400007 | en:united-states | GINO'S SUPREME PEPPERONI, SAUSAGE, GREEN PEPPER, RED ONION, MUSHROOM CHICAGO TAVERN-STYLE THIN CRUST PIZZA, GINO'S SUPREME | Vegan | Not Vegan |
| vv_bulk_usda | 00643130400038 | en:united-states | ITALIAN SAUSAGE + PEPPERONI CHICAGO TAVERN-STYLE THIN CRUST PIZZA, ITALIAN SAUSAGE + PEPPERONI | Vegan | Not Vegan |
| vv_bulk_usda | 00665072006925 | en:united-states | CHICKEN TURNOVERS | Needs Verification | Not Vegan |
| vv_bulk_usda | 08410748501004 | en:united-states | 100% NATURAL BROTH, FISH | Vegan | Not Vegan |
| vv_bulk_off | 00000020215163 | en:germany | Hähnchenminutenschnitzel Lidl | Needs Verification | Not Vegan |
| vv_bulk_off | 00000024520737 | en:germany | Taste of Asia Frühlingsrollen | Needs Verification | Not Vegan |
| vv_bulk_off | 00000027952436 | en:germany | Löffelbiskuits | Needs Verification | Not Vegan |
| vv_bulk_off | 00000070110982 | en:norway | Nugatti Kuvert 23g | Needs Verification | Not Vegan |
| vv_bulk_off | 04100290058630 | en:norway | Protein Drink with Coffee | Needs Verification | Not Vegan |

## Verified exact-identity component reconciliations
| Source | Barcode | Product | Previous result | New result | Evidence |
|---|---|---|---|---|---|
| OFF | 00051933130258 | Kaskey's, chunky beef vegetable soup | Vegan | Not Vegan | https://fdc.nal.usda.gov/food-details/2008850/nutrients |
| OFF | 00085239030318 | Center Cut Chops Boneless Pork | Vegan | Not Vegan | https://fdc.nal.usda.gov/food-details/2072417/nutrients |
| OFF | 00085239030325 | Boneless pork center cut chops | Vegan | Not Vegan | https://fdc.nal.usda.gov/food-details/2072419/nutrients |
| OFF | 00085239030363 | Ground Pork | Vegan | Not Vegan | https://fdc.nal.usda.gov/food-details/2072426/nutrients |
| OFF | 00085239030387 | Center Cut Chops Boneless Thin Pork | Vegan | Not Vegan | https://fdc.nal.usda.gov/food-details/2075989/nutrients |
| OFF | 00085239030394 | Center cut chops, boneless thick pork | Vegan | Not Vegan | https://fdc.nal.usda.gov/food-details/2072421/nutrients |
| OFF | 00085239030417 | Chef's Prime Roast Boneless Pork | Vegan | Not Vegan | https://fdc.nal.usda.gov/food-details/2075976/nutrients |
| OFF | 00207906709567 | Jennie-o, hickory smoked sun dried tomato turkey breast | Vegan | Not Vegan | https://fdc.nal.usda.gov/food-details/484829/nutrients |
| OFF | 00207909709281 | Jennie-o, over roasted turkey breast | Vegan | Not Vegan | https://fdc.nal.usda.gov/food-details/484545/nutrients |
