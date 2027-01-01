# Audit 262 — Continental-language animal ingredient and advisory repair — 2027-01-01

## Verified outcome
- PR #11 integration run 53177572871 passed and merged as 41ed4176307d46903f2440adbdd9dd7b67a568a6.
- Post-merge read-only audit run 53177652603 completed successfully.
- Catalog classifier 552aa7c22fcccea1-catalog-v24; live classifier 5eb2aa8c80c2f853; live edge function vv-live-product-lookup-v1 version 45 ACTIVE, unchanged JWT configuration; deployed files independently matched the merged commit.
- Exact OFF source rows updated: 380; all were read back as Not Vegan with matching evidence hashes and verified identity. 346 prior Needs Verification rows resolved; 34 legacy false Vegan rows corrected. No inserts or deletions.
- Remaining held source records: OFF 27370, USDA 3496, alternatives 0; total 30,866 (down from 31,212). Counts reflect rows, not unique products across sources.
- Existing scanner controls and locked front page unchanged. Physical-device testing has not been performed.

## Systemic scope and safeguards
Translated positive ingredient boundaries expanded for German, French, Spanish, Italian, Polish, Czech, Slovenian, Croatian, Nordic and Dutch labels; Unicode-aware precaution boundaries preserve cross-contact warnings; explicitly plant-origin gelatin and lactic acid protected; later actual ingredient declarations no longer disappear inside precautions; malformed, conflicting panels are held. Shared catalog classifier, live classifier and browser exact-receipt conflict handling updated. Local catalog/customer/generator/mock-live persistence and evidence tests, nested advisories, 96 additional actual/synthetic and browser receipt cases passed. A live PostgreSQL stale-predicate check verified eligibility of affected prior results, exclusion of unaffected current results and preservation of manual audits.

Of 1,997 examined source samples, 385 initially matched; one damaged multilingual dark chocolate label was excluded from Not Vegan because its milk mention was precautionary. Four further rows were withheld from direct updates pending corroborated identity/evidence: Pure Vegan Protein Bar (name/label conflict), Schoko (partial OCR), numeric-only 0062107084901 and generic Lindt (weak identity). Two have previous Vegan status; these have **not** been represented as fixed or held by this batch. All 380 selected barcodes passed exact-source, identity, evidence, and concurrent-writer checks before writes and readback.

## Next priority
Reconcile the four exceptions using independent reliable exact-barcode evidence. Continue the entire held catalog review and legacy false-status audit system-wide, never guessing missing evidence or overriding protected manual records. Preserve protected plant ingredients and distinct cross-contact warnings. Verify actual scheduled import/classification run outcomes; no scheduled-run completion is claimed by this checkpoint. Require the import gate to admit only reliably classified records, and keep unclassifiable records staged with clear reasons. The full repair is not complete.

