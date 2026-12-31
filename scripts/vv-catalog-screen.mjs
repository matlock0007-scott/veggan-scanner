import {classify,vvNonFoodResult,vvUntrustedFoodIssue,vvLabelScreen,RULE_VERSION} from '../supabase/functions/vv-live-product-lookup-v1/screen-core.mjs';
export const VERSION=RULE_VERSION+'-catalog-v12';
export function category(name=''){
 const q=String(name).toLowerCase().normalize('NFKC');
 if(/\b(?:dog|cat|pet)\s+(?:food|treats?|kibble)\b/.test(q))return 'petfood';
 if(/\b(?:shampoo|conditioner|lipstick|lip balm|body lotion|body wash|body butter|face cream|mascara|makeup|cosmetics?|sunscreen|deodorant|toothpaste|moisturizer|moisturiser|face wash)\b/.test(q))return 'beauty';
 if(/\b(?:detergent|dish soap|laundry soap|cleaning spray|household cleaner|dishwasher tablets?|fabric softener)\b/.test(q))return 'product';
 if(/\bsoap\b/.test(q))return 'beauty';
 return '';
}
function balanced(s){const a=[];for(const c of s){if('([{'.includes(c))a.push(c);else if(')]}'.includes(c)&&a.pop()!=='([{'.charAt(')]}'.indexOf(c)))return false;}return a.length===0;}
const catalogAdvisory=/\b(?:may\s+(?:also\s+)?contain|traces? of|peut contenir|peuvent contenir|traces? de|puede contener|pueden contener|trazas? de|kann spuren|kann enthalten|può contenere|pode conter|kan inneholde|kan indeholde|kan innehålla|kan sporen|może zawierać|može sadržavati|moze sadrzavati)\b/i;
const catalogDeclaration=/\b(?:contains|ingredients?|contient|ingredientes|contiene|enthält|zutaten|inneholder|indhold|innehåller|bevat|sadrži|sastojci)\b/i;
function baseScreen(row){
 const raw=String(row.ingredients??'').trim(),name=row.name||'', inferred=category(name);
 // Imported language metadata is frequently defaulted to English; use the actual label text.
 // Keep unreliable or incomplete labels pending rather than guessing a vegan status.
 const type=inferred||row.product_type||'food', lang=row.label_language||'en';
 const pending=(reason)=>({status:'Needs Verification',reasons:[reason],warnings:[]});
 if(!raw)return pending('No complete ingredient list available.');
 let r=type==='food'?classify(raw):vvNonFoodResult(raw,{_vvType:type});
 if(r.status==='Vegan'){
  const advisory=catalogAdvisory.exec(raw);if(advisory&&/\b(?:contient|ingredientes|contiene|enthält|zutaten|inneholder|indhold|innehåller|bevat|sadrži|sastojci)\b/i.test(raw.slice(advisory.index+advisory[0].length)))return pending('Ingredient declarations after a precautionary statement require complete label review.');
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
const additionalExactPlants=new Set([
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
function exactPlantPart(part){
 let s=part.trim().replace(/[.!。]+$/,'').trim().replace(/^\d+(?:[.,]\d+)?\s*%\s+/,'').replace(/\s*100\s*%$/,'').replace(/\s*\((?:preservative|antioxidant|conservateur|conservante)\)$/i,'').replace(/\s*\(\d+(?:[.,]\d+)?\s*%\)$/,'').trim();
 // Only preparation and provenance descriptors that do not add another ingredient.
 const plant=x=>exactPlant.has(x)||additionalExactPlants.has(x)||auditedPlantTerms.has(x)||reviewedMultilingualPlants.has(x);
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
export function screen(row){
 const current=baseScreen(row);
 if(current.status!=='Needs Verification'||!current.reasons.includes('The ingredient text or language could not be reliably interpreted.'))return current;
 const raw=String(row.ingredients||''),n=normalizedExact(raw);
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
 const whole=intentional.replace(/[.!。]+$/,'').trim();
 if(reviewedWhole.has(whole)&&!vvUntrustedFoodIssue(row.name,raw))return {status:'Vegan',reasons:['Complete declared ingredient list reviewed and identified as plant, mineral or otherwise non-animal ingredients.'],warnings:[...(reviewedWhole.get(whole)?[reviewedWhole.get(whole)]:[]),...(boundary?['Precautionary cross-contact statement present; does not change vegan status.']:[])]};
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
