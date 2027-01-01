# Audit 261 — 2027-01-01 — botanical label recovery and Nordic legacy dairy correction

- Main merge `10510110115680855ac2dbfbaf575d06424357da`, PR #10. Catalog `552aa7c22fcccea1-catalog-v23`; live hash `433d9c7118283e99`, Supabase edge vv-live-product-lookup-v1 active version 44, JWT unchanged, all three deployed files independently confirmed identical to merged commit. Integration CI 53175411054 success; post-merge read-only audit 53175498540 success. Local catalog/customer, generated parity, live mocked persistence/open evidence and nested advisory regression tests passed. No front-page/scanner control or visual layout changes. Physical-device live scanner test not performed in this pass.
- Verified starting holds: OFF 28,071 + USDA 3,496 + alternative 0 = 31,567. Recovered complete botanical/fruit labels, narrowly reviewed 231 exact name/label fallback pairs, reusable strict full-label-to-product identity grammar, explicit known rehydrated fruit preservative grammar. 26 formerly held actual Scandinavian dairy/honey labels now Not Vegan. Import/classifier logic also corrects old binary false Vegan Scandinavian dairy/whey/protein entries and single explicit partial botanical percentages; no unknowns silently Vegan. All 11 legacy v1 false Vegan rows identified by targeted Nordic query actually contained clearly declared milk/whey or milk protein; all corrected to Not Vegan. 7 cross-source candidate barcodes were excluded from the guarded batch rather than assuming identity; two E471 source-warning candidates not included pending separate named-warning review.
- Measured 366 exact source rows, 355 held resolved (329 Vegan, 26 Not Vegan), 11 old Vegan corrected to Not Vegan. Both transactions passed storage and no-competing-query guards, source/primary conflict checks, exact prior status/version/name/brand/ingredients/type/language and expected/recomputed evidence hash; skipped locked rows; all-or-none per batch. Independent readback verified 366/366 final status and original evidence hashes. No creation/deletion of rows. Remaining holds: OFF 27,716 + USDA 3,496 + alternatives 0 = **31,212**. Count is source records, not unique barcodes.
- Targeted v23 stale predicate validated against production PostgreSQL with read-only synthetic inputs: unrelated v21 hold=false, affected botanical hold=true, old false Vegan Nordic=true, current v23=false, v22 binary incomplete botanical=true, manual audit=false. No blind replay of unrelated v21/v22 holds. Existing hourly workflow remains scheduled; do not claim completed import or full database classification until measured evidence. Continue review of complete labels, particularly underrecognized explicit animal terms, multilingual complete recipe structures, and distinguish incomplete/advisory-only records. Preserve every prior import gate, locked front-page, and exact source consistency. No competing bulk writers.
- Independently verified rows below. Only status/classifier receipt was updated, not source evidence.