## Verified write receipts
| Barcode | Country | Product | Previous status | New status |
|---|---|---|---|---|
| 00000020028107 | en:austria | Cabanossi | Needs Verification | Not Vegan |
| 00000020098681 | en:france | Chef Select Curry bratwurst | Needs Verification | Not Vegan |
| 00000020236946 | en:serbia | Tortilla Nacho Cheese | Needs Verification | Not Vegan |
| 00000020291563 | en:germany | Kokos Spritzgebäck | Needs Verification | Not Vegan |
| 00000020351939 | en:france | Tortellini viande | Needs Verification | Not Vegan |
| 00000020405038 | en:germany | Hähnchenbrustsalat, Mit Früchten | Needs Verification | Not Vegan |
| 00000020523107 | en:germany | St. Galler Bärenkäse, Kräftig-aromatisch | Needs Verification | Not Vegan |
| 00000020544249 | en:latvia | Vanilla Ice Cream | Needs Verification | Not Vegan |
| 00000020622817 | en:germany | Formaggio fresco aromatizzati | Needs Verification | Not Vegan |
| 00000020706845 | en:finland | Grated Grana Padano Pdo | Needs Verification | Not Vegan |
| 00000020831851 | en:germany | Borscht | Needs Verification | Not Vegan |
| 00000020941109 | en:italy | Cappuccino | Needs Verification | Not Vegan |
| 00000021021992 | en:germany | Gouda Holland Extra Alt | Needs Verification | Not Vegan |
| 00000021204883 | en:germany | Waffelmischung | Needs Verification | Not Vegan |
| 00000021277788 | en:germany | Duo cookie cream | Needs Verification | Not Vegan |
| 00000021748196 | en:germany | Gouda 48% | Needs Verification | Not Vegan |
| 00000021848186 | en:spain | Karamel crisps | Needs Verification | Not Vegan |
| 00000023281875 | en:germany | Kräuter Aioli Sauce | Needs Verification | Not Vegan |
| 00000023437401 | en:germany | Bio Emmentaler | Needs Verification | Not Vegan |
| 00000025807493 | en:germany | Ziegenfrischkäse mit Schnittlauch | Needs Verification | Not Vegan |
| 00000080969136 | en:germany | Yogurette Blaubeere | Needs Verification | Not Vegan |
| 00555010393937 | en:slovenia | Cream pudding | Needs Verification | Not Vegan |
| 00664343039303 | en:germany | Spaghetti Rahm-Spinat | Needs Verification | Not Vegan |
| 02000199318229 | en:ireland | Pienas 2% | Needs Verification | Not Vegan |
| 02122067002495 | en:ireland | Mini Donuts | Needs Verification | Not Vegan |
| 02970208002947 | en:france | Camembert di Bufala | Needs Verification | Not Vegan |
| 03252950008088 | en:austria | Camembert de Normandie | Needs Verification | Not Vegan |
| 03272770003148 | en:belgium | Frischkäse aus 100% Ziegenmilch | Needs Verification | Not Vegan |
| 03390959010012 | en:germany | Französischer Weichkäse aus Kuhmilch | Needs Verification | Not Vegan |
| 03426327634211 | en:france | Yaourt au lait entier bi-couche fraise | Needs Verification | Not Vegan |
| 03830057263625 | en:italy | Cheesecake Jagoda | Needs Verification | Not Vegan |
| 03850355001026 | en:croatia | president Posni sir | Needs Verification | Not Vegan |
| 04000521224011 | en:germany | Feiner Karamell Pudding | Needs Verification | Not Vegan |
| 04000539153884 | en:germany | Dubai Style chocolade weiss | Needs Verification | Not Vegan |
| 04000539723162 | en:germany | Schokoladenweihnachtsmann - Vollmilch | Needs Verification | Not Vegan |
| 04000540015119 | en:germany | Köln cereals Bits | Needs Verification | Not Vegan |
| 04000607717604 | en:germany | Schogetten Zimt & Creme | Needs Verification | Not Vegan |
| 04000932006145 | en:germany | Trinkschokolade Karamell | Needs Verification | Not Vegan |
| 04000980469916 | en:denmark | High Protein Drink | Needs Verification | Not Vegan |
| 04000980541988 | en:germany | High Protein Kaffee Classic | Needs Verification | Not Vegan |
| 04001163134508 | en:germany | Kartoffelnudeln Schupfnudeln | Needs Verification | Not Vegan |
| 04001956211713 | en:germany | Peperoni Salami | Needs Verification | Not Vegan |
| 04003082008670 | en:united-states | Currywurst-Topf | Needs Verification | Not Vegan |
| 04003084812480 | en:germany | Bonbon action | Needs Verification | Not Vegan |
| 04003586107954 | en:united-states | Linsen Chips Sour Cream Style | Needs Verification | Not Vegan |
| 04005009101785 | en:germany | Reiswaffeln Vollmilch Schokolade, Schokolade | Needs Verification | Not Vegan |
| 04005500306504 | en:germany | Brühwürfel Fette Brühe | Needs Verification | Not Vegan |
| 04005967004654 | en:germany | Dinkel Kokos Waffeln | Needs Verification | Not Vegan |
| 04008391039629 | en:germany | Feigen Riegel | Needs Verification | Not Vegan |
| 04008728032286 | en:austria | Milch Röllchen | Needs Verification | Not Vegan |
| 04008728035881 | en:germany | Schoko-Biskuitzungen Vollmilch | Needs Verification | Not Vegan |
| 04009062452006 | en:france | Gulaschsuppe | Needs Verification | Not Vegan |
| 04009062801224 | en:germany | Geflügel Fond | Needs Verification | Not Vegan |
| 04018077760938 | en:germany | Nic Nac's - The Double Crunch Peanuts | Needs Verification | Not Vegan |
| 04023600017144 | en:germany | Milchreis Natur | Needs Verification | Not Vegan |
| 04044146006317 | en:germany | Chocolate Covered Space Bar | Needs Verification | Not Vegan |
| 04047247102339 | en:germany | Bohnen im Speckmantel | Needs Verification | Not Vegan |
| 04047247223911 | en:germany | Möhreneintopf | Needs Verification | Not Vegan |
| 04047247679473 | en:germany | Koch-Hinterschinken | Needs Verification | Not Vegan |
| 04047905039229 | en:poland | Jogurt naturalny | Needs Verification | Not Vegan |
| 04049768002068 | en:germany | Spritzgebäck | Needs Verification | Not Vegan |
| 04056489037316 | en:germany | Frikadellen Gemüse-Geflügel | Needs Verification | Not Vegan |
| 04056489124481 | en:poland | Mozzarella light | Needs Verification | Not Vegan |
| 04056489286653 | en:germany | Nuss-Nougat Creme | Needs Verification | Not Vegan |
| 04056489470922 | en:germany | Lentil Chips - Sour Cream & Onion Flavour | Needs Verification | Not Vegan |
| 04056489763512 | en:bulgaria | Hamburger Sauce | Needs Verification | Not Vegan |
| 04056489889908 | en:romania | Hand Cooked Chips - Parmesan Flavour | Needs Verification | Not Vegan |
| 04058172485312 | en:germany | Joghurt Reiswaffeln | Needs Verification | Not Vegan |
| 04061458010016 | en:germany | Fleisch-Bällchen Topf mit grünen Bohnen | Needs Verification | Not Vegan |
| 04061458026611 | en:germany | Brioche chocolat | Needs Verification | Not Vegan |
| 04061459803105 | en:hungary | Sandwich Waffeln | Needs Verification | Not Vegan |
| 04061463109538 | en:germany | Oaties haferkekse mit Milchschokolade | Needs Verification | Not Vegan |
| 04063367227615 | en:germany | Debreziner | Needs Verification | Not Vegan |
| 04066447369557 | en:germany | Schoko Reiswaffel | Needs Verification | Not Vegan |
| 04066447830217 | en:france | Zimt Mandeln | Needs Verification | Not Vegan |
| 00000090333613 | en:austria | Knabbernossi Wrap | Vegan | Not Vegan |
| 00020735160015 | en:united-states | Premium Ice Cream | Vegan | Not Vegan |
| 00041497010516 | en:united-states | Ice Cream Sandwiches | Vegan | Not Vegan |
| 00041497010523 | en:united-states | Ice Cream Sandwiches | Vegan | Not Vegan |
| 04061459762815 | en:germany | 3 Riesen Germknödel | Vegan | Not Vegan |
| 04260639290067 | en:germany | Pork Sausage | Vegan | Not Vegan |
| 08594044245975 | en:czech-republic | Rainbow Pencils | Vegan | Not Vegan |
| 05600744051013 | en:france | BELGAS | Vegan | Not Vegan |
| 04006643132678 | en:germany | Protein layer white chocolate salty almond Flavour | Vegan | Not Vegan |
| 04011800003418 | en:germany | Corny Protein Banane Vanille ohne Zuckerzusatz | Vegan | Not Vegan |
| 04029679996984 | en:germany | PROTEIN BAR DELUXE chocolate peanut butter | Vegan | Not Vegan |
| 04056489884934 | en:germany | Creamy proteinbar | Vegan | Not Vegan |
| 04066447600988 | en:france | Protein Riegel mit Crunchy-Brownie- & Cream-Geschmack | Vegan | Not Vegan |
| 04066447992151 | en:united-states | Protein Riegel Lemon-Cheesecake | Vegan | Not Vegan |
| 04068134024367 | en:germany | well Mix peanut Caramel flavour | Vegan | Not Vegan |
| 04069365776841 | en:germany | Premium High Protein Riegel | Vegan | Not Vegan |
| 04260044265018 | en:germany | BIG BLOCK Vanille | Vegan | Not Vegan |
| 04260644585189 | en:austria | Crispy proteinbar cookie dough | Vegan | Not Vegan |
| 04335619295667 | en:slovenia | CRUNCHY PROTEIN BAR | Vegan | Not Vegan |
| 07340001807158 | en:france | CARAMEL CRUNCH PROTEIN BAR | Vegan | Not Vegan |
| 08720938614583 | en:lithuania | Zachte Bun Gezond Ham | Vegan | Not Vegan |
| 00000013669560 | en:poland | Gnocchi with Chicken | Needs Verification | Not Vegan |
| 00000020139780 | en:france | Rührkuchen - Stracciatella | Needs Verification | Not Vegan |
| 00000020334734 | en:france | Rillettes de Poulet Rôti en cocotte | Needs Verification | Not Vegan |
| 00000020591458 | en:czech-republic | instantní nudlová polévka (brokolicová) | Needs Verification | Not Vegan |
| 00000023366558 | en:germany | Thin Cookies - Erdnuss-Meersalz | Needs Verification | Not Vegan |
| 00000026015774 | en:france | Porc au caramel et riz | Needs Verification | Not Vegan |
| 00000040084954 | en:france | Yogurette | Needs Verification | Not Vegan |
| 00000085955820 | en:czech-republic | Řecký jogurt FU | Needs Verification | Not Vegan |
| 00000085978201 | en:czech-republic | Super Jogurt Cokolada | Needs Verification | Not Vegan |
| 00000090116292 | en:germany | Tramezzini Schinken Ei | Needs Verification | Not Vegan |
| 02098766111663 | en:lithuania | Yogurt Blueberry | Needs Verification | Not Vegan |
| 02145202011893 | en:croatia | Džiugas | Needs Verification | Not Vegan |
| 02463927020731 | en:france | Le jambon supérieur 2 tranches | Needs Verification | Not Vegan |
| 02806321003779 | en:poland | Ciasto Miodownik | Needs Verification | Not Vegan |
| 03023290030813 | en:france | Yaos nature | Needs Verification | Not Vegan |
| 03023290043059 | en:germany | Smarties & Joghurt mit Vanillegeschmack XXL-Pack | Needs Verification | Not Vegan |
| 03270160860739 | en:france | Poulet a la basquaise et riz | Needs Verification | Not Vegan |
| 03270160865352 | en:france | Handroll Katsu | Needs Verification | Not Vegan |
| 03291980366539 | en:france | Paupiettes de dinde | Needs Verification | Not Vegan |
| 03366760050394 | en:france | Galette de riz garnies d’une farce au poulet avec sauce nuoc mam | Needs Verification | Not Vegan |
| 03496100002421 | en:france | Poulet halal americain | Needs Verification | Not Vegan |
| 03505625001878 | en:france | Chair à saucisse | Needs Verification | Not Vegan |
| 03609200011686 | en:united-states | Peanut Milk Chocolate Salted Caramel Flavour | Vegan | Not Vegan |
| 03661112907297 | en:france | Émincés porc caramel | Needs Verification | Not Vegan |
| 03683080568980 | en:france | Crème crunchy pistache | Needs Verification | Not Vegan |
| 03700009274958 | en:france | Pizza Coppa Gorgonzola Noix | Needs Verification | Not Vegan |
| 03850108037371 | en:croatia | vindija tekuci jogurt 500g boca | Needs Verification | Not Vegan |
| 03850354018612 | en:croatia | Stay Strong Pro Pudding, Hazelnut flavor | Needs Verification | Not Vegan |
| 03850355008148 | en:croatia | Protein Cheese | Needs Verification | Not Vegan |
| 03877000214884 | en:bosnia-and-herzegovina | GRČKI JOGURT | Needs Verification | Not Vegan |
| 04000512017080 | en:germany | Fruchtgummi-Mix, Sondersortierung, II. Wahl [Gummispinnen] | Needs Verification | Not Vegan |
| 04000521013608 | en:germany | 4 kleine Schoko-kuchen | Needs Verification | Not Vegan |
| 04000607476501 | en:germany | Edle Tropfen in Nuss - Winterzauber | Needs Verification | Not Vegan |
| 04001686017951 | en:poland | Złote Misie | Needs Verification | Not Vegan |
| 04003160390802 | en:bulgaria | Contrella Classic | Needs Verification | Not Vegan |
| 04008400270326 | en:france | Kinder mix peluche 133g | Needs Verification | Not Vegan |
| 04008400290829 | en:france | Kinder Pingui | Needs Verification | Not Vegan |
| 04009233004218 | en:germany | Big City Pizza Kansas City Chiefs Edition | Needs Verification | Not Vegan |
| 04014400904246 | en:poland | Żelki owocowe wzbogacone witaminami | Needs Verification | Not Vegan |
| 04021851146910 | en:germany | Geflügel Fleischwurst | Needs Verification | Not Vegan |
| 04036117010119 | en:germany | Pelmeni sibirskiye | Needs Verification | Not Vegan |
| 04056489363163 | en:germany | Lolos de porc saveur tex mex | Needs Verification | Not Vegan |
| 04056489855484 | en:germany | Protein dezert with hazelnuts | Needs Verification | Not Vegan |
| 04056489904779 | en:croatia | Pulled Chicken in Thai-Curry-Marinate | Needs Verification | Not Vegan |
| 04061459566543 | en:germany | Premium High Protein Riegel | Needs Verification | Not Vegan |
| 04061462144073 | en:germany | Erfrischungsstäbchen | Needs Verification | Not Vegan |
| 04066447257601 | en:germany | Sportness Riegel mit Crispy-Brown & White Chocolate-Geschmack | Needs Verification | Not Vegan |
| 04066447879902 | en:germany | Protein Peanuts Peanut-Caramel | Vegan | Not Vegan |
| 04067517000578 | en:germany | Vollmilchpudding - Schoko | Needs Verification | Not Vegan |
| 04068134024374 | en:germany | PROTEIN 33% SALTED CARAMEL | Vegan | Not Vegan |
| 04068134162687 | en:germany | Soft Cookie | Vegan | Not Vegan |
| 04068262042714 | en:france | Sacchettini | Needs Verification | Not Vegan |
| 04068262056513 | en:france | Knaks 100 % poulet | Needs Verification | Not Vegan |
| 04068263052224 | en:germany | Mints | Needs Verification | Not Vegan |
| 04068706026720 | en:germany | Belgian chocolate SEASHELLS | Needs Verification | Not Vegan |
| 04068706274824 | en:belgium | Choco Duo | Needs Verification | Not Vegan |
| 04070765055436 | en:united-states | Protein Riegel mit Himbeere-Crisp-Geschmack | Needs Verification | Not Vegan |
| 04099200014418 | en:austria | Österreichischer Bio-Emmentaler gerieben Hartkäse mit Rundlochung 45 % E.i.T., aus pasteurisierter Heumilch | Needs Verification | Not Vegan |
| 04099200018874 | en:austria | Mascarpone Light New Lifestyle | Needs Verification | Not Vegan |
| 04099200043951 | en:austria | Gurkerl-Extrawurst | Needs Verification | Not Vegan |
| 04101540727221 | en:poland | Bułeczki śniadaniowe | Needs Verification | Not Vegan |
| 04104420223462 | en:germany | Espresso Schokolade | Needs Verification | Not Vegan |
| 04250031355037 | en:germany | Protein Bar Dark Cookie | Vegan | Not Vegan |
| 04250241210188 | en:germany | Pasta Bolognese | Needs Verification | Not Vegan |
| 04250367550502 | en:germany | Spaghetti Eis | Needs Verification | Not Vegan |
| 04250519646558 | en:germany | Designer Bar Crunchy Salted Caramel | Needs Verification | Not Vegan |
| 04251099603900 | en:germany | Alete Bewusst Kinder Keks | Needs Verification | Not Vegan |
| 04251680814531 | en:germany | bio christmas choco crunch apricot | Needs Verification | Not Vegan |
| 04260133232259 | en:germany | Bio Knusper Stabchen | Needs Verification | Not Vegan |
| 04260372060392 | en:germany | California teriyaki crunch | Needs Verification | Not Vegan |
| 04260372065984 | en:germany | Mie-Nudeln mit Weißkohlzubereitung, Karotten, grünen Sojabohnen, Yakitori-Hähnchenfleisch | Needs Verification | Not Vegan |
| 04260562942774 | en:germany | ahead low sugar soft cookie double chocolate | Vegan | Not Vegan |
| 04260644043795 | en:germany | Total Protein Pizza | Needs Verification | Not Vegan |
| 04260644584199 | en:germany | CRISPY Protein Bar Crunchy Brownie flavor | Needs Verification | Not Vegan |
| 04260654788204 | en:france | Hafer-Doppelkeks | Needs Verification | Not Vegan |
| 04306188401230 | en:germany | Jeden Tag Gouda jung | Needs Verification | Not Vegan |
| 04311501045053 | en:germany | 44. BEUTEL MIT WIEDERVERSCHLUSS SALAMI STICKS EDEL | Needs Verification | Not Vegan |
| 04311501048450 | en:germany | Delikatess Hähnchenbrust - Classic | Needs Verification | Not Vegan |
| 04311501067741 | en:germany | Schoko Porridge | Needs Verification | Not Vegan |
| 04311501125151 | en:germany | Ziegen Käse Bockshornklee | Needs Verification | Not Vegan |
| 04311501169490 | en:germany | Vollmilchschokolade | Needs Verification | Not Vegan |
| 04311501443439 | en:united-states | Gut &günstig Mini Muffins | Needs Verification | Not Vegan |
| 04311501487051 | en:germany | Baguette Salami | Needs Verification | Not Vegan |
| 04311501646601 | en:germany | 4 cupcakes mit bunten Dragees | Needs Verification | Not Vegan |
| 04311501658628 | en:germany | Shrimps in Knoblauchsauce | Needs Verification | Not Vegan |
| 04311501667828 | en:germany | Bolognese | Needs Verification | Not Vegan |
| 04311501742648 | en:germany | Pulled Pork Nuggets | Needs Verification | Not Vegan |
| 04311596031528 | en:united-states | Proteinriegel mit Milchschokoladen Keks Geschmack | Vegan | Not Vegan |
| 04316268540704 | en:germany | Steinofen Pizza Diavolo | Needs Verification | Not Vegan |
| 04316268593878 | en:germany | Waffel Double | Needs Verification | Not Vegan |
| 04316268685016 | en:france | Kaffee Kränze | Needs Verification | Not Vegan |
| 04316268693547 | en:germany | Lasagne Bolognese | Needs Verification | Not Vegan |
| 04316268693776 | en:germany | Brioche Bread | Needs Verification | Not Vegan |
| 04316268732567 | en:germany | Geflügel-Mortadella Spitzenqualität | Needs Verification | Not Vegan |
| 04335619041707 | en:netherlands | Mix Nuts Protein Mix Nacho Cheese | Needs Verification | Not Vegan |
| 04335619063426 | en:germany | Geschnetzeltes Gyros Art | Needs Verification | Not Vegan |
| 04335619091788 | en:bulgaria | Tortilla Chips Cheese Flavor | Needs Verification | Not Vegan |
| 04335619092037 | en:bulgaria | Mozzarella geraspelt - râpée | Needs Verification | Not Vegan |
| 04335619161993 | en:germany | Gelbwurst | Needs Verification | Not Vegan |
| 04335619201965 | en:france | Jambon superieur | Needs Verification | Not Vegan |
| 04335619257542 | en:germany | Knusper Schoko Hafer-Müsli | Needs Verification | Not Vegan |
| 04335619258556 | en:germany | Joghurt Drink | Needs Verification | Not Vegan |
| 04335619281912 | en:france | Chipolatas | Needs Verification | Not Vegan |
| 04335619343801 | en:italy | White Chocolate Ice Cream | Needs Verification | Not Vegan |
| 04335619439979 | en:france | Choco Nussa | Needs Verification | Not Vegan |
| 04337185380624 | en:germany | Tortelloni | Needs Verification | Not Vegan |
| 04337185380709 | en:germany | Tortelloni Pomodore e Mozzarella | Needs Verification | Not Vegan |
| 04337185541179 | en:germany | Süß-saure Suppe chinesischer Art | Needs Verification | Not Vegan |
| 04337185541216 | en:germany | Zwiebelsuppe nach französischer Art | Needs Verification | Not Vegan |
| 04337185552236 | en:germany | Bienenstich | Needs Verification | Not Vegan |
| 04337185634871 | en:germany | Bohnentopf Mexikanischer Art | Needs Verification | Not Vegan |
| 04337185657221 | en:germany | Hähnchen Minutenschnitzel | Needs Verification | Not Vegan |
| 04337185660863 | en:germany | Chili von Carne | Needs Verification | Not Vegan |
| 04337185890048 | en:germany | Hähnchen Brust in Puszta-Marinade | Needs Verification | Not Vegan |
| 04337256143646 | en:germany | Gouda Holland jung | Needs Verification | Not Vegan |
| 04337256246736 | en:germany | Appenzeller | Needs Verification | Not Vegan |
| 04337256321068 | en:germany | Frühligs-Baumstamm | Needs Verification | Not Vegan |
| 04337256454629 | en:germany | Mozzarella | Needs Verification | Not Vegan |
| 04337256543675 | en:germany | Kartoffel Chips mit Trüffel Geschmack | Needs Verification | Not Vegan |
| 04337256630337 | en:germany | GOUDA jung | Needs Verification | Not Vegan |
| 04337256635547 | en:germany | Milch-Schoko-Creme | Needs Verification | Not Vegan |
| 04337256747790 | en:germany | Knusper Müsli Himbeer White Choc | Needs Verification | Not Vegan |
| 04337256895729 | en:germany | Bio Gouda | Needs Verification | Not Vegan |
| 04337256966641 | en:germany | Bio Sennerei Bergkäse | Needs Verification | Not Vegan |
| 04337256971829 | en:germany | Zaziki Nach Griechischer Art | Needs Verification | Not Vegan |
| 04337256974301 | en:germany | Chili Con Carne | Needs Verification | Not Vegan |
| 04388840101313 | en:germany | Gouds in Scheiben | Needs Verification | Not Vegan |
| 04388844117754 | en:germany | Emmentaler | Needs Verification | Not Vegan |
| 04388844252479 | en:germany | Le Gruyère | Needs Verification | Not Vegan |
| 04388860053302 | en:czech-republic | tortelli ricotta, funghi & tartufo | Needs Verification | Not Vegan |
| 04770207048681 | en:japan | Jogurtas mėlynių skonio | Needs Verification | Not Vegan |
| 04770265212086 | en:lithuania | Pasaka curd cheesacake | Needs Verification | Not Vegan |
| 05000159560979 | en:belgium | Mars Minimix repen uitdeelzak | Vegan | Not Vegan |
| 05000168199221 | en:belgium | Milk Chocolate | Needs Verification | Not Vegan |
| 05010029224795 | en:united-kingdom | Alpen Protein Bars in Chocolate | Needs Verification | Not Vegan |
| 05053827157247 | en:france | Star Wars Müsli | Needs Verification | Not Vegan |
| 05053827202848 | en:germany | Trésor goût chocolat noisettes | Needs Verification | Not Vegan |
| 05053990177806 | en:united-kingdom | Snap’d Cheese & Chilli | Needs Verification | Not Vegan |
| 05060346412269 | en:belgium | Salted Caramel Balls | Needs Verification | Not Vegan |
| 05060346412931 | en:netherlands | Strawberry Cheesecake | Needs Verification | Not Vegan |
| 05070003862306 | en:belgium | Good guys bakehouse Original salted crispy crackers | Needs Verification | Not Vegan |
| 05400119580823 | en:belgium | Pizza quattro fromaggi | Needs Verification | Not Vegan |
| 05400141384314 | en:belgium | Jambon Serrano | Needs Verification | Not Vegan |
| 05400141878356 | en:belgium | boni praline puur | Needs Verification | Not Vegan |
| 05410041014600 | en:belgium | LU Cent wafels bel | Needs Verification | Not Vegan |
| 05410041485202 | en:belgium | LU Scholiertje melk | Needs Verification | Not Vegan |
| 05410059757223 | en:belgium | Callets chocolat blanc | Needs Verification | Not Vegan |
| 05410126010565 | en:belgium | Lotus Mini frangipane bel | Vegan | Not Vegan |
| 05410471915706 | en:belgium | Les Schtroumpfs biscuit | Needs Verification | Not Vegan |
| 05410488921271 | en:belgium | DEBIC Margarine Bakken Vloeibaar | Needs Verification | Not Vegan |
| 05900020036728 | en:france | LION BREAKFAST CEREAL | Needs Verification | Not Vegan |
| 05900020044129 | en:germany | Fitness Fiber | Needs Verification | Not Vegan |
| 05900020045560 | en:germany | NESTLE FITNESS Riegel Cookies & Cream (4x23,5g) 94g | Needs Verification | Not Vegan |
| 05900020045621 | en:germany | NESTLE FITNESS Riegel Schokolade & Mandel (4x23,5g) 94g | Needs Verification | Not Vegan |
| 05900125009047 | en:poland | Corn Cakes Sour Cream And Onion | Needs Verification | Not Vegan |
| 05900259128409 | en:croatia | Lay's Fromage flavoured | Needs Verification | Not Vegan |
| 05900353644478 | en:poland | Trufle Francuskie | Needs Verification | Not Vegan |
| 05900531004025 | en:poland | Twaróg wiejski tłusty | Needs Verification | Not Vegan |
| 05900531004735 | en:poland | Icelandic type yoghurt natural | Needs Verification | Not Vegan |
| 05900617042774 | en:georgia | FIT cereal cookies without added sugar, with blueberry | Needs Verification | Not Vegan |
| 05900643047088 | en:poland | Jogurt z | Needs Verification | Not Vegan |
| 05900643051061 | en:poland | YoPRO SNAK BANAN-KREM Z ORZESZKÓW ZIEMNYCH | Needs Verification | Not Vegan |
| 05900643051108 | en:poland | jogurt | Needs Verification | Not Vegan |
| 05900741601113 | en:poland | Lasagne ricotta spinaci | Needs Verification | Not Vegan |
| 05900749610988 | en:poland | Ba! żurawina | Needs Verification | Not Vegan |
| 05901414200039 | en:poland | Herbatniki | Needs Verification | Not Vegan |
| 05901669444028 | en:poland | Galaretka z kurczaka | Needs Verification | Not Vegan |
| 05902150595489 | en:poland | Skyr | Needs Verification | Not Vegan |
| 05902150595496 | en:poland | Skyr w tubce | Needs Verification | Not Vegan |
| 05902150595823 | en:poland | Skyr pistacja | Needs Verification | Not Vegan |
| 05902808181750 | en:poland | Indyk w sosie maślano-koperkowym | Needs Verification | Not Vegan |
| 05902899141688 | en:poland | Ser żółty w plastrach Gouda | Needs Verification | Not Vegan |
| 05903021301314 | en:poland | Sunny orange | Needs Verification | Not Vegan |
| 05903312002418 | en:ukraine | Ser Gouda | Needs Verification | Not Vegan |
| 05904215176961 | en:poland | Kefir Naturalny Bez Laktozy | Needs Verification | Not Vegan |
| 05904353193165 | en:poland | Matcha Sakura | Needs Verification | Not Vegan |
| 05905454140065 | en:poland | Mozzarella | Needs Verification | Not Vegan |
| 05905784316437 | en:poland | Kefir Bez Laktozy | Needs Verification | Not Vegan |
| 05905784329062 | en:poland | Ser Salami z pomidorami s bazylia | Needs Verification | Not Vegan |
| 05905868421927 | en:united-kingdom | VITAMIN MUSLI BAR | Needs Verification | Not Vegan |
| 05906207478251 | en:poland | Camembert naturalny / Prírodný | Needs Verification | Not Vegan |
| 05907437368770 | en:poland | Choco Granola | Needs Verification | Not Vegan |
| 05907471407503 | en:poland | Krakersy solone | Needs Verification | Not Vegan |
| 05907591000554 | en:poland | Jogurt naturalny 2% | Needs Verification | Not Vegan |
| 05908312380184 | en:poland | Kefir | Needs Verification | Not Vegan |
| 05908312380603 | en:poland | Kefir | Needs Verification | Not Vegan |
| 05941021010324 | en:germany | Dark and Hazelnuts | Needs Verification | Not Vegan |
| 05941384006811 | en:poland | Croissant with vanilla-flavored and cherry filling | Needs Verification | Not Vegan |
| 06133113001016 | en:algeria | Gauffrettes Pilot | Needs Verification | Not Vegan |
| 07610095234001 | en:france | Appenzeller Bireweggli | Needs Verification | Not Vegan |
| 07610400095075 | en:germany | Carrés Au Caramel | Needs Verification | Not Vegan |
| 07610818966875 | en:liechtenstein | Tranches aux fraises | Needs Verification | Not Vegan |
| 07610848043980 | en:france | Yogurt with vanilla from French-speaking Switzerland | Needs Verification | Not Vegan |
| 07611100053860 | en:germany | Stocki Pack | Vegan | Not Vegan |
| 07611654452126 | en:germany | Crème fraîche | Needs Verification | Not Vegan |
| 07613031570126 | en:germany | Nesquik Duo | Needs Verification | Not Vegan |
| 07613037984798 | en:bulgaria | NESTLE L'ATELIER Tablette Chocolat lait raisins - 170g | Needs Verification | Not Vegan |
| 07613287479075 | en:germany | NESTLE NESQUIK DUO Cerealien 585g | Needs Verification | Not Vegan |
| 07613287910561 | en:cyprus | Lion Chocolate | Needs Verification | Not Vegan |
| 07613312021194 | en:switzerland | Chicken / Truten Chinese Fondue | Needs Verification | Not Vegan |
| 07613312278307 | en:switzerland | Maxi Vanilla | Needs Verification | Not Vegan |
| 07613312308585 | en:switzerland | kefir nature | Needs Verification | Not Vegan |
| 07613312488331 | en:switzerland | Funky Monkey Triple Chocolate Cookies | Needs Verification | Not Vegan |
| 07613404570579 | en:germany | Pouletbrust Curry | Needs Verification | Not Vegan |
| 07613404588239 | en:switzerland | Jambon paysan | Needs Verification | Not Vegan |
| 07613404845806 | en:switzerland | Mokka Joghurt / Yogourt / Yogurt | Needs Verification | Not Vegan |
| 07622201127220 | en:belgium | Hazelnut paste with chocolate | Needs Verification | Not Vegan |
| 07622201755218 | en:germany | Milka Favourites | Needs Verification | Not Vegan |
| 07622201822736 | en:switzerland | Cookie Loop Keks | Needs Verification | Not Vegan |
| 07622202283994 | en:belgium | Liga Cracotte vezelrijk | Needs Verification | Not Vegan |
| 07622202305733 | en:bulgaria | Extra Chunky Noisette Chocolate | Needs Verification | Not Vegan |
| 07623186370236 | en:switzerland | Sandwich Chicken Curry | Needs Verification | Not Vegan |
| 07627538488266 | en:switzerland | High Protein Chili con Carne | Needs Verification | Not Vegan |
| 07640151716691 | en:switzerland | Protein Dessert Panna Cotta | Needs Verification | Not Vegan |
| 08000500351710 | en:germany | Rocher Ei 100 gr | Needs Verification | Not Vegan |
| 08000500391945 | en:france | Calendrier de l’avent train | Needs Verification | Not Vegan |
| 08000500445648 | en:germany | Kugeln Milk & Hazelnut | Needs Verification | Not Vegan |
| 08001120669971 | en:italy | Bresaola | Needs Verification | Not Vegan |
| 08001120928092 | en:italy | Prosciutto cotto aq | Needs Verification | Not Vegan |
| 08003170021570 | en:italy | Würstel puro suino | Needs Verification | Not Vegan |
| 08003340806464 | en:poland | Lindor Assorted | Needs Verification | Not Vegan |
| 08007660189306 | en:italy | PROSCIUTTO COTTO di ALTA QUALITÀ | Needs Verification | Not Vegan |
| 08007660482100 | en:germany | pancetta affumicata | Needs Verification | Not Vegan |
| 08008698004548 | en:belgium | Sable choc | Needs Verification | Not Vegan |
| 08012666505104 | en:italy | Salame Felino I.G.P. | Needs Verification | Not Vegan |
| 08017139113862 | en:united-states | Namaz Pistacija | Needs Verification | Not Vegan |
| 08019315087400 | en:germany | Südtiroler Speck | Needs Verification | Not Vegan |
| 08025916206737 | en:malta | Sollici felle di Mortadella | Needs Verification | Not Vegan |
| 08029251015504 | en:italy | Hamburger di scottona | Needs Verification | Not Vegan |
| 08033267550027 | en:italy | Lucanica trentina | Needs Verification | Not Vegan |
| 08410387021086 | en:spain | nranchoc | Needs Verification | Not Vegan |
| 08410416006855 | en:france | Albóndigas con salsa de tomate | Needs Verification | Not Vegan |
| 08411859562717 | en:spain | Palomitas | Needs Verification | Not Vegan |
| 08412877009840 | en:spain | Cecina | Needs Verification | Not Vegan |
| 08413585100003 | en:france | Magdalenas de huevo | Needs Verification | Not Vegan |
| 08414807502933 | en:spain | Ganchitos de maíz sabor queso | Needs Verification | Not Vegan |
| 08445290416285 | en:germany | NESTLE FITNESS DARKCHOC & BANANA Cerealien 330g | Needs Verification | Not Vegan |
| 08445290466402 | en:germany | Yes Cacao Einzelpack | Needs Verification | Not Vegan |
| 08445291157019 | en:germany | 3 in 1 Caramel | Needs Verification | Not Vegan |
| 08445291179301 | en:netherlands | Kit kat chocolat chaud | Needs Verification | Not Vegan |
| 08445291583788 | en:germany | Choclait Chips Summer Dream | Needs Verification | Not Vegan |
| 08588006618150 | en:austria | crèmede cassis protein bar | Needs Verification | Not Vegan |
| 08593893750890 | en:czech-republic | kyselé žížalky | Needs Verification | Not Vegan |
| 08594008278001 | en:czech-republic | Lučina & skyr | Needs Verification | Not Vegan |
| 08594011470713 | en:czech-republic | Horalské trubičky kakaové | Needs Verification | Not Vegan |
| 08595566421397 | en:slovakia | peanuts with milk proteins in cocoa coating | Needs Verification | Not Vegan |
| 08595643812131 | en:austria | Milch | Needs Verification | Not Vegan |
| 08606033741334 | en:serbia | Doritos Nacho | Needs Verification | Not Vegan |
| 08683417001543 | en:turkey | tadelle | Needs Verification | Not Vegan |
| 08690906006033 | en:france | Ezogelin Lentil Soup | Needs Verification | Not Vegan |
| 08710412035874 | en:netherlands | Gluten vrije oaties | Needs Verification | Not Vegan |
| 08710466304728 | en:netherlands | Dr. Oetker Mix voor muffins naturel | Needs Verification | Not Vegan |
| 08710624280499 | en:netherlands | Gwoon wiener melange | Needs Verification | Not Vegan |
| 08710861999345 | en:belgium | Kipfingers | Needs Verification | Not Vegan |
| 08710871377355 | en:netherlands | Dragee Praliné Vulling | Needs Verification | Not Vegan |
| 08711327324664 | en:germany | Cornetto | Needs Verification | Not Vegan |
| 08712423024571 | en:united-kingdom | Danie puree boczek z cebulką | Needs Verification | Not Vegan |
| 08713500013105 | en:netherlands | B’tween gezouten karamel | Vegan | Not Vegan |
| 08713500013426 | en:netherlands | Btween | Vegan | Not Vegan |
| 08713788124364 | en:belgium | HiPRO | Vegan | Not Vegan |
| 08714100823651 | en:france | Salatkrönung Feldsalat | Needs Verification | Not Vegan |
| 08716584602098 | en:germany | Chinesische Nudeln | Needs Verification | Not Vegan |
| 08717677336036 | en:france | Tony's choco lonely mini | Needs Verification | Not Vegan |
| 08718452388387 | en:netherlands | chocoladeletter melk | Needs Verification | Not Vegan |
| 08718774055028 | en:france | Clean protein reep | Needs Verification | Not Vegan |
| 08719587254462 | en:belgium | Hazelnootpasta bio ah | Needs Verification | Not Vegan |
| 08720182426826 | en:germany | Putengeschnetzeltes | Needs Verification | Not Vegan |
| 08720354768600 | en:netherlands | Melkchocolade | Needs Verification | Not Vegan |
| 08720701149021 | en:france | Milk Chocolate Chip | Needs Verification | Not Vegan |
| 08721245105689 | en:netherlands | Melk Chocoladeletter | Needs Verification | Not Vegan |
| 08888296051119 | en:netherlands | Matcha latte | Needs Verification | Not Vegan |
| 09001426004659 | en:austria | Scharfe Käsekrainer | Needs Verification | Not Vegan |
| 09010158015321 | en:austria | Gouda Holland 48% F.I.Tr. | Needs Verification | Not Vegan |
| 09010437028264 | en:austria | Clever frischei waffeln | Needs Verification | Not Vegan |
| 09010437046909 | en:austria | Schoko Knuspermüsli | Needs Verification | Not Vegan |
| 09017100004778 | en:united-states | Kartoffelgulasch | Needs Verification | Not Vegan |
| 09078734349406 | en:austria | Protein Layer Cookies and Cream | Needs Verification | Not Vegan |
| 09100000903019 | en:austria | Choco Nuts | Needs Verification | Not Vegan |
| 09100200099192 | en:austria | Tiroler Kaminwurzerl Scharf | Needs Verification | Not Vegan |
| 09100200099918 | en:austria | Mini Berner | Needs Verification | Not Vegan |
| 09100200101246 | en:austria | Käsekrainer | Needs Verification | Not Vegan |
| 09100200102403 | en:germany | Tiroler Kaiser Wurzen | Needs Verification | Not Vegan |
| 09120016580745 | en:austria | Edelwinzer Streichwurst grob | Needs Verification | Not Vegan |
| 09120051675246 | en:germany | Penne Salat mit Curry und Huhn | Needs Verification | Not Vegan |
