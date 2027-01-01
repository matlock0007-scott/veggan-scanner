import {spawnSync} from 'node:child_process';
import {screen,VERSION} from './vv-catalog-screen.mjs';
import assert from 'node:assert/strict';
import {classify,vvNonFoodResult,vvUntrustedFoodIssue,vvLabelScreen} from '../supabase/functions/vv-live-product-lookup-v1/screen-core.mjs';
import {readFileSync} from 'node:fs';

const TESTS=[
["UNSALTED WHOLE CASHEWS, UNSALTED","CASHEWS, VEGETABLE OIL (PEANUT AND/OR SOY.","Vegan"],
["Red Gold Tomato Puree 1.045 15oz","Tomato Puree, Water, Tomato Paste), Citric Acid","Vegan"],
["Red Gold Tomato Puree 1.045 29oz","Tomato Puree, Water, Tomato Paste), Citric Acid","Vegan"],
["NATURE'S KITCHEN, DRIED CRANBERRIES","CRANBERRIES (CRANBERRIES, SUGAR, SUNFLOWER OIL.","Vegan"],
["COCONUT ORGANIC MILK, COCONUT","ORGANIC COCONUT, WATER, ORGANIC GUAR GUM HICKENER).","Vegan"],
["ALL PURPOSE WHITE FLOUR","100% ORGANIC WHEAT FLOUR (UNBLEACHED AND UNENRICHED.","Vegan"],
["PINEAPPLE CHUNKS","PINEAPPLES (CANE SUGAR, SULPHUR DIOXIDE, CITRIC ACID.","Vegan"],
["SLICED CARROTS","CARROTS, WATER, SALT, CALCIUM CHLORIDE (FIRMING AGENT.","Vegan"],
["GOLDEN RAISINS, GOLDEN","RAISINS SUNFLOWER OIL TO PREVENT CLUMPING), SULFUR DIOXIDE.","Vegan"],
["COOKED PEELED & DEVEINED TAIL-OFF SHRIMP","SHIRMP, SODIUM TRIPOLYPHOSPHATE (TO RETAIN MOISTURE), SALT )","Not Vegan"],
["ORGANIC SECOND CHANCE BANANAS","ORGANIC BANANA (ORGANIC BANANA, ORGANIC MANDARIN LEMON JUICE.","Vegan"],
["WHITE TRUFFLE FLAVORED OLIVE OIL, WHITE TRUFFLE","OLIVE OIL, WHITE TRUFFLE TUBER MAGNATUM PICO), TRUFFLE FLAVOR.","Vegan"],
["CASHEWS, ROASTED, SALTED","CASHEWS (VIETNAM, BRAZIL), HIGH OLEIC SUNFLOWER OIL, SEA SALT).","Vegan"],
["SMALL PITTED CALIFORNIA RIPE OLIVES","RIPE OLIVES, WATER, SALT, FERROUS GLUCONATE TO STABILIZE COLOR).","Vegan"],
["APPLESAUCE, APPLE","APPLES, HIGH FRUCTOSE CORN SYRUP, WATER) ASCORBIC ACID (VITAMIN C).","Vegan"],
["CULINARY CIRCLE, PRESERVES, APRICOT PEACH","FRUIT BLEND (APRICOTS PEACHES, CANE SUGAR, FRUIT PECTIN, CITRIC ACID.","Vegan"],
["LIGHTLY SEASONED WITH SEA SALT CUT GREEN BEANS, LIGHTLY SEASONED WITH SEA SALT","WATER, GREEN BEANS, SEA SALT, ASCORBIC ACID (TO PROMOTE COLOR RETENTION.","Vegan"],
["UNSWEETENED APPLE SAUCE SQUEEZABLES, UNSWEETENED","INGREDIENTS: APPLES AND ASCORBIC ACID (VITAMIN C ADDED TO MAINTAIN COLOR.","Vegan"],
["BLACK LARGE PITTED OLIVES, BLACK","RIPE OLIVES, WATER, SEA SALT, FERROUS GLUCONATE ADDED TO STABILIZE COLOR).","Vegan"],
["LAY'S REGULAR 1.875Z","Potatoes, Vegetable Oil (Sunflower, Corn and/or Canola Oil), and Sea Salt).","Vegan"],
["MATT'S MUNCHIES, BANANA FRUIT SNACK","ORGANIC BANANA PUREE (ORGANIC BANANAS, ASCORBIC ACID [VITAMIN C] THAT'S ALL!","Vegan"],
["ROASTED & SALTED PEPITAS, ROASTED & SALTED","PEPITAS, VEGETABLE OIL (CANOLA, COTTONSEED, PEANUT AND/OR SOYBEAN OIL, SALT.","Vegan"],
["CRUMBLED BREAD COATING","WHEAT FLOUR, GLUCOSE, SALT, NUTRIENTS:(IRON, NIACIN, VIT B1, FOLIC ACID, VIT B2.","Vegan"],
["KROGER, FRESH SELECTIONS, FRUIT TRAY WITH CARROTS, GRAPES, APPLES","CARROTS, GRAPES, APPLES (APPLES AND CALCIUM ASCORBATE [VITAMIN C, CALCIUM, SALT].","Vegan"],
["PINEAPPLE JUICE, PINEAPPLE","INGREDIENTS: PINEAPPLE JUICE, ASCORBIC ACID (VITAMIN C, VITAMIN E, AND VITAMIN A.","Vegan"],
["STUFFING BLEND","YELLOW ONION (USA), CELERY (USA), ROSEMARY MEXICO) SAGE (MEXICO), THYME (MEXICO).","Vegan"],
["TAIT FARM FOODS, SHRUB ARTISAN DRINK MIXER, RHUBARB, RHUBARB","TAIT FARM RHUBARB VINEGAR *RHUBARB, DISTILLED WHITE VINEGAR), ORGANIC CANE SUGAR.","Vegan"],
["ORGANIC  CRANBERRIES","ORGANIC CRANBERRIES (ORGANIC CANE SUGAR, ORGANIC SUNFLOWER OIL (EXPELLER PRESSED)","Vegan"],
["CAPORAL, DRIED PLUMS WHOLE PRUNES","WHOLE PRUNES WITH THE PIT (PRUNES WITH POTASSIUM SORBATE ADDED AS A PRESERVATIVE.","Vegan"],
["BREAD CRUMB","WHEAT FLOUR, GLUCOSE, SALT. NUTRIENTS: (IRON, NIACIN, VIT B1, FOLIC ACID, VIT B2.","Vegan"],
["ORIGINAL POTATO CHIPS, ORIGINAL","POTATOES, VEGETABLE OIL SOYBEAN, SUNFLOWER, COTTONSEED AND/OR CORN OLL), AND SALT.","Vegan"],
["SWEET SOUTHERN TEA, SWEET","WATER, SUGAR, ORANGE PEKOE AND PEKOE TEA, POTASSIUM SORBATE TO PRESERVE FRESHNESS).","Vegan"],
["SPAGHETTI","SEMOLINA, NIACIN, FERROUS SULFATE (IRON, THIAMIN MONONITRATE, RIBOFLAVIN, FOLIC ACID.","Vegan"],
["APPLE SLICES","APPLES, CALCIUM ASCORBATE (CALCIUM ASCORBIC ACID (VITAMIN C) ADDED TO MAINTAIN COLOR.","Vegan"],
["ROASTED SALTED ALMONDS, ROASTED SALTED","ALMONDS, VEGETABLE OIL (CANOLA, SAFFLOWER AND/OR SUNFLOWER0 AND SEA SALT. PEANUT FREE.","Vegan"],
["LIGHT SALTED ROASTED HALVES AND PIECES CASHEWS, LIGHTLY SALTED ROASTED","CASHEWS, VEGETABLE OIL (PEANUT, COTTONSEED, SOYBEAN AND/OR SUNFLOWER SEED OIL, SEA SALT.","Vegan"],
["OLD FASHIONED APPLE SAUCE, OLD FASHIONED","APPLES, HIGH FRUCTOSE CORN SYRUP, CORN SYRUP, WATER, ASCORBIC ACID (TO) MAINTAIN COLOR).","Vegan"],
["ORGANIC COCONUT WATER","ORGANIC COCONUT WATER (WATER AND FAIR TRADE CERTIFIED ORGANIC COCONUT WATER CONCENTRATE.","Vegan"],
["SPARTAN, FRESH SELECTIONS, DRIED PINEAPPLE TIDBITS","DRIED PINEAPPLE (PINEAPPLE, SUGAR, CITRIC ACID, SULFUR DIOXIDE [ADDED AS A PRESERVATIVE].","Vegan"],
["SUSHI CHEF, SWEET SOY SAUCE","SUGAR, SOY SAUCE (WATER, WHEAT, SOYBEAN, SALT, AND ALCOHOL, WATER, SALT AND YEAST EXTRACT.","Vegan"],
["HOME RECIPE APPLE BUTTER","MADE FROM FRESH APPLES, SUGAR, PURE APPLE JUICE (FRESH AND/OR FROM CONCENTRATE AND SPICES.","Vegan"],
["ENRICHED MACARONI PRODUCT, MINI ZITI","DURUM SEMOLINA, NIACIN, FERROUS SULFATE (IRON, THIAMIN MONONITRATE, RIBOFLAVIN, FOLIC ACID.","Vegan"],
["MEDIUM PITTED BLACK OLIVES","INGREDIENTS: BLACK OLIVES, WATER, SEA SALT AND FERROUS GLUCONATE ADDED TO STABILIZE COLOR).","Vegan"],
["CLASSIC PASTA SHELLS","DURUM SEMOLINA, NIACIN, FERROUS SULFATE (IRON, THIAMINE MONONITRATE, RIBOFLAVIN, FOLIC ACID.","Vegan"],
["ALKALINE WATER","DISTILLED WATER, ELECTROLYTES (MAGNESIUM SULFATE, POTASSIUM BICARBONATE, POTASSIUM CHLORIDE.","Vegan"],
["CHOCOLATIER, DARK CHOCOLATE","BITTERSWEET CHOCOLATE (UNSWEETENED CHOCOLATE, SUGAR, COCOA BUTTER, SOY LECITHIN (EMULSIFIER).","Vegan"],
["SMOKED CASTELVETRANO OLIVES","CASTELVETRANO OLIVES (OLIVES, WATER, SALT, ACID (LACTIC, CITRIC, ASCORBIC), APPLE WOOD SMOKE.","Vegan"],
["APPLE SLICED WITH GRAPES","APPLES, GRAPES, CALCIUM ASCORBATE (CALCIUM ASCORBIC ACID (VITAMIN C) ADDED TO MAINTAIN COLOR.","Vegan"],
["CHILI PINEAPPLE RINGS, CHILI PINEAPPLE","DRIED PINEAPPLE (PINEAPPLE), MIXED SPICES (PAPRIKA, SUGAR, SALT, CITRIC ACID, CAYENNE PEPPER.","Vegan"],
["POTATO CHIPS, ORIGINAL, ORIGINAL","POTATOES, VEGETABLE OIL. (CONTAINS ONE OR MORE OF THE FOLLOWING: COTTONSEED OR PALM OIL, SALT.","Vegan"],
["PEACH FRUIT SPREAD, PEACH","PEACHES, BEET SUGAR, WATER, FRUIT PECTIN, CITRIC ACID (ACIDIFIER, ASCORBIC ACID (ANTIOXIDANT).","Vegan"],
["NUTS","PEANUTS (PEANUT OIL), RAISINS RAISINS, SUNFLOWER OIL), ALMONDS, PEPITAS, CASHEWS (PEANUT OIL).","Vegan"],
["ROOT BEER BARRELS","SUGAR, CORN SYRUP, ARTIFICIAL FLAVOR, ARTIFICIAL COLORS (RED 40, YELLOW 5, RED 40 LAKE, BLUE 1.","Vegan"],
["APPLE JUICE FROM CONCENTRATE, APPLE","APPLE JUICE FROM CONCENTRATE (WATER, JUICE CONCENTRATE), ASCORBIC ACID VITAMIN C), CITRIC ACID.","Vegan"],
["MANGO SPEARS, MANGO","MANGO, WATER, COLOR PROTECTANT CALCIUM ASCORBATE, ASCORBIC ACID, CALCIUM CHLORIDE, CITRIC ACID).","Vegan"],
["JAMAICAN CURRY POWDER, JAMAICAN","TUMERIC, CORIANDER, FOENUGREEK, SALT, CUMIN, ALLSPICE PIMENTO), PEPPER, GARLIC AND OTHER SPICES.","Vegan"],
["STRAW BEWWY SLURPERS SOUR SQUEEZE CANDY, STRAW BEWWY","GLUCOSE SYRUP, WATER, CITRIC ACID, MALIC ACID, FLAVOR, POTASSIUM SORBATE, COLOR FD&C RED NO. 40).","Vegan"],
["PENNE PASTA","DURUM WHEAT SEMOLINA, NIACIN, IRON FERROUS LACTATE), THIAMIN MONONITRATE, RIBOFLAVIN, FOLIC ACID.","Vegan"],
["CINNAMON APPLE SAUCE, CINNAMON","INGREDIENTS: APPLES, SUGAR, WATER AND CINNAMON. ASCORBIC ACID (VITAMIN C ADDED TO MAINTAIN COLOR.","Vegan"],
["PICKLED HOT CHERRY PEPPERS","PEPPERS, DISTILLED VINEGAR, WATER, SALT, CALCIUM CHLORIDE, SODIUM BENZOATE (TO PRESERVE FRESHNESS.","Vegan"],
["TOMATO JUICE FROM CONCENTRATE, TOMATO","ORGANIC TOMATO JUICE FROM CONCENTRATE (WATER ORGANIC TOMATO PASTE SALT, CITRIC ACID, ASCORBIC ACID.","Vegan"],
["CLEAR VALUE, CHERRY SLICES","CORN SYRUP, SUGAR, MODIFIED FOOD STARCH (CORN), DEXTROSE, NATURAL AND ARTIFICIAL FLAVORS, RED #40).","Vegan"],
["GINGER ALE, GINGER","CARBONATED WATER, SUGAR, CITRIC ACID, NATURAL FLAVOR, SODIUM BENZOATE PRESERVATIVE), CARAMEL COLOR.","Vegan"],
["ORGANIC APPLESAUCE","ORGANIC APPLES, ORGANIC SUGAR, ORGANIC CANE SYRUP, WATER, ASCORBIC ACID (VITAMIN C TO MAINTAIN COLOR.","Vegan"],
["CRUNCHY PEANUT BUTTER, CRUNCHY","PEANUTS, SUGAR, FULLY HYDROGENATED VEGETABLE OIL RAPESEED AND/OR COTTON SEED OIL), SALT, AND MOLASSES.","Vegan"],
["GODIVA, CHOCOLATIER, 72% CACAO DARK CHOCOLATE, ALMOND, ALMOND","BITTERSWEET CHOCOLATE (UNSWEETENED CHOCOLATE, SUGAR, COCOA BUTTER, SOY LECITHIN (EMULSIFIER), ALMONDS.","Vegan"],
["ENRICHED WHITE EXTRA LONG GRAIN RICE","ENRICHED LONG GRAIN RICE [RICE, NIACIN, IRON (FERRIC ORTHOPHOSPHATE), THIAMIN MONONITRATE), FOLIC ACID]","Vegan"],
["TOMATO JUICE FROM CONCENTRATE, TOMATO","TOMATO JUICE FROM CONCENTRATE (WATER, TOMATO CONCENTRATE), SALT, VITAMIN C (ASCORBIC ACID, CITRIC ACID.","Vegan"],
["ROASTED & SALTED ALMONDS, ROASTED & SALTED","ALMONDS ROASTED IN VEGETABLE OIL (PEANUT, (PEANUT, COTTONSEED, SUNFLOWER SEED, AND/OR CANOLA), SEA SALT.","Vegan"],
["ENRICHED MEDIUM GRAIN RICE","MEDIUM GRAIN RICE ENRICHED WITH IRON FERRIC ORTHOPHOSPHATE), NIACIN, THIAMIN MONONITRATE AND FOLIC ACID.","Vegan"],
["STAR BRITES PEPPERMINT CANDY, STAR BRITES","INGREDIENTS: CORN SYRUP, SUGAR, TITANIUM DIOXIDE COLOR], PEPPERMINT OIL, RED 40, RED 3. BLUE 1, YELLOW 6.","Vegan"],
["ORIGINAL WAVY POTATO CHIPS, ORIGINAL","POTATOES, VEGETABLE OIL CONTAINS ONE OR MORE OF THE FOLLOWING: CORN, SUNFLOWER, AND/OR CANOLA OIL), SALT.","Vegan"],
["SONORA STYLE FLOUR TORTILLAS TABLE SIZE, SONORA STYLE","WHEAT FLOUR, SHORTENING, WATER, FUMARIC ACID, 0.01% PROPIONATE OF SODIUM AS PRESERVATIVES, IODIZED SALT.)","Vegan"],
["FLOUR BURRITO SIZE TORTILLAS, FLOUR","WHEAT FLOUR, SHORTENING, WATER, FUMARIC ACID, 0.01% PROPINATE OF SODIUM AS PRESERVATIVES, IODIOZED SALT.)","Vegan"],
["ORIGINAL KETTLE POTATO CHIPS, ORIGINAL","POTATOES, VEGETABLE OIL CONTAINS ONE OR MORE OF THE FOLLOWING: SUNFLOWER, CORN, OR CANOLA OIL), AND SALT.","Vegan"],
["POTATO CHIPS, ORIGINAL","POTATOES, VEGETABLE OIL, CONTAINS ONE OR MORE OF THE FOLLOWING: CORN, SUNFLOWER OR CANOLA OIL), AND SALT.","Vegan"],
["55% CACAO DARK CHOCOLATE DROPS, DARK CHOCOLATE","DARK CHOCOLATE (SUGAR, UNSWEETENED CHOCOLATE, COCOA BUTTER, SOYA LECITHIN-AN EMULSIFIER, NATURAL VANILLA.","Vegan"],
["ORIGINAL APPLE SAUCE, ORIGINAL","INGREDIENTS: APPLES, HIGH FRUCTOSE CORN SYRUP AND WATER. ASCORBIC ACID (VITAMIN C ADDED TO MAINTAIN COLOR.","Vegan"],
["LIGHTLY SALTED POTATO CHIPS, LIGHTLY SALTED","POTATOES, VEGETABLE OIL CONTAINS ONE OR MORE OF THE FOLLOWING: CORN OIL, CANOLA OIL, COTTONSEED OIL), SALT.","Vegan"],
["STRAWBERRY FLAVORED LOLLIPOP, STRAWBERRY","SUGAR, CORN SYRUP, WATER, TITANIUM DIOXIDE (FOR COLOR, ARTIFICIAL FLAVORS, RED 3, RED 40, BLUE 1, YELLOW 5.","Vegan"],
["COMPOTE MIX","APRICOTS, PRUNES PITTED, PEARS, PEACHES, APPLES, SUGAR, SULPHUR DIOXIDE (E220; MAX 3000MG/KG POTASSIUM SORBATE.","Vegan"],
["CREAMY PEANUT BUTTER","FRESHLY ROASTED PEANUTS, SUGAR, HYDROGENATED VEGETABLE OILS, RAPESEED, COTTONSEED, SOYBEAN), SALT AND MOLASSES.","Vegan"],
["ENRICHED MACARONI PRODUCT","SEMOLINA (WHEAT DURUM FLOUR (WHEAT) NIACIN, FERROUS SULFATE (IRON), THIAMIN MONONITRATE, RIBOFLAVIN, FOLIC ACID.","Vegan"],
["HUCKLEBERRY SPARKLING LEMONADE, HUCKLEBERRY","FILTERED WATER, LEMON JUICE CONCENTRATE, NATURAL FLAVORS, ASCORBIC ACIDIVIT C), STEVIA EXTRACT, AND CITRIC ACID.","Vegan"],
["Tomato Puree","Tomato Puree, Water, Tomato Paste), Citric Acid","Vegan"],
["Spartan, fresh selections, dried pineapple tidbits","Dried pineapple (pineapple, sugar, citric acid, sulfur dioxide [added as a preservative].","Vegan"],
["Cashews","Cashews (vietnam, brazil), high oleic sunflower oil, sea salt).","Vegan"],
["Nature's Kitchen, Dried Cranberries","Cranberries (cranberries, sugar, sunflower oil.","Vegan"],
 ["egg wafers patisserie","Ouă de hambar 32,8%, zahăr, făină de grâu, apă, grăsi i de palmier, făină de lupin, lapte praf degresat, sare de mare, conservant (E202), emulsifiant (E322), aromă naturală. Produsul poate conţine grâu spelt. Conserver au frais et au sec/Conservare in luogo fresco e asciutto/Przechowywać w chłodnym i suchym miejscu Guardar em local fresco e seco/Păstraţi la loc răcoros şi uscat/ Skladujte na chladnom a suchom mieste. edingswaarden/Wživové hodnoty/Nährwerte/Valores nutricionales/ reurs nutritionnelles/Valori nutrizionali/Wartość odżywcze/ lores nutricionais/Valori nutriţionale/Výživové hodnoty ergie/Energetická hodnota/Energie/Valor energético/Energie/Energia/ artość energetyczna/Energia/Valoare energetică/Energia, Na/Pro/Por/Pour/ Per portie/Na porci/Pro Portion/Por porción/ Par portion/Per porzione/Na porcję/ Per/Na/Por/Per/ Por porção/Per portie/Na porciu* las cuales saturadas/dont acides gras saturés/di cui acidi grassi saturi/w tym kwasy tłuszczowe nasycone/ Na 100 g. 1864 kJ/","Not Vegan"],
 ["Balhsen Pick Up","แป้งสาลี 34%, น้ำตาล 31%, ไขมันพืช (ปาล์ม และมะพร้าว) 13%, โกโก้บัตเตอร์ 6%, โกโก้แมส 6%, นมผง 5%, เฮเซลนัทบด 0.1%, (วัตถุเจือปนอาหาร (INS 322(i), INS 500(ii), INS 450(i), INS 330)), แต่งกลิ่นเลียนธรรมชาติ","Not Vegan"],
 ["Roasted Meatloaf Pork Chicken Cheese","Ruladă cu carne cu brânză. Produs obținut prin coacere.\r\n\r\nIngrediente: carne de porc 35%, carne de pui 20%, apă, brânză Edam 9%, pesmet de grâu, ceapă, amestec de sare cu nitriți (sare, conservant: nitrit de sodiu), usturoi, măghiran, stabilizatori: trifosfați, zahăr caramelizat.","Not Vegan"],
 ["Baton Snickers","zahăr, sirop de glucoză, arahide, lapte de cacao, masă de cacao, unt de cacao, lapte praf degresat, grăsimi din lapte, grăsimi de palmier, emulgator (lecitină din soia), praf de albuș de ou","Not Vegan"],
 ["Vitalis Crunchy Plus Muesli","TÄYSJYVÄKAURAHIUTALE, auringonkukkaöljy, sokeri, glukoosisiirappi, kuivattu VEHNÄNALKIO, VEHNÄJAUHO, MANTELI, riisijauho, CASHEWPÄHKINÄ, hunaja, TÄYSJYVÄVEHNÄJAUHO, HASSELPÄHKINÄ, PEKAANIPÄHKINÄ, dekstroosi, suola, kuivattu OHRAMALLASUUTE, rasvaton MAITOJAUHE, aromi","Not Vegan"],
 ["Lasagne","Woda, mięso wieprzowe 24 %, semolina z pszenicy twardej durum, koncentrat pomidorowy 6,7 %, ser Ementaler, olej rzepakowy, marchew, cebula, mąka pszenna, skrobia modyfikowana kukurydziana, mleko w proszku odtłuszczone, czosnek, zioła, przyprawy, sól, sól morska. Produkt może zawierać: soję i ryby.","Not Vegan"],
 ["Gyoza with beef","Warzywa 33 % (kapusta biała, cukinia, fasola szparagowa, marchew, cebula), mąka pszenna, mięso wołowe 14 %, woda, sos w stylu azjatyckim (cukier, fermentowana pasta sojowa (woda, sól, nasiona soi, mąka pszenna), woda, pasta pomidorowa, solone śliwki (śliwki, sól), pasta sezamowa, olej sojowy, barwnik-E 150a; skrobia kukurydziana modyfikowana, przyprawy, stabilizator-E415 (soja, pszenica); wzmacniacze smaku - E 631, E 627), skrobia ziemniaczana, sos sojowy (woda, nasiona soi, pszenica, sól), sól, czosnek, błonnik grochowy, błonnik pszenny bezglutenowy, błonnik z łuski babki jajowatej, papryka chilli, imbir mielony, mąka ryżowa, cukier. Produkt może zawierać jaja, mleko (łącznie z laktoza).","Not Vegan"],
 ["Pierogi z mięsem","Mąka pszenna, mięso wieprzowe (22%), woda, mięso wołowe (9%), teksturowane białko sojowe, cebula (2 %), cebula smażona (cebula, olej rzepakowy, mąka pszenna, sól), błonnik pszenny, olej rzepakowy, tłuszcz wieprzowy, przyprawy. Produkt może zawierać seler, mleko i gorczycę.","Not Vegan"],
 ["Plombie Śnieżynka","Mleko 50%, woda, cukier, masło 12,5%, kubek waflowy 7,1% [mąka pszenna, woda, olej słonecznikowy, emulgator: lecytyny (z soi), sól, substancja spulchniająca: węglany sodu], mleko odtłuszczone w proszku, emulgator: mono - i diglicerydy kwasów tłuszczowych, stabilizatory (mączka chleba świętojańskiego, guma guar; karagen)","Not Vegan"],
 ["activia kefir capsuni","lapte pasteurizat degresat, smântână, zahăr, piure de căpșuni (1%), amidon modificat, lapte praf degresat, concentrat de morcov și morcov negru, concentrat de lămâie, arome naturale, ferment Bifidus ActiRegularis (4x10⁹ UFC/porție), culturi de chefir și alte culturi lactice","Not Vegan"],
 ["biscuiți cu cacao, unt și vitamine","Făină de grâu, zahăr, ulei de cocos, apă, cacao pudră, concentrat redus de grăsime, sirop de zahăr invertit, agenți de afânare, metabisuﬁt de sodiu, lapte praf degresat, arome, emulsiﬁanți, sare","Not Vegan"],
 ["Sós angol vajkaramella szelet","zahăr, sirop de glucoză, lapte praf degresat, unt, margarinǎ (grasime vegetala hidrogenata, apă, sare, emulsifianti: E471, lecitina din soia, conservant: E202, acidifiant: E202, aroma, colorant), agent de afânare: bicarbonat de sodiu, sare, aroma.","Not Vegan"],
 ["Spritati cu lapte","E: Făină albă de grâu, grăsime vegetală coincide cu data de expirare. Produs în sistem de nehidrogenată de palmier (ulei de palmier din culturi management al calității și de siguranță a alimentului. sustenabile, certificat RSPO), zahăr, ouă integrale pasteurizate, lapte praf degresat 5%, aromă, sare iodată. Poate conține urme de soia, arahide si alte fructe cu coajă tare. A se păstra la loc uscat și răcoros, ferit de actiunea directă a razelor solare și de îngheț. A se consuma, de preferință, înainte de: vezi data inscripționată pe ambalaj. coincide cu data de expirare. Produs în sistem de Lotul","Not Vegan"],
 ["Protein bar caramel","Maitoproteiinit (EU), liukoinen ravintokuitu (polydekstroosi), isomalto - oligosakkaridisiirappi*, makeutusaine (maltitoli), kokonaan kovetettu kasvirasva (palmunydin), kosteudensäilyttäjä (glyseroli), kaakaovoi, toffeefudge 3 % (sokeri, glukoosisiirappi, auringonkukkaöljy, voi, inverttisokerisiirappi, merisuola, rasvaton maitojauhe, karamellisoitu sokeri, luontainen aromi), rapsiöljy, riisijauho, vähärasvainen kaakaojauhe, rasvaton maitojauhe, emulgointiaineet (lesitiini, sorbitaanitristearaatti), aromit, suola. *Glukoosin lähde","Not Vegan"],
 ["Kaakaojuoma","Rasvaton maitojauhe, sokeri, vähärasvainen kaakaojauhe (12%), stabilointiaine (E331), aromi.","Not Vegan"],
 ["Milka","colată albă (15%). Ingrediente: zahăr, unt de cacao, LAPTE praf degresat, masă de cacao, zer mulsifiant (lecitine din SOIA), pastă de ALUNE DE PADURE, aromă. Substanţă uscată de cacao: in. POATE CONTINE ALTE FRUCTE CU COAJA LEMNOASA SI GRÂU. BG Mлечен шоколадс д (15%). Съставки: захар, какаово масло, обезмаслено МЛЯКО на прах, какаова маса, идратирана МЛЕЧНА мазнина, емулгатор (СОЕВИ лецитини), ЛЕШНИКОВА паста, пийско мляко съдържа минимум 33% какаова маса. МОЖЕ ДА СЪДЪРЖА ДРУГИ ЯДКИ pskim mlekom (85%) in bela čokolada (15%). Sestavine: sladkor, kakavovo maslo, posneto prahu iz MLEKA), MLEČNA maščoba, emulgator (SOJINI lecitini), LEŠNIKOVA pasta, aroma. manj 33%. LAHKO VSEBUJE DRUGE OREŠČKE IN PŠENICO. HR BIH ME Mliječna čokolada ada (15%). Sastojci: šećer, kakaov maslac, obrano MLIJEKO u prahu, kakaova masa, ECNA mast, emulgator (SOJINI lecitini), pasta od LJEŠNJAKA/LJESNIKA, aroma. Mliječna ematerije kakao djelova min. 33%. MOŽE SADRŽAVATI DRUGO ORAŠASTO/KOŠTUNJAVO kolada sa alpskim mlekom (85%) i bela čokolada (15%). Sastojci: šećer, kakao maslac, ka u prahu (od MLEKA), MLEČNA mast, emulgator (SOJINI lecitini), pasta od LEŠNIKA, 33% min. MOŽE DA SADRŽI DRUGO JEZGRASTO VOĆE I PŠENICU. ea Nord, etaj 6, sector 2, 020335, Bucureşti, România. Relatii consumatori: 021 233 04 05, гр.3, ет.4 Телефон на потребителя: 080013500 (безплатен от цялата страна). delez Zagreb d.c.o., P.P.430, 10000 Zagreb, Hrvatska. BID Uvoznik: NELT doo Istočn 88.81000 Podgorica, Crna Gora, 85 e 100 g 7 622201 098452 COCO","Not Vegan"],
 ["7Days Croissant Hazelnut Max With Hazelnut Filling 92g","ПШЕНИЧНО брашно, палмово масло, захар, обезмаслено МЛЯКО на прах, нискомаслено какао на прах (2%), ЛЕШНИЦИ (1,5%), глюкозо-фруктозен сироп, слънчогледово масло, дрожди, емулгатори (моно - и диглицериди на мастни киселини, натриев стеароил-2-лактилат, слънчогледови лецитини), ПШЕНИЧЕН глутен, йодирана сол, ароматизант, консерванти (калциев пропионат, калиев сорбат), агенти за обработка на брашна (L-цистеин, аскорбинова киселина). МОЖЕ ДА СЪДЪРЖА ЯЙЦА, ФЪСТЪЦИ, ДРУГИ ЯДКИ, ЦЕЛИНА И СУСАМОВИ СЕМЕНА. RoCroasant cu cremã (28%) cu alune de pädure. Ingrediente: fäiná de GRAU, ulei de palmier, zahăr, LAPTE praf degresat, cacao cu confinut redus de gråsime (2%), ALU NE DE PADURE (1,5%), sirop de glucoză-fructoză, ulei de floarea soarelui, drojdie, emulsifianti (mono-si digliceride ale acizilor grasi, stearoil-2-lactilat de sodiu, lecitine din floarea soarelui), gluten din GRĀU, sare iodată, aromá, conservanti (propionat de calciu, sorbat de potasiu), agenţi de tratare a fãínii (L-cisteină, acid ascorbic). POATE CONTINE OUĂ, ARAHIDE, ALTE FRUCTE CU COAJA LEMNOASA, ŢELINĂ ȘI SEMINTE DE SUSAN. e 92 9 PP ор: Монделийз Бълг 80013500 unde 28 06 26 2 11:09 OSI1661171 Най-добър до: Парти A se consuma de prefer","Not Vegan"],
 ["Ciocolata cu lapte","zahăr, unt de cacao, masă de cacao, LAPTE praf degresat, zer praf (din LAPTE), grăsime din LAPTE, emulsifiant (lecitine din SOIA), pastă de ALUNE DE PĂDURE, aromă","Not Vegan"],
 ["s ib m Oreo Brownie","zahăr, grăsime de paimier, zer praf (din lapte), unt de cacao, cacao cu conținut redus de grăsime (8,5%), făină de grâu, lapte praf degresat, masă de cacao, grăsime din lapte, emulsifiant (lecitine din soia), sirop de glucoză-fructoză, amidon din grâu, pastă de alune de pădure, agenti de afanare (carbonati de potasiu, carbonați de amoniu, carbonati de sodiu), sare, arome. Poate conține alte fructe cu coajă lemnoasă.","Not Vegan"],
 ["Tiramisu","Krem ze świeżym serkiem Mascarpone (80%) [woda, syrop glukozowy, olej kokosowy rafinowany, mascarpone (4%) (Mleko, Śmietanka, regulator kwasowości: kwas mlekowy), cukier, odtłuszczone Mleko w proszku, białka Mleka, żółtko Jaj, białko Jaj, wino Marsala, alkohol etylowy, skrobia z tapioki, stabilizatory: karagen, mączka chleba świętojańskiego; emulgator: mono - i diglicerydy kwasów tłuszczowych; naturalny aromat], biszkopty Lady Fingers (9,5%) [mąka Pszenna, cukier, Jaja (2,5%), substancje spulchniające: węglany sodu, węglany amonu; syrop glukozowy, naturalne aromaty, sól], sos kawowy (9,5%) [woda, syrop glukozowy, alkohol etylowy, kawa rozpuszczalna (0,3 %)], kakao w proszku (1%).","Not Vegan"],
 ["Iltapuuro","Täysjyväkaurajauho (30 %), osittain hydrolysoitu vehnäjauho (27 %), rasvaton maitojauhe, täysmaitojauhe, ruisjauho (7,4%) kasviöljyt (rypsi, auringonkukka), ravintokuitu (inuliini), kivennäisaineet (kalsium, rauta, sinkki, jodi), vitamiinit (A, D, E, K, C, tiamiini, niasiini, B6, foolihappo, biotiini, pantoteenihappo). Täysjyvää 37% ja maitoa 26 %.","Not Vegan"],
 ["P","Täysjyväkaurajauho (35 %), mallastettu vehnäjauho (22 %), rasvaton maitojauhe, täysmalto - jauhe, täysjyvävehnäjauho (8,1 %), kasviöljyt (rapsi, auringonkukka), banaanihiutaleet (3,0 %), vadelma - palat (1,8 %) (kuivattu vadelma, maltodekstriini, maissitärkkelys), kivennäisaineet (kalsium, rauta, jodi, sinkki), vitamiinit (A, D, E, C, K, tiamiini, niasiini, B6, foolihappo, biotiini, pantoteenihappo). Täysjyvää 43 % ja maitoa 27 %.","Not Vegan"],
 ["Salame Milano","carne de porc, sare, aromă naturală, dextroză, zahăr, antioxidant: E 301, conservant: E 252, E 250","Not Vegan"],
 ["Čerstvé maso - Hovezí burger 4x","Hovězí maso 95%, pitná voda, jedlá sůl, koření, dextróza, česnek, bylinky, cibule, paprika, přirochi aroma, stabilizátory octany sodné, otrarany sadhé, sušená červená řepa antowdant askorban sodný.","Not Vegan"],
 ["Soğuk baklava","Yağ, un, nişasta, yumurta, irmik, şeker, süt, su, tuz,koruyucu","Not Vegan"],
 ["Alpella 3Gen White Chocolate Wafer 28 g","Şeker, buğday unu, kakao yağı, süt tozu, palm yağı, nişasta, emülgatörler, tuz, aroma verici, kabartıcı","Not Vegan"],
 ["Hazelnut Cream Wafer","Buğday Unu (Gluten İçerir), Şeker, Hidrojenize Ceviz Yağı, Amide (%13), Kurutulmuş Glukoz Şurubu (Mısır), Yağsız Süt Tozu, Peyniraltı Suyu Tozu (Süt Ürünü), Patates Nişastası, Emülgatör (Ayçiçek Lesitini), Tuz, Kabartıcılar (Sodyum Hidrojen Karbonat, Sodyum Asit Pirofosfat, Amonyum Hidrojen Karbonat), Aroma Vericiler, Maya Ekstraktı.","Not Vegan"],
 ["O’hoj Choco","Kasviöljyt (kookos, auringonkukka), sokeri, rasvaton MAITOJAUHE, vähärasvainen kaakaojauhe (7,9%), emulgointiaineet (SOIJALESITIINI, E472e), aromi, suola. Saattaa sisältää pähkinöitä.","Not Vegan"],
 ["O’hoj Hard Topping","Kasviöljyt (kookos, auringonkukka), sokeri, rasvaton MAITOJAUHE, vähärasvainen kaakaojauhe (7,9%), emulgointiaineet (SOIJALESITIINI, E472e), aromi, suola. Saattaa sisältää pähkinöitä.","Not Vegan"],
 ["Makaron Carbonara","Makaron (55%) (semolina z PSZENICY durum, mąka PSZENNA), skrobia, odtłuszczone MLEKO w proszku, SER topiony (6%) [w tym: typu Blue, dojrzewający, Crescenza; preparat serwatkowy (MLEKO)], olej słonecznikowy, ŚMIETANA (3%), wędzony boczek (2%) (boczek, sól), syrop glukozowy, aromaty (w tym MLEKO), LAKTOZA, sól jodowana, mineralna sól potasowa, cukier, szczypiorek (0,8%), sól, wędzona słonina (0,4%) (słonina, sól), ekstrakt drożdżowy, białka MLEKA, cebula, kurkuma. _Może zawiera gorczycę, jaja, seler, soję i inne zboża zawierające gluten._","Not Vegan"],
 ["Ovaltine","น้ำนมโค30.00%, เครื่องดื่มมอลต์รสช็อกโกแลตชนิดเข้มข้น (บอสติสกัดจากข้าวบาร์เลย์ 2.7%, น้ำตาล 2.1 %, ผงโกโก้ 0.7 %) 7.40%, น้ำตาล 3.60%, แลคโตส 3.20%, นมผงขาดมันเนย 1.40%, ไขมันนม 1.00%, วิตามินและแร่ธาตุผสม 0.14%, อิมัลซิไฟเออร์ (INS 471), สารทำให้คงตัว (INS 407, INS 460(i), INS 466), แต่งกลิ่นเลียนธรรมชาติ","Not Vegan"],
 ["ขนมปัง ฟาร์มเฮ้าส์","ส่วนประกอบที่สําคัญ แป้งสาลี 57.0%, น้ำตาล 5.0%, ร่าข้าวสาลี ชนิดบดละเอียด 4.5%, เนยผสม 2.5%, ยีสต์ 1.5%, เกลือบริโภคเสริมไอโอดีน 1.0%, น้ำผึ้ง 1.0%, ไขมันพืช 0.6%, นมผง 0.6%, วิตามิน 0.1%, แต่งกลิ่นสังเคราะห์, วัตถุ กันเสีย (INS 282), วัตถุเจือปนอาหาร (INS 170(1), INS 300. IIS 471, INS 481 (1)) ข้อมูลสำหรับผู้แพ้อาหาร : มีแป้งสาลี พบ ผลิตภัณฑ์จากถั่วเหลือง ข้อแนะนำในการเก็บและบริโภค 1.เก็บในที่แห้งและเย็น ปลอดภัยจากแมลงและสัตว์พาหะ 2.หลีกเลี่ยงแสงแดด ความร้อน สารเคมี 3.ควรพิจารณาส่วนประกอบสำคัญ เพื่อหลีกเลี่ยงอาการแพ้ 4.บริโภคภายในวันหมดอายุที่ระบ ควรปิดปากถุงให้สนิทหลังการบริโภคทุกครั้ง 5.มีแม่สามารถนำเข้าไมโครเวฟได้ 4 LDPE","Not Vegan"],
 ["Matcha Latte Milk","น้ำนมโคขาดมันเนย 25%, นมผงขาดมันเนย 4.5%, มันเนย 1.6%, เวย์ผง 0.5%, ผงชาเขียว 0.2%, แต่งกลิ่นเลียนธรรมชาติและกลิ่นธรรมชาติ, สารทำให้คงตัว(INS 460(i), INS 471, INS 466, IN 471), สารควบคุมความเป็นกรด INS 500(ii), สีสังเคราะห์ (INS 102, INS 133, INS 122), วัตถุที่ให้ความหวานแทนน้ำตาล (เอซีซัลเฟมโพแทสเซี่ยม,ซูคราโลส)","Not Vegan"],
 ["Coffee Flavoured Milk","นมผงขาดมันเนย 6.5%, ครีมเทียม 6.1%, น้ำตาล 2.6%, เ iNi 1.5%, แลคโตส 1.0%, เวย์ผง 0.8%, ผงกาแฟ 0.75%, แต่งกลิ่นเสียนระเบ สละให้ความข้นเหนียว (มอลโทเดกซ์ทริน), สารควบคุมความเป็นกรด (INS300) กลางใจที่อุณหภูมิสูง&quot; ด้วยกระบวนการผลิต ESL ตามมาตรฐานการผลิตจากเมจิประเทศญี่ปุ่น เพื่อคงความหอมอร่อยของแม่ในเวลาที่","Not Vegan"],
 ["Gaufrettes noisette chocolat","แป้งสาลี 34%, น้ำตาลไอซิ่ง 26%, ชอร์ตเทนนิ่ง 22%, แป้งมันสำปะหลัง 5%, เวย์ผง 5%, โกโก้ผง 4%, วัตถุเจือปนอาหาร (INS 1412, INS 500(ii), INS 471, INS 473, INS 450(i), INS 341(i), INS 322(i), INS 321), วัตถุปรุงแต่งรสอาหาร, แต่งกลิ่นสังเคราะห์, มีแป้งสาลี ฮาเซลนัท ผลิตภัณฑ์จากนม และผลิตภัณฑ์จากถั่วเหลือง และผลิตภัณฑ์จากมะพร้าว","Not Vegan"],
 ["Ovaltine Pasteurized Milk","น้ำนมโค 30%, เครื่องดื่มมอลต์สกัดรสช็อกโกแลต ชนิดเข้มข้น 7.4%, (มอลต์สกัดจากข้าวบาร์เลย์ 3.0%, น้ำตาล 2.3%, ผงโกโก้ 0.8%) น้ำตาล 3.8%, แลคโตส 3.2%, นมผงขาดมันเนย 1.4%, ไขมันนม 1.0%, วิตามินผสม 0.04%, วัตถุเจือปนอาหาร (INS 460(i), INS 456, INS 407)","Not Vegan"],
 ["คอปป สกาย อาหารเช้าซีเรียล รสน้ำผึ้ง","ข้าวโพดเกล็ด 45%, ข้าวสาลีบด 21%, น้ำตาล 8%, บัตเตอร์ออยล์ 3%, นมผง 2.9%, วิตามินและแร่ธาตุ INS 170(i), อิมัลชิไฟเออร์ (INS 322(i)), แต่งกลิ่นสังเคราะห์","Not Vegan"],
 ["ขนมธัญพืชอบกรอบ","ธัญพืช (_ข้าวสาลี_, ข้าวเจ้า, _ข้าวโอ๊ต_, ข้าวโพด) 47%, น้ำมันรำข้าว 22%, มันฝรั่ง 15%, เครื่องปรุงรส 6.5%, แป้งมันสำปะหลัง 4%, น้ำตาล 2.5%, _นมผง_ 2.5%, เกลือบริโภคผสมไอโอดีน 0.5%, มอลโทเดกซ์ทริน, มอโนโซเดียมแอล-กลูทาเมต, ไดโซเดียม5'-ไรโบนิวคลีโอไทด์, INS471, INS551, INS327, INS339(ii), INS160c(i), แต่งกลิ่นธรรมชาติ, แต่งกลิ่นเลียนแบบธรรมชาติ, ไม่ใช้วัตถุกันเสีย","Not Vegan"],
 ["บิสกิตวานิลลา-ช็อกโกแลต สอดไส้ครีมรสนม รวงข้าวสาลี","แป้งสาลี 35%, น้ำตาล 25%, น้ำมันปาล์ม 20%, เนยขาว 12%, นมผง 5%, ผงโกโก้ 2%, เกลือเสริมไอโอดีน 1%, แต่งกลิ่นและสีสังเคาะห์, แต่งสีสังเคราะห์ (INS 102),(INS 110),(INS 124),(INS 133), สารช่วยให้ฟู (INS.500(ii)),(INS503(ii)), สารอิมัลซิไฟเออร์ (INS 322), สารป้องกันการเกิดออกซิเดชั่น","Not Vegan"],
 ["Wafers Cocoa","แป้งสาลี 33.51%, น้ำตาล 28.68%, ไขมันปาล์ม 25.98%, แป้งข้าวโพด 3.72%, นมผง 2.24%, แป้งถั่วเหลือ 2.24%, ไข่ 1.01%, โกโก้ผง 0.72%, อิมัลซิไฟเออร์ (INS322(i)), สารช่วงให้ฟู (INS500(ii), INS503(ii)), สีสังเคราะห์ (INS150c), แต่งกลิ่นสังเคราะห์","Not Vegan"],
 ["Pocky Milk Flv","แป้งสาลี 36%, น้ำตาล 20%, ไขมันพืช 15%, นมผง 9%, แลคโตส 7%, ใยอาหารอินนูลิน 2%, เนยขาว 2%, แป้งโฮลวีต 2%, แคลเซียม 2%, นมผงฮอกไกโด 0.7%, สารให้ความข้นเหนียว (INS 1412), อิมัลซิไฟเออร์(INS 322(i)), สารช่วยให้ฟู(INS 500(i)), แต่งกลิ่นธรรมชาติ, แต่งกลิ่นเลียนธรรมชาติ, แต่งกลิ่นสังเคราะห์","Not Vegan"],
 ["Vitamilk light","ส่วนประกอบโดยประมาณ : น้ำนมถั่วเหลือง 94.3%, น้ำตาล 3.0%, นมผง 2.0%, น้ำมันปาล์มผ่านกรรมวิธี 0.55%, อิมัลซิไฟเออร์ (INS 471), สารทำให้คงตัว (INS 407), วัตถุที่ให้ความหวานแทนน้ำตาล (ซูคราโลส) ข้อมูลสำหรับผู้แพ้อาหาร : มีนมผง","Not Vegan"],
 ["Vitamilk กลมกล่อม 2900350 จำนวน3 กล่อง","น้ำนมถั่วเหลือง 93.40%, น้ำตาล 4.0%, น้ำมันปาล์มผ่านกรรมวิธี 1.5%, นมผง 1.0%, อิมัลซิไฟเออร์ (INS 471), สารให้ความคงตัว (INS 407)","Not Vegan"],
 ["Resin Pumpkin Bread","ข้อมูลโภชนาการต่อการกินหนึ่งครั้ง : 1 แผ่น (52 ก.) แป้งสาลี, น้ำ, น้ำตาล, เนยเทียม, ยีสต์, เกลือ, นมผง, ไขมันพืช, วัตถุที่ให้ความชุ่มชื้น (INS 420), สารปรับปรุงคุณภาพแป้ง (INS 170(i), INS 300, INS 920), มอลต์สกัด, สารให้ความหนืด (INS 412), สารป้องกันการเกิดออกซิเดชั่น (INS 301), วัตถุแต่งกลิ่นเลียนธรรมชาติ (กลิ่นวานิลลา), สีสังเคราะห์ (INS 160a(ii)), สารกันเสีย (INS 200), สารทำให้เกิดฟอง (INS 471), สารให้ความหวานแทนน้ำตาล (ซูคราโลส), สารข้นเหนียว (INS 415), วัตถุปรุงแต่งรสอาหาร มอโนโซเดียมแอล-กลูตาเมต, ไดโซเดียม 5'- ไรโบนิวคลิโอไตด์ ข้อมูลสำหรับผู้แพ้อาหาร: มีแป้งสาลี, ผลิตภัณฑ์จากไข่, ผลิตภัณฑ์จากถั่วเหลือง และซัลไฟต์","Not Vegan"],
 ["หมูแท่งกรอบ ออริจินัล","เนื้อหมู 48%, แป้งสาลี 24%, น้ำมันปาล์ม 14%, เครื่องปรุงรส (เกลือ, น้ำตาล, วัตถุปรุงแต่งรสอาหาร (มอโนโซเดียมแอล-กลูตาเมต, ไดโซเดียม 5'- ไรโบนิวคลิโอไตด์, ไดโซเดียม ซักซิเนต), ไดฟอสเฟต (INS450), สารให้ความหนืด (INS1420), เครื่องเทศ (พริกไทย, กระเทียม), สารสกัดจากยีสต์, สีธรรมชาติ (INS160c(i)), ซิลิคอนไดออกไซด์ (INS551)), น้ำ, ซอสถั่วเหลือง, เกลือ, น้ำตาล, สารให้ความคงตัว (INS412), วัตถุเจือปนอาหาร (INS451(i), INS452(i), INS450(iii), INS330, INS331(iii)), ซัลไฟต์, สารกันเสีย (INS211, INS202)","Not Vegan"],
 ["Choux Ice-cream Hokkaido Milk","ครีม 43%, น้ำ 36%, น้ำตาล 9%, เนย 5%, น้ำมันปาล์ม 2%, วัตถุให้ความคงตัว (INS 410, INS 412, INS 407), สารทำให้คงตัว, วัตถุปรุงแต่งรสอาหาร มอโนโซเดียมแอล-กลูตาเมต, ไดโซเดียม 5'- ไรโบนิวคลิโอไตด์, สีสังเคราะห์ (INS 160a(ii)), สารควบคุมความเป็นกรด (INS 330), สารป้องกันการเกิดออกซิเดชั่น (INS 385, INS 322(i)), สารที่ทำให้เกิดฟอง (INS 500(ii), INS 450(i), INS 331(iii)), สารที่ทำให้คงตัว (INS 471), สารทำให้คงตัว (INS 410, INS 412, INS 407), สารกันเสีย (INS 202, INS 211), นมผง 5%, เนย 5%, แป้งสาลี, ถั่วเหลือง และซัลไฟต์","Not Vegan"],
 ["ขนมปังกรอบรูปเอบีซี เทสโก้","แป้งสาลี 63%, น้ำตาล 8%, น้ำมันปาล์ม 6%, กลูโคสไซรัป 2%, นมผง 1%, เกลือบริโภคเสริมไอโอดีน 1%, แต่งกลิ่นเลียนธรรมชาติ, สีสังเคราะห์ (INS 102, INS 110), วัตถุเจือปนอาหาร (INS 322(i), INS 500(ii), INS 503(ii))","Not Vegan"],
 ["Chicken Sukiyaki with a Little Broth","น้ำจิ้มสุกี 35%, วุ้นเส้น 32%, ไข่ 9%, เนื้อไก่ 8%, ผักกาดขาว 8%, ผักบุ้ง 4%, เครื่องปรุงรส 3%, ขึ้นง่าย 1%, น้ำจิ้มสุกกี้ส่วนประกอบโดยประมาณ : น้ำ 43%, น้ำตาลทราย 15%, กระเทียบ 9%, น้ำมันงา 6.5%, ซอสถั่วเหลือง 6%, น้ำกระเทียมดอง 5.5%, น้ำส้มสายชู 4%, เต้าหู้ยี้ 3%, งานาว 3%, ผักชี 2%, พริกสด 1%, เกลือ 1%, (วัตถุปรุงแต่งรสอาหาร (มอโนโซเดียมแอล-กลูตาเมต, ไดโซเดียม 5'-ไรโบนิวคลิโอโตด์, โกลซีน), สีธรรมชาติ (INS 160c(i)), วัตถุเจือปนอาหาร (INS 262(i), INS 330, INS331(iii), INS 415, INS 428, INS 451(i), INS 471, INS 500(ii)), วัตถุกันเสีย (INS 211)), แต่งกลิ่นเลียนธรรมชาติ","Not Vegan"],
 ["ข้าวผัดกะเพราหมูคลุก","ข้าวสวย 47%, ซอสผัดกะเพรา (ในกะเพรา, น้ำมันพืช, กระเทียม, พริก, วัตถุปรุงแต่งรสอาหาร (INS 262(i), INS 451(i), โมโนโซเดียมแอล-กลูตาเมต, ไดโซเดียม 5'-ไรโบนิวคลีโอไทด์), น้ำตาล) 25.2%, เนื้อหมู 10.1%, ผักรวม (ข้าวโพดอ่อน, แครอท, ถั่วลันเตา, ถั่วฝักยาว, หัวหอมใหญ่) 14.2%, น้ำมันพืช 2.4%, ใบกะเพรา 1.1%. มีผลิตภัณฑ์จากถั่วเหลือง, แป้งสาลี, ปลา, กุ้ง และหอย","Not Vegan"],
 ["Grilled Chicken Tender","เนื้อไก่ 88%, เครื่องปรุงรส (น้ำตาล, โปรตีนถั่วเหลือง, ซอสถั่วเหลือง, พริกไทยดำ) 5%, สตาร์ชมันสำปะหลัง 2%, น้ำมันพืช 1%, เกลือบริโภคไม่เสริมไอโอดีน 1%, วัตถุปรุงแต่งรสอาหาร (มอโนโซเดียมแอล-กลูทาเมต), วัตถุเจือปนอาหาร (INS 451(1))","Not Vegan"],
 ["Cashew Cookies","แป้งสาลี 51.8%, น้ำตาลทราย 21.6%, น้ำมันพืช (น้ำมันปาล์ม) 19.5%, เมล็ดมะม่วงหิมพานต์ 3.0%, นมผงขาดมันเนย 1.2%, น้ำตาลอินเวิร์ต 1.2%, สารช่วยให้ฟู [INS 503 (i), INS 500(iii)], เกลือบริโภคเสริมไอโอดีน 0.4 %, เนย 0.3%, แต่งกลิ่นสังเคราะห์ (เนย) [INS 472e]","Not Vegan"],
 ["เค้กไต้หวัน รสออริจินัล","แป้งสาลี 27%, ไข่ 26%, น้ำตาล 15%, น้ำมันพืช 10.5%, น้ำ 5.19%, เวย์ผง 1%, แป้งสาลี 0.8%, เกลือ 0.3%, นมผง 0.29%, ใช้วัตถุกันเสีย (Preservative Added) (INS 266), วัตถุปรุงแต่งรสอาหาร (Flavor Enhancer), วัตถุเจือปนอาหาร (Food Additives)","Not Vegan"],
 ["Matcha & Marshmallow Chocolate Pie","แป้งสาลี 31.01%,น้ำตาล 26.27%,เนยขาว 17.48%,น้ำเชื่อมกลูโคส 17.17%,ผงนมพร่องมันเนย 2.69%,ผงโกโก้ 1.63%,นมผง 1.19%,เอสพี(INS441) 0.46%,โซเดียมคาร์บอเนต(INS500) 0.36%,เกลือ 0.33%,แอมโมเนียมไบคาร์บอเนต(INS503) 0.31%,บิวทิลไฮดรอกซีอะนิโซล 0.18%,เลซิติน(INS322) 0.12%,สีเขียวบราสซิก วี 0.2%,มอลต์ 0.1%,โพลีซอร์เบตแอซอร์เบต(INS202) 0.1%,กลิ่นถั่ว 0.1%,แอมโมเนียมคลอไรด์(INS492) 0.08%,ซอร์บิทอล(INS476) 0.06%,กลิ่นวานิลลา 0.06%,ไอโซมอลต์ 0.01%,กัมมัน 0.01%","Not Vegan"],
 ["wafer filled with chocolate cream","แป้งสาลี 38%, น้ำตาล 28%, น้ามันปาล์ม 19%, เวย์ผง 7%, ผงโกโก้ 6%, วัตถุเจือปนอาหาร (INS322(i), INS500(ii))","Not Vegan"],
 ["Malkist (ต้มยำกุ้ง)​","แป้งสาลี 65.00%, น้ำมันปาล์ม 12.70%, น้ำตาล 9.90%, พรัดตัมย่า 4.98%, แป้งมันสำปะหลัง 1.81%, นมผง 0.92%, มอลต์สกัด 0.45%, วัตถุเจือปนอาหาร (INS 500(ii)), วัตถุปรุงแต่งรสอาหาร (โมโนโซเดียมแอล-กลูตาเมต, ไดโซเดียม 5'- ไรโบนิวคลิโอไตด์), มอลต์สกัดจากข้าวบาร์เลย์","Not Vegan"],
 ["Mustard","Ingrediente: apă, 20% făină de muştar, oțet de alcool, zahăr, sare. Poate conține urme de: lactoză, ţelină, ouă.","Needs Verification"],
 ["Thai snack","แป้งสาลี, น้ำตาล, น้ำมันปาล์ม, เกลือ. อาจมีนมผง, ไข่","Needs Verification"],
 ["Finnish snack","Vesi, suola, sokeri. Saattaa sisältää rasvaton maitojauhe, kananmuna.","Needs Verification"],
 ["Snacketti Dancer Cream","Kartoffelstärke, Kartoffelmehl 32%, Reismehl, Rapsöl 20%, Gewürzzubereitung (Zucker, Salz 1.8 (Schweiz), Maltodextrin, Zwiebeln, Hefeextrakt, natürliches Aroma, Säuerungsmittel (Citronensäure, Glucono - delta-Lacton), Knoblauch, Säureregulator (Natriumacetate, Kaliumcitrate)).","Vegan"],
 ["Tortilia wrap","55% farine de blé, 35% carotte, glycérol; huile de colza, gluten de blé, fibres de blé, sel de cuisine, acide malique; sucre, propionate de calcium, sorbate de potassium; carbonates de sodium; mono - et diglycérides\r\nd'acides gras*; gingembre en poudre","Vegan"],
 ["Capri-Sun Tropical","Eau de source, jus de fruits à base de concentré 10% (citron 5,2%, orange 2,8%, fruit de la passion 1%, ananas 1%), sucre, arôme naturel, antioxydant (acide ascorbique).","Vegan"],
 ["Bio Organic Weisser Quinoa","Quinoa blanc¹. ¹Issu de l'agriculture biologique.  Peut contenir des traces d'autres  noix et fruits à coque","Vegan"],
 ["Quinoa roja","Quinoa real roja*. (* Ingredientes procedentes de la agricultura ecológica)","Vegan"],
 ["Blueberry & chia seeds fruit bar","Raisins secs (57%), Avoine (22%), Graines de Chia (5%), Myrtilles (3%), Crisps de Proteines de Soja (2,5%), Bananes, Canneberges, Huile de Coco, Arômes Naturels, Concentré de Jus de Citron.","Vegan"],
 ["Herbes de Provence","Rosemary, Thyme, Summer Savory, Marjoram, Basil, Oregano","Vegan"],
 ["Premium Mushroom Seasoning Powder","Salz, Maltodextrin, Zucker, Hefeextrakt, Shiitake-Pulver 2% Champignon-Pulver 1%, Geschmacksverstärker (Dinatriuminosinat Dinatriumguanylat), Aroma.","Vegan"],
 ["FARFALLE","Sémola de trigo duro, agua.","Vegan"],
 ["Fusilli","Sémola de trigo duro, agua.","Vegan"],
 ["Spaghetti n1","Sémola de trigo duro, agua.","Vegan"],
 ["Spaghetti","Semolina - mouka z pšenice tvrdé Triticum durum.","Vegan"],
 ["Fusilli","Semolina - mouka z pšenice tvrdé Triticum durum.","Vegan"],
 ["Špagety","Semolina - mouka z pšenice tvrdé Triticum durum.","Vegan"],
 ["soja sucrée","Sucre (36%), sauce soja (eau, graines de SOJA, BLÉ, sel) (36%), Sirop de glucose, Vin (contient de l’ANHYDRIDE SULFUREUX), eau, sel, extrait de levure","Vegan"],
 ["Swai Fillets","Swai (pangasianodon hypophthalmus).","Not Vegan"],
 ["Farm raised swai fillets","Swai (pangasianodon hypophthalmus).","Not Vegan"],
 ["Boble Vann Eple/Pære 1,5l Eldorado","Vann tilsatt karbondioksid og aroma.","Vegan"],
 ["Boble Vann Granateple 1,5l Eldorado","Vann tilsatt karbondioksid og aroma.","Vegan"],
 ["Boble Vann Sitron 1,5l Eldorado","Vann tilsatt karbondioksid og aroma.","Vegan"],
 ["Stella Artois 0,33l flaske","Vann, bygg, mais, humle og gjær","Vegan"],
 ["Stella Artois 0,33lx6 flaske","Vann, bygg, mais, humle og gjær","Vegan"],
 ["Stella Artois 0,5l boks","Vann, bygg, mais, humle og gjær","Vegan"],
 ["Shelled Walnuts","Walnuts, bht (0.02%) added to preserve freshness.","Vegan"],
 ["Walnut Halves","Walnuts, bht (0.02%) added to preserve freshness.","Vegan"],
 ["Chopped Walnuts","Walnuts, bht (0.02%) added to preserve freshness.","Vegan"],
 ["Sauerkraut","Weißkohl, 2% Weißwein, Speisesalz.","Vegan"],
 ["Wein Sauerkraut","Weißkohl, 2% Weißwein, Speisesalz.","Vegan"],
 ["Klare Gemüsesuppe","Zutaten: Speisesalz, Stärke, Geschmacksverstärker (Mono - natriumglutamat, Dinatrium-5'-ribonucleotid), Zucker, Gemüsemischung 4,5 % (Karotten, Zwiebeln, Lauch, Tomaten), natürliche Aromen (enthält Sellerie), Gewürze (enthält Sellerie), Sonnenblumenöl, Karamellzucker, Säuerungsmittel Citronensäure, Maltodextrin, Kräuter, Gewürzextrakt.","Vegan"],
 ["Peanutbutter","_Erdnüsse_ (91%), Zucker, Palmöl ganz gehörtet, Speisesalz","Vegan"],
 ["WEIZENMEHL TYPE 405","_Weizenmehl_ Type 405","Vegan"],
 ["Weizenmehl Type 405","_Weizenmehl_ Type 405","Vegan"],
 ["Jus d'ananas","1 pineapple pressed (100%). Nothing else","Vegan"],
 ["Peanutbutter crunchy","100 % peanuts*.*= from controlled organic cultivation May contain traces of tree nuts. Country of origin: Netherlands. Best before: See top of pack.","Vegan"],
 ["Flor de Jamaica","100% Flor de Jamaica","Vegan"],
 ["Greek Extra Virgin Olive Oil","100% huile  d olive","Vegan"],
 ["Zouitina","100% huile d’olive","Vegan"],
 ["Organic Aceite de Oliva Virgen extra","100% huile d’olive","Vegan"],
 ["HUILE D'OLIVE VIERGE EXTRA ESPAGNOLE","100% huile d'olive vierge extra (origine : Espagne)","Vegan"],
 ["Huile d'olive","100% huile d'olives vierge.","Vegan"],
 ["100% pure roasted whole grain buckwheat","100% pure buckwheat-contains no additives, fortifiers, or preservatives.","Vegan"],
 ["Wolff's, kasha","100% pure buckwheat-contains no additives, fortifiers, or preservatives.","Vegan"],
 ["Chia Seeds","100% pure natural salvia hispanica l.","Vegan"],
 ["Chia","100% pure natural salvia hispanica l.","Vegan"],
 ["GOLD Barista Style Instant Coffee","100% roasted coffees","Vegan"],
 ["Azera Espresso Instant Coffee with Ground Beans","100% roasted coffees","Vegan"],
 ["Huile De Palme Rouge - 325 ML - Amanprana","100% rotes Palmöl*","Vegan"],
 ["Ulei floriol","100% ulei rafinat de floarea-soarelui","Vegan"],
 ["Ulei spornic","100% ulei rafinat de floarea-soarelui","Vegan"],
 ["Volkoren macaroni","100% volkoren durum TARWEGRIESMEEL.","Vegan"],
 ["Mild Ketchup","63% sűrített paradicsom, cukor, ecet, víz, módosított keményítő, só, fűszerek","Vegan"],
 ["Csemege Ketchup","63% sűrített paradicsom, cukor, ecet, víz, módosított keményítő, só, fűszerek","Vegan"],
 ["Ingwerwürfel kandiert","75% Rohrzucker, 25% Ingwer","Vegan"],
 ["Soja Drink Natur","97,4% Sojabasis (Wasser, 7,4% _Sojabohnen_), Zucker, Calciumcarbonat, Stabilisator: Gellan; Salz jodiert (Salz, Kaliumjodat), Säureregulator: Dikaliumphosphat; Vitamin E, Riboflavin, Vitamin B12, Aroma.\nKann Spuren von Nüssen enthalten.","Vegan"],
 ["Aceite refinado de Girasol","Aceite refinado de girasol","Vegan"],
 ["Refined Sunflower Oil","Aceite refinado de girasol","Vegan"],
 ["Soghat Ginger Garlic Paste","Ajo Fresco, Jengibre Fresco, Vinagre, Sal, Aceite Vegetal, Acido Citrico, Goma Guar","Vegan"],
 ["MIX B - Pain - Farine pour pain et pâtes levées","amidon de maïs, farine de riz, fibres végétales (psyllium, bambou), farine de riz complète 3,8%, farine de lentille 3,6%, dextrose, épaississant : hydroxypropylméthylcellulose ; sel. Peut contenir des traces de soja.","Vegan"],
 ["Ananasringer i Juice 3x227g Eldorado","Ananas 62 %, ananasjuice og surhetsregulerende middel e330.","Vegan"],
 ["Ananas i Biter i Juice 3x227g Eldorado","Ananas 62 %, ananasjuice og surhetsregulerende middel e330.","Vegan"],
 ["Sun Lolly Smoothie Orange/Mango 180ml","Appelsinjuice fra konsentrat, eplejuice fra konsentrat, bananpuré, , konsentrert ananasjuice, mangopuré, antioksidant: askorbinsyre (e300), naturlig aroma","Vegan"],
 ["Sun Lolly Smoothie Orange/Mango 4x180ml","Appelsinjuice fra konsentrat, eplejuice fra konsentrat, bananpuré, , konsentrert ananasjuice, mangopuré, antioksidant: askorbinsyre (e300), naturlig aroma","Vegan"],
 ["Clear Sparkling Apple Juice (non-alcoholic)","APPLES (99.8%), PRESERVATIVES 202 & 224","Vegan"],
 ["Cloudy Sparkling Apple Juice","APPLES (99.8%), PRESERVATIVES 202 & 224","Vegan"],
 ["Artischocken","artichauts 57%,eau,huile d'olive 5%,sel,vinaigre d'alcool,persil,antioxidant: acide ascorbique,correcteur d'acidité: acide citrique.","Vegan"],
 ["Salmon fillet with skin","Atlantische zalm (VIS)","Not Vegan"],
 ["Zalmfilet","Atlantische zalm (VIS)","Not Vegan"],
 ["El Tony Mate Zero","Aufguss aus Mate 96 % (Wasser, Mate), 3% Zitronensaft aus Zitronensaftkonzentrat, Kohlensäure, 0,1 % Guaranaextrakt Aroma, Süssungsmittel: Acesulfam-K, Sucralose, Cyclamat.","Vegan"],
 ["Guacamole","Avocats décongelés* 93% - oignons* - sel - jus de citron vert* - acidifiant : acide lactique - coriandre* - antioxydant : acide ascorbique - cumin* - paprika* - épaississant : gomme xanthane - ail en poudre* - poudre de piment rouge*.   * Ingrédients issus de l'agriculture biologique","Vegan"],
 ["Puri Pop Popcorn Caramelo","Azúcar de caña orgánica, maíz, aceite de canola, lecitina de canola y sal del Himalaya.","Vegan"],
 ["PURI POP POPCORN CARAMELO","Azúcar de caña orgánica, maíz, aceite de canola, lecitina de canola y sal del Himalaya.","Vegan"],
 ["Australis Barramundi","Barramundi fillets.","Not Vegan"],
 ["Australis barramundi","Barramundi fillets.","Not Vegan"],
 ["Protein Superfood Mix Greens","Bezelye proteini, organik moringa tozu, organik buğday çimi tozu, spirulina tozu, ıspanak tozu, elma kurusu tozu, freeze dry çilek, freeze dry limon tozu, inülin, doğal çilek aroma verici, kıvam arttırıcı (guar gam), stevya","Vegan"],
 ["greens mix","Bezelye proteini, organik moringa tozu, organik buğday çimi tozu, spirulina tozu, ıspanak tozu, elma kurusu tozu, freeze dry çilek, freeze dry limon tozu, inülin, doğal çilek aroma verici, kıvam arttırıcı (guar gam), stevya","Vegan"],
 ["Bison Ribeye Steak","Bison ribeye steak","Not Vegan"],
 ["Bison Strip Loin Steak","Bison strip loin steak","Not Vegan"],
 ["New frontier, all natural bison strip loin steak","Bison strip loin steak","Not Vegan"],
 ["Rooibos Te Økologisk 20pos Confecta","Blader fra rooibos busken (aspalathus linearis)","Vegan"],
 ["Grønn Rooibos Økologisk 20pos Confecta","Blader fra rooibos busken (aspalathus linearis)","Vegan"],
 ["Crunchy peanut butter","Blanched Roasted Peanuts (100%). Made in the UK with non-UK Peanuts.","Vegan"],
 ["Graines express trésor du Maroc","Boulghour précuit* (66%), pois chiches précuits* de France (17%), lentilles précuites* de France (15%), huile de tournesol désodorisée*, sel marin non raffiné de l'Atlantique, jus de citron concentré*, cumin* (0,2%), carvi*, paprika*\n*ingrédients biologiques","Vegan"],
 ["CAFÉ INSTANTÁNEO 100% ARÁBICA COLOMBIANO","Café 100% arábica colombiano.","Vegan"],
 ["Café instantáneo 100% arábica colombiano","Café 100% arábica colombiano.","Vegan"],
 ["Ristretto Espresso","Café molido de tueste natural.","Vegan"],
 ["Intenso Espresso","Café molido de tueste natural.","Vegan"],
 ["Fina Selección Rich Caramel Café Instantáneo Sabor Caramelo","Café y saborizante natural.","Vegan"],
 ["Nescafé Fina Selección Smooth Vanilla","Café y saborizante natural.","Vegan"],

 ["Lindt Mini eggs", "Socker, kakaosmör, helmjölkspulver, kakaomassa, laktose (mjölk), skummjölkspulver, emulgeringsmedel (sojalecithiner), kornekstrakt, arom", "Not Vegan"],
 ["Milk Chocolate", "MJÖLKCHOKLAD Ingredienser: Socker, kakaosmör, helmjölkspulver, kakaomassa&quot;, vasslepulver (av mjölk), smörolja, emulgeringsmedel (solroslecitin), vaniljextrakt.", "Not Vegan"],
 ["CARAMEL CRUNCH", "Mjölkproteiner, fuktighetsbevarande medel (glycerol), kollagenhydrolysat, sötningsmedel (maltitol), polydextros, kakaosmör, helmjölkspulver, sojaprotein, vatten, solrosolja, kakaomassa, majsbitar, salt, aromer, emulgeringsmedel (lecitiner), sötningsmedel (sukralos). Kan innehålla spår av spannmål som innehåller gluten, nötter och jordnötter.", "Not Vegan"],
 ["Protein Bar Peanut Butter", "Mjölkproteiner, sötningsmedel (maltitol), fuktighetsbevarande medel (glycerol), kollagenhydrolysat, sojaprotein, kakaosmör, jordnötssmör, polydextros, vatten, helmjölkspulver, rostade jordnötsbitar, kakaomassa, aromer, salt, emulgeringsmedel (lecitiner), sötningsmedel (sukralos). Kan innehålla spår av spannmål som innehåller gluten och nötter.", "Not Vegan"],
 ["PROPURO Delicatoboll PROTEIN BAR", "MJÖLK, sötningsmedel (maltitol), fuktighetsbevarande medel (glycerol), kollagenpeptider (från nöt), kakaosmör, polydextrossirap (polydextros, vatten), vattenfritt MJÖLK, kakaomassa, kokosflingor (4,6%), HELMJÖLKSPULVER, MANDELPROTEIN, aromer (MJÖLK), fettreducerat kakaopulver, rismjöl, majskli, inulin, salt, emulgeringsmedel/emulgator (SOJA), sötningsmedel (aspartam, acesulfam K), färgämne (sockerkulör; ammoniakprocessen).", "Not Vegan"],
 ["Swedish food", "Vatten, salt, socker. Kan innehålla spår av mjölkprotein, helmjölkspulver.", "Vegan"],
 ["Swedish food", "Vatten, salt, socker, havremjölk.", "Vegan"],
 ["Swedish food", "Vatten, socker, salt, mjölkproteiner.", "Not Vegan"],
 ["Swedish food", "Vatten, socker, salt, helmjölkspulver. Kan innehålla spår av soja.", "Not Vegan"],
 ["Swedish food", "Vatten, salt, socker, växtbaserade mjölkproteiner.", "Needs Verification"],
 ["Swedish food", "Vatten, salt, socker (helmjölkspulver.", "Needs Verification"],
 ["Danish test food", "Vand, salt, sukker. Kan indeholde spor af soja. Indeholder: mælk.", "Not Vegan"],
 ["Danish test food", "Vand, salt, sukker. Kan indeholde spor af soja. Indeholder: æg.", "Not Vegan"],
 ["Danish test food", "Vand, salt, sukker. Kan indeholde spor af mælk.", "Vegan"],
 ["Danish test food", "Vand, salt, sukker. Kan indeholde spor af soja. Indeholder: ukendt.", "Needs Verification"],
 ["Danish test food", "Vand, salt, sukker. Kan indeholde spor af soja. Indeholder: havremælk.", "Needs Verification"],
 ["Danish test food", "Vand, salt, sukker. Kan indeholde spor af soja (Indeholder: mælk.", "Needs Verification"],
 ["Perlenbacher Hefe Weißbier", "Wasser, Weizenmalz, Gerstenmalz, Hopfen, Hopfenextrakt, Hefe", "Vegan"],
 ["Fanta original", "acqua, succo di arancia da concentrato (12%), zucchero, anidride carbonica, acidificante acido citrico, aromi naturali di agrumi, stabilizzante gomma d'acacia, antiossidante acido ascorbico.", "Vegan"],
 ["Sprite", "eau gazéifiée, sucre, acidifiants (E330, E331), arôme, conservateurs (E211, E202), édulcorants (E955, E950)", "Vegan"],
 ["Frutti", "Eau minérale naturelle gazéifiée, sucre, acidifiant : acide citrique, arôme.", "Vegan"],
 ["Soda", "Agua carbonatada, azúcar, colorante: E120, aroma natural.", "Not Vegan"],
 ["Soda", "agua, azúcar, E901, aroma", "Not Vegan"],
 ["Soda", "Water, sugar, natural flavor, milk powder", "Not Vegan"],
 ["Soda", "Water, sugar, natural flavor. May contain milk.", "Vegan"],
 ["Soda", "Water, sugar, natural flavor, unknown powder", "Needs Verification"],
 ["Soda", "Water, sugar, natural flavor, preservative (potassium sorbate", "Needs Verification"],
 ["Soda", "Water, sugar, natural flavor, e9999", "Needs Verification"],
 ["Soda", "Agua carbonatada, azúcar, edulcorante: ciclamato de", "Needs Verification"],
 ["Energy drink", "caffeine, taurine", "Needs Verification"],
 ["Jugo de Fruta Orgánico Pura Manzana Mango", "Jugo de naranja concentrado, agua.", "Needs Verification"],
 ["Soda", "Agua, azúcar, taurina, aroma natural", "Vegan"],
 ["Soda", "Agua, azúcar, vitamina D3, aroma natural", "Vegan"],
 ["Pain complet", "Farine de _blé_*,eau,levure,levain de _seigle_ dévitalisé déshydraté*,sel de Guérande,_gluten_ de blé_,antioxydant :acide ascorbique.\nPeut contenir:_fruits à coque_,sésame,_lait_,_œufs_.\n*Ingrédients issus de l'Agriculture Biologique.", "Vegan"],
 ["Instant Noodles", "Wheat Flour (70%) (Gluten), Vegetable Oil (Palm Fruit with Antioxidant TBHQ (E319)), Chicken\nSeasoning [Maize Flour*, Flavouring (Chicken), Maltodextrin, Salt, Sugar, Potassium Chloride (E508), Flavour Enhancers (MSG (E621), Disodium Inosinate (E631), Disodium Guanylate (E627)),\nAnticaking Agents (Calcium Phosphate (E341), Silicon Dioxide (E551), Aidity Requlator (Citric Acid (E330)), Yeast Extract, Colourants (Caramel Colour (E150), Curcurmin (E100)), Herbs and\nSpices, Vegetable Fat (Palm Fruit with Antioxidant TBHQ (E319))], Salt, Potassium Chloride (E508),\nBaking Powder, Stabilizers (Sodium Polyphosphate (E452), Sodium Carbonate (E500), Potassium\nCarbonate (ES01)), Thickener (Guar Gum (E412)), Vitamins (Vitamin B1, B2, B3, 86).\nCortains Allergens: Gluten (Wheat) and Celery. May Contain Traces of Milk Protein.\n*May Contain GMO.", "Needs Verification"],
 ["Sandwich-Toast", "Peut contenir des traces de soja, de moutarde, de lait de lupin Pšeničný chléb Složení:65% pšeničná mouka, pitná voda, řepkový olej, cukr, kvasnice, jedlá sůl, regulátor kyselosti octan sodný, fazolová mouka. Může obsahovat stopy sóji, hořčice, mléka a vlčího bobu. Bo", "Needs Verification"],
 ["Bison Jerky", "Bison, water, salt", "Not Vegan"],
 ["Buffalo Jerky", "Buffalo, sugar, water, soy sauce (water, wheat, soybeans, salt), spices", "Not Vegan"],
 ["Salmon fillets", "99% Lachs, Speisesalz, Buchenholzrauch.", "Not Vegan"],
 ["Jamon Serrano", "Jamón de cerdo, sal, dextrosa", "Not Vegan"],
 ["Pork Sticks", "Lomo de cerdo, sal, pimienta negra", "Not Vegan"],
 ["Duck Jerky", "Duck breast, glycerin, salt", "Not Vegan"],
 ["Chicken patties", "Ground chicken, water, salt", "Not Vegan"],
 ["Turkey breast", "Turkey breast, water, salt", "Not Vegan"],
 ["Chicken fritters", "Boneless skinless chicken breast with rib meat, wheat flour, water", "Not Vegan"],
 ["Saumon", "Saumon atlantique (Salmo salar) 97%, sel 3%.", "Not Vegan"],
 ["Rice", "Rice, water, salt. May contain chicken or beef.", "Vegan"],
 ["Plant milk", "Oat milk, salt, water. May contain traces of milk.", "Vegan"],
 ["Buffalo sauce", "Water, vinegar, cayenne pepper, salt, garlic, natural flavors", "Vegan"],
 ["Chicken flavor crackers", "Wheat flour, water, salt, natural flavors", "Vegan"],
 ["Plant-based chicken", "Soy protein, water, vegetable oil, salt", "Vegan"],
 ["Bison-flavored chips", "Potatoes, sunflower oil, natural flavors, salt", "Vegan"],
 ["Knabbernossi Wrap", "Brühwurst (57 %): [Rindfleisch, Schweinefleisch, Schweinespeck, Nitritpökelsalz (Speisesalz, Konservierungsstoff: Natriumnitrit), Geschmacksverstärker: Mononatriumglutamat, Dextrose, Gewürze, Stabilisator: Polyphosphate, Gewürzextrakte, Antioxidationsmittel: Ascorbinsäure, Rauch], Fladenbrot (43 %): [Weizenmehl, Wasser, Feuchthaltemittel: Glycerin, Rapsöl, Speisesalz jodiert (Speisesalz, Kaliumiodat), Dextrose, Weizengluten, Milcheiweiß, Backtriebmittel: Natriumcarbonat, Säureregulator: Citronensäure, Stabilisator: Guarkernmehl, Natrium-Carboxymethylcellulose, Emulgator: Mono - und Diglyceride von Speisefettsäuren, Konservierungsstoffe: Kaliumsorbat, Calciumpropionat].", "Not Vegan"],
 ["Premium Ice Cream", "MILK, CREAM, SUGAR, CORN SYRUP, WHEY, NONFAT MILK, MONO - AND DIGLYCERIDES, VANILLA, GUAR GUM, VANILLA BEAN, CARRAGEENAN. WAFERS INGREDIENTS: BLEACHED WHEAT FLOUR, SUGAR, CARAMEL COLOR, DEXTROSE, PALM OIL, CORN FLOUR, COCOA, HIGH FRUCTOSE CORN SYRUP, BAKING SODA, MODIFIED CORN STARCH, SALT, MONO - AND DIGLYCERIDES, SOY LECITHIN.", "Not Vegan"],
 ["Ice Cream Sandwiches", "MILKFAT AND NONFAT MILK, HIGH FRUCTOSE CORN SYRUP, CORN SYRUP, BUTTERMILK, SUGAR, WHEY, MONO-AND DIGLYCERIDES, GUAR GUM, XANTHAN GUM, POLYSORBATE 80, ARTIFICIAL FLAVOR, LOCUST BEAN GUM, CARRAGEENAN. WAFER INGREDIENTS: BLEACHED WHEAT FLOUR, SUGAR, CARAMEL COLOR, DEXTROSE, PALM OIL, CORN FLOUR, COCOA, HIGH FRUCTOSE CORN SYRUP , CORN SYRUP, MODIFIED CORN STARCH, BAKING SODA, SALT, MONO-AND DIGLYCERIDES, SOY LECITHIN.", "Not Vegan"],
 ["Ice Cream Sandwiches", "MILKFAT AND NONFAT MILK, HIGH FRUCTOSE CORN SYRUP, CORN SYRUP, BUTTERMILK, SUGAR, WHEY, MONO - AND DIGLYCERIDES, GUAR GUM, XANTHAN GUM, POLYSORBATE 80, ARTIFICIAL FLAVOR, LOCUST BEAN GUM, CARRAGEENAN. WAFER INGREDIENTS: BLEACHED WHEAT FLOUR, SUGAR, CARAMEL COLOR, DEXTROSE, PALM OIL, CORN FLOUR, COCOA, HIGH FRUCTOSE CORN SYRUP, MODIFIED CORN STARCH, BAKING SODA, SALT, MONO - AND DIGLYCERIDES, SOY LECITHIN.", "Not Vegan"],
 ["3 Riesen Germknödel", "Kartoffeln 50 %, Wiener West 19 % [Schweinefleisch, Speck Rindfleisch, Nitritelsalz (Kochsalz, Konservierungsstoff: Natriumnitrit), Gewürze, Knoblauch, Stabilisator: Diphosphate, Dextrose Antioxidationsmittel: Ascorbinsäure; Rauch]; Weizengrieß, Weizenmehl, Schweinefleisch, Schweine speck geselcht (Schweinespeck, Speisesalz jodiert (Speisesalz, Kaliumiodid), Rauch), Valle, Speisesalz jodiert (Speisesalz, Kaliumiodid), Petersilie, Knoblauch, Kräuter, Gewürze, Gewürzextrakt. Zubereitung: Die noch tiefgekühlten Knöde gesalzenem Wasser einmal aufkochen und dann 25 Minuten köcheln lassen, anschließend 2 Minuten fasten lassen. Kühlkette einhalten. Die tiefgekühlten Knödel nicht mit anderen Lebensmitteln in Konta bringen. Geschirr und Hände gründlich reinigen. Vor dem Verzehr ducherhitzen!", "Not Vegan"],
 ["Pork Sausage", "Schweinefleisch, Trinkwasser, Schweinespeck, Speisesalz, Gewürze, Emulgator: Mono - und Diglyceride von Speisefettsäuren; Erbseneiweiß, Säureregulator: Natriumdiacetat, Natriumcitrat; Dextrose, Maltodextrin, Stabilisator: Diphosphat; Würze, Kräuter; Antoxidationsmittel: Ascorbinsäure, Gewürzextrakte; Schweinedarm", "Not Vegan"],
 ["Rainbow Pencils", "cukr, pšeničná mouka, glukózový sirup, hroznová šťáva z koncentrátu 15 %, rostlinné oleje (kokosový, bambucký), regulátory kyselosti (kyselina citronová, citronany sodné), zvlhčující látka (glycerol), aroma, želatina, emulgátor (mono - a diglyceridy mastných kyselin), barviva (kurkumin, měďnaté komplexy chlorofylů a chlorofylínů), koncentrát šťávy černé mrkve, rostlinné koncentráty (ibišek, mrkev), leštící látka (šelak)", "Not Vegan"],
 ["BELGAS", "_Wheat_ flour, sugar, vegetable fat and oils (palm, sunflower), _whey_ powder, starch, emulsifier: sunflower lecithin, mono-and diglycerides of fatty acids; _whey_ powder partially demineralised, salt, flavouring (contains _milk_), raising agents: sodium bicarbonate, cream of tartar; antioxidants: tocopherol-rich extract, ascorbyl palmitate, ascorbic acid; acid: citric acid, preservative: sorbic acid, colour: beta carotene.", "Not Vegan"],
 ["Protein layer white chocolate salty almond Flavour", "32% weiße Schokolade mit Süßungsmittel (Süßungsmittel: Maltit, Kakaobute, Vollmilchpulver, Emulgator: Sojalecithine, natürliches Aroma), Milcheiweiß, Kollagenhydrolysat, Feuchthaltemite Glycerin, Füllstoff: Polydextrose, 5% Mandelstückchen, Wasser, 3,5% kakaohaltige Soja Crispies (Sojaproteinisolat, lakao, Tapiokastärke), Palmfett, Milchschokolade mit Süßungsmittel (Süßungsmittel: Maltit, Kakaobutter, Vollmilchpulver Kakaomasse, Emulgator: Sojalecithine, natürliches Aroma), fettarmes Kakaopulver, Aroma, Salz, Süßungsmittel: Sucralose.", "Not Vegan"],
 ["Corny Protein Banane Vanille ohne Zuckerzusatz", "Süßungsmittel Maltitsirup, Weizenprotein-Crispies 28 % (Weizenprotein, Weizenmehl), Palmöl, Vollkornhaferflocken 6 %, geröstete Erdnüsse, Milcheiweiß, Bananenchips (Banane 3,8 %, Kokosöl), Süßungsmittel Maltit, Kokosöl, Feuchthaltemittel Glycerin, natürliches Aroma, Salz, Emulgator Lecithine, natürliches Bourbonvanille-Aroma (enthält Milchbestandteile). Kann Schalenfrüchte enthalten.", "Not Vegan"],
 ["PROTEIN BAR DELUXE chocolate peanut butter", "Milchschokoladenkuvertüre mit Süßungsmitteln (22%) [Süßungsmittel (Maltit), Kakaobutter, Vollmilchpulver, Kakaomasse, Emulgator (Sojalecithine), Aroma], Kollagenhydrolysat, Milcheiweiß (Calciumcaseinat, Molkeneiweißisolat), Feuchthaltemittel (Glycerin), Wasser, Süßungsmittel (Sorbit, Sucralose), Sojacrispies (Sojaeiweiß, Stärke, Salz), pflanzliche Öle (Kokos, Raps), Sojaeiweiß, Dextrin (Weizen), Erdnussmehl (2%), Erdnussmark (1%), Magermilchpulver, Aromen, Emulgator (Sojalecithine, Mono - und Diglyceride von Speisefettsäuren), Salz, Säureregulator (Natriumcitrate)", "Not Vegan"],
 ["Creamy proteinbar", "Maltitschokoladenüberzug, Süßungsmittel: Maltit, Kakaobutter, Vollmilchpulver, Emulgator: Lecithine, natürliches Vanille-Aroma, Glycerin, Kollagenhydrolysat, Polydextrose, Wasser, Crispies (Milcheiweiß, Kartoffelstärke, fettarmes Kakaopulver, Tetramalt, Kakaopulver, Säuerungsmittel: Ammoniumcarbonate, Kaliumcarbonate, Natriumcarbonate), Aromen, Süßungsmittel: Sucralose", "Not Vegan"],
 ["Protein Riegel mit Crunchy-Brownie- & Cream-Geschmack", "Maltit-MILCHSCHOKOLADE 20% (Süßungsmittel: Maltit; Kakaobutter, VOLLMILCHPULVER, Kakaomasse, Emulgator: SOJALECITHINE; Aromen), MILCHEIWEIß, Füllstoff: Polydextrose; Süßungsmittel: Erythrit, Maltit, Sucralose;Feuchthaltemittel: Glycerin; Kollagenhydrolysat, Sonnenblumenöl, Kakaobutter, kakaohaltige SOJAEIWEIß-Crispies 2,5% (SOJAEIWEIß, fettarmer Kakao, Tapiokastärke),  fettarmer Kakao, VOLLMILCHPULVER, SOJAÖL, Aromen, Speisesalz, Emulgator: kakaohaltige SOJALECITHINE; natürliches Vanillearoma.", "Not Vegan"],
 ["Protein Riegel Lemon-Cheesecake", "MILCHEIWEIß, weiße Maltit-Schokolade 21% (Süßungsmittel: Maltit; Kakaobutter¹, VOLLMILCHPULVER, Emulgator: SOJALECITHINE; natürliches Aroma), Kollagenhydrolysat, Feuchthaltemittel: Glycerin; Füllstoff: Polydextrose; Wasser, Süßungsmittel: Maltit, Xylit, Sucralose; SOJAÖL, Palmöl, Speisesalz, Säuerungsmittel: Citronensäure; Emulgator: SOJALECITHINE; Aroma, Farbstoff: Beta-Carotin", "Not Vegan"],
 ["well Mix peanut Caramel flavour", "30 % Vollmilch - schokolade mit Süßungsmittel [Süßungsmittel (Maltit), Kakaobutter, Vollmilchpulver, Kakaomasse, Emulgator (Lecithine), Aroma], Milcheiweiß, Feuchthaltemitte (Glycerin), Kollagenhydrolysat, 8,5 % gehackte und geröstete Erdnüsse, Süßungsmittel (Maltit), Sojaprotein, Vollmilchpulver, Tapiokastärke, Kakaopulver, Palmfett, Kakaobutter, Emulgator (Lecithine), Farbstoff (Zuckerkulör), Aroma, Salz, Süßungsmittel (Sucralose).", "Not Vegan"],
 ["Premium High Protein Riegel", "MILCHEIWEIß (CALCIUM CASEINAT, MOLKENPROTEINISOLAT), SOJAPROTEINISOLAT, FEUCHTHALTEMITTEL (GLYCERIN), KOLLAGENHYDROLYSAT (RIND), WASSER, SÜßUNGSMITTEL (MALTIT), KAKAOBUTTER, VOLLMILCHPULVER, KAKAOMASSE, NATÜRLICHES AROMA, TAPIOKA STÄRKE, SALZ, EMULGATOR (LECITHINE (SOJA)), NATÜRLICHES VANILLEÁROMA", "Not Vegan"],
 ["BIG BLOCK Vanille", "Milcheiweiß Rinderkollagenhydrolysat, Feuchthaltemittelt Glycerin; 12% Maltit-milchschokolade (Süßungsmittet: Maltit, Kakaobutter, Vollmilchpulver, Kakaomasse, Emulgator: Sojalecilhine, Aroma), Sojaeiweißisolat, Wasser, Palmfett, Aroma, Stabilisator: Cellulose-Gel; Süßungsmittel: Sucralose; Farbstoff: Carotin.", "Not Vegan"],
 ["Crispy proteinbar cookie dough", "Vollmilchschokolade mit Süßungsmittel (Süßungsmittel Maltit, Kakaobutter Vollmilchpulver, Kakaomasse, Emulgator Lecithin, natürliches Aroma), Milcheiweiß, Sojaprotein, Feuchthaltemittel pflanzliches Glycerin, Süßungsmittel Maltit, Steviolglycoside; Wasser, natürliches Aroma, Kakaobutter, Vollmilchpulver, Sonnenblumenöl, fettarmes Kakaopulver, Tapiokastärke, Emulgator Lecithin, Salz.", "Not Vegan"],
 ["CRUNCHY PROTEIN BAR", "20,0% weiße Schokolade mit Süßungsmittel (Süßungsmittel: Maltit, Kakaobutter**, Vollmilchpulver, Emulgator: Lecithine, natürliches Aroma), milcheiweiß, Feuchthaltemittel: Glycerin, Kollagenhydrolysat (Rind), Sußungsmittel: Maltitsirup, 7,0% sojaeiweiß-Crispies (sojaeiweiß-Isolat, Reisgrieß, Sojamehl, Speisesalz), Reisstärke, Sonnenblumenöl, Füllstoff: Polydextrose, Aroma, Kokosnussöl ganz gehärtet, Emulgator: Lecithine, Speisesalz, Antioxidationsmittel: Alpha-Tocopherol, Rapsöl, Säuerungsmittel: Citronensäure, Süßungsmittel: Sucralose. **Rainforest Alliance-zertifiziert. Mehr unter ra.org", "Not Vegan"],
 ["CARAMEL CRUNCH PROTEIN BAR", "Milcheiweiß, Kollagen-Hydrolysat, Feuchthaltemittel (Glycerin), Süßungsmittel (Maltit), Polydextrose, Kakaobutter, Vollmilchpulver, Sojaprotein, Wasser, Sonnenblumenöl, Kakaomasse, Maisstücken, Salz, Aromen, Emulator, Süßungsmittel (Sucralose)", "Not Vegan"],
 ["Zachte Bun Gezond Ham", "TARWEbloem, gekookt Ei (16%), komkommer, tomaat, water, varkensvlees (6%), ijsbergsla, gist, augurk, Eigeel, geïnactiveerd desem, MELK (gepasteuriseerd) (&lt;1%), plantaardige olie(raapzaad, palm, zonnebloem), enzym(alfa-amylase (TARWE)), kaliumjodide, antiklontermiddel(natriumferrocyanide), meelverbeteraar(ascorbinezuur), suiker, TARWEgluten, zuursel, aardappelzetmeel, azijn, plantaardig stremsel, aroma, kleurstof (carotenen), emulgator(calciumstearoyl-2-lactylaat, mono - en diglyceride van vetzuren (SOJA)), glucosestroop (gedroogd), stabilisator(trifosfaten), zout, conserveermiddel(natriumnitriet, kaliumsorbaat, natriumbenzoaat), SOJAbloem, zetmeel (gemodificeerd)(SULFIET), aroma(boter), kruiden en specerijen(mierikswortel (SULFIET)), varkenseiwit, dextrose, gist (gedroogd), ui, dierlijk eiwit, enzym preparaat (enzym, natriumchloride), verdikkingsmiddel (guargom, xanthaangom), antioxidant (calciumdinatrium-ethyleendiaminetetra-acetaat, natriumascorbaat, ascorbinezuur, natriumcitraten), rookaroma, geleermiddel (geleermiddel)*= van biologische oorsprong", "Not Vegan"],
 ["Peanut Milk Chocolate Salted Caramel Flavour", "melkchocolade met zoetstoffen (maltitol, cacaoboter, volle melkpoeder, cacaomassa, emulgator: lecithinen, natuurlijk vanille-aroma), melkeiwitten, collageen hydrolysaat, bevochtigingsmiddel: glycerol, water, gebrande pinda, soja, polydextrose, palmvet, witte chocolade met zoetstoffen (maltitol, cacaoboter, volle melkpoeder, emulgator: lecithinen, natuurlijk vanille-aroma), zeezout, aroma (bevat pinda's), natuurlijke aroma", "Not Vegan"],
 ["Protein Peanuts Peanut-Caramel", "Maltit - MILCHSCHOKOLADE 22,5% (Süßungsmittel: Maltit; Kakaobutter¹, VOLLMILCHPULVER, Kakaomasse¹, Emulgator: SOJALECITHINE; Aromen), MILCHEIWEISS, Kollagenhydrolysat, Füllstoff: Polydextrose; ERDNÜSSE 10,4%, Feuchthaltemittel: Glycerin: SOJAEIWEISS, SOJAÖL, Süßungsmittel: Xylit, Sucralose; Aromen, Speisesalz, Sonnenblumenöl, Emulgator: SOJALECITHINE. Kakao: 30% mindestens in der Maltit – Milchschokolade", "Not Vegan"],
 ["PROTEIN 33% SALTED CARAMEL", "30 % Vollmilch - schokolade mit Süßungsmittel [Süßungsmittel (Maltit), Kakaobutter, Vollmilchpulver, Kakaomasse, Emulgator (Lecithine), Aroma), Feuchthaltemittel (Glycerin), Milcheiweiß, Kollagenhydrolysat, Süßungsmittel (Maltit und Sucralose), Soja - protein-Crispies (Sojaprotein, Reisgrieß, Sojamehl, Salz), Reismehl, Sojaprotein, Kakaobutter, Palmfett, Vollmilchpulver, Salz, Kakaopulver, Emulgator (Lecithine), Aroma.", "Not Vegan"],
 ["Soft Cookie", "18 % Weizeneiweiß Süßungsmittel: Maltit, Maltitsirup; Feuchthaltemittel: Polydextrose, Glycerin; 11% hydrolysiertes Erbsenprotein, Sonnenblumenöl, Weizenmehl, 5% Mandeln gehackt, 5% Schokolade mit Süßungsmitteln (Süßungsmittel: Maltit; Kalabutter*, Vollmilchpulver, Emulgator: Lecithine; Batches Vanille Aroma), Emulgator: Lecithine; Stabilisator: Arabicum; Aroma, Backtriebmittel: Ammoniumbicarbona Soft, saft feinen Ge Mit wenig für Genieß", "Not Vegan"],
 ["Protein Bar Dark Cookie", "Vollmilchschokolade mit Süssungsmittel (20%) (Süssungsmittel Maltit, Kakaobutter, Vollmilchpulver, Kakaomasse, Emulgator Lecithine [Soja]. Vanille-Extrakt). Milc - protein, Süssungsmittel Maltit, Kollagenhydrolysat, Feuchthaltemittel (Glycerin), Kakaopulver, Erbsenprotein-Isolat, Kakaobutter, pflanzliche Fette (Sonnenblumen, Raps, Shea), Starle (Mais, Kartoffel), Weizenmehl, Haselnüsse (1,4%), Aroma, Emulgator (Lecithine), Süssungsmittel (Sucralose, Isomalt, Erythrit), Oligofruktose, Backtriebmittel (Natriumhydrogencarb nat), Salz", "Not Vegan"],
 ["ahead low sugar soft cookie double chocolate", "Weizenmehl, Palmöl*,  Süßungsmittel(Maltit, Sorbitsirup), Kakaomasse, Kakaobutter, Oligofruose Weizendextrine, fettreduziertes Kakaopulver, Volleipulver, Feuchthaltemittel (Glycerin), modifizierte Maistärke, Magermilchpulver, Backtriebmittel, Salz, Emulgatoren (Sojalecithin, Sorbitantristearat), Aromen", "Not Vegan"],
 ["Proteinriegel mit Milchschokoladen Keks Geschmack", "Milchschokolade mit Süßungsmitteln (Süßungsmittel: Maltit; Kakaobutter, VOLLMILCHPULVER, Kakaomasse, Emulgator: Lecithine [enthält SOJA]; natürliches Vanille-Aroma), Kollagenhydrolysat, Cremefüllung mit Nougatgeschmack mit Süßungsmitteln (Süßungsmittel: Maltit; Sheabutter, HASELNÜSSE, fettarmes Kakaopulver, MAGERMILCHPULVER, Rapsöl, Emulgator: Lecithine [enthält SOJA]), CALCIUMCASEINAT, Feuchthaltemittel: Glycerin; kakaohaltige Mürbegebäckstückchen mit Süßungsmitteln (WEIZENMEHL, Süßungsmittel: Maltit; Kokosfett, fettarmes Kakaopulver, Reismehl, Backtriebmittel: Ammoniumcarbonate, Natriumcarbonate; Speisesalz, natürliches Aroma), Wasser, MOLKENPROTEINISOLAT, fettarmes Kakaopulver alkalisiert, Rapsöl, natürliches Aroma, Speisesalz, Emulgator: Lecithine (enthält SOJA); Süßungsmittel: Sucralose", "Not Vegan"],
 ["Mars Minimix repen uitdeelzak", "TWIX - Ingrediënten: suiker, glucosestroop, TARWEMEEL, palmvet, magere MELKPOEDER, cacaoboter, cacaomassa, weipermeaat (MELK), botervet (MELK), magere cacao poeder, zout, emulgator (SOJALECITHINE), rijsmiddel (E500), aroma. (Kan bevatten: NOTEN, andere GLUTEN bevattende granen). # MILKY WAY - Ingrediënten: suiker, glucosestroop, magere MELKPOEDER, cacaoboter, cacaomassa, zonnebloemolie, weipermeaat (MELK), botervet (MELK), GERSTEMOUTEXTRACT, palmvet, zout, KIPPENEI-EIWITPOEDER, emulgator (SOJALECITHINE). (Kan bevatten: PINDA'S, NOTEN). # SNICKERS - Ingrediënten: suiker, glucosestroop, PINDA'S, magere MELKPOEDER, cacaoboter, cacaomassa, weipermeaat (MELK), zonnebloemolie, botervet (MELK), palmvet, zout, emulgator (SOJALECITHINE), KIPPENEI-EIWITPOEDER. (Kan bevatten: NOTEN). # MARS - Ingrediënten: suiker, glucosestroop, magere MELKPOEDER, cacaoboter, cacaomassa, zonnebloemolie, weipermeaat (MELK), palmvet, magere cacao poeder, botervet (MELK), GERSTEMOUTEXTRACT, zout, emulgator (SOJALECITHINE), KIPPENEI-EIWITPOEDER. (Kan bevatten: PINDA'S, NOTEN). # BOUNTY - Ingrediënten: suiker, kokos, glucosestroop, cacaoboter, cacaomassa, magere MELKPOEDER, weipermeaat (MELK), emulgatoren (E471, SOJALECITHINE), botervet (MELK), bevochtigingsmiddel (glycerol), palmvet, zout. Allergie-informatie Bevat: Melk, Gerst, Glutenbevattende Granen, Eieren, Soja, Pinda's, Tarwe Kan bevatten: Noten", "Not Vegan"],
 ["Lotus Mini frangipane bel", "Ingrediënten: Suiker, TARWEbloem, plantaardige oliën (palmolie van duurzame en gecertificeerde plantages, raapolie), scharrelEIEREN, stabilisator (glycerol, sorbitol), abrikozenpulp 4%, glucose-fructosestroop, gemodificeerd zetmeel, magere MELKpoeder, zout, rijsmiddel (dinatriumdifosfaat, natriumwaterstofcarbonaat), natuurlijk aroma, TARWEzetmeel, geleermiddel (pectine, carrageen), verdikkingsmiddel (xanthaangom, johannesbroodpitmeel), voedingszuur (citroenzuur), emulgator (SOJAlecithine) Allergie-informatie Bevat: Eieren, Melk, Soja, Tarwe, Glutenbevattende Granen", "Not Vegan"],
 ["Stocki Pack", "99% kartoffeln¹ (schweiz), emulgator (mono - und diglyceride von speisefettsäuren), magermilchpulver, antioxidationsmittel (natriumascorbat, ascorbylpalmitat), gewürzextrakt, stabilisator (citronensäure, diphosphate).\n¹aus nachhalting angebauten kartoffeln.", "Not Vegan"],
 ["B’tween gezouten karamel", "Glucosestroop, granencrispies (tarwemeel, suiker, maismeel, rijstmeel, gerstmoutextract, zout, karamelsuikerstroop), melkchocolade 20% (suiker, cacaomassa*, cacaoboter*, magere melkpoeder, melkvet, emulgator (ammoniumfosfatiden, polyglycerolpolyricinoleaat)), volkoren graanvlokken 9% (tarwe, haver), kokosvet, karamelpoeder 5% (weipoeder, maltodextrine, palmolie, suiker, karamelsuikerstroop), cornflakes (mais, zout, gerstmoutextract), glucose-fructosestroop, stabilisator (glycerol), zeezout (&lt;1%), natuurlijk aroma, emulgator (lecithinen).", "Not Vegan"],
 ["Btween", "Zoetstof (maltitolstroop), volkoren TARWEcrispies (volkoren TARWEmeel 27%, TARWEGLUTEN, GERSTmoutextract), geroosterde PINDA’s 10%, oligofructose, volkoren graanvlokken (TARWE 5%, GERST 5%), volle MELKchocolade met zoetstoﬀen 9% (zoetstof (maltitol), cacaoboter**, volle MELKpoeder, cacaomassa**, emulgator (ammoniumfosfatiden, polyglycerolpolyricinoleaat)), PINDApasta 4%, kokosolie, stabilisator (glycerol), zout, cacaopoeder met verminderd vetgehalte**, natuurlijk aroma, emulgator (lecithinen). Kan andere NOTEN bevatten.", "Not Vegan"],
 ["HiPRO", "Proteïnen (melk), glucosestroop, melkchocolade (20%) (suiker, cacaoboter, volle melkpoeder, cacaomassa, emulgator (sojalecithine), aroma), vochtigheidsgraad (glycerol), suiker, fructose, palmvet, magere melkpoeder, cacaopoeder, emulgator (sojalecithine), aroma, zout.", "Not Vegan"],
 ["Cabanossi", "Schweine - und Rindfleisch, Speck, Speisesalz, Gewürze, Dextrose, Zucker, Würze, Knoblauch, Antioxidationsmittel: Ascorbinsäure; Stabilisator: Diphosphate; Konservierungsstoff: Natriumnitrit; natürliche Aromen, Rinderkollagendarm, Buchenholzrauch. Kann Spuren von Senf und Sellerie enthalten.", "Not Vegan"],
 ["Chef Select Curry bratwurst", "55% Rostbratwurst (81% Schweinefleisch, Trinkwasser, Speisesalz, Gewürze, Dextrose, Gewürzextrakte, Stabilisator: Diphosphate; Antioxidationsmittel: Ascorbinsäure), 44,5% Currysauce (Tomatenmark doppelt konzentriert, Zucker, modifizierte Wachsmaisstärke, Speisesalz, Curry, Branntweinessig, Verdickungsmittel: Johannisbrotkernmehl), 0,5% Currypulver.", "Not Vegan"],
 ["Tortilla Nacho Cheese", "Sastojci: 74 % kukuruzno brašno, 20% suncokretovo ulje, slatka surutka u prahu, kuhinjska so, arome (sadrže mleko), pavlaka u prahu, 0,4% sir u prahu, šećer, paradajz u prahu, crni luk u prahu, mlaćenica u prahu, kalijum-hlorid, maltodekstrin, dekstroza, kiseline: mlečna kiselina, limunska kiselina; boja: karamel amonijačni; amonijum-hlorid, začini. Bez glutena.", "Not Vegan"],
 ["Kokos Spritzgebäck", "DAT Kokosspritzgebäck mit Milchschokolade und Kokosraspel Zutaten: Weizenmehl, pflanzliches Fett (Palm), Milchschokolade 19% (Zucker, Vollmilch - pulver, Kakaobutter, Kakaomasse, Emulgator: Lecithine; natürliches Aroma), Kokosraspel 13%, Zucker, Invertzuckersirup, Weizenstärke, Speisesalz, Volleipulver*, natürliches Aroma, Backtriebmittel: Ammoniumcarbonate, Natrium - carbonate. *Eier aus Bodenhaltung. Kann Spuren von Mandeln und anderen Schalenfrüchten enthalten. Trocken lagern und vor Wärme schützen. Mindestens haltbar bis: siehe Seitenlasche.", "Not Vegan"],
 ["Tortellini viande", "_Hartweizengrieß_, Wasser, 11% Fleisch (6,5% Rind 4,5% Schwein), _Vollei_*, _Weizenmehl_, Tomatenmark doppelt konzentriert, 1,3% Rotwein (enthält _Sulfit_), jodiertes Speisesalz (Speisesalz, Kaliumiodat), natürliches Aroma, Karotten, Zwiebeln geröstet (Zwiebeln, Rapsöl), Gewürze, Sonnenblumenöl, Kräuter\r\n*von Eiern aus Bodenhaltung", "Not Vegan"],
 ["Hähnchenbrustsalat, Mit Früchten", "36% Hähnchenbrustfleisch, 15% Ananas , Wasser, Rapsöl, 8% Sellerie, Zucker, 3% Mandarinen, Stärke, Hühnereigelb*, Branntweinessig, Säuerungsmittel: Essigsäure, Citronensäure; Säurere - gulator: Natriumacetate; Speisesalz, Senfsaat, Verdickungsmittel: Guarkernmehl, Johannisbrotkernmehl; natürliches Aroma (enthält Ei), Gewürz. *von Eiern aus Bodenhaltung. Dieses Produkt ist gluten - und laktosefrei.", "Not Vegan"],
 ["St. Galler Bärenkäse, Kräftig-aromatisch", "Rohmilch, Speisesalz, tierisches Lab, Käsereikulturen.", "Not Vegan"],
 ["Vanilla Ice Cream", "Mleko odtłuszczone, woda, zagęszczona serwatka (z mleka), syrop glukozowo-fruktozowy, cukier, tłuszcze roślinne (kokosowy, palmowy) w zmiennych proporcjach, emulgator: mono - i diglicerydy kwasów tłuszczowych; stabilizatory: guma guar, mączka chleba świętojańskiego; barwnik: annato norbiksyna; 0,05 % mielona wyekstrahowana laska wanilii, aromaty", "Not Vegan"],
 ["Formaggio fresco aromatizzati", "Mleko pasteryzowane, sól, podpuszczka cielęca, substancja konserwująca: sorbinian potasu; papryczka chilli, natka pietruszki.", "Not Vegan"],
 ["Grated Grana Padano Pdo", "Rohmilch, Speisesalz, tierisches Lab, Konservierungsstoff: Lysozym (aus Ei)", "Not Vegan"],
 ["Borscht", "Wasser, 11% Weißkohl, 10% Schweinefleisch gegart (Schweinefleisch, Speisesalz, Stabilisator: Natriumnitrit), Tomatenmark, 8,5% Kartoffeln, 8,5% Weinsauerkraut (90% Weißkohl, Wein, Speisesalz), 4,5% Karotten, 3,5% Rote Bete, 3% Zwiebeln, Rote-Bete-Saftkonzentrat, Rapsöl, modifizierte Stärke, Speisesalz, Gewürze (enthält _Sellerie_, _Senf_), hydrolysiertes Pflanzeneiweiß, Zitronensaftkonzentrat, Verdickungsmittel: Guarkernmehl; Zucker, Karottensaftkonzentrat, _Hühnereieiweiß_, _Magermilchpulver_, _Weizenmehl_", "Not Vegan"],
 ["Cappuccino", "sladka sirotka v prahu, maltodekstrin, 18% instant kava, kokosova maščoba, posneto mleko v prahu, arome, jedilna sol, stabilizator: natrijev fosfat", "Not Vegan"],
 ["Gouda Holland Extra Alt", "Käsereimilch, Speisesalz, Säuerungskulturen, mikrobielles Lab.", "Not Vegan"],
 ["Waffelmischung", "Pflanzliche Fette (Palm, Kokos, in veränderlichen Gewichtsanteilen), Weizenmehl, Traubenzucker, Zucker, Kakaomasse, Kakaobutter, fettarmes Kakaopulver, Weizenstärke, Milchzucker, Hühnervolleipulver, Speisesalz, Emulgator (Lecithine (Soja)), Zimt, Gerstenmalzextrakt, natürliches Aroma, Backtriebmittel (Natriumcarbonate).", "Not Vegan"],
 ["Duo cookie cream", "Zucker, Pflanzliche Öle (Raps, Palm), Keksstückchen (_Weizenmehl_, Zucker, Margarine (Palmfett, Wasser, Rapsol, Säuerungsmittel (Citronensäure)), Glukosesirup, Backtriebmittel (Natriumcarbonate), Meersalz, Zimt), fettarmes Kakaopulver 4,6%, _Süßmolkenpulver_, Emulgator lecithine), _Laktose_, _Magermilchpulver_ &lt;1%, Dextrose _Milchfetterzeugnis_ &lt;1%, _Haselnüsse_", "Not Vegan"],
 ["Gouda 48%", "pro 100 g\nhe\n1293526-H4526\nUnter Schutzatmosphäre verpackt.\nLab, Reifungskulturen.\nZutaten: Käsereimilch, Speisesalz, mikrobielles\nGouda, 48 % Fett i. Tr.", "Not Vegan"],
 ["Karamel crisps", "Weizenvollkornmehl 38%, Zucker, Weizen - mehl 14%, Reismehl 12%, fettarmes Kakaopulver, 4,9%, Glukosesirup, gezuckertes karamellisiertes Kondensmilcherzeugnis 1,8% (Vollmilch, Zucker), Sonnenblumenöl, Karamellzuckersirup 0,7%, Stabilisa - tor (Calciumcarbonat), Speisesalz, natürliches Aroma.", "Not Vegan"],
 ["Kräuter Aioli Sauce", "Wasser, Rapsöl, Branntweinessig, Knoblauch 2,9%, modifizierte Stärke, Zwiebeln, Speisesalz, _Milcheiweißerzeugnis_, Petersilie, Säureregulator (Natriumacetate), Verdickungsmittel (Xanthan).", "Not Vegan"],
 ["Bio Emmentaler", "Heumilch*", "Not Vegan"],
 ["Ziegenfrischkäse mit Schnittlauch", "Ziegenmilchfrischkäse, Schnittlauchzubereitung (Wasser, Speisesalz, Schnittlauch 0,2%, Stabilisator (Xanthan), Säuerungsmittel (Citronensäure)).", "Not Vegan"],
 ["Yogurette Blaubeere", "_Magermilchjoghurt_-Heidelbeer-Creme 49,5 % (Zucker, Palmöl, Traubenzucker, _Magermilchjoghurtpulver_ (10 %**), Emulgator Lecithine (_Soja_), Aroma, Säuerungsmittel Citronensäure), _Vollmilchschokolade_ 35 % (Zucker, _Vollmilchpulver_, Kakaobutter, Kakaomasse, Emulgator Lecithine (_Soja_), Vanillin), Halbbitterschokolade 10 % (Zucker, Kakaomasse, Kakaobutter, Emulgator Lecithine (_Soja_) Vanillin), Heidelbeer - und Schwarzes-Johannisbeergranulat 5,5 % (Zucker, Fruchtpulver: Heidelbeere, Schwarze Johannisbeere; Palmöl).\r\n**entspricht im Gesamterzeugnis 5 % Magermilchjoghurtpulver.", "Not Vegan"],
 ["Cream pudding", "Smetanov puding z mlečno čokolado. e. *Ilustračné foto SI Sestavine: 86% smetana (10% maščobe), sladkor, modificirani škrob, 2% kakav**, 1,1% mlečna čokolada (sladkor, kakav**, polno mleko v prahu, kakavovo maslo**), posneto mleko v prahu, gostilo: karagenan; naravna aroma. V mlečni čokoladi kakavovi deli: najmanj 25%. Hraniti pri temperaturi do +8 °C. Uporabno najmanj do: glej odtis na pokrovčku. Po odprtju hraniti v hladilniku in kmalu porabiti. Za obrat proizvodnje glej odtis črke (B/M) v polju roka uporabnosti. *Slika je simbolična", "Not Vegan"],
 ["Spaghetti Rahm-Spinat", "Palmfett, Kartoffelstärke, WEIZENMEHL, MILCHZUCKER, 8,3% Zwiebeln, Jodsalz (Salz, Kaliumjodat), Knoblauch, Zucker&quot;, MILCHEIWEISS, Würze (aus WEIZEN), Salz&quot;, WEIZENSTÄRKE&quot;, Zitronensaftpulver&quot;, Zitronenextrakt (mit WEIZEN).", "Not Vegan"],
 ["Pienas 2%", "mleko pasteryzowane", "Not Vegan"],
 ["Mini Donuts", "WEIZENMEHL, pflanzliche Öle und Fette (Palm, Kokos, Raps, Sonnenblumen), Wasser, Zucker, Hefe, fettarmes Kakaopulver 1,9%, SüSSmOLKENPULvER, Dextrose, SOJAMEHL, Speisesalz, WEIZENGLUTEN, Backtriebmittel Diphosphate, Natriumcarbonat), MAGERMILCHPULVER, Emulgatoren (Mono - und Diglyceride von Speisefettsäuren, Natriumstearoyl-2-lactylat), Trockenhefe, Vanilleextrakt, natürliches Aroma. Kann Spuren von EIERN, Mandeln, PEKANNUSSEN und HASELnüSSEN enthalten.", "Not Vegan"],
 ["Camembert di Bufala", "past. Büffelmilch, TIERISCHES LAB ,SALZ UND WEIBSCHIMMELKULTUREN", "Not Vegan"],
 ["Camembert de Normandie", "Camembert de Normandie AOP (g.U.) Französischer Weichkäse, mindestens 45% Fett i.Tr., mit Rohmilch hergestellt Zutaten Kuhrohmilch, Salz, Milchsäurekulturen, tierisches Lab. Durchschnittliche Nährwerte je 100 a Bei 4°C bis 8°C 1120KJ mindestens", "Not Vegan"],
 ["Frischkäse aus 100% Ziegenmilch", "Ziegenmilch, Ziegenrahm, Salz, Käsereikulturen, Lab. Kann Spuren von Kuhmilch und Schafsmilch enthalten.", "Not Vegan"],
 ["Französischer Weichkäse aus Kuhmilch", "pasteurisierte Kuhmilch Sale Milchsäurebakterien, tierisches Lab.", "Not Vegan"],
 ["Yaourt au lait entier bi-couche fraise", "_Lait_ entier, Préparation bio fraise (15%) fraises, sucre de canne, gélifiant : agar-agar), Sucre, Poudre de _lait_ écrémé, Ferments lactiques du yaourt.", "Not Vegan"],
 ["Cheesecake Jagoda", "Sladkor, kakavovo maslo, mleko, voda, maslo, pšenična moka, glukzni sirup, kokosovo maslo, jagode (3%), želatina, jogurt, tapiokin škrob, naravne arome, sredstvo za uravnavanje kislosti: citronska kislina, sok črnega korena, emulgator: sojin lecitin, kakavova masa, sol. Lahko vsebuje sledi arašidov, oreščkov in jajc.", "Not Vegan"],
 ["president Posni sir", "HREHE Svježi posni sir - min. 7% mliječne masti u suhoj tvari. Sastojci: pasterizirano mlijeko, mljekarske kulture, sirilo. Čuvati na temperaturi od +1°C do +8 °C. Upotrijebiti do/Upotrebljivo do datuma otisnutog na čaši S1 Sveži pusti sir vsebuje najmanj 7% mlečne maščobe v suhi snovi. Sestavine: pasterizirano mleko, mikrobiološke kulture, sirilo. Hraniti pri temperaturi od +1°C do +8 °C. Porabiti do datuma odtisnjenega na lončku. Prosječne hranjive po obroku/% PU*/RU/PV na 100 g: porciji/na po obroku/pordi porcijo (200 g): na porcijo (200g) energija/energetska vrijednost/301 kJ/", "Not Vegan"],
 ["Paupiettes de dinde", "Ingrédients (à la mise en oeuvre): Farce de dinde: 52% (viande de dinde (origine France): 35%, gras de porc, conservateur: E326, sel, fécule de pomme de terre, acidifiant: E262, épices, antioxydant: E300, arômes, dextrose de blé, poireaux déshydratés, plantes aromatiques, arômes de fumée), escalope de dinde (origine France): 36% minimum, barde de porc.", "Not Vegan"],
 ["GRČKI JOGURT", "pasterizirano mlijeko, pasterizirano vrhnje, obrano mlijeko u prahu, mliječne bjelančevine, jogurtna kultura", "Not Vegan"],
 ["Złote Misie", "syrop glukozowy, cukier, żelatyna, 25% soku owocowego z odtworzonego koncentratu owocowego: jabłko, malina, truskawka, wiśnia, pomarańcza, banan, czarna porzeczka, cytryna, soki owocowe z odtworzonego koncentratu owocowego: jabłko, czarny bez, czarna porzeczka, aronia, winogrono, cytryna, ekstrakt z czarnej marchwi, aromaty, barwniki: spirulina, jabłko, czarny bez, czarna porzeczka, aronia, winogrono, cytryna, ekstrakt z czarnej marchwi, olej słonecznikowy, wosk pszczeli biały i żółty", "Not Vegan"],
 ["Pasta Bolognese", "Nudeln gekocht (50%) [(Penne (Hartweizengrieẞ, Wasser), Wasser, Rapsöl], Wasser, Rindfleisch gekocht (7%), Tomaten (7%), Champignons, Zwiebel, Tomatenpüree (3%), Tomaten gegrillt (1%) (Tomaten, Zucker, Salz), Rapsöl, Stärke, Salz, Knoblauch, Zucker, Basilikum, Oregano, schwarzer Pfeffer, Chili. Kann Spuren von Soja enthalten.", "Not Vegan"],
 ["Bolognese", "Wasser, gegartes Rindfleisch - erzeugnis (Rindfleisch, Was Speisesalz), 10% konzriertes Tomatenerzeugnis 9% Tomatenmark dopplet konzentriert, 3,8% Zwiebeln, 3,8% Karotten, modifizierte Stärke, Zucker, Speisesalz, Knoblauch, Säuerungsmittel: Citronensäure; Kräuter, Gewürze.", "Not Vegan"],
 ["Lasagne Bolognese", "51% Tomaten-Schweinefleischsauce (26% Schweinefleisch gegart, Wasser, Tomatenmark zweifach konzentriert, 11% Tomaten, Zwiebeln, Stärke, modifizierte Stärke, Speisesalz, Kräuter, Gewürze, Zucker, Laktose, Karottenpulver), 26% Sauce nach Art Béchamel (Wasser, Rapsöl, Milchpulver, modifizierte Stärke, Weizenmehl, Speisesalz, Zucker, Gewürze), 17% Teigblätter (Hartweizengrieß, Wasser, Speisesalz, modifizierte Stärke), 6% geriebener Emmentaler (Emmentaler, Stärke)..", "Not Vegan"],
 ["Mix Nuts Protein Mix Nacho Cheese", "39,2% pinda's, 24,7% kikkererwten, 12,1% maïs, 11,6% sojabonen, zonnebloemolie, zout, melkpoeder (melk), 0,5% kaaspoeder (melk), uienpoeder, specerijen (paprikapoeder, cayennepeper), natuurlijk aroma, tomatenpoeder, knoflookpoeder, specerijextracten (paprika, kurkuma).", "Not Vegan"],
 ["Tortilla Chips Cheese Flavor", "[CZ] Smažený kukuřičný snack se sýrovou příchutí. Složení: 73 % kukuřice, 21 % slunečnicový przed: patrz tył opakowania. Produkt bezglutenowy. olej, 1,8 % sušený sýr, sušená syrovátka, rýžová mouka, jedlá sůl, aromata, kolení, sušená smetana, s: kwas cytrynowy. Przechowywać w chłodnym i suchym miejscu. zyprawy, śmietanka w proszku, pomidory w proszku, 1,8 % ser w proszku, serwatka w proszku aku serowym, smażone. sušená rajčata, barvivo: paprikový extrakt; kyselina: kyselina citronová. Minimální trvanlivost do: viz zadní strana obalu. Skladujte v suchu a chraňte před teplem. SK Smažený kukuričný snack s príchuťou syra. Zloženie: 73% kukurica, 21% slnečnicový olej, 1,8% sušený syr, sušená kyslá srvátka, ryžová múka, jedlá soľ, arómy, koreniny, sušená smotana sušene paradaiky, farbivo: extrakt z papriky; kyselina: kyselina citrónová. Minimálna trvanlivost do (neotvorené balenie): vid zadná strana obalu. Skladujte v suchu a chráňte pred teplom. HU Sajt ízesitėsu kukorciasnack. Összetevők: 73% kukorica, 21% napraforgóolaj, 1,8% saltpor tejsavópor, rizsliszt, étkezési só, aromák, fűszerek, tejszínpor, paradicsompor, színezék. 1,8% sir v prahu, kisla sirotka v prahu, riževa moka, nejodirana sol, arome, začimbe, mleko v prahu z okusom sira. Sestavine: 73% koruza, 21% sončnično olje, z visoko vsebnostjo maščobe, paradižnik v prahu, barvilo: izvleček paprike; kislina: citronska kislina. Hraniti v suhem prostoru, zaščiteno pred toploto. Poreklo koruze: EU in zunaj EU. Proizvedeno na paprikakivonat; étkezési sav: citromsav. SI Koruzni prigrizek Madžarskem. HR Kukuruzni snack proizvod s okusom sira. Sastojci: 73% kukuruz, 21% suncokretovo ulje, 1,8% sir u prahu, kisela sirutka u prahu, rižino brašno, kuhinjska sol, arome, začini, vrhnje u prahu, rajčica u prahu, bojilo: ekstrakt paprike; kiselina: limunska kiselina. Čuvati na hladnom i suhom mjestu. RO Snacks-uri din porumb, cu gust de brânză. Ingrediente: 73% porumb, 21% ulei de floarea-soarelui, 1,8% pudră de brânză, zer praf, făină de orez, sare, arome, condimente, smântână praf, pudră de roșii, colorant: extract de ardei roşu; acidifiant: acid citric. A se păstra la loc uscat şi răcoros. *Sugestie de prezentare RS Čips proizvod od kukuruza sa ukusom sira. Snek proizvod. Sastojci: 73% kukuruz, 21% suncokretovo ulje, 1,8% sir u prahu, surutka u prahu, pirinčano brašno, kuhinjska so, arome, začini, pavlaka u prahu, kisela paradajz u prahu, boja: paprika ekstrakt; kiselina: limunska kiselina. Čuvati na suvom mestu, zaštićeno od direktnog izvora toplote. Stavlja u promet u RS: Lidl Srbija KD, Prva južna radna 3, 22330 Nova Pazova, Republika Srbija. [BG] Царевичен снакс с вкус на сирене. Съставки: 73% царевица, 21% слънчогледово масло, 1,8% сирене на прах, суха суроватка, оризово брашно, трапезна сол, ароматизанти, подправки, суха сметана, домати на прах, оцветител: паприка екстракт; киселина: лимонена киселина. Да се съхранява на сухо и хладно място. Произведено за Лидл Щифтунг енд Ко. К., Щифтсбергщрасе 1,74167 Некарзулм, Германия. [GR] [CY] Σνακ από καλαμπόκι με γεύση τυριού. Συστατικά: 73% καλαμπόκι, 21% ηλιέλαιο, 1,8% τυρί σε σκόνη, ξινός ορός γάλακτος σε σκόνη, ρυζάλευρο, μαγειρικό αλάτι, αρωματικές/ ύλες, μπαχαρικά, ανθόγαλα σε σκόνη, τομάτα σε σκόνη, χρωστική ουσία: εκχύλισμα πάπρικας μέσο οξίνισης: κιτρικό οξύ. Διατηρήστε το σε ξηρό μέρος και προστατεύστε το από την υψ θερμοκρασία. Ανάλωση κατά προτίμηση πριν από: βλέπε στάμπα Χωρίς γλουτένη.", "Not Vegan"],
 ["Jambon Serrano", "NL SERRANOHAM, GTS 92,8 % varkensvlees, zout, suiker, dextrose, conserveermiddel (E252). FR JAMBON SERRANO, STG 92,8 % viande de porc, sel, sucre, dextrose, conservateur (E252).", "Not Vegan"],
 ["Callets chocolat blanc", "Suiker, volle melkpoeder, cacaoboter', emulgator (sojalecithinen), natuurlijk vanillearoma. Witte chocolade: ten minste 22% cacaobestanddelen.", "Not Vegan"],
 ["Skyr pistacja", "JOGUR JOGURT PISTACIOWY O WYSOKIEJ ZAWARTOŚCI BIAŁKA. ISLANDZKIEGO Składniki: mleko odtłuszczone, cukier, woda, pistacje 1,4 %, koncentrat z krokosza barwierskiego i alg, naturiny ama, sol spożywcza, kultury bakterii jogurtowych. Przechowywanie: Należy spożyć do: data i numer parti wiwej opakowania. Przechowywać w temperaturze od +2°C do +8 °C. Spożyć do 6 godzin po wyjęciu z lodów", "Not Vegan"],
 ["Bresaola", "BRESAOLA coop BRESAOLA INGREDIENTI: Carne di bovino, sale, destrosio, aromi naturali, conservanti: nitrito di sodio, nitrato di sodio. VALORI NUTRIZIONALI MEDI PER 100 9: Energia: 621 kJ/", "Not Vegan"],
 ["Cecina", "CECINA PALCARSA INGREDIENTES: Carne de vacuno, sal, azúcar, corrector de acidez (E-331iii), conservadores (E-252, E-250).", "Not Vegan"],
 ["Horalské trubičky kakaové", "apata une openly 4,396). Stožeri: rostlinny tak (painovy), mouka pšeničná, cukr, sušené mléko, sušená syrovátka, kakaový prášek (min. 3,8%), rostlinný olej (řepkový), sušený vaječný žloutek, sůl. Obsahuje alergeny: pšenici, mléko, vejce. Může obsahovat stopy sóji, sezamu, arašídů a jiných skořápkových plodů. Skladujte v suchu a chladu. ISK) Stáčané ohlátlar o kakovon mielior (78206) Tiešanics mctlinný tuk (palmou múka nioniini cukor cučené mlieka", "Not Vegan"],
 ["Doritos Nacho", "30 g 30 rp O Th 99% 0035 18g 7% 11g 's 2% 1214 MNE SRB Čips proizvod od kukuruza sa ukusom sira BIH HR Snack proizvod od kukuruza s okusom sira Sastojci: kukuruz 73%, repičino ulje [repičino ulje, antioksidansi (ekstrakti ruzmarina/ružmarina, askorbinska kiselina/kisjelina, ekstrakt bogat tokoferolima/mješavina tokoferola obogaćena, limunska kiselina kiselina)], surutka/sirutka u prahu (mleko/mlijeko, laktoza), arome (mleko mlijeko, laktoza), so/sol, mlaćenica u prahu (mleko/mlijeko, laktoza), sir u prahu 0.7% (mleko mlijeko, laktoza), paradajz/rajčica u prahu, luk u prahu, kalijum hlorid/kalijev klorid, šećer, beli/bijeli luk/češnjak u prahu, regulator kiselosti/kisjelosti/kiseline (limunska kiselina/kisjelina, mlečnalmiliječna kiselina/kisjelina), boje/bojila (anato biksin/annatto bixin, obični karamel, paprika ekstrakt/ekstrakt paprike, kapsantin, kapsorubin), mlečni/mliječni proteini/mliječne bjelančevine, začini, obrano mleko/mlijeko u prahu (laktoza), pojačivač arome (dinatrijum/dinatrijevi 5'-ribonukleotidi). Može da sadrži/Može sadržavati soju, pšenicu i druge žitarice koje sadrže gluten. SI Koruzni prigrizek z okusom sira Sestavine: koruza 73%, repično olje [repično olje, antioksidanti (izvlečki rožmarina, askorbinska kislina, izvleček, bogat s tokoferolom, citronska kislina)], sirotka v prahu (mleko, laktoza), arome (mleko, laktoza), sol, pinjenec v prahu (mleko, laktoza), sir v prahu 0,7% (mleko, laktoza) paradižnik v prahu, čebula v prahu, kalijev klorid, sladkor, česen v prahu, sredstvi za uravnavanje kislosti (citronska kislina, mlečna kislina), barvila (anato biksin, karamel, izvleček paprike, kapsantin, kapsorubin), mlečne beljakovine, začimbe, posneto mleko v prahu (laktoza), ojačevalec okusa (dinatrijevi 5'-ribonukleotidi). Slika sira je simbolična. Lahko vsebuje sojo, pšenico in druga žita ki vsebujejo gluten. MK Чипс од пченка со вкус на сирење Состојки: пченка (73%), масло од семе од репка [масло од семе од репка, антиоксиданси (екстракти од рузмарин, аскорбинска киселина, токоферол-збогатен екстракт, лимонска киселина)], сурутка во прав (содржи млеко, лактоза), ароми (содржат млеко, лактоза), сол, матеница во прав (содржи млеко, лактоза), сирење во прав (содржи млеко, лактоза), домати во прав, кромид во прав, калиум (0.7%) хлорид, шеќер, лук во прав, регулатори на киселина (лимонска киселина, млечна киселина), бои (анато биксин, обичен карамел, Зачини, обезмастено млеко во прав (содржи лактоза), подобрувач на Други житарки кои содржат глутен, вкус (динатриум 5-рибонуклеотид). Може да содржи соја, пченица и AL Baked me shije djatht Perberesit: miser (73%), vaj rapese (vaj rapese, antioksidantë (ekstrakte të rosmarines, add askorbik, ekstrakt i pasur me tokoferol, acid citrik)], pluhur hire (përmban qumësht, laktoze), aromatizues (përmban qumësht, laktozė), kripë, dhalle pluhur (përmban qumësht, laktozė), djathë pluhur kaliumi, sheqer, hudher pluhur, rregullatorët e aciditetit (acid citrik, acid laktik) (0.7%) (permban qumësht, laktozė), pluhur domate, qepë pluhur, klorur ngjyrat (annatto boxin, karamel i thjeshtë, ekstrakt speci, kapsantin kapsontan), proteina qumështi, erëza Can laktoze), perforcues shie mbaye soje, grurë dhe RB Prois remua", "Not Vegan"],
 ["Candy", "cukier, woda. Może zawierać żelatyna, mleko.", "Vegan"],
 ["Candy", "cukr, voda. Může obsahovat želatina.", "Vegan"],
 ["Candy", "cukr, voda, želatina (rostlinný)", "Vegan"],
 ["Candy", "azúcar, agua, gelatina vegetal", "Vegan"],
 ["Candy", "azúcar, agua, gelatina (vegetal)", "Vegan"],
 ["Candy", "azúcar, agua, gelatina vegetal, leche entera", "Not Vegan"],
 ["Snack", "Zucker, pflanzliches Fett (Palm), Milchsäure", "Vegan"],
 ["Snack", "Zucker, Wasser. Kann Spuren von Vollmilchpulver enthalten.", "Vegan"],
 ["Candy", "cukr, voda, želatina", "Not Vegan"],
 ["Snack", "Zucker, Kakaobutter, Kokosmilch", "Vegan"],
 ["Snack", "eau, lait de coco, sel", "Vegan"],
 ["Snack", "Wasser, Salz, Schweinefleisch (gegart)", "Not Vegan"],
 ["Snack", "Wasser, Salz. Kann Spuren von Schweinefleisch enthalten.", "Vegan"],
 ["Candy", "cukr, voda. Může obsahovat želatina. Složení: cukr, voda, želatina", "Not Vegan"],
 ["Zartbitterschokolade", "min - er, A). en: en, iny 4000411 016221 ukr, ), přírodní vanilkové aroma. Může obsahovat: lískové ořechy, ýrobky. »). Ingredientes: pasta de cacao, azúcar, manteca de cacao, ral de vainilla. Puede contener: avellanas, otros frutos de wados de la leche.", "Needs Verification"],
 ["Organic Turkish Apricots Dried Fruit", "ORGANIC TURKISH APRICOTS.", "Vegan"],
 ["THOMPSON SEEDLESS RAISINS", "thompson raisins", "Vegan"],
 ["Physalis", "Physalis", "Vegan"],
 ["Pistachio Kernels", "Whole Shelled Pistachios", "Vegan"],
 ["organic creamy peanut butter", "ORGANIC VALENCIA PEANUTS", "Vegan"],
 ["British Curled leaf parsley", "Curled leaf parsley", "Vegan"],
 ["Paprika Edelsüß gemahlen", "Paprika edelsüß gemahlen", "Vegan"],
 ["Oregano Kruidig & Aromatisch", "gedroogde oregano", "Vegan"],
 ["Relax Chamomile Blend", "Chamomile (Egypt), peppermint", "Vegan"],
 ["Lagg's, herbal tea, chamomile * mint", "Chamomile spearmint.", "Vegan"],
 ["Romaine", "ROMAINE.", "Vegan"],
 ["Salted Roasted Peanuts In The Shell", "SALTED ROASTED PEANUTS", "Vegan"],
 ["WALNUTS HALVES & PIECES", "WALNUT HALVES AND PIECES.", "Vegan"],
 ["Parsley Flakes", "DEHYDRATED PARSLEY", "Vegan"],
 ["Baby Romaine", "ORGANIC BABY ROMAINE", "Vegan"],
 ["Unsalted Roasted Peanuts", "IN-SHELL ROASTED PEANUTS.", "Vegan"],
 ["Romaine Hearts", "ROMAINE", "Vegan"],
 ["Hearts Of Romaine", "ORGANIC GREEN ROMAINE.", "Vegan"],
 ["Walnut Halves & Pieces", "RAW WALNUTS (USA)", "Vegan"],
 ["Walnuts in Shell", "Walnuts in shell.", "Vegan"],
 ["Romaine Hearts", "Romaine Salad Hearts", "Vegan"],
 ["Organic Pecans", "ORGANIC PECANS (NOT ROASTED).", "Vegan"],
 ["Hearts Of Romaine", "ROMAINE", "Vegan"],
 ["Pecan Halves", "PECANS RAW.", "Vegan"],
 ["Organic Baby Ramaine", "ORGANIC BABY ROMAINE LEAVES", "Vegan"],
 ["Organic Baby Romaine", "ORGANIC BABY ROMAINE LEAVES", "Vegan"],
 ["Organic Red Romaine Leaves", "ORGANIC RED ROMAINE LEAVES.", "Vegan"],
 ["Peppermint Tea", "organic peppermint leaf", "Vegan"],
 ["Dry roasted peanuts unsalted", "Peanuts Dry roasted", "Vegan"],
 ["All Natural, Italian Farro", "Pre-cooked farro (spelt).", "Vegan"],
 ["Organic Farro", "organic pearled farro", "Vegan"],
 ["Organic farro", "Organic pearled farro.", "Vegan"],
 ["Oregano leaves by tones", "OREGANO SWEET LEAF", "Vegan"],
 ["Roasted Virginia Jumbo Peanuts", "ROASTED IN-SHELL VIRGINIA PEANUTS", "Vegan"],
 ["Walnut Pieces", "RAW NATURAL WALNUTS.", "Vegan"],
 ["Peanut butter", "Organic peanuts CONTAINS: PEANUTS", "Vegan"],
 ["Oregano leaves", "oregano leaves (only)", "Vegan"],
 ["Peppermint herbal tea", "Pure peppermint leaves", "Vegan"],
 ["Dried Apricots", "Apricots, sulphite", "Vegan"],
 ["Peanut butter", "(Dry roasted organic) Peanuts.", "Vegan"],
 ["PEANUT BUTTER", "100% (select) roasted peanuts", "Vegan"],
 ["Sunripe, Large Pecans", "Contents: pecans.", "Vegan"],
 ["Wolff's, Cream Of Buckwheat, 100% All Natural Cereal", "100% certified buckwheat", "Vegan"],
 ["Wolff's, whole buckwheat groats", "100% pure buckwheat.", "Vegan"],
 ["Tops, deluxe hazelnuts", "Hazelnuts (filberts)", "Vegan"],
 ["Organic Farro", "Organic pearled farro (spelt).", "Vegan"],
 ["Romaine Hearts", "Romaine", "Vegan"],
 ["Organic buckwheat groats", "Organic toasted buckwheat groats.", "Vegan"],
 ["Chopped pecans", "PECANS. CONTAINS: TREE NUTS (PECANS)", "Vegan"],
 ["Purely Peppermint", "Organic Peppermint Leaf", "Vegan"],
 ["Whole Pistachios", "Organic pistachios in shell.", "Vegan"],
 ["Organic raw, halves & pieces walnuts", "Organic unroasted walnuts.", "Vegan"],
 ["Raw halves pecans", "Organic unroasted pecans.", "Vegan"],
 ["Wegmans, organic sprouted walnuts", "Sprouted walnuts*.", "Vegan"],
 ["Organic Romaine Heart Leaves", "Organic green romaine.", "Vegan"],
 ["Peanuts, Roasted Salted In Shell", "Peanuts, Roasted Salted In Shell", "Vegan"],
 ["Manasul international, chamomile-anise tea", "Chamomile flower, anise.", "Vegan"],
 ["Raw peanuts blanched", "(Natural & Raw) Blanched Peanuts", "Vegan"],
 ["Tadin, Chamomile Tea", "Chamomile flower.", "Vegan"],
 ["Manzanilla chamomile", "Chamomile flower.", "Vegan"],
 ["Organic California Raisins", "ORGANIC CALIFORNIA RAISINS", "Vegan"],
 ["Roasted Salted Pistachios", "Product contains: pistachios, salt.", "Vegan"],
 ["raw almonds", "Product contains: almonds.", "Vegan"],
 ["Snak club, salted pistachios", "Product contains: pistachios, salt.", "Vegan"],
 ["Salted Pistachios", "Product contains: pistachios, salt", "Vegan"],
 ["Snak club, raw almonds", "Product contains: almonds.", "Vegan"],
 ["Raw Almonds", "Product contains: almonds.", "Vegan"],
 ["Sweet Vine Pitted Prunes", "Pitted Prunes 99%, Preservative 202", "Vegan"],
 ["Raw Walnut Halves and Pieces", "U.S. #1 grade walnuts", "Vegan"],
 ["Org Dry Roasted Peanuts", "ORG DRY ROASTED PEANUTS", "Vegan"],
 ["Flave!, Unsalted Pistachios", "Dry roasted pistachios kernels.", "Vegan"],
 ["Dry Roasted Pecans Unsalted", "Dry Roasted Pecans Unsalted", "Vegan"],
 ["Tisane mélange de  menthe", "Peppermint and spearmint leaves.", "Vegan"],
 ["Organic Traditional Yerba Mate Loose Leaf", "Organic yerba mate", "Vegan"],
 ["Organic San Mateo Yerba Mate", "Organic yerba mate", "Vegan"],
 ["Organic Traditional Yerba Mate Bags", "Organic yerba mate", "Vegan"],
 ["shelled pistachios", "Pistachios (not roasted).", "Vegan"],
 ["Products organic hazelnuts", "Organic hazelnuts (not roasted).", "Vegan"],
 ["Roasted Peanuts in Shell", "Roasted peanuts in shell", "Vegan"],
 ["Natural Hazelnuts", "Hazelnuts (filberts).", "Vegan"],
 ["Roasted Unsalted Pistachios", "Pistachios (dry roasted).", "Vegan"],
 ["Ahold, roasted unsalted pistachios", "Pistachios (dry roasted).", "Vegan"],
 ["Organic Shelled Hemp Seeds", "Raw, organic shelled hempseeds", "Vegan"],
 ["Red Barn, Chandler Walnuts", "Chandler walnuts", "Vegan"],
 ["Meijer, raw pumpkin seeds", "Pumpkin kernels.", "Vegan"],
 ["Organic Romaine Hearts", "Organic romaine.", "Vegan"],
 ["Organic Baby Romaine", "Organic baby romaine.", "Vegan"],
 ["Saffron Tea Saffron Fusion Chamomile", "Chamomile and saffron.", "Vegan"],
 ["Prunes Pitted", "Prunes without pits", "Vegan"],
 ["Prunes Pitted", "Prunes without pits.", "Vegan"],
 ["Organic Dried Apricots", "ORGANIC UNSULFURED PITTED APRICOTS.", "Vegan"],
 ["Jewel osco, raw pumpkin kernels", "Pumpkin kernels.", "Vegan"],
 ["Whole foods market, dry roasted unsalted in-shell pistachios", "Pistachio in-shell.", "Vegan"],
 ["Whole foods market, dry roasted unsalted pistachio kernels", "Pistachio kernels.", "Vegan"],
 ["Whole foods market, organic raw pecan halves", "Organic raw pecan halves.", "Vegan"],
 ["Nature's place, organic walnuts", "Organic walnuts (not roasted).", "Vegan"],
 ["Farro Pearled Emmer & Spelt", "Farro (emmer, spelt)", "Vegan"],
 ["Carrington Tea, Caffeine Free Tea, Peppermint", "100% natural peppermint.", "Vegan"],
 ["Pitted Prunes", "PITTED PRUNES, (DRIED PRUNES)", "Vegan"],
 ["Salted and baked Peanuts", "SALTED & BAKED PEANUTS", "Vegan"],
 ["Tuchten, Shelled Walnuts", "Walnuts, halves & pieces.", "Vegan"],
 ["Raw, Fancy Pecans", "Pecans (product of usa).", "Vegan"],
 ["Sesame Seed Oil", "Sesame Seed Oil, Huile de sésame", "Vegan"],
 ["Valued naturals, raw pistachio kernels", "Raw shelled pistachios.", "Vegan"],
 ["Walnut Light Halves", "Walnuts halves & pieces", "Vegan"],
 ["Amaz!n Prunes", "pitted prunes, preservative (202)", "Vegan"],
 ["Blanched Hazelnuts", "filberts (hazelnuts).", "Vegan"],
 ["Turkish apricots", "TURKISH APRICOTS", "Vegan"],
 ["Chamomile Flower Tea", "Organic Chamomile Flower", "Vegan"],
 ["World food products, hazelnuts in shell", "In shell hazelnuts.", "Vegan"],
 ["100% Cacao Mint Dark Chocolate", "Cacao paste, Cacao butter, Peppermint", "Vegan"],
 ["Walnuts", "Natural Shelled Walnuts.", "Vegan"],
 ["Fairway, unsalted pistachios", "Dried roasted california pistachios.", "Vegan"],
 ["Pecan Halves", "Natural pecan halves", "Vegan"],
 ["Nature's garden, chopped walnuts", "Natural shelled chopped walnuts", "Vegan"],
 ["Nature's garden, chopped pecans", "Natural chopped pecans", "Vegan"],
 ["Pecan Halves", "Natural pecan halves.", "Vegan"],
 ["Walnuts", "Natural shelled walnuts.", "Vegan"],
 ["The Original Coconut Peanut Butter", "PEANUTS, COCONUTS", "Vegan"],
 ["Organic Peppermint LeF", "Organic Peppermint leaf", "Vegan"],
 ["Runa, guayusa tea, mint", "Organic guayusa, organic peppermint.", "Vegan"],
 ["Raw natural hazelnuts", "Raw Natural Hazelnut Kernels.", "Vegan"],
 ["Farro Piccolo", "Einkorn (Farro Piccolo)", "Vegan"],
 ["Deglet noor organic pitted dates", "DEGLET NOOR. ORGANIC PITTED DATES", "Vegan"],
 ["Organic Ground White Chia Seeds", "Organic chia (salvia hispanica).", "Vegan"],
 ["Organic White Chia Seeds", "Organic chia (salvia hispanica).", "Vegan"],
 ["Organic Black Chia Seeds - Ground", "Organic chia (salvia hispanica).", "Vegan"],
 ["Oregon hazelnut", "Organic, raw hazelnuts", "Vegan"],
 ["Buckwheat Flakes", "Organic instant buckwheat flakes", "Vegan"],
 ["Organic Pecans", "Organic Pecans. CONTAINS: Pecans.", "Vegan"],
 ["Paprika moulu BIO", "Paprika moulu biologique", "Vegan"],
 ["Paprika de hongrie", "Paprika de Hongrie", "Vegan"],
 ["Jus de raisin bio", "Jus de raisins rouges.", "Vegan"],
 ["Farine de quinoa", "Farine de quinoa", "Vegan"],
 ["Umébosis", "Prunes umé, sel feuilles de shiso.", "Vegan"],
 ["Buckwheat flakes", "pre-steamed whole buckwheat flakes", "Vegan"],
 ["FARINE DE QUINOA EQUITABLE", "Farine de quinoa biologique", "Vegan"],
 ["100% pur jus raisin biologique", "jus de raisins bio", "Vegan"],
 ["Jus de Raisins blancs", "jus de raisins* (demeter**), (100%)", "Vegan"],
 ["Farine de Sarrasin complète bio", "organic buckwheat not shelled", "Vegan"],
 ["Raisins de Corinthe", "100 % raisins de corinthe.", "Vegan"],
 ["Huile de pépins de raisin 1l", "Huile de pépins de raisins", "Vegan"],
 ["Mini organic buckwheat cakes nature", "buckwheat* 99.5%, seasalt", "Vegan"],
 ["PAPRIKA DOUX de Hongrie \"éco recharge COOK\" 40g*", "Paprika doux de hongrie", "Vegan"],
 ["Pruneaux", "Pruneaux, eau, conservateur: E200.", "Vegan"],
 ["Pruneaux d'Agen très gros", "agen prunes", "Vegan"],
 ["Pruneaux D’Agen entiers", "Pruneaux", "Vegan"],
 ["100 % Pur Jus Pasteurisé de Raisin Rouges", "Jus de raisins bio.", "Vegan"],
 ["Raisin sec sultanine", "Raisins sec", "Vegan"],
 ["Pur jus de raisin", "Jus de raisins", "Vegan"],
 ["Huile de pépins de raisins", "Huile de pépins de raisins", "Vegan"],
 ["Farine de quinoa", "farine de quinoa", "Vegan"],
 ["Graine de chia", "Graines de chia (100%)", "Vegan"],
 ["Noix de pécan", "Noix de pecan (100%)", "Vegan"],
 ["Bio Zobene / Ovsene Pahuljice Sitne", "100% wholegrainoat flakes, organic", "Vegan"],
 ["Raisins de Corinthe", "Raisins de Corinthe", "Vegan"],
 ["Hazelnuts shelled", "hazelnuts shelled", "Vegan"],
 ["Getrocknete Aprikosen", "apricots, antioxidant sulphur dioxide", "Vegan"],
 ["Marokkanische Minze", "Moroccan mint 90%, peppermint 10%", "Vegan"],
 ["Raisins blancs sans pépins", "Raisins blancs sans pépins.", "Vegan"],
 ["Roasted Chana with skin", "Roasted chickpeas with skin", "Vegan"],
 ["Paprika Rosenscharf", "Paprika gemahlen 100%", "Vegan"],
 ["Kichererbsen", "chickpeas (dried)", "Vegan"],
 ["Paprika geräuchert gemahlen", "Paprika geräuchert", "Vegan"],
 ["Arachidi in guscio tostate", "peanuts in shell", "Vegan"],
 ["Paprika Rosenscharf", "Paprika gemahlen 100%.", "Vegan"],
 ["Paprika Edelsüß", "Bio Paprika edelsüß 100%", "Vegan"],
 ["Erdnussmehl", "Ground defatted peanuts", "Vegan"],
 ["Paprika edelsüß, gemahlen", "Paprika edelsüß gemahlen", "Vegan"],
 ["Peppermint Leaves Pyramid Infusion Bags", "Peppermint Leaves 100%", "Vegan"],
 ["Farro perlato", "_grano farro_ perlato.", "Vegan"],
 ["Cashew & Date Natural Bar", "51% gehackte Cashewnüsse, 49% Datteln", "Vegan"],
 ["Paprika, gemahlen scharf", "Paprika gemahlen", "Vegan"],
 ["Rum raisins", "Raisins, 20% genuine Jamaica rum.", "Vegan"],
 ["Erdnüsse in der Schale geröstet", "peanuts roasted in shell", "Vegan"],
 ["Paprika edelsüß gemelen", "Paprika edelsüß, gemahlen", "Vegan"],
 ["Oregano gerebelt", "Oregano gerebelt", "Vegan"],
 ["Whole-grain buckwheat flakes", "Whole-grain buckwheat flakes", "Vegan"],
 ["Crunchy Organic Peanut Butter with Seasalt", "Organic peanuts, seasalt", "Vegan"],
 ["Katas Kaledad Seedless Raisins", "California Dried Raisins", "Vegan"],
 ["Sweet Paprika", "SWEET PAPRIKA.", "Vegan"],
 ["Shelled Pistachios", "PISTACHIOS KERNELS", "Vegan"],
 ["Porridge Oats", "Wholegrain oatflakes", "Vegan"],
 ["Perfectly soft figs", "Partially rehydrated figs", "Vegan"],
 ["Creamy Superfast Oats", "Mornflake OATFLAKES (100%)", "Vegan"],
 ["Porridge Oats", "OATFLAKES (100%)", "Vegan"],
 ["Wholegrain Traditional Oats", "mornflake oatflakes (100%)", "Vegan"],
 ["Mighty Oats Wholegrain Traditional Oats", "OATFLAKES (100%)", "Vegan"],
 ["Mighty Oats", "OATFLAKES (100%)", "Vegan"],
 ["Pistachios", "Pistachios Roasted", "Vegan"],
 ["Hot Smoked Paprika", "Paprika piquant", "Vegan"],
 ["Crunchy Peanut Butter", "Roasted peanuts (whole skin on) 100%", "Vegan"],
 ["Roasted Buckwheat", "Buckwheat* *100% Organically grown", "Vegan"],
 ["Physalis", "physalis", "Vegan"],
 ["Sweet&Tart physalis", "Physalis", "Vegan"],
 ["Red Skin Peanuts.", "Red Skin Peanuts", "Vegan"],
 ["Organic Raw Hemp Seed Butter", "hempseeds* (81%), hempseedoil*.", "Vegan"],
 ["Peanut butter", "100%  peanuts  (whole skin on)", "Vegan"],
 ["Organic Puffed Buckwheat (Gluten Free)", "Organic Puffed buckwheat 100%", "Vegan"],
 ["Peanut butter Crunchy", "Roasted Peanuts with Skin", "Vegan"],
 ["peppermint & licorice herbal tea", "Peppermint leaf, liquorice root", "Vegan"],
 ["peppermint & licorice", "peppermint 60%, licorice root 40%", "Vegan"],
 ["Organic Pepermint Tea", "Organic Peppermint leaves.", "Vegan"],
 ["Chamomile", "100% Dried Chamomile\r\nORIGIN: Egypt", "Vegan"],
 ["Peppermint tea", "Peppermint leaf 100%", "Vegan"],
 ["Smooth Peanut Butter", "Roasted Whole Skin _Peanuts_ (100%)", "Vegan"],
 ["Raisin", "Raisins SANS PÉPINS", "Vegan"],
 ["Noix de cajou à tartiner", "trocken geröstete Cashewnüsse", "Vegan"],
 ["WITTE DRUIVEN RAISINS BLANCS", "RAISINS BLANCS SANS PÉPINS 100%", "Vegan"],
 ["Paprika", "gedroogde paprika", "Vegan"],
 ["Raisins secs", "raisins secs huile de coton", "Vegan"],
 ["Chunky 100% Peanut Butter", "Toasted _peanuts_.", "Vegan"],
 ["Peanut butter", "_PEANUTS_ (Arachis hypogaea) (100%).", "Vegan"],
 ["Peanut butter", "_Peanuts_ (Arachis) (100%).", "Vegan"],
 ["Sementes de Chia", "Sementes de Chia (Sálvia hispânica L)", "Vegan"],
 ["So Good Peanut Butter Crunchy", "Roasted _peanuts_ (100% ).", "Vegan"],
 ["Oregano suszone", "liście oregano", "Vegan"],
 ["Paprika affumicata", "Paprika affumicata", "Vegan"],
 ["Arahide în coajă, coapte", "In-shell peanuts", "Vegan"],
 ["Peanut Butter", "Dry-roasted peanuts.", "Vegan"],
 ["Freshly's organic oregano jar - 17 grammes", "Organic oregano (dried)", "Vegan"],
 ["peanut butter", "NATURAL ROASTED PEANUTS.", "Vegan"],
 ["Makea suippopaprika", "MAKEA SUIPPOPAPRIKA", "Vegan"],
 ["Crunchy Peanut Butter", "Peanuts (100%, non-EU)", "Vegan"],
 ["Smoked paprika powder", "100% luomu savutettu paprika", "Vegan"],
 ["Cashew nuts", "Tørrøstede cashewnøtter.", "Vegan"],
 ["Cashewnøtter Ferdig Kutta u/Salt 180g Dln", "Cashewnøtter/-nötter/-nødder.", "Vegan"],
 ["Det Glutenfrie Verksted Quinoamel 350g", "Sammalt quinoamel", "Vegan"],
 ["Cashewnötter", "Cashewnötter.", "Vegan"],
 ["Santa Maria Pizzakrydder 16g", "Oregano, basilikum, merian.", "Vegan"],
 ["Pizzakräuter 57g", "Oregano, basilikum, merian.", "Vegan"],
 ["Paprika", "Paprika molida", "Vegan"],
 ["Paprika doux", "paprika soft, ground", "Vegan"],
 ["Oregano", "Oregano getrocknet", "Vegan"],
 ["Organic chamomile tea", "organic chamomile (Europe, Egypt)", "Vegan"],
 ["Mint Infusion", "peppermint (Europe, United States).", "Vegan"],
 ["Raisins sultanines", "raisins sultanines", "Vegan"],
 ["Farine de sarrasin", "organic buckwheat (china)", "Vegan"],
 ["Red plums", "Prunes rouges", "Vegan"],
 ["Bio Physalis", "100% Physalis", "Vegan"],
 ["Buckwheat", "Sprouted buckwheat", "Vegan"],
 ["Yerba mate Serena", "Yerba mate ground leaves.", "Vegan"],
 ["Yerba Mate", "Yerba mate", "Vegan"],
 ["La merced, yerba mate con palo tea", "Yerba mate.", "Vegan"],
 ["Paprika Dolce", "PAPRIKA DOLCE ESSICCATA MACINATA.", "Vegan"],
 ["Peanut butter", "toasted peanut", "Vegan"],
 ["Fiocchi di avena", "oatflakes", "Vegan"],
 ["Huile de pepins de raisins", "Huile de pépins de raisins.", "Vegan"],
 ["El avion, smoked hot peppika", "Smoked hot paprika.", "Vegan"],
 ["Harina de quinoa", "Harina de quinoa 100%.", "Vegan"],
 ["La Chinata Smoked Paprika Sweet Powder", "smoked paprika sweet", "Vegan"],
 ["Dried Apricots", "Dried apricots, sulphure dioxide.", "Vegan"],
 ["Paprika uzená", "Paprika uzená mletá", "Vegan"],
 ["Roasted buckwheat flakes", "100% roasted buckwheat flakes.", "Vegan"],
 ["Tadım Double-Roasted Yellow Chickpeas 180 g", "Double-roasted yellow chickpeas.", "Vegan"],
 ["Kasha, roasted buckwheat", "Organic kasha (roasted buckwheat)", "Vegan"],
 ["Pecannoten", "Pecans* (100%). Of organic origin.", "Vegan"],
 ["Paprikapoeder gerookt", "100% gerookte paprika", "Vegan"],
 ["Ongezouten cashewnoten", "99% CASHEWNOOT, zonnebloemolie", "Vegan"],
 ["Spitzpaprika Mix", "Spitzpaprika (Paprika)", "Vegan"],
 ["Cashewnoten", "CASHEWNOTEN*, *=biologisch", "Vegan"],
 ["Pecans", "pecannoten.", "Vegan"],
 ["Pasta with quinoa", "farine de blé/ Farine de Quinoa (10%)", "Vegan"],
 ["Quinoa Farine", "Farine de quinoa bio", "Vegan"],
 ["Ongebrande walnoten", "unsalted unroasted walnuts", "Vegan"],
 ["Wok Cambodjaans", "Paprika, peulen, gele wortel, taugé", "Vegan"],
 ["Bio Paprika Rood", "rode paprika.", "Vegan"],
 ["Creative tea comapany, roast yerba mate tea", "Yerba mate.", "Vegan"],
 ["Creative Tea Company, Green Yerba Mate Tea, Green", "Yerba mate.", "Vegan"],
 ["Kabuli Chana", "Chickpeas (Kabuli Chana)", "Vegan"],
 ["Nutty Dates with Pistachios -13g", "Dates and Pistachios", "Vegan"],
 ["Nutraj Round Raisins 500g", "Raisins (Kishmish)", "Vegan"],
 ["Nutraj California Walnut Inshell 1kg", "Walnut Inshell", "Vegan"],
 ["Premium Afghani Seedless Black Raisins", "Afgani Seedless Black Raisins", "Vegan"],
 ["Wonderland California In-Shell Walnuts 1kg", "Walnuts (Whole)", "Vegan"],
 ["Black Raisins [Seedless]", "BLACK RAISINS [SEEDLESS]", "Vegan"],
 ["Farmley Broken Walnuts", "Walnut Kernels (Akhrot Giri)", "Vegan"],
 ["Farmley Premium Raisins", "Raisins (Kishmish)", "Vegan"],
 ["Black Raisins", "Black Raisins", "Vegan"],
 ["Walnut", "Walnut kernel.", "Vegan"],
 ["Roasted Pistachio", "PISTACHIO ROASTED & SALTED", "Vegan"],
 ["Kotanyi Paprika", "Paprika gemahlen, getrocknet", "Vegan"],
 ["Cashew Kerne", "Bio-Cashewkerne", "Vegan"],
 ["Paprikapulver Edelsüß", "Paprika gemahlen.", "Vegan"],
 ["Dried Prunes Pitted", "Pitted Prunes, Preservative (202)", "Vegan"],
 ["Raw Buckwheat", "Organic Buckwheat Kernels", "Vegan"],
 ["Natural pumpkin kernels", "Natural Pumpkin Kernels", "Vegan"],
 ["Natural Crunchy Peanut Butter", "freshly roasted peanuts (100%)", "Vegan"],
 ["Hungarian Style Sweet Paprika", "Hungarian style sweet paprika.", "Vegan"],
 ["Paprika Smoked", "Paprika smoked", "Vegan"],
 ["Australian pitted prunes", "PRUNES (99.9%), PRESERVATIVE (202).", "Vegan"],
 ["pumpkin seeds", "Pumpkin kernels (100%)", "Vegan"],
 ["Natural Pumpkin Kernels", "Organic Pumpkin Kernels", "Vegan"],
 ["Turkish Apricots", "Certified Organic Turkish Apricots", "Vegan"],
 ["Organic Peppermint", "Organic Peppermint Leaves", "Vegan"],
 ["Organic Chamomile", "Organic Chamomile Flowers", "Vegan"],
 ["Pitted Prunes", "Pitted prunes, preservative (E202)", "Vegan"],
 ["Crunchy Peanut Butter", "Hi oleic _peanuts_ 100%", "Vegan"],
 ["Succulently Soft Apricots", "Partially Rehydrated Dried Apricots, Antioxidant: Sulphur Dioxide (Sulphites)", "Vegan"],
 ["Succulents Soft Apricots", "Partially rehydrated dried apricots\nSulphur dioxide", "Vegan"],
 ["Dried soft apricots", "Partially rehydrated dried pitted apricot, Preservative (sulphur dioxide).", "Vegan"],
 ["Crazy Jack Organic Soft Dried Apricots 200g", "Partially rehydrated organic dried apricots", "Vegan"],
 ["Organic Soft Prunes", "partially rehydrated organic dried prunes", "Vegan"],
 ["Protein-iskaffe", "Koncentreret, pasteuriseret mælk (Danmark) med 1,0% fedt, rørsukker* 2,1%, kaffeekstrakt* 0,7%, laktaseenzym.", "Not Vegan"],
 ["Greek yogurt 10% fat", "Pasteuriseret mælk, fløde, mælkeprotein, yoghurtkulturer.", "Not Vegan"],
 ["Fjordland Kos Creme Brulée 266g", "Crème Brûlée (98%): helmelk, proteinredusert skummetmelk, kremfløte, sukker, modifisert maisstivelse, stabilisator (karragenan), aromaer, fargestoff (karotener). Pose (2%): Sukker.", "Not Vegan"],
 ["Fløtemysost skivet 150g Synnøve", "Pasteurisert melk, myse, fløte", "Not Vegan"],
 ["Synnøve Gudbrand 780g", "Pasteurisert melk, myse, geitost råstoff (geitmyse, geitfløte og pasteurisert geitmelk), fløte.", "Not Vegan"],
 ["Synnøve Fløtemys 480g", "Pasteurisert melk, myse, fløte", "Not Vegan"],
 ["Seterrømme 35 % FETT", "kremfløte, melkesyrekultur", "Not Vegan"],
 ["Kesam Original 7,1% 300g Tine", "Helmelk (ca. 190 g til 100 g ferdigvare), melkesyrekultur, løpe (mikrobiell)", "Not Vegan"],
 ["Tine Ekte Geitost 500g", "geitemyse, pasteurisert geitefløte, pasteurisert geitemelk", "Not Vegan"],
 ["Tine Stølstype Ekte Geitost 500g", "geitemyse, pasteurisert geitefløte, pasteurisert geitemelk", "Not Vegan"],
 ["Tine Gudbrandalsost 500g", "myse, pasteurisert geitemelk (144g til 100g ferdigvare), pasteurisert fløte, pasteurisert melk", "Not Vegan"],
 ["Gudbrandsdalsost", "myse, pasteurisert geitemelk (144g til 100g ferdigvare), pasteurisert fløte, pasteurisert melk", "Not Vegan"],
 ["Fløtemysost Lett", "Myse, pasteurisert melk, pasteurisert fløte (16 g til 100 g ferdigvare)", "Not Vegan"],
 ["Gudbrandsdalsost - skivet", "Myse,pasteurisert geitemelk (144g til 100g ferdigvare),pasteurisert fløte, pasteurisert melk", "Not Vegan"],
 ["Tine Skivet Gudbrandsdalsost 250g", "myse, pasteurisert geitemelk (144g til 100g ferdigvare), pasteurisert fløte, pasteurisert melk", "Not Vegan"],
 ["VANILJESAUS", "helmelk, kremfløte, 10 % sukker, modifisert stivelse (mais), stabilisator (johannesbrødkjernemel, guarkjernemel, karragenan), aroma, fargestoff (karotener)", "Not Vegan"],
 ["Piano Vaniljesaus 0,5l", "helmelk, kremfløte, 10 % sukker, modifisert stivelse (mais), stabilisator (johannesbrødkjernemel, guarkjernemel, karragenan), aroma, fargestoff (karotener)", "Not Vegan"],
 ["Kremfløte 37% 3dl Tine", "Kremfløte", "Not Vegan"],
 ["Tine Laktosefri Kremfløte 3dl", "kremfløte, stabilisator (karragenan)", "Not Vegan"],
 ["Geitmelk 0,3l Tine", "Geitemelk", "Not Vegan"],
 ["Akasie Honning", "Naturlig honning", "Not Vegan"],
 ["Honning No.4 Kremet Økol 350g Petters", "Naturlig honning", "Not Vegan"],
 ["Honning Ekte Smørmyk 400g", "Naturlig honning", "Not Vegan"],
 ["Helmelk 1l Q", "Helmelk (3,7% fett). pasteurisert og homogenisert", "Not Vegan"],
 ["Q whole milk, 3,7% fat", "Helmelk 4% fett. Homogenisert og pasteurisert", "Not Vegan"],
 ["Mascarpone 250g Latbri", "Pasteurisert fløte, surhetregulerende middel: sitronsyre e330.", "Not Vegan"],
 ["Karen Volf Muslibars Dark Chocolate 100g", "Oligofruktosesirup, mørk sjokolade 22% (sukker, kakaomasse, kakaosmør, emulgator (soyalecitin), vaniljeekstrakt), korn-crispies (hvetemel, mysepulver (melk), salt, gurkemeie, hevemiddel (E500)), havreflak 18%, korn crispies med kakao (maismel, sukker, rismel, hvetemel, fettfattig kakaopulver 5,3%, byggmalt ekstrakt, salt, glukosesirup, aroma, kanel), fuktighetsbevarende midler (sorbitolsirup, glycerol), fruktose, solsikkeolje, kokosflak, salt, emulgator (soyalecitin)", "Not Vegan"],
 ["Toffee Kjeks 133g Berthas", "Hvetemel, sukker, glukose-fruktose sirup, vegetabilsk fett (palme, sal, shea, mango), helmelkpulver, invertsukker, kakaomasse, kakaosmør, mysepulver (inneholder melk), fuktighetsbevarende middel (glycerol), rapsolje, hevemiddel (e503 og e500), emulgator (soyalecitin), salt, naturlig aroma, maltet byggekstrakt, fortykningsmiddel (karragen)", "Not Vegan"],
 ["Maxim Freaky Caramel 55g", "Mjölkchoklad/melke-/mælkechokolade med sötningsmedel/sødestoffer 29,1% (sötningsmedel (maltitol), kakaosmör, helmjölks-/helmelks-/sødmælkepulver, kakaomassa, emulgeringsmedel (sojalecitin), arom(a)er), mjölk-/melke-/mælkeprotein, hydrolyserat kollagen, kola-/karamelsmakande lager/lag 10,9% (fyllnadsmedel (polydextros), sojaolja, mjölk-/melke-/mælkeprotein, skummjölkpulver/melkepulver av skummet melk, stabiliseringsmedel (xylitol), solrosolja/solsikkeolje, arom(a)er, emulgeringsmedel (sojalecitin), salt), fuktighetsbevarande medel (glycerol), sojakrisp (sojaprotein, tapiokastärkelse/-stivelse, salt), kakaomassa, fyllnadsmedel (polydextros), arom(a)er, salt, syra (citronsyra), sötningsmedel/sødestof (acesulfam K, sukralos)", "Not Vegan"],
 ["Maxim Proteinbar Hunky Peanut 55g", "Mjölkchoklad/melke-/mælkechokolade med sötningsmedel/sødestoffer 29,1% (sötningsmedel (maltitol), kakaosmör, helmjölks-/helmelks-/sødmælkspulver, kakaomassa, emulgeringsmedel (sojalecitin), arom(a)er), mjölk-/melke-/mælkeprotein, hydrolyserat kollagen,\nkola-/karamellsmakande lager/lag (fyllnadsmedel (polydextros), mjölk-/melke-/mælkeprotein, sojaolja, skummjölkpulver/melkepulver av skummet melk, stabiliseringsmedel (xylitol), solrosolja/solsikkeolje, arom(a)er, emulgeringsmedel (sojalecitin), salt),\nfuktighetsbevarande medel (glycerol), jordnötter/peanøtter 7,2%, sojagranuler/soyagranulat, fyllnadsmedel (polydextros), arom(a)er (innehåller jordnötter/peanøtter), salt, arom(a)er (innehåller jordnötter/peanøtter och sesamfrön/sesamfrø), syra\n(citronsyra), sötningsmedel/sødestoff (acesulfam k, sukralos).", "Not Vegan"],
 ["Maxim Proteinbar Hero Chocolate 57g", "Mjölk-/melke-/mælkeprotein, vitchoklad/hvit sjokolade med sötningsmedel/sødestoff 16 % (sötningsmedel (maltitol), kakaosmör, helmjölk-/helmelks-/sødmelkspulver, emulgeringsmedel (sojalecitin), vanilj), mjölkchoklad/melke-/mælkechokolade med\nsötningsmedel/sødestoffer 16% (sötningsmedel (maltitol), kakaosmör, helmjölks-/helmelks-/sødmælkspulver, kakaomassa, emulgeringsmedel (sojalecitin), arom(a)er), hydrolyserat kollagen, choklad-/sjokoladesmakande lager/lag (fyllnadsmedel\n(polydextros), sojaolja, mjölk-/melkeprotein, skummjölk-/melkepulver av skummet melk/sødemælkspulver, stabiliseringsmedel (xylitol), kakaomassa, lågfett kakao, emulgeringsmedel (sojalecitin), arom(a)er, salt), fuktighetsbevarande medel\n(glycerol), sojakrisp (sojaprotein, lågfett kakao, tapiokastärkelse/-stivelse), kakaomassa, fyllnadsmedel (polydextros), arom(a)er, salt, syra (citronsyra), sötningsmedel/sødestof (acesulfam k, sukralos).", "Not Vegan"],
 ["SALTY PEANUT PROTEIN BAR", "mælke-/melkeproteiner, fugtighedsbevarende middel (glycerol), kollagenhydrolysat, søde-/søtstoffer (maltitol, sukralose), polydextrose, vand/vann, kakaosmør, sødmælks-/helmelkspulver, ristede jordnøddestykker/peanøttbiter, jordnødde-/peanøttpasta (3,2%), solsikkeolie, kakaomasse, fedtfattig/fettredusert kakao, aromaer, salt (0,22%), emulgator(lecithiner)", "Not Vegan"],
 ["Proteinbar White Choco Almond 55g Barebells", "Mælke-/melkeprotein, fuktighedsbevarende middel (glycerol), polydextrose, søde-/søtstoffer (maltitol, sukralose, acesulfamkalium/acesulfam k), kollagenhydrolysat, kakosmør, sødmælks-/helmelkspulver, vand/vann, ristede mandelstykker/-biter, solsikkeolje, soja/-soyaprotein, fedtfattig/fettredusert kakao, kakao, tapiokastivelse, aromaer, salt, emulgator (lecithiner), kakaomasse.", "Not Vegan"],
 ["White Salty Peanut Protein Bar", "mælke-/melkeproteiner, kollagenhydrolysat, fugtighedsbevarende middel (glycerol), søde-/søtstoffer, (maltitol, sukralose), polydextrose, ristede jordnøddestykker/peanøttbiter, kakaosmør, sødmælks-/helmelkspulver, vand/vann, solsikkeolie, aromaer (jordnød/peanøt), salt (0,37%), kakaomasse, emulgator (lecithiner).", "Not Vegan"],
 ["SOFT PROTEIN BAR salty chocolate", "Mælke-/melkeproteiner, søde-/søtstof (maltitol), kollagenhydrolysat, fyldemiddel/fyllstoff (polydextrose), fugtighedsbevarende middel (glycerol), kakaomasse, kakaosmør, sødmælkspulver/helmelkspulver, søde-/søtstof (xylitol), sojaolie/soyaolje, aromaer, fedtfattig/fettreducert kakao, emulgator (soja-/soyalecitin), havsalt, salt, søde-/søtstof (sukralose)", "Not Vegan"],
 ["Japp Smakfull Peanøtt og Karamell 276 g", "Sukker, peanøtter, kakaosmør, palmeolje, skummetmelkpulver, mysepulver (melk), kakaomasse, glukosesirup, peanøttmasse (3%), melkefett, peanøttbiter, sukret kondensert skummet melk, emulgatorer (soyalecitin, E476, solsikkelecitin, E471), fuktighetsbevarende middel (glycerol), rismel, invertsukker, karamellisert sukker, hasselnøttmasse, salt, aromaer.", "Not Vegan"],
 ["Crunchy dark Coating Bar", "mørk chokolade, sødestoffer 33% (kakaomasse, Maltitol, kakaosmør, lecitiner (soja), naturlig vaniljesmag), Mælkeprotein 21%,\nMaltitol, Hydret kollagen 8,5%, glycerol, Sojagryn, sojaflager 5%, Sojaprotein, kakaosmør, Solsikkeolie, polydekstros, sorbitol, Kakao 1,6%, Mælkeproteinflager 1,2%, Emulgeringsmiddel, lecitin, Naturlig aroma, jordnødder, sesamfrø", "Not Vegan"],
 ["Organic Walnuts", "Walnuts 80%", "Needs Verification"],
 ["Organic Walnuts", "Walnuts 100%", "Vegan"],
 ["Chocolate almonds", "Product contains: almonds.", "Needs Verification"],
 ["Walnut cake", "walnuts", "Needs Verification"],
 ["Organic Walnuts", "Walnuts, milk powder", "Not Vegan"],
 ["Scandinavian sauce", "potet, kremfløte, salt", "Not Vegan"],
 ["Scandinavian sauce", "potet, salt. Kan inneholde kremfløte.", "Needs Verification"],
 ["Soft Apricots", "Partially rehydrated dried apricots, preservative (unknown).", "Needs Verification"],
 ["Soft Apricots", "Partially rehydrated dried apricots, gelatin", "Not Vegan"],
 ["Peanut Butter Brownie", "peanuts", "Needs Verification"],
 ["Plant cream", "kokosfløte, vann, salt", "Vegan"],
 ["Unsweetened Apple Sauce", "ORGANIC APPLES (FROM FRESH, WHOLE, TRIPLE WASHED, RIPE ORGANIC APPLES).", "Vegan"],
 ["Non-Sorbate Pitted Prunes", "Pitted california dried plums.", "Vegan"],
 ["Mixed Herbs", "thyme, marjoram, oregano, parsley, sage, basil. top stir into your casseroles, tips stews and pasta sauces.", "Vegan"],
 ["Soft Eating Prunes", "Partially Rehydrated Pitted Prunes", "Vegan"],
 ["Pistachio nuts in-shell", "pistaches avec leur coquille grillées", "Vegan"],
 ["soft eating apricot", "Partially Rehydrated Dried Apricots Antioxidant: E220 (Sulphites). For allergens see ingredients in bold.", "Vegan"],
 ["Greengages", "Plums Variety Reine Claude 35/40 mm", "Vegan"],
 ["Organic chamomile herbal tea", "100% organic chamomile flowers", "Vegan"],
 ["Herbes de Provence", "THYME, MARJORAM, SAVORY, ROSEMARY, BASIL, SAGE, LAVENDER", "Vegan"],
 ["WALNUT HALVES & PIECES UNROASTED & UNSALTED", "ORGANIC WALNUTS. CONTAINS WALNUTS.", "Vegan"],
 ["M&S -FOOD- Chilli Flakes add vibrant heat to any d", "dried red chilli flakes STORAGE For Best Before End, see base of jar.", "Vegan"],
 ["Selection MANGO The Passion of Fruit", "Mango Fruchtsaftgetränk. Fruchtgehalt: 24%.\nZutaten: Wasser, Mangomark (24%), Zucker, Sauerungsmittel: Citronensäure, Vitamin C, natürliches Aroma.", "Vegan"],
 ["Cooked Beetroot", "Cooked beetroot in natural juices", "Vegan"],
 ["Balsamic Vinegar of Modena", "White Vinegar, Cooked Grape Must, Acidity (6%)", "Vegan"],
 ["GLAZE WITH BALSAMIC VINEGAR OF MODENA", "Moût de raisin cuit (61%) · Vinaigre balsamique de Modène (36%) · Amidon de maïs modifié · Epaississant : Gomme xanthane.", "Vegan"],
 ["Balsamic Vinegar of Modena", "Wine Vinegar, Cooked Grape Must, Acidity 6%", "Vegan"],
 ["SWEET PEPPER MEDLEY", "Peppers (32%), Beansprouts, Cabbage, Onions.", "Vegan"],
 ["2 Cape Hake Fillets", "defrosted 2 Hake (Merluccius capensis, Merluccius paradoxus) fillets", "Not Vegan"],
 ["Still Scottish Mountain Water", "Eau de source de montagne d'Écosse.", "Vegan"],
 ["Trader joe's, rainbow peppercorns", "BLACK PEPPERCORNS, WHITE PEPPERCORNS, GREEN PEPPERCORNS, PINK PEPPERCORNS", "Vegan"],
 ["Cajun seasoning", "paprika, mustard, thyme,red chillies", "Vegan"],
 ["Soft Prunes", "Partially rehydrated prunes - Preservative : E202.", "Vegan"],
 ["Organic Prunes", "Partially Rehydrated Dried Prunes", "Vegan"],
 ["SO Organic Figs", "Partially Rehydrated Dried Figs", "Vegan"],
 ["SO Organic Dates", "Partially Rehydrated Dried Dates", "Vegan"],
 ["Ripe & ready avocados", "Organic medium ripe and ready avocado", "Vegan"],
 ["Sea bass fillets", "Defrosted boneless sea bass fillets", "Not Vegan"],
 ["Cornflour", "Cornflour (contains Sulphites)", "Vegan"],
 ["Soft Pitted Dates", "Partially rehydrated pitted dates", "Vegan"],
 ["Peppery watercress, spinash & rocket salad", "watercress 40%, Spinash 40%, Rocket 20%", "Vegan"],
 ["Aged Balsamic Vinegar of Modena", "Grape must concentrate (Sulphites), Wine Vinegar (Sulphites) cooked grape must (Sulphites)", "Vegan"],
 ["Organic Pink Lady Apples", "Pink Lady ® (Cripps Pink) Apples", "Vegan"],
 ["Melon & Grapes", "Melon, Grape. Warning Whole grapes can present a choking hazard to small children. Caution This product may contain pips. STORAGE Keep refrigerated.", "Vegan"],
 ["Chickpeas in Brine", "avinžirniai, vanduo, druska, antioksidantas kalcio dinatrio EDTA.", "Vegan"],
 ["Vinaigre basalmique", "Moût de raisin cuit*. Vinaigre de vin*. Contient des sulfites. *Ingrédients issus de l'Agriculture biologique.", "Vegan"],
 ["Skippy Creamy Peanut Butter", "cacahuètes grillées, sucre, huiles végétales partiellement hydrogénées (colza, graine de coton, soja), sel", "Vegan"],
 ["Tomato Ketchup", "Tomates (148 g por 100 g de Tomato Ketchup), vinagre de alcohol, azúcar, sal, extractos de especias y hierbas aromáticas (contiene apio), especia.", "Vegan"],
 ["2:1 Gelierzucker", "Zucker, Geliermittel (Pektine), Säuerungsmittel (Citronensäure),  Konservierungsstoff (Kaliumsorbat), Sonnenblumenöl", "Vegan"],
 ["pop corn sucré", "sucre 42% , maïs sans OGM 39%, huile de tournesol", "Vegan"],
 ["Mix Buka Vegetales Original 100% Artesanales", "Camote, papa, aceite de maravilla, jugo de betarragas, sal.", "Vegan"],
 ["torsades bio semi complète", "semoule de _blé_ dur semi complet issu de l'agriculture biologique", "Vegan"],
 ["Wild Soul Bar Maní", "Pasta de dátiles (55%), maní picado (44.9%), sal de mar (0.1%).", "Vegan"],
 ["Pain bis demi complet", "farine de blé T80, eau, levain de blé naturel pur, sel de Guérande.", "Vegan"],
 ["Melon", "Melon (100%) (honeydew melon, cantaloupe melon).", "Vegan"],
 ["Organic Medjool Dates", "organic medjool dates with stones", "Vegan"],
 ["Soft Apricots", "Partially Rehydrated Dried Apricot (99%), Antioxidant (_Sulphur Dioxide_)", "Vegan"],
 ["Sweet chilli sauce", "Zucker, Wasser, Chilipaste (Chilipfeffer (16%), Kochsalz, Säuerungsmittel: Essigsäure), Spritessig, modifizierte Maisstärke, Kochsalz, getrockneter Knoblauch.", "Vegan"],
 ["Olives vertes denoyautees", "OLIVE - SEL-HUILE DE COLZA ET TOURNESOL - CONSERVATEUR: E202 (sorbate de potassium)", "Vegan"],
 ["Smoothie Açaí Boost", "Arándanos, Plátano en rodajas (ácido ascórbico y ácido cítrico como antioxidantes), Frutillas, Pulpa de Açaí, Frambuesas, Jugo concentrado de manzana y Dátiles.", "Vegan"],
 ["Mozzarella Light", "Pasterizirano mlijeko, sol, mikrobno sirilo, mljekarske kulture, kiselina: limunska kiselina. Masno otisnuti sastojci sadrže alergene.", "Not Vegan"],
 ["Erdnüsse geröstet und gesalzen", "97% Erdnusskerne, Sonnenblumenöl, Speisesalz.", "Vegan"],
 ["Asperges des sables des Landes IGP", "Asperges blanches Origine France Categorie 1 Calibre 16/22 mm", "Vegan"],
 ["Inca Kola", "Agua carbonatada, azúcar, ácido cítrico, benzoato de sodio, cafeína, saborizantes naturales y artificiales y tartrazina", "Vegan"],
 ["Vanilla extract", "Invert sugar syrup, glucose syrup, water, vanilla extract. ✓ Suitable for Vegans", "Vegan"],
 ["Peanut Butter 100% Crunchy", "Peanuts (100%) (23% granulated). Contains naturally occurring sugars.", "Vegan"],
 ["Arôme naturel de fleur d'oranger", "Eau, eau de fleur d'oranger,arôme naturel.", "Vegan"],
 ["Organic Apple Sauce", "ORGANIC APPLES, ASCORBIC ACID (ΤΟ MAINTAIN COLOR)", "Vegan"],
 ["Kania Orégano Picado", "oregano rubbed (south america)", "Vegan"],
 ["Organic Pitted Figs","Partially Rehydrated Dried Figs","Vegan"],
 ["Milk dessert","Partially Rehydrated Dried Figs","Needs Verification"],
 ["Organic Pitted Figs","Partially Rehydrated Dried Figs, milk powder","Not Vegan"],
 ["Japanese seasoning","水、食塩、砂糖","Vegan"],
 ["Japanese seasoning","水、食塩、","Needs Verification"],
 ["Japanese seasoning","水、食塩、未知物質","Needs Verification"],
 ["Japanese seasoning","水、牛乳、砂糖","Not Vegan"],
 ['Hardwood smoked sliced bacon','CURED WITH: WATER, MAY CONTAIN 2% OR LESS OF: SALT, SUGAR, SODIUM PHOSPHATES, SODIUM ERYTHORBATE, SODIUM NITRITE.','Needs Verification'],
 ['Quantified candy','Sugar, corn syrup, may contain 2% or less of: artificial flavor, gelatin, glycerin.','Not Vegan'],
 ['Quantified recipe','Sugar, corn syrup, may contain 2% or less of: milk, salt.','Not Vegan'],
 ['Quantified recipe','Sugar, corn syrup, may contain 2% or less of: honey, salt.','Not Vegan'],
 ['Quantified recipe','Sugar, corn syrup, may contain 2% or less of: salt, sugar. May contain gelatin.','Vegan'],
 ['Quantified recipe','Sugar, corn syrup, may contain 0.5% or less of: gelatin.','Not Vegan'],
 ['Quantified recipe','Sugar, corn syrup, may contain 2% or less of: salt, gelatin-free.','Vegan'],
 ["HORMEL, ALWAYS TENDER, EXTRA LEAN PORK CENTER CUT LOIN FILET, HONEY MUSTARD","**SOLUTION INGREDIENTS: WATER, HONEY MUSTARD MARINADE (WATER, HONEY, SPICES, BROWN SUGAR, VINEGAR, MUSTARD, HIGH FRUCTOSE CORN SYRUP, SALT, CORN SYRUP VINEGAR, WINE, APPLE CIDER VINEGAR, CONCENTRATED LEMON JUICE, CITRIC ACID), POTASSIUM LACTATE, SUGAR, PARTIALLY HYDROGENATED SOYBEAN OIL, SODIUM PHOSPHATES, SODIUM BICARBONATE, SALT, SODIUM DIACETATE. ***SAUCE INGREDIENTS: WATER, CORN STARCH, XANTHAN GUM, GLUTEN FREE.","Not Vegan"],
 ["PRE-CUT CHICKEN BREAST CHUNKS WITH RIB MEAT","BROTH INGREDIENTS: WATER, DEHYDRATED CHICKEN BROTH. SOLUTION INGREDIENTS: WATER, SALT, SODIUM PHOSPHATES.","Not Vegan"],
 ["EAT WELL EMBRACE LIFE, ZESTY SRIRACHA CARROT HUMMUS WITH CRACKERS","CARROT HUMMUS INGREDIENTS: NON-GMO WHITE BEANS, CARROTS, FAT FREE PASTEURIZED MILK WITH LIVE & ACTIVE CULTURES, HONEY, SOYBEAN AND/OR CANOLA AND/OR OLIVE OIL, TAHINI(GROUND SESAME), WATER, DIJON MUSTARD (MUSTARD SEEDS, WATER, VINEGAR, SALT, CITRIC ACID, POTASSIUM METABISULFITE), SRIRACHA SAUCE (CHILI, SUGAR, SALT, GARLIC, VINEGAR, POTASSIUM SORBATE, SODIUM BISULPHATE & XANTHAN GUM), SALT, GARLIC, SPICES, CITRIC ACID, XANTHAN GUM, POTASSIUM SORBATE TO MAINTAIN FRESHNESS., CRACKER INGREDIENTS: UNBLEACHED WHEAT FLOUR, FILTERED WATER, SESAME SEEDS, ORGANIC CANE JUICE, SUNFLOWER OIL, BARLEY FLAKES, DURUM SEMOLINA, SEA SALT, POPPY SEEDS.","Not Vegan"],
 ["ROASTED & SALTED CASHEWS AND CHOCOLATE COVERED CASHEWS, ROASTED & SALTED, CHOCOLATE","CHOCOLATE COVERED CASHEWS INGREDIENTS: CHOCOLATE COVERED CASHEWS (MILK CHOCOLATE [SUGAR, COCOA BUTTER, MILK, CHOCOLATE LIQUOR, SOY LECITHIN (AN EMULSIFIER), VANILLA], CASHEWS, GUM ARABIC, CORN SYRUP, SUGAR, CERTIFIED CONFECTIONER'S GLAZE [FOOD GRADE LAC RESIN])., ROASTED & SALTED CASHEWS INGREDIENTS: CASHEWS, VEGETABLE OIL (PEANUT, COTTONSEED, SOYBEAN AND/OR SUNFLOWER SEED), SEA SALT.","Not Vegan"],
 ['Grilled veggies zucchini','Grilled zucchini.','Needs Verification'],
 ["Sonnenblumen Kernbrot","_Roggenvollkornschrot_, Wasser, Sonnenblumenkerne, _Roggenvollkornmehl_, Speisesalz, _Gerstenmalzextrakt_, Zuckerrübensirup, Hefe.","Vegan"],
 ["Hafer-Drink+Calcium","Trinkwasser, Hafervollkorn (11 %), Sonnenblumenöl, Meerestotalge, Meersalz","Vegan"],
 ["salsa street burger","agua, aceite vegetal, azúcar, almidón modificado de papa, sal, almidón modificado de maíz, pimentón rojo molido, eneldo","Vegan"],
 ["Finvalsede havregryn","Havregryn. Kan indeholde spor af hvede og rug.","Vegan"],
 ["paccheri","Krupica od durum pšenice. Može sadržavati tragove soje i gorušice.","Vegan"],
 ["Camembert","Französischer Camembert aus pasteurisierter Kuhmilch","Not Vegan"],
 ["Putenbrustfilet Teilstück","100% Putenfleisch","Not Vegan"],
 ["Fresh Welsh Milk Semi-Skimmed","Llaeth.","Not Vegan"],
 ["Basilicum","Basilikum 100%","Vegan"],
 ["Marion Blackberries / Mûres Marion","Marion blackberries.","Vegan"],
 ["Good Life Ragi Flour","Ragi","Vegan"],
 ["Beer","contient du malt d'_orge_.","Needs Verification"],
 ["Sprite","Sprite","Needs Verification"],
 ["Falafels","Typical values Energy Fat","Needs Verification"],
 ["Uncertain","Wasser, Gerstenmalz, unidentified powder","Needs Verification"],
 ["Pasta","Krupica od durum pšenice. Može sadržavati tragove soje. Sadrži mlijeko.","Needs Verification"],

 ['Coconut drink','Coconut milk, water','Vegan'],
 ['Candy','Sugar, gelatin','Not Vegan'],
 ['Oat milk','Oats, water. May contain milk','Vegan'],
 ['Mix','Rice, salt. Contains: milk','Not Vegan'],
 ['Drink','Water, vitamin D3','Vegan'],
 ['Drink','Water, sugar,','Needs Verification'],
 ['Cherries','Cherries, water, (preservative','Needs Verification'],
 ['Soap','Water, sodium tallowate','Not Vegan'],
 ['Green beans','Green beans','Vegan'],
 ['Cauliflower','Cauliflower','Vegan'],
 ['Fresh grapes','Grapes','Vegan'],
 ['Raisins','GOLDEN RAISINS, SULFUR DIOXIDE (PRESERVATIVE).','Vegan'],
 ['Eggs','_Eggs_.','Not Vegan'],
 ['Duck breast','duck breast','Not Vegan'],
 ['Halibut','halibut','Not Vegan'],
 ['Fish','sea bream','Not Vegan'],
 ['Shellfish','scallops','Not Vegan'],
 ['Seafood','octopus','Not Vegan'],
 ['Game','pheasant','Not Vegan'],
 ['Plant-based seafood','seaweed, water','Vegan'],
 ['Vegetable','eggplant, water','Vegan'],
 ['Fresh cauliflower','Cauliflower, mysterystuff','Needs Verification'],
 ['Galettes','Processor Memory RAM storage display','Needs Verification'],
 ['Plant Butter','Oil, water, lactic acid (non-dairy)','Vegan'],
 ['Rice Bar','Rice, sunflower seed butter. May contain milk','Vegan'],
 ['JUST Egg burrito','Just Egg (water, mung bean protein, canola oil), wheat flour','Vegan'],
 ['JUST Egg burrito','Just Egg (water, mung bean protein, egg whites), wheat flour','Not Vegan'],
 ['Non-dairy creamer','Non-dairy creamer (water, casein)','Not Vegan'],
 ['Coral calcium','Coral calcium powder, rice flour','Not Vegan'],
 ['Rice flour','Rice flour, salt. May contain soy. Contains: milk.','Not Vegan'],
 ['Rice flour','Rice flour, salt. Contains: soy. Contains: milk.','Not Vegan'],
 ['Rice flour','Rice flour, salt. Contains: soy, may contain milk.','Vegan'],
 ['Coconut milk','Coconut-milk, water','Vegan'],
 ['Drink','Water, milk (almond), salt','Vegan'],
 ['Drink','Ingredients: water, milk (oat), salt','Vegan'],
 ['Cheesecake','Cashews, cheese (cashew), sugar, wheat flour','Vegan'],
 ['Cheesecake','Cashews, sour cream (cashew), sugar, wheat flour','Vegan'],
 ['Cheesecake','Cashews, sugar, coconut cream, wheat flour','Vegan'],
 ['Cheesecake','Cream cheese, sugar, eggs, wheat flour','Not Vegan'],
 ['Drink','Water, milk (almond, whey), salt','Not Vegan'],
 ['Drink','Water, milk (almond), whey, salt','Not Vegan'],
 ['Drink','Water, cow milk (almond), salt','Not Vegan'],
 ['Drink','Water, milk (almond). Contains: milk','Not Vegan'],
 ['Cheesecake','Cashews, cheese (cashew), eggs, sugar','Not Vegan'],
 ['Coconut milk','Coconut-milk, water, milk','Not Vegan'],
 ['Rice flour','Rice flour, salt; Contains: soy; Contains: eggs.','Not Vegan'],
 ['Rice flour','Rice flour, salt. May contain soy. Contains: no milk.','Vegan'],
 ['Cannelloni','Superior quality durum _wheat_ semolina. May contain traces of eggs, soybeans and mustard.','Vegan'],
 ['Honey','Honning','Not Vegan'],
 ['Fish','Merluza y agua.','Not Vegan'],
 ['Bison','BISON SIRLOIN.','Not Vegan'],
 ['Beans','Rajma','Vegan'],
 ['Organic mango chunks','Organic mangos.','Vegan'],
 ['Chips','68% Aardappelen, 31% zonnebloemolie, zout','Vegan'],
 ['Placeholder','undefined','Needs Verification'],
 ['No label','No visible en la imagen','Needs Verification'],
 ['Unknown food','Oatmeal, unidentified powder','Needs Verification'],
 ['Wine','Contains sulphites','Needs Verification'],
 ['Pasta','Superior quality durum _wheat_ semolina. May contain traces of eggs. Contains: milk.','Not Vegan'],
 ['Pasta','Superior quality durum _wheat_ semolina. May contain traces of eggs. Contient: honning.','Needs Verification']
];
for(const [name,ingredients,want] of TESTS)assert.equal(screen({name,ingredients,product_type:'food',label_language:'en'}).status,want, name+' — '+ingredients);
assert.ok(screen({name:'Drink',ingredients:'Water, vitamin D3'}).warnings.length);
assert.ok(screen({name:'Oat milk',ingredients:'Oats, water. May contain milk'}).warnings.length);
assert.ok(screen({name:'Cannelloni',ingredients:'Superior quality durum _wheat_ semolina. May contain traces of eggs, soybeans and mustard.'}).warnings.length);
if(process.argv.includes('--test')){
 const reviewedV30=[["Mango plant-based alternative to fromage frais","base de soja (eau, fèves de soja décortiquées (13,9%)), sucre, mangue (5%), jus de fruit de la passion à base de jus concentré, stabilisant (pectines), correcteurs d'acidité (citrates de sodium, acide citrique), phosphate tricalcique, sel marin, antioxygènes (extrait riche en tocophérols, esters d'acides gras de l'acide ascorbique), arômes, vitamines (B2, B12, D2), ferments de yaourt (S. thermophilus, L. bulgaricus). Peut contenir des traces de fruits à coque (pas d'arachides)."],["Barista Haver (new)","Base d'avoine (95,6%) (eau, avoine (10%)], huile de tournesol, fibres de chicorée, protéine de pois, correcteur d'acidité (phosphates de potassium), sel marin, vitamines B2, D2."],["Hummus Classique","Pois chiches 49,8%, huile de tournesol, sésame 11,4%, jus de citron (jus de citron, conservateur, E224 (sulfites)), ail, cumin, sel, antioxydant: E330, conservateur: E200, épaissisants: E412, E415."],["Becel ProActiv","Pflanzliche Öle und Fette (Sonnenblumen, Palm, Leinsamen, Raps), Trinkwasser, Speisesalz (0,2%), Emulgator (Lecithine*), natürliches Aroma, Essig, Vitamine (A,D), Farbstoff (Carotin), *aus Sonnenblumen"],["ERYTHRITOL BLEND ZERO CALORIE SUGAR SUBSTITUTE, ERYTHRITOL BLEND","ERYTHRITOL, OLIGOSACCHARIDES, NATURAL FLAVORS."],["GRANULAR ERYTHRITOL BLEND","ERYTHRITOL, OLIGOSACCHARIDES, NATURAL FLAVORS."],["ZERO CALORIES CONFECTIONERS ERYTHRITOL BLEND","ERYTHRITOL, OLIGOSACCHARIDES, NATURAL FLAVORS."],["ZERO CALORIES GRANULATED ERYTHRITOL BLEND","ERYTHRITOL, OLIGOSACCHARIDES, NATURAL FLAVORS."],["Kezz Chips Thai Chili","Kartoffeln, Rapsöl 25%, Gewürzzubereitung (Reismehl, Salz 1.3% (Schweiz), Dextrose, Zucker, Gewürze (Chili, Paprika), Knoblauch, natürliches Aroma, Hefeextrakt, Säuerungsmittel (Zitronensäure, Natriumacetat), Maltodextrin, Reisfasern)."],["Sprite Zero 1,5L","Acqua, anidride carbonica, acidificanti acido citrico e acido tartarico, correttore di acidità citrato trisodico, edulcoranti aspartame, acesulfame K e sucralosio, aromi naturali di limone e limetta. CONTIENE UNA FONTE DI FENILALANINA"],["Kezz Chips Sweet BBQ","Kartoffeln, Rapsöl 24%, Gewürzzubereitung (Zucker, Hefeextrakt, Tomaten, Maltodextrin, Säureregulator (Natriumacetat), Salz 0.2% (Schweiz), Dextrose, Kartoffelstärke, natürliches Aroma, Gewürze (Ingwer, Nelken), Zitronensaftpulver, Salz geräuchert, Salz, Raucharoma, Maltodextrin geräuchert, Farbstoff (Paprikaextrakt))."],["Kezz Chips Indian Pepper & Sea Salt","Kartoffeln, Rapsöl 25%, Gewürzzubereitung (Reismehl, Maltodextrin, Meersalz 1.6%, schwarzer Pfeffer, natürliche Aromen, Zucker,Tellicherry Pfeffer 0.1% (Indien), Säuerungsmittel (Zitronensäure))."],["SEASONAL FRUIT BLEND","CANTALOUPE MELON, HONEYDEW MELON, WATERMELON, PINEAPPLE, GRAPES, KIWI."],["Seasonal Fruit Blend","CANTALOUPE MELON, HONEYDEW MELON, WATERMELON, PINEAPPLE, GRAPES, KIWI."],["SEASONAL BLEND","CANTALOUPE MELON, HONEYDEW MELON, WATERMELON, PINEAPPLE, GRAPES, KIWI."],["Seasonal Blend","CANTALOUPE MELON, HONEYDEW MELON, WATERMELON, PINEAPPLE, GRAPES, KIWI."],["Heineken","EAU - MALT D'_ORGE_ - EXTRAIT DE HOUBLON"],["Räuchertofu Black Forest","Tofu* 91% (graines de soja* 55%, eau, agents de coagulation : chlorure de magnésium, sulfate de calcium), sauce de soja* (eau, graines de soja*, blé*, sel marin), oignons*, carvi*, persil*. *issus de l'agriculture biologique. Peut contenir des traces de fruits à coque, céleri, moutarde et sésame."],["Gazpacho","Tomate, poivron, concombre, oignon, huile d'olive vierge extra, vinaigre de vin, sel, ail, jus de citron."],["Peanut Butter - Crunchy","roasted peanuts 84%, peanuts pieces 16%"],["Pommes rissolées","Pommes de terre - huile de tournesol - stabilisant : diphosphates - dextrose."],["Pommes rissolees","Pommes de terre - huile de tournesol - stabilisant : diphosphates - dextrose."],["Pommes de Terre Frites","Pommes de terre - huile de tournesol - stabilisant : diphosphates - dextrose."],["Paprika Trio","41,5% Paprika rot, Sonnenblumenkerne, passierte Tomaten', Sonnenblumenöl, 8,5% Paprika gelb, Wasser, 3,5% Paprika grün, Reisgrieß, Agavendicksaft, Zitronensaftkonzentrat, getrocknete Tomaten, Gewürze, Rauchsalz (Meersalz, Rauch), Meersalz."],["Purée de cacahuètes","peanuts* - * resulting from biological agriculture"],["Lay's tamaño L corte Americano","Papas, aceite de girasol (TBHQ) y sal."],["Lay's + Producto corte Americano","Papas, aceite de girasol (TBHQ) y sal."],["Lay's Receta Campesina","Papas, aceite de girasol (TBHQ) y sal."],["Foodspring  peanut butter","100% peanut butter"],["Peanut Butter","100% peanut butter"],["Paprika doux bio","Paprika doux* moulu. *Produit issu de l'Agriculture Biologique"],["Granola con Avena Mixed Berries","Oat (71%), sugar, sunflower oil, wheat flour (6.5%), corn fibers, glucose syrup, chuffed barley (2.5%), frutti liofilizzati (2.5%) (ribes nero, mirtilli), emulsionante (lecitina di soia), aroma naturale di spezie, aroma naturale, estratto di malto d'orzo. Per gli allergeni vedi ingredienti in grassetto. Può contenere glutine da altri cereali, frutta a guscio."],["Änglamark Spaghetti Fullkorn 500g","Økologisk fullkornsdurumhvete (EU)."],["Fusilli Fullkorn 500g","Økologisk fullkornsdurumhvete (EU)."],["Änglamark Lasagne 500g","Økologisk fullkornsdurumhvete (EU)."],["PIZZA base - Fonds de pizza (","amidon de maïs, levain 14% (farine de riz, eau), eau, farine de riz, amidon de pomme de terre, amidon de riz, farine de maïs, sirop de glucose, levure 2,2%, alcool éthylique, épaississant : hydroxypropylméthylcellulose ; dextrose, huile d'olive extra vierge 1,6%, huile de tournesol, fibre végétale (psyllium), sel iodé (sel, iodure de potassium), protéines de soja, poudres à lever : glucono-delta-lactone, bicarbonate acide de sodium ; acidifiants : acide tartrique, acide citrique."],["Sopps Makaroni Snarkokt 650g","Mel av durumhvete"],["Spaghettini 450g Sopps","Mel av durumhvete"],["Sopps Riflet Grateng Makaroni 650g","Mel av durumhvete"],["Coca-Cola 0,5l","Kullsyreholdig vann, sukker, fargestoff (karamell E150d), surhetsregulerende middel (E338), naturlige aromaer (inkl. koffein)."],["Coca-Cola 1,5l","Kullsyreholdig vann, sukker, fargestoff (karamell E150d), surhetsregulerende middel (E338), naturlige aromaer (inkl. koffein)."],["Coca-Cola","Kullsyreholdig vann, sukker, fargestoff (karamell E150d), surhetsregulerende middel (E338), naturlige aromaer (inkl. koffein)."],["Mandorle Bio","Amandes*. *issu de l'agriculture biologique. Peut contenir des traces de fruit à coque et d'arachides."],["bio penne pasta","Krupica od durum pšenice iz ekološkog uzgoja. Može sadržavati soju i jaja u tragovima."],["Coca-Cola Zero","Kullsyreholdig vann, fargestoff (E150d), surhetsregulerende middel (E338, E331), søtstoff (aspartam, acesulfam K), naturlige aromaer (inkl. koffein). Inneholder en fenylalaninkilde."],["Coca-Cola uten Sukker 4stk x 1,5l, 6l","Kullsyreholdig vann, fargestoff (E150d), surhetsregulerende middel (E338, E331), søtstoff (aspartam, acesulfam K), naturlige aromaer (inkl. koffein). Inneholder en fenylalaninkilde."],["BALSAMIC ORGANIC VINEGAR OF MODENA, BALSAMIC","ORGANIC WINE VINEGAR, ORGANIC CONCENTRATED GRAPE MUST AND ORGANIC COOKED GRAPE MUST."],["Trio de quinoa Blanc, Rouge et Noir","Quinoa blanc* 34%, quinoa rouge* 33%, quinoa noir* 33% *bio. Peut contenir des traces de céréales contenant du gluten et du soja."],["Kalettes","Kalettes"],["Mann's, kalettes","Kalettes"],["4 earth, kalettes, a delicious new hybrid of kale & brussels sprouts","Kalettes"],["tofu","Ingredientes: Proteína de soya, agua y cloruro de calcio"],["Tofu","Ingredientes: Proteína de soya, agua y cloruro de calcio"],["100% pur jus Raisin bio","Jus de raisins issus de l'agriculture biologique."],["Pur jus de raisin bio","Jus de raisins issus de l'agriculture biologique."],["Huile d'olive vierge extra non filtrée","Huile d'olive de catégorie supérieure obtenue directement des olives et uniquement pår des procédés mécaniques."],["Nudeln Bio-Vollkorn Spaghetti","Hartweizenvollkorngrieß"],["Vollkorn Penne","Hartweizenvollkorngrieß"],["Pennen Vollkorn","Hartweizenvollkorngrieß"],["100% Pindakaas met stukjes","Ingrediënten: pinda. Waarvan toegevoegde suikers 0 g per 100 g en waarvan toegevoegd zout 0 g per 100 g."],["100% Pindakaas squeezer","Ingrediënten: pinda. Waarvan toegevoegde suikers 0 g per 100 g en waarvan toegevoegd zout 0 g per 100 g."],["Tortilla Wraps Flour","Farine de blé, eau, stabilisant (glycérol), huiles végétales (colza, tournesol), émulsifiant (mono - et diglycérides d'acides gras), dextrose, poudres à lever (bicarbonate de sodium, diphosphates), sel de cuisine."],["Wraps Flour","Farine de blé, eau, stabilisant (glycérol), huiles végétales (colza, tournesol), émulsifiant (mono - et diglycérides d'acides gras), dextrose, poudres à lever (bicarbonate de sodium, diphosphates), sel de cuisine."],["Flocons d’avoine","Flocons d’avoine"],["Oat Flakes","Flocons d’avoine"],["Australian Organic Creamy Style Rolled Oats","Flocons d’avoine"],["Cumin Moulu Bio","Graines de cumin* moulues. *Produit issu de l'Agriculture Biologique."],["Erdnüsse pikant gewürzt","erdnusskerne, salz, reismehl, geliermittel (e414), stabilisator (e420), kartoffelstärke, hefeextrakt, gewürze (mit paprika), zwiebelpulver, gewürzextrakt, johannisbrotkernmehl."],["GRANULAR SWEETENER, GRANULAR","ERYTHRITOL, PREBIOTIC OLIGOSACCHARIDES, AND NATURAL FLAVORS."],["GRANULAR ULTIMATE SUGAR REPLACEMENT","ERYTHRITOL, PREBIOTIC OLIGOSACCHARIDES, AND NATURAL FLAVORS."],["CONFECTIONERS SWEETENER, CONFECTIONERS","ERYTHRITOL, PREBIOTIC OLIGOSACCHARIDES, AND NATURAL FLAVORS."],["Alus BREWDOG PUNK ipa","Eau, malt d'orge, houblons, levure"],["Huile d'olive","HUILE D'OLIVE VIERGE EXTRA-BIOLOGIQUE."],["Tortillas à base de farine de blé","farine de _blé_ 66%, huile de colza, humectant (glycérol), épaississants (carboxyméthylcellulose de sodium, gomme guar), poudres à lever (carbonates de sodium, diphosphates), sel de cuisine, acidifiant (acide malique), émulsifiant (mono - et diglycérides d'acides gras), dextrose, conservateurs (propionate de sodium, sorbate de potassium)"],["Farine de Drêche Blonde","Drêches issues de malt de céréales biologiques 100% (_orge_, _blé_)."],["Farine de Drêche Ambrée","Drêches issues de malt de céréales biologiques 100% (_orge_, _blé_)."],["Farine de Drêche Brune","Drêches issues de malt de céréales biologiques 100% (_orge_, _blé_)."],["Snack Artesanal de Camotes, Papas Exóticas y Camotes con Betarragas","Camote, variedad de papas exóticas estacionales, aceite alto oleico 100% de girasol y/o aceite 100% de girasol, jugo y/o pulpa de betarraga natural (1,4%) y sal de mar."],["Patagonia","Camote, variedad de papas exóticas estacionales, aceite alto oleico 100% de girasol y/o aceite 100% de girasol, jugo y/o pulpa de betarraga natural (1,4%) y sal de mar."],["Vinagre de vino de jerez reserva","100% sherry vinegar"],["Imsdal 0,5l flaske","Kildevann"],["Imsdal 0,65l","Kildevann"],["Imsdal 1,5l flaske","Kildevann"],["Cashew","CASHEWNÜSSE, Gewürzzubereitung (Paprika, Salz 1.4% (Schweiz), Zwiebeln, Hefeextrakt, Farbstoff (Paprikaextrakt) Raucharoma, Chiliextrakt), Glukose. Kann andere Schalenfrüchte (Nüsse) und Erdnüsse enthalten."],["Couscous","Durumhvede"],["Fusilli No 48","Durumhvede"],["Rummo Riccioli 500g","Durumhvede"]];
 for(const [name,ingredients] of reviewedV30)assert.equal(screen({name,ingredients,product_type:'food',label_language:'en'}).status,'Vegan','v30 exact independently reviewed label '+name);
 const audited=[
  ['Fruit preserve','Sucre,pommes (29%),poires (15%),eau, jus d\'orange,vinaigre,cannelle (0,1%), arôme,épaississants:pectine et alginate de sodium.','Vegan'],
  ['White chocolate','Cukor, kakaóvaj, sovány tejpor, teljes tejpor, tejszínpor, tejsavópor, laktóz (tejből), tejzsír','Not Vegan'],
  ['Pure juice','Water, sugar, unknown powder','Needs Verification'],
  ['Dutch salad','water, zout, magere melk','Not Vegan'],
  ['Salted Chips','66,7 % brambory, 32 % řepkový olej, 1,3 % jedlá sůl','Vegan'],
  ['Cheese','Pasteurisierte KUHMILCH, Speisesalz, Reifungskulturen, mikrobielles Lab','Not Vegan'],
  ['Balsamic Vinegar of Modena','Wine vinegar, concentrated grape must, coloring (caramel (E-150d)).','Vegan'],
  ['Blueberry muffin','Dadels (59%), rozijnen (15%), cashewnoten (14%), amandelen (10%), gevriesdroogde bosbessen (1%), natuurlijk aroma.','Vegan'],
  ['Milk 2.8%','tej','Not Vegan'],
  ['Nonsense','price 1.50','Needs Verification'],
  ['British whole cucumber','British whole cucumber','Vegan'],
  ['Blanched Hazelnuts','blanched hazelnuts','Vegan'],
  ['Macintosh Apples','Fresh Organic Macintosh Apples.','Vegan'],
  ['Best of British Apples','Robijn apples.','Vegan'],
  ['Berry Medley','Raisins (55 %) • Fraises (22 %) - Framboises (10 %) • Mûres (9 %) - Myrtilles (4 %).','Vegan'],
  ['Cacao delight',"Dadels (48%), cashewnoten (30%), rozijnen (16%), magere cacaopoeder (6%), natuurlijke aroma's",'Vegan'],
  ['Turkey rice','Riz blanc cuit de Camargue 40,3%, escalope de dinde 22,8% (origine France), courgettes 19%, sel.','Not Vegan'],
  ['Snack','carne 100% wagyu, sal de mar, merkén, orégano, pimienta, glutamato monosódico.','Not Vegan'],
  ['Unknown product','Processor, Memory (RAM), Storage, Display, Battery','Needs Verification'],
  ['Apple juice','ingredients','Needs Verification'],
  ['Beer','Contains sulphites','Needs Verification'],
  ['Grapes','Grapes, sulphites','Vegan'],
  ['Unknown snack','sulphites, natural flavors','Needs Verification'],
  ['Beer',"Contient du malt d'orge.",'Needs Verification'],
  ['Unclear snack','Natural flavors','Needs Verification']
 ];
 for(const [name,ingredients,want] of audited)assert.equal(screen({name,ingredients,product_type:'food',label_language:'en'}).status,want,'Remaining-review fixture '+name);

 const natural=screen({name:'Barbecue potato chips',ingredients:'Potatoes, vegetable oil, natural flavors, salt',product_type:'food',label_language:'en'});
 assert.equal(natural.status,'Vegan');
 assert.ok(natural.warnings.some(w=>/natural flavors/i.test(w)),'Bulk classification must persist the named natural-flavors warning');
 const animalNatural=screen({name:'Chips',ingredients:'Potatoes, natural flavors, milk powder',product_type:'food',label_language:'en'});
 assert.equal(animalNatural.status,'Not Vegan','Declared animal ingredient remains decisive');

 const app=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const begin=app.indexOf('/* VV_SHARED_CATALOG_BEGIN:');const finish=app.indexOf('/* VV_SHARED_CATALOG_END */',begin);assert.ok(begin>=0&&finish>begin,'Shared browser module present');
 const shared=readFileSync(new URL('../supabase/functions/vv-live-product-lookup-v1/catalog-screen.mjs',import.meta.url),'utf8').split('\n').slice(1).join('\n').replace(/export const VERSION=RULE_VERSION\+'-catalog-v\d+';/,"const VERSION='"+VERSION+"';").replaceAll('export function ','function ');
 assert.ok(app.slice(begin,finish).includes(shared),'Browser and server classifier rules must be identical');
 const browser=new Function('classify','vvNonFoodResult','vvUntrustedFoodIssue','vvLabelScreen',app.slice(begin,finish)+';return vvSharedClassify;')(classify,vvNonFoodResult,vvUntrustedFoodIssue,vvLabelScreen);
 for(const [name,ingredients,want] of TESTS){const db=screen({name,ingredients,product_type:'food',label_language:'en'}),client=browser(ingredients,name,'en');assert.equal(client.status,db.status,'Browser and bulk parity: '+name);assert.deepEqual(client.ambiguityWarnings,db.warnings,'Browser warning parity: '+name);}
 const marker=app.match(/const vvCurrentCatalogScreenVersion='([^']+)';/);
 assert.equal(marker?.[1],VERSION,'Customer scanner must recognize the classifier version used by this job');
 const start=app.indexOf('const vvCurrentCatalogScreenVersion=');
 const end=app.indexOf('function vvImportedIdentityRelation(',start);
 assert.ok(start>=0&&end>start);
 const stored=new Function('vvSharedClassify','vvNonFoodResult','sameBarcode','vvImportedIdentityRelation',app.slice(start,end)+';return {vvImportedStoredResult,vvImportedAnimalScreen};');
 const ordinary={status:'Needs Verification',ambiguityWarnings:[]};
 const fixture=(status,ingredients,version=VERSION,reasons=['Saved evidence'])=>({code:'00012345678905',brand:'Fixture',name:'Fixture product',ingredients,screen_status:status,screen_version:version,screened_at:'2026-12-30',screen_evidence_hash:'evidence',screen_reasons:reasons});
 const source=(...rows)=>({_vvImported:true,code:'00012345678905',_vvNutritionRecords:rows});
 const result=stored(()=>ordinary,()=>ordinary,(a,b)=>a===b,()=> 'match');
 assert.equal(result.vvImportedStoredResult('Tilapia',source(fixture('Not Vegan','Tilapia'))).status,'Not Vegan');
 assert.equal(result.vvImportedAnimalScreen('00012345678905',source(fixture('Not Vegan','Tilapia'))).status,'Not Vegan');
 assert.equal(result.vvImportedStoredResult('Tilapia',source(fixture('Not Vegan','Tilapia','51629d162e4cdfaf-catalog-v9'))).status,'Not Vegan');
 assert.equal(result.vvImportedAnimalScreen('00012345678905',source(fixture('Not Vegan','Tilapia','51629d162e4cdfaf-catalog-v9'))).status,'Not Vegan');
 assert.equal(result.vvImportedStoredResult('Water, salt',source(fixture('Vegan','Water, salt','51629d162e4cdfaf-catalog-v9',['Complete ingredient label screened after non-substantive formatting normalization.']))).status,'Vegan');
 assert.equal(result.vvImportedStoredResult('Water, milk (almond)',source(fixture('Vegan','Water, milk (almond)',VERSION,['Complete declared ingredient list consists solely of identified plant or mineral ingredients.']))).status,'Vegan');
 assert.equal(result.vvImportedStoredResult('Tilapia',source(fixture('Not Vegan','Tilapia','unknown-catalog-v99'))),null);
 assert.equal(result.vvImportedStoredResult('Tilapia',source(fixture('Not Vegan','Tilapia'),fixture('Vegan','Tilapia'))),null);
 assert.equal(result.vvImportedStoredResult('New ingredients',source(fixture('Not Vegan','Tilapia'))),null);
 assert.equal(result.vvImportedStoredResult('Tilapia',{...source(fixture('Not Vegan','Tilapia')),_vvCatalogConflict:true}),null);
 // Regression: a precise foreign precautionary label cannot be overridden by
 // stale Not Vegan receipts in either customer-facing exact-barcode reader.
 const identityStart=app.indexOf('function vvImportedIdentityRelation(');
 const identityEnd=app.indexOf('function vvImportedIdentityMatch(',identityStart);
 const exactIdentity=new Function('clean','vvGenericIdentity',app.slice(identityStart,identityEnd)+';return vvImportedIdentityRelation;')(x=>String(x??'').replace(/\s+/g,' ').trim(),x=>!String(x??'').trim()||/^(?:mix|product|food|item|unknown|unnamed|not available|seasoning mix|sauce mix)$/i.test(String(x).trim()));
 const actual=stored(browser,vvNonFoodResult,(a,b)=>a===b,exactIdentity);
 const receipts=[
  ['Rice snack','Arroz, agua, sal. Puede contener leche.','es','Vegan'],
  ['Danish test food','Vand, salt, sukker. Kan indeholde spor af soja. Indeholder: mælk.','da','Not Vegan'],
  ['Danish test food','Vand, salt, sukker. Kan indeholde spor af soja. Indeholder: æg.','da','Not Vegan'],
  ['Danish test food','Vand, salt, sukker. Kan indeholde spor af mælk.','da','Vegan'],
  ['German snack','Wasser, Salz. Kann Spuren von Milch enthalten.','de','Vegan'],
  ['Lentil snack','Lentilles, eau, sel. Peut contenir du lait.','fr','Vegan'],
  ['Polish candy','cukier, woda. Może zawierać żelatyna, mleko.','pl','Vegan'],
  ['Czech candy','cukr, voda. Může obsahovat želatina.','cs','Vegan'],
  ['French snack','Eau, sel, arômes naturels, lait. Peut contenir soja.','fr','Not Vegan'],
  ['French snack','Eau, sel. Peut contenir soja. Contains: milk.','fr','Not Vegan'],
  ['Candy','Sugar, corn syrup, may contain 2% or less of: gelatin.','en','Not Vegan']
 ];
 for(const [name,ingredients,lang,want] of receipts){
  const cold=browser(ingredients,name,lang);assert.equal(cold.status,want,ingredients);
  if(want==='Vegan')assert.ok(cold.ambiguityWarnings.some(w=>/cross-contact|precautionary/i.test(w)),ingredients);
  for(const version of ['188be4f44963fdb4-catalog-v12','552aa7c22fcccea1-catalog-v20',VERSION]){
   const row={...fixture('Not Vegan',ingredients,version),name,label_language:lang,product_type:'food'};
   const ext={...source(row),brands:row.brand,product_name:name,_vvType:'food'};
   const expected=want==='Vegan'||(name==='Candy'&&version.endsWith('-v12'))?null:'Not Vegan';
   assert.equal(actual.vvImportedStoredResult(ingredients,ext)?.status??null,expected,'saved '+version+' '+ingredients);
   assert.equal(actual.vvImportedAnimalScreen(row.code,ext)?.status??null,expected,'animal '+version+' '+ingredients);
   assert.equal(actual.vvImportedStoredResult(ingredients,{...ext,_vvCatalogConflict:true}),null);
   assert.equal(actual.vvImportedAnimalScreen(row.code,{...ext,_vvCatalogConflict:true}),null);
   assert.equal(actual.vvImportedStoredResult(ingredients,{...ext,brands:'Other brand'}),null);
   assert.equal(actual.vvImportedAnimalScreen(row.code,{...ext,product_name:'Different product'}),null);
  }
 }
 // Exact Swedish animal evidence must override previously false Vegan receipts.
 for(const [name,ingredients,want] of TESTS.slice(0,5)){
  const row={...fixture('Vegan',ingredients,'a68a9b0f9b4d9c9b-catalog-v1'),name,product_type:'food',label_language:'en'};
  const ext={...source(row),brands:row.brand,product_name:name,_vvType:'food'};
  assert.equal(actual.vvImportedStoredResult(ingredients,ext)?.status??null,want,'Swedish old Vegan receipt '+name);
  assert.equal(actual.vvImportedAnimalScreen(row.code,ext),null);
 }
 // Danish mandatory-after-advisory must override a previously false Vegan receipt.
 for(const [name,ingredients,lang,want] of receipts.filter(x=>x[2]==='da')){
  for(const version of ['552aa7c22fcccea1-catalog-v23','552aa7c22fcccea1-catalog-v26',VERSION]){
   const row={...fixture('Vegan',ingredients,version),name,label_language:lang,product_type:'food'};
   const ext={...source(row),brands:row.brand,product_name:name,_vvType:'food'};
   assert.equal(actual.vvImportedStoredResult(ingredients,ext)?.status??null,want,'prior Vegan receipt '+version+' '+ingredients);
   assert.equal(actual.vvImportedAnimalScreen(row.code,ext),null,'Vegan receipt cannot be an animal override');
   const notVegan={...row,screen_status:'Not Vegan'};
   const other={...source(notVegan),brands:row.brand,product_name:name,_vvType:'food'};
   assert.equal(actual.vvImportedStoredResult(ingredients,other)?.status??null,want==='Not Vegan'?'Not Vegan':null,'prior Not Vegan receipt '+version+' '+ingredients);
   assert.equal(actual.vvImportedAnimalScreen(row.code,other)?.status??null,want==='Not Vegan'?'Not Vegan':null);
  }
 }
 // Exact live-catalog regression samples: actual meat/egg/cheese declarations
 // must beat precautionary text; reliable plant-only labels retain named notices.
 for(const [name,ingredients,lang,want] of [["Bratkartoffel Pfanne", "35% frittierte Kartoffeln (Kartoffeln, Sonnenblumenöl, Dextrose), 22% Paprika, Zwiebeln, 12% flüssig gewürzte, gegarte Hähnchenbrust (11% Hähnchenbrust, Stärke Dextrose, Speisesalz), 11% Broccoli, Rapsöl, Wasser, Speisesalz, Palmfett, Knoblauch, Gewürze, Emulgator: Lecithine (enthält Soja). Kann Spuren von Weizen, Gerste, Roggen, Hafer, Krebstieren, Eiern, Fisch, Milch, Sellerie, Senf und Weichtieren enthalten.", "en", "Not Vegan"], ["3x Steinofen Pizza Margherita", "Weizenmehl, Trinkwasser, 14,5% Tomatenpuree, 6,7% Edamer, 6,7% schnittlester Mozzarella, Rapsöl, Hefe, Zucker, jodiertes Speisesalz (Speisesalz, Kaliumjodat), Weizenstärke, Kartoffelstärke, Gewürze, Oregano. Kann Spuren von Lupinen, Fisch, Soja, Sellerie und Senf enthalten!", "en", "Not Vegan"], ["Jaffa cakes", "Zucker, Glukose-Fruktose-Sirup, Orangensaft aus Orangensaftkonzentrat 11 %, Weizenmehl, Kakaomasse', Hühnervollei 6 %, Palmfett, Kakaobutter', Stabilisator: Sorbit; Weizenstärke, Geliermittel: Pektine; Säuerungsmittel: Citronensäure; Emulgatoren: Mono - und Diglyceride von Speisefettsäuren, Lecithine (Soja); Tapiokastärke, Backtriebmittel: Ammoniumcarbonate, Natriumcarbonate; Aromen, Säureregulator: Natriumcitrate; Speisesalz. Kann Spuren von Milch enthalten.", "en", "Not Vegan"], ["Duchess potatoes", "Kartoffeln, Sonnenblumenöl, Speisesalz, Dextrose, Zwiebelpulver, Stabilisator: Hydroxypropylmethylcellulose; Emulgator: Mono - und Diglyceride von Speisefettsäuren; Gewürze. Kann Spuren von Milch enthalten.", "en", "Vegan"], ["Alaska Pollock Fillets Coated in Golden Breadcrums", "68% Alaska-Seelachsfilet, Weizenmehl, Wasser, Speisesalz, Stärke, Gewürze (Paprika, Weißer Pfeffer), Hefe. Kann Spuren von Milch, Senf und Ei enthalten.", "en", "Not Vegan"], ["Geflügel Salami mit Rind", "Putenfleisch*/**, Rinderfleischfett**, Speisesalz, Dextrose, Gewürze, färbendes Lebensmittel Rote Bete Pulver, Antioxidationsmittel (Natriumascorbat), Konservierungsstoff (Natriumnitrit), Reifekulturen, Rauch. 100 g Salami werden hergestellt aus 114 g Putenfleisch. *ITW-Fleisch, **QS-Ware Kann Spuren von Haselnüssen, Mandeln, Walnüssen, Milch und Senf enthalten. Von Natur aus glutenfrei.", "en", "Not Vegan"], ["Salted Whole Cashews", "Noix de cajou, huile de soja et/ou d'arachide, sel de mer. peut contenir des protéines d’arachides, d'autres noix, dụ lait, protéine de soja et/ou du blé.", "en", "Vegan"]]){
  const cold=browser(ingredients,name,lang);
  assert.equal(cold.status,want,name);
  assert.equal(screen({name,ingredients,product_type:'food',label_language:lang}).status,want,name);
  for(const oldStatus of ['Vegan','Not Vegan']){
   const row={...fixture(oldStatus,ingredients,'552aa7c22fcccea1-catalog-v20',['Complete ingredient label screened after non-substantive formatting normalization.']),name,label_language:lang,product_type:'food'};
   const ext={...source(row),brands:row.brand,product_name:name,_vvType:'food'};
   const expected=want==='Vegan'&&oldStatus==='Not Vegan'?null:want;
   assert.equal(actual.vvImportedStoredResult(ingredients,ext)?.status??null,expected,name+' exact receipt '+oldStatus);
   assert.equal(actual.vvImportedAnimalScreen(row.code,ext)?.status??null,oldStatus==='Not Vegan'&&want==='Not Vegan'?'Not Vegan':null,name+' animal receipt '+oldStatus);
  }
 }
 for(const [name,ingredients] of [['Plant candy','azúcar, agua, gelatina vegetal'],['Plant candy','cukr, voda, želatina (rostlinný)']]){
  const row={...fixture('Not Vegan',ingredients,'552aa7c22fcccea1-catalog-v23'),name,product_type:'food'};
  const ext={...source(row),brands:row.brand,product_name:name,_vvType:'food'};
  assert.equal(browser(ingredients,name,'en').status,'Vegan');
  assert.equal(actual.vvImportedStoredResult(ingredients,ext),null,'stale animal receipt cannot override explicitly plant-origin gelatin');
  assert.equal(actual.vvImportedAnimalScreen(row.code,ext),null);
 }
 const rowA={...fixture('Not Vegan',receipts[0][1]),name:receipts[0][0],label_language:'es',product_type:'food'};
 const rowB={...rowA,ingredients:'Rice, milk, salt'};
 assert.equal(actual.vvImportedAnimalScreen(rowA.code,{...source(rowA,rowB),brands:rowA.brand,product_name:rowA.name,_vvType:'food'}),null);
 const animal=stored(()=>({status:'Not Vegan'}),()=>ordinary,(a,b)=>a===b,()=> 'match');
 assert.equal(animal.vvImportedStoredResult('Milk',source(fixture('Vegan','Milk'))).status,'Not Vegan');
 assert.equal(screen({name:'Insalatissima Cous Cous',ingredients:'couscous',product_type:'food'}).status,'Needs Verification','Prepared dish component alone must not be treated as a complete ingredient list');
 assert.equal(screen({name:'Golden Caramel Rooibos',ingredients:'Rooibos, Flavouring (2.8%), Safflowers (1%)',product_type:'food'}).status,'Vegan');
 assert.equal(screen({name:'Halfvolle melk',ingredients:'Halfvolle MELK*\n*van biologische oorsprong',product_type:'food'}).status,'Not Vegan');
 assert.equal(screen({name:'Unknown',ingredients:'agua, unidentified powder',product_type:'food'}).status,'Needs Verification');
 for(const [name,ingredients,want] of [["Crudités piquantes","witte kool 45%, wortel 35%, radijs 15%, rode ui 5%","Vegan"],["Yoghourt high protein","Yaourt entier aux ferments vivants.","Not Vegan"],["Vinaigre de cidre","vinaigre de cidre","Vegan"],["Protein vanilla pudding","Mleko (88%), białka mleka, substancje słodzące (erytrtol, glikozydy stewiolowe ze stewii), naturalne aromaty, substancje zagęszczające (karatem, guma guar), koncentrat marchwi, regulatory kwasowości (difosforany, trifosforany), enzym laktaza","Not Vegan"],["Pommes rhubarbe","Pommes bio (75%), rhubarbe bio (25%).","Vegan"],["Snack","witte kool, wortel, unknown powder","Needs Verification"],["Beer","Contient du malt d'orge.","Needs Verification"],["Salad","witte kool, wortel, kan sporen bevatten van melk","Vegan"],["Salad","witte kool, wortel, bevat melk","Needs Verification"],["Salad","witte kool, wortel, melk (haver)","Needs Verification"],["Salad","witte kool, wortel, melk (25%)","Not Vegan"],["Drink","witte kool, wortel,","Needs Verification"],["Label","price 1.50","Needs Verification"],["Label","arôme","Needs Verification"]])assert.equal(screen({name,ingredients,product_type:'food',label_language:'en'}).status,want,'Multilingual backlog fixture: '+name+' — '+ingredients);
 for(const [name,ingredients,want] of [["paleta dracula","azucar","Needs Verification"],["Kit Kat chocolat noir","farine de blé","Needs Verification"],["Peanut Butter","Cacahuate (90%)","Needs Verification"],["Couronne des rois","Farine de blé 36%","Needs Verification"],["Mousse de Canard au Porto","farine de blé","Needs Verification"],["Agavendicksaft","agavendicksaft","Vegan"],["Sunflower seeds","Graines de tournesol.","Vegan"]])assert.equal(screen({name,ingredients,product_type:'food',label_language:'en'}).status,want,'Single-component completeness fixture: '+name+' — '+ingredients);
 for(const [name,ingredients,want] of [["Yoghurt","นมโค 92%, น้ำตาล 7%, เวโปรตีน 0.6%, ผลิตโดยใช้เชื้อจุลินทรีย์สเตรปโตค็อกคัส เทอร์โมฟิลลัส, แล็กโตบาซิลลัส บิฟิโดแบคทีเรียม, สารทำให้คงตัว (INS428, INS440), อิมัลซิไฟเออร์ (INS471) ข้อมูลสำหรับผู้แพ้อาหาร: มีนมและผลิตภัณฑ์ของนม","Not Vegan"],["Brownie Vegano","Azúcar, harina (GLUTEN), almidón, cacao en polvo, almidón modificado de maíz, harina de arroz extruida, dextrosa, pirofosfato ácido de sodio, sal, bicarbonato de sodio, ácido cítrico, goma xanthana. Aceite vegetal de maravilla, almendra laminada.","Vegan"],["Panini Rolls","amidon de maïs, eau,farine de riz, eau, farine de maïs, farine de riz, psyllium, hydroxypropylméthylcellulose ; huile d'olive extra vierge, levure, protéines de soja, huile de tournesol, acide citrique, acide tartrique ; sel","Vegan"],["Tora Cafe Iced Milky Latte 180","Air, krimer nabati, gula, kopi instant, perusahaan sintetik, penstabil nabati, susu bubuk","Not Vegan"],["LAMATE ORIGINAL","Eau, sucre, acide carbonique, arôme, acidifiant: acide citrique, sirop de sucre caramélisé, caféine, antioxydant: acide ascorbique, extrait de maté 0.02%.","Vegan"],["SOJA NATUR","Wasser, Sojabohnen 13,3%, modifizierte Stärke, Stärke, Meersalz, natürliches Aroma, Joghurtkulturen.","Vegan"],["Bombas de maní","Maní (51,3%), Harina de maíz, Sal, Carbonato de calcio, Vitamina B1 (Tiamina)","Vegan"],["Verde Nom Nom Salsa","Tomatillos, cebollas, ajo, jalapeño, cilantro, sal de mar, jugo de lima, ajo, especias (paprika, comino, orégano)","Vegan"],["JENGIBRE MOLIDO","jengibre, sal, almidon de arroz","Vegan"],["Profeel Proteinipuding","PIENAS, PIENO baltymai, pakeistų savybių krakmolas, natūralios kvapiosios medžiagos, stabilizatoriai (natrio fosfatas, natrio karbonatas), emulsikliai (riebalų rūgščių mono - ir digliceridai), kvapiosios medžiagos, tirštikliai (ksantano derva, karageninas), saldikliai (acesulfamas K, sukralozė), dažiklis (karotenas). Sudėtyje yra natūralių cukrų.","Not Vegan"],["White Apple Rings","Apples, sulfur dioxide (added as a preservative).","Vegan"],["Eisschoko","polotučně mléko, voda, 3.8% čokoláda v prášku (cukr, kakaový prášek), cukr, jedlá sůl, karagenan, aroma","Not Vegan"],["Truffel aroma","extra vierge olijfolie, wittetruffelaroma","Vegan"],["Nacho's","79% farine de maïs, 20% huile de tournesol, sel.","Vegan"],["Sokeroimaton proteiinivanukas suklaa-banaani","Pastöroitu MAITO (Suomi), MAITOproteiini, vähärasvainen kaakaojauhe, muunnettu tärkkelys, sakeuttamisaineet (ksantaanikumi, karrageeni), suola, aromit, vanilliini.","Not Vegan"],["Melon Trio","watermelon, cantaloupe, honeydew.","Vegan"],["Protein topfencreme szamóva","Proteinreiche Topfencreme (10% F.i.T) mit Joghurt, mit 8% Erdbeeren, mit Süßungsmiiteln, mit 55% Topfen und 30% Magerjoghurt Zutaten: Magermilch, 8% Erdbeeren, 6% Wasser  - Wasser, Rahm, modifizierte Stärke, Stabilisator Carrageen, Schwarzes Karottenkonzentrat Holunderbeerenkonzentrat, Süßungsmittel Acesulfam-K, Sucralose; Säureregulatoren Citronen Säure, Natriumcitrate; Milchsäurekulturen, Aroma. Erdbeeren stammen aus EU und Nicht-EU","Not Vegan"],["Prague Blend","mint tops, camomile flower, rose hips, linden flower, rose flower","Vegan"],["100% Milk Protein Milky Choclate","Milcheiweißkonzentrat 86%, stark entöltes Kakaopulver 9%, Aroma, Verdickungsmittel (Xanthan), Salz, Süßungsmittel (Sucralose, Steviogöycoside aus Stevia), kann Spuren von Gluten, Ei, Soja und Lupine enthalten.","Not Vegan"],["Just Guava, Pear & Strawberry Baby Food","Guava,pears ,strawberries.","Vegan"],["Sauerkraut","Weißkohl, Salz","Vegan"],["Lebkuchenkonfekt - Zitrone-Ingwer","Zucker, 20% Haselnüsse, Kakaomasse, 10% Mandeln, 7 % Zitronenschalenpaste (Zucker, 2%* Zitronenschalen, Wasser, Aroma, Säuerungsmittel: Citronensäure), kandierte Fruchtschalen (3 %* Zitronen - schalen, Zucker, Glukose-Fruktose-Sirup, Orangen - schalen, Säuerungsmittel: Citronensäure), Feuchthal - temittel: Sorbit; Kakaobutter, Butterreinfett, Invertzuckersirup, Gewürze, Zimt, Hühnertrocken - eieiweiß, Backtriebmittel: Natriumcarbonate; 0,3 % Ingwerpulver, Emulgator: Lecithine. &quot;bezogen auf das Endprodukt. Kann Spuren von anderen Schalenfrüchten, Erdnüssen, Gluten, Lupinen, Sesam und Soja enthalten. Brennwert Fett -","Not Vegan"],["Orange drink","Wasser, Zucker, Kohlensäure, Orangensaftkonzentrat, Säuerungsmittel Citronensäure","Vegan"],["Milk drink","Magermilch (Schweiz), Milchprotein (Schweiz), Rahm, Aroma","Not Vegan"],["French snack","Eau, sel, arômes naturels, lait","Not Vegan"],["French snack","Eau, sel, arômes naturels. Peut contenir du lait.","Vegan"],["German snack","Wasser, Salz. Kann Spuren von Milch enthalten.","Vegan"],["Flavored biscuit","farine de blé","Needs Verification"],["Oat drink","Wasser, Hafer, unbekannter Zusatz","Needs Verification"],["Broken string","Wasser, Zucker,(","Needs Verification"],["Plant shake","Eau, lait de coco, sucre","Vegan"]])assert.equal(screen({name,ingredients,product_type:'food',label_language:'en'}).status,want,'v16 multilingual fixture: '+name+' — '+ingredients);
 for(const [name,ingredients,want] of [["Salad","Water, salt, vegetables [carrots, celery)","Vegan"],["Snack","Water, salt, vegetables [carrots, celery), contains: milk.","Not Vegan"],["Snack","Water, salt, vegetables [carrots, celery). May contain milk.","Vegan"],["Sauce","Water, salt, vegetables (carrots,","Needs Verification"],["Fish sticks","ALASKAN POLLOCK FILLETS (WILD), BREADING (WHEAT FLOUR, SPICES [CELERY), DEXTROSE)","Not Vegan"],["Snack","Water, salt, whe y","Needs Verification"],["Pancakes","Water, whey protein concentrate, egg yolk, flour (wheat.","Not Vegan"],["Candy","Sugar, glucose syrup, citric acid. May contain traces of milk powder, honey.","Vegan"],["Oat drink","Water, oats, salt. Free from milk, whey, egg powder.","Vegan"],["Snack","Water, salt, natural flavor. May contain soy. Contains: milk.","Not Vegan"]])assert.equal(screen({name,ingredients,product_type:'food',label_language:'en'}).status,want,'v17 safety fixture: '+name+' — '+ingredients);
 console.log('Catalog screening and customer display regressions passed',VERSION);process.exit(0);
}
const url=process.env.VV_DATABASE_URL;
if(!url)throw Error('Missing configured database connection');
const limit=10000;

const q=s=>"'"+String(s).replaceAll("'","''")+"'";
// Old decisions are unchanged unless the exact new ingredient-context rules may apply.
const AFFECTED='non[ -]dairy|dairy[ -]free|milk[ -]free|(sunflower|pumpkin|sesame|hemp|flax|chia|watermelon)[[:space:]]+seed[[:space:]]+butter|just[[:space:]]+egg';
const DECLARATION_AFFECTED='(contient|contiene|enthält|inneholder|innehåller|bevat)[[:space:]]*[:：]|contains[[:space:]]*[: ]|(almond|oat|soy|soya|coconut|rice|cashew|pea|hemp|flax|hazelnut|macadamia|pistachio|sunflower|cocoa|cacao|shea|peanut|apple)[-–](milk|cream|creamer|cheese|butter|yogurt|yoghurt)';
const REVERSE_AFFECTED='(milk|cream[ -]cheese|sour[ -]cream|ice[ -]cream|cream|creamer|cheese|butter|yogurt|yoghurt)[[:space:]]*[(]';
const NATURAL_FLAVOR_AFFECTED='natural[[:space:]]+flavou?rs?';
// Re-review unresolved labels only on a classifier version change or changed evidence hash.
 // A current-version unresolved result is a valid completed screening, not an endless retry.
const STALE_BASE=`(coalesce(t.screen_version,'') NOT LIKE 'manual-audit-%' AND ((t.screen_status='Needs Verification' AND t.screen_version IS DISTINCT FROM ${q(VERSION)}) OR (t.screen_version IS DISTINCT FROM ${q(VERSION)} AND NOT coalesce(t.screen_version IN ('188be4f44963fdb4-catalog-v10','188be4f44963fdb4-catalog-v11','188be4f44963fdb4-catalog-v12','188be4f44963fdb4-catalog-v13') AND t.screen_status IN ('Vegan','Not Vegan'),false) AND NOT coalesce(((t.screen_version IN ('51629d162e4cdfaf-catalog-v8','51629d162e4cdfaf-catalog-v9','51629d162e4cdfaf-catalog-v10','188be4f44963fdb4-catalog-v10') AND t.screen_status IN ('Vegan','Not Vegan')) OR t.screen_version='aff06f422f5e53c3-catalog-v4' OR t.screen_version='bb5dd571f2487e7b-catalog-v3' OR ((t.screen_version='a68a9b0f9b4d9c9b-catalog-v2' OR (t.screen_version='a68a9b0f9b4d9c9b-catalog-v1' AND t.screen_status IN ('Vegan','Not Vegan'))) AND NOT (t.ingredients ~* ${q(AFFECTED)}))) AND NOT (t.ingredients ~* ${q(DECLARATION_AFFECTED)}) AND NOT (t.ingredients ~* ${q(REVERSE_AFFECTED)}) AND NOT (t.ingredients ~* ${q(NATURAL_FLAVOR_AFFECTED)}) AND NOT (t.ingredients ~* 'unidentified[[:space:]]+(ingredient|powder|substance)'),false))))`;
// V15 only tightens v14 plant completeness, so avoid replaying unrelated v14 holds.
const V22_REVIEWED_LABELS=["100% organic chamomile flowers", "97% Erdnusskerne, Sonnenblumenöl, Speisesalz.", "Agua carbonatada, azúcar, ácido cítrico, benzoato de sodio, cafeína, saborizantes naturales y artificiales y tartrazina", "Arándanos, Plátano en rodajas (ácido ascórbico y ácido cítrico como antioxidantes), Frutillas, Pulpa de Açaí, Frambuesas, Jugo concentrado de manzana y Dátiles.", "Asperges blanches Origine France Categorie 1 Calibre 16/22 mm", "BLACK PEPPERCORNS, WHITE PEPPERCORNS, GREEN PEPPERCORNS, PINK PEPPERCORNS", "Camote, papa, aceite de maravilla, jugo de betarragas, sal.", "Cooked beetroot in natural juices", "Cornflour (contains Sulphites)", "Defrosted boneless sea bass fillets", "Eau de source de montagne d'Écosse.", "Eau, eau de fleur d'oranger,arôme naturel.", "Grape must concentrate (Sulphites), Wine Vinegar (Sulphites) cooked grape must (Sulphites)", "Invert sugar syrup, glucose syrup, water, vanilla extract. ✓ Suitable for Vegans", "Mango Fruchtsaftgetränk. Fruchtgehalt: 24%.\nZutaten: Wasser, Mangomark (24%), Zucker, Sauerungsmittel: Citronensäure, Vitamin C, natürliches Aroma.", "Melon (100%) (honeydew melon, cantaloupe melon).", "Melon, Grape. Warning Whole grapes can present a choking hazard to small children. Caution This product may contain pips. STORAGE Keep refrigerated.", "Moût de raisin cuit (61%) · Vinaigre balsamique de Modène (36%) · Amidon de maïs modifié · Epaississant : Gomme xanthane.", "Moût de raisin cuit*. Vinaigre de vin*. Contient des sulfites. *Ingrédients issus de l'Agriculture biologique.", "OLIVE - SEL-HUILE DE COLZA ET TOURNESOL - CONSERVATEUR: E202 (sorbate de potassium)", "ORGANIC APPLES (FROM FRESH, WHOLE, TRIPLE WASHED, RIPE ORGANIC APPLES).", "ORGANIC APPLES, ASCORBIC ACID (ΤΟ MAINTAIN COLOR)", "ORGANIC WALNUTS. CONTAINS WALNUTS.", "Organic medium ripe and ready avocado", "Partially Rehydrated Dried Apricot (99%), Antioxidant (_Sulphur Dioxide_)", "Partially Rehydrated Dried Apricots Antioxidant: E220 (Sulphites). For allergens see ingredients in bold.", "Partially Rehydrated Dried Dates", "Partially Rehydrated Dried Figs", "Partially Rehydrated Dried Prunes", "Partially Rehydrated Pitted Prunes", "Partially rehydrated pitted dates", "Partially rehydrated prunes - Preservative : E202.", "Pasta de dátiles (55%), maní picado (44.9%), sal de mar (0.1%).", "Pasterizirano mlijeko, sol, mikrobno sirilo, mljekarske kulture, kiselina: limunska kiselina. Masno otisnuti sastojci sadrže alergene.", "Peanuts (100%) (23% granulated). Contains naturally occurring sugars.", "Peppers (32%), Beansprouts, Cabbage, Onions.", "Pink Lady ® (Cripps Pink) Apples", "Pitted california dried plums.", "Plums Variety Reine Claude 35/40 mm", "THYME, MARJORAM, SAVORY, ROSEMARY, BASIL, SAGE, LAVENDER", "Tomates (148 g por 100 g de Tomato Ketchup), vinagre de alcohol, azúcar, sal, extractos de especias y hierbas aromáticas (contiene apio), especia.", "White Vinegar, Cooked Grape Must, Acidity (6%)", "Wine Vinegar, Cooked Grape Must, Acidity 6%", "Zucker, Geliermittel (Pektine), Säuerungsmittel (Citronensäure),  Konservierungsstoff (Kaliumsorbat), Sonnenblumenöl", "Zucker, Wasser, Chilipaste (Chilipfeffer (16%), Kochsalz, Säuerungsmittel: Essigsäure), Spritessig, modifizierte Maisstärke, Kochsalz, getrockneter Knoblauch.", "avinžirniai, vanduo, druska, antioksidantas kalcio dinatrio EDTA.", "cacahuètes grillées, sucre, huiles végétales partiellement hydrogénées (colza, graine de coton, soja), sel", "defrosted 2 Hake (Merluccius capensis, Merluccius paradoxus) fillets", "dried red chilli flakes STORAGE For Best Before End, see base of jar.", "farine de blé T80, eau, levain de blé naturel pur, sel de Guérande.", "oregano rubbed (south america)", "organic medjool dates with stones", "paprika, mustard, thyme,red chillies", "pistaches avec leur coquille grillées", "semoule de _blé_ dur semi complet issu de l'agriculture biologique", "sucre 42% , maïs sans OGM 39%, huile de tournesol", "thyme, marjoram, oregano, parsley, sage, basil. top stir into your casseroles, tips stews and pasta sauces.", "watercress 40%, Spinash 40%, Rocket 20%"];
const STALE_V22=`(coalesce(t.screen_version,'') NOT LIKE 'manual-audit-%' AND t.screen_version IS DISTINCT FROM ${q(VERSION)} AND ((t.screen_status='Needs Verification' AND (t.screen_reasons ? 'The ingredient text or language could not be reliably interpreted.' OR t.screen_reasons ? 'The ingredient language could not be reliably interpreted.' OR t.screen_reasons ? 'Ingredient label has incomplete or unbalanced ingredient sections.' OR t.screen_reasons ? 'Incomplete ingredient or precautionary statement boundary.')) OR (t.ingredients ~* 'may[[:space:]]+(also[[:space:]]+)?contain[[:space:]]+[0-9]+([.,][0-9]+)?[[:space:]]*%[[:space:]]+or[[:space:]]+less[[:space:]]+of' OR t.ingredients ~* '^[[:space:]]*cured[[:space:]]+with[[:space:]:]' OR t.ingredients ~* 'synthetic[[:space:]]+beeswax|(plant[- ]based|plant[- ]derived|synthetic|vegan)[[:space:]]+(collagen|keratin|silk)' OR (t.screen_status IN ('Vegan','Not Vegan') AND t.ingredients ~* '\\m(peut[[:space:]]+contenir|peuvent[[:space:]]+contenir|puede[[:space:]]+contener|pueden[[:space:]]+contener|kann[[:space:]]+(spuren|enthalten)|può[[:space:]]+contenere|pode[[:space:]]+conter|kan[[:space:]]+(inneholde|indeholde|innehålla|sporen)|może[[:space:]]+zawierać|može[[:space:]]+sadržavati|moze[[:space:]]+sadrzavati)\\M')))) AND (t.screen_version IS DISTINCT FROM '552aa7c22fcccea1-catalog-v21' OR (t.screen_status='Needs Verification' AND (t.ingredients ~* '^[[:space:]]*partially[[:space:]]+rehydrated[[:space:]]+' OR btrim(t.ingredients) IN (${V22_REVIEWED_LABELS.map(q).join(',')}))))`;
const V23_REVIEWED_LABELS=["(Dry roasted organic) Peanuts.", "(Natural & Raw) Blanched Peanuts", "100 % raisins de corinthe.", "100%  peanuts  (whole skin on)", "100% (select) roasted peanuts", "100% Dried Chamomile\r\nORIGIN: Egypt", "100% Physalis", "100% certified buckwheat", "100% gerookte paprika", "100% luomu savutettu paprika", "100% natural peppermint.", "100% pure buckwheat.", "100% roasted buckwheat flakes.", "100% wholegrainoat flakes, organic", "51% gehackte Cashewnüsse, 49% Datteln", "99% CASHEWNOOT, zonnebloemolie", "Afgani Seedless Black Raisins", "Apricots, sulphite", "BLACK RAISINS [SEEDLESS]", "Bio Paprika edelsüß 100%", "Bio-Cashewkerne", "Black Raisins", "Buckwheat* *100% Organically grown", "CASHEWNOTEN*, *=biologisch", "Cacao paste, Cacao butter, Peppermint", "California Dried Raisins", "Cashewnötter.", "Cashewnøtter/-nötter/-nødder.", "Certified Organic Turkish Apricots", "Chamomile (Egypt), peppermint", "Chamomile and saffron.", "Chamomile flower, anise.", "Chamomile flower.", "Chamomile spearmint.", "Chandler walnuts", "Chickpeas (Kabuli Chana)", "Contents: pecans.", "Crème Brûlée (98%): helmelk, proteinredusert skummetmelk, kremfløte, sukker, modifisert maisstivelse, stabilisator (karragenan), aromaer, fargestoff (karotener). Pose (2%): Sukker.", "Curled leaf parsley", "DEGLET NOOR. ORGANIC PITTED DATES", "DEHYDRATED PARSLEY", "Dates and Pistachios", "Double-roasted yellow chickpeas.", "Dried apricots, sulphure dioxide.", "Dried roasted california pistachios.", "Dry Roasted Pecans Unsalted", "Dry roasted pistachios kernels.", "Dry-roasted peanuts.", "Einkorn (Farro Piccolo)", "Farine de quinoa", "Farine de quinoa bio", "Farine de quinoa biologique", "Farro (emmer, spelt)", "Geitemelk", "Graines de chia (100%)", "Ground defatted peanuts", "Harina de quinoa 100%.", "Hazelnuts (filberts)", "Hazelnuts (filberts).", "Helmelk (3,7% fett). pasteurisert og homogenisert", "Helmelk (ca. 190 g til 100 g ferdigvare), melkesyrekultur, løpe (mikrobiell)", "Helmelk 4% fett. Homogenisert og pasteurisert", "Hi oleic _peanuts_ 100%", "Huile de pépins de raisins", "Huile de pépins de raisins.", "Hungarian style sweet paprika.", "IN-SHELL ROASTED PEANUTS.", "In shell hazelnuts.", "In-shell peanuts", "Jus de raisins", "Jus de raisins bio.", "Jus de raisins rouges.", "Koncentreret, pasteuriseret mælk (Danmark) med 1,0% fedt, rørsukker* 2,1%, kaffeekstrakt* 0,7%, laktaseenzym.", "Kremfløte", "MAKEA SUIPPOPAPRIKA", "Mornflake OATFLAKES (100%)", "Moroccan mint 90%, peppermint 10%", "Myse, pasteurisert melk, pasteurisert fløte (16 g til 100 g ferdigvare)", "Myse,pasteurisert geitemelk (144g til 100g ferdigvare),pasteurisert fløte, pasteurisert melk", "NATURAL ROASTED PEANUTS.", "Natural Pumpkin Kernels", "Natural Shelled Walnuts.", "Natural chopped pecans", "Natural pecan halves", "Natural pecan halves.", "Natural shelled chopped walnuts", "Natural shelled walnuts.", "Naturlig honning", "Noix de pecan (100%)", "OATFLAKES (100%)", "OREGANO SWEET LEAF", "ORG DRY ROASTED PEANUTS", "ORGANIC BABY ROMAINE", "ORGANIC BABY ROMAINE LEAVES", "ORGANIC CALIFORNIA RAISINS", "ORGANIC GREEN ROMAINE.", "ORGANIC PECANS (NOT ROASTED).", "ORGANIC RED ROMAINE LEAVES.", "ORGANIC TURKISH APRICOTS.", "ORGANIC UNSULFURED PITTED APRICOTS.", "ORGANIC VALENCIA PEANUTS", "Oregano gerebelt", "Oregano getrocknet", "Oregano, basilikum, merian.", "Organic Buckwheat Kernels", "Organic Chamomile Flower", "Organic Chamomile Flowers", "Organic Pecans. CONTAINS: Pecans.", "Organic Peppermint Leaf", "Organic Peppermint Leaves", "Organic Peppermint leaf", "Organic Peppermint leaves.", "Organic Puffed buckwheat 100%", "Organic Pumpkin Kernels", "Organic baby romaine.", "Organic chia (salvia hispanica).", "Organic green romaine.", "Organic guayusa, organic peppermint.", "Organic hazelnuts (not roasted).", "Organic instant buckwheat flakes", "Organic kasha (roasted buckwheat)", "Organic oregano (dried)", "Organic peanuts CONTAINS: PEANUTS", "Organic peanuts, seasalt", "Organic pearled farro (spelt).", "Organic pearled farro.", "Organic pistachios in shell.", "Organic raw pecan halves.", "Organic romaine.", "Organic toasted buckwheat groats.", "Organic unroasted pecans.", "Organic unroasted walnuts.", "Organic walnuts (not roasted).", "Organic yerba mate", "Organic, raw hazelnuts", "PAPRIKA DOLCE ESSICCATA MACINATA.", "PEANUTS, COCONUTS", "PECANS RAW.", "PECANS. CONTAINS: TREE NUTS (PECANS)", "PISTACHIO ROASTED & SALTED", "PISTACHIOS KERNELS", "PITTED PRUNES, (DRIED PRUNES)", "PRUNES (99.9%), PRESERVATIVE (202).", "Paprika affumicata", "Paprika de Hongrie", "Paprika doux de hongrie", "Paprika edelsüß gemahlen", "Paprika edelsüß, gemahlen", "Paprika gemahlen", "Paprika gemahlen 100%", "Paprika gemahlen 100%.", "Paprika gemahlen, getrocknet", "Paprika gemahlen.", "Paprika geräuchert", "Paprika molida", "Paprika moulu biologique", "Paprika piquant", "Paprika smoked", "Paprika uzená mletá", "Paprika, peulen, gele wortel, taugé", "Partially Rehydrated Dried Apricots, Antioxidant: Sulphur Dioxide (Sulphites)", "Partially rehydrated dried apricots\nSulphur dioxide", "Partially rehydrated dried pitted apricot, Preservative (sulphur dioxide).", "Partially rehydrated figs", "Partially rehydrated organic dried apricots", "Pasteuriseret mælk, fløde, mælkeprotein, yoghurtkulturer.", "Pasteurisert fløte, surhetregulerende middel: sitronsyre e330.", "Pasteurisert melk, myse, fløte", "Pasteurisert melk, myse, geitost råstoff (geitmyse, geitfløte og pasteurisert geitmelk), fløte.", "Peanuts (100%, non-EU)", "Peanuts Dry roasted", "Peanuts, Roasted Salted In Shell", "Pecans (product of usa).", "Pecans* (100%). Of organic origin.", "Peppermint Leaves 100%", "Peppermint and spearmint leaves.", "Peppermint leaf 100%", "Peppermint leaf, liquorice root", "Physalis", "Pistachio in-shell.", "Pistachio kernels.", "Pistachios (dry roasted).", "Pistachios (not roasted).", "Pistachios Roasted", "Pitted Prunes 99%, Preservative 202", "Pitted Prunes, Preservative (202)", "Pitted prunes, preservative (E202)", "Pre-cooked farro (spelt).", "Product contains: almonds.", "Product contains: pistachios, salt", "Product contains: pistachios, salt.", "Pruneaux", "Pruneaux, eau, conservateur: E200.", "Prunes rouges", "Prunes umé, sel feuilles de shiso.", "Prunes without pits", "Prunes without pits.", "Pumpkin kernels (100%)", "Pumpkin kernels.", "Pure peppermint leaves", "RAISINS BLANCS SANS PÉPINS 100%", "RAW NATURAL WALNUTS.", "RAW WALNUTS (USA)", "ROASTED IN-SHELL VIRGINIA PEANUTS", "ROMAINE", "ROMAINE.", "Raisins (Kishmish)", "Raisins SANS PÉPINS", "Raisins blancs sans pépins.", "Raisins de Corinthe", "Raisins sec", "Raisins, 20% genuine Jamaica rum.", "Raw Natural Hazelnut Kernels.", "Raw shelled pistachios.", "Raw, organic shelled hempseeds", "Red Skin Peanuts", "Roasted Peanuts with Skin", "Roasted Whole Skin _Peanuts_ (100%)", "Roasted _peanuts_ (100% ).", "Roasted chickpeas with skin", "Roasted peanuts (whole skin on) 100%", "Roasted peanuts in shell", "Romaine", "Romaine Salad Hearts", "SALTED & BAKED PEANUTS", "SALTED ROASTED PEANUTS", "SWEET PAPRIKA.", "Sammalt quinoamel", "Sementes de Chia (Sálvia hispânica L)", "Sesame Seed Oil, Huile de sésame", "Smoked hot paprika.", "Spitzpaprika (Paprika)", "Sprouted buckwheat", "Sprouted walnuts*.", "TURKISH APRICOTS", "Toasted _peanuts_.", "Tørrøstede cashewnøtter.", "U.S. #1 grade walnuts", "WALNUT HALVES AND PIECES.", "Walnut Inshell", "Walnut Kernels (Akhrot Giri)", "Walnut kernel.", "Walnuts (Whole)", "Walnuts halves & pieces", "Walnuts in shell.", "Walnuts, halves & pieces.", "Whole Shelled Pistachios", "Whole-grain buckwheat flakes", "Wholegrain oatflakes", "Yerba mate", "Yerba mate ground leaves.", "Yerba mate.", "_PEANUTS_ (Arachis hypogaea) (100%).", "_Peanuts_ (Arachis) (100%).", "_grano farro_ perlato.", "agen prunes", "apricots, antioxidant sulphur dioxide", "buckwheat* 99.5%, seasalt", "chickpeas (dried)", "farine de blé/ Farine de Quinoa (10%)", "farine de quinoa", "filberts (hazelnuts).", "freshly roasted peanuts (100%)", "gedroogde oregano", "gedroogde paprika", "geitemyse, pasteurisert geitefløte, pasteurisert geitemelk", "hazelnuts shelled", "helmelk, kremfløte, 10 % sukker, modifisert stivelse (mais), stabilisator (johannesbrødkjernemel, guarkjernemel, karragenan), aroma, fargestoff (karotener)", "hempseeds* (81%), hempseedoil*.", "jus de raisins bio", "jus de raisins* (demeter**), (100%)", "kremfløte, melkesyrekultur", "kremfløte, stabilisator (karragenan)", "liście oregano", "mornflake oatflakes (100%)", "myse, pasteurisert geitemelk (144g til 100g ferdigvare), pasteurisert fløte, pasteurisert melk", "oatflakes", "oregano leaves (only)", "organic buckwheat (china)", "organic buckwheat not shelled", "organic chamomile (Europe, Egypt)", "organic pearled farro", "organic peppermint leaf", "paprika soft, ground", "partially rehydrated organic dried prunes", "peanuts in shell", "peanuts roasted in shell", "pecannoten.", "peppermint (Europe, United States).", "peppermint 60%, licorice root 40%", "physalis", "pitted prunes, preservative (202)", "pre-steamed whole buckwheat flakes", "raisins secs huile de coton", "raisins sultanines", "rode paprika.", "smoked paprika sweet", "thompson raisins", "toasted peanut", "trocken geröstete Cashewnüsse", "unsalted unroasted walnuts"];
const V23_BOTANICAL='(almonds?|walnuts?|hazelnuts?|pecans?|cashews?|cashewnoten|cashewnötter|pistachios?|peanuts?|pumpkin seeds?|pumpkin kernels?|chia|hemp.?seeds?|oatflakes?|oat flakes?|oats|prunes?|figs?|apricots?|dates?|rehydrated|romaine|peppermint|yerba mate|paprika|oregano|parsley|physalis|quinoa|chickpeas|lentils|raisins|farro|buckwheat|chamomile|camomile|sultanas)';
const V23_NORDIC='(myse|geitemelk|geitmelk|pasteurisert melk|pasteurisert fløte|pasteurisert geitefløte|kremfløte|helmelk|skummetmelkpulver|melkefett|fløte|naturlig honning|pasteuriseret mælk|mælkeprotein|mælke-/melkeprotein|melkeprotein|hønseæg|svinekjøtt|oksekød|kalvekød|kyllingekød)';
const STALE_V23=`(coalesce(t.screen_version,'') NOT LIKE 'manual-audit-%' AND t.screen_version IS DISTINCT FROM ${q(VERSION)} AND ((coalesce(t.screen_version,'') NOT IN ('552aa7c22fcccea1-catalog-v21','552aa7c22fcccea1-catalog-v22') AND ${STALE_V22}) OR (t.screen_status='Needs Verification' AND ((length(t.ingredients) < 140 AND t.ingredients ~* ${q(V23_BOTANICAL)}) OR t.ingredients ~* ${q(V23_NORDIC)} OR btrim(t.ingredients) IN (${[...V22_REVIEWED_LABELS,...V23_REVIEWED_LABELS].map(q).join(',')}))) OR (t.screen_status IN ('Vegan','Not Vegan') AND (t.ingredients ~* ${q(V23_NORDIC)} OR (length(t.ingredients) < 100 AND t.ingredients ~* ${q(V23_BOTANICAL)} AND t.ingredients ~* '[0-9][0-9.,]*[[:space:]]*%[[:space:])]*$')))))`;
const V24_CONTINENTAL="(schweinefleisch|rindfleisch|schweinespeck|schweinedarm|hähnchenbrustfleisch|hähnchenfleisch|putenfleisch|hühnervollei|hühnereigelb|hühnereiweiß|vollmilch|magermilch|rohmilch|heumilch|käsereimilch|ziegenmilch|kuhmilch|milchzucker|milcheiwei|milchprotein|molkenpulver|süßmolkenpulver|butterreinfett|kondensmilch|sahnepulver|tierisches lab|lait (entier|écrémé|pasteurisé|de vache|de chèvre)|poudre de lait|lactosérum|protéines? de lait|viande de (porc|bœuf|boeuf|poulet|dinde)|blanc d'œuf|jaune d'œuf|œuf entier|leche (entera|desnatada|en polvo|de vaca|condensada)|proteínas? de leche|suero lácteo|carne de (cerdo|pollo|vacuno|res|pavo)|clara de huevo|yema de huevo|latte (intero|scremato|in polvere|di vacca)|siero di latte|carne di (suino|pollo|bovino|tacchino)|mleko (odtłuszczone|pasteryzowane|w proszku|krowie)|serwatka|podpuszczka cielęca|żelatyna|sirotka v prahu|mleko v prahu|slatka surutka u prahu|pavlaka u prahu|sir u prahu|pasterizirano mlijeko|sušené mléko|mléko v prášku|syrovátka|želatina|šelak|gélatine|gelatina|weipoeder|melkpoeder|kippenei|eigeel)";
const V24_ADVISORY='(może[[:space:]]+zawierać|může[[:space:]]+obsahovat|môže[[:space:]]+obsahovať|lahko[[:space:]]+vsebuje|tartalmazhat|sadrži[[:space:]]+tragove|kan[[:space:]]+spår|sporen[[:space:]]+van)';
const V24_QUALIFIED='(gelatina|gélatine|želatina|żelatyna|gelatine|gelatin|milchsäure|kwas mlekowy|acide lactique|mliječna kiselina|mlečna kiselina)';
const STALE_V24=`(coalesce(t.screen_version,'') NOT LIKE 'manual-audit-%' AND t.screen_version IS DISTINCT FROM ${q(VERSION)} AND ((coalesce(t.screen_version,'') IS DISTINCT FROM '552aa7c22fcccea1-catalog-v23' AND ${STALE_V23}) OR (t.screen_status IN ('Vegan','Needs Verification') AND t.ingredients ~* ${q(V24_CONTINENTAL)}) OR (t.screen_status IN ('Not Vegan','Needs Verification') AND (t.ingredients ~* ${q(V24_ADVISORY)} OR t.ingredients ~* ${q(V24_QUALIFIED)}))))`;


const V25_CUTS='(lomo de cerdo|jam[oó]n de cerdo|carne de porco|carne bovina|carne su[ií]na|carne de vit[ăa]|carne di manzo|prosciutto cotto|prosciutto crudo|jambon cuit|viande bovine|gambas cuites|saumon atlantique|filets? de saumon|thon albacore|thon listao|lachs|hähnchenbrustfilet|schweinefilet|merluzzo d.alaska|pollo separata meccanicamente|buffalo|bison|venison|elk|chicken|turkey|duck|goose|lamb|veal|beef|pork|salmon|tilapia|cod|tuna|shrimp|crab)';
const STALE_V25=`(coalesce(t.screen_version,'') NOT LIKE 'manual-audit-%' AND t.screen_version IS DISTINCT FROM ${q(VERSION)} AND ((coalesce(t.screen_version,'') IS DISTINCT FROM '552aa7c22fcccea1-catalog-v24' AND ${STALE_V24}) OR (t.screen_status IN ('Vegan','Needs Verification') AND t.ingredients ~* ${q(V25_CUTS)}) OR (t.screen_status='Not Vegan' AND t.ingredients ~* '^[[:space:]]*(peut contenir|puede contener|kann spuren|może zawierać|může obsahovat|may contain)')))`;


const V26_BEVERAGE='(wasser|eau|agua|água|acqua|vann|kolsyrat vatten|water|sucre|zucker|azúcar|açúcar|sukker|zucchero|sugar|juice|jus|jugo|zumo|succo|suco|saft|malta de cebada|malto d.orzo|malt d.orge|gerstenmalz|byggmalt|conservantes?|conservateurs?|konservierungsstoff|konserveringsmiddel|acidulantes?|acidifiants?|acidificantes?|säuerungsmittel|surhetsregulerende|sitronsyre|ácido cítrico|acido citrico|acide citrique|aspartame|sucralose|sukralose|acesulfame|e150d|e202|citrato|antioxidantes?|antioxydants?|antioxidationsmittel|antiossidante|edulcorantes?|édulcorants?|süßungsmittel|sötningsmedel|taurin|cafe[ií]na|koffein|caffeine)';
const V26_PROVENANCE="(ingrédients (issus|provenant) de l.agriculture biologique|da agricoltura biologica|de agricultura ecológica|aus kontrolliert biologischem anbau|van biologische oorsprong)";
const V26_DAMAGED_CODE='(^|[^[:alnum:]])e[ -]?[2-9][0-9]{3,}([^[:alnum:]]|$)';
const V26_JUICE='(jus de |jugo de |zumo de |succo di |suco de |apfelsaft|orangensaft|grape juice|orange juice|apple juice)';
const STALE_V26=`(coalesce(t.screen_version,'') NOT LIKE 'manual-audit-%' AND t.screen_version IS DISTINCT FROM ${q(VERSION)} AND ((coalesce(t.screen_version,'') IS DISTINCT FROM '552aa7c22fcccea1-catalog-v25' AND ${STALE_V25}) OR (t.screen_status='Needs Verification' AND t.ingredients ~* ${q(V26_BEVERAGE)}) OR (t.screen_status IN ('Vegan','Not Vegan','Needs Verification') AND t.ingredients ~* ${q(V26_PROVENANCE)}) OR (t.screen_status='Vegan' AND (t.ingredients ~* ${q(V26_DAMAGED_CODE)} OR t.ingredients ~* ${q(V26_JUICE)}))))`;

const V27_DANISH_DECLARATION='kan[[:space:]]+indeholde.*[.;][[:space:]]*indeholder[[:space:]]*:';
const STALE_V27=`(coalesce(t.screen_version,'') NOT LIKE 'manual-audit-%' AND t.screen_version IS DISTINCT FROM ${q(VERSION)} AND ((coalesce(t.screen_version,'') IS DISTINCT FROM '552aa7c22fcccea1-catalog-v26' AND ${STALE_V26}) OR (t.screen_status IN ('Vegan','Not Vegan','Needs Verification') AND t.ingredients ~* ${q(V27_DANISH_DECLARATION)})))`;

const V28_SWEDISH_ANIMAL='(^|[^[:alnum:]])(mjölkprotein(er)?|helmjölkspulver|skummjölkspulver|vasslepulver)([^[:alnum:]]|$)';
const V28_SWEDISH_PLANT='(^|[^[:alnum:]])(vatten|socker|havremjölk)([^[:alnum:]]|$)';
const STALE_V28=`(coalesce(t.screen_version,'') NOT LIKE 'manual-audit-%' AND t.screen_version IS DISTINCT FROM ${q(VERSION)} AND ((coalesce(t.screen_version,'') IS DISTINCT FROM '552aa7c22fcccea1-catalog-v27' AND ${STALE_V27}) OR (t.screen_status IN ('Vegan','Needs Verification') AND t.ingredients ~* ${q(V28_SWEDISH_ANIMAL)}) OR (t.screen_status='Needs Verification' AND t.ingredients ~* ${q(V28_SWEDISH_PLANT)})))`;
// v29 re-evaluates all older language holds; preserve current and manual receipts.
const V29_ANIMAL_PATTERN="(^|[^[:alnum:]])(hovädzie mäso|hovädzieho mäsa|bravčové mäso|kuracie mäso|kabeljauw|kabeljauwfilet|rinderhackfleisch|rinder-fond|rinderfond|rahmjoghurt|melkeiwit|magere melk|volle melk|halfvolle melk|sovány tejpor|teljes tejpor|tejszínpor|tejsavópor|tejzsír|laktóz|tejsavó|tejpor|sertéshús|marhahús|csirkehús|hydrolisiertes kollagen|hydrolysiertes kollagen|foie gras de canard|sardines à l'huile|filet de cabillaud|cabillaud|mahi-mahi|mahi-mahi \\(coryphaena hippurus\\)|helmjölk|skummjölk|mjölk|mjölkfett|grädde|ägg|smör|honning|hönsägg|nötkött|fläskkött|kycklingkött|mælkeprodukter|sød mælk|sødmælk|tejföl|túró|kolbász|manteca de cerdo|geitenmelk|schapenmelk|karnemelk|melkbestanddelen|melkvet|wei-eiwit|kabeljauwfilets|rundergehakt|varkensvlees|rundvlees|kippenvlees|filete de merluza|filete de bacalao|tonijn|makreel)([^[:alnum:]]|$)";
const STALE_V29=`(coalesce(t.screen_version,'') NOT LIKE 'manual-audit-%' AND t.screen_version IS DISTINCT FROM ${q(VERSION)} AND ((${STALE_V28} AND t.screen_version IS DISTINCT FROM '552aa7c22fcccea1-catalog-v28') OR (t.screen_status='Needs Verification' AND (t.screen_reasons ? 'The ingredient text or language could not be reliably interpreted.' OR t.screen_reasons ? 'The ingredient language could not be reliably interpreted.')) OR (t.screen_status IN ('Vegan','Needs Verification') AND t.ingredients ~* ${q(V29_ANIMAL_PATTERN)})))`;
const V30_REVIEWED_LABELS=["base de soja (eau, fèves de soja décortiquées (13,9%)), sucre, mangue (5%), jus de fruit de la passion à base de jus concentré, stabilisant (pectines), correcteurs d'acidité (citrates de sodium, acide citrique), phosphate tricalcique, sel marin, antioxygènes (extrait riche en tocophérols, esters d'acides gras de l'acide ascorbique), arômes, vitamines (B2, B12, D2), ferments de yaourt (S. thermophilus, L. bulgaricus). Peut contenir des traces de fruits à coque (pas d'arachides).","Base d'avoine (95,6%) (eau, avoine (10%)], huile de tournesol, fibres de chicorée, protéine de pois, correcteur d'acidité (phosphates de potassium), sel marin, vitamines B2, D2.","Pois chiches 49,8%, huile de tournesol, sésame 11,4%, jus de citron (jus de citron, conservateur, E224 (sulfites)), ail, cumin, sel, antioxydant: E330, conservateur: E200, épaissisants: E412, E415.","Pflanzliche Öle und Fette (Sonnenblumen, Palm, Leinsamen, Raps), Trinkwasser, Speisesalz (0,2%), Emulgator (Lecithine*), natürliches Aroma, Essig, Vitamine (A,D), Farbstoff (Carotin), *aus Sonnenblumen","ERYTHRITOL, OLIGOSACCHARIDES, NATURAL FLAVORS.","Kartoffeln, Rapsöl 25%, Gewürzzubereitung (Reismehl, Salz 1.3% (Schweiz), Dextrose, Zucker, Gewürze (Chili, Paprika), Knoblauch, natürliches Aroma, Hefeextrakt, Säuerungsmittel (Zitronensäure, Natriumacetat), Maltodextrin, Reisfasern).","Acqua, anidride carbonica, acidificanti acido citrico e acido tartarico, correttore di acidità citrato trisodico, edulcoranti aspartame, acesulfame K e sucralosio, aromi naturali di limone e limetta. CONTIENE UNA FONTE DI FENILALANINA","Kartoffeln, Rapsöl 24%, Gewürzzubereitung (Zucker, Hefeextrakt, Tomaten, Maltodextrin, Säureregulator (Natriumacetat), Salz 0.2% (Schweiz), Dextrose, Kartoffelstärke, natürliches Aroma, Gewürze (Ingwer, Nelken), Zitronensaftpulver, Salz geräuchert, Salz, Raucharoma, Maltodextrin geräuchert, Farbstoff (Paprikaextrakt)).","Kartoffeln, Rapsöl 25%, Gewürzzubereitung (Reismehl, Maltodextrin, Meersalz 1.6%, schwarzer Pfeffer, natürliche Aromen, Zucker,Tellicherry Pfeffer 0.1% (Indien), Säuerungsmittel (Zitronensäure)).","CANTALOUPE MELON, HONEYDEW MELON, WATERMELON, PINEAPPLE, GRAPES, KIWI.","EAU - MALT D'_ORGE_ - EXTRAIT DE HOUBLON","Tofu* 91% (graines de soja* 55%, eau, agents de coagulation : chlorure de magnésium, sulfate de calcium), sauce de soja* (eau, graines de soja*, blé*, sel marin), oignons*, carvi*, persil*. *issus de l'agriculture biologique. Peut contenir des traces de fruits à coque, céleri, moutarde et sésame.","Tomate, poivron, concombre, oignon, huile d'olive vierge extra, vinaigre de vin, sel, ail, jus de citron.","roasted peanuts 84%, peanuts pieces 16%","Pommes de terre - huile de tournesol - stabilisant : diphosphates - dextrose.","41,5% Paprika rot, Sonnenblumenkerne, passierte Tomaten', Sonnenblumenöl, 8,5% Paprika gelb, Wasser, 3,5% Paprika grün, Reisgrieß, Agavendicksaft, Zitronensaftkonzentrat, getrocknete Tomaten, Gewürze, Rauchsalz (Meersalz, Rauch), Meersalz.","peanuts* - * resulting from biological agriculture","Papas, aceite de girasol (TBHQ) y sal.","100% peanut butter","Paprika doux* moulu. *Produit issu de l'Agriculture Biologique","Oat (71%), sugar, sunflower oil, wheat flour (6.5%), corn fibers, glucose syrup, chuffed barley (2.5%), frutti liofilizzati (2.5%) (ribes nero, mirtilli), emulsionante (lecitina di soia), aroma naturale di spezie, aroma naturale, estratto di malto d'orzo. Per gli allergeni vedi ingredienti in grassetto. Può contenere glutine da altri cereali, frutta a guscio.","Økologisk fullkornsdurumhvete (EU).","amidon de maïs, levain 14% (farine de riz, eau), eau, farine de riz, amidon de pomme de terre, amidon de riz, farine de maïs, sirop de glucose, levure 2,2%, alcool éthylique, épaississant : hydroxypropylméthylcellulose ; dextrose, huile d'olive extra vierge 1,6%, huile de tournesol, fibre végétale (psyllium), sel iodé (sel, iodure de potassium), protéines de soja, poudres à lever : glucono-delta-lactone, bicarbonate acide de sodium ; acidifiants : acide tartrique, acide citrique.","Mel av durumhvete","Kullsyreholdig vann, sukker, fargestoff (karamell E150d), surhetsregulerende middel (E338), naturlige aromaer (inkl. koffein).","Amandes*. *issu de l'agriculture biologique. Peut contenir des traces de fruit à coque et d'arachides.","Krupica od durum pšenice iz ekološkog uzgoja. Može sadržavati soju i jaja u tragovima.","Kullsyreholdig vann, fargestoff (E150d), surhetsregulerende middel (E338, E331), søtstoff (aspartam, acesulfam K), naturlige aromaer (inkl. koffein). Inneholder en fenylalaninkilde.","ORGANIC WINE VINEGAR, ORGANIC CONCENTRATED GRAPE MUST AND ORGANIC COOKED GRAPE MUST.","Quinoa blanc* 34%, quinoa rouge* 33%, quinoa noir* 33% *bio. Peut contenir des traces de céréales contenant du gluten et du soja.","Kalettes","Ingredientes: Proteína de soya, agua y cloruro de calcio","Jus de raisins issus de l'agriculture biologique.","Huile d'olive de catégorie supérieure obtenue directement des olives et uniquement pår des procédés mécaniques.","Hartweizenvollkorngrieß","Ingrediënten: pinda. Waarvan toegevoegde suikers 0 g per 100 g en waarvan toegevoegd zout 0 g per 100 g.","Farine de blé, eau, stabilisant (glycérol), huiles végétales (colza, tournesol), émulsifiant (mono - et diglycérides d'acides gras), dextrose, poudres à lever (bicarbonate de sodium, diphosphates), sel de cuisine.","Flocons d’avoine","Graines de cumin* moulues. *Produit issu de l'Agriculture Biologique.","erdnusskerne, salz, reismehl, geliermittel (e414), stabilisator (e420), kartoffelstärke, hefeextrakt, gewürze (mit paprika), zwiebelpulver, gewürzextrakt, johannisbrotkernmehl.","ERYTHRITOL, PREBIOTIC OLIGOSACCHARIDES, AND NATURAL FLAVORS.","Eau, malt d'orge, houblons, levure","HUILE D'OLIVE VIERGE EXTRA-BIOLOGIQUE.","farine de _blé_ 66%, huile de colza, humectant (glycérol), épaississants (carboxyméthylcellulose de sodium, gomme guar), poudres à lever (carbonates de sodium, diphosphates), sel de cuisine, acidifiant (acide malique), émulsifiant (mono - et diglycérides d'acides gras), dextrose, conservateurs (propionate de sodium, sorbate de potassium)","Drêches issues de malt de céréales biologiques 100% (_orge_, _blé_).","Camote, variedad de papas exóticas estacionales, aceite alto oleico 100% de girasol y/o aceite 100% de girasol, jugo y/o pulpa de betarraga natural (1,4%) y sal de mar.","100% sherry vinegar","Kildevann","CASHEWNÜSSE, Gewürzzubereitung (Paprika, Salz 1.4% (Schweiz), Zwiebeln, Hefeextrakt, Farbstoff (Paprikaextrakt) Raucharoma, Chiliextrakt), Glukose. Kann andere Schalenfrüchte (Nüsse) und Erdnüsse enthalten.","Durumhvede"];
const STALE_V30=`(coalesce(t.screen_version,'') NOT LIKE 'manual-audit-%' AND t.screen_version IS DISTINCT FROM ${q(VERSION)} AND ((t.screen_version IS DISTINCT FROM '552aa7c22fcccea1-catalog-v29' AND ${STALE_V29}) OR (t.screen_status='Needs Verification' AND btrim(t.ingredients) IN (${V30_REVIEWED_LABELS.map(q).join(',')}))))`;
const V31_REVIEWED_LABELS=["Kartoffelstärke, Kartoffelmehl 32%, Reismehl, Rapsöl 20%, Gewürzzubereitung (Zucker, Salz 1.8 (Schweiz), Maltodextrin, Zwiebeln, Hefeextrakt, natürliches Aroma, Säuerungsmittel (Citronensäure, Glucono - delta-Lacton), Knoblauch, Säureregulator (Natriumacetate, Kaliumcitrate)).","55% farine de blé, 35% carotte, glycérol; huile de colza, gluten de blé, fibres de blé, sel de cuisine, acide malique; sucre, propionate de calcium, sorbate de potassium; carbonates de sodium; mono - et diglycérides\r\nd'acides gras*; gingembre en poudre","Eau de source, jus de fruits à base de concentré 10% (citron 5,2%, orange 2,8%, fruit de la passion 1%, ananas 1%), sucre, arôme naturel, antioxydant (acide ascorbique).","Quinoa blanc¹. ¹Issu de l'agriculture biologique.  Peut contenir des traces d'autres  noix et fruits à coque","Quinoa real roja*. (* Ingredientes procedentes de la agricultura ecológica)","Raisins secs (57%), Avoine (22%), Graines de Chia (5%), Myrtilles (3%), Crisps de Proteines de Soja (2,5%), Bananes, Canneberges, Huile de Coco, Arômes Naturels, Concentré de Jus de Citron.","Rosemary, Thyme, Summer Savory, Marjoram, Basil, Oregano","Salz, Maltodextrin, Zucker, Hefeextrakt, Shiitake-Pulver 2% Champignon-Pulver 1%, Geschmacksverstärker (Dinatriuminosinat Dinatriumguanylat), Aroma.","Sémola de trigo duro, agua.","Semolina - mouka z pšenice tvrdé Triticum durum.","Sucre (36%), sauce soja (eau, graines de SOJA, BLÉ, sel) (36%), Sirop de glucose, Vin (contient de l’ANHYDRIDE SULFUREUX), eau, sel, extrait de levure","Swai (pangasianodon hypophthalmus).","Vann tilsatt karbondioksid og aroma.","Vann, bygg, mais, humle og gjær","Walnuts, bht (0.02%) added to preserve freshness.","Weißkohl, 2% Weißwein, Speisesalz.","Zutaten: Speisesalz, Stärke, Geschmacksverstärker (Mono - natriumglutamat, Dinatrium-5'-ribonucleotid), Zucker, Gemüsemischung 4,5 % (Karotten, Zwiebeln, Lauch, Tomaten), natürliche Aromen (enthält Sellerie), Gewürze (enthält Sellerie), Sonnenblumenöl, Karamellzucker, Säuerungsmittel Citronensäure, Maltodextrin, Kräuter, Gewürzextrakt.","_Erdnüsse_ (91%), Zucker, Palmöl ganz gehörtet, Speisesalz","_Weizenmehl_ Type 405","1 pineapple pressed (100%). Nothing else","100 % peanuts*.*= from controlled organic cultivation May contain traces of tree nuts. Country of origin: Netherlands. Best before: See top of pack.","100% Flor de Jamaica","100% huile  d olive","100% huile d’olive","100% huile d'olive vierge extra (origine : Espagne)","100% huile d'olives vierge.","100% pure buckwheat-contains no additives, fortifiers, or preservatives.","100% pure natural salvia hispanica l.","100% roasted coffees","100% rotes Palmöl*","100% ulei rafinat de floarea-soarelui","100% volkoren durum TARWEGRIESMEEL.","63% sűrített paradicsom, cukor, ecet, víz, módosított keményítő, só, fűszerek","75% Rohrzucker, 25% Ingwer","97,4% Sojabasis (Wasser, 7,4% _Sojabohnen_), Zucker, Calciumcarbonat, Stabilisator: Gellan; Salz jodiert (Salz, Kaliumjodat), Säureregulator: Dikaliumphosphat; Vitamin E, Riboflavin, Vitamin B12, Aroma.\nKann Spuren von Nüssen enthalten.","Aceite refinado de girasol","Ajo Fresco, Jengibre Fresco, Vinagre, Sal, Aceite Vegetal, Acido Citrico, Goma Guar","amidon de maïs, farine de riz, fibres végétales (psyllium, bambou), farine de riz complète 3,8%, farine de lentille 3,6%, dextrose, épaississant : hydroxypropylméthylcellulose ; sel. Peut contenir des traces de soja.","Ananas 62 %, ananasjuice og surhetsregulerende middel e330.","Appelsinjuice fra konsentrat, eplejuice fra konsentrat, bananpuré, , konsentrert ananasjuice, mangopuré, antioksidant: askorbinsyre (e300), naturlig aroma","APPLES (99.8%), PRESERVATIVES 202 & 224","artichauts 57%,eau,huile d'olive 5%,sel,vinaigre d'alcool,persil,antioxidant: acide ascorbique,correcteur d'acidité: acide citrique.","Atlantische zalm (VIS)","Aufguss aus Mate 96 % (Wasser, Mate), 3% Zitronensaft aus Zitronensaftkonzentrat, Kohlensäure, 0,1 % Guaranaextrakt Aroma, Süssungsmittel: Acesulfam-K, Sucralose, Cyclamat.","Avocats décongelés* 93% - oignons* - sel - jus de citron vert* - acidifiant : acide lactique - coriandre* - antioxydant : acide ascorbique - cumin* - paprika* - épaississant : gomme xanthane - ail en poudre* - poudre de piment rouge*.   * Ingrédients issus de l'agriculture biologique","Azúcar de caña orgánica, maíz, aceite de canola, lecitina de canola y sal del Himalaya.","Barramundi fillets.","Bezelye proteini, organik moringa tozu, organik buğday çimi tozu, spirulina tozu, ıspanak tozu, elma kurusu tozu, freeze dry çilek, freeze dry limon tozu, inülin, doğal çilek aroma verici, kıvam arttırıcı (guar gam), stevya","Bison ribeye steak","Bison strip loin steak","Blader fra rooibos busken (aspalathus linearis)","Blanched Roasted Peanuts (100%). Made in the UK with non-UK Peanuts.","Boulghour précuit* (66%), pois chiches précuits* de France (17%), lentilles précuites* de France (15%), huile de tournesol désodorisée*, sel marin non raffiné de l'Atlantique, jus de citron concentré*, cumin* (0,2%), carvi*, paprika*\n*ingrédients biologiques","Café 100% arábica colombiano.","Café molido de tueste natural.","Café y saborizante natural."];
const STALE_V31=`(coalesce(t.screen_version,'') NOT LIKE 'manual-audit-%' AND t.screen_version IS DISTINCT FROM ${q(VERSION)} AND ((t.screen_version IS DISTINCT FROM '552aa7c22fcccea1-catalog-v30' AND ${STALE_V30}) OR (t.screen_status='Needs Verification' AND btrim(t.ingredients) IN (${V31_REVIEWED_LABELS.map(q).join(',')}))))`;
const V32_ANIMAL_PATTERN="(^|[^[:alnum:]])(mléko|sušené mléko|plnotučné mléko|odstředěné mléko|mléčný tuk|sušená syrovátka|vepřové maso|vepřové sádlo|hovězí maso|kuřecí maso|vejce|mleko|mleko w proszku|pełne mleko w proszku|odtłuszczone mleko w proszku|serwatka w proszku|tłuszcz mleczny|masło|jaja|jajka|mięso wieprzowe|mięso wołowe|mięso z kurczaka|żelatyna wieprzowa|maitojauhe|rasvaton maitojauhe|herajauhe|maitorasva|kananmuna|sianliha|naudanliha|broilerinliha|tejpor|sovány tejpor|teljes tejpor|tejsavópor|tejzsír|tojás|sertéshús|marhahús|csirkehús|lapte praf|lapte praf degresat|zer praf|grăsime din lapte|ouă|carne de porc|carne de vită|carne de pui|süt tozu|yağsız süt tozu|peynir altı suyu tozu|tereyağı|yumurta|domuz eti|sığır eti|tavuk eti|melkepulver|skummetmelkpulver|mysepulver|svinekjøtt|storfekjøtt|kyllingkjøtt|mjölkpulver|skummjölkspulver|vasslepulver|mjölkfett|ägg|fläskkött|nötkött|kycklingkött|mælkepulver|skummetmælkspulver|vallepulver|svinekød|oksekød|kyllingekød|นมผง|นมผงขาดมันเนย|เวย์ผง|เนื้อหมู|เนื้อวัว|เนื้อไก่)([^[:alnum:]]|$)";
const STALE_V32=`(coalesce(t.screen_version,'') NOT LIKE 'manual-audit-%' AND t.screen_version IS DISTINCT FROM ${q(VERSION)} AND ((t.screen_version IS DISTINCT FROM '552aa7c22fcccea1-catalog-v31' AND ${STALE_V31}) OR (t.screen_status='Needs Verification' AND t.ingredients ~* ${q(V32_ANIMAL_PATTERN)})))`;
const V33_REVIEWED_LABELS=["CASHEWS, VEGETABLE OIL (PEANUT AND/OR SOY.","Tomato Puree, Water, Tomato Paste), Citric Acid","CRANBERRIES (CRANBERRIES, SUGAR, SUNFLOWER OIL.","ORGANIC COCONUT, WATER, ORGANIC GUAR GUM HICKENER).","100% ORGANIC WHEAT FLOUR (UNBLEACHED AND UNENRICHED.","PINEAPPLES (CANE SUGAR, SULPHUR DIOXIDE, CITRIC ACID.","CARROTS, WATER, SALT, CALCIUM CHLORIDE (FIRMING AGENT.","RAISINS SUNFLOWER OIL TO PREVENT CLUMPING), SULFUR DIOXIDE.","SHIRMP, SODIUM TRIPOLYPHOSPHATE (TO RETAIN MOISTURE), SALT )","ORGANIC BANANA (ORGANIC BANANA, ORGANIC MANDARIN LEMON JUICE.","OLIVE OIL, WHITE TRUFFLE TUBER MAGNATUM PICO), TRUFFLE FLAVOR.","CASHEWS (VIETNAM, BRAZIL), HIGH OLEIC SUNFLOWER OIL, SEA SALT).","RIPE OLIVES, WATER, SALT, FERROUS GLUCONATE TO STABILIZE COLOR).","APPLES, HIGH FRUCTOSE CORN SYRUP, WATER) ASCORBIC ACID (VITAMIN C).","FRUIT BLEND (APRICOTS PEACHES, CANE SUGAR, FRUIT PECTIN, CITRIC ACID.","WATER, GREEN BEANS, SEA SALT, ASCORBIC ACID (TO PROMOTE COLOR RETENTION.","INGREDIENTS: APPLES AND ASCORBIC ACID (VITAMIN C ADDED TO MAINTAIN COLOR.","RIPE OLIVES, WATER, SEA SALT, FERROUS GLUCONATE ADDED TO STABILIZE COLOR).","Potatoes, Vegetable Oil (Sunflower, Corn and/or Canola Oil), and Sea Salt).","ORGANIC BANANA PUREE (ORGANIC BANANAS, ASCORBIC ACID [VITAMIN C] THAT'S ALL!","PEPITAS, VEGETABLE OIL (CANOLA, COTTONSEED, PEANUT AND/OR SOYBEAN OIL, SALT.","WHEAT FLOUR, GLUCOSE, SALT, NUTRIENTS:(IRON, NIACIN, VIT B1, FOLIC ACID, VIT B2.","CARROTS, GRAPES, APPLES (APPLES AND CALCIUM ASCORBATE [VITAMIN C, CALCIUM, SALT].","INGREDIENTS: PINEAPPLE JUICE, ASCORBIC ACID (VITAMIN C, VITAMIN E, AND VITAMIN A.","YELLOW ONION (USA), CELERY (USA), ROSEMARY MEXICO) SAGE (MEXICO), THYME (MEXICO).","TAIT FARM RHUBARB VINEGAR *RHUBARB, DISTILLED WHITE VINEGAR), ORGANIC CANE SUGAR.","ORGANIC CRANBERRIES (ORGANIC CANE SUGAR, ORGANIC SUNFLOWER OIL (EXPELLER PRESSED)","WHOLE PRUNES WITH THE PIT (PRUNES WITH POTASSIUM SORBATE ADDED AS A PRESERVATIVE.","WHEAT FLOUR, GLUCOSE, SALT. NUTRIENTS: (IRON, NIACIN, VIT B1, FOLIC ACID, VIT B2.","POTATOES, VEGETABLE OIL SOYBEAN, SUNFLOWER, COTTONSEED AND/OR CORN OLL), AND SALT.","WATER, SUGAR, ORANGE PEKOE AND PEKOE TEA, POTASSIUM SORBATE TO PRESERVE FRESHNESS).","SEMOLINA, NIACIN, FERROUS SULFATE (IRON, THIAMIN MONONITRATE, RIBOFLAVIN, FOLIC ACID.","APPLES, CALCIUM ASCORBATE (CALCIUM ASCORBIC ACID (VITAMIN C) ADDED TO MAINTAIN COLOR.","ALMONDS, VEGETABLE OIL (CANOLA, SAFFLOWER AND/OR SUNFLOWER0 AND SEA SALT. PEANUT FREE.","CASHEWS, VEGETABLE OIL (PEANUT, COTTONSEED, SOYBEAN AND/OR SUNFLOWER SEED OIL, SEA SALT.","APPLES, HIGH FRUCTOSE CORN SYRUP, CORN SYRUP, WATER, ASCORBIC ACID (TO) MAINTAIN COLOR).","ORGANIC COCONUT WATER (WATER AND FAIR TRADE CERTIFIED ORGANIC COCONUT WATER CONCENTRATE.","DRIED PINEAPPLE (PINEAPPLE, SUGAR, CITRIC ACID, SULFUR DIOXIDE [ADDED AS A PRESERVATIVE].","SUGAR, SOY SAUCE (WATER, WHEAT, SOYBEAN, SALT, AND ALCOHOL, WATER, SALT AND YEAST EXTRACT.","MADE FROM FRESH APPLES, SUGAR, PURE APPLE JUICE (FRESH AND/OR FROM CONCENTRATE AND SPICES.","DURUM SEMOLINA, NIACIN, FERROUS SULFATE (IRON, THIAMIN MONONITRATE, RIBOFLAVIN, FOLIC ACID.","INGREDIENTS: BLACK OLIVES, WATER, SEA SALT AND FERROUS GLUCONATE ADDED TO STABILIZE COLOR).","DURUM SEMOLINA, NIACIN, FERROUS SULFATE (IRON, THIAMINE MONONITRATE, RIBOFLAVIN, FOLIC ACID.","DISTILLED WATER, ELECTROLYTES (MAGNESIUM SULFATE, POTASSIUM BICARBONATE, POTASSIUM CHLORIDE.","BITTERSWEET CHOCOLATE (UNSWEETENED CHOCOLATE, SUGAR, COCOA BUTTER, SOY LECITHIN (EMULSIFIER).","CASTELVETRANO OLIVES (OLIVES, WATER, SALT, ACID (LACTIC, CITRIC, ASCORBIC), APPLE WOOD SMOKE.","APPLES, GRAPES, CALCIUM ASCORBATE (CALCIUM ASCORBIC ACID (VITAMIN C) ADDED TO MAINTAIN COLOR.","DRIED PINEAPPLE (PINEAPPLE), MIXED SPICES (PAPRIKA, SUGAR, SALT, CITRIC ACID, CAYENNE PEPPER.","POTATOES, VEGETABLE OIL. (CONTAINS ONE OR MORE OF THE FOLLOWING: COTTONSEED OR PALM OIL, SALT.","PEACHES, BEET SUGAR, WATER, FRUIT PECTIN, CITRIC ACID (ACIDIFIER, ASCORBIC ACID (ANTIOXIDANT).","PEANUTS (PEANUT OIL), RAISINS RAISINS, SUNFLOWER OIL), ALMONDS, PEPITAS, CASHEWS (PEANUT OIL).","SUGAR, CORN SYRUP, ARTIFICIAL FLAVOR, ARTIFICIAL COLORS (RED 40, YELLOW 5, RED 40 LAKE, BLUE 1.","APPLE JUICE FROM CONCENTRATE (WATER, JUICE CONCENTRATE), ASCORBIC ACID VITAMIN C), CITRIC ACID.","MANGO, WATER, COLOR PROTECTANT CALCIUM ASCORBATE, ASCORBIC ACID, CALCIUM CHLORIDE, CITRIC ACID).","TUMERIC, CORIANDER, FOENUGREEK, SALT, CUMIN, ALLSPICE PIMENTO), PEPPER, GARLIC AND OTHER SPICES.","GLUCOSE SYRUP, WATER, CITRIC ACID, MALIC ACID, FLAVOR, POTASSIUM SORBATE, COLOR FD&C RED NO. 40).","DURUM WHEAT SEMOLINA, NIACIN, IRON FERROUS LACTATE), THIAMIN MONONITRATE, RIBOFLAVIN, FOLIC ACID.","INGREDIENTS: APPLES, SUGAR, WATER AND CINNAMON. ASCORBIC ACID (VITAMIN C ADDED TO MAINTAIN COLOR.","PEPPERS, DISTILLED VINEGAR, WATER, SALT, CALCIUM CHLORIDE, SODIUM BENZOATE (TO PRESERVE FRESHNESS.","ORGANIC TOMATO JUICE FROM CONCENTRATE (WATER ORGANIC TOMATO PASTE SALT, CITRIC ACID, ASCORBIC ACID.","CORN SYRUP, SUGAR, MODIFIED FOOD STARCH (CORN), DEXTROSE, NATURAL AND ARTIFICIAL FLAVORS, RED #40).","CARBONATED WATER, SUGAR, CITRIC ACID, NATURAL FLAVOR, SODIUM BENZOATE PRESERVATIVE), CARAMEL COLOR.","ORGANIC APPLES, ORGANIC SUGAR, ORGANIC CANE SYRUP, WATER, ASCORBIC ACID (VITAMIN C TO MAINTAIN COLOR.","PEANUTS, SUGAR, FULLY HYDROGENATED VEGETABLE OIL RAPESEED AND/OR COTTON SEED OIL), SALT, AND MOLASSES.","BITTERSWEET CHOCOLATE (UNSWEETENED CHOCOLATE, SUGAR, COCOA BUTTER, SOY LECITHIN (EMULSIFIER), ALMONDS.","ENRICHED LONG GRAIN RICE [RICE, NIACIN, IRON (FERRIC ORTHOPHOSPHATE), THIAMIN MONONITRATE), FOLIC ACID]","TOMATO JUICE FROM CONCENTRATE (WATER, TOMATO CONCENTRATE), SALT, VITAMIN C (ASCORBIC ACID, CITRIC ACID.","ALMONDS ROASTED IN VEGETABLE OIL (PEANUT, (PEANUT, COTTONSEED, SUNFLOWER SEED, AND/OR CANOLA), SEA SALT.","MEDIUM GRAIN RICE ENRICHED WITH IRON FERRIC ORTHOPHOSPHATE), NIACIN, THIAMIN MONONITRATE AND FOLIC ACID.","INGREDIENTS: CORN SYRUP, SUGAR, TITANIUM DIOXIDE COLOR], PEPPERMINT OIL, RED 40, RED 3. BLUE 1, YELLOW 6.","POTATOES, VEGETABLE OIL CONTAINS ONE OR MORE OF THE FOLLOWING: CORN, SUNFLOWER, AND/OR CANOLA OIL), SALT.","WHEAT FLOUR, SHORTENING, WATER, FUMARIC ACID, 0.01% PROPIONATE OF SODIUM AS PRESERVATIVES, IODIZED SALT.)","WHEAT FLOUR, SHORTENING, WATER, FUMARIC ACID, 0.01% PROPINATE OF SODIUM AS PRESERVATIVES, IODIOZED SALT.)","POTATOES, VEGETABLE OIL CONTAINS ONE OR MORE OF THE FOLLOWING: SUNFLOWER, CORN, OR CANOLA OIL), AND SALT.","POTATOES, VEGETABLE OIL, CONTAINS ONE OR MORE OF THE FOLLOWING: CORN, SUNFLOWER OR CANOLA OIL), AND SALT.","DARK CHOCOLATE (SUGAR, UNSWEETENED CHOCOLATE, COCOA BUTTER, SOYA LECITHIN-AN EMULSIFIER, NATURAL VANILLA.","INGREDIENTS: APPLES, HIGH FRUCTOSE CORN SYRUP AND WATER. ASCORBIC ACID (VITAMIN C ADDED TO MAINTAIN COLOR.","POTATOES, VEGETABLE OIL CONTAINS ONE OR MORE OF THE FOLLOWING: CORN OIL, CANOLA OIL, COTTONSEED OIL), SALT.","SUGAR, CORN SYRUP, WATER, TITANIUM DIOXIDE (FOR COLOR, ARTIFICIAL FLAVORS, RED 3, RED 40, BLUE 1, YELLOW 5.","APRICOTS, PRUNES PITTED, PEARS, PEACHES, APPLES, SUGAR, SULPHUR DIOXIDE (E220; MAX 3000MG/KG POTASSIUM SORBATE.","FRESHLY ROASTED PEANUTS, SUGAR, HYDROGENATED VEGETABLE OILS, RAPESEED, COTTONSEED, SOYBEAN), SALT AND MOLASSES.","SEMOLINA (WHEAT DURUM FLOUR (WHEAT) NIACIN, FERROUS SULFATE (IRON), THIAMIN MONONITRATE, RIBOFLAVIN, FOLIC ACID.","FILTERED WATER, LEMON JUICE CONCENTRATE, NATURAL FLAVORS, ASCORBIC ACIDIVIT C), STEVIA EXTRACT, AND CITRIC ACID.","Dried pineapple (pineapple, sugar, citric acid, sulfur dioxide [added as a preservative].","Cashews (vietnam, brazil), high oleic sunflower oil, sea salt).","Cranberries (cranberries, sugar, sunflower oil."];
const STALE=`(coalesce(t.screen_version,'') NOT LIKE 'manual-audit-%' AND t.screen_version IS DISTINCT FROM ${q(VERSION)} AND ((t.screen_version IS DISTINCT FROM '552aa7c22fcccea1-catalog-v32' AND ${STALE_V32}) OR (t.screen_status='Needs Verification' AND btrim(t.ingredients) IN (${V33_REVIEWED_LABELS.map(q).join(',')}))))`;

function sql(statement){
 const p=spawnSync('psql',[url,'-X','-w','-qAt','-v','ON_ERROR_STOP=1'],{input:'SET standard_conforming_strings=on;\n'+statement+'\n',encoding:'utf8',maxBuffer:64*1024*1024,timeout:240000});
 if(p.status!==0){console.error('Database step failed (details withheld to avoid exposing product data or credentials).',/statement timeout/i.test(p.stderr||'')?'statement timeout':/lock timeout/i.test(p.stderr||'')?'lock timeout':/safety threshold/i.test(p.stderr||'')?'storage safety threshold':'other SQL error');throw Error('Database step failed, exit '+p.status);}
 return p.stdout.trim().split('\n').filter(Boolean).map(s=>JSON.parse(s));
}
// Guard against a retry loop: a current-version unresolved review is not stale.
 const staleTest=sql(`SELECT json_build_object('current_stale',${STALE}) FROM (VALUES ('Needs Verification'::text,${q(VERSION)}::text,'water, sugar'::text,'["Ingredient label has incomplete or unbalanced ingredient sections."]'::jsonb)) AS t(screen_status,screen_version,ingredients,screen_reasons);
 SELECT json_build_object('old_stale',${STALE}) FROM (VALUES ('Needs Verification'::text,'188be4f44963fdb4-catalog-v16'::text,'water, sugar'::text,'["Ingredient label has incomplete or unbalanced ingredient sections."]'::jsonb)) AS t(screen_status,screen_version,ingredients,screen_reasons);
 SELECT json_build_object('other_stale',${STALE}) FROM (VALUES ('Needs Verification'::text,'188be4f44963fdb4-catalog-v16'::text,'unknown'::text,'["No reliable ingredient list available."]'::jsonb)) AS t(screen_status,screen_version,ingredients,screen_reasons);
 SELECT json_build_object('binary_stale',${STALE}) FROM (VALUES ('Vegan'::text,'188be4f44963fdb4-catalog-v16'::text,'water, salt'::text,'[]'::jsonb)) AS t(screen_status,screen_version,ingredients,screen_reasons);
 SELECT json_build_object('foreign_old_stale',${STALE}) FROM (VALUES ('Not Vegan'::text,'552aa7c22fcccea1-catalog-v20'::text,'Arroz, agua, sal. Puede contener leche.'::text,'[]'::jsonb)) AS t(screen_status,screen_version,ingredients,screen_reasons);
 SELECT json_build_object('foreign_current_stale',${STALE}) FROM (VALUES ('Not Vegan'::text,${q(VERSION)}::text,'Arroz, leche. Puede contener soja.'::text,'[]'::jsonb)) AS t(screen_status,screen_version,ingredients,screen_reasons);
 SELECT json_build_object('foreign_manual_stale',${STALE}) FROM (VALUES ('Not Vegan'::text,'manual-audit-test'::text,'Arroz, agua, sal. Puede contener leche.'::text,'[]'::jsonb)) AS t(screen_status,screen_version,ingredients,screen_reasons); 
 SELECT json_build_object('foreign_old_vegan_stale',${STALE}) FROM (VALUES ('Vegan'::text,'552aa7c22fcccea1-catalog-v20'::text,'Putenfleisch, Salz. Kann Spuren von Milch enthalten.'::text,'[]'::jsonb)) AS t(screen_status,screen_version,ingredients,screen_reasons);`);
 assert.equal(staleTest[0].current_stale,false,'Do not repeat current-version holds');
 assert.equal(staleTest[1].old_stale,true,'Re-screen older bracket failures');
 assert.equal(staleTest[2].other_stale,false,'Preserve unrelated evidence holds');
 assert.equal(staleTest[3].binary_stale,false,'Preserve previously resolved unchanged evidence');
 assert.equal(staleTest[4].foreign_old_stale,true,'Refresh old foreign precautionary animal receipts');
 assert.equal(staleTest[5].foreign_current_stale,false,'Do not loop on newly screened intentional animal ingredients');
 assert.equal(staleTest[6].foreign_manual_stale,false,'Do not override manual audit receipts');
 assert.equal(staleTest[7].foreign_old_vegan_stale,true,'Review previous Vegan foreign advisory receipts for missed animal evidence');
 const tables=['vv_bulk_off','vv_bulk_usda','vv_alternative_catalog'];
const hash=(table,alias='t')=>`md5(jsonb_build_array(${['code','country','name','brand','category','ingredients','url',...(table==='vv_alternative_catalog'?[]:['product_type','label_language','source_date'])].map(c=>alias+'.'+c).join(',')})::text)`;
const sizeGuard="DO $$ BEGIN IF pg_database_size(current_database())>=4.5*1024*1024*1024 THEN RAISE EXCEPTION 'Catalog screening safety threshold reached'; END IF; END $$;";
const fields="code text,country text,hash text,previous_status text,status text,reasons jsonb,warnings jsonb";
// Reconcile reviewed exact-GTIN component-only labels before screening; do not infer on unmatched formulations.
// The original partial component and the USDA evidence URL remain in reasons for traceability.
const componentRepairs=sql(`BEGIN; SET LOCAL lock_timeout='1s'; SET LOCAL statement_timeout='90s'; ${sizeGuard}
CREATE TEMP TABLE vv_reconciled_components ON COMMIT DROP AS WITH reviewed(code,country,off_name,off_brand,partial_label,usda_name,usda_brand,full_label,evidence_url) AS (VALUES ('00208293912066','en:united-states','Hormel, always tender, extra lean pork center cut loin filet, honey mustard','Hormel','water, corn starch, xanthan gum, gluten free.','HORMEL, ALWAYS TENDER, EXTRA LEAN PORK CENTER CUT LOIN FILET, HONEY MUSTARD','HORMEL','**SOLUTION INGREDIENTS: WATER, HONEY MUSTARD MARINADE (WATER, HONEY, SPICES, BROWN SUGAR, VINEGAR, MUSTARD, HIGH FRUCTOSE CORN SYRUP, SALT, CORN SYRUP VINEGAR, WINE, APPLE CIDER VINEGAR, CONCENTRATED LEMON JUICE, CITRIC ACID), POTASSIUM LACTATE, SUGAR, PARTIALLY HYDROGENATED SOYBEAN OIL, SODIUM PHOSPHATES, SODIUM BICARBONATE, SALT, SODIUM DIACETATE. ***SAUCE INGREDIENTS: WATER, CORN STARCH, XANTHAN GUM, GLUTEN FREE.','https://fdc.nal.usda.gov/food-details/361455/nutrients'),
('00713733496582','en:united-states','Pre-Cut Chicken Breast Chunks With Rib Meat','Meijer','water, salt, sodium phosphates.','PRE-CUT CHICKEN BREAST CHUNKS WITH RIB MEAT','MEIJER','BROTH INGREDIENTS: WATER, DEHYDRATED CHICKEN BROTH. SOLUTION INGREDIENTS: WATER, SALT, SODIUM PHOSPHATES.','https://fdc.nal.usda.gov/food-details/2638546/nutrients'),
('00855432004320','en:united-states','Eat well embrace life, zesty sriracha carrot hummus with crackers','Eat Well Embrace Life','unbleached wheat flour, filtered water, sesame seeds, organic cane juice, sunflower oil, barley flakes, durum semolina, sea salt, poppy seeds.','EAT WELL EMBRACE LIFE, ZESTY SRIRACHA CARROT HUMMUS WITH CRACKERS','EAT WELL EMBRACE LIFE','CARROT HUMMUS INGREDIENTS: NON-GMO WHITE BEANS, CARROTS, FAT FREE PASTEURIZED MILK WITH LIVE & ACTIVE CULTURES, HONEY, SOYBEAN AND/OR CANOLA AND/OR OLIVE OIL, TAHINI(GROUND SESAME), WATER, DIJON MUSTARD (MUSTARD SEEDS, WATER, VINEGAR, SALT, CITRIC ACID, POTASSIUM METABISULFITE), SRIRACHA SAUCE (CHILI, SUGAR, SALT, GARLIC, VINEGAR, POTASSIUM SORBATE, SODIUM BISULPHATE & XANTHAN GUM), SALT, GARLIC, SPICES, CITRIC ACID, XANTHAN GUM, POTASSIUM SORBATE TO MAINTAIN FRESHNESS., CRACKER INGREDIENTS: UNBLEACHED WHEAT FLOUR, FILTERED WATER, SESAME SEEDS, ORGANIC CANE JUICE, SUNFLOWER OIL, BARLEY FLAKES, DURUM SEMOLINA, SEA SALT, POPPY SEEDS.','https://fdc.nal.usda.gov/food-details/2010382/nutrients'),
('00886926468779','en:united-states','Meijer, cashews and chocolate covered cashews','Meijer,  Meijer  Inc.','cashews, vegetable oil (peanut, cottonseed, soybean and/or sunflower seed), sea salt.','ROASTED & SALTED CASHEWS AND CHOCOLATE COVERED CASHEWS, ROASTED & SALTED, CHOCOLATE','MEIJER','CHOCOLATE COVERED CASHEWS INGREDIENTS: CHOCOLATE COVERED CASHEWS (MILK CHOCOLATE [SUGAR, COCOA BUTTER, MILK, CHOCOLATE LIQUOR, SOY LECITHIN (AN EMULSIFIER), VANILLA], CASHEWS, GUM ARABIC, CORN SYRUP, SUGAR, CERTIFIED CONFECTIONER''S GLAZE [FOOD GRADE LAC RESIN])., ROASTED & SALTED CASHEWS INGREDIENTS: CASHEWS, VEGETABLE OIL (PEANUT, COTTONSEED, SOYBEAN AND/OR SUNFLOWER SEED), SEA SALT.','https://fdc.nal.usda.gov/food-details/2628997/nutrients')),
eligible AS (
 SELECT o.code,o.country,r.full_label,r.evidence_url,u.screen_reasons,u.screen_warnings,o.ingredients AS original_label
 FROM reviewed r
 JOIN public.vv_bulk_off o ON o.code=r.code AND o.country=r.country AND o.name=r.off_name AND o.brand=r.off_brand AND o.ingredients=r.partial_label
 JOIN public.vv_bulk_usda u ON u.code=r.code AND u.country=r.country AND u.name=r.usda_name AND u.brand=r.usda_brand AND u.ingredients=r.full_label AND u.url=r.evidence_url
 WHERE o.screen_status IN ('Vegan','Needs Verification') AND u.screen_status='Not Vegan' AND coalesce(o.screen_version,'') NOT LIKE 'manual-audit-%'
 FOR UPDATE OF o SKIP LOCKED
), changed AS (
 UPDATE public.vv_bulk_off o SET ingredients=e.full_label
 FROM eligible e WHERE o.code=e.code AND o.country=e.country
 RETURNING o.code,o.country,e.full_label,e.evidence_url,e.original_label,e.screen_reasons,e.screen_warnings
) SELECT * FROM changed;
-- The evidence-invalidation trigger deliberately clears any receipt on ingredient edits.
-- Restore a classification in a SECOND statement inside the same transaction, so
-- no unscreened enriched row is published and source provenance survives.
WITH classified AS (
 UPDATE public.vv_bulk_off o SET screen_status='Not Vegan',
 screen_reasons=coalesce(e.screen_reasons,'[]'::jsonb)||jsonb_build_array('Exact UPC and matching product identity; completed partial component label using USDA source: '||e.evidence_url,'Original imported partial component: '||e.original_label),
 screen_warnings=coalesce(e.screen_warnings,'[]'::jsonb),
 screen_version='51629d162e4cdfaf-catalog-v10',screened_at=now(),
 screen_evidence_hash=md5(jsonb_build_array(o.code,o.country,o.name,o.brand,o.category,o.ingredients,o.url,o.product_type,o.label_language,o.source_date)::text)
 FROM vv_reconciled_components e WHERE o.code=e.code AND o.country=e.country AND o.ingredients=e.full_label
 AND o.screen_status IS NULL AND o.screen_version IS NULL RETURNING o.code,o.country
) SELECT json_build_object('reconciled_components',count(*)) FROM classified;
DO $$ BEGIN IF EXISTS(SELECT 1 FROM vv_reconciled_components e LEFT JOIN public.vv_bulk_off o USING(code,country)
 WHERE o.screen_status IS DISTINCT FROM 'Not Vegan' OR o.ingredients IS DISTINCT FROM e.full_label
 OR o.screen_evidence_hash IS DISTINCT FROM md5(jsonb_build_array(o.code,o.country,o.name,o.brand,o.category,o.ingredients,o.url,o.product_type,o.label_language,o.source_date)::text)
 OR NOT coalesce(o.screen_reasons @> jsonb_build_array('Original imported partial component: '||e.original_label),false))
 THEN RAISE EXCEPTION 'Component reconciliation receipt verification failed'; END IF; END $$;
${sizeGuard} COMMIT;`);
console.log('Exact-source component reconciliation',JSON.stringify(componentRepairs));

// Screen new imports in private staging before allowing them into the active catalog.
// Hash-checked writes preserve the exact evidence and never publish an unresolved label.
function validHeld(r,table){
 const s=x=>typeof x==='string'?x:'';
 const country=s(r.country),name=s(r.name),brand=s(r.brand),category=s(r.category),ingredients=s(r.ingredients),url=s(r.url);
 if(!/^\d{8,14}$/.test(s(r.code))||!name.trim()||!brand.trim()||!ingredients.trim()||ingredients.trim().length>3500||!/^en:[a-z][a-z-]+$/.test(country))return false;
 if(table==='vv_alternative_catalog')return url.startsWith('https://');
 if(name.trim().length>300||brand.trim().length>200||!category.length||category.length>80||!/^[a-z]{2,3}$/.test(s(r.label_language)))return false;
 if(table==='vv_bulk_usda')return ['en:united-states','en:canada','en:australia','en:new-zealand'].includes(country)&&r.product_type==='food'&&url.startsWith('https://fdc.nal.usda.gov/food-details/');
 return !['en:world','en:unknown','en:international','en:other','en:unspecified'].includes(country)&&['food','beauty','petfood','product','unknown'].includes(r.product_type)&&url.startsWith('https://world.openfoodfacts.org/product/');
}
for(const table of tables){
 let cursor=null,reviewed=0,promoted=0;
 while(true){
  const rows=sql(`SELECT row_to_json(s) FROM (SELECT h.code,h.country,h.evidence_hash AS hash,h.payload->>'name' AS name,h.payload->>'brand' AS brand,h.payload->>'category' AS category,h.payload->>'ingredients' AS ingredients,h.payload->>'url' AS url,h.payload->>'product_type' AS product_type,h.payload->>'label_language' AS label_language FROM vv_screen_private.import_hold h WHERE h.source=${q(table)} AND (h.screen_version IS DISTINCT FROM ${q(VERSION)} OR h.screen_status IS NULL) ${cursor?`AND (h.code,h.country)>(${q(cursor.code)},${q(cursor.country)})`:''} ORDER BY h.code,h.country LIMIT ${limit}) s;`);
  if(!rows.length)break;
  cursor=rows.at(-1);
  const results=rows.map(r=>({code:r.code,country:r.country,hash:r.hash,...(validHeld(r,table)?screen(r):{status:'Needs Verification',reasons:['Source record lacks valid required catalog fields or complete ingredient evidence.'],warnings:[]})}));
  const result=sql(`BEGIN; SET LOCAL lock_timeout='15s'; SET LOCAL statement_timeout='3min'; ${sizeGuard}
  CREATE TEMP TABLE vv_hold_results ON COMMIT DROP AS SELECT * FROM jsonb_to_recordset(${q(JSON.stringify(results))}::jsonb) AS r(code text,country text,hash text,status text,reasons jsonb,warnings jsonb);
  UPDATE vv_screen_private.import_hold h SET screen_status=r.status,screen_reasons=r.reasons,screen_warnings=r.warnings,screen_version=${q(VERSION)},screened_at=now() FROM vv_hold_results r WHERE h.source=${q(table)} AND h.code=r.code AND h.country=r.country AND h.evidence_hash=r.hash;
  CREATE TEMP TABLE vv_hold_promoted (code text,country text) ON COMMIT DROP;
  WITH inserted AS (
    INSERT INTO public.${table}
    SELECT (jsonb_populate_record(NULL::public.${table},h.payload||jsonb_build_object('screen_status',h.screen_status,'screen_version',h.screen_version,'screen_reasons',h.screen_reasons,'screen_warnings',h.screen_warnings,'screen_evidence_hash',h.evidence_hash,'screened_at',h.screened_at))).*
    FROM vv_screen_private.import_hold h JOIN vv_hold_results r ON h.code=r.code AND h.country=r.country AND h.evidence_hash=r.hash
    WHERE h.source=${q(table)} AND h.screen_version=${q(VERSION)} AND h.screen_status IN ('Vegan','Not Vegan') AND h.screen_status=r.status
    ON CONFLICT DO NOTHING RETURNING code,country
  ) INSERT INTO vv_hold_promoted SELECT code,country FROM inserted;
  DELETE FROM vv_screen_private.import_hold h USING vv_hold_promoted p,vv_hold_results r WHERE h.source=${q(table)} AND h.code=p.code AND h.country=p.country AND h.code=r.code AND h.country=r.country AND h.evidence_hash=r.hash;
  SELECT json_build_object('reviewed',(SELECT count(*) FROM vv_hold_results),'promoted',(SELECT count(*) FROM vv_hold_promoted));
  ${sizeGuard} COMMIT;`)[0];
  reviewed+=result.reviewed;promoted+=result.promoted;
  console.log(JSON.stringify({source:table,privateIntakeReviewed:result.reviewed,privateIntakePromoted:result.promoted,cumulativePromoted:promoted}));
 }
 console.log(JSON.stringify({source:table,totalIntakeReviewed:reviewed,totalIntakePromoted:promoted}));
}

let total=0,totalResolved=0;
for(const table of tables){
 let cursor=null,done=0,resolved=0;
 const h=hash(table),type=table==='vv_alternative_catalog'?"'food'::text as product_type,'en'::text as label_language":"t.product_type,t.label_language";
 while(true){
  const rows=sql(`SELECT row_to_json(s) FROM (SELECT t.code,t.country,t.name,t.ingredients,t.screen_status AS previous_status,${type},${h} AS hash FROM public.${table} t WHERE nullif(btrim(t.ingredients),'') IS NOT NULL AND coalesce(t.screen_version,'') NOT LIKE 'manual-audit-%' AND (t.screen_status IS NULL OR ${STALE} OR t.screen_evidence_hash IS DISTINCT FROM ${h}) ${cursor?`AND (t.code,t.country)>(${q(cursor.code)},${q(cursor.country)})`:''} ORDER BY t.code,t.country LIMIT ${limit}) s;`);
  if(!rows.length)break;
  cursor=rows[rows.length-1];
  const results=rows.map(r=>({code:r.code,country:r.country,hash:r.hash,previous_status:r.previous_status,...screen(r)}));
  const written=sql(`BEGIN; SET LOCAL lock_timeout='15s'; SET LOCAL statement_timeout='3min'; ${sizeGuard}
  WITH changed AS (UPDATE public.${table} t SET screen_status=s.status, screen_reasons=s.reasons,screen_warnings=s.warnings,screen_version=${q(VERSION)},screen_evidence_hash=s.hash,screened_at=now() FROM jsonb_to_recordset(${q(JSON.stringify(results))}::jsonb) AS s(${fields}) WHERE t.code=s.code AND t.country=s.country AND ${h}=s.hash AND coalesce(t.screen_version,'') NOT LIKE 'manual-audit-%' AND t.screen_status IS NOT DISTINCT FROM s.previous_status AND (t.screen_status IS NULL OR ${STALE} OR t.screen_evidence_hash IS DISTINCT FROM s.hash) RETURNING t.screen_status,s.previous_status)
  SELECT json_build_object('saved',count(*),'newly_resolved',count(*) FILTER (WHERE previous_status='Needs Verification' AND screen_status IN ('Vegan','Not Vegan'))) FROM changed; ${sizeGuard} COMMIT;`)[0];
  done+=written.saved;total+=written.saved;resolved+=written.newly_resolved;totalResolved+=written.newly_resolved;
  console.log(table,'reviewed batch',rows.length,'saved',written.saved,'newly resolved',written.newly_resolved,'cumulative resolved',resolved);
 }
 const audit=sql(`SELECT json_build_object('source',${q(table)},'status',coalesce(screen_status,'Unscreened'),'rows',count(*)) FROM public.${table} t WHERE nullif(btrim(ingredients),'') IS NOT NULL GROUP BY screen_status; SELECT json_build_object('source',${q(table)},'remaining',count(*)) FROM public.${table} t WHERE nullif(btrim(ingredients),'') IS NOT NULL AND (screen_status IS NULL OR ${STALE} OR screen_evidence_hash IS DISTINCT FROM ${h});`);
 console.log(JSON.stringify(audit));if(audit.at(-1).remaining!==0)throw Error('Concurrent or stale labels remain; next hourly run must retry');
}
// Pending review records keep their review status; all primary decisions remain authoritative.
// Audit independent ingredient evidence privately, retaining old evidence hashes for traceability.
for(const source of ['products','vv_product_catalog']){
 const isPrimary=source==='products';
 const state=isPrimary?'vegan_status':'review_status';
 const srcExtra=isPrimary?'vegan_reason':'source_url';
 const h=`md5(jsonb_build_array(t.barcode,t.product_name,t.brand,t.ingredients,t.${state},t.${srcExtra})::text)`;
 let cursor=null,done=0;
 while(true){
  const rows=sql(`SELECT row_to_json(s) FROM (SELECT t.barcode,t.product_name AS name,t.ingredients,${h} AS hash FROM public.${source} t WHERE nullif(btrim(t.ingredients),'') IS NOT NULL AND NOT EXISTS(SELECT 1 FROM vv_screen_private.review_results r WHERE r.source=${q(source)} AND r.barcode=t.barcode AND r.evidence_hash=${h} AND r.screen_version=${q(VERSION)}) ${cursor?'AND t.barcode>'+q(cursor):''} ORDER BY t.barcode LIMIT ${limit}) s;`);
  if(!rows.length)break;
  cursor=rows.at(-1).barcode;
  const results=rows.map(r=>({barcode:r.barcode,hash:r.hash,...screen(r)}));
  const saved=sql(`BEGIN; SET LOCAL lock_timeout='15s'; SET LOCAL statement_timeout='3min'; ${sizeGuard}
  WITH added AS (INSERT INTO vv_screen_private.review_results(source,barcode,evidence_hash,screen_version,screen_status,screen_reasons,screen_warnings)
  SELECT DISTINCT ON(s.barcode,s.hash) ${q(source)},s.barcode,s.hash,${q(VERSION)},s.status,s.reasons,s.warnings
  FROM jsonb_to_recordset(${q(JSON.stringify(results))}::jsonb) AS s(barcode text,hash text,status text,reasons jsonb,warnings jsonb)
  WHERE EXISTS(SELECT 1 FROM public.${source} t WHERE t.barcode=s.barcode AND ${h}=s.hash)
  ON CONFLICT(source,barcode,evidence_hash) DO UPDATE SET screen_version=excluded.screen_version,screen_status=excluded.screen_status,screen_reasons=excluded.screen_reasons,screen_warnings=excluded.screen_warnings,screened_at=now() RETURNING 1)
  SELECT json_build_object('saved',count(*)) FROM added; ${sizeGuard} COMMIT;`)[0].saved;
  done+=saved;
 }
 console.log(JSON.stringify({source,reviewed:done,primaryDecisionsUnchanged:true}));
}
// Resolve only generic unresolved primary records with complete screened evidence.
// Materialize the tiny pending subset first; avoid a huge join over the identity-only backlog.
const generic="'ingredients not yet verified','ingredients have not been verified.','no explicitly animal-derived ingredients detected.','complete ingredient list has not been confirmed.'";
const primaryHash="md5(jsonb_build_array(t.barcode,t.product_name,t.brand,t.ingredients,t.vegan_status,t.vegan_reason)::text)";
const eligible=sql(`WITH pending AS MATERIALIZED (SELECT t.id,t.barcode,${primaryHash} AS hash FROM public.products t WHERE t.vegan_status='Needs Verification' AND nullif(btrim(t.ingredients),'') IS NOT NULL AND lower(trim(t.vegan_reason)) IN (${generic}))
SELECT row_to_json(s) FROM (SELECT p.id::text AS id,p.barcode,p.hash,r.screen_status AS status,r.screen_reasons AS reasons,r.screen_warnings AS warnings FROM pending p JOIN vv_screen_private.review_results r ON r.source='products' AND r.barcode=p.barcode AND r.evidence_hash=p.hash WHERE r.screen_status IN ('Vegan','Not Vegan') AND r.screen_version=${q(VERSION)}) s;`);
let promoted=0;
for(let i=0;i<eligible.length;i+=100){
 const batch=eligible.slice(i,i+100).map(s=>({...s,reason:'Ingredient-based screening: '+s.reasons.join('; ')+(s.warnings.length?' Warning: '+s.warnings.join('; '):'')+' Not manufacturer certification.'}));
 const out=sql(`BEGIN; SET LOCAL lock_timeout='15s'; SET LOCAL statement_timeout='90s'; ${sizeGuard}
 WITH changed AS (UPDATE public.products t SET vegan_status=s.status,vegan_reason=s.reason,updated_at=now()
 FROM jsonb_to_recordset(${q(JSON.stringify(batch))}::jsonb) AS s(id bigint,barcode text,hash text,status text,reason text)
 WHERE t.id=s.id AND t.barcode=s.barcode AND ${primaryHash}=s.hash AND t.vegan_status='Needs Verification'
 AND NOT EXISTS(SELECT 1 FROM public.vv_live_open_evidence e WHERE e.code=lpad(s.barcode,14,'0') AND (e.conflict OR e.screen_status IN ('Vegan','Not Vegan') AND e.screen_status<>s.status))
 AND NOT EXISTS(SELECT 1 FROM public.vv_live_usda_evidence e WHERE e.code=lpad(s.barcode,14,'0') AND (e.conflict OR e.screen_status IN ('Vegan','Not Vegan') AND e.screen_status<>s.status))
 AND NOT EXISTS(SELECT 1 FROM public.vv_bulk_off e WHERE e.code=lpad(s.barcode,14,'0') AND e.screen_status IN ('Vegan','Not Vegan') AND e.screen_status<>s.status)
 AND NOT EXISTS(SELECT 1 FROM public.vv_bulk_usda e WHERE e.code=lpad(s.barcode,14,'0') AND e.screen_status IN ('Vegan','Not Vegan') AND e.screen_status<>s.status)
 RETURNING 1) SELECT json_build_object('resolved',count(*)) FROM changed; ${sizeGuard} COMMIT;`)[0].resolved;
 promoted+=out;
}
console.log(JSON.stringify({primary_generic_resolved:promoted,eligible:eligible.length}));
// Verify actual catalog rows can be read by the scanner's anonymous role.
const verified=sql(`BEGIN; SET LOCAL ROLE anon; SELECT json_build_object('source','vv_bulk_off','screen_status',screen_status,'readable',screen_status IS NOT NULL) FROM public.vv_bulk_off WHERE screen_status IN ('Vegan','Not Vegan') LIMIT 1; SELECT json_build_object('source','vv_bulk_usda','screen_status',screen_status,'readable',screen_status IS NOT NULL) FROM public.vv_bulk_usda WHERE screen_status IN ('Vegan','Not Vegan') LIMIT 1; ROLLBACK;`);
assert.equal(verified.length,2);assert.ok(verified.every(r=>r.readable));console.log('Anonymous catalog reads verified',JSON.stringify(verified));
console.log('Total newly saved public source rows:',total,'Previously unresolved now classified:',totalResolved);

