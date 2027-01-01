import {classify,vvNonFoodResult,vvUntrustedFoodIssue,vvLabelScreen,RULE_VERSION} from './screen-core.mjs';
export const VERSION=RULE_VERSION+'-catalog-v29';
export function category(name=''){
 const q=String(name).toLowerCase().normalize('NFKC');
 if(/\b(?:dog|cat|pet)\s+(?:food|treats?|kibble)\b/.test(q))return 'petfood';
 if(/\b(?:shampoo|conditioner|lipstick|lip balm|body lotion|body wash|body butter|face cream|mascara|makeup|cosmetics?|sunscreen|deodorant|toothpaste|moisturizer|moisturiser|face wash)\b/.test(q))return 'beauty';
 if(/\b(?:detergent|dish soap|laundry soap|cleaning spray|household cleaner|dishwasher tablets?|fabric softener)\b/.test(q))return 'product';
 if(/\bsoap\b/.test(q))return 'beauty';
 return '';
}
function balanced(s){const a=[];for(const c of s){if('([{'.includes(c))a.push(c);else if(')]}'.includes(c)&&a.pop()!=='([{'.charAt(')]}'.indexOf(c)))return false;}return a.length===0;}
const catalogAdvisory=/(?<![\p{L}\p{N}])(?:may\s+(?:also\s+)?contain(?!\s+\d+(?:[.,]\d+)?\s*%\s+or\s+less\s+of\s*:?)|traces? of|peut contenir|peuvent contenir|traces? de|puede contener|pueden contener|trazas? de|kann spuren|kann enthalten|può contenere|pode conter|kan inneholde|kan indeholde|kan innehålla|kan sporen|może zawierać|može sadržavati|moze sadrzavati|může obsahovat|môže obsahovať|lahko vsebuje|tartalmazhat|sadrži tragove|kan spår|sporen van)(?![\p{L}\p{N}])/iu;
const catalogDeclaration=/(?<![\p{L}\p{N}])(?:contains|ingredients?|ingrédients|ingredientes|ingredienti|contient|contiene|enthält|zutaten|inneholder|indeholder|indhold|innehåller|bevat|sadrži|sastojci|składniki|složení|zloženie|sestavine|összetevők)(?![\p{L}\p{N}])/iu;
function baseScreen(row){
 const raw=String(row.ingredients??'').trim(),name=row.name||'', inferred=category(name);
 // Imported language metadata is frequently defaulted to English; use the actual label text.
 // Keep unreliable or incomplete labels pending rather than guessing a vegan status.
 const type=inferred||row.product_type||'food', lang=row.label_language||'en';
 const pending=(reason)=>({status:'Needs Verification',reasons:[reason],warnings:[]});
 if(!raw)return pending('No complete ingredient list available.');
 let r=type==='food'?classify(raw):vvNonFoodResult(raw,{_vvType:type});
 if(r.status==='Vegan'){
  const advisory=catalogAdvisory.exec(raw);if(advisory&&/\b(?:contient|ingredientes|contiene|enthält|zutaten|inneholder|indeholder|indhold|innehåller|bevat|sadrži|sastojci)\b/i.test(raw.slice(advisory.index+advisory[0].length)))return pending('Ingredient declarations after a precautionary statement require complete label review.');
  if(/\bunidentified\s+(?:ingredient|powder|substance)\b/i.test(raw))return pending('Ingredient list contains an unidentified ingredient; obtain the full reliable label.');
  const issue=type==='food'?vvUntrustedFoodIssue(name,raw):'';
  if(issue)return pending(issue);
  if(!balanced(raw))return pending('Ingredient label has incomplete or unbalanced ingredient sections.');
  if(type==='food'&&lang!=='en'&&!vvLabelScreen(raw,lang))return pending('The ingredient language could not be reliably interpreted.');
 }
 const reasons=Array.isArray(r.reasons)&&r.reasons.length?r.reasons:[r.explanation||'Ingredient evidence could not support a reliable decision.'];
 const warnings=[...(r.ambiguityWarnings||[])];
 if((catalogAdvisory.test(raw)||/\b(?:shared\s+(?:equipment|facility)|manufactured\s+in\s+a\s+facility|processed\s+in\s+a\s+facility)\b/i.test(raw)))warnings.push('Cross-contact or precautionary label statement present; check the original label.');
 if(!['Vegan','Not Vegan','Needs Verification'].includes(r.status))throw new Error('Unexpected classification status');
 return {status:r.status,reasons,warnings:[...new Set(warnings)]};
}


