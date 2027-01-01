import {spawnSync} from 'node:child_process';
import {screen,VERSION} from './vv-catalog-screen.mjs';
import assert from 'node:assert/strict';
import {classify,vvNonFoodResult,vvUntrustedFoodIssue,vvLabelScreen} from '../supabase/functions/vv-live-product-lookup-v1/screen-core.mjs';
import {readFileSync} from 'node:fs';

const TESTS=[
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
 const audited=[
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
  ['German snack','Wasser, Salz. Kann Spuren von Milch enthalten.','de','Vegan'],
  ['Lentil snack','Lentilles, eau, sel. Peut contenir du lait.','fr','Vegan'],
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
const STALE=`(coalesce(t.screen_version,'') NOT LIKE 'manual-audit-%' AND t.screen_version IS DISTINCT FROM ${q(VERSION)} AND ((coalesce(t.screen_version,'') NOT IN ('552aa7c22fcccea1-catalog-v21','552aa7c22fcccea1-catalog-v22') AND ${STALE_V22}) OR (t.screen_status='Needs Verification' AND ((length(t.ingredients) < 140 AND t.ingredients ~* ${q(V23_BOTANICAL)}) OR t.ingredients ~* ${q(V23_NORDIC)} OR btrim(t.ingredients) IN (${[...V22_REVIEWED_LABELS,...V23_REVIEWED_LABELS].map(q).join(',')}))) OR (t.screen_status IN ('Vegan','Not Vegan') AND (t.ingredients ~* ${q(V23_NORDIC)} OR (length(t.ingredients) < 100 AND t.ingredients ~* ${q(V23_BOTANICAL)} AND t.ingredients ~* '[0-9][0-9.,]*[[:space:]]*%[[:space:])]*$')))))`;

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
WITH reviewed(code,country,off_name,off_brand,partial_label,usda_name,usda_brand,full_label,evidence_url) AS (VALUES ('00208293912066','en:united-states','Hormel, always tender, extra lean pork center cut loin filet, honey mustard','Hormel','water, corn starch, xanthan gum, gluten free.','HORMEL, ALWAYS TENDER, EXTRA LEAN PORK CENTER CUT LOIN FILET, HONEY MUSTARD','HORMEL','**SOLUTION INGREDIENTS: WATER, HONEY MUSTARD MARINADE (WATER, HONEY, SPICES, BROWN SUGAR, VINEGAR, MUSTARD, HIGH FRUCTOSE CORN SYRUP, SALT, CORN SYRUP VINEGAR, WINE, APPLE CIDER VINEGAR, CONCENTRATED LEMON JUICE, CITRIC ACID), POTASSIUM LACTATE, SUGAR, PARTIALLY HYDROGENATED SOYBEAN OIL, SODIUM PHOSPHATES, SODIUM BICARBONATE, SALT, SODIUM DIACETATE. ***SAUCE INGREDIENTS: WATER, CORN STARCH, XANTHAN GUM, GLUTEN FREE.','https://fdc.nal.usda.gov/food-details/361455/nutrients'),
('00713733496582','en:united-states','Pre-Cut Chicken Breast Chunks With Rib Meat','Meijer','water, salt, sodium phosphates.','PRE-CUT CHICKEN BREAST CHUNKS WITH RIB MEAT','MEIJER','BROTH INGREDIENTS: WATER, DEHYDRATED CHICKEN BROTH. SOLUTION INGREDIENTS: WATER, SALT, SODIUM PHOSPHATES.','https://fdc.nal.usda.gov/food-details/2638546/nutrients'),
('00855432004320','en:united-states','Eat well embrace life, zesty sriracha carrot hummus with crackers','Eat Well Embrace Life','unbleached wheat flour, filtered water, sesame seeds, organic cane juice, sunflower oil, barley flakes, durum semolina, sea salt, poppy seeds.','EAT WELL EMBRACE LIFE, ZESTY SRIRACHA CARROT HUMMUS WITH CRACKERS','EAT WELL EMBRACE LIFE','CARROT HUMMUS INGREDIENTS: NON-GMO WHITE BEANS, CARROTS, FAT FREE PASTEURIZED MILK WITH LIVE & ACTIVE CULTURES, HONEY, SOYBEAN AND/OR CANOLA AND/OR OLIVE OIL, TAHINI(GROUND SESAME), WATER, DIJON MUSTARD (MUSTARD SEEDS, WATER, VINEGAR, SALT, CITRIC ACID, POTASSIUM METABISULFITE), SRIRACHA SAUCE (CHILI, SUGAR, SALT, GARLIC, VINEGAR, POTASSIUM SORBATE, SODIUM BISULPHATE & XANTHAN GUM), SALT, GARLIC, SPICES, CITRIC ACID, XANTHAN GUM, POTASSIUM SORBATE TO MAINTAIN FRESHNESS., CRACKER INGREDIENTS: UNBLEACHED WHEAT FLOUR, FILTERED WATER, SESAME SEEDS, ORGANIC CANE JUICE, SUNFLOWER OIL, BARLEY FLAKES, DURUM SEMOLINA, SEA SALT, POPPY SEEDS.','https://fdc.nal.usda.gov/food-details/2010382/nutrients'),
('00886926468779','en:united-states','Meijer, cashews and chocolate covered cashews','Meijer,  Meijer  Inc.','cashews, vegetable oil (peanut, cottonseed, soybean and/or sunflower seed), sea salt.','ROASTED & SALTED CASHEWS AND CHOCOLATE COVERED CASHEWS, ROASTED & SALTED, CHOCOLATE','MEIJER','CHOCOLATE COVERED CASHEWS INGREDIENTS: CHOCOLATE COVERED CASHEWS (MILK CHOCOLATE [SUGAR, COCOA BUTTER, MILK, CHOCOLATE LIQUOR, SOY LECITHIN (AN EMULSIFIER), VANILLA], CASHEWS, GUM ARABIC, CORN SYRUP, SUGAR, CERTIFIED CONFECTIONER''S GLAZE [FOOD GRADE LAC RESIN])., ROASTED & SALTED CASHEWS INGREDIENTS: CASHEWS, VEGETABLE OIL (PEANUT, COTTONSEED, SOYBEAN AND/OR SUNFLOWER SEED), SEA SALT.','https://fdc.nal.usda.gov/food-details/2628997/nutrients')),
eligible AS (
 SELECT o.code,o.country,r.full_label,r.evidence_url,u.screen_reasons,u.screen_warnings,o.ingredients AS original_label
 FROM reviewed r
 JOIN public.vv_bulk_off o ON o.code=r.code AND o.country=r.country AND o.name=r.off_name AND o.brand=r.off_brand AND o.ingredients=r.partial_label
 JOIN public.vv_bulk_usda u ON u.code=r.code AND u.country=r.country AND u.name=r.usda_name AND u.brand=r.usda_brand AND u.ingredients=r.full_label AND u.url=r.evidence_url
 WHERE o.screen_status IN ('Vegan','Needs Verification') AND u.screen_status='Not Vegan'
 FOR UPDATE OF o SKIP LOCKED
), changed AS (
 UPDATE public.vv_bulk_off o SET ingredients=e.full_label,screen_status='Not Vegan',
 screen_reasons=coalesce(e.screen_reasons,'[]'::jsonb)||jsonb_build_array('Exact UPC and matching product identity; completed partial component label using USDA source: '||e.evidence_url,'Original imported partial component: '||e.original_label),
 screen_warnings=coalesce(e.screen_warnings,'[]'::jsonb),
 screen_version='51629d162e4cdfaf-catalog-v10',screened_at=now(),
 screen_evidence_hash=md5(jsonb_build_array(o.code,o.country,o.name,o.brand,o.category,e.full_label,o.url,o.product_type,o.label_language,o.source_date)::text)
 FROM eligible e WHERE o.code=e.code AND o.country=e.country RETURNING o.code
) SELECT json_build_object('reconciled_components',count(*)) FROM changed;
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