| Barcode | Country | Product | Previous | New |
|---|---|---|---|---|
| 00000000379946 | en:united-states | Organic Turkish Apricots Dried Fruit | Needs Verification | Vegan |
| 00000000433266 | en:united-states | THOMPSON SEEDLESS RAISINS | Needs Verification | Vegan |
| 00000000442220 | en:united-kingdom | Physalis | Needs Verification | Vegan |
| 00000000490542 | en:united-kingdom | Pistachio Kernels | Needs Verification | Vegan |
| 00000000904179 | en:united-states | organic creamy peanut butter | Needs Verification | Vegan |
| 00000010053447 | en:united-kingdom | British Curled leaf parsley | Needs Verification | Vegan |
| 00000022151094 | en:germany | Paprika Edelsüß gemahlen | Needs Verification | Vegan |
| 00000087337419 | en:netherlands | Oregano Kruidig & Aromatisch | Needs Verification | Vegan |
| 00000092287501 | en:japan | Relax Chamomile Blend | Needs Verification | Vegan |
| 00000105000356 | en:united-states | Lagg's, herbal tea, chamomile * mint | Needs Verification | Vegan |
| 00000651041001 | en:united-states | Romaine | Needs Verification | Vegan |
| 00010288000074 | en:united-states | Salted Roasted Peanuts In The Shell | Needs Verification | Vegan |
| 00011110024695 | en:united-states | WALNUTS HALVES & PIECES | Needs Verification | Vegan |
| 00011110117403 | en:united-states | Parsley Flakes | Needs Verification | Vegan |
| 00011110911278 | en:united-states | Baby Romaine | Needs Verification | Vegan |
| 00011110912220 | en:united-states | Unsalted Roasted Peanuts | Needs Verification | Vegan |
| 00011110916617 | en:united-states | Romaine Hearts | Needs Verification | Vegan |
| 00011110917003 | en:united-states | Hearts Of Romaine | Needs Verification | Vegan |
| 00011150980746 | en:united-states | Walnut Halves & Pieces | Needs Verification | Vegan |
| 00016418183228 | en:netherlands | Walnuts in Shell | Needs Verification | Vegan |
| 00027918205242 | en:united-states | Romaine Hearts | Needs Verification | Vegan |
| 00030034303495 | en:united-states | Organic Pecans | Needs Verification | Vegan |
| 00030223004646 | en:united-states | Hearts Of Romaine | Needs Verification | Vegan |
| 00030684700682 | en:united-states | Pecan Halves | Needs Verification | Vegan |
| 00032601003005 | en:united-states | Organic Baby Ramaine | Needs Verification | Vegan |
| 00032601900304 | en:united-states | Organic Baby Romaine | Needs Verification | Vegan |
| 00032601901608 | en:united-states | Organic Baby Romaine | Needs Verification | Vegan |
| 00032601951177 | en:united-states | Organic Red Romaine Leaves | Needs Verification | Vegan |
| 00032917007582 | en:canada | Peppermint Tea | Needs Verification | Vegan |
| 00036800014671 | en:germany | Dry roasted peanuts unsalted | Needs Verification | Vegan |
| 00036800388338 | en:united-states | All Natural, Italian Farro | Needs Verification | Vegan |
| 00039978002112 | en:canada | Organic Farro | Needs Verification | Vegan |
| 00039978128607 | en:united-states | Organic farro | Needs Verification | Vegan |
| 00041351914011 | en:united-states | Oregano leaves by tones | Needs Verification | Vegan |
| 00041497076581 | en:united-states | Roasted Virginia Jumbo Peanuts | Needs Verification | Vegan |
| 00041497132676 | en:united-states | Walnut Pieces | Needs Verification | Vegan |
| 00042563602215 | en:united-states | Peanut butter | Needs Verification | Vegan |
| 00052100071138 | en:united-states | Oregano leaves | Needs Verification | Vegan |
| 00057174201245 | en:france | Peppermint herbal tea | Needs Verification | Vegan |
| 00060383057824 | en:canada | Dried Apricots | Needs Verification | Vegan |
| 00060383708825 | en:canada | Peanut butter | Needs Verification | Vegan |
| 00068100084665 | en:canada | PEANUT BUTTER | Needs Verification | Vegan |
| 00068100084665 | en:france | PEANUT BUTTER | Needs Verification | Vegan |
| 00070533000082 | en:united-states | Sunripe, Large Pecans | Needs Verification | Vegan |
| 00070577000062 | en:united-states | Wolff's, Cream Of Buckwheat, 100% All Natural Cereal | Needs Verification | Vegan |
| 00070577000420 | en:united-states | Wolff's, whole buckwheat groats | Needs Verification | Vegan |
| 00070784503141 | en:united-states | Tops, deluxe hazelnuts | Needs Verification | Vegan |
| 00071072001301 | en:united-states | Organic Farro | Needs Verification | Vegan |
| 00072668601004 | en:united-states | Romaine Hearts | Needs Verification | Vegan |
| 00074333476214 | en:united-states | Organic buckwheat groats | Needs Verification | Vegan |
| 00076811042607 | en:united-states | Chopped pecans | Needs Verification | Vegan |
| 00076950450479 | en:united-arab-emirates | Purely Peppermint | Needs Verification | Vegan |
| 00077890305461 | en:united-states | Whole Pistachios | Needs Verification | Vegan |
| 00077890305485 | en:united-states | Organic raw, halves & pieces walnuts | Needs Verification | Vegan |
| 00077890305546 | en:united-states | Raw halves pecans | Needs Verification | Vegan |
| 00077890392867 | en:united-states | Wegmans, organic sprouted walnuts | Needs Verification | Vegan |
| 00077890905876 | en:united-states | Organic Romaine Heart Leaves | Needs Verification | Vegan |
| 00078264207046 | en:united-states | Peanuts, Roasted Salted In Shell | Needs Verification | Vegan |
| 00080133890259 | en:united-states | Manasul international, chamomile-anise tea | Needs Verification | Vegan |
| 00081864237160 | en:united-states | Raw peanuts blanched | Needs Verification | Vegan |
| 00083703300677 | en:united-states | Tadin, Chamomile Tea | Needs Verification | Vegan |
| 00083703501005 | en:united-states | Manzanilla chamomile | Needs Verification | Vegan |
| 00085644003181 | en:france | Organic California Raisins | Needs Verification | Vegan |
| 00087076211103 | en:united-states | Roasted Salted Pistachios | Needs Verification | Vegan |
| 00087076212384 | en:united-states | raw almonds | Needs Verification | Vegan |
| 00087076311100 | en:united-states | Snak club, salted pistachios | Needs Verification | Vegan |
| 00087076311117 | en:united-states | Salted Pistachios | Needs Verification | Vegan |
| 00087076312381 | en:united-states | Snak club, raw almonds | Needs Verification | Vegan |
| 00087076411107 | en:united-states | Roasted Salted Pistachios | Needs Verification | Vegan |
| 00087076412388 | en:united-states | raw almonds | Needs Verification | Vegan |
| 00087076802387 | en:united-states | Raw Almonds | Needs Verification | Vegan |
| 00098444066980 | en:australia | Sweet Vine Pitted Prunes | Needs Verification | Vegan |
| 00194346252671 | en:ireland | Raw Walnut Halves and Pieces | Needs Verification | Vegan |
| 00260233908997 | en:united-states | Org Dry Roasted Peanuts | Needs Verification | Vegan |
| 00444100026742 | en:united-states | Flave!, Unsalted Pistachios | Needs Verification | Vegan |
| 00627022734067 | en:canada | Dry Roasted Pecans Unsalted | Needs Verification | Vegan |
| 00628915669527 | en:canada | Tisane mélange de  menthe | Needs Verification | Vegan |
| 00632432963037 | en:united-states | Organic Traditional Yerba Mate Loose Leaf | Needs Verification | Vegan |
| 00632432963044 | en:united-states | Organic San Mateo Yerba Mate | Needs Verification | Vegan |
| 00632432964027 | en:united-states | Organic Traditional Yerba Mate Bags | Needs Verification | Vegan |
| 00655852001332 | en:united-states | shelled pistachios | Needs Verification | Vegan |
| 00655852005040 | en:united-states | Products organic hazelnuts | Needs Verification | Vegan |
| 00667888139200 | en:canada | Roasted Peanuts in Shell | Needs Verification | Vegan |
| 00688267147319 | en:united-states | Natural Hazelnuts | Needs Verification | Vegan |
| 00688267147388 | en:united-states | Roasted Unsalted Pistachios | Needs Verification | Vegan |
| 00688267152023 | en:united-states | Ahold, roasted unsalted pistachios | Needs Verification | Vegan |
| 00692752000102 | en:united-states | Organic Shelled Hemp Seeds | Needs Verification | Vegan |
| 00692752000317 | en:united-states | Organic Shelled Hemp Seeds | Needs Verification | Vegan |
| 00692752100024 | en:united-states | Organic Shelled Hemp Seeds | Needs Verification | Vegan |
| 00695185126982 | en:united-states | Red Barn, Chandler Walnuts | Needs Verification | Vegan |
| 00708820953192 | en:united-states | Meijer, raw pumpkin seeds | Needs Verification | Vegan |
| 00711535502012 | en:united-states | Organic Romaine Hearts | Needs Verification | Vegan |
| 00711535502036 | en:united-states | Organic Baby Romaine | Needs Verification | Vegan |
| 00718122708956 | en:ireland | Saffron Tea Saffron Fusion Chamomile | Needs Verification | Vegan |
| 00720118180493 | en:united-states | Prunes Pitted | Needs Verification | Vegan |
| 00720118180592 | en:united-states | Prunes Pitted | Needs Verification | Vegan |
| 00720379506636 | en:united-states | Organic Dried Apricots | Needs Verification | Vegan |
| 00722648543267 | en:united-states | Jewel osco, raw pumpkin kernels | Needs Verification | Vegan |
| 00722648546466 | en:united-states | Jewel osco, raw pumpkin kernels | Needs Verification | Vegan |
| 00723055204826 | en:united-states | Whole foods market, dry roasted unsalted in-shell pistachios | Needs Verification | Vegan |
| 00723055204833 | en:united-states | Whole foods market, dry roasted unsalted pistachio kernels | Needs Verification | Vegan |
| 00723055220079 | en:united-states | Whole foods market, organic raw pecan halves | Needs Verification | Vegan |
| 00725439952415 | en:united-states | Nature's place, organic walnuts | Needs Verification | Vegan |
| 00728119430036 | en:united-states | Farro Pearled Emmer & Spelt | Needs Verification | Vegan |
| 00742392100257 | en:united-states | Carrington Tea, Caffeine Free Tea, Peppermint | Needs Verification | Vegan |
| 00753421712105 | en:united-states | Pitted Prunes | Needs Verification | Vegan |
| 00754568921009 | en:united-kingdom | Salted and baked Peanuts | Needs Verification | Vegan |
| 00760995000262 | en:united-states | Tuchten, Shelled Walnuts | Needs Verification | Vegan |
| 00788709619258 | en:united-states | Raw, Fancy Pecans | Needs Verification | Vegan |
| 00789654168211 | en:france | Sesame Seed Oil | Needs Verification | Vegan |
| 00790429241428 | en:united-states | Valued naturals, raw pistachio kernels | Needs Verification | Vegan |
| 00790429244849 | en:united-states | Walnut Light Halves | Needs Verification | Vegan |
| 00802763021960 | en:new-zealand | Amaz!n Prunes | Needs Verification | Vegan |
| 00805509001257 | en:united-states | Blanched Hazelnuts | Needs Verification | Vegan |
| 00814719018061 | en:united-states | Turkish apricots | Needs Verification | Vegan |
| 00819005010149 | en:united-states | Chamomile Flower Tea | Needs Verification | Vegan |
| 00835144005976 | en:united-states | World food products, hazelnuts in shell | Needs Verification | Vegan |
| 00838206000162 | en:canada | 100% Cacao Mint Dark Chocolate | Needs Verification | Vegan |
| 00846548041316 | en:united-states | Walnuts | Needs Verification | Vegan |
| 00846548051216 | en:united-states | Fairway, unsalted pistachios | Needs Verification | Vegan |
| 00846548061192 | en:united-states | Pecan Halves | Needs Verification | Vegan |
| 00846548061314 | en:united-states | Nature's garden, chopped walnuts | Needs Verification | Vegan |
| 00846548061352 | en:united-states | Nature's garden, chopped pecans | Needs Verification | Vegan |
| 00846548063790 | en:united-states | Pecan Halves | Needs Verification | Vegan |
| 00846548063837 | en:united-states | Walnuts | Needs Verification | Vegan |
| 00846548080179 | en:united-states | Pecan Halves | Needs Verification | Vegan |
| 00847833344860 | en:united-states | The Original Coconut Peanut Butter | Needs Verification | Vegan |
| 00850049653213 | en:united-states | Organic Peppermint LeF | Needs Verification | Vegan |
| 00857732002266 | en:united-states | Runa, guayusa tea, mint | Needs Verification | Vegan |
| 00860045000805 | en:puerto-rico | Raw natural hazelnuts | Needs Verification | Vegan |
| 00866411000028 | en:united-states | Farro Piccolo | Needs Verification | Vegan |
| 00868972000240 | en:canada | Deglet noor organic pitted dates | Needs Verification | Vegan |
| 00877693008008 | en:united-states | Organic Ground White Chia Seeds | Needs Verification | Vegan |
| 00877693008015 | en:united-states | Organic White Chia Seeds | Needs Verification | Vegan |
| 00877693008022 | en:united-states | Organic Black Chia Seeds - Ground | Needs Verification | Vegan |
| 00891617002743 | en:united-states | Oregon hazelnut | Needs Verification | Vegan |
| 00896899000692 | en:canada | Buckwheat Flakes | Needs Verification | Vegan |
| 00966192692808 | en:united-states | Organic Pecans | Needs Verification | Vegan |
| 03162050130148 | en:france | Paprika moulu BIO | Needs Verification | Vegan |
| 03166291744669 | en:france | Paprika de hongrie | Needs Verification | Vegan |
| 03222476153067 | en:france | Jus de raisin bio | Needs Verification | Vegan |
| 03266191107844 | en:france | Farine de quinoa | Needs Verification | Vegan |
| 03273120013800 | en:france | Umébosis | Needs Verification | Vegan |
| 03273120019987 | en:france | Buckwheat flakes | Needs Verification | Vegan |
| 03273120022598 | en:france | FARINE DE QUINOA EQUITABLE | Needs Verification | Vegan |
| 03289196400185 | en:france | 100% pur jus raisin biologique | Needs Verification | Vegan |
| 03301591000392 | en:france | Jus de Raisins blancs | Needs Verification | Vegan |
| 03347431500356 | en:france | Farine de Sarrasin complète bio | Needs Verification | Vegan |
| 03352390002100 | en:france | Raisins de Corinthe | Needs Verification | Vegan |
| 03375190060132 | en:france | Huile de pépins de raisin 1l | Needs Verification | Vegan |
| 03380380077548 | en:france | Mini organic buckwheat cakes nature | Needs Verification | Vegan |
| 03417960043300 | en:france | PAPRIKA DOUX de Hongrie "éco recharge COOK" 40g* | Needs Verification | Vegan |
| 03450970066747 | en:france | Pruneaux | Needs Verification | Vegan |
| 03502490013890 | en:france | Pruneaux d'Agen très gros | Needs Verification | Vegan |
| 03595120007536 | en:france | Pruneaux D’Agen entiers | Needs Verification | Vegan |
| 03608580711032 | en:france | 100 % Pur Jus Pasteurisé de Raisin Rouges | Needs Verification | Vegan |
| 03700198620154 | en:france | Raisin sec sultanine | Needs Verification | Vegan |
| 03700617230032 | en:france | Pur jus de raisin | Needs Verification | Vegan |
| 03760091727213 | en:france | Farine de quinoa | Needs Verification | Vegan |
| 03760109431125 | en:france | Huile de pépins de raisins | Needs Verification | Vegan |
| 03760215380300 | en:france | Farine de quinoa | Needs Verification | Vegan |
| 03760377561074 | en:france | Graine de chia | Needs Verification | Vegan |
| 03760377561128 | en:france | Noix de pécan | Needs Verification | Vegan |
| 03856027800201 | en:serbia | Bio Zobene / Ovsene Pahuljice Sitne | Needs Verification | Vegan |
| 04006040412113 | en:france | Raisins de Corinthe | Needs Verification | Vegan |
| 04008258100011 | en:france | Hazelnuts shelled | Needs Verification | Vegan |
| 04008258359013 | en:france | Getrocknete Aprikosen | Needs Verification | Vegan |
| 04009300007401 | en:austria | Marokkanische Minze | Needs Verification | Vegan |
| 04014071687165 | en:france | Raisins blancs sans pépins | Needs Verification | Vegan |
| 04014071687165 | en:germany | Raisins blancs sans pépins | Needs Verification | Vegan |
| 04019041001057 | en:india | Roasted Chana with skin | Needs Verification | Vegan |
| 04027900244118 | en:france | Paprika Rosenscharf | Needs Verification | Vegan |
| 04027900244118 | en:germany | Paprika Rosenscharf | Needs Verification | Vegan |
| 04039057411909 | en:germany | Kichererbsen | Needs Verification | Vegan |
| 04052600001006 | en:germany | Paprika geräuchert gemahlen | Needs Verification | Vegan |
| 04056489347873 | en:italy | Arachidi in guscio tostate | Needs Verification | Vegan |
| 04056489954729 | en:germany | Paprika Rosenscharf | Needs Verification | Vegan |
| 04056489954729 | en:greece | Paprika Rosenscharf | Needs Verification | Vegan |
| 04058172632068 | en:germany | Paprika Edelsüß | Needs Verification | Vegan |
| 04058172904400 | en:germany | Erdnussmehl | Needs Verification | Vegan |
| 04061458018982 | en:germany | Paprika edelsüß, gemahlen | Needs Verification | Vegan |
| 04061458018982 | en:switzerland | Paprika edelsüß, gemahlen | Needs Verification | Vegan |
| 04061459718355 | en:australia | Peppermint Leaves Pyramid Infusion Bags | Needs Verification | Vegan |
| 04061464020771 | en:italy | Farro perlato | Needs Verification | Vegan |
| 04061464216877 | en:germany | Cashew & Date Natural Bar | Needs Verification | Vegan |
| 04260000931162 | en:germany | Paprika, gemahlen scharf | Needs Verification | Vegan |
| 04311501358719 | en:germany | Rum raisins | Needs Verification | Vegan |
| 04311532234587 | en:germany | Erdnüsse in der Schale geröstet | Needs Verification | Vegan |
| 04316268501149 | en:germany | Paprika edelsüß gemelen | Needs Verification | Vegan |
| 04337256450317 | en:germany | Oregano gerebelt | Needs Verification | Vegan |
| 04740493003053 | en:estonia | Whole-grain buckwheat flakes | Needs Verification | Vegan |
| 04745010436024 | en:estonia | Crunchy Organic Peanut Butter with Seasalt | Needs Verification | Vegan |
| 04800218011562 | en:philippines | Katas Kaledad Seedless Raisins | Needs Verification | Vegan |
| 04894514067651 | en:cambodia | Sweet Paprika | Needs Verification | Vegan |
| 04894514077513 | en:hong-kong | Shelled Pistachios | Needs Verification | Vegan |
| 05000169049112 | en:finland | Porridge Oats | Needs Verification | Vegan |
| 05000169672358 | en:united-kingdom | Perfectly soft figs | Needs Verification | Vegan |
| 05010026505019 | en:france | Creamy Superfast Oats | Needs Verification | Vegan |
| 05010026514424 | en:united-kingdom | Porridge Oats | Needs Verification | Vegan |
| 05010026517654 | en:france | Wholegrain Traditional Oats | Needs Verification | Vegan |
| 05010026517661 | en:united-kingdom | Mighty Oats Wholegrain Traditional Oats | Needs Verification | Vegan |
| 05010026518163 | en:united-kingdom | Mighty Oats | Needs Verification | Vegan |
| 05010525202174 | en:united-kingdom | Pistachios | Needs Verification | Vegan |
| 05012836104413 | en:portugal | Hot Smoked Paprika | Needs Verification | Vegan |
| 05014213001049 | en:ireland | Crunchy Peanut Butter | Needs Verification | Vegan |
| 05014213001049 | en:united-kingdom | Crunchy Peanut Butter | Needs Verification | Vegan |
| 05029220209135 | en:united-kingdom | Roasted Buckwheat | Needs Verification | Vegan |
| 05051007154079 | en:hungary | Physalis | Needs Verification | Vegan |
| 05051413764336 | en:united-kingdom | Sweet&Tart physalis | Needs Verification | Vegan |
| 05054268891745 | en:united-kingdom | Red Skin Peanuts. | Needs Verification | Vegan |
| 05055052619774 | en:united-kingdom | Organic Raw Hemp Seed Butter | Needs Verification | Vegan |
| 05055534301180 | en:france | Peanut butter | Needs Verification | Vegan |
| 05056660532974 | en:united-kingdom | Organic Puffed Buckwheat (Gluten Free) | Needs Verification | Vegan |
| 05060132284322 | en:united-kingdom | Peanut butter Crunchy | Needs Verification | Vegan |
| 05060229011107 | en:france | peppermint & licorice herbal tea | Needs Verification | Vegan |
| 05060319129439 | en:australia | peppermint & licorice | Needs Verification | Vegan |
| 05060543810257 | en:united-kingdom | Organic Pepermint Tea | Needs Verification | Vegan |
| 05290574004961 | en:cyprus | Chamomile | Needs Verification | Vegan |
| 05310001249359 | en:united-states | Peppermint tea | Needs Verification | Vegan |
| 05397136003513 | en:france | Smooth Peanut Butter | Needs Verification | Vegan |
| 05400101246331 | en:belgium | Raisin | Needs Verification | Vegan |
| 05400113706359 | en:belgium | Noix de cajou à tartiner | Needs Verification | Vegan |
| 05400119579575 | en:belgium | WITTE DRUIVEN RAISINS BLANCS | Needs Verification | Vegan |
| 05400119579575 | en:france | WITTE DRUIVEN RAISINS BLANCS | Needs Verification | Vegan |
| 05400141098969 | en:belgium | Paprika | Needs Verification | Vegan |
| 05400141098969 | en:united-states | Paprika | Needs Verification | Vegan |
| 05411251106895 | en:belgium | Raisins secs | Needs Verification | Vegan |
| 05411251106895 | en:germany | Raisins secs | Needs Verification | Vegan |
| 05600449996572 | en:portugal | Chunky 100% Peanut Butter | Needs Verification | Vegan |
| 05600826203064 | en:france | Peanut butter | Needs Verification | Vegan |
| 05600826203606 | en:france | Peanut butter | Needs Verification | Vegan |
| 05600826203613 | en:france | Peanut butter | Needs Verification | Vegan |
| 05601312876533 | en:portugal | Sementes de Chia | Needs Verification | Vegan |
| 05902052816361 | en:united-states | So Good Peanut Butter Crunchy | Needs Verification | Vegan |
| 05904215144861 | en:poland | Oregano suszone | Needs Verification | Vegan |
| 05941390048126 | en:italy | Paprika affumicata | Needs Verification | Vegan |
| 05941872015899 | en:romania | Arahide în coajă, coapte | Needs Verification | Vegan |
| 06009900528601 | en:chile | Peanut Butter | Needs Verification | Vegan |
| 06281063453086 | en:saudi-arabia | Freshly's organic oregano jar - 17 grammes | Needs Verification | Vegan |
| 06287018650746 | en:saudi-arabia | peanut butter | Needs Verification | Vegan |
| 06410405051844 | en:finland | Makea suippopaprika | Needs Verification | Vegan |
| 06410405327888 | en:finland | Crunchy Peanut Butter | Needs Verification | Vegan |
| 06430063141084 | en:finland | Smoked paprika powder | Needs Verification | Vegan |
| 07035620028564 | en:norway | Cashew nuts | Needs Verification | Vegan |
| 07041112139908 | en:norway | Cashewnøtter Ferdig Kutta u/Salt 180g Dln | Needs Verification | Vegan |
| 07070848071114 | en:norway | Det Glutenfrie Verksted Quinoamel 350g | Needs Verification | Vegan |
| 07311043010752 | en:sweden | Cashewnötter | Needs Verification | Vegan |
| 07311311016349 | en:germany | Santa Maria Pizzakrydder 16g | Needs Verification | Vegan |
| 07311311016493 | en:denmark | Pizzakräuter 57g | Needs Verification | Vegan |
| 07502219560304 | en:spain | Paprika | Needs Verification | Vegan |
| 07610029172638 | en:switzerland | Paprika doux | Needs Verification | Vegan |
| 07610071234292 | en:germany | Oregano | Needs Verification | Vegan |
| 07610071234292 | en:switzerland | Oregano | Needs Verification | Vegan |
| 07610807051476 | en:switzerland | Organic chamomile tea | Needs Verification | Vegan |
| 07610849710713 | en:switzerland | Mint Infusion | Needs Verification | Vegan |
| 07611654199564 | en:switzerland | Raisins sultanines | Needs Verification | Vegan |
| 07613413417537 | en:switzerland | Farine de sarrasin | Needs Verification | Vegan |
| 07617027953207 | en:switzerland | Red plums | Needs Verification | Vegan |
| 07627536447326 | en:germany | Bio Physalis | Needs Verification | Vegan |
| 07640155784733 | en:switzerland | Buckwheat | Needs Verification | Vegan |
| 07730241010294 | en:united-states | Yerba mate Serena | Needs Verification | Vegan |
| 07790387015324 | en:argentina | Yerba Mate | Needs Verification | Vegan |
| 07790387120356 | en:united-states | La merced, yerba mate con palo tea | Needs Verification | Vegan |
| 08004708012251 | en:italy | Paprika Dolce | Needs Verification | Vegan |
| 08005120227247 | en:france | Peanut butter | Needs Verification | Vegan |
| 08005120227247 | en:italy | Peanut butter | Needs Verification | Vegan |
| 08009361004032 | en:italy | Fiocchi di avena | Needs Verification | Vegan |
| 08018440046290 | en:france | Huile de pepins de raisins | Needs Verification | Vegan |
| 08416200104462 | en:france | El avion, smoked hot peppika | Needs Verification | Vegan |
| 08416200104462 | en:germany | El avion, smoked hot peppika | Needs Verification | Vegan |
| 08416200104462 | en:united-states | El avion, smoked hot peppika | Needs Verification | Vegan |
| 08420933002162 | en:spain | Harina de quinoa | Needs Verification | Vegan |
| 08421401201209 | en:netherlands | La Chinata Smoked Paprika Sweet Powder | Needs Verification | Vegan |
| 08504730040944 | en:united-states | Dried Apricots | Needs Verification | Vegan |
| 08593837255825 | en:czech-republic | Paprika uzená | Needs Verification | Vegan |
| 08606109176138 | en:serbia | Roasted buckwheat flakes | Needs Verification | Vegan |
| 08690787301050 | en:turkey | Tadım Double-Roasted Yellow Chickpeas 180 g | Needs Verification | Vegan |
| 08711521916726 | en:netherlands | Kasha, roasted buckwheat | Needs Verification | Vegan |
| 08711521923144 | en:netherlands | Pecannoten | Needs Verification | Vegan |
| 08712200856104 | en:netherlands | Paprikapoeder gerookt | Needs Verification | Vegan |
| 08714073145149 | en:netherlands | Ongezouten cashewnoten | Needs Verification | Vegan |
| 08714258000065 | en:germany | Spitzpaprika Mix | Needs Verification | Vegan |
| 08718215063377 | en:netherlands | Cashewnoten | Needs Verification | Vegan |
| 08718452723782 | en:netherlands | Pecans | Needs Verification | Vegan |
| 08718868442437 | en:france | Pasta with quinoa | Needs Verification | Vegan |
| 08718885740349 | en:france | Quinoa Farine | Needs Verification | Vegan |
| 08718906502222 | en:belgium | Ongebrande walnoten | Needs Verification | Vegan |
| 08720326104146 | en:netherlands | Wok Cambodjaans | Needs Verification | Vegan |
| 08721082758604 | en:netherlands | Bio Paprika Rood | Needs Verification | Vegan |
| 08809071542578 | en:united-states | Creative tea comapany, roast yerba mate tea | Needs Verification | Vegan |
| 08809071542677 | en:united-states | Creative Tea Company, Green Yerba Mate Tea, Green | Needs Verification | Vegan |
| 08904083505396 | en:india | Kabuli Chana | Needs Verification | Vegan |
| 08904542700454 | en:india | Nutty Dates with Pistachios -13g | Needs Verification | Vegan |
| 08906019770236 | en:india | Nutraj Round Raisins 500g | Needs Verification | Vegan |
| 08906019772728 | en:india | Nutraj California Walnut Inshell 1kg | Needs Verification | Vegan |
| 08906081120434 | en:india | Premium Afghani Seedless Black Raisins | Needs Verification | Vegan |
| 08906095120079 | en:india | Wonderland California In-Shell Walnuts 1kg | Needs Verification | Vegan |
| 08906108304021 | en:india | Black Raisins [Seedless] | Needs Verification | Vegan |
| 08906120100373 | en:india | Farmley Broken Walnuts | Needs Verification | Vegan |
| 08906120101721 | en:india | Farmley Premium Raisins | Needs Verification | Vegan |
| 08906124460787 | en:india | Black Raisins | Needs Verification | Vegan |
| 08906167241398 | en:india | Black Raisins | Needs Verification | Vegan |
| 08908011491690 | en:india | Walnut | Needs Verification | Vegan |
| 08908018177115 | en:india | Roasted Pistachio | Needs Verification | Vegan |
| 09001414040355 | en:austria | Kotanyi Paprika | Needs Verification | Vegan |
| 09010437019163 | en:germany | Cashew Kerne | Needs Verification | Vegan |
| 09100000747866 | en:austria | Paprikapulver Edelsüß | Needs Verification | Vegan |
| 09100000747866 | en:germany | Paprikapulver Edelsüß | Needs Verification | Vegan |
| 09100000747866 | en:ireland | Paprikapulver Edelsüß | Needs Verification | Vegan |
| 09300601326815 | en:australia | Dried Prunes Pitted | Needs Verification | Vegan |
| 09300633203061 | en:australia | Raw Buckwheat | Needs Verification | Vegan |
| 09300633914127 | en:australia | Natural pumpkin kernels | Needs Verification | Vegan |
| 09300652122671 | en:australia | Natural Crunchy Peanut Butter | Needs Verification | Vegan |
| 09300725002374 | en:australia | Hungarian Style Sweet Paprika | Needs Verification | Vegan |
| 09310012049234 | en:australia | Paprika Smoked | Needs Verification | Vegan |
| 09310012049234 | en:united-states | Paprika Smoked | Needs Verification | Vegan |
| 09310121002137 | en:australia | Australian pitted prunes | Needs Verification | Vegan |
| 09310645221298 | en:australia | pumpkin seeds | Needs Verification | Vegan |
| 09339687221783 | en:australia | Natural Pumpkin Kernels | Needs Verification | Vegan |
| 09339966004755 | en:australia | Turkish Apricots | Needs Verification | Vegan |
| 09342221009730 | en:australia | Organic Peppermint | Needs Verification | Vegan |
| 09342221009747 | en:australia | Organic Chamomile | Needs Verification | Vegan |
| 09415077044467 | en:new-zealand | Pitted Prunes | Needs Verification | Vegan |
| 09416050526017 | en:new-zealand | Crunchy Peanut Butter | Needs Verification | Vegan |
| 00000029460175 | en:united-kingdom | Succulently Soft Apricots | Needs Verification | Vegan |
| 00000029460755 | en:united-kingdom | Succulents Soft Apricots | Needs Verification | Vegan |
| 05010251614739 | en:united-kingdom | Dried soft apricots | Needs Verification | Vegan |
| 05012246006444 | en:saudi-arabia | Crazy Jack Organic Soft Dried Apricots 200g | Needs Verification | Vegan |
| 05012246006475 | en:saudi-arabia | Organic Soft Prunes | Needs Verification | Vegan |
| 05701975306177 | en:denmark | Protein-iskaffe | Needs Verification | Not Vegan |
| 05709289004505 | en:denmark | Greek yogurt 10% fat | Needs Verification | Not Vegan |
| 07033330037142 | en:norway | Fjordland Kos Creme Brulée 266g | Needs Verification | Not Vegan |
| 07034280001870 | en:norway | Fløtemysost skivet 150g Synnøve | Needs Verification | Not Vegan |
| 07034280002853 | en:france | Synnøve Gudbrand 780g | Needs Verification | Not Vegan |
| 07034280003034 | en:norway | Synnøve Fløtemys 480g | Needs Verification | Not Vegan |
| 07038010004858 | en:norway | Seterrømme 35 % FETT | Needs Verification | Not Vegan |
| 07038010006609 | en:norway | Kesam Original 7,1% 300g Tine | Needs Verification | Not Vegan |
| 07038010028083 | en:united-states | Tine Ekte Geitost 500g | Needs Verification | Not Vegan |
| 07038010028380 | en:norway | Tine Stølstype Ekte Geitost 500g | Needs Verification | Not Vegan |
| 07038010028397 | en:france | Tine Gudbrandalsost 500g | Needs Verification | Not Vegan |
| 07038010028441 | en:norway | Gudbrandsdalsost | Needs Verification | Not Vegan |
| 07038010029288 | en:norway | Fløtemysost Lett | Needs Verification | Not Vegan |
| 07038010029530 | en:norway | Gudbrandsdalsost - skivet | Needs Verification | Not Vegan |
| 07038010029721 | en:norway | Tine Skivet Gudbrandsdalsost 250g | Needs Verification | Not Vegan |
| 07038010036088 | en:norway | VANILJESAUS | Needs Verification | Not Vegan |
| 07038010037542 | en:norway | Piano Vaniljesaus 0,5l | Needs Verification | Not Vegan |
| 07038010041914 | en:norway | Kremfløte 37% 3dl Tine | Needs Verification | Not Vegan |
| 07038010043314 | en:france | Tine Laktosefri Kremfløte 3dl | Needs Verification | Not Vegan |
| 07038010054570 | en:norway | Geitmelk 0,3l Tine | Needs Verification | Not Vegan |
| 07038350010137 | en:norway | Akasie Honning | Needs Verification | Not Vegan |
| 07038351023457 | en:norway | Honning No.4 Kremet Økol 350g Petters | Needs Verification | Not Vegan |
| 07038351023532 | en:norway | Honning Ekte Smørmyk 400g | Needs Verification | Not Vegan |
| 07048840000012 | en:norway | Helmelk 1l Q | Needs Verification | Not Vegan |
| 07048840200979 | en:norway | Q whole milk, 3,7% fat | Needs Verification | Not Vegan |
| 08002612000074 | en:france | Mascarpone 250g Latbri | Needs Verification | Not Vegan |
| 05709364660329 | en:denmark | Karen Volf Muslibars Dark Chocolate 100g | Vegan | Not Vegan |
| 07037421052564 | en:norway | Toffee Kjeks 133g Berthas | Vegan | Not Vegan |
| 07070866028541 | en:spain | Maxim Freaky Caramel 55g | Vegan | Not Vegan |
| 07070866028572 | en:norway | Maxim Proteinbar Hunky Peanut 55g | Vegan | Not Vegan |
| 07070866028602 | en:finland | Maxim Proteinbar Hero Chocolate 57g | Vegan | Not Vegan |
| 07340001800883 | en:france | SALTY PEANUT PROTEIN BAR | Vegan | Not Vegan |
| 07340001801088 | en:france | Proteinbar White Choco Almond 55g Barebells | Vegan | Not Vegan |
| 07340001804126 | en:sweden | White Salty Peanut Protein Bar | Vegan | Not Vegan |
| 07340001805208 | en:denmark | SOFT PROTEIN BAR salty chocolate | Vegan | Not Vegan |
| 07622210803320 | en:norway | Japp Smakfull Peanøtt og Karamell 276 g | Vegan | Not Vegan |
| 08007640828447 | en:denmark | Crunchy dark Coating Bar | Vegan | Not Vegan |