// A second conservative pass only for labels the shared screen could not interpret.
// Exact plant/mineral foods and explicit animal ingredients; never guess from name alone.
const exactPlant = new Set((
'malt d\'orge|barley malt|raisins noirs|capers|camomile|marjoram|cardamom pods|black peppercorns|chilli flakes|asparagus spears|brown onions|wine vinegar|cooked grape must|buckwheat groats|red raspberries|dark sweet cherries|semolina|durum wheat semolina|durum wholewheat semolina|organic semolina|moong dal|masoor dal|chana dal|collard greens|bay leaves|smoked paprika|cornflour|grapeseed oil|olive oil|extra virgin olive oil|huile d\'olive vierge extra|huile d\'olive extra vierge|huile d\'olive vierge|jus de raisin|huile de pépins de raisin|kaffe|seaweed|yellow popcorn|popcorn|agave nectar|organic agave nectar|cumin moulu|avocado hass|cauliflower|spring onion|spring onions|scallion|scallions|green onion|green onions|parsley|flat leaf parsley|curly parsley|nectarine|nectarines|raisin|raisins|date|dates|medjoul dates|medjool dates|deglet nour dates|sultana|sultanas|currants|grape|grapes|avocado|avocados|peanut|peanuts|pecan|pecans|walnut|walnuts|pistachio|pistachios|hazelnut|hazelnuts|macadamia|macadamias|brazil nuts|bulgur|farro|emmer farro|rye|rye flakes|samphire|jackfruit|apple|apples|banana|bananas|pear|pears|peach|peaches|apricot|apricots|plum|plums|cherry|cherries|strawberry|strawberries|raspberry|raspberries|blackberry|blackberries|blueberry|blueberries|cranberry|cranberries|blackcurrant|blackcurrants|redcurrant|redcurrants|gooseberry|gooseberries|fig|figs|kiwi|kiwifruit|kiwis|pineapple|pineapples|mango|mangoes|papaya|papayas|melon|melons|watermelon|cantaloupe|honeydew melon|orange|oranges|lemon|lemons|lime|limes|grapefruit|mandarin|mandarins|tangerine|tangerines|clementine|clementines|pomegranate|pomegranates|asparagus|artichoke|artichokes|aubergine|aubergines|eggplant|eggplants|zucchini|courgette|courgettes|cucumber|cucumbers|lettuce|spinach|kale|cabbage|red cabbage|white cabbage|savoy cabbage|brussels sprouts|broccoli|broccolini|carrot|carrots|celery|celeriac|parsnip|parsnips|turnip|turnips|radish|radishes|beetroot|beetroots|beet|beets|fennel|leek|leeks|onion|onions|red onion|red onions|garlic|potato|potatoes|sweet potato|sweet potatoes|yam|yams|taro|cassava|manioc|plantain|plantains|pumpkin|squash|butternut squash|okra|green beans|string beans|snap peas|snow peas|sugar snap peas|peas|edamame|chickpeas|garbanzo beans|black beans|kidney beans|pinto beans|lentils|red lentils|green lentils|yellow lentils|mung beans|soybeans|navy beans|white beans|fava beans|broad beans|rice|brown rice|white rice|wild rice|basmati rice|jasmine rice|black rice|oats|oat flakes|wheat|wheat berries|barley|quinoa|millet|buckwheat|amaranth|sorghum|teff|corn|maize|popcorn kernels|sesame seeds|sunflower seeds|pumpkin seeds|flax seeds|chia seeds|hemp seeds|almond|almonds|cashew|cashews|coconut|coconut flakes|coconut chips|cacao|cocoa|cacao powder|cocoa powder|cacao nibs|cocoa nibs|coffee|coffee beans|tea|black tea|green tea|chamomile|peppermint|spearmint|rooibos|hibiscus|basil|oregano|thyme|rosemary|sage|dill|coriander|cilantro|mint|turmeric|ginger|cinnamon|paprika|cumin|cardamom|nutmeg|clove|cloves|black pepper|white pepper|salt|sea salt|water|sugar|cane sugar|sulfur dioxide|sulphur dioxide|carbon dioxide|citric acid|ascorbic acid|sucrose|sacarosa|aceite maravilla|aceite de girasol|huile de tournesol|huile de colza|huile d\'olive|poudre de cacao|poudre de cacao bio|poudre de cacao bio du ghana et de la côte d\'ivoire|cacao en polvo|cauliflower|chou-fleur|chou fleur|coliflor|blumenkohl|cavolfiore|betteraves rouges|betterave rouge|remolacha|rote bete|carottes|carotte|zanahorias|zanahoria|karotten|möhren|pommes de terre|patatas|kartoffeln|tomates|tomate|tomaten|pomodoro|pomodori|courgettes|calabacín|zucchini|poivrons|pimientos|paprika|oignons|oignon|cebollas|cebolla|zwiebeln|ail|ajo|knoblauch|persil|perejil|petersilie|épinards|espinacas|spinat|haricots verts|judías verdes|grüne bohnen|pois chiches|garbanzos|kichererbsen|lentilles|lentejas|linsen|riz|arroz|reis|riso|avena|hafer|flocons d\'avoine|dattes|dattes medjoul|dátiles|datteln|raisins secs|uvas pasas|rosinen|avocats|aguacate|avocado|noix de cajou|anacardos|cashewnüsse|cacahuètes|cacahuetes|erdnüsse|amandes|almendras|mandeln|noix de pécan|nueces pecanas|pecannüsse|砂糖|食塩|白砂糖|水|米|大豆|馬鈴薯|马铃薯|キャベツ|じゃがいも|にんじん|胡萝卜|蘋果|苹果|香蕉'
).split('|'));
function normalizedExact(raw){
 return String(raw||'').normalize('NFKC').toLowerCase().replace(/[_*]+/g,' ').replace(/^\s*(?:ingredients?|ingrédients|ingredientes|zutaten|ingredienti|成分|原材料名|配料)\s*[:：]\s*/i,'').replace(/\s+/g,' ').replace(/[.!。]+$/,'').trim();
}
const additionalExactPlants=new Set(['vatten','socker','havremjölk',
 "spelt","saffron","psyllium husk","chili","chilli","chives","pak choi","arugula","baby kale","cauliflower florets","basil leaves","oregano leaves","raisin blanc","raisins blancs","urad dal","toor dal","ragi","ragi flour","green chile","peppers","blue agave","marion blackberries","gerstenmalz","hopfen","basilikum","hartweizengrieß","roggenvollkornschrot","sonnenblumenkerne","roggenvollkornmehl","gerstenmalzextrakt","zuckerrübensirup","hefe","trinkwasser","hafervollkorn","sonnenblumenöl","meersalz","meerestotalge","urkorn emmervollkornmehl","maisgrieß","geröstetes quinoamehl","reisvollkornmehl","chiasamen (salvia hispanica)","rohrohrzucker","traubenzucker","chili","kreuzkümmel","rosmarinextrakt","vann","byggmalt","humle","havregryn","durumhvete","maltet bygg og humle","naturlig mineralvann","fruktose","kullsyre","agua","aceite vegetal","azúcar","almidón modificado de papa","sal","almidón modificado de maíz","pimentón rojo molido","eneldo","huile de riz","graines de sésame","amidon de tapioca modifié","extrait de réglisse","dadels","rozijnen","cashewnoten","amandelen","gevriesdroogde bosbessen","krupica od durum pšenice","drêches issues de malt de céréales biologiques 100% (orge, blé)",
 'oatmeal','mangos','brown flaxseed','flaxseed','linaza','gala apples','sweet golden kiwi','rajma',
 'superior quality durum wheat semolina','grilled red and yellow bell peppers in variable proportions',
 'concentrated grape must','organic concentrated grape must','cooked grape must and wine vinegar',
 'huile d\'olive de catégorie supérieure','huile d\'olive extra vierge biologique','huile d\'olive vierge extra d\'espagne',
 'huile d olive extra vierge','jus de raisin issu de l\'agriculture biologique','semoule de blé','blé complet','bleuets sauvages',
 'sucre dore','jus de citron concentré','pectine de fruits','graine de coriandre','oignon déshydraté','ail déshydraté','piment de cayenne','paprika fumé','piment','sel de mer','origan',
 'wasser','zucker','speisesalz','kartoffelstärke','maisstärke','maismehl','reismehl','guarkernmehl','verdickungsmittel guarkernmehl',
 'zitrone','zitronenverbene','mungobohnenkeimlinge','antioxidationsmittel: ascorbinsäure','säuerungsmittel: citronensäure',
 'raffinerad olivolja','extra jungfruolivolja','aardappelen','zonnebloemolie','zout',
 'arroz y sal','proteína de guisante texturizada','maní tostado','aceite de maní y sal','farine de konjac','hydroxyde de calcium e526',
 'bamias','eau','acidifiant:acide citrique','acidifiant: acide citrique','blackcurrant leaf','lavender','burdock root','cherry stalk'
]);
// Reviewed exact ingredient terms and cultivars, never inferred from product names.
const auditedPlantTerms=new Set([
 'macintosh apples','mcintosh apples','robijn apples','royal gala apples','pink lady apples','granny smith apples','fuji apples','braeburn apples','honeycrisp apples','golden delicious apples','red delicious apples','gala apples','conference pears','bartlett pears','anjou pears','florida oranges','pineapple puree','pineapple purée','cucumber','radicchio','red multileaf','green multileaf','green batavia','emmer farro','wholewheat semolina','whole wheat semolina','tamarind','bell peppers','cornstarch','red wine vinegar','balsamic vinegar','cooked grape must','arabica','arabica coffee','café','coffee arabica','clous de girofle entiers','clous de girofle','riz à grain long','raisins noirs','fraises','framboises','mûres','myrtilles','pommes','concombre','concombres','noisettes','noisettes blanchies','jus de tomate','paprika rot','gerstenmalz','hopfenextrakt','wasser','kohlensäure','kaffee','ahornsirup','ananas','dadels','cashewnoten','rozijnen','magere cacaopoeder','cacaopoeder','sulphites','sulfites','monosodium glutamate','glutamato monosódico','xylitol'
]);
// Additional reviewed ingredient names, not product-name inferences.
const reviewedMultilingualPlants=new Set([
 'walnut kernels','romaine hearts','pomegranate arils','parsley flakes','prunes','linseed','jaggery','jeera','cayenne','groundnuts','partially defatted peanuts','defatted roasted peanuts','edamame (soybeans)','edamame (green soybeans)','jus de raisin rouge','huile olive vierge extra','huile d’olive extra vierge','huile d’olive vierge extra','huile d\'olive vierge extra biologique','huile d\'olive vierge extra bio','huile d\'olive bio vierge extra','durum tarwegries','rote paprika','brambory','řepkový olej','jedlá sůl','jalapeño-chili','limettensaft','koriander','knoblauchgranulat','rote zwiebel','zwiebel','tomate','lentille blonde','poivron rouge','céleri','poivre','poivre noir','feuilles de vigne','huile de soya','aneth','acide citrique','menthe','azúcar','jengibre','pimentón','pimienta negra','romero','orégano','regulador de acidez: (ácido cítrico)','harina de maíz','harina de garbanzos','aceite de maravilla','y sal de mar','sal de mar','dextrose','stabilisant: diphosphate disodique','pomme','acide ascorbique','antioxydant: acide ascorbique','acidifiant: acide citrique','harina fina de maíz des-germinada','farina di mais','fagioli borlotti secchi reidratati','acqua','sale','antiossidante: acido ascorbico','sukker','mandler','vann','glukosesirup','invertsukkersirup','kürbiskerne','black maca root','koolzaadolie','kokosolie','citroenzuur','havsalt','brune ris','eau gazéifiée','arôme naturel (quinine)','édulcorants: acesulfame k','sucralose','coloring (caramel (e-150d))','stevia','sweeteners (erythritol, 1.5% steviol glycosides from stevia)','corn starch'
]);
const unspecifiedFlavor=/^(?:natural flavou?rs?|arômes? naturels?|arômes?|natürliches aroma|natürliche aromen|natuurlijke aroma['’]?s|natuurlijk aroma|arômes? naturel(?:s)?|aromas? naturales?)$/iu;
// Exact product/label pairs reviewed against actual unresolved catalog records. Never infer from name alone.
const auditedLabelPairs=new Map([["Hanan Peruvian Secrets, Linaza Flaxseed\u0000Flaxseed / linaza (linum usitatissimum l).","Vegan",""],["Golden Caramel Rooibos\u0000Rooibos, Flavouring (2.8%), Safflowers (1%)","Vegan","Natural or unspecified flavoring: source unspecified; check manufacturer if needed."],["Regal Sammalt Rug Grov 1kg\u0000Grovmalt fullkornsmel av rug. inneholder alle kornets bestanddeler.","Vegan",""],["Blueberry Jam\u0000BLEUETS SAUVAGES, SUCRE, SUCRE DORE, JUS DE CITRON CONCENTRÉ, PECTINE DE FRUITS.","Vegan",""],["Blondie Mantequilla de Maní\u0000Avena, chocolate (azúcar, pasta de cacao, manteca de cacao, emulsionante (lecitina de soya), saborizante (vainillina)), chía","Vegan",""],["NAVEIA\u0000Agua, Concentrado de Avena, Aceite vegetal de girasol alto oleico, Sal marina, Regulador Ácido: Fosfato Dipotásico. CONTIENE AVENA.","Vegan",""],["Curry estilo India\u0000Semilla de cilantro, ajo deshidratado, cúrcuma, comino, jengibre, semilla de _mostaza_, pimienta de cayena, fenogreco, sal, macis, cebolla deshidratada, hinojo, pimienta de jamaica, laurel, clavo.","Vegan",""],["Voruta baltas\u0000Nealkoholinis vaisių vynas, koncentruotos obuolių, kriaušių ir svarainių sultys, kvapiosios medžiagos, stabilizatorius akacijų derva, antioksidantas askorbo rūgštis, konservantai: kalio sorbatas, kalio metabisulfitas.","Vegan","Natural or unspecified flavoring: source unspecified; check manufacturer if needed."],["Pommes Duchesses\u0000Pommes de terre 87% - huile de tournesol - farine de riz - pommes de terre déshydratées - sel - stabilisant : E464 - dextrose - épices - sirop de glucose - amidon transformé","Vegan",""],["Tempeh\u0000Soybeans* 80%, water, rhizopus culture *=organic Tempeh Zutaten: Sojabohnen* 80%, Wasser, Rhizopuskultur. *=Biologisch Tempeh Ingrédients: fèves de soja* 80%, eau, culture de rhizopus. *-biologique","Vegan",""],["Mini Rice Pop Galletas Horneadas de Arroz Inflado Sabor Sour Cream Ciboulette\u0000Arroz, aceite alto oleico 100% de girasol, harina de arroz, sal de mar, cebolla, azúcar, extracto de levadura, perejil, ciboulette (0.5%), cúrcuma y sabor natural ciboulette.","Vegan","Natural or unspecified flavoring: source unspecified; check manufacturer if needed."],["Rotbäckchen Eisen Formel\u0000Zutaten: Roter Traubensaft, Aroniasaft, Holundersaft, Kirschsaft, Brombeersaft, Eisen(II)gluconat, Vitamin C, Vitamin B12, Vitamin B6, Vitamin B2, Vitamin B1","Vegan","Vitamin source unspecified; verify manufacturer if needed."],["V-PRO\u0000Proteína de arveja, proteína de arroz integral, proteína de chía, cacao en polvo, sabor natural, fructosa, inulina, cloruro de sodio, lecitina de girasol, extracto de stevia.","Vegan","Natural or unspecified flavoring: source unspecified; check manufacturer if needed."],["Couscous original Tipiak\u0000Sémola de Trigo duro (gluten)","Vegan",""],["Limettensaft\u0000Limettensaft aus Limettensaftkonzentrat.","Vegan",""],["Gallette con Semi di Zucca, Sesamo, Lino e Avena con Farina di Farro\u0000Farina di grano di farro, olio di girasole, fiocchi d'avena, semi di lino, semi di zucca, semi di sesamo, acqua, sale, malto d'orzo, lievito di birra.","Vegan",""],["Gold decaf\u0000100% ARABICA FREEZE DRIED","Vegan",""],["Hummus Roasted Garlic\u0000pois chiches cuit, Tahini, eau, huile de canola, Ail, jus de citron, concentré, sel de mer, vinaigre, épices, sésame","Vegan",""],["naked\u0000curmale 54%, nuca de cocos 15%, stafide 15%, caju 10% cacao 5%, aroma naturala","Vegan","Natural or unspecified flavoring: source unspecified; check manufacturer if needed."],["Canola oil\u0000100% raffinerad rapsolja","Vegan",""],["Oats\u0000100% Avoine","Vegan",""],["Corn Flakes El Original\u0000ES: Maíz, azúcares añadidos (azúcar), malta, sal yodada, hierro, vitaminas (vitamina B1, vitamina B6, ácido fólico, vitamina B12, vitamina D). CONTIENE GLUTEN.","Vegan","Vitamin D source unspecified; verify manufacturer if needed."],["Protein Puffs Queso\u0000Proteína de arveja, proteína de soya, aceite de maravilla, almidón de maíz, maltodextrina, sazonador (maltodextrina, extracto de levadura, saborizante natural, pimentón), sal, carbonato de calcio.","Vegan","Natural or unspecified flavoring: source unspecified; check manufacturer if needed."],["Tajin salsa picante\u0000agua, mezcla de chiles, sal de mar, ácido citrico, jugo deshidratado de limón, goma de xantano y 0.1% de benzoato de sodio","Vegan",""],["Hubauer Cola-Mix Limonade\u0000Wasser, Zucker, Kohlensäure, Orangensaftkonzentrat, Säuerungsmittel E330 und E338, Farbstoff E150d, Orangenextrakt, natürliches Aroma, Aroma Koffein, Stabilisator Johannisbrotkernmehl","Vegan","Natural or unspecified flavoring: source unspecified; check manufacturer if needed."],["Wholegrain Brown Premium Rice\u0000WHOLEGRAIN BROWN PARBOILED RICE,\r\nINGRÉDIENTS:RIZ BRUN A GRAINS ENTIERS ÉTUVÉ.","Vegan",""],["Black Raisins\u0000Black Raisins(Kishmish).","Vegan",""],["Elmalı & Tarçınlı Meyve Bar\u0000Hurma, Elma 26%, _Fındık_, Badem, Hindiba Kökü Lifi, Tarçın 1%, Nohut Unu","Vegan",""],["Mixed Fruit Medley\u0000PEACHES, STRAWBERRIES, GRAPES, PINEAPPLES AND CHERRIES.","Vegan",""],["Basis tarwemeel volkoren\u0000VolkorenTARWEmeel","Vegan",""],["Oregano\u0000Oregano*. *Certifierad ekologisk.","Vegan",""],["italian seasoning\u0000Marjoram, Thyme, Basil, Rosemary, Savory and Oregano","Vegan",""],["Rucola\u0000Rucola","Vegan",""],["Whole ground flaxseed meal\u0000Ground flaxseed meal.","Vegan",""],["Quadrelli\u0000Harina de trigo, harina de espelta (30%), aceite de maravilla, semillas de chía (3,6%), aceite de oliva extra virgen, sal marina, levadura.","Vegan",""],["Organic Apple Cider Vinegar\u0000Certified Organic Apples. 6.3% Acidity","Vegan",""],["Maple syrup\u0000Pur sirop d'érable","Vegan",""],["Bear Fruit rolls aardbei\u0000Pommes (65,8%), poires (32,9%), fraises (1,0%), extrait de carotte noire (0,3%). et rien d'autre","Vegan",""],["Huile d'olive vierge extra 100% Tunisie\u0000Huile d’olive.","Vegan",""],["Roggen Vollkornbrot\u0000Seigle complet égrugé, eau, sel de cuisine, levure","Vegan",""],["Croutoner, Coop\u0000Hvedemel (hvede: Italien), olivenolie 12% (oliven: Italien), solsikkeolie, gær, havsalt 1,6%, hvedemaltmel. Kan indeholde spor af sesamfrø, sennep og soja.","Vegan","Precautionary cross-contact statement present; does not change vegan status."],["Huile de pépin de raisin\u0000100% pépins de raisin","Vegan",""],["Weizenmehl - 1 pcs - 5 kg\u0000WEICHWEIZENMEHL TYPE 00 ZUTATEN: Weichweizenmehl Type 00, L-Ascorbinsäure","Vegan",""],["Pastă de susan/Tahini\u0000Susan","Vegan",""],["Olijven\u0000OLIVES NOIRES DÉNOYAUTÉES - 94,5% olive [olive, sel, acidifiant (E270), stabilisant (E579)], huile de navette, conservateur (E202).","Vegan",""],["Flohsamenschalen\u0000psyllium husks","Vegan",""],["Vedaka Roasted Chana\u0000Roasted Chana","Vegan",""],["Organic Coconut Milk\u0000Kokosmilch (Kokosnussextrakt*, Wasser), Stabilisator:Guargom* (E412).","Vegan",""],["Soghat Mix Pickle\u0000Mango, Aceite Vegetal, Zanahoria, Sal, Guindilla Verde, Lima, Acido Acetico, Ajo, Especias","Vegan",""],["Mizos Popped Chips\u0000Harina de papa, almidón de papa, harina de arroz, sal, dextrosa, aceite de maravilla, lecitina de soya.","Vegan",""],["Feldsalat-mix\u0000Feldsalat, Frisée, Radicchio","Vegan",""],["Asparagus\u0000Green asparagus category 1","Vegan",""],["Lumaca\u0000Durum buğdayı irmiği (gluten içerir)","Vegan",""],["75% Cocoa Sea Salt\u0000Cacaomassa&quot;, suiker, cacaopoeder&quot;, zeezout 0,6%, emulgator (sojalecithine).","Vegan",""],["Rocheval\u0000eau minérale naturelle sans adjonction de gaz carbonique de la source werretaler située à Löhne.","Vegan",""],["Organic Salt Free Black & White Pepper\u0000Black peppercorns, white peppercorns","Vegan",""],["Sesam Öl\u0000Sesamöl aus gerösteten Sesamsamen. Kühl und lichtgeschützt lagern.","Vegan",""],["Peanut Cream\u0000Roasted peanuts. CONTAINS PEANUTS. MAY CONTAIN TREE NUTS (ALMOND CASHEW AND COCONUT), BARLEY, MILK AND SOY.","Vegan","Precautionary cross-contact statement present; does not change vegan status."],["Levadura Mi pan\u0000Levadura\rpara panificacion, Emulsionante (E 491)","Vegan","Sorbitan monostearate (E491): fatty acid source unspecified; verify manufacturer if needed."],["Sauce tomate provençale\u0000Purée de tomate (67%), eau, concentré de tomate, basilic (1,6%), huile de tournesol, ail, huile d'olive (0,9%), sel, herbes de Provence (0,1%).","Vegan",""],["original Ketchup\u000074% Tomatenmark, Branntweinessig*, Zucker, Apfelmus (Apfelpüree, Zucker), Aceto Balsamico di Modena g.g.A. (Weinessig, konzentrierter Traubenmost), Speisesalz, Gewürze (mit Senf). *AT: Weingeistessig.","Vegan",""],["Haricots Verts\u0000Haricots vert, eau.","Vegan",""],["Petits pois et carottes\u0000Légumes en proportion variable (petits pois, carottes, oignons grelots), eau, sucre, sel, arôme naturel de plantes aromatiques.","Vegan","Natural or unspecified flavoring: source unspecified; check manufacturer if needed."],["Kakao Drink\u0000Wasser, 10% glutenfreier Hafer, Zucker, 1.3% stark entöltes Kakaopulver, Rapsöl, Speisesalz, Tricalciumcitrat, Stabilisator: Gellan","Vegan",""],["Cola Uten Sukker 1,5l\u0000Vann, karbondioksid (E290), surhetsregulerende middel (E 338, E330, E331), søtstoff (E 951, E 950), fargestoff (E 150d), koffein, aroma, stabilisator (E414). Inneholder arspartam (en kilde til fenylalanin)","Vegan","Natural or unspecified flavoring: source unspecified; check manufacturer if needed."],["ZÙSTO gourmet\u0000Filler(polydextrose), soluble maize fibers, chicory fibers, sweeteners(erythritol, isomalt, sucralose)","Vegan",""],["Oregon grown Hazelnuts\u0000Hazelnuts (filberts)","Vegan",""],["Viva la castagna\u0000Chestnuts. Store in a cool and dry place.","Vegan",""],["La banda Champiñones en trozos\u0000CHAMPIÑÓN, AGUA, SAL,\nácido cítrico","Vegan",""],["Kamillentee\u0000Kamille","Vegan",""],["Zweifel Peanuts Salted\u0000ERDNÜSSE, Sonnenblumenöl, Salz. Kann Spuren von CASHEWNÜSSE enthalten.","Vegan","Precautionary cross-contact statement present; does not change vegan status."],["Brisures de framboises avec myrtilles\u000070% maliny, 30% borówki amerykańskie","Vegan",""],["Hervik Rips & Bringebærsaft 0,5l\u0000Ufiltrert råsaft fra pressede rips (42%) og bringebær ( 18 %), sukker.","Vegan",""],["SAMAR café\u0000Ingrédient : 100% Café pur soluble lyophilisé.","Vegan",""],["pangrattato\u0000farina di grano tenero di tipo 0-acqua-lievito di pasta madre - sale-lievito di birra","Vegan",""],["Pur jus de raisin Muscat\u0000100% Pur jus de Raisins.","Vegan",""],["Jodsalz mit Fluorid\u0000Siedesalz, Kaliumfluorid, Kaliumjodat, Trennmittel: E 535","Vegan",""],["Crunchy Nuggets vegansk 300 g\u0000vann, vegetabilsk olje (kokos, raps, solsikke), erteprotein 10%, aroma, stabilisator(metylcellulose), mais, hvetemel, stivelse, rismel.","Vegan","Natural or unspecified flavoring: source unspecified; check manufacturer if needed."],["Estragon 11g glass Hindu\u0000Estragon","Vegan",""],["Blauwe bessen\u0000100% Blauwe bes","Vegan",""],["Carrington tea, peppermint\u0000100% natural peppermint.","Vegan",""],["1L GC Guava Nectar\u0000INGRÉDIENTS : Eau, Purée de\r\nGoyave (29%), Sucre, Acide Alimentaire\r\n(Acide Citrique), Vitamine C.","Vegan",""],["Cornichon\u0000Cornichons, Essig, Wasser, Zucker, Speisesalz, Kräuter und\r\nGewürze, (mit Senfkörnern), Gewürzextrakte, Antioxidans (E 224). pasteurisiert, vegetabil","Vegan",""],["Erdnuss-Dattel-Kakao Creme\u0000Dattelsirup 56%, ERDNÜSSE geröstet 43%, fettarmes Kakaopulver","Vegan",""],["Petits pois\u0000FR Petits pois à l'étuvée, très fins. Ingrédients: petits pois (Origine: France), eau, sucre, sel, arôme naturel.","Vegan","Natural or unspecified flavoring: source unspecified; check manufacturer if needed."],["Schwarze Bohnen Feurig Scharf\u0000Schwarze Bohnen 53%, Wasser, 3-fach konzentriertes Tomatenmark 3,5%, Zucker, modifizierte Maisstärke, Speisesalz, Chilipulver 0,25 %, natürliches Gewürzaroma.","Vegan","Natural or unspecified flavoring: source unspecified; check manufacturer if needed."],["Bonne Maman Appelsinmarmelade 225g\u0000Sukker, appelsiner, brunt sukker, konsentrert sitronjuice, fortykningsmiddel:fruktpektin. Finskåret appelsinskall","Vegan",""],["Palitos de ajonjolí con Aceite de Oliva\u0000Harina de trigo integral, Aceite de oliva extra virgen, Aceite Vegetal (girasol), Levadura, Especias (Cebolla y Ajo), Sal marina natural sin refinar, Agua de manantial sin clorar. Contiene gluten de trigo.","Vegan",""],["Natvia\u0000Ingredients Erythritol, Organic Steviol Glycosides (0.56%)","Vegan",""],["Bio Guacamole\u0000Avocado 95%*, ui*, limoensap, zout, koriander, knoflookpoeder*, antioxidant (E300). *van biologische landbouw.","Vegan",""],["Passata di pomodoro rustica\u0000pomodoro 99,9%, correttore di acidità: acido citrico","Vegan",""],["Æble frugtdrik\u0000Vand, æblejuice (25 %) fra koncentrat, sukker og surhedregulerende middel: Citronsyre. Pasteuriseret.","Vegan",""],["Salmas Camote y Zanahoria\u0000Harina de maíz nixtamalizada, harina de camote (8%), zanahoria en polvo (5%), betarraga en polvo, sal de mar y antioxidante (tocoferol concentrado, mezcla).","Vegan","Tocopherol source unspecified; verify manufacturer if needed."],["Crema di marroni\u0000Zucker, Maronenmark, Geliermittel: Pektin, natürliches Vanille Aroma.","Vegan","Natural or unspecified flavoring: source unspecified; check manufacturer if needed."],["Öl - Olivenöl Extra G.U. Kalamata\u0000Greek Virgin oliveoil, Cold pressed","Vegan",""],["Mix Coco\u0000Es: Maní, pasas, almendras, nueces, castañas de cajú, avellanas, azúcar, aceite vegetal (soya), antioxidante (E320)","Vegan",""],["Fresca Snack Carote\u0000Carote","Vegan",""],["Sprite Lemon-Lime\u0000kolsyrat vatten, socker, syror (citronsyra), naturliga citron-lime-aromer, surhetsreglerande medel (e331)","Vegan","Natural or unspecified flavoring: source unspecified; check manufacturer if needed."],["Kanel Malt 14g Pos Hindu\u0000Kanel malt","Vegan",""],["75% cocoa solids - Sea salt with notes of roasted cocoa\u0000Kakaová hmota, cukr, kakaový prášek se sníženým obsahem tuku, jedlá mořská sůl 0,6%, emulgátor: sójový lecitin. Může obsahovat stopy obilovin obsahujících lepek, mléka (včetně laktózy) a skořápkových plodů.","Vegan","Precautionary cross-contact statement present; does not change vegan status."],["Bonne Maman abrikozen confituur\u0000Abrikozen, suiker, rietsuiker, geconcentreerd citroensap, geleermiddel : vruchten - pectine.","Vegan",""],["Veg crisps\u0000Mélange de Chips de légumes-racines au sel de mer 150g. Ingrédients: Mélange de légumes-racines en proportion variable (panais, carottes, betteraves) (64%), huile de tournesol, sel de mer.","Vegan",""],["Halfvolle melk\u0000Halfvolle MELK*\n*van biologische oorsprong","Not Vegan",""],["Farm Raised Catfish Fillet\u0000Deboned, skinless farmed catfish fillet.","Not Vegan",""],["Possu-nauta Jauheliha 23%\u0000Sianliha (80%), naudanliha (20 %). Sianlihan alkuperä: Suomi. Naudanlihan alkuperä: Suomi, teurastettu: Suomi, valmistettu: Suomi. Rasvapitoisuus alle 23 %. Kollageeni/lihaproteiinisuhde alle 18%.","Not Vegan",""],["Vollmilchschokolade mit gerösteten gesalzen Pistazien-Stückchen\u0000Zucker, Kakaobutter, VollMILCH - pulver, PISTAZIEN, Kakaomasse, Meersalz.","Not Vegan",""],["Hähncheninnenfilets\u0000100 % Hähnchenfleisch","Not Vegan",""],["Kakao Drink\u0000Vollmilch, Zucker, Kakao¹ (0,7 %), fettarmer Kakao¹ (0,7%).","Not Vegan",""],["Olympus Stragghisto Iaurt grecesc 10%\u0000Lapte de vaca pasteurizat, grasime din lapte, fermenti selectionati de iaurt.","Not Vegan",""],["Omega-3 Total Lemon Flavor\u0000Huile naturelle de poisson (80%), huile d'olive (19%), arôme naturel de citron, tocopherols mixtes, d-alpha-tocopherol, cholécalciférol.","Not Vegan",""],["Natúr Camembert\u0000pasztőrözött _tej_, étkezési só, stabilizátor: kalcium-klorid, oltóenzim, starter kultóra, Penicillium Candidum","Not Vegan",""],["Snack Charqui americano de pollo\u0000carne 100% pechuga de pollo, pimentón, sal, orégano.","Not Vegan",""],["Manchons de canards confits\u0000Manchons de canards, graisse de canard, sel.","Not Vegan",""],["Quick cooking egg noodles\u0000Nisujahu, vesi, söögisool, munakollasepulber (2.5%)","Not Vegan",""],["Miele millefiori\u0000Miele Millefiori","Not Vegan",""],["piscancji cevapcici\u0000PIŠČANČJE MESO (88%). PISCANCJE KOZICE. ZAČIMBE IN NARAVNE AROME. JODIRANA SOL (SOL KALIJEV JODID) CITRUSOVE VLAKNINE. LAHKO VSEBUJE MLEČNE BELJAKOVINE V SLEDOVIH.","Not Vegan",""],["Bio Joghurt Echte Bourbonvanille\u0000JOGHURT*, Zucker*, Stärke*, Bourbon-vanillepulver* 0,03%, Zitronensaftkonzentrat*, Stabilisator: Pektine. *aus biologischer Landwirtschaft","Not Vegan",""],["Praline chocolate bars intense\u0000Zucker, Kakaomasse, Haselnüsse 14%, pflanzliche Fette (Palm, Shea), Kakaobutter, Süßmolkenpulver, Milchfett, stark entölter Kakao, Emulgator: Lecithine, natürliches Aroma.","Not Vegan",""],["Coop Grill Perfekt Lårfilet av Kylling 900g\u0000Kylling lårfilet. Opprinnelse: Norge","Not Vegan",""],["Tonnikalapalat Vedessä\u0000Tonnikala 0,76%, vesi, suola","Not Vegan",""],["Borůvkový Jogurt\u0000homogenizované plnotučné mléko, ovocná složka 12% (cukr, borůvky 30%, pitná voda, modifikovaný škrob, aroma), sušené odstředěné mléko, mléčné kultury","Not Vegan",""],["Noord-Hollandse Goudaa 48+ Overjarig\u0000Gepasteuriseerde koemelk, zout, zuursel, microbieel stremsel, conserveermiddel (E251), kleurstof (E160a).","Not Vegan",""],["Miele mille fiori\u0000Miele Italiano di Millefiori","Not Vegan",""],["Freia Mandelstang 43g\u0000Sukker, mandler (23 %), glukosesirup, kakaomasse, invertsukker, kakasmør, melkefett, emulgator (soyalecitin, E476), stabilisator  (invertase), aromaer, surhetregulerende middel (sitronsyre), skummetmelkpulver.","Not Vegan",""],["Protein tvaroh smotana\u0000Tvaroh, smetana, pitná voda, cukr, sušený syrovátkový bilkovinný koncentrát, rozinky, modifikovaný škrob, extrakt z Bourbon vanilky, kyselina citronová, přírodní vanilkové aroma, vepřová želatina, sukraloza.","Not Vegan",""],["Fibershake (Salted Caramel)\u0000Tejsavófehérje koncentrátum, növényi rostok, laktózmentes sovány tejpor","Not Vegan",""],["Picas (Peixe Agulha) em Azeite Picante\u0000picas (peixe agulha) (70%), azeite (28%), piri piri (1%) e sal","Not Vegan",""],["Malai Paneer\u0000Paneer","Not Vegan",""],["Kylling Kjøttdeig u/Salt 400g Kyllinggården\u0000Kylling lårkjøtt (98 %), vann.","Not Vegan",""],["STRAWBERRY SPREAD (BEST FOODS BRAND)\u0000สตรอเบอร์รี่ 40%, น้ำตาล 27%, น้ำเชื่อมกลูโคส 8%, วัตถุเจือปนอาหาร (INS 316, INS 330, INS 385, INS 440), สีธรรมชาติ (INS 120), วัตถุกันเสีย (INS 202, INS 211) แต่งกลิ่นเลียนธรรมชาติ","Not Vegan",""],["Terrine de Campagne\u0000gras de porc, foie de porc 30%, gorge de porc, sel, épices, muscade, piment d'Espelette 0,5%, poivre.","Not Vegan",""],["Kaf Kefir Laktozsuz\u0000Pastörize inek sütü, laktaz enzimi probiyotik kültür (B.lactis), kefir kültürü.","Not Vegan",""],["Arla Buko Balance\u0000Frischkäse, Speisesalz.","Not Vegan",""],["Cod Liver\u0000100 % Cod liver","Not Vegan",""]].map(([k,status,warning])=>[k,{status,warning}]));

// Additional individually reviewed complete source labels (2027-01-01).
auditedLabelPairs.set("Unsweetened Apple Sauce\u0000ORGANIC APPLES (FROM FRESH, WHOLE, TRIPLE WASHED, RIPE ORGANIC APPLES).", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Non-Sorbate Pitted Prunes\u0000Pitted california dried plums.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Mixed Herbs\u0000thyme, marjoram, oregano, parsley, sage, basil. top stir into your casseroles, tips stews and pasta sauces.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Soft Eating Prunes\u0000Partially Rehydrated Pitted Prunes", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Pistachio nuts in-shell\u0000pistaches avec leur coquille grillées", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("soft eating apricot\u0000Partially Rehydrated Dried Apricots Antioxidant: E220 (Sulphites). For allergens see ingredients in bold.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Greengages\u0000Plums Variety Reine Claude 35/40 mm", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Organic chamomile herbal tea\u0000100% organic chamomile flowers", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Herbes de Provence\u0000THYME, MARJORAM, SAVORY, ROSEMARY, BASIL, SAGE, LAVENDER", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("WALNUT HALVES & PIECES UNROASTED & UNSALTED\u0000ORGANIC WALNUTS. CONTAINS WALNUTS.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("M&S -FOOD- Chilli Flakes add vibrant heat to any d\u0000dried red chilli flakes STORAGE For Best Before End, see base of jar.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Selection MANGO The Passion of Fruit\u0000Mango Fruchtsaftgetränk. Fruchtgehalt: 24%.\nZutaten: Wasser, Mangomark (24%), Zucker, Sauerungsmittel: Citronensäure, Vitamin C, natürliches Aroma.", {"status": "Vegan", "warning": "Natural or unspecified flavoring: source unspecified; check manufacturer if needed."});
auditedLabelPairs.set("Cooked Beetroot\u0000Cooked beetroot in natural juices", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Balsamic Vinegar of Modena\u0000White Vinegar, Cooked Grape Must, Acidity (6%)", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("GLAZE WITH BALSAMIC VINEGAR OF MODENA\u0000Moût de raisin cuit (61%) · Vinaigre balsamique de Modène (36%) · Amidon de maïs modifié · Epaississant : Gomme xanthane.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Balsamic Vinegar of Modena\u0000Wine Vinegar, Cooked Grape Must, Acidity 6%", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("SWEET PEPPER MEDLEY\u0000Peppers (32%), Beansprouts, Cabbage, Onions.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("2 Cape Hake Fillets\u0000defrosted 2 Hake (Merluccius capensis, Merluccius paradoxus) fillets", {"status": "Not Vegan", "warning": ""});
auditedLabelPairs.set("Still Scottish Mountain Water\u0000Eau de source de montagne d'Écosse.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Trader joe's, rainbow peppercorns\u0000BLACK PEPPERCORNS, WHITE PEPPERCORNS, GREEN PEPPERCORNS, PINK PEPPERCORNS", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Cajun seasoning\u0000paprika, mustard, thyme,red chillies", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Soft Prunes\u0000Partially rehydrated prunes - Preservative : E202.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Organic Prunes\u0000Partially Rehydrated Dried Prunes", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("SO Organic Figs\u0000Partially Rehydrated Dried Figs", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("SO Organic Dates\u0000Partially Rehydrated Dried Dates", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Ripe & ready avocados\u0000Organic medium ripe and ready avocado", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Sea bass fillets\u0000Defrosted boneless sea bass fillets", {"status": "Not Vegan", "warning": ""});
auditedLabelPairs.set("Cornflour\u0000Cornflour (contains Sulphites)", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Soft Pitted Dates\u0000Partially rehydrated pitted dates", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Peppery watercress, spinash & rocket salad\u0000watercress 40%, Spinash 40%, Rocket 20%", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Aged Balsamic Vinegar of Modena\u0000Grape must concentrate (Sulphites), Wine Vinegar (Sulphites) cooked grape must (Sulphites)", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Organic Pink Lady Apples\u0000Pink Lady ® (Cripps Pink) Apples", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Melon & Grapes\u0000Melon, Grape. Warning Whole grapes can present a choking hazard to small children. Caution This product may contain pips. STORAGE Keep refrigerated.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Chickpeas in Brine\u0000avinžirniai, vanduo, druska, antioksidantas kalcio dinatrio EDTA.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Vinaigre basalmique\u0000Moût de raisin cuit*. Vinaigre de vin*. Contient des sulfites. *Ingrédients issus de l'Agriculture biologique.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Skippy Creamy Peanut Butter\u0000cacahuètes grillées, sucre, huiles végétales partiellement hydrogénées (colza, graine de coton, soja), sel", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Tomato Ketchup\u0000Tomates (148 g por 100 g de Tomato Ketchup), vinagre de alcohol, azúcar, sal, extractos de especias y hierbas aromáticas (contiene apio), especia.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("2:1 Gelierzucker\u0000Zucker, Geliermittel (Pektine), Säuerungsmittel (Citronensäure),  Konservierungsstoff (Kaliumsorbat), Sonnenblumenöl", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("pop corn sucré\u0000sucre 42% , maïs sans OGM 39%, huile de tournesol", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Mix Buka Vegetales Original 100% Artesanales\u0000Camote, papa, aceite de maravilla, jugo de betarragas, sal.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("torsades bio semi complète\u0000semoule de _blé_ dur semi complet issu de l'agriculture biologique", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Wild Soul Bar Maní\u0000Pasta de dátiles (55%), maní picado (44.9%), sal de mar (0.1%).", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Pain bis demi complet\u0000farine de blé T80, eau, levain de blé naturel pur, sel de Guérande.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Melon\u0000Melon (100%) (honeydew melon, cantaloupe melon).", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Organic Medjool Dates\u0000organic medjool dates with stones", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Soft Apricots\u0000Partially Rehydrated Dried Apricot (99%), Antioxidant (_Sulphur Dioxide_)", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Sweet chilli sauce\u0000Zucker, Wasser, Chilipaste (Chilipfeffer (16%), Kochsalz, Säuerungsmittel: Essigsäure), Spritessig, modifizierte Maisstärke, Kochsalz, getrockneter Knoblauch.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Olives vertes denoyautees\u0000OLIVE - SEL-HUILE DE COLZA ET TOURNESOL - CONSERVATEUR: E202 (sorbate de potassium)", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Smoothie Açaí Boost\u0000Arándanos, Plátano en rodajas (ácido ascórbico y ácido cítrico como antioxidantes), Frutillas, Pulpa de Açaí, Frambuesas, Jugo concentrado de manzana y Dátiles.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Mozzarella Light\u0000Pasterizirano mlijeko, sol, mikrobno sirilo, mljekarske kulture, kiselina: limunska kiselina. Masno otisnuti sastojci sadrže alergene.", {"status": "Not Vegan", "warning": ""});
auditedLabelPairs.set("Erdnüsse geröstet und gesalzen\u000097% Erdnusskerne, Sonnenblumenöl, Speisesalz.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Asperges des sables des Landes IGP\u0000Asperges blanches Origine France Categorie 1 Calibre 16/22 mm", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Inca Kola\u0000Agua carbonatada, azúcar, ácido cítrico, benzoato de sodio, cafeína, saborizantes naturales y artificiales y tartrazina", {"status": "Vegan", "warning": "Natural or unspecified flavoring: source unspecified; check manufacturer if needed."});
auditedLabelPairs.set("Vanilla extract\u0000Invert sugar syrup, glucose syrup, water, vanilla extract. ✓ Suitable for Vegans", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Peanut Butter 100% Crunchy\u0000Peanuts (100%) (23% granulated). Contains naturally occurring sugars.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Arôme naturel de fleur d'oranger\u0000Eau, eau de fleur d'oranger,arôme naturel.", {"status": "Vegan", "warning": "Natural or unspecified flavoring: source unspecified; check manufacturer if needed."});
auditedLabelPairs.set("Organic Apple Sauce\u0000ORGANIC APPLES, ASCORBIC ACID (ΤΟ MAINTAIN COLOR)", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Kania Orégano Picado\u0000oregano rubbed (south america)", {"status": "Vegan", "warning": ""});

// Audit 261: individually reviewed full labels, separate from reusable grammar.
auditedLabelPairs.set("Organic Turkish Apricots Dried Fruit\u0000ORGANIC TURKISH APRICOTS.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("THOMPSON SEEDLESS RAISINS\u0000thompson raisins", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("organic creamy peanut butter\u0000ORGANIC VALENCIA PEANUTS", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("British Curled leaf parsley\u0000Curled leaf parsley", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Paprika Edelsüß gemahlen\u0000Paprika edelsüß gemahlen", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Oregano Kruidig & Aromatisch\u0000gedroogde oregano", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Relax Chamomile Blend\u0000Chamomile (Egypt), peppermint", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Lagg's, herbal tea, chamomile * mint\u0000Chamomile spearmint.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Salted Roasted Peanuts In The Shell\u0000SALTED ROASTED PEANUTS", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("WALNUTS HALVES & PIECES\u0000WALNUT HALVES AND PIECES.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Walnut Halves & Pieces\u0000RAW WALNUTS (USA)", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Organic Baby Ramaine\u0000ORGANIC BABY ROMAINE LEAVES", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("All Natural, Italian Farro\u0000Pre-cooked farro (spelt).", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Oregano leaves by tones\u0000OREGANO SWEET LEAF", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Roasted Virginia Jumbo Peanuts\u0000ROASTED IN-SHELL VIRGINIA PEANUTS", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Peanut butter\u0000Organic peanuts CONTAINS: PEANUTS", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Oregano leaves\u0000oregano leaves (only)", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Dried Apricots\u0000Apricots, sulphite", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Peanut butter\u0000(Dry roasted organic) Peanuts.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("PEANUT BUTTER\u0000100% (select) roasted peanuts", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Sunripe, Large Pecans\u0000Contents: pecans.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Wolff's, Cream Of Buckwheat, 100% All Natural Cereal\u0000100% certified buckwheat", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Wolff's, whole buckwheat groats\u0000100% pure buckwheat.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Tops, deluxe hazelnuts\u0000Hazelnuts (filberts)", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Organic Farro\u0000Organic pearled farro (spelt).", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Organic buckwheat groats\u0000Organic toasted buckwheat groats.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Chopped pecans\u0000PECANS. CONTAINS: TREE NUTS (PECANS)", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Purely Peppermint\u0000Organic Peppermint Leaf", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Organic raw, halves & pieces walnuts\u0000Organic unroasted walnuts.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Raw halves pecans\u0000Organic unroasted pecans.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Wegmans, organic sprouted walnuts\u0000Sprouted walnuts*.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Peanuts, Roasted Salted In Shell\u0000Peanuts, Roasted Salted In Shell", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Manasul international, chamomile-anise tea\u0000Chamomile flower, anise.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Raw peanuts blanched\u0000(Natural & Raw) Blanched Peanuts", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Tadin, Chamomile Tea\u0000Chamomile flower.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Manzanilla chamomile\u0000Chamomile flower.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Roasted Salted Pistachios\u0000Product contains: pistachios, salt.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Snak club, salted pistachios\u0000Product contains: pistachios, salt.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Salted Pistachios\u0000Product contains: pistachios, salt", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Snak club, raw almonds\u0000Product contains: almonds.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Sweet Vine Pitted Prunes\u0000Pitted Prunes 99%, Preservative 202", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Raw Walnut Halves and Pieces\u0000U.S. #1 grade walnuts", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Org Dry Roasted Peanuts\u0000ORG DRY ROASTED PEANUTS", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Flave!, Unsalted Pistachios\u0000Dry roasted pistachios kernels.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Tisane mélange de  menthe\u0000Peppermint and spearmint leaves.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Organic San Mateo Yerba Mate\u0000Organic yerba mate", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Products organic hazelnuts\u0000Organic hazelnuts (not roasted).", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Natural Hazelnuts\u0000Hazelnuts (filberts).", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Ahold, roasted unsalted pistachios\u0000Pistachios (dry roasted).", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Organic Shelled Hemp Seeds\u0000Raw, organic shelled hempseeds", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Red Barn, Chandler Walnuts\u0000Chandler walnuts", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Meijer, raw pumpkin seeds\u0000Pumpkin kernels.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Saffron Tea Saffron Fusion Chamomile\u0000Chamomile and saffron.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Prunes Pitted\u0000Prunes without pits", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Prunes Pitted\u0000Prunes without pits.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Organic Dried Apricots\u0000ORGANIC UNSULFURED PITTED APRICOTS.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Jewel osco, raw pumpkin kernels\u0000Pumpkin kernels.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Whole foods market, dry roasted unsalted in-shell pistachios\u0000Pistachio in-shell.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Whole foods market, dry roasted unsalted pistachio kernels\u0000Pistachio kernels.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Whole foods market, organic raw pecan halves\u0000Organic raw pecan halves.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Nature's place, organic walnuts\u0000Organic walnuts (not roasted).", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Farro Pearled Emmer & Spelt\u0000Farro (emmer, spelt)", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Carrington Tea, Caffeine Free Tea, Peppermint\u0000100% natural peppermint.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Pitted Prunes\u0000PITTED PRUNES, (DRIED PRUNES)", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Salted and baked Peanuts\u0000SALTED & BAKED PEANUTS", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Tuchten, Shelled Walnuts\u0000Walnuts, halves & pieces.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Raw, Fancy Pecans\u0000Pecans (product of usa).", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Sesame Seed Oil\u0000Sesame Seed Oil, Huile de sésame", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Valued naturals, raw pistachio kernels\u0000Raw shelled pistachios.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Walnut Light Halves\u0000Walnuts halves & pieces", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Amaz!n Prunes\u0000pitted prunes, preservative (202)", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Blanched Hazelnuts\u0000filberts (hazelnuts).", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("World food products, hazelnuts in shell\u0000In shell hazelnuts.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("100% Cacao Mint Dark Chocolate\u0000Cacao paste, Cacao butter, Peppermint", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Fairway, unsalted pistachios\u0000Dried roasted california pistachios.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Nature's garden, chopped walnuts\u0000Natural shelled chopped walnuts", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Nature's garden, chopped pecans\u0000Natural chopped pecans", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("The Original Coconut Peanut Butter\u0000PEANUTS, COCONUTS", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Organic Peppermint LeF\u0000Organic Peppermint leaf", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Runa, guayusa tea, mint\u0000Organic guayusa, organic peppermint.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Farro Piccolo\u0000Einkorn (Farro Piccolo)", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Deglet noor organic pitted dates\u0000DEGLET NOOR. ORGANIC PITTED DATES", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Organic Black Chia Seeds - Ground\u0000Organic chia (salvia hispanica).", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Oregon hazelnut\u0000Organic, raw hazelnuts", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Buckwheat Flakes\u0000Organic instant buckwheat flakes", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Organic Pecans\u0000Organic Pecans. CONTAINS: Pecans.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Paprika moulu BIO\u0000Paprika moulu biologique", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Paprika de hongrie\u0000Paprika de Hongrie", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Jus de raisin bio\u0000Jus de raisins rouges.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Farine de quinoa\u0000Farine de quinoa", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Umébosis\u0000Prunes umé, sel feuilles de shiso.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Buckwheat flakes\u0000pre-steamed whole buckwheat flakes", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("FARINE DE QUINOA EQUITABLE\u0000Farine de quinoa biologique", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("100% pur jus raisin biologique\u0000jus de raisins bio", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Jus de Raisins blancs\u0000jus de raisins* (demeter**), (100%)", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Farine de Sarrasin complète bio\u0000organic buckwheat not shelled", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Raisins de Corinthe\u0000100 % raisins de corinthe.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Huile de pépins de raisin 1l\u0000Huile de pépins de raisins", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Mini organic buckwheat cakes nature\u0000buckwheat* 99.5%, seasalt", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("PAPRIKA DOUX de Hongrie \"éco recharge COOK\" 40g*\u0000Paprika doux de hongrie", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Pruneaux\u0000Pruneaux, eau, conservateur: E200.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Pruneaux d'Agen très gros\u0000agen prunes", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Pruneaux D’Agen entiers\u0000Pruneaux", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("100 % Pur Jus Pasteurisé de Raisin Rouges\u0000Jus de raisins bio.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Raisin sec sultanine\u0000Raisins sec", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Pur jus de raisin\u0000Jus de raisins", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Huile de pépins de raisins\u0000Huile de pépins de raisins", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Farine de quinoa\u0000farine de quinoa", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Graine de chia\u0000Graines de chia (100%)", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Noix de pécan\u0000Noix de pecan (100%)", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Bio Zobene / Ovsene Pahuljice Sitne\u0000100% wholegrainoat flakes, organic", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Raisins de Corinthe\u0000Raisins de Corinthe", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Getrocknete Aprikosen\u0000apricots, antioxidant sulphur dioxide", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Marokkanische Minze\u0000Moroccan mint 90%, peppermint 10%", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Raisins blancs sans pépins\u0000Raisins blancs sans pépins.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Roasted Chana with skin\u0000Roasted chickpeas with skin", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Paprika Rosenscharf\u0000Paprika gemahlen 100%", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Kichererbsen\u0000chickpeas (dried)", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Paprika geräuchert gemahlen\u0000Paprika geräuchert", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Arachidi in guscio tostate\u0000peanuts in shell", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Paprika Rosenscharf\u0000Paprika gemahlen 100%.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Paprika Edelsüß\u0000Bio Paprika edelsüß 100%", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Erdnussmehl\u0000Ground defatted peanuts", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Paprika edelsüß, gemahlen\u0000Paprika edelsüß gemahlen", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Peppermint Leaves Pyramid Infusion Bags\u0000Peppermint Leaves 100%", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Farro perlato\u0000_grano farro_ perlato.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Cashew & Date Natural Bar\u000051% gehackte Cashewnüsse, 49% Datteln", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Paprika, gemahlen scharf\u0000Paprika gemahlen", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Rum raisins\u0000Raisins, 20% genuine Jamaica rum.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Erdnüsse in der Schale geröstet\u0000peanuts roasted in shell", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Paprika edelsüß gemelen\u0000Paprika edelsüß, gemahlen", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Oregano gerebelt\u0000Oregano gerebelt", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Crunchy Organic Peanut Butter with Seasalt\u0000Organic peanuts, seasalt", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Katas Kaledad Seedless Raisins\u0000California Dried Raisins", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Porridge Oats\u0000Wholegrain oatflakes", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Creamy Superfast Oats\u0000Mornflake OATFLAKES (100%)", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Porridge Oats\u0000OATFLAKES (100%)", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Wholegrain Traditional Oats\u0000mornflake oatflakes (100%)", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Mighty Oats Wholegrain Traditional Oats\u0000OATFLAKES (100%)", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Mighty Oats\u0000OATFLAKES (100%)", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Hot Smoked Paprika\u0000Paprika piquant", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Crunchy Peanut Butter\u0000Roasted peanuts (whole skin on) 100%", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Roasted Buckwheat\u0000Buckwheat* *100% Organically grown", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Sweet&Tart physalis\u0000Physalis", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Red Skin Peanuts.\u0000Red Skin Peanuts", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Organic Raw Hemp Seed Butter\u0000hempseeds* (81%), hempseedoil*.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Peanut butter\u0000100%  peanuts  (whole skin on)", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Organic Puffed Buckwheat (Gluten Free)\u0000Organic Puffed buckwheat 100%", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Peanut butter Crunchy\u0000Roasted Peanuts with Skin", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("peppermint & licorice herbal tea\u0000Peppermint leaf, liquorice root", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("peppermint & licorice\u0000peppermint 60%, licorice root 40%", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Organic Pepermint Tea\u0000Organic Peppermint leaves.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Chamomile\u0000100% Dried Chamomile\r\nORIGIN: Egypt", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Smooth Peanut Butter\u0000Roasted Whole Skin _Peanuts_ (100%)", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Raisin\u0000Raisins SANS PÉPINS", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Noix de cajou à tartiner\u0000trocken geröstete Cashewnüsse", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("WITTE DRUIVEN RAISINS BLANCS\u0000RAISINS BLANCS SANS PÉPINS 100%", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Paprika\u0000gedroogde paprika", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Raisins secs\u0000raisins secs huile de coton", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Chunky 100% Peanut Butter\u0000Toasted _peanuts_.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Peanut butter\u0000_PEANUTS_ (Arachis hypogaea) (100%).", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Peanut butter\u0000_Peanuts_ (Arachis) (100%).", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Sementes de Chia\u0000Sementes de Chia (Sálvia hispânica L)", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("So Good Peanut Butter Crunchy\u0000Roasted _peanuts_ (100% ).", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Oregano suszone\u0000liście oregano", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Paprika affumicata\u0000Paprika affumicata", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Arahide în coajă, coapte\u0000In-shell peanuts", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Freshly's organic oregano jar - 17 grammes\u0000Organic oregano (dried)", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Makea suippopaprika\u0000MAKEA SUIPPOPAPRIKA", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Crunchy Peanut Butter\u0000Peanuts (100%, non-EU)", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Smoked paprika powder\u0000100% luomu savutettu paprika", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Cashew nuts\u0000Tørrøstede cashewnøtter.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Cashewnøtter Ferdig Kutta u/Salt 180g Dln\u0000Cashewnøtter/-nötter/-nødder.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Det Glutenfrie Verksted Quinoamel 350g\u0000Sammalt quinoamel", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Santa Maria Pizzakrydder 16g\u0000Oregano, basilikum, merian.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Pizzakräuter 57g\u0000Oregano, basilikum, merian.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Paprika\u0000Paprika molida", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Paprika doux\u0000paprika soft, ground", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Oregano\u0000Oregano getrocknet", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Organic chamomile tea\u0000organic chamomile (Europe, Egypt)", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Mint Infusion\u0000peppermint (Europe, United States).", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Raisins sultanines\u0000raisins sultanines", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Farine de sarrasin\u0000organic buckwheat (china)", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Red plums\u0000Prunes rouges", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Yerba mate Serena\u0000Yerba mate ground leaves.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("La merced, yerba mate con palo tea\u0000Yerba mate.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Paprika Dolce\u0000PAPRIKA DOLCE ESSICCATA MACINATA.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Peanut butter\u0000toasted peanut", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Fiocchi di avena\u0000oatflakes", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Huile de pepins de raisins\u0000Huile de pépins de raisins.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("El avion, smoked hot peppika\u0000Smoked hot paprika.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Harina de quinoa\u0000Harina de quinoa 100%.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("La Chinata Smoked Paprika Sweet Powder\u0000smoked paprika sweet", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Dried Apricots\u0000Dried apricots, sulphure dioxide.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Paprika uzená\u0000Paprika uzená mletá", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Tadım Double-Roasted Yellow Chickpeas 180 g\u0000Double-roasted yellow chickpeas.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Kasha, roasted buckwheat\u0000Organic kasha (roasted buckwheat)", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Pecannoten\u0000Pecans* (100%). Of organic origin.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Paprikapoeder gerookt\u0000100% gerookte paprika", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Ongezouten cashewnoten\u000099% CASHEWNOOT, zonnebloemolie", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Spitzpaprika Mix\u0000Spitzpaprika (Paprika)", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Cashewnoten\u0000CASHEWNOTEN*, *=biologisch", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Pecans\u0000pecannoten.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Pasta with quinoa\u0000farine de blé/ Farine de Quinoa (10%)", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Quinoa Farine\u0000Farine de quinoa bio", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Ongebrande walnoten\u0000unsalted unroasted walnuts", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Wok Cambodjaans\u0000Paprika, peulen, gele wortel, taugé", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Bio Paprika Rood\u0000rode paprika.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Creative tea comapany, roast yerba mate tea\u0000Yerba mate.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Creative Tea Company, Green Yerba Mate Tea, Green\u0000Yerba mate.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Kabuli Chana\u0000Chickpeas (Kabuli Chana)", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Nutty Dates with Pistachios -13g\u0000Dates and Pistachios", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Nutraj Round Raisins 500g\u0000Raisins (Kishmish)", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Nutraj California Walnut Inshell 1kg\u0000Walnut Inshell", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Premium Afghani Seedless Black Raisins\u0000Afgani Seedless Black Raisins", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Wonderland California In-Shell Walnuts 1kg\u0000Walnuts (Whole)", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Black Raisins [Seedless]\u0000BLACK RAISINS [SEEDLESS]", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Farmley Broken Walnuts\u0000Walnut Kernels (Akhrot Giri)", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Farmley Premium Raisins\u0000Raisins (Kishmish)", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Roasted Pistachio\u0000PISTACHIO ROASTED & SALTED", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Kotanyi Paprika\u0000Paprika gemahlen, getrocknet", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Cashew Kerne\u0000Bio-Cashewkerne", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Paprikapulver Edelsüß\u0000Paprika gemahlen.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Dried Prunes Pitted\u0000Pitted Prunes, Preservative (202)", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Natural Crunchy Peanut Butter\u0000freshly roasted peanuts (100%)", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Hungarian Style Sweet Paprika\u0000Hungarian style sweet paprika.", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Australian pitted prunes\u0000PRUNES (99.9%), PRESERVATIVE (202).", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Turkish Apricots\u0000Certified Organic Turkish Apricots", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Pitted Prunes\u0000Pitted prunes, preservative (E202)", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Crunchy Peanut Butter\u0000Hi oleic _peanuts_ 100%", {"status": "Vegan", "warning": ""});
auditedLabelPairs.set("Crazy Jack Organic Soft Dried Apricots 200g\u0000Partially rehydrated organic dried apricots", {"status": "Vegan", "warning": ""});
// A plain dried-fruit recipe may have water restored during processing. Only
// fixed fruit identities and an entire one-ingredient declaration qualify.
function rehydratedFruit(row,n){
 const name=normalizedExact(String(row.name||''));
 const label=n.match(/^partially rehydrated (?:(?:organic|pitted|dried) )*(prunes|plums|dates|figs|apricots?)(?:\s*[,.-]?\s*(?:(?:antioxidant|preservative)\s*:?\s*)?(?:e202|e220|sulphur dioxide|sulfur dioxide)(?:\s*\(sul(?:ph|f)ites\))?|\s*,\s*preservative\s*\(sulphur dioxide\))?\.?$/iu);
 if(!label)return null;
 const fruit=label[1].replace(/apricot$/,'apricots');
 const alias=fruit==='plums'?'prunes|plums':fruit;
 if(!new RegExp('^(?:(?:so|organic|soft|perfectly|succulently|succulents|eating|pitted|dried|partially rehydrated) )*(?:'+alias+')$','iu').test(name))return null;
 return {status:'Vegan',reasons:['Complete declared ingredient list consists solely of identified plant or mineral ingredients.','Matching plain rehydrated dried-fruit identity and full declaration with only identified plant or mineral components.'],warnings:[]};
}
// A strictly matched one-component preparation, not an inference from product name.
// Both the *entire* declared label and the entire product identity must resolve to
// the same specific botanical food. No loose substring, partial percentage, unknown
// ingredient, flavoring, recipe, or animal context is accepted by this grammar.
const botanicalFamilies=[
 ['romaine','romaine(?: lettuce)?','(?: hearts?| heart leaves| salad hearts| leaves)?','(?:hearts of )?'],
 ['almond','almonds?','(?: kernels?| halves?| pieces?)?',''],
 ['walnut','walnuts?','(?: kernels?| halves?| halves and pieces| pieces| in shell)?',''],
 ['pecan','pecans?','(?: kernels?| halves?| pieces| halves and pieces)?',''],
 ['hazelnut','(?:hazelnuts?|filberts)','(?: kernels?| in shell)?',''],
 ['pistachio','pistachios?','(?: kernels?| in shell)?',''],
 ['cashew','cashews?|cashew nuts?|cashewnoten|cashewnötter','(?: kernels?)?',''],
 ['peanut','peanuts?','(?: in shell| with skin)?',''],
 ['pumpkin','pumpkin (?:seeds?|kernels?)','',''],
 ['chia','chia(?: seeds?)?','',''],
 ['hemp','hemp ?seeds?','',''],
 ['oats','oats?|oat ?flakes','',''],
 ['buckwheat','buckwheat','(?: groats?| kernels?| flakes)?',''],
 ['farro','farro','',''],
 ['physalis','physalis|cape gooseberr(?:y|ies)','',''],
 ['raisins','raisins?|sultanas?','',''],
 ['dates','dates?','',''],
 ['prunes','prunes?','',''],
 ['apricots','apricots?','',''],
 ['figs','figs?','',''],
 ['oregano','oregano','(?: leaves| leaf| flakes)?',''],
 ['parsley','parsley','(?: leaves| leaf| flakes)?',''],
 ['peppermint','peppermint','(?: leaves| leaf)?',''],
 ['chamomile','chamomile|camomile','(?: flowers?| leaves| leaf)?',''],
 ['yerba mate','yerba mate','(?: leaves| leaf)?',''],
 ['paprika','paprika','',''],
 ['quinoa','quinoa','',''],
 ['chickpeas','chickpeas?','',''],
 ['lentils','lentils?','','']
];
function plainBotanicalPart(raw,isName){
 let s=normalizedExact(raw).replace(/^100\s*%\s*/,'').replace(/\s*\(\s*100\s*%\s*\)$/,'').replace(/\s+100\s*%$/,'').trim();
 if(!isName)s=s.replace(/^product contains:\s*/,'');
 // Only explicit, harmless terminal qualifiers. Never remove arbitrary parentheticals.
 s=s.replace(/\s*\((?:raw|not roasted|dry roasted|dried|whole|usa|salvia hispanica)\)$/,'').trim();
 if(!s||/[\d%():;!?\[\]{}+&/]/.test(s))return null;
 s=s.replace(/in-shell/g,'in shell').replace(/dry-roasted/g,'dry roasted').replace(/whole-grain/g,'whole grain');
 const prep='(?:organic|bio|natural|pure|raw|unroasted|unsalted|dry roasted|roasted|sprouted|shelled|in shell|whole grain|wholegrain|whole|ground|dried|dehydrated|pitted|seedless|black|green|red|golden|white|baby|fresh|frozen|chopped|blanched|pearled|california|turkish|sweet|smoked|hot|soft|traditional|curled leaf|flat leaf)';
 for(const [id,core,suffix,lead] of botanicalFamilies){
  const extra=isName&&id==='peanut'?'(?: butter)?':isName&&['peppermint','chamomile','yerba mate'].includes(id)?'(?: herbal tea| tea| infusion| loose leaf| bags)?':'';
  if(new RegExp('^'+lead+'(?:'+prep+' )*(?:'+core+')'+suffix+'(?: '+prep+')*'+extra+'$','i').test(s))return id;
 }
 return null;
}
function plainBotanical(row,raw){
 if(/[<>]|\.\.\.|…/.test(raw)||!balanced(raw)||(/^product contains:/i.test(normalizedExact(raw))&&!/\b(?:raw|unsalted|plain)\b/i.test(row.name)))return null;
 const a=plainBotanicalPart(raw,false),b=plainBotanicalPart(row.name,true);
 if(!a||a!==b)return null;
 return {status:'Vegan',reasons:['Complete declared ingredient list consists solely of identified plant or mineral ingredients.','Exact plain botanical declaration and matching product identity.'],warnings:[]};
}
const extendedPlantTerms=new Set(["besan","chickpea flour","gram flour","semoule de blé dur","semola di grano duro","durum wheat flour","flaxseeds","psyllium husks","roasted chana","black seedless grapes","chestnuts","chia","fenugreek","kanel","basilic","kamille","rucola","cashewkerne","eplemost","appelsinjuice","estragon","carote","susan","volkorentarwemeel","hvedemel","solsikkeolie","gær","havsalt","hvedemaltmel","vand","æblejuice","sukker","citronsyre","rapsöl","rapsolja","kolsyrat vatten","socker","citronsyra","sitronsyre","kartoffeln","kartoffelmehl","kartoffelstärke","reismehl","tomatenmark","apfelpüree","weinessig","traubenmost","maltodextrin","hefeextrakt","speisesalz","kakaomasse","kakaobutter","kakaopulver","fettarmer kakao","fettarmes kakaopulver","stark entöltes kakaopulver","kokosnussextrakt","kokosmilch","dattelsirup","linsen","sonnenblumenöl","rapsöl","schwarze bohnen","modifizierte maisstärke","chilipulver","leinsamen","rosmarin","knoblauch","zwiebeln","pfeffer","paprikaextrakt","gewürze","gewürzextrakte","getrocknete tomaten","pimentón en polvo","ajo en polvo","cebolla en polvo","pimienta negra","cúrcuma","comino","hinojo","laurel","clavo","fenogreco","macis","semilla de mostaza","semilla de cilantro","ajo deshidratado","cebolla deshidratada","pimienta de cayena","pimienta de jamaica","concentrado de tomate","concentrado de avena","aceite alto oleico 100% de girasol","aceite de oliva extra virgen","aceite de maravilla","aceite vegetal de girasol alto oleico","harina de trigo","harina de trigo integral","harina de espelta","harina de arroz","harina de papa","almidón de papa","almidón de maíz","almidón modificado de maíz","aceite vegetal","sal marina","ácido acético","ácido cítrico","ácido sórbico","benzoato de sodio","carbonato de calcio","fosfato dipotásico","extracto de levadura","pasta de cacao","manteca de cacao","lecitina de soya","lecitina de girasol","proteína de arveja","proteína de arroz integral","proteína de chía","proteína de soya","cacao en polvo","semillas de chía","inulina","cloruro de sodio","extracto de stevia","aceite de girasol","jugo de limón","pommes de terre déshydratées","farine de riz","sirop de glucose","amidon transformé","concentré de tomate","purée de tomate","herbes de provence","huile de canola","huile de tournesol","jus de citron concentré","citrates de sodium","citrates de calcium","acide malique","farine de graines de caroube","extrait de pomme","protéines de féverole","protéines de soja","fruits","carottes","céleri","carottes déshydratées","levure","sésame","vinaigre de vin","raisin","riz brun","pois chiches cuits","petits pois","oignons grelots","farine di grano di farro","olio di girasole","fiocchi d'avena","semi di lino","semi di zucca","semi di sesamo","malto d'orzo","lievito di birra","farina di grano tenero","semola di grano duro","acido citrico","pomodoro","pomodori","acqua","sale","suiker","cacaomassa","cacaopoeder","zeezout","sojalecithine","appels","limoensap","knoflookpoeder","abrikozen","rietsuiker","geconcentreerd citroensap","vruchtenpectine","oignon","pois chiches","panais","betteraves","huile d'olive","sel"]);
function exactPlantPart(part){
 let s=part.trim().replace(/[.!。]+$/,'').trim().replace(/^\d+(?:[.,]\d+)?\s*%\s+/,'').replace(/\s*100\s*%$/,'').replace(/\s*\((?:preservative|antioxidant|conservateur|conservante)\)$/i,'').replace(/\s*\(\d+(?:[.,]\d+)?\s*%\)$/,'').trim();
 // Only preparation and provenance descriptors that do not add another ingredient.
 const plant=x=>exactPlant.has(x)||additionalExactPlants.has(x)||auditedPlantTerms.has(x)||reviewedMultilingualPlants.has(x)||extendedPlantTerms.has(x);
 // Preserve a known exact compound before removing a harmless preparation/provenance word.
 s=s.replace(/\s+(?:from organic agriculture|from certified organic agriculture|issu[e]?[s]? de l'agriculture biologique)$/i,'').trim();
 for(let n=0;n<8;n++){
  const candidate=s.replace(/\s+\d+(?:[.,]\d+)?\s*%$/,'').trim();
  if(plant(s)||plant(candidate))return true;
  const next=s.replace(/^(?:us[ -]grown|u\.s\. grown|british|english|scottish|welsh|organic|certified organic|certified 100\s*% organic|bio|fresh|frozen|quick frozen|dried|freeze[ -]dried|sun[ -]dried|dry roasted|roasted|raw|unsalted|whole grain|whole|ground|rolled|sliced|chopped|peeled|pitted|seedless|golden|blanched|unblanched|crushed|cut|steamed|cooked|red|green|yellow|wet)\s+/i,'').trim();
  if(next===s)return false;s=next;
 }
 return plant(s);
}
const animalExact=/^(?:(?:fresh|frozen|raw|cooked|boneless|skinless|organic|free range|free-range)\s+)*(?:eggs?|duck|tilapia|guinea fowl|mackerel|halibut|pollock|hake|sole|flounder|plaice|sea bass|seabass|sea bream|seabream|snapper|grouper|swordfish|catfish|carp|perch|pike|sardine|sardines|anchovy|anchovies|herring|eel|monkfish|mahi mahi|barramundi|arctic char|sturgeon|caviar|roe|scallop|scallops|mussel|mussels|clam|clams|oyster|oysters|squid|octopus|cuttlefish|crayfish|langoustine|abalone|urchin|sea urchin|frog|frog legs|alligator|bison|buffalo|elk|boar|pheasant|quail|partridge|pigeon|squab|duck breast|duck breasts|duck leg|duck legs|goose|goose breast|rabbit|rabbit meat|chicken breast|turkey breast|poultry|turkey|veal|beef|pork|lamb|venison|mutton|fish|salmon|tuna|cod|haddock|trout|shrimp|prawns?|lobster|crab|escalope de dinde|viande de dinde|viande de porc|viande de bœuf|viande de boeuf|viande de poulet|filet de poulet|filet de canard|magret de canard|pechuga de pato|pechuga de pollo|carne de cerdo|carne de res|carne de vacuno|hähnchenbrust|entenbrust|schweinefleisch|rindfleisch|putenbrust|petto di pollo|carne di maiale)(?:\s+\d+(?:[.,]\d+)?\s*%)?$/iu;

// Recognize the actual ingredient text, independently of legacy label_language="en".
// Every newly accepted plant list must be fully recognized. Unknown words, partial
// allergen notices, and damaged/non-ingredient text are not promoted to Vegan.
const multilingualPlantTerms=new Set((
 "vatten|socker|havremjölk|hydroxypropylmethylcellulose|huile de soja et/ou d\’arachide|huile de soja et/ou d\'arachide|lentilles|havregryn|krupica od durum pšenice|jus de cranberry à base de concentré|jus de canneberge concentré|jus de cranberry|canneberge|canneberges|cranberry|vitamine c|concentré de légume et fruit|carotte et cranberry|carotte|quinoa real roja|quinoa roja|dattes|dátiles|amandes|almendras|avena|cacao|huile de palme|sirop de glucose-fructose|farine de blé|pois|poivre|pommes bio|rhubarbe bio|rhubarbe|vinaigre de cidre|huile de tournesol|pomme de terre|sirop de glucose en poudre|graines de courges|graines de courge|graines de tournesol|graines de lin|witte kool|wortel|radijs|rode ui|rode kool|witte bonen|zwarte bonen|tarwebloem|tarwemeel|aardappelzetmeel|maïszetmeel|water|olie|olijfolie|koolzaadolie|citroenzuur|natuurlijk aroma|natürliches orangenaroma|orangensaft aus orangensaftkonzentrat|orangenextrakt|anderen natürlichen aromen|ascorbinsäure e300|citronensäure e330|johannisbrotkernmehl|beta-carotin|brauwasser|gerstenmalz|hopfen|weizenmehl|weizenvollkornmehl|vollkornweizenmehl|maisstärke|kartoffelstärke|reismehl|reisstärke|süßkartoffeln|weisse bohnen|weiße bohnen|pintobohnen|kichererbsen|rote linsen|gelbe linsen|haferflocken|hafermehl|gerstenmehl|dinkelmehl|roggenmehl|vollkornhafer|sonnenblumenkerne|kürbiskerne|leinsamen|mandeln|haselnüsse|cashewnüsse|erdnüsse|walnüsse|sesam|kokosraspeln|kakaomasse|kakaobutter|kakaopulver|schwarzer pfeffer|tellicherry pfeffer|natriumacetat|kaliumcitrat|kaliumcitrate|zitronensäure|milchsäure|glucono-delta-lacton|knoblauchpulver|zwiebelpulver|ingwer|nelken|thymian|schnittlauch|reisfasern|kaliumchlorid|rote beete|paprikapulver|chiliextrakt|rauchsalz|rauch|paprika rot|paprika gelb|paprika grün|passierte tomaten|reisgrieß|agavendicksaft|zitronensaftkonzentrat|zitronensaftpulver|dextrose|maltodextrin|hefeextrakt|zucker|speisesalz|meersalz|kartoffeln|rapsöl|sonnenblumenöl|olivenöl|pflanzenöl|wasser|kohlensäure|kohlendioxid|salz|flores|semillas de girasol|semillas de calabaza|semillas de lino|aceite de oliva|aceite de girasol|aceite de colza|aceite de palma|harina de maíz|harina de trigo integral|harina de avena|harina de arroz|arroz integral|avena integral|almidón de maíz|almidón de patata|azúcar de caña|azucar|sal yodada|sal marina|ajo|cebolla|especias|pimienta|pimentón|vinagre|garbanzos|lentejas|frijoles|nueces|cacahuetes|cacahuate|avellanas|almendras|dátiles|pasas|semillas de chía|semillas de sésamo|mąka pszenna|mąka żytnia|mąka ryżowa|mąka kukurydziana|woda|sól|cukier|olej rzepakowy|olej słonecznikowy|skrobia kukurydziana|skrobia ziemniaczana|marchew|ziemniaki|pomidory|cebula|czosnek|pieprz|ryż|płatki owsiane|soja|mąka z pszenicy durum|kasza manna|pszenica durum|pszenica|sok z cytryny|kwas cytrynowy|pektina|pektyna|guma guar|erytrytol|glikozydy stewiolowe|koncentrat marchwi|difosforany|trifosforany|lecytyna sojowa|sok jabłkowy|maliny|truskawki|borówki|jagody|gulrot|vann|søtpotet|durumhvetemel|kokt couscous|rapsolje|havre|sukker|potetstivelse|maisstivelse|hvetemel|glukose-fruktosesirup|glukosesirup|sirup|rålakris|ammoniumklorid|modifisert maisstivelse|modifisert potetstivelse|kokos|palmekjerne|solsikkeolje|byggmalt|maltet bygg|humle|karbondioksid|melkesyre|sitronsyre|havsalt|salt|brauwasser|orge|malt d'orge|malt d’orge|extrait de houblon|farine de froment|graisse végétale|amidon de froment|sirop de glucose|carbonates d'ammonium et de sodium|l-cystéine|acide malique|acide citrique|acide ascorbique|spiruline|carotte|pomme|citrouille|tomate|radis|carthame|tocopherols|ascorbique"
).split('|'));
// Exact animal ingredients in the supported label languages, not substrings of exemptions.
const multilingualAnimalTerms=new Set(("mleko|białka mleka|białko mleka|mleko w proszku|odtłuszczone mleko w proszku|serwatka|serwatka w proszku|jaja|jajka|białko jaja|żółtko jaja|żelatyna wieprzowa|żelatyna|miód|masło|twaróg|śmietana|yaourt entier aux ferments vivants|yaourt entier|yaourt|lait entier|lait écrémé|lait pasteurisé|poudre de lait|lactosérum|viande de poulet|viande de dinde|graisse de canard|carne de pavo|carne de pollo|carne de cerdo|carne de vacuno|leche entera|leche desnatada|leche en polvo|suero de leche|huevo|huevos|miel|kylling|kyllingkjøtt|melk|melkepulver|melkefett|skummetmelkpulver|egg|honning|svinekjøtt|storfekjøtt|koemelk|melkpoeder|weipoeder|roomboter|boter|eieren|honing|vollmilch|milchpulver|milchfett|süßmolkenpulver|magermilchpulver|kuhmilch|hähnchenfleisch|schweinefleisch|rindfleisch|gelatine|honig|quark|frischkäse|joghurt").split('|'));

/* v16: exact translated ingredients and recognized additive descriptions.
   Only declared components are accepted; no substring animal matching. */
for(const term of ("agua|agua carbonatada|malta de cebada|extracto de lúpulo|harina de trigo|niacina|hierro|sulfato ferroso|tiamina|riboflavina|ácido cítrico|eritritol|citrato de sodio|cafeína|sorbato de potasio|benzoato de sodio|sucralosa|glucuronolactona|ácido ascórbico|vitamina c|acesulfame k|niacinamida|vitamina b3|cloruro de sodio|inositol|colorante caramelo|extracto de semilla de guaraná|maltodextrina|vitamina b2|piridoxina hcl|vitamina b6|cianocobalamina|vitamina b12|orangensaftkonzentrat|citronensäure|ascorbinsäure|natürliches orangenaroma mit anderen natürlichen aromen|mycoprotéine|farine|blé|maïs|huile de colza|amidon|protéines végétales|semoule de blé|épices|vinaigre d'alcool|levure|vitamine b12|sel de mer|sucre de canne|eau gazéifiée|eau gazéifiee|eau carbonatée|farine de riz|amidon de maïs|amidon de pomme de terre|amidon modifié de maïs|extrait de levure|vinaigre de vin|jus de citron concentré|jus d'orange concentré|sirop de glucose|sel marin|kristallzucker|rohrohrzucker|apfelsaftkonzentrat|glukosesirup|glukose-fruktose-sirup|fruktose|saccharose|malzextrakt|natriumcitrat|kaliumsorbat|natriumbenzoat|backpulver|natriumhydrogencarbonat|kochs alz|kochsalz|apfelsäure|calciumcarbonat|erbsenprotein|erbsenproteinisolat|brauner-reis-protein|xanthan|sucralose|pectin|pektin|gellan|gomme de guar|gomme xanthane|gomme arabique|farine de graines de caroube|extrait de pomme").split("|"))multilingualPlantTerms.add(term);
for(const term of ("magermilch|milchprotein|milcheiweiß|rahm|sahne|butterreinfett|molkenpulver|molkenprotein|molke|süßmolke|kondensmilch|lait|protéines de lait|protéine de lait|poudre de lactosérum|crème de lait|beurre laitier|beurre concentré|œuf entier|poudre d'œuf|poudre d'œufs|blanc d'œuf|jaune d'œuf|jambon de porc|jambon|leche|proteína de leche|proteínas de leche|leche descremada|leche desnatada en polvo|suero lácteo|grasa láctea|mantequilla|clara de huevo|yema de huevo|queso|gelatina|yoghurtpulver|melkeprotein|mysepulver|vasslepulver|vallepulver|skjellakk|shellack|išrūgų milteliai iš pieno|pieno baltymai|sūrio milteliai iš pieno").split("|"))multilingualAnimalTerms.add(term);

for(const term of ("farine de maïs|farine de lentilles noires|amidon|amidon de blé|farine de blé malté|gluten de blé|huile d'olive vierge extra|huile d'olive extra vierge|protéines de soja|psyllium|hydroxypropylméthylcellulose|acide tartrique|pommes de terre déshydratées|huiles végétales|tournesol|sel de guérande|petits pois très fins|carottes rondelles|sirop de sucre caramélisé|acide carbonique|caféine|extrait de maté|sucre|jus de fruits à base de concentrés|ananas|mangue|extrait de paprika|niacine b3|farine|seigle|levain de seigle déshydraté et désactivé|levure en poudre|rocou|melocotón|azúcar|maní|carbonato de calcio|vitamina b1|tiamina|jengibre|almidon de arroz|almidón de arroz|tomatillos|cebollas|jalapeño|cilantro|sal de mar|jugo de lima|comino|orégano|maíz desgerminado|aceite de maravilla|fibra de lupino|harina|gluten|almidón|cacao en polvo|almidón modificado de maíz|harina de arroz extruida|dextrosa|pirofosfato ácido de sodio|bicarbonato de sodio|goma xanthana|aceite vegetal de maravilla|almendra laminada|manteca de cacao|pasta de cacao|lecitina de soja|chocolate negro|xylit|weizenprotein|weizenstärke|palmfett|weizenhalm|kartoffel|flohsamenschalen|erbsenstärke|natriummetabisulfit|kräuter|sellerie|sojabohnen|modifizierte stärke|stärke|joghurtkulturen|kichererbsen|erdnuss|weisskohl|weißkohl|weizenmehl|fettarmes kakaopulver|ammoniumcarbonate|natriumcarbonate|gomme d'acacia|ammoniumkarbonat|appel|suiker|ascorbinezuur|extra vierge olijfolie|voda|jemne mletý koreň konjaka|kullsyreholdig vann|kolsyrat vatten|aspartam|acesulfam k|e150d|e202|e211|e220|e224|e228|e296|e300|e330|e331|e334|e338|e353|e414|e415|e440|e460|e464|e500|e503|e621|sulfur dioxide|sulphur dioxide|sulphites|added as a preservative|watermelon|cantaloupe|honeydew|pears|strawberries|guava|mint tops|camomile flower|rose hips|linden flower|rose flower|calcium carbonate").split("|"))multilingualPlantTerms.add(term);
for(const term of ("pienas|pieno baltymai|maito|maitoproteiini|pastöroitu maito|maitojauhe|susu bubuk|susu sapi|polotučně mléko|mléko|sušené mléko|frischei|milcheiweißkonzentrat|milchproteinkonzentrat|schlagsahne|magerquark|sahnepulver|butterfett|laktose|molkenfett|hühnereiweiß|hühnereiklar|hühnereigelb|vollmilchpulver|ejemplo|susu|ไข่ไก่|นมโค|เวย์โปรตีน|mleko krowie|śmietanka pasteryzowana|koncentrat białek mleka|ryba-filety śledziowe|κρέας κοτόπουλου|πρωτεΐνη γάλακτος|σκόνη αυγού|μέλι").split("|"))if(term!=="ejemplo")multilingualAnimalTerms.add(term);
for(const term of ["lait de coco","lait d'amande","lait d'avoine","lait de soja","lait de riz","boisson d'avoine","boisson de soja","beurre de cacao","beurre de cacahuète","crème de coco","leche de coco","leche de almendras","leche de avena","leche de soja","manteca de cacao","kokosmilch","hafermilch","mandelmilch","sojamilch","kakaobutter","kokosnötmjölk","kokosmelk"])multilingualPlantTerms.add(term);
for(const term of ["myse","geitemyse","geitemelk","geitmelk","pasteurisert geitemelk","pasteurisert geitmelk","pasteurisert melk","pasteurisert fløte","pasteurisert geitefløte","kremfløte","helmelk","fløte","naturlig honning","pasteuriseret mælk","mælkeprotein","fløde","hønseæg","rømme","svinekjøtt","oksekød","kalvekød","kyllingekød"])multilingualAnimalTerms.add(term);
for(const term of ["plant-derived gelling agent","milchsäure","kwas mlekowy","acide lactique","mliječna kiselina","mlečna kiselina","cukr","voda","pitná voda","sůl","jedlá sůl","rostlinný olej","kyselina citronová","pflanzliches fett","palm"])multilingualPlantTerms.add(term);
const multiGroups=/^(?:acidifiants?|correcteur[s]? d.acidité|antioxydants?|antioxidants?|colorants?|stabilisants?|gélifiants?|épaississants?|denrées alimentaires colorantes|concentré de légume et fruit|säuerungsmittel|säureregulator|antioxidationsmittel|farbstoffe?|stabilisator|verdickungsmittel|gewürzzubereitung|gewürze|rauchsalz|acidulantes?|acidificantes?|regulador(?:es)? de acidez|antioxidantes?|colorantes?|estabilizantes?|espesantes?|substancje słodzące|substancje zagęszczające|regulatory kwasowości|barwniki|fortykningsmiddel|surhetsregulerende middel|emulgator|emulgatore|emulgatoren|emulsificante|emulsionante|emulgatorer|konservierungsstoff|konservierungsstoffe|backtriebmittel|geliermittel|süßungsmittel|stabilisatoren|acidulante|regulador kyslosti|agent levant|agent de conservation|vitamines|vitaminas|anti - oxidant|antioxidant|voedingszuur|surhetsregulerende middel|fargestoff|søtstoff|färbende lebensmittel|eau|natürliche aromaer)$/iu;
const multiAmbiguous=new Map([["l-cystéine","L-cysteine"],["l-cysteine","L-cysteine"],["tocopherols","Tocopherols"],["tocophérols","Tocopherols"],["glycérol","Glycerol"],["glicerina","Glycerin"],["mono - et diglycérides","Mono- and diglycerides"],["mono- und diglyceride","Mono- and diglycerides"],["mono - og diglycerider av fettsyrer","Mono- and diglycerides"],["natürliches aroma","Natural flavor"],["natürliche aromen","Natural flavor"],["arôme","Unspecified flavor"],["arômes","Unspecified flavor"],["aroma","Unspecified flavor"],["aromen","Unspecified flavor"]]);
for(const [term,label] of [["mono - und diglyceride von speisefettsäuren","Mono- and diglycerides"],["mono-und diglyceride von speisefettsäuren","Mono- and diglycerides"],["mono- und diglyceride von speisefettsäuren","Mono- and diglycerides"],["e471","Mono- and diglycerides"],["e472","Fatty-acid ester source"],["mono et diglycérides","Mono- and diglycerides"],["arôme de vanille","Flavoring"],["arôme naturel d'ananas avec autres arômes naturels","Natural flavor"],["aroma naturale","Natural flavor"],["arômes naturels","Natural flavor"],["wittetruffelaroma","Flavoring"],["natürliche aromaer","Natural flavor"],["vitamine d","Vitamin D"],["vitamin d","Vitamin D"],["joghurtkulturen","Culture medium source"],["natürliches orangenaroma mit anderen natürlichen aromen","Natural flavor"],["arômes naturels","Natural flavor"],["aromas naturales","Natural flavor"],["sabores naturales","Natural flavor"],["taurina","Taurine"],["l-carnitina l-tartrato","L-carnitine"],["stéarate de magnésium","Magnesium stearate"],["vitamine b12","Vitamin B12"],["vitamina b12","Vitamin B12"],["cianocobalamina","Vitamin B12"]])multiAmbiguous.set(term,label);
// Complete ingredient vocabulary for beverage and other food labels. Unknown
// words, missing components and damaged wrappers still fail the exact parser.
for(const term of ["acerolasaftkonzentrat", "acesulfam k", "acesulfame de potássio", "acesulfame k", "acesulfame potassium", "acesulfame-k", "acesulfamo de potasio", "acesulfamo k", "acide ascorbique", "acide citrique", "acide lactique", "acide malique", "acide phosphorique", "acido ascorbico", "acido citrico", "acido fosforico", "acido malico", "acqua", "acqua addizionata con anidride carbonica", "acqua filtrata", "acqua gassata", "acqua minerale naturale", "acucar", "acésulfame k", "acésulfame-k", "agua", "agua carbonatada", "agua filtrada", "agua gaseificada", "agua gasificada", "agua mineral", "agua purificada", "ammoniumsulfit-zuckerkulör", "ammonsulfit-zuckerkulör", "anidride carbonica", "antocianinas", "apfelsaft", "apfelsaft aus apfelsaftkonzentrat", "apfelsaftkonzentrat", "appelsinjuice", "appelsinjuice fra konsentrat", "appelsinråsaft fra konsentrat", "apple juice concentrate", "apple juice from concentrate", "arabic gum", "aroma caffeina", "aroma chinin", "aroma koffein", "arroz", "arôme caféine", "ascorbic acid", "ascorbinsyre", "askorbinsyre", "aspartam", "aspartame", "aspartamo", "azúcar", "azúcar de caña", "azúcar de caña orgánica", "açúcar", "barley malt", "benzoate de sodium", "benzoato de sodio", "benzoato de sódio", "benzoato di sodio", "beta-caroteno", "beta-carotin", "betacaroteno", "black tea extract", "brauwasser", "byggmalt", "cafeina", "cafeína", "caffeina", "caffeine", "caféine", "caramel ammoniacal", "caramel au sulfite d'ammonium", "caramel color", "caramel colour", "caramel e150d", "caramello solfito-ammoniacale", "caramelo i", "caramelo i-puro", "caramelo iv", "carbon dioxide", "carbonated spring water", "carbonated water", "cebada malteada", "chinin", "ciclamato de sodio", "ciclamato de sódio", "ciclamato di sodio", "ciclamato sódico", "citrate de sodium", "citrates de sodium", "citrati di sodio", "citrato de potasio", "citrato de sódio", "citrato di sodio", "citrato tripotássico", "citrato trisódico", "citratos de sodio", "citric acid", "citronjuice", "citronsyra", "citronsyre", "citrus pectin", "colorante caramelo iv", "coltura di kombucha", "corante caramelo iv", "cultivo de kombucha", "cultivos de kombucha", "cyclamate de sodium", "dioxyde de carbone", "dióxido de carbono", "eau", "eau carbonatée", "eau de source", "eau filtrée", "eau gazéifiee", "eau gazéifiée", "eau minérale naturelle", "eau minérale naturelle gazéifiée", "eau pétillante", "eplejuice fra konsentrat", "eplesyre", "eritritol", "eritrítol", "estevia", "estratto di luppolo", "estratto di tè", "estratto di tè nero", "estratto di tè verde", "extracto de lúpulo", "extracto de nuez de cola", "extracto de té negro", "extracto de té verde", "extrait de café", "extrait de houblon", "extrait de thé noir", "extrait de thé vert", "extrato de lúpulo", "extrato de noz de cola", "filtered water", "fleur d'hibiscus bio", "fosforsyre", "fructosa", "fructose", "fruit and vegetable juice", "fruktose", "fruttosio", "gas carbónico", "gerstenmalz", "gerstenmalzextrakt", "gjær", "glicose", "glucosa", "glucose-fructose syrup", "glucosio", "glucósidos de esteviol", "glukose", "goma acacia", "goma arabica", "goma arábica", "goma arábiga", "gomma arabica", "gomma d'acacia", "gomma di guar", "grape juice concentrate", "grape juice from concentrate", "green tea extract", "grüner mateextrakt", "gum acacia", "gum arabic", "hefe", "high fructose corn syrup", "hop extract", "hopfenextrakt", "hops", "houblon", "humle", "humleekstrakt", "humleextrakt", "hvetemalt", "infuso di ibisco", "infuso di tè verde matcha", "jarabe de glucosa", "jugo concentrado de frambuesa", "jugo concentrado de limón", "jugo concentrado de manzana", "jugo de fruta", "jugo de limón", "jugo de manzana", "jugo de manzana orgánica", "jugo de naranja", "jugo de naranja concentrado", "jus biologiques concentrés", "jus d'orange", "jus d'orange à base de concentré", "jus de cerise", "jus de citron", "jus de citron à base de concentré", "jus de fruits concentrés", "jus de grenade", "jus de pomme", "jus de pomme à base de concentré", "jäst", "kaliumsorbat", "karbondioksid", "karottensaft", "karottensaftkonzentrat", "koffein", "kohlendioxid", "kohlensäure", "kohlensäurewasser", "kolsyra", "kolsyrat vatten", "kornmalt", "kullsyre", "kullsyreholdig mineralvann", "kullsyreholdig vann", "lemon juice concentrate", "lemon juice from concentrate", "lievito", "luppolo", "lupulo", "lúpulo", "magnesiumoxid", "mais", "malic acid", "malt d'orge", "malt de blé", "malta de cebada", "malted barley", "malted wheat", "malto d'orzo", "malto di frumento", "malz", "mango", "mango juice concentrate", "mango juice from concentrate", "mangosaftkonzentrat", "maíz", "mela", "menthe bio", "milho", "mineralvann", "mineralwasser", "monokaliumphosphat", "natriumbenzoat", "natriumcarbonate", "natriumchlorid", "natriumcitrat", "natriumcitrate", "natriumhydrogenkarbonat", "natriumsitrat", "naturlig mineralvann", "natürliches mineralwasser", "orange juice concentrate", "orange juice from concentrate", "orangensaft", "orangensaft aus konzentrat", "orangensaftkonzentrat", "orge malté", "orge maltée", "papaya", "peach juice from concentrate", "pectin", "pfirsichsaft aus pfirsichsaftkonzentrat", "phosphoric acid", "phosphorsäure", "polpa de acerola", "polpa de cajá", "polpa de fruta", "polpa de goiaba", "polpa de manga", "polpa de maracujá", "polpa de maçã", "polpa de pêssego", "polpa de uva", "pomme", "potassium benzoate", "potassium phosphate", "potassium sorbate", "purea di mela", "purea di pesca", "purified water", "quinine", "quinino", "raspberry juice from concentrate", "sacarosa", "sacarose", "saccarosio", "saccharose", "schwarztee-extrakt", "sciroppo di glucosio", "sitronjuice fra konsentrat", "sitronsyre", "socker", "sodium benzoate", "sodium citrate", "sodium metabisulfite", "sodium metabisulphite", "sorbate de potassium", "sorbato de potasio", "sorbato de potássio", "sorbato di potassio", "sorbato potásico", "spring water", "steviol glycosides", "steviol glycosides from stevia", "strawberry juice from concentrate", "succhi di frutta da concentrato", "succo concentrato di limone", "succo di arancia da concentrato", "succo di carota da concentrato", "succo di frutta da concentrato", "succo di limone", "succo di limone da concentrato", "succo di mela da concentrato", "succo di pesca da concentrato", "succo di zenzero", "suco de limao", "suco de limão", "suco de morango", "suco de pêssego", "sucralose", "sucralosio", "sucre de canne bio", "sucrose", "sugar", "sukker", "sukralos", "sukralose", "sulphite ammonia caramel", "sumo de cereja", "sumo de limão", "sumo e polpa limão", "tartaric acid", "te verde", "tee-extrakt", "tomatlykopen", "trisodium citrate", "té de jazmín", "té negro", "té negro orgánico", "té verde", "té verde orgánico", "uva bianca", "vann", "vitamin c", "vitamina c", "wasser", "weizenmalz", "wheat malt", "xarope de glicose", "yeast", "zitronensaft", "zitronensaftkonzentrat", "zitronensäure", "zucchero", "zucchero di canna", "zumo de fruta", "zumo de limón", "zumo de limón a partir de concentrado", "zumo de manzana", "zumo de manzana a partir de concentrado", "zumo de naranja", "zumo de naranja a partir de concentrado", "zumo de naranja con pulpa", "ácido ascorbico", "ácido ascórbico", "ácido citrico", "ácido cítrico", "ácido fosfórico", "ácido málico", "ácido tartárico", "água", "água carbonatada", "água filtrada", "água gaseificada", "água mineral", "äpfelsäure", "äppelsyra", "æblejuice", "æblesyre"])multilingualPlantTerms.add(term);
for(const term of ["kohlensaure", "citronen-säure", "zitronen-säure", "guarkernmehl", "hibiskus extrakt", "hibiskusextrakt", "steviolglycoside", "steviolglykoside", "maltet bygg", "maltet hvete", "malta de trigo", "vitamin b6", "vitamin b2", "vitamin b1", "vitamine b6", "vitamine b2", "vitamine b1", "vitamina b6", "vitamina b2", "vitamina b1", "b6", "b2", "b1", "niacine", "niacin", "ácido pantoténico", "acide pantothénique", "pantothensäure", "acido pantotenico", "pyridoxine", "riboflavin", "riboflavina", "beta-apo-8'-carotenal", "e160e", "goma de acacia", "caramelo solfito-amoniacal", "caramelo sulfito-amoniacal", "glucósidos de esteviol", "acido citrico", "acido ascorbico", "cafeina", "benzoato de sodio e211", "sorbato de potasio e202", "canneberges", "grenade", "cerise", "épinards", "limón", "limone", "lime", "limetta", "mela", "carota", "arancia", "pêche", "pesca", "melocotón", "pomme", "orange", "peach", "raspberry", "passionfruit", "berry", "mandarina", "fraise", "fresas", "arandano", "arándano", "jugo concentrado de arandano", "pomelo", "citron", "sucre de canne", "extracto de ginseng", "estratto di panax ginseng", "te negro", "te verde", "vitamina c", "vitamina b3", "vitamina b5", "panthenol", "acide pantothenique", "carbonato de magnesio", "carbonato de sodio", "carbonato di magnesio", "magnesium carbonate", "sodium bicarbonate", "dextrosa", "saccharin", "saccharine", "sorbitol", "maíz", "mais", "sodium chloride", "sodium phosphate", "potassium citrate", "citric acid", "malto d’orzo", "suco de laranja", "suco de maçã", "suco de uva", "acerola", "menthe", "mûres", "grape", "blackcurrant", "carrot", "maltodextrin", "maltodextrine", "maltodestrina"])multilingualPlantTerms.add(term);
for(const term of ["levain de seigle dévitalisé déshydraté","sel de guérande","gluten de blé"])multilingualPlantTerms.add(term);
const beverageRole=/^(?:acidifiants?|correcteurs? d.acidité|colorants?|édulcorants?|conservateurs?|aromatisants?|acides?|agents? de conservation|säuerungsmittel|säureregulatoren?|antioxidationsmittel|farbstoffe?|konservierungsstoffe?|süßungsmittel|stabilisatoren?|acidulantes?|acidificantes?|correctores? de acidez|reguladores? de acidez|edulcorantes?|conservadores?|conservantes?|corantes?|antioxidantes?|estabilizantes?|acidificante|antiossidante|antiossidanti|stabilizzante|correttori? di acidità|correttore di acidità|coloranti?|edulcoranti?|conservanti?|stabilizzanti?|surhetsregulerende midler?|konserveringsmidler?|fargestoffer?|søtstoffer?|syrer?|syror|surhetsreglerande medel|sötningsmedel|syreregulatorer?|acid|acidity regulators?|acids|colou?rs?|sweeteners?|preservatives?|stabilisers?|antioxidants?|coloring|colouring)$/iu;
const beverageAmbiguous=new Map([
 ['taurine','Taurine'],['taurina','Taurine'],['taurin','Taurine'],['l-carnitine','L-carnitine'],['l-carnitina','L-carnitine'],['vitamin e','Vitamin E source'],['vitamina e','Vitamin E source'],['vitamine e','Vitamin E source'],['glycerol ester of wood rosin','Glycerol ester source'],['glycerol ester of rosin','Glycerol ester source'],['glycerol esters of wood rosins','Glycerol ester source'],['e445','Glycerol ester source'],['e 445','Glycerol ester source'],['e-445','Glycerol ester source'],['arômes naturels','Natural flavor'],['arôme naturel','Natural flavor'],['aroma natural','Natural flavor'],['aromas naturais','Natural flavor'],['aromas naturales','Natural flavor'],['aromi','Unspecified flavor'],['aromi naturali','Natural flavor'],['aroma naturale','Natural flavor'],['naturlig aroma','Natural flavor'],['naturliga aromer','Natural flavor'],['naturlige aromaer','Natural flavor'],['aromatisante','Unspecified flavor'],['aromatizante','Unspecified flavor'],['aromatizantes naturales y artificiales','Natural or artificial flavor'],['saborizantes naturales','Natural flavor'],['saborizante artificial','Artificial flavor'],['natural and artificial flavor','Natural or artificial flavor'],['natural and artificial flavors','Natural or artificial flavor'],['flavourings','Unspecified flavor'],['flavorings','Unspecified flavor'],['natürliches apfelaroma','Natural flavor'],['aromaer','Unspecified flavor'],['aroma','Unspecified flavor'],['arôme','Unspecified flavor'],['arômes','Unspecified flavor'],['aroma naturale di zenzero','Natural flavor'],['aroma naturale di arancia','Natural flavor'],['aroma naturale di peperone','Natural flavor'],['aroma naturale di fragola','Natural flavor'],['aromi naturali di agrumi','Natural flavor'],['aromi naturali di limone e limetta','Natural flavor'],['naturliga citronaromer','Natural flavor'],['naturliga limearomer','Natural flavor'],['naturel aroma','Natural flavor'],['natural flavourings','Natural flavor'],['natural flavorings','Natural flavor'],['flavours','Unspecified flavor'],['flavors','Unspecified flavor'],['b12','Vitamin B12 source'],['vitamina b12','Vitamin B12 source'],['vitamin b12','Vitamin B12 source'],['vitamine b12','Vitamin B12 source'],['vitamin d3','Vitamin D3 source'],['vitamine d3','Vitamin D3 source'],['vitamina d3','Vitamin D3 source'],['d-alpha-tocopherol acetate','Vitamin E source'],['alpha-tocopherol','Vitamin E source'],['tocopherol','Vitamin E source'],['e160e','Colorant source'],["beta-apo-8'-carotenal",'Colorant source']]);
for(const [term,label] of beverageAmbiguous)multiAmbiguous.set(term,label);
// Only specifically identified additives, never an arbitrary E-number.
const exactBeverageAdditives=new Set(['e150a','e150b','e150c','e150d','e200','e202','e210','e211','e212','e242','e260','e270','e296','e300','e330','e331','e332','e333','e334','e338','e339','e340','e341','e414','e415','e440','e500','e501','e950','e951','e952','e954','e955','e960','e968','e160d','e162','e163']);


// v29: reviewed exact ingredient components in international label text. The
// normal multilingual parser still requires a complete formula for Vegan.
const v29AnimalTerms=new Set("hovädzie mäso|hovädzieho mäsa|bravčové mäso|kuracie mäso|kabeljauw|kabeljauwfilet|rinderhackfleisch|rinder-fond|rinderfond|rahmjoghurt|melkeiwit|magere melk|volle melk|halfvolle melk|sovány tejpor|teljes tejpor|tejszínpor|tejsavópor|tejzsír|laktóz|tejsavó|tejpor|sertéshús|marhahús|csirkehús|hydrolisiertes kollagen|hydrolysiertes kollagen|foie gras de canard|sardines à l'huile|filet de cabillaud|cabillaud|mahi-mahi|mahi-mahi (coryphaena hippurus)|helmjölk|skummjölk|mjölk|mjölkfett|grädde|ägg|smör|honning|hönsägg|nötkött|fläskkött|kycklingkött|mælkeprodukter|sød mælk|sødmælk|tejföl|túró|kolbász|manteca de cerdo|geitenmelk|schapenmelk|karnemelk|melkbestanddelen|melkvet|wei-eiwit|kabeljauwfilets|rundergehakt|varkensvlees|rundvlees|kippenvlees|filete de merluza|filete de bacalao|tonijn|makreel".split("|"));
for (const term of v29AnimalTerms)multilingualAnimalTerms.add(term);
for (const term of ("vinaigre|sucre cristal|poires|pommes|cannelle|pectine|alginate de sodium|farine intégrale de trigo|harina integral de trigo|aceite de oliva virgen extra|granos de sésamo|levadura|masa madre inactiva|trigo|centeno|carbonato de calcio|ácido ascórbico|jugo de manzana|avena integral|maní|bicarbonato de sodio|almendras tostadas|pasas morenas|aceite vegetal de girasol|puré de manzana|pulpa de frambuesa|pulpa de piña|pectina de fruta|jugo de manzana concentrado|plátano maduro|palma|ripe plantain|vegetable oil (palm)|polpa di pomodoro|purea di pomodoro|pomodori secchi|ceci|ceci cotti|olio di oliva|concentrato di pomodoro|crema di sesamo|succo di limone concentrato|spezie|zucchero di canna grezzo|basilico|estratto di paprica|erbe aromatiche|kokoscreme|kokosnussfruchtfleisch|kokoswasser|modifizierte stärke|calciumcitrate|säuerungskulturen|pflanzliche öle und fette|sonnenblumen|palm|leinsamen|raps|essig|carotin|kidneybohnen|paprika gemahlen|knoblauch|trinkwasser|süßkartoffeln|roter paprika|tomaten|zwiebeln|zuckermais|tomatenmark|kolsyrat vatten|apelsinjuice från koncentrat|surhetsreglerande medel|naturlig apelsinarom|andra naturliga aromer|aspartam|acidity regulator|kolsyrat mineralvatten|socker|salt|citronsyra|sojalecitin|solroslecitin|sojaolja|palmolja|rapsolja|solrosolja|havregryn|havremjöl|vetemjöl|rågmjöl|majsstärkelse|potatisstärkelse|majsmjöl|maltodextrin|natriumkarbonat|kaliumsorbat|natriumbensoat|pektin|xantangummi|guarkärnmjöl|gezoete gedroogde cranberry's|cranberry's|walnoten|cashewnoten|amandelen|zonnebloemolie|tarwebloem|gezoete cranberry's|gezoete veenbessen|rozijnen|gedroogde rozijnen|gedroogde abrikozen|appelstroop|glucose-fructosestroop|geraffineerde rapsolie|rafineeritud rapsiõli|jedlá soľ|jodičnan draselný|čierne korenie|sušená zelenina|červená repa|mąka z pszenicy miękkiej typ 00|oliwa z oliwek z pierwszego tłoczenia|sól morska jodowana|sól morska|jodan potasu|skrobia kukurydziana|wodorowęglan sodu|difosforan disodowy|proszek do pieczenia|kakaóvaj|cukor|kakaópor|kakaómassza|napraforgóolaj|só|víz|búzaliszt|kukoricakeményítő|rizsliszt|szőlőcukor|citromsav|pektin|lecitinek (szójából)|vaníliakivonat|kokosvatten|kokosmjölk|havremælk|mandelmælk|sojamælk|kakaosmör|kokosmelk|knoflook|uien|paprikapoeder|tomatenpuree|zwarte peper|zeezout|zout|rode linzen|kikkererwten|suiker|water|raapzaadolie|olijfolie|witte rijst|bruine rijst|aardappelen|maïszetmeel|citroenzuur|natriumbicarbonaat").split("|"))multilingualPlantTerms.add(term);
for (const [term,label] of [["arôme","Flavoring"],["enzimas","Enzymes"],["lecithine","Lecithin"],["lecithinen","Lecithin"],["arom","Flavoring"],["aromer","Flavoring"],["aromen","Flavoring"],["aroma","Flavoring"],["naturlig apelsinarom med andra naturliga aromer","Natural flavor"],["esteres monoacetil diacetil tartáricos de monoglicéridos y diglicéridos de ácidos grasos","Fatty-acid ester source"]])multiAmbiguous.set(term,label);

function splitMulti(s){
 const out=[];let depth=0,start=0;
 for(let i=0;i<s.length;i++){const ch=s[i];if(ch==='(')depth++;else if(ch===')')depth--;else if(!depth&&(/[;,•·]/.test(ch)||ch==='.'&&!/\d/.test(s[i-1]||'')&&/\s/.test(s[i+1]||'')||ch==='-'&&/\s/.test(s[i-1]||'')&&/\s/.test(s[i+1]||''))){out.push(s.slice(start,i).trim());start=i+1;}}
 out.push(s.slice(start).trim());return out;
}

function completeSingleMultilingual(row,source){
 const value=source.trim().replace(/^\d+(?:\.\d+)?\s*%\s*/,'').replace(/\s*\(\s*\d+(?:\.\d+)?\s*%\s*\)\s*$/,'').replace(/\s*\d+(?:\.\d+)?\s*%\s*$/,'').trim();
 // A lone ingredient below 100% is a visibly partial formula. A lone word may be
 // an allergen or component, even when it translates correctly.
 if([...source.matchAll(/(\d+(?:\.\d+)?)\s*%/g)].some(m=>Number(m[1])!==100))return false;
 const name=normalizedExact(row.name).replace(/['’]/g,"'"), term=value.replace(/['’]/g,"'");
 if(name===term&&name.length>2)return true;
 // Exact reviewed identity aliases from the production post-run audit.
 const aliases=new Set([
  "finvalsede havregryn|havregryn","paccheri|krupica od durum pšenice","avena mash integral|avena integral","bio italienisches natives olivenöl extra|olivenöl","black dates arabian|dates (wet dates)","cranberry canneberge|canneberges","geraspte kokos|kokos","graine de courge|graines de courges","graines de lin doré|graines de lin","hazelnuts unsalted|haselnüsse","laarmans tabwe bloem 224 shift|tarwebloem","nudeln fusilli|hartweizengrieß (weizenmehl)","orange|orangensaft aus orangensaftkonzentrat","organic pitted prunes|organic pitted prunes (dried prunes)","orzo tostato solubile|orge","pitted prunes|pitted prunes (dried plums)","purely made dry roasted unsalted peanuts|dry roasted peanuts (dry roasted blanched peanuts)","rapeseed oil|rapsolje","sirup lys 500g eldorado|sirup","spaghetti|mąka z pszenicy durum","stekeolje økologisk 500ml helios|solsikkeolje","sunflower seeds|graines de tournesol","tahina sesame paste|sesam","ulei|olivenöl","weizenmehl type 1050|weizenmehl","whole jeera (cumin)|whole jeera (cumin)"
 ]);
 return aliases.has(name+'|'+term);
}

function multilingualComplete(row,text,advisory){
 // Reject unsupported declaration/advisory markers instead of dropping text.
 if(!text||text.length>1800||/[{}\[\]<>]|\\[rn]|\.\.\.|…|\b(?:allergènes|allergeny|allergens?|contient|contains|contiene|enthält|bevat|zawiera|inneholder|indholder|may contain|peut contenir|kann enthalten|kann spuren|może zawierać|může obsahovat|môže obsahovať|free from|without|sans|sin|senza|ohne|zonder|bez|uten|fri for|sans traces|kan spår|kan indeholde|kan inneholde|kan innehålla|nyomokban|tartalmazhat|lahko vsebuje|può contenere|pode conter|pode conter vestígios|trazas|sporen|śladowe ilości|traces|allergie|allergenen|allergia|allergen|não contém|non contiene|ne contient pas|contains no|nicht enthalten)\b/iu.test(text))return null;
 const source=(advisory?text.replace(/[,;.-]\s*$/,''):text).replace(/\banti\s+-\s+oxidationsmittel\b/gi,'antioxidationsmittel').replace(/\s+:/g,':').replace(/\bmono\s+-\s+und\s+diglyceride\b/gi,'mono-und diglyceride').replace(/(\d),(\d)(?=\d*\s*%)/g,'$1.$2').replace(/(\d)\s*%/g,'$1%').replace(/[.!。]+$/,'').trim();
 if(!balanced(source))return null;
 const warnings=new Set();let foreign=false, animal=false;
 function token(str,depth=0){
  if(depth>5)return false;
  let s=str.trim().replace(/^\d+(?:\.\d+)?\s*%\s*/,'').replace(/\s*\(\s*\d+(?:\.\d+)?\s*%\s*\)\s*$/,'').replace(/\s*\d+(?:\.\d+)?\s*%\s*$/,'').trim();
  if(!s)return false;
  const exactCode=s.replace(/^e[ -]?(\d{3,4}[a-z]?)$/i,'e$1');
  if(exactBeverageAdditives.has(exactCode)){foreign=true;return true;}
  // Country-of-origin qualifier is not an unknown subingredient, only when exact animal term and exact country.
  const origin=s.match(/^(.+?)\s*\((schweiz|deutschland|österreich|frankreich|italien|spanien|suisse|france|espagne|italie|alemania|españa|chile|suomi)\)$/iu);
  if(origin&&multilingualAnimalTerms.has(origin[1].trim())){animal=true;foreign=true;return true;}
  // A known additive-role prefix may be separated by whitespace rather than a colon.
  const role=s.match(/^(säuerungsmittel|antioxidationsmittel|stabilisator|verdickungsmittel|emulgator|farbstoff|säureregulator|konservierungsstoff|acidifiant|antioxydant|stabilisant|colorant|acidulante|acidificante|antioxidante|estabilizante|colorante)\s+(.+)$/iu);
  if(role&&!multilingualPlantTerms.has(s)&&!multilingualAnimalTerms.has(s)&&!multiAmbiguous.has(s)){foreign=true;return token(role[2],depth+1);}
  // Parenthetical composition is accepted only with a recognized base/group and every subingredient recognized.
  const par=s.match(/^([^()]+?)\s*\((.+)\)$/s);
  if(par){const prefix=par[1].trim().replace(/\s*\d+(?:\.\d+)?\s*%\s*$/,'').trim();if(!multiGroups.test(prefix)&&!beverageRole.test(prefix)&&!multilingualPlantTerms.has(prefix)&&!exactPlantPart(prefix))return false;foreign=true;return splitMulti(par[2]).every(x=>token(x,depth+1));}
  const colon=s.match(/^([^:]+):\s*(.+)$/s);if(colon){if(!multiGroups.test(colon[1].trim())&&!beverageRole.test(colon[1].trim()))return false;foreign=true;return token(colon[2],depth+1);}
  if(multilingualAnimalTerms.has(s)){animal=true;foreign=true;return true;}
  if(multiAmbiguous.has(s)||unspecifiedFlavor.test(s)){warnings.add((multiAmbiguous.get(s)||'Natural or unspecified flavoring')+': source unspecified; check manufacturer if needed.');foreign=true;return true;}
  if(multilingualPlantTerms.has(s)){foreign=true;return true;}
  // Role + named component, e.g. preservative potassium sorbate. Only a
  // recognized role and a fully parsed remainder can pass.
  const spaceRole=s.match(/^(.+?)\s+(.+)$/u);
  if(spaceRole){
   for(let i=s.indexOf(' ');i>0;i=s.indexOf(' ',i+1)){const prefix=s.slice(0,i);if(beverageRole.test(prefix)){foreign=true;return token(s.slice(i+1),depth+1);}}
  }
  // Conjunctions are separators only if BOTH complete components are recognized.
  const joined=s.split(/\s+(?:and|und|et|y|e|og|och)\s+/iu);
  if(joined.length>1&&joined.length<6)return joined.every(x=>token(x,depth+1));
  return exactPlantPart(s);
 }
 const parts=splitMulti(source);
 if(parts.length===0||parts.some(x=>!x))return null;
 // A list of isolated functional additives is not the complete formulation
 // of a prepared product. Caffeine + taurine alone, for example, is not an
 // energy drink ingredient panel. Never infer the missing base.
 const additiveOnly=s=>{const t=s.trim().replace(/^\d+(?:\.\d+)?\s*%\s*/,'').replace(/\s*\(\s*\d+(?:\.\d+)?\s*%\s*\)\s*$/,'').replace(/\s*\d+(?:\.\d+)?\s*%\s*$/,'').trim();
  return multiAmbiguous.has(t)||exactBeverageAdditives.has(t.replace(/^e[ -]?(\d{3,4}[a-z]?)$/i,'e$1'))||/^(?:caffeine|cafe[ií]na|caféine|koffein|caffeina|taurine|taurina|taurin|vitamin(?:e|a)?\s+[a-z0-9]+|niacin(?:e|a)?|riboflavin(?:a)?|citric acid|acide citrique|ácido cítrico|acido citrico|citronensäure|zitronensäure|sitronsyre|citronsyra|aspartame?|aspartamo|acesulfam(?:e|o)?\s*k|sucralos[eao]|sucralosio|benzoate de sodium|sodium benzoate|potassium sorbate|sorbate de potassium|sorbato de potasio|carbon dioxide|dioxyde de carbone|kohlensäure|anidride carbonica)$/iu.test(t);
 };
 if(parts.every(additiveOnly))return null;
 const ok=parts.map(x=>token(x));
 // Unknown terms do not invalidate an otherwise unambiguous declared direct animal ingredient;
 // do not treat fragments of an unknown compound or precautionary notice as animal evidence.
 if(animal&&foreign)return {status:'Not Vegan',reasons:['Explicit animal-derived ingredient identified from the declared label.','Exact multilingual ingredient identification.'],warnings:[]};
 if(!foreign||!ok.every(Boolean)||parts.every(x=>multiAmbiguous.has(x)||unspecifiedFlavor.test(x)||/^sul(?:ph|f)ites?$/i.test(x))||vvUntrustedFoodIssue(row.name,String(row.ingredients||'')))return null;
 if(parts.length===1&&!completeSingleMultilingual(row,source))return {status:'Needs Verification',reasons:['Only a single ingredient/component was identified; confirm the full formula and exact product identity.'],warnings:[]};
 if(advisory)warnings.add('Precautionary cross-contact statement present; does not change vegan status.');
 return {status:'Vegan',reasons:[warnings.size&&[...warnings].some(x=>x.includes('source unspecified'))?'Complete declared ingredient list contains identified plant or mineral ingredients and unspecified-origin flavorings only.':'Complete declared ingredient list consists solely of identified plant or mineral ingredients.','Exact multilingual parsing; every declared ingredient identified.'],warnings:[...warnings]};
}


// Normalize only mismatched bracket glyphs when *every* opening bracket already has
// a closing bracket in the correct nesting position. Never invent a missing word,
// separator, bracket or ingredient. Preserve the original evidence and its hash.
function repairBracketGlyphs(raw){
 const stack=[];let out='',repairs=0;
 for(const c of raw){
  if("([{".includes(c)){stack.push(c);out+=c;}
  else if(")]}".includes(c)){if(!stack.length)return null;const want=")]}"["([{".indexOf(stack.pop())];out+=want;if(want!==c)repairs++;}
  else out+=c;
 }
 return stack.length||!repairs?null:out;
}
function explicitlyListedAnimal(raw){
 const boundary=/(?<![\p{L}\p{N}])(?:may\s+(?:also\s+)?contain(?!\s+\d+(?:[.,]\d+)?\s*%\s+or\s+less\s+of\s*:?)|might contain|could contain|may include|may have traces|traces?\s+of|cross[- ]contact|cross[- ]contamination|shared\s+(?:equipment|facility)|manufactured\s+in|processed\s+in|allerg(?:y|en)\s+(?:advice|information|warning)|free\s+from|does\s+not\s+contain|contains\s+no|no\s+(?:animal\s+ingredients|milk|dairy|eggs?|fish|gelati[en]e?|whey|honey)|without|peut contenir|peuvent contenir|puede contener|pueden contener|kann spuren|kann enthalten|può contenere|pode conter|kan inneholde|kan indeholde|kan innehålla|kan sporen|może zawierać|može sadržavati|moze sadrzavati|võib sisaldada|může obsahovat|môže obsahovať|lahko vsebuje|tartalmazhat|sadrži tragove|kan spår|sporen van|traces? de|trazas? de|uten|uden|utan|fri for|sans|sin|senza|ohne|bez|zonder|nie zawiera|ne contient pas|non contiene)(?![\p{L}\p{N}])/iu.exec(raw);
 const value=(boundary?raw.slice(0,boundary.index):raw).toLowerCase();
 // Exact separate declared ingredients, never a substring of a plant-based or flavor claim.
 // This is decisive positive animal evidence, not a claim that the remainder is complete.
 const seafood=/(?:^|[,;(\[])\s*(?:(?:ingredients?|ingredient list)\s*:\s*)?(?:(?:wild[- ]caught|farmed|fresh|frozen|alaskan|alaska|atlantic|pacific|norwegian|wild)\s+){0,2}(?:catfish|tilapia|halibut|salmon|trout|herring|anchovies|anchovy|sardines|cod|pollock|mackerel|haddock|sole|flounder|bass|swordfish|tuna|shrimp|prawns|crab|lobster|scallops|oysters|clams|mussels|octopus|squid)(?:\s+(?:fillets?|fish|flesh|meat|pieces|chunks|steaks?|loins?))?\s*(?:\((?:wild|wild caught|farmed|alaska|usa|canada)\)\s*)?(?:\d+(?:[.,]\d+)?\s*%)?\s*(?=[,;.)\]]|$)/iu;
 const animal=/(?:^|[,;(\[])\s*(?:(?:ingredients?|ingredient list)\s*:\s*)?(?:(?:dried|pasteuri[sz]ed|cultured|reconstituted|unsalted|salted|sweetened|organic|fresh)\s+){0,2}(?:(?:whole|skimmed|skim|nonfat|non-fat|low-fat|full fat|condensed)\s+)?(?:milk powder|milk solids|milkfat|milk fat|milk protein(?: concentrate| isolate)?|whey(?: powder| protein(?: concentrate| isolate)?| permeate(?: powder)?)?|casein|caseinate|buttermilk powder|butterfat|egg whites?|egg yolks?|egg powder|whole eggs?|powdered eggs?|gelati[en]e?|shellac|beeswax|honey|lard|tallow|pork|beef|chicken breast|chicken meat|poultry meat|turkey meat|bacon|fish oil|fish meal|fishmeal|krill oil)(?:\s*\((?:from )?(?:milk|egg|eggs|cow milk|beef|pork)\))?\s*(?:\d+(?:[.,]\d+)?\s*%)?\s*(?=[,;.)\]]|$)/iu;
 const nordic=/(?:^|[,;(:\[])\s*(?:(?:ingredienser|ingredients?)\s*:\s*)?(?:\d+(?:[.,]\d+)?\s*%\s*)?(?:myse(?:pulver)?|geitemyse|geitemelk|geitmelk|pasteurisert (?:geitemelk|geitmelk|geitefløte|melk|fløte)|pasteuriseret mælk|kremfløte|helmelk(?:spulver|pulver)?|skummetmelkpulver|melkefett|fløte|mælkeprotein(?:er|flager)?|mælke-\/melkeprotein(?:er)?|mjölk-\/melke-\/mælkeprotein(?:er)?|mjölk-\/melkeprotein(?:er)?|melkeprotein(?:er)?|naturlig honning|hønseæg|svinekjøtt|oksekød|kalvekød|kyllingekød)(?:\s*\d+(?:[.,]\d+)?\s*%(?:\s*fett)?)?\s*(?=[,;.(\)\]]|$)/iu;
 // Exact continental-European ingredients, including a bounded nested component.
 // A precaution, "free from" statement, plant substitute or longer plant word
 // must not be converted into deliberate animal evidence.
 const continental=/(?:^|[,;(\[]|(?:zutaten|ingredients?|ingrédients|ingredientes|ingredienti|sastojci|składniki|složení|zloženie|sestavine)\s*:)\s*(?:\d+(?:[.,]\d+)?\s*%\s*)?(?:schweinefleisch|schweine\s*-\s*und rindfleisch|rindfleisch|schweinespeck|schweinedarm|hähnchenbrustfleisch|hähnchenfleisch|putenfleisch|rinderfleischfett|hühnervollei|hühnervolleipulver|hühnereigelb|hühnereiweiß|vollei|vollmilch(?:\s*-\s*|\s*)pulver|magermilch(?:\s*-\s*|\s*)pulver|vollmilch|rohmilch|heumilch|käsereimilch|ziegenmilchfrischkäse|ziegenmilch|kuhmilch|milchzucker|milcheiweiß(?:erzeugnis|konzentrat)?|milchprotein(?:konzentrat)?|molkenpulver|süßmolkenpulver|molke|butterreinfett|kondensmilch|sahnepulver|speck|tierisches lab|lait (?:entier|écrémé|pasteurisé|de vache|de chèvre)(?: en poudre)?|poudre de lait|lactosérum|protéines? de lait|viande de (?:porc|b[oœ]uf|poulet|dinde)|blanc d'œuf|jaune d'œuf|œuf entier|leche (?:entera|desnatada|en polvo|de vaca|condensada)|proteínas? de leche|suero lácteo|carne de (?:cerdo|pollo|vacuno|res|pavo)|clara de huevo|yema de huevo|latte (?:intero|scremato|in polvere|di vacca)|siero di latte|carne di (?:suino|pollo|bovino|tacchino)|pollo separata meccanicamente|merluzzo d'alaska in filetti|mleko (?:odtłuszczone|pasteryzowane|w proszku|krowie)|zagęszczona serwatka|serwatka(?: w proszku)?|podpuszczka cielęca|filety ze śledzia atlantyckiego|żelatyna(?: wieprzowa)?|sladka sirotka v prahu|posneto mleko v prahu|slatka surutka u prahu|pavlaka u prahu|sir u prahu|mleko v prahu|pasterizirano mlijeko|sušené mléko|mléko v prášku|syrovátka(?: v prášku)?|želatina|šelak|gelatina|gélatine|mælkeprotein|melkeprotein|weipoeder|melkpoeder|magere melkpoeder|volle melkpoeder|kippenei|eigeel)(?:\s+(?:gegart|gekocht|gebakken|gebrochen|pasteurisiert|z\.t\. fein zerkleinert))?(?:\s*\d+(?:[.,]\d+)?\s*%)?\s*(?!\(\s*(?:pflanzlich|vegetal|vegetale|végétal|plant[- ]based|vegan|rostlinn[áý]|roślinna|synthetic)(?![\p{L}\p{N}]))(?=[,;.(\)\]]|$)/iu;
 // A second explicit component vocabulary for common international cuts and seafood.
 // A whole component must be named, not a flavor, substitute, or precaution.
 const translatedCuts=/(?:^|[,;\[(]|(?:ingredients?|ingrédients|ingredientes|ingredienti|zutaten|ingredienser|ingrediente)\s*:)\s*(?:\d+(?:[.,]\d+)?\s*%\s*)?(?:lomo de cerdo|jam[oó]n de cerdo|carne de cerdo|carne de porco|carne bovina|carne su[ií]na|carne de vit[ăa](?: black angus)?|carne di manzo|prosciutto cotto|prosciutto crudo|jambon cuit|viande bovine|gambas cuites|saumon atlantique|filets? de saumon|thon albacore|thon listao|lachs|lachsfilet|hähnchenbrustfilet|schweinefilet|merluzzo d'alaska in filetti|pollo separata meccanicamente|buffalo(?: meat)?|bison(?: meat)?|(?:boneless\s+skinless\s+|ground\s+|cooked\s+|fresh\s+)?(?:chicken|turkey|duck|goose|venison|elk|lamb|veal|beef|pork)(?:\s+(?:breast|thighs?|meat|pieces|fillets?|loin)(?:\s+meat)?(?:\s+with rib meat)?)?)(?:\s*\((?:crustacés|poisson|fish|crustaceans|fisch|salmo salar)\))?\s*(?:\d+(?:[.,]\d+)?\s*%)?\s*(?!\(\s*(?:pflanzlich|vegetal|plant[- ]based|vegan|synthetic)(?![\p{L}\p{N}]))(?=[,;.)\]]|$)/iu;
 // A named flavor alone is not proof of the actual animal component. Do not
 // treat a flavor-only parenthetical as a newly recognized cut; explicit
 // ingredient or contains declarations remain intact.
 const cutText=value.replace(/(?<![\p{L}\p{N}])(?:natural\s+|artificial\s+)?(?:flavou?rs?|flavou?ring|aromas?|arômes?)\s*\(\s*(?:chicken|beef|pork|turkey|duck|goose|venison|elk|bison|buffalo|lamb|veal)\s*\)/giu,'unspecified flavor');
 return seafood.test(value)||animal.test(value)||nordic.test(value)||continental.test(value)||translatedCuts.test(cutText);
}
// A fruit-specific juice name and a contradictory single/different fruit
// label may indicate an incorrect barcode attachment. Do not use that evidence.
function juiceIdentityIssue(row,raw){
 const name=normalizedExact(row.name).normalize('NFD').replace(/\p{M}/gu,'');
 if(!/(?<![\p{L}])(?:juice|jugo|zumo|succo|suco|jus|saft)(?![\p{L}])/iu.test(name)&&!/(?:apfelsaft|orangensaft|traubensaft|zitronensaft|mangosaft)/iu.test(name))return false;
 const fruitPatterns=[/\b(?:apple|apples|manzana|manzanas|pomme|pommes|mela|mele|maca|apfel|apfelsaft|eple)\b/iu,/\b(?:orange|oranges|naranja|naranjas|laranja|laranjas|arancia|arance|orangensaft|appelsin)\b/iu,/\b(?:mango|mangos|mangue|mangues|mangosaft)\b/iu,/\b(?:lemon|lemons|limon|limones|limone|limoni|limao|citron|citrons|zitronensaft|sitron)\b/iu,/\b(?:peach|peaches|melocoton|durazno|peche|pesca|pessego|pfirsichsaft)\b/iu,/\b(?:pineapple|ananas|pina|abacaxi)\b/iu,/\b(?:grape|grapes|uva|uvas|raisin|raisins|traubensaft)\b/iu,/\b(?:strawberry|strawberries|fraise|fraises|fresa|fresas|fragola|morango|erdbeere)\b/iu];
 const label=normalizedExact(raw).normalize('NFD').replace(/\p{M}/gu,'');
 const named=fruitPatterns.map(p=>p.test(name)),declared=fruitPatterns.map(p=>p.test(label));
 return named.some(Boolean)&&declared.some(Boolean)&&!named.some((f,i)=>f&&declared[i]);
}
export function screen(row){
 const raw=String(row.ingredients||''),n=normalizedExact(raw);
 // HTML-entity quote markers and a complete organic attribution sentence
 // immediately followed by a precaution are formatting, not ingredients.
 const attributionBeforeNotice=/(?:^|[.\r\n])\s*\*{0,3}\s*(?:ingrédients issus de l['’]agriculture biologique|ingrédients provenant de l['’]agriculture biologique|da agricoltura biologica|de agricultura ecológica|aus kontrolliert biologischem anbau|van biologische oorsprong)\.\s*(?=[_*]*(?:peut contenir|peuvent contenir|puede contener|kann spuren|può contenere|pode conter|may contain)(?![\p{L}\p{N}]))/iu;
 if(!category(row.name)&&(!row.product_type||row.product_type==='food')&&(attributionBeforeNotice.test(raw)||/&quot;/i.test(raw))){
  const formatted=raw.replace(attributionBeforeNotice,'. ').replace(/&quot;/gi,'');
  if(formatted!==raw){const evaluated=screen({...row,ingredients:formatted});
   if(evaluated.status!=='Needs Verification'||attributionBeforeNotice.test(raw))return {...evaluated,reasons:[...evaluated.reasons,'Exact organic-origin attribution or HTML quote escaping normalized without removing ingredients.']};
  }
 }
 // Exact terminal organic-origin attribution is metadata, not a second
 // ingredient declaration. Leaving it in a foreign precaution panel made
 // milk/egg cross-contact look intentional. Preserve the original source.
 const provenance=raw.match(/(?:\r?\n|\.\s*)\s*\*{0,3}\s*(?:ingrédients issus de l['’]agriculture biologique|ingrédients provenant de l['’]agriculture biologique|da agricoltura biologica|de agricultura ecológica|aus kontrolliert biologischem anbau|van biologische oorsprong)\.?\s*$/iu);
 if(provenance&&provenance.index>0&&!category(row.name)&&(!row.product_type||row.product_type==='food')){
  const evaluated=screen({...row,ingredients:raw.slice(0,provenance.index).trim()});
  if(evaluated.status!=='Needs Verification'||catalogAdvisory.test(raw.slice(0,provenance.index)))return {...evaluated,reasons:[...evaluated.reasons,'Only exact terminal organic-origin attribution excluded from ingredient parsing.']};
 }
 let current=baseScreen(row);
 // Exact top-level animal components in foreign labels must override a
 // permissive English fallback. Never use words inside an advisory or
 // a plant-qualified / unknown nested compound as positive evidence.
 if(current.status!=='Not Vegan'&&!category(row.name)&&(!row.product_type||row.product_type==='food')){
  const notice=catalogAdvisory.exec(n);
  const intentional=notice?n.slice(0,notice.index).replace(/[.;,\s]+$/,''):n;
  if(balanced(intentional)&&!vvUntrustedFoodIssue(row.name,raw)){
   const terms=splitMulti(intentional).map(x=>x.replace(/^\s*\d+(?:[.,]\d+)?\s*%\s*/,'').replace(/\s+(?:\d+(?:[.,]\d+)?\s*%)\s*$/,'').trim());
   if(terms.some(x=>v29AnimalTerms.has(x)))return {status:'Not Vegan',reasons:['Exact intentional animal ingredient identified in the multilingual label.'],warnings:notice?['Precautionary cross-contact statement present; does not change vegan status.']:[]};
  }
 }
 // Explicit Swedish dairy ingredients must be recognized before a precaution,
 // even where the translated advisory contains a relative "innehåller" clause.
 if(current.status!=='Not Vegan'&&!category(row.name)&&(!row.product_type||row.product_type==='food')){
  const boundary=catalogAdvisory.exec(n),intentional=boundary?n.slice(0,boundary.index):n;
  if(/(?:^|[,;(])\s*(?:växtbaserad|växtbaserat|växtbaserade|syntetisk|vegansk|vegan)\s+(?:mjölkprotein(?:er)?|helmjölkspulver|skummjölkspulver|vasslepulver)\s*(?=[,;.)\](:]|$)/iu.test(intentional))return {status:'Needs Verification',reasons:['Conflicting or unusual plant-origin qualification of a Swedish dairy ingredient; verify exact current label.'],warnings:boundary?['Precautionary cross-contact statement present; does not change vegan status.']:[]};
  const explicit=/(?:^|[,;(])\s*(?:mjölkprotein(?:er)?|helmjölkspulver|skummjölkspulver|vasslepulver)\s*(?=[,;.)\](:]|$)/iu.test(intentional);
  if(explicit&&balanced(raw)&&!vvUntrustedFoodIssue(row.name,raw)&&!/(?<![\p{L}\p{N}])(?:vegan|vegansk|växtbaserad|växtbaserat|växtbaserade|syntetisk|plant[- ]based|animal[- ]free)(?![\p{L}\p{N}])/iu.test(intentional))return {status:'Not Vegan',reasons:['Explicit Swedish milk protein or milk/whey powder declared as an intentional ingredient.'],warnings:boundary?['Precautionary cross-contact statement present; does not change vegan status.']:[]};
 }

 if(!category(row.name)&&(!row.product_type||row.product_type==='food')&&juiceIdentityIssue(row,raw))return {status:'Needs Verification',reasons:['Named fruit juice and declared fruit ingredients conflict; confirm the exact barcode and package label.'],warnings:[]};
 if(current.status==='Vegan'){
  const badCodes=[...n.matchAll(/(?<![\p{L}\p{N}])e[ -]?[2-9]\d{3,}(?![\p{L}\p{N}])/giu)];
  // A fully named additive is sufficient evidence even if its redundant
  // printed code was misread. Do not guess an unnamed malformed code.
  const unconfirmed=badCodes.some(m=>!/(?:sodium carbonate|pectin|carbonate de sodium|pectine)\s*\(?\s*$/iu.test(n.slice(Math.max(0,m.index-80),m.index)));
  if(unconfirmed)return {status:'Needs Verification',reasons:['Unrecognized or damaged ingredient additive code; confirm the exact package label.'],warnings:[]};
 }
 // An unreadable multi-language panel may interleave two precautionary statements
 // and another declaration. An animal word in that damaged text is not positive
 // evidence unless the first intentional panel itself has a decisive ingredient.
 const firstNotice=catalogAdvisory.exec(n);
 if(firstNotice&&firstNotice.index===0&&!category(row.name)&&(!row.product_type||row.product_type==='food')){
  const tail=n.slice(firstNotice[0].length);
  const declaration=/(?<![\p{L}\p{N}])(?:ingredients?|ingrédients|ingredientes|ingredienti|zutaten|sastojci|składniki|složení|zloženie|sestavine|összetevők)\s*[:：]/iu.exec(tail);
  if(declaration&&catalogAdvisory.test(tail.slice(declaration.index+declaration[0].length))&&!explicitlyListedAnimal(tail.slice(declaration.index+declaration[0].length)))return {status:'Needs Verification',reasons:['Incomplete or conflicting multilingual ingredient and precautionary panels require exact package review.'],warnings:['Precautionary cross-contact statement present; does not change vegan status.']};
 }
 if(current.status==='Not Vegan'&&firstNotice&&!balanced(raw)&&!category(row.name)&&(!row.product_type||row.product_type==='food')){
  const after=n.slice(firstNotice.index+firstNotice[0].length);
  if(catalogDeclaration.test(after)&&catalogAdvisory.test(after)&&!explicitlyListedAnimal(n.slice(0,firstNotice.index)))return {status:'Needs Verification',reasons:['Incomplete or conflicting multilingual ingredient and precautionary panels require exact package review.'],warnings:['Precautionary cross-contact statement present; does not change vegan status.']};
 }


 // A full ingredient declaration after a precaution is not part of the
 // precaution. Never discard a later intentional panel; direct animal evidence
 // in that panel is decisive if the source identity itself is trustworthy.
 if(firstNotice&&!category(row.name)&&(!row.product_type||row.product_type==='food')){
  const tail=n.slice(firstNotice.index+firstNotice[0].length);
  const nextDeclaration=/(?<![\p{L}\p{N}])(?:ingredients?|ingrédients|ingredientes|ingredienti|zutaten|sastojci|składniki|složení|zloženie|sestavine|összetevők)\s*[:：]/iu.exec(tail);
  if(nextDeclaration){
   const later=tail.slice(nextDeclaration.index+nextDeclaration[0].length);
   if(balanced(raw)&&explicitlyListedAnimal(later)&&!vvUntrustedFoodIssue(row.name,raw))return {status:'Not Vegan',reasons:['Explicit animal-derived component listed in an intentional ingredient declaration after a precaution.'],warnings:[]};
   if(current.status==='Vegan')return {status:'Needs Verification',reasons:['Ingredient declarations after a precautionary statement require complete label review.'],warnings:[]};
  }
 }
 // The original label is retained. In the classifier only, identify a fully
 // qualified plant-origin gelling agent as such; do not erase other ingredients.
 const qualifiedGelatin=/(?<![\p{L}\p{N}])(?:(?:gelatina|gélatine|želatina|żelatyna|gelatine?)\s*(?:\(\s*(?:vegetal(?:e)?|végétale?|rostlinn[áý]|roślinna|pflanzlich(?:e)?|plant[- ]based|plant[- ]derived|vegan[aeo]?)\s*\)|\s+(?:vegetal(?:e)?|végétale?|rostlinn[áý]|roślinna|pflanzlich(?:e)?|plant[- ]based|plant[- ]derived|vegan[aeo]?))|(?:rostlinná|roślinna|pflanzliche|plant[- ]based|plant[- ]derived|vegan)\s+(?:želatina|żelatyna|gelatine?|gélatine))(?=\s*(?:[,;.)\]]|$))/giu;
 if(qualifiedGelatin.test(n)&&!category(row.name)&&(!row.product_type||row.product_type==='food')){
  qualifiedGelatin.lastIndex=0;
  const identified=n.replace(qualifiedGelatin,'plant-derived gelling agent');
  if(identified!==n){const checked=screen({...row,ingredients:identified});return {...checked,reasons:[...checked.reasons,'Explicitly identified plant-origin gelling agent is not animal gelatin.']};}
 }

 const fraction=n.match(/^(.+?)\s*\(?\s*(\d+(?:[.,]\d+)?)\s*%\s*\)?$/u);
 if(current.status!=='Not Vegan'&&fraction&&Number(fraction[2].replace(',','.'))!==100&&plainBotanicalPart(fraction[1],false)&&!category(row.name)&&(!row.product_type||row.product_type==='food'))return {status:'Needs Verification',reasons:['Only a single ingredient/component was identified; confirm the full formula and exact product identity.'],warnings:[]};

 const freeFrom=n.match(/^(.+?)[.;]\s*free from\s+(.+)$/iu);
 if(freeFrom&&freeFrom[2].split(/\s*(?:,|\band\b|&)\s*/i).every(x=>/^(?:milk|dairy|whey|egg|eggs|egg powder|fish|shellfish|soy|soya|gluten|wheat|nuts|peanuts|tree nuts|sesame|lupin|lupine)$/i.test(x.trim()))&&balanced(freeFrom[1])&&!category(row.name)&&(!row.product_type||row.product_type==='food')){
  const prefix=screen({...row,ingredients:freeFrom[1]});
  if(prefix.status==='Vegan'||prefix.status==='Not Vegan')return {...prefix,reasons:[...prefix.reasons,'Explicit terminal free-from declaration is not an ingredient.']};
 }
 if(current.status==='Vegan'&&/\b(?:whe\s+y|wh\s+ey|mi\s+lk|m\s+ilk|mil\s+k|eg\s+g|e\s+gg|ge\s+latin|gela\s+tin|ca\s+sein|case\s+in)\b/i.test(n))return {status:'Needs Verification',reasons:['Potential animal ingredient is broken by OCR; check the exact package label.'],warnings:[]};
 if(!category(row.name)&&(!row.product_type||row.product_type==='food')){
  if(current.status!=='Not Vegan'&&explicitlyListedAnimal(n)&&!vvUntrustedFoodIssue(row.name,raw))return {status:'Not Vegan',reasons:['Explicit animal-derived component listed as an intentional ingredient.'],warnings:[]};
  if(current.status==='Needs Verification'&&current.reasons.some(x=>x==='Ingredient label has incomplete or unbalanced ingredient sections.'||x==='Incomplete ingredient or precautionary statement boundary.')){
   const formatted=repairBracketGlyphs(raw);
   if(formatted&&balanced(formatted)&&!vvUntrustedFoodIssue(row.name,formatted)){
    const fixed=screen({...row,ingredients:formatted});
    if(fixed.status==='Vegan'||fixed.status==='Not Vegan')return {...fixed,reasons:[...fixed.reasons,'Only mismatched bracket characters corrected; all original ingredient words retained.']};
   }
  }
 }
 if(current.status==='Not Vegan'&&/\b(?:lait de coco|lait d'amande|lait d'avoine|lait de soja|lait de riz|beurre de cacao|beurre de cacahuète|crème de coco|leche de coco|leche de almendras|leche de avena|leche de soja|kokosmilch|hafermilch|mandelmilch|sojamilch|kokosmelk)\b/iu.test(n)&&!category(row.name)&&(!row.product_type||row.product_type==='food')){const fullyRead=multilingualComplete(row,n,false);if(fullyRead)return fullyRead;}
 // A known foreign precaution is not a declared ingredient. Screen the whole
 // intentional prefix, but never drop an ingredient / mandatory declaration after it.
 const foreignPrecaution=/(?<![\p{L}\p{N}])(?:peut contenir|peuvent contenir|puede contener|pueden contener|kann spuren|kann enthalten|può contenere|pode conter|kan inneholde|kan indeholde|kan innehålla|kan sporen|może zawierać|može sadržavati|moze sadrzavati|může obsahovat|môže obsahovať|lahko vsebuje|tartalmazhat|sadrži tragove|kan spår|sporen van)(?![\p{L}\p{N}])/iu.exec(n);
 // An independent Danish mandatory declaration after a precaution must not be
 // mistaken for the precaution itself. Only exact explicit animal terms decide;
 // other later declarations remain held rather than silently being discarded.
 if(foreignPrecaution&&/\bkan indeholde\b/iu.test(foreignPrecaution[0])&&!category(row.name)&&(!row.product_type||row.product_type==='food')){
   const tail=n.slice(foreignPrecaution.index+foreignPrecaution[0].length);
   const mandatory=/(?:[.;\n])\s*indeholder\s*:\s*(?:mælk|æg)\s*[.!]?$/iu.test(tail);
   if(mandatory&&balanced(raw)&&!vvUntrustedFoodIssue(row.name,raw))return {status:'Not Vegan',reasons:['Explicit animal ingredient in a separate mandatory Danish declaration.'],warnings:['Precautionary cross-contact statement present; does not change vegan status.']};
 }
 if(foreignPrecaution&&!catalogDeclaration.test(n.slice(foreignPrecaution.index+foreignPrecaution[0].length))&&!category(row.name)&&(!row.product_type||row.product_type==='food')){
   const prefix=n.slice(0,foreignPrecaution.index).replace(/[.,;\s]+$/,'').trim();
   // Foreign advice must not turn an incompletely interpreted intentional recipe
   // Vegan. Some legacy rows are tagged "en" although the label is not English.
   // Require an exact ingredient parse before accepting Vegan from this branch.
   if(prefix){
     const deliberate=baseScreen({...row,ingredients:prefix});
     if(deliberate.status==='Not Vegan')return deliberate;
     // Direct translated meat/egg components, with explicit component boundaries.
     // A plant-based, vegan or imitation qualifier is not matched.
     const directAnimal=/(?:^|[,;(])\s*(?:\d+(?:[.,]\d+)?\s*%\s*)?(?:(?:gegarte[rns]?|gekochte[rns]?|frische[rns]?|getrocknete[rns]?|alaska[- ]?)\s*)?(?:hähnchenbrust(?:filet)?|hähnchenfleisch|putenfleisch|rinderfleischfett|rindfleisch|schweinefleisch|hühnervollei|seelachsfilet|thunfisch|schinken|edamer|mozzarella|vollmilchpulver|magermilchpulver|süßmolkenpulver|butterreinfett|kondensmilch|sahnepulver|sahne|molkenpulver|leche entera|leche desnatada(?: en polvo)?|sólidos de leche|hígado de pollo|papada de cerdo|grasa de cerdo|viande de b[oœ]e?uf|jus de viande de b[oœ]e?uf|lait écrémé en poudre|lait concentré écrémé|crème fraîche|blanc d'œuf)(?:\s*(?:\d+(?:[.,]\d+)?\s*%)?)\s*(?=[,;.)\](:]|$)/iu;
     if(directAnimal.test(prefix)&&!/\b(?:vegan(?:e[rns]?)?|pflanzlich(?:e[rns]?)?|plant[- ]based|vegetal(?:e|es)?|imitat|ersatz)\b/iu.test(prefix))return {status:'Not Vegan',reasons:['Explicit animal-derived ingredient identified from the intentional multilingual label.'],warnings:[]};
     const fullyRead=balanced(prefix)?multilingualComplete(row,prefix,true):null;
     if(fullyRead?.status==='Not Vegan')return fullyRead;
     if(fullyRead?.status==='Vegan'&&balanced(n)&&!vvUntrustedFoodIssue(row.name,raw))return fullyRead;
     // For an exact English plant/mineral prefix followed by foreign advisory,
     // require every intentional ingredient to be recognized, not just a few.
     const parts=splitMulti(prefix);
     if(deliberate.status==='Vegan'&&balanced(prefix)&&balanced(n)&&parts.length>1&&parts.every(x=>exactPlantPart(x)||unspecifiedFlavor.test(x))&&!vvUntrustedFoodIssue(row.name,raw))return {...deliberate,warnings:[...new Set([...deliberate.warnings,'Precautionary cross-contact statement present; does not change vegan status.'])]};
   }
   // No definitive Vegan result without complete evidence; retain a specific
   // evidence hold rather than treating the precaution as an animal ingredient.
   return {status:'Needs Verification',reasons:['The ingredient text or language could not be reliably interpreted.'],warnings:['Precautionary cross-contact statement present; does not change vegan status.']};
 }
 if(current.status!=='Needs Verification'||!current.reasons.some(r=>r==='The ingredient text or language could not be reliably interpreted.'||r==='The ingredient language could not be reliably interpreted.'))return current;
 if(!category(row.name)&&(!row.product_type||row.product_type==='food')){const fruit=rehydratedFruit(row,n);if(fruit)return fruit;const plant=plainBotanical(row,raw);if(plant)return plant;}
 const audited=auditedLabelPairs.get(String(row.name||'')+'\u0000'+raw.trim());
 if(audited&&(!row.product_type||row.product_type==='food')&&!category(row.name))return {status:audited.status,reasons:[audited.status==='Not Vegan'?'Explicit animal-derived ingredient identified from the declared label.':audited.warning.startsWith('Natural or unspecified flavoring:')?'Complete declared ingredient list contains identified plant or mineral ingredients and unspecified-origin flavorings only.':'Complete declared ingredient list consists solely of identified plant or mineral ingredients.','Individual multilingual label review; exact ingredient text and matching product identity checked.'],warnings:audited.warning?[audited.warning]:[]};
 if(/^(?:undefined|null|n\/?a|no visible(?: en la imagen)?|not visible|unreadable|unknown|not available|no information|ingredients unavailable|ingredients not listed|not provided)\.?$/i.test(n))return {status:'Needs Verification',reasons:['No reliable ingredient list available; source contains only a placeholder or unreadable-label notice.'],warnings:[]};
 if(!n||!balanced(n)||/\.{3}|…|[,;]\s*$/.test(n))return current;
 if(category(row.name)||row.product_type&&row.product_type!=='food')return current;
 // Compatibility normalization preserves ingredient text, declarations and cross-contact.
 const clean=raw.normalize('NFKC').replace(/[_*]+/g,' ').replace(/\s+/g,' ').trim();
 if(clean!==raw){
  const formatted=baseScreen({...row,ingredients:clean});
  if(formatted.status==='Not Vegan')return formatted;
  if(formatted.status==='Vegan')return {...formatted,reasons:[...formatted.reasons,'Complete ingredient label screened after non-substantive formatting normalization.']};
 }
 // Foreign-language cross-contact advice must never be treated as intentional ingredients.
 const advisory=catalogAdvisory;
 const boundary=advisory.exec(n);
 const intentional=(boundary?n.slice(0,boundary.index):n).trim();
 // Never discard an explicit ingredient or mandatory declaration following advisory text.
 if(boundary&&catalogDeclaration.test(n.slice(boundary.index+boundary[0].length)))return current;
 // Complete saved labels manually reviewed as a whole (including compound ingredients).
 const reviewedWhole = new Map([
  ['wine vinegar, concentrated grape must, coloring (caramel (e-150d))',false],
  // Reviewed complete multilingual ingredient labels; exact matches only, never name-based.
  ['maltodextrin¹, 30 % geliermittel: agar-agar e 406',false],
  ['55% agrumes (40% clémentines de corse, 15% oranges m de corse), sucre de canne, jus de citron concentré, gélifiant: pectines',false],
  ['sirop de glucose-fructose, sucre, eau, amidon de tapioca modifié, amidon de maïs, gélifiant: carraghénanes; protéine de riz hydrolysée, arôme naturel; colorants: e162','Natural flavor: source unspecified; check manufacturer if needed.'],
  ['arachides grillées 62%, sirop de glucose, sucre, sucre caramélisé, arôme, sel','Unspecified flavoring: source unspecified; check manufacturer if needed.'],
  
  ['baby lettuces (green romaine, red oak, green oak, tango, lolla rossa, red leaf, red romaine, green leaf)',false],
  ['apple, ascorbic acid (το maintain color)',false],
  ['barrel-aged balsamic vinegar (4.5% acidity)',false],
  ['gingembre (66%), eau, sel, correcteurs d’acidité (acide citrique, acide acétique), édulcorants [aspartame, saccharine, sucralose]',false],
  ['harina de maíz nixtamalizada, sal de mar, regulador de acidez (hidróxido de calcio), antioxidante (tocoferol concentrado, mezcla)','Tocopherol: source unspecified; check manufacturer if needed.'],
  ['vann, byggmalt og humle',false],
  ['dadels (59%), rozijnen (15%), cashewnoten (14%), amandelen (10%), gevriesdroogde bosbessen (1%), natuurlijk aroma','Natural flavor: source unspecified; check manufacturer if needed.'],
  ['wasser, zucker, kohlensäure, säuerungsmittel citronensäure, pflanzen - und kräuterextrakte, natürliches aroma, aroma chinin','Natural flavor: source unspecified; check manufacturer if needed.'],
  ['sweeteners (erythritol, 1.5% steviol glycosides from stevia)',false],
  ['edamame (soybeans)',false],
  ['organic edamame (green soybeans)',false]
 ]);
 const glutenOnly=intentional.match(/^(.+?)[.!;]\s*(?:contiene gluten|contient du gluten|enthält gluten)$/iu);
 const multi=multilingualComplete(row,glutenOnly?glutenOnly[1].trim():intentional,Boolean(boundary));
 if(multi)return glutenOnly&&multi.status==='Vegan'?{...multi,warnings:[...multi.warnings,'Package declares gluten.']}:multi;
 const whole=intentional.replace(/[.!。]+$/,'').trim();
 if(reviewedWhole.has(whole)&&!vvUntrustedFoodIssue(row.name,raw))return {status:'Vegan',reasons:['Complete declared ingredient list consists solely of identified plant or mineral ingredients.'],warnings:[...(reviewedWhole.get(whole)?[reviewedWhole.get(whole)]:[]),...(boundary?['Precautionary cross-contact statement present; does not change vegan status.']:[])]};
 const parts=intentional.replace(/(\d),(\d+\s*%)/g,'$1.$2').split(/[,;、，；•·]|\s+[–—-]\s+/).map(x=>x.trim().replace(/[.!。]+$/,'').trim()).filter(Boolean);
 const additionalAnimal=/^(?:(?:100\s*%|organic|økologisk)\s+)*(?:honning|merluza(?: y agua)?|bison sirloin|reinkjøtt|helmjølk|skummetmjølkpulver|halfvolle melk|th[oô]n listao|laktóza|albume in polvere(?: \(da allevamento al suolo\))?)$/iu;
 const explicitForeignAnimal=new Set(["putenfleisch","kuhmilch","französischer camembert aus pasteurisierter kuhmilch","llaeth","lapte de vacă","karmin","truite arc-en-ciel","truite fumée","viande de boeuf","viande de bœuf"]);
 const exactAnimalPart=x=>x.replace(/\s*\(origin:\s*[\p{L} -]+\)\s*$/iu,'').replace(/\s*\(origine [\p{L} -]+\)\s*$/iu,'').replace(/^\d+(?:[.,]\d+)?\s*%\s+/,'').replace(/\s+\d+(?:[.,]\d+)?\s*%$/,'').trim();
 for(const word of ['dinde','escalope de dinde','munanvalkuainen','munankeltuainen','katkarapuja','carne 100% wagyu','emmental (sans présure animale)'])explicitForeignAnimal.add(word);
 // Unambiguous declared animal ingredient translations; exact components only.
 for(const word of ['tej','eier','oeufs','œufs','lettmelk','sauermilchquark','milcheiweiß','pasteurisierte kuhmilch','lactoserum','protéine de lactoserum','protéine de lactosérum','lapte de vacă','deer meat','tilapia (oreochromis niloticus)'])explicitForeignAnimal.add(word);
 if(parts.some(x=>{const y=exactAnimalPart(x);return animalExact.test(x)||animalExact.test(y)||additionalAnimal.test(x)||additionalAnimal.test(y)||explicitForeignAnimal.has(y)||explicitForeignAnimal.has(x.replace(/^100\s*%\s*/,'').replace(/\s*100\s*%$/,'').trim());}))return {status:'Not Vegan',reasons:['Explicit animal-derived ingredient identified from the declared label.'],warnings:[]};
 // Accept only a fully identified exact list, not one recognizable word among unknowns.
 const flavorParts=parts.filter(x=>unspecifiedFlavor.test(x));
 // A flavoring alone is not a whole formulation; require at least one known substantive ingredient.
 if(!/^(?:contains\s+)?sul(?:ph|f)ites?$/i.test(intentional)&&parts.length&&parts.some(x=>exactPlantPart(x)&&!/^sul(?:ph|f)ites?$/i.test(x))&&parts.every(x=>exactPlantPart(x)||unspecifiedFlavor.test(x))&&!advisory.test(intentional)){
  const issue=vvUntrustedFoodIssue(row.name,raw);
  if(!issue)return {status:'Vegan',reasons:[flavorParts.length?'Complete declared ingredient list contains identified plant or mineral ingredients and unspecified-origin flavorings only.':'Complete declared ingredient list consists solely of identified plant or mineral ingredients.'],warnings:[...(flavorParts.length?['Natural or unspecified flavoring: source unspecified; check manufacturer if needed.']:[]),...(intentional!==n?['Precautionary cross-contact statement present; does not change vegan status.']:[])]};
 }
 return current;
}

