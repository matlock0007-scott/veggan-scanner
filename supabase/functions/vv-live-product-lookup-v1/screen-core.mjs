// Generated from the existing app classifier. Do not manually change rules.
const clean=s=>String(s??'').replace(/\s+/g,' ').trim();

const animalRules=[['Coral or animal-derived minerals',/\b(?:coral(?: calcium| powder| minerals?)?|marine coral|oyster shell(?: calcium)?|eggshell(?: calcium)?|bone meal|bone calcium|hydroxyapatite from bone)\b/i],['Other animal-derived ingredients',/\b(?:lanolin|krill oil|fishmeal|animal digest|sodium tallowate|cera flava)\b/i],['Milk or dairy',/\b(?:milk|colostrum|whey|casein|caseinate|lactose|buttermilk|cheese|yogurt|yoghurt|ghee|milkfat|milk fat|milk solids|cream|butter|dairy|custard)\b/i],['Egg',/\b(?:egg|eggs|albumen|ovalbumin|egg whites?|egg yolks?)\b/i],['Honey or bee products',/\b(?:honey|royal jelly|propolis|beeswax|cera alba|e901)\b/i],['Gelatin',/\b(?:gelatin|gelatine|isinglass)\b/i],['Carmine or cochineal',/\b(?:carmine|cochineal|carminic acid|e[\s-]*120|ci[\s-]*75470|natural red 4)\b/i],['Shellac',/\b(?:shellac|confectioner'?s glaze|e904)\b/i],['Animal fat',/\b(?:lard|tallow|suet|duck fat|goose fat|bacon fat)\b/i],['Meat',/\b(?:beef|pork|chicken|turkey|meat broth|bone broth|veal|lamb|bacon|ham)\b/i],['Fish or seafood',/\b(?:fish oil|fish sauce|anchov(?:y|ies)|oyster|shrimp|prawn|crab|lobster|bonito|salmon|tuna|sardines?|clam|mussel)\b/i],['Animal proteins',/\b(?:collagen|keratin|elastin)\b/i]];

function stripPlant(s){return String(s??'').normalize('NFKC')
 // A bounded, explicit plant-source qualifier also protects the reversed label order.
 // Only the exact qualified term is masked; other ingredients and animal-source qualifiers remain.
 .replace(/(^|[,;:\[(]\s*)(?:(?:organic|cultured|unsweetened|sweetened)\s+)?(?:cream[ -]cheese|sour[ -]cream|ice[ -]cream|milk|cream|creamer|cheese|butter|yogurt|yoghurt)\s*\(\s*(?:from\s+)?(?:almonds?|oats?|soy|soya|soybeans?|coconut|rice|cashews?|peas?|hemp|flax|hazelnuts?|macadamias?|pistachios?|sunflower)\s*\)(?=\s*(?:[,;.)\]]|$))/gi,'$1plant alternative')
 .replace(/\b(?:dairy[ -]free|milk[ -]free|non[ -]dairy|vegan|plant[ -]based|(?:almond|oat|soy|soya|coconut|rice|cashew|pea|hemp|flax|hazelnut|macadamia|pistachio|sunflower))\s+(?:cream[ -]cheese|sour[ -]cream|ice[ -]cream|milk[ -]chocolate|whipping[ -]cream|whipped[ -]cream|milk|cream|creamer|cheese|butter|yogurt|yoghurt|custard)\b/gi,'plant alternative')
 .replace(/\b(?:dairy[ -]free|milk[ -]free|non[ -]dairy|vegan|plant[ -]based|(?:almond|oat|soy|soya|coconut|cashew|pea))\s+cream[ -]cheese\b/gi,'plant alternative')
 .replace(/\b(?:egg|eggs|milk|dairy|gelatin|gelatine|honey|lactose)[ -]free\b|\b(?:free from|without|no)\s+(?:added\s+)?(?:eggs?|milk|dairy|gelatin|gelatine|honey|lactose)\b/gi,' ')
 .replace(/\b(?:milk[ -]thistle|eggplant|honeydew|butter beans?|butternut|oyster mushrooms?|cream soda)\b/gi,'plant ingredient')
 .replace(/\b(?:almond|oat|soy|soya|coconut|rice|cashew|pea|hemp|flax|hazelnut|macadamia|pistachio)\s+milk\b/gi,'plant beverage')
 .replace(/\b(?:almond|oat|soy|soya|coconut|cashew|pea)\s+(?:cream|creamer|butter|yogurt|yoghurt|cheese)\b/gi,'plant alternative')
 .replace(/\b(?:cocoa|cacao|shea|peanut|almond|cashew|apple|sunflower)\s+butter\b|\b(?:cream of coconut|creamed coconut)\b/gi,'plant fat')
 .replace(/\b(?:non[ -]dairy|dairy[ -]free|milk[ -]free)\b/gi,' ')
 .replace(/\b(?:sunflower|pumpkin|sesame|hemp|flax|chia|watermelon)\s+seed\s+butter\b/gi,'plant fat')
 .replace(/\bjust\s+egg(?=\s*\(\s*water\s*,\s*mung bean protein\b)/gi,'plant alternative')
 .replace(/\b(?:almond|oat|soy|soya|coconut|rice|cashew|pea|hemp|flax|hazelnut|macadamia|pistachio|sunflower)[-–](?:milk|cream|creamer|cheese|butter|yogurt|yoghurt)\b/gi,'plant alternative')
 .replace(/\b(?:cocoa|cacao|shea|peanut|almond|cashew|apple|sunflower)[-–]butter\b/gi,'plant fat')
 .replace(/\bcream of tartar\b/gi,'tartar')
 .replace(/\bsynthetic\s+beeswax\b|\b(?:plant[ -]based|plant[ -]derived|synthetic|vegan)\s+(?:collagen|keratin|silk(?: protein)?)\b/gi,'non-animal alternative')
 .replace(/\b(?:vegan|plant[ -]based)\s+(?:butter|cheese|yogurt|yoghurt|chicken|beef|pork|meat|eggs?)\b(?!\s+(?:fat|oil|stock|broth|meal|extract|protein|gelatin|collagen|powder|solids|drippings|tallow)\b)/gi,'plant alternative');}

function vvOriginWarning(raw){
 const names=String(raw??'').normalize('NFKC');
 const source=/\b(?:natural\s+flavou?rs?|rennet|vitamin\s+d3|cholecalciferol|glycerin(?:e)?|glycerol|stearic acid|(?:magnesium|calcium) stearate|mono\s*[-–]?\s*(?:and|&)\s*di\s*[-–]?\s*glycerides?|monoglycerides?|diglycerides?|l[ -]?cysteine|enzymes?|lipase|lecithin|squalene|squalane|fatty acids?|glucosamine|chondroitin|hyaluronic acid|e\s*(?:422|470[ab]?|471|472[a-f]?|481|482|570|572|920))\b/gi;
 const found=[];
 for(const m of names.matchAll(source)){
  const before=names.slice(0,m.index),after=names.slice(m.index+m[0].length);
  const prefix=/\b(?:soy[a]?|sunflower|rapeseed|olive(?:[ -]derived)?|coconut|microbial|vegetable|plant[ -]derived|plant[ -]based|fungal|lichen[ -]derived|synthetic|vegan)\s*$/i.test(before);
  const suffix=/^\s*\(\s*(?:from\s+)?(?:soy[a]?|sunflower|rapeseed|olive|coconut|lichen|microbial|vegetable|plant[ -]derived|plant[ -]based|fungal|lichen[ -]derived|synthetic|vegan)(?:\s+(?:source|origin|oil))?\s*\)/i.test(after);
  if(!prefix&&!suffix)found.push(m[0].toLowerCase());
 }
 return [...new Set(found)];
}

function vvExplicitAdditionalAnimal(t){
 const reasons=[];
 if(/\b(?:bovine|porcine|ovine|animal)[ -](?:derived|fat|oil|protein|digest|gelatin|collagen|enzymes?|source)\b|\b(?:bovine|porcine|ovine|sheep wool|animal-derived)\b/i.test(t))reasons.push('Explicit animal source');
 if(/\b(?:pepsin|lactalbumin|lactoglobulin|lard|bone char|animal digest|meat meal|poultry by[ -]products?|poultry meal|fish meal|fishmeal|fish|seafood|katsuobushi|pancetta|prosciutto|mortadella|chorizo|surimi|squid|octopus|cuttlefish|scallops?|crayfish|mutton|venison|shellfish|shark cartilage|snail mucin|emu oil|mink oil|ox gall|bee pollen|chitosan|e\s*(?:441|542|901|904)|silk protein|hydrolyzed silk|ci\s*75170|guanine)\b/i.test(t))reasons.push('Animal-derived ingredient');
 if(/\b(?:lait|fromage|beurre|œufs?|oeufs?|gelatine|gélatine|milch|molke|sahne|eiklar|eigelb|honig|schmalz|saindoux|fisch|garnelen|sardellen|leche|huevos?|gelatina|miel|anchois|anchoas?|leite|ovos?|mel de abelha|latte|uova|acciughe)\b/i.test(t)||/(?:^|[^\p{L}])œufs?(?!\p{L})/iu.test(t)||/(?:牛乳|乳粉|奶粉|鸡蛋|雞蛋|明胶|明膠|蜂蜜|乳清|卵黄|卵白|牛奶|ゼラチン|はちみつ|우유|젤라틴|계란|حليب|جيلاتين|عسل|दूध|अंडा|जिलेटिन)/u.test(t))reasons.push('Animal-derived ingredient (label language)');
 return reasons;
}

function vvAdvisoryIndex(raw){
 const t=String(raw??''),pairs={'(':')','[':']','{':'}','（':'）','【':'】'},stack=[],depth=new Uint16Array(t.length+1);
 for(let i=0;i<t.length;i++){depth[i]=stack.length;const ch=t[i];if(pairs[ch])stack.push(pairs[ch]);else if(stack.length&&ch===stack.at(-1))stack.pop();}
 depth[t.length]=stack.length;
 const re=/\b(?:may\s+(?:also\s+)?contain\b(?!\s+\d+(?:[.,]\d+)?\s*%\s+or\s+less\s+of\s*:?)|traces?\s+of\b|(?:made|manufactured|processed|packaged|produced|prepared)\s+(?:in|on|using)\s+(?:(?:a|an|the|same|shared)\s+){0,3}(?:facility|equipment|plant|factory|line|lines)\b|(?:shared|same)\s+(?:facility|equipment)\b|(?:facility|equipment)\s+(?:that\s+)?(?:also\s+)?(?:processes|handles|manufactures)\b)/gi;
 const rev=/(?:^|[.;\n])\s*((?:[a-z ,&-]+?)\s+(?:are|is)\s+(?:also\s+)?(?:processed|handled|used|manufactured)\s+(?:in|on)\s+(?:(?:a|an|the|same|shared)\s+){0,3}(?:facility|equipment|plant|factory|line|lines)\b)/gi;
 let first=-1;for(const m of t.matchAll(re))if(depth[m.index]===0){
  // An explicitly listed trace quantity of a named botanical/mineral before
  // a separately named ingredient section is not a precautionary allergen notice.
  if(/^trace\s+of$/i.test(m[0])&&/,\s*$/.test(t.slice(0,m.index))&&/^\s+(?:lime|lemon|salt|black pepper|citric acid)\s*\.\s*(?:[\p{L}][\p{L} -]{0,60}\s+)?(?:dressing|sauce|filling|topping|seasoning|coating|glaze|dip|crust|batter|seeds?|packet)\s*:\s*(?=\p{L})/iu.test(t.slice(m.index+m[0].length)))continue;
  first=m.index;break;
 }
 for(const m of t.matchAll(rev)){const j=m.index+m[0].indexOf(m[1]);if(depth[j]===0&&(first<0||j<first))first=j;}
 return first;
}

function vvNestedAdvisoryParts(raw){
 const original=String(raw??''),pairs={'(':')','[':']','{':'}','（':'）','【':'】'},frames=[{open:'',close:'',text:''}],warnings=[];let mismatched=false;
 for(const ch of original){
  if(pairs[ch]){frames.push({open:ch,close:pairs[ch],text:''});continue;}
  if(frames.length>1&&ch===frames.at(-1).close){
   const f=frames.pop(),i=vvAdvisoryIndex(f.text);
   if(i>=0){
    const warning=f.text.slice(i).trim();if(warning)warnings.push(warning);
    const prefix=f.text.slice(0,i).replace(/[,;\s]+$/,'').trim();
    if(prefix)frames.at(-1).text+=f.open+prefix+ch;
   }else frames.at(-1).text+=f.open+f.text+ch;
  }else{if(Object.values(pairs).includes(ch))mismatched=true;frames.at(-1).text+=ch;}
 }
 // An unclosed bracket is not safely interpretable as a bounded advisory.
 if(frames.length!==1||mismatched)return {text:original,warnings:[],unbalanced:true};
 return {text:frames[0].text,warnings,unbalanced:false};
}

function vvBeforeAdvisory(raw){const t=vvNestedAdvisoryParts(raw).text,i=vvAdvisoryIndex(t);return i<0?t:t.slice(0,i);}

function vvDrugIngredientSections(raw){
 const text=String(raw??'').replace(/\r/g,'\n');
 const heading=/\b(inactive|active)\s+ingredients?\b(?:\s*\(per[^)]*\))?\s*[:：–-]?\s*/gi;
 const hits=[...text.matchAll(heading)];
 if(!hits.length)return null;
 const sections=[];
 for(let i=0;i<hits.length;i++){
  const start=hits[i].index+hits[i][0].length,end=hits[i+1]?.index??text.length;
  const part=text.slice(start,end).split(/\b(?:purposes?|uses|warnings?|directions|other information|questions\??|distributed by|manufactured by|keep out of reach|stop use|ask a doctor|nutrition facts|www\.)\b/i)[0];
  const label=vvBeforeAdvisory(part).split(/\bcontains\s*:/i)[0].trim();
  if(label)sections.push(label);
 }
 return sections.join(', ');
}

function parseIngredients(raw){const drug=vvDrugIngredientSections(raw);if(drug!==null)return clean(drug).slice(0,3500);let t=vvBeforeAdvisory(raw).replace(/\r/g,'\n');const other=/\bother\s+ingredients?\s*[:：–-]\s*/i.exec(t);if(other&&other.index>0){const active=t.slice(0,other.index).trim().replace(/[.;\s]+$/,'');const inactive=t.slice(other.index+other[0].length);t=active+(/^none\s*\.?\s*$/i.test(inactive)?'':', '+inactive);}else{const h=/\bingredients?\s*[:\-]\s*/i.exec(t);if(h)t=t.slice(h.index+h[0].length);}const stop=/\b(?:allergen\s+(?:info(?:rmation)?|statement|warning)\b|scan\s+me\b|may\s+(?:also\s+)?contain\b(?!\s+\d+(?:[.,]\d+)?\s*%\s+or\s+less\s+of\s*:?)\s*:?|contains\s*:\s*(?!less\s+than)|nutrition facts|distributed by|manufactured by|total fat\s*\d|serving size|directions\s*:|recipe\s*:)\b/i.exec(t);return clean((stop?t.slice(0,stop.index):t)).slice(0,3500);}

function quality(t){return !!t&&!/\.{3}|…|[,;]\s*$|\b(?:ingredients? (?:not (?:listed|available|provided|known)|unavailable|unknown|missing)|no ingredients? (?:listed|available|provided|information)|see (?:package|label)|not provided|not disclosed|pending verification)\b|^(?:unknown|unavailable|none|n\/?a|tbd)$/i.test(t)&&t.length<=3500&&!/\b(?:nutrition facts|serving size|daily value|distributed by|www\.)\b/i.test(t)&&/[a-z]{3}/i.test(t)&&!(/\b(?:preheat oven|cook until|in a skillet)\b/i.test(t));}

function vvDefiniteCarmine(raw){const declared=vvDrugIngredientSections(raw)===null?/\bcontains\s*:\s*([^.;\n]+)/i.exec(vvBeforeAdvisory(raw)):null;const t=(parseIngredients(raw)+(declared?' '+declared[1]:'')).replace(/\b(?:no|without|free from)\s+(?:carmine|cochineal|carminic acid|e[\s-]*120|ci[\s-]*75470|natural red 4)\b|\b(?:carmine|cochineal|carminic acid|e[\s-]*120|ci[\s-]*75470|natural red 4)[\s-]*free\b/gi,'');return /\b(?:carmine|cochineal|carminic acid|e[\s-]*120|ci[\s-]*75470|natural red 4)\b/i.test(t);}

function vvAnimalResult(reasons){return {status:'Not Vegan',reasons:[...new Set(reasons)],explanation:'Animal-derived ingredients detected.',caution:'Confirm ingredients belong to this exact product.'};}

function vvMandatoryAnimalReasons(raw){
 const text=String(raw??'').normalize('NFKC'),stack=[],pairs={'(':')','[':']','{':'}','（':'）','【':'】'},depth=new Uint16Array(text.length+1);
 for(let i=0;i<text.length;i++){depth[i]=stack.length;const c=text[i];if(pairs[c])stack.push(pairs[c]);else if(stack.length&&c===stack.at(-1))stack.pop();}
 const findings=[];
 // A distinct sentence or line containing a mandatory declaration is not a
 // continuation of the preceding "may contain" sentence.
 const re=/(?:^|[.;\n\r])\s*(contains\s*(?::\s*|\s+))(?!less than\b|\d+(?:[.,]\d+)?\s*%|up to\b)([^.;\n\r]+)/gi;
 for(const m of text.matchAll(re)){
  const at=m.index+m[0].indexOf(m[1]);if(depth[at]!==0)continue;
  const section=vvBeforeAdvisory(m[2]),screened=stripPlant(section);
  findings.push(...animalRules.filter(([name,rx])=>name==='Carmine or cochineal'?vvDefiniteCarmine(section):rx.test(screened)).map(([name])=>name),...vvExplicitAdditionalAnimal(screened));
 }
 return [...new Set(findings)];
}

function classify(raw){const distinctMandatory=vvMandatoryAnimalReasons(raw);if(distinctMandatory.length)return vvAnimalResult(distinctMandatory);if(vvNestedAdvisoryParts(raw).unbalanced&&/\b(?:may\s+(?:also\s+)?contain|traces?\s+of)\b/i.test(String(raw??'')))return {status:'Needs Verification',reasons:['Incomplete ingredient or precautionary statement boundary.'],explanation:'No reliable complete ingredient determination.',caution:'Check the full current ingredient label.'};const labelBefore=vvBeforeAdvisory(raw),supplementFacts=/\bsupplement\s+facts\b/i.test(labelBefore),other=/\bother\s+ingredients?\s*[:：–-]/i.exec(labelBefore);if(other){const active=stripPlant(labelBefore.slice(0,other.index));if(/\b(?:supplement\s+facts|active\s+ingredients?|\d+(?:\.\d+)?\s*(?:mg|mcg|iu|g)\b)/i.test(active)){const activeAnimal=[...animalRules.filter(([,re])=>re.test(active)).map(([n])=>n),...vvExplicitAdditionalAnimal(active)];if(activeAnimal.length)return vvAnimalResult(activeAnimal);}}
 const mandatoryDeclaration=/\bcontains\s*:\s*(?!less than|\d+%)([^.;\n]+)/i.exec(labelBefore);
 if(mandatoryDeclaration){const declared=stripPlant(mandatoryDeclaration[1]);const declaredAnimals=[...animalRules.filter(([,re])=>re.test(declared)).map(([n])=>n),...vvExplicitAdditionalAnimal(declared)];if(declaredAnimals.length)return vvAnimalResult(declaredAnimals);}
 const drugHeadings=[...labelBefore.matchAll(/\b(inactive|active)\s+ingredients?\b(?:\s*\(per[^)]*\))?\s*[:：–-]?/gi)].map(m=>m[1].toLowerCase());
 if(drugHeadings.length&&new Set(drugHeadings).size<2){
  const partial=stripPlant(parseIngredients(raw)),animals=[...animalRules.filter(([,re])=>re.test(partial)).map(([n])=>n),...vvExplicitAdditionalAnimal(partial)];
  if(animals.length)return vvAnimalResult(animals);
  return {status:'Needs Verification',reasons:['Only one Drug Facts ingredient section is available.'],explanation:'Both active and inactive ingredients are required.',caution:'Check the complete current package label.'};
 }
 if(other&&!supplementFacts&&!labelBefore.slice(0,other.index).trim()){
  const partial=stripPlant(parseIngredients(raw)),partialAnimal=[...animalRules.filter(([,re])=>re.test(partial)).map(([n])=>n),...vvExplicitAdditionalAnimal(partial)];
  if(partialAnimal.length)return vvAnimalResult(partialAnimal);
  return {status:'Needs Verification',reasons:['Only the Other Ingredients section was supplied; active supplement ingredients are missing.'],explanation:'Complete active ingredients are required.',caution:'Photograph or enter both panels.'};
 }
 if(supplementFacts&&!other){
  const active=stripPlant(labelBefore),activeAnimal=[...animalRules.filter(([,re])=>re.test(active)).map(([n])=>n),...vvExplicitAdditionalAnimal(active)];
  if(activeAnimal.length)return vvAnimalResult(activeAnimal);
  return {status:'Needs Verification',reasons:['Supplement Facts alone do not establish the complete formula or capsule/coating ingredients.'],explanation:'Other ingredients are missing from the label.',caution:'Check both Supplement Facts and Other Ingredients on the current package.'};
 }
 let t=parseIngredients(raw);const full=String(raw??'').trim();const foreign=t.replace(/^\s*(?:ingrédients|zutaten|ingredientes|ingredienti|成分|原材料名|配料)\s*[:：]\s*/i,'').replace(/[。.;；]+$/,'').split(/[,;、，；]/).map(x=>x.trim().toLowerCase()).filter(Boolean);if(foreign.length&&foreign.every(x=>vvSimpleLabelTerms.has(x)))t=foreign.map(x=>vvSimpleLabelTerms.get(x)).join(', ');if(vvDefiniteCarmine(raw))return vvAnimalResult(['Carmine or cochineal']);if(!quality(t)&&vvExplicitAdditionalAnimal(stripPlant(t)).length&&/(?:ingredients?|ingrédients|zutaten|ingredientes|ingredienti|成分|原材料名|配料)\s*[:：]/i.test(full))return vvAnimalResult(vvExplicitAdditionalAnimal(stripPlant(t)));const earlyAnimalText=stripPlant(vvBeforeAdvisory(t));const earlyAnimalReasons=[...animalRules.filter(([name,re])=>name==='Carmine or cochineal'?vvDefiniteCarmine(raw):re.test(earlyAnimalText)).map(([name])=>name),...vvExplicitAdditionalAnimal(earlyAnimalText)];if(earlyAnimalReasons.length)return vvAnimalResult(earlyAnimalReasons);if(!quality(t)||full.length>3500||/\[\s*(?:unreadable|illegible|unknown)\s*\]|\b(?:the future of|learn more|follow us|visit our|go beyond|new breed of|if purchased|made with love|delicious taste)\b/i.test(t))return {status:'Needs Verification',reasons:[],explanation:'No reliable ingredient list available.',caution:'Check the full package ingredients.'};const label=vvBeforeAdvisory(raw);const declaration=/\bcontains\s*:?\s+(?!less than|\d+%)([^.;\n]+)/i.exec(label);const screened=stripPlant(t+(declaration?' '+declaration[1]:'')).replace(/\b(rennet|vitamin d3|cholecalciferol|glycerin(?:e)?|glycerol|stearic acid|(?:magnesium|calcium) stearate|mono[ -]?(?:and|&)\s*di[ -]?glycerides?|monoglycerides?|diglycerides?|l[ -]?cysteine|enzymes?|lipase)\s*\(\s*(?:vegan|microbial|vegetable|plant[ -]derived|plant[ -]based|fungal|lichen[ -]derived|synthetic)(?:\s+(?:source|origin))?\s*\)/gi,'vegetable $1');const reasons=[...animalRules.filter(([name,re])=>name==='Carmine or cochineal'?vvDefiniteCarmine(raw):re.test(screened)).map(x=>x[0]),...vvExplicitAdditionalAnimal(screened)];
 if(reasons.length)return vvAnimalResult(reasons);
 const known=vvPSFoodLabelKnown(t);
 if(!known)return {status:'Needs Verification',reasons:['The ingredient text or language could not be reliably interpreted.'],explanation:'No reliable ingredient determination from this text.',caution:'Check the complete package ingredient list.'};
 const warnings=[...new Set([...vvOriginWarning(t),...(other&&supplementFacts?vvOriginWarning(labelBefore.slice(0,other.index)):[])])];
 return reasons.length?{status:'Not Vegan',reasons,explanation:'Animal-derived ingredients detected.',caution:'Confirm ingredients belong to this exact product.'}:{status:'Vegan',reasons:['No explicitly animal-derived ingredients detected.'],explanation:'Vegan by ingredient-text screening.',ambiguityWarnings:warnings,caution:(warnings.length?'Ingredient-source notice: '+warnings.join(', ')+'. Source is unspecified; confirm with the manufacturer if needed. ':'')+'This is ingredient screening, not manufacturer certification.'};}

function vvPSFoodLabelKnown(t){
 if(!t||/[^\x00-\x7F\u00A0-\u024F\u2000-\u206F\u20AC\u2122]/.test(t))return false;
 if(vvLabelMissing.test(t.replace(/\bother ingredients\s*:/gi,'')))return false;
 const parts=t.replace(/[.!。؛]+$/,'').split(/[,;、，；]/).map(x=>x.trim()).filter(Boolean);
 const known=/\b(?:water|salt|sugar|oil|starch|flour|extract|powder|protein|fiber|fibre|acid|vitamin|minerals?|rice|corn|wheat|oats?|barley|soy[a]?|pea[s]?|lentils?|beans?|cocoa|coconut|almond[s]?|cashew[s]?|olive[s]?|potato(?:es)?|tomato(?:es)?|fruit|vegetable[s]?|spices?|herbs?|yeast|flavor|flavour|color|colour|juice|molasses|syrup|sodium|potassium|calcium|magnesium|iron|zinc|copper|manganese|selenium|chromium|iodine|ferrous|ferric|molybdenum|boron|lecithin|cellulose|glycer(?:in|ine|ol|ides?)|stearate|stearic|cholecalciferol|ergocalciferol|riboflavin|thiamine?|niacin|folate|folic|biotin|cobalamin|methylcobalamin|cyanocobalamin|hypromellose|pullulan|silica|silicon|ascorbic|ascorbate|gluconate|citrate|sulfate|sulphate|chloride|oxide|tocopherol|agar|pectin|gum|enzyme[s]?|rennet|lipase|squalane|squalene|lichen|aqua|cera|aloe|tea|coffee|chocolate|vanilla|cinnamon|tahini|ginger|garlic|onion|pepper|mushrooms?|seeds?|nuts?|apple|banana|orange|lemon|mango|berries|blueberries|spinach|lettuce|broccoli|carrot[s]?|tapioca|tofu|tempeh|seitan|quinoa|sesame|flax|hemp|sunflower|canola|rapeseed|maple|dextrose|glucose|fructose|sweetener|monoglycerides?|diglycerides?|cysteine|algae|algal|creatine|glycine|inulin|shea|bicarbonate|carbonate|maltodextrin|phosphate|hydroxide|sorbitol|sucrose|sorbitan|stearoyl|lactylate)\b/i;
 return parts.length>0&&parts.some(p=>known.test(p))&&!parts.some(p=>/\b(?:ingrédients|zutaten|ingredientes|ingredienti|sucre|zucker|azúcar|harina|aceite|huile|farine|mehl|zucchero|acqua|água)\b/i.test(p));
}

const vvLabelMissing=/\b(?:ingredients? (?:not (?:listed|available|provided|known)|unavailable|unknown|missing|to be added)|no ingredients? (?:listed|available|provided|information)|check (?:the |current |product )?packag(?:e|ing)|not specified|not applicable|unknown|unavailable|not provided|not disclosed|see (?:packag(?:e|ing)|label)|(?:more|other) ingredients|pending verification)\b|^(?:n\/?a|none|null|tbd|[-–—.]+)$/i;

const vvLabelAnimal=/\b(?:fish|fishmeal|seafood|squid|octopus|cuttlefish|scallops?|crayfish|crustaceans?|mollus[ck]s?|mutton|venison|duck|goose|rabbit|poultry|meat|animal (?:fat|oil|protein|stock|enzymes?)|rennet|pepsin|lactalbumin|lactoglobulin|caseinates?|whey protein|milk powder|dried milk|egg powder|eggwhite|egg white|egg yolk|chicken stock|beef stock|bone stock|lard|tallow|suet|e\s*(?:120|441|542|901|904)|dashi|katsuobushi|pancetta|prosciutto|mortadella|chorizo|surimi|lait|lactos[eé]|milch|molke|butterreinfett|sahne|eiklar|eigelb|gelatine|leche|suero de leche|huevo|manteca de cerdo|anchoas?|latte|siero di latte|uova|acciughe|leite|ovos?|mel de abelha|gelatina|miel|fromage|beurre|oeufs?|œufs?|anchois|saindoux|honig|schmalz|sardellen|fisch|garnelen)\b/i;

const vvLabelUncertain=/\b(?:mono[ -]?(?:and|&)\s*di[ -]?glycerides?|monoglycerides?|diglycerides?|glycerin(?:e)?|glycerol|stearic acid|magnesium stearate|calcium stearate|vitamin d3|cholecalciferol|l[ -]?cysteine|e\s*(?:422|470[ab]?|471|472[a-f]?|481|482|570|572|920)|enzymes?|lipase|natural meat flavou?r)\b/i;

const vvLabelEnglish=/\b(?:water|salt|sugar|vinegar|tomato(?:es)?|spices?|flou?r|wheat|rice|corn|maize|oat[s]?|soy[a]?|soybeans?|oil|starch|potato(?:es)?|fruit|vegetable[s]?|pepper[s]?|onion[s]?|garlic|yeast|extract|acid|sodium|potassium|calcium|magnesium|carbon dioxide|carbonation|minerals?|flavou?rs?|flavou?ring|gum|lecithin|protein|fiber|fibre|syrup|molasses|cocoa|chocolate|coffee|tea|coconut|almond[s]?|cashew[s]?|peanut[s]?|beans?|lentils?|peas?|palm|konjac|shirataki|semolina|durum|tamarind|dates?|raisins?|apples?|lemon|lime|orange|berries|mustard|paprika|turmeric|cumin|coriander|ginger|celery|carrot[s]?|basil|oregano|cinnamon|vanilla|pectin|agar|seaweed|mushrooms?|seeds?|nuts?|vitamins?|bicarbonate|chloride|sulphate|sulfate|aspartame|sucralose|dextrose|glucose|fructose|maltodextrin|malt|inulin|oligosaccharides|sorbate|benzoate|citrate|lactate|lactic|malic|citric|ascorbic|tocopherol[s]?|silicon dioxide|colour[s]?|color[s]?|hummus|chickpeas?|quinoa|barley|rye|flax|hemp|sesame|sunflower|safflower|rapeseed|canola|olive[s]?|avocado|banana[s]?|pineapple|strawberr(?:y|ies)|raspberr(?:y|ies)|blueberr(?:y|ies))\b/i;

const vvSimpleLabelTerms=new Map(Object.entries({
 'eau':'water','eau minérale':'mineral water','eau minérale naturelle':'natural mineral water','eau gazéifiée':'carbonated water','eau gazeuse':'carbonated water','eau de source':'spring water','gaz carbonique':'carbon dioxide','dioxyde de carbone':'carbon dioxide','sel':'salt','sucre':'sugar','vinaigre':'vinegar','tomates':'tomatoes','tomate':'tomato',
 'wasser':'water','mineralwasser':'mineral water','natürliches mineralwasser':'natural mineral water','kohlensäurehaltiges wasser':'carbonated water','quellwasser':'spring water','kohlensäure':'carbon dioxide','kohlendioxid':'carbon dioxide','salz':'salt','zucker':'sugar','essig':'vinegar','tomaten':'tomatoes',
 'agua':'water','agua mineral':'mineral water','agua mineral natural':'natural mineral water','agua carbonatada':'carbonated water','agua con gas':'carbonated water','dióxido de carbono':'carbon dioxide','gas carbónico':'carbon dioxide','sal':'salt','azúcar':'sugar','vinagre':'vinegar',
 'acqua':'water','acqua minerale':'mineral water','acqua minerale naturale':'natural mineral water','acqua gassata':'carbonated water','anidride carbonica':'carbon dioxide','sale':'salt','zucchero':'sugar','aceto':'vinegar','pomodori':'tomatoes',
 'água':'water','água mineral':'mineral water','água mineral natural':'natural mineral water','água gaseificada':'carbonated water','dióxido de carbono':'carbon dioxide','açúcar':'sugar',
 '水':'water','天然水':'natural water','炭酸水':'carbonated water','二酸化炭素':'carbon dioxide','食塩':'salt','砂糖':'sugar','矿泉水':'mineral water','天然矿泉水':'natural mineral water','二氧化碳':'carbon dioxide','食用盐':'salt','白砂糖':'sugar'
}));

function vvLabelScreen(raw,language=''){
 if(vvDefiniteCarmine(raw)||vvMandatoryAnimalReasons(raw).length)return '';
 const full=String(raw??'').trim();if(!full||full.length>3500||/[,;]\s*$/.test(full)||vvLabelMissing.test(full)||/\.{3}|…|\[\s*(?:illegible|unreadable|unknown)\s*\]/i.test(full))return '';
 const lang=String(language||'').toLowerCase().split(/[-_]/)[0];
 // Cross-contact statements are not ingredients; mandatory allergen declarations are not ignored.
 const beforeAdvisory=vvBeforeAdvisory(full);
 let source=beforeAdvisory.replace(/^\s*(?:ingrédients|zutaten|ingredientes|ingredienti|成分|原材料名|配料)\s*[:：]\s*/i,'').trim();
 let t=parseIngredients(source),screen=t;
 if(!t||vvLabelMissing.test(t))return '';
 // For explicit foreign text or unmarked simple foreign labels, translate only complete exact lists.
 const parts=t.replace(/[。.;；]+$/,'').split(/[,;、，；]/).map(x=>x.trim().toLowerCase()).filter(Boolean);
 const translated=parts.length&&parts.every(x=>vvSimpleLabelTerms.has(x));
 if(translated&&(lang!=='en'||!vvLabelEnglish.test(t)))screen=parts.map(x=>vvSimpleLabelTerms.get(x)).join(', ');
 else if(lang&&lang!=='en')return '';
 else if(/[^\x00-\x7F\u00A0-\u024F\u2000-\u206F\u20AC\u2122]/.test(t))return '';
 else if(!lang&&(!vvLabelEnglish.test(t)||parts.some(x=>/[a-z]{3}/i.test(x)&&!vvLabelEnglish.test(x)&&!/^e\s*\d{3}[a-z]?$/i.test(x))))return '';
 if(!quality(screen)||!vvLabelEnglish.test(screen)||classify(screen).status!=='Vegan')return '';
 const checked=stripPlant(screen).replace(/\b(?:microbial|vegetable|plant[ -]derived|plant[ -]based|fungal)\s+(?:rennet|enzymes?|lipase|glycerin(?:e)?|glycerol|mono[ -]?(?:and|&)\s*di[ -]?glycerides?|monoglycerides?|diglycerides?)\b/gi,'plant ingredient');
 if(vvLabelAnimal.test(checked)||vvLabelUncertain.test(checked))return '';
 const declared=/\bcontains\s*:?\s+(?!less than|\d+%)([^.;\n]+)/i.exec(beforeAdvisory);
 if(declared&&(classify(declared[1]).status==='Not Vegan'||vvLabelAnimal.test(stripPlant(declared[1]))))return '';
 return screen;
}

function vvUntrustedFoodIssue(name,raw){
 const n=clean(name).toLowerCase().normalize('NFKC');let t=parseIngredients(raw).toLowerCase().trim();
 // Translate only complete lists of exact known native-language ingredient terms.
 const native=t.replace(/^\s*(?:ingrédients|zutaten|ingredientes|ingredienti|成分|原材料名|配料)\s*[:：]\s*/i,'').replace(/[。.;；]+$/,'').split(/[,;、，；]/).map(x=>x.trim()).filter(Boolean);
 if(!/[,;、，；]\s*$|\.{3}|…/.test(t)&&native.length&&native.every(x=>vvSimpleLabelTerms.has(x)))t=native.map(x=>vvSimpleLabelTerms.get(x)).join(', ');
 if(!quality(t)||vvLabelMissing.test(t))return 'No complete ingredient list available.';
 // A curing solution alone is not the full formula of the product.
 if(/^\s*cured\s+with\b/i.test(String(raw??'')))return 'Only a curing solution is listed; the full product ingredient label is missing.';
 const simple=t.replace(/[.!。]+$/,'').trim();
 const single=!/[,;:()\/、，；]/.test(simple)&&simple.split(/\s+/).length<=5;
 const compound=/\b(?:flavou?red|seasoned|nacho|barbecue|bbq|spicy|pizza|cookies?|biscuits?|cakes?|muffins?|brownies?|dressings?|dips?|sauces?|sandwiches?|lasagn[ae]|puddings?|ice cream|granola bars?|protein bars?|tortilla chips?|cheese chips?|cream soups?|prepared meals?|flavoured|aromatisé|aromatizado|gewürzt|galletas|salsas|biscotti)\b/i;
 if(single&&compound.test(n))return 'Product name suggests a prepared or flavored food, but the ingredient field appears to contain only one ingredient.';
 const dairy=/\b(?:cheese|cheddar|parmesan|romano|mozzarella|gouda|feta|brie|cream cheese|sour cream|buttermilk|milk chocolate|fromage|queso|käse|formaggio|queijo)\b/i;
 const plant=/\b(?:vegan|plant[- ]based|plant[- ]derived|dairy[- ]free|non[- ]dairy|milk[- ]free|cheese[- ]free|(?:cheese|dairy) (?:alternative|substitute)|(?:cashew|almond|soy|soya|coconut|tofu|nut|pea) (?:cheese|cream)|vegan[eo]s?|végétalien(?:ne)?)\b/i;
 // The name is only a clue to a potentially incomplete source label, never a vegan-status override.
 if(single&&dairy.test(n)&&!plant.test(n))return 'The ingredient field may be incomplete; check the full product label.';
 return '';
}

function vvExternalIngredientConflict(ext){return !!(ext&&(Array.isArray(ext.ingredients_analysis_tags)&&ext.ingredients_analysis_tags.some(t=>/^(?:en:)?(?:non-vegan|not-vegan)$/.test(t))||Array.isArray(ext.allergens_tags)&&ext.allergens_tags.some(t=>/^(?:en:)?(?:eggs|milk|fish|crustaceans|molluscs)$/.test(t))));}

function vvNonFoodResult(raw,ext){
 raw=String(raw??'').trim();if(vvNestedAdvisoryParts(raw).unbalanced&&/\b(?:may\s+(?:also\s+)?contain|traces?\s+of)\b/i.test(raw))return {status:'Needs Verification',reasons:['Incomplete ingredient or precautionary statement boundary.'],explanation:'No reliable complete ingredient determination.',caution:'Check the full current ingredient label.'};const t=parseIngredients(raw),type=ext?._vvType||'unknown';
 const pending=(reason='No reliable ingredient origin determination from this product source.')=>({status:'Needs Verification',reasons:[],explanation:reason,caution:'Check the full package ingredients and manufacturer when ingredient origins are unclear.'});
 const pet=type==='petfood';
 if(vvDefiniteCarmine(raw))return vvAnimalResult(['Carmine or cochineal']);
 const declared=/\bcontains\s*:\s*([^.;\n]+)/i.exec(vvBeforeAdvisory(raw));
 const screened=stripPlant(t+(declared?' '+declared[1]:''));
 const explicit=[['Honey or bee products',/\b(?:honey|beeswax|cera alba|cera flava|propolis|royal jelly|mel extract|e901)\b/i],['Animal fat',/\b(?:lanolin|lanolin alcohol|wool wax|tallow|lard|sodium tallowate|suet)\b/i],['Gelatin',/\b(?:gelatin|gelatine|isinglass)\b/i],['Shellac',/\b(?:shellac|e904)\b/i],['Milk or dairy',/\b(?:milk powder|milk protein|whey|casein(?:ate)?|lactose|colostrum)\b/i],['Egg',/\b(?:albumen|ovalbumin|egg powder|egg protein)\b/i],['Fish or seafood',/\b(?:fish oil|fish meal|fishmeal|krill oil|anchovy oil)\b/i],['Meat',/\b(?:meat meal|chicken meal|beef meal|poultry meal|bone meal|animal digest|meat broth|bone broth)\b/i],['Animal proteins',/\b(?:collagen|keratin|elastin|silk(?: protein)?|hydroly[sz]ed silk)\b/i],['Animal colour',/\b(?:guanine|ci\s*75170)\b/i]];
 const reasons=[...(pet?animalRules:[animalRules[0],animalRules[1],...explicit]).filter(([,re])=>re.test(screened)).map(([name])=>name),...vvExplicitAdditionalAnimal(screened)];
 if(reasons.length&&(quality(t)||declared||/\b(?:ingredients?|inci)\s*[:：]/i.test(raw)))return vvAnimalResult(reasons);
 if(!quality(t)||raw.length>3500||/\[\s*(?:unreadable|illegible|unknown)\s*\]|\.{3}|…|[,;]\s*$|\b(?:nutrition facts|directions for use|keep out of reach|learn more|visit our|see label|not disclosed|parfum blend unspecified)\b/i.test(raw))return pending();
 if(!['beauty','cosmetics','product','household','petfood'].includes(type))return pending();
 const parts=t.replace(/[。.;；]+$/,'').split(/[,;、，；]/).map(x=>x.trim()).filter(Boolean);
 const safe=/^(?:aqua(?:\s*\(water\))?|water(?:\s*\(aqua\))?|distilled water|purified water|sodium chloride|sea salt|sodium bicarbonate|sodium carbonate|citric acid|sodium citrate|potassium chloride|silica|zinc oxide|titanium dioxide|coconut oil|cocos nucifera oil|olive oil|olea europaea oil|sunflower oil|helianthus annuus seed oil|shea butter|butyrospermum parkii butter|cocoa butter|aloe vera|aloe barbadensis leaf juice|jojoba oil|simmondsia chinensis seed oil|sodium hydroxide|potassium hydroxide|sodium benzoate|potassium sorbate|sodium cocoate|potassium cocoate|sodium olivate|potassium olivate|sodium lauryl sulfate|sodium laureth sulfate|cocamidopropyl betaine|decyl glucoside|coco glucoside|lauryl glucoside|xanthan gum|cellulose gum|hydroxyethylcellulose|carbomer|panthenol|niacinamide|phenoxyethanol|ethylhexylglycerin|tocopherol|ascorbic acid|mica|ci\s*7749[129]|citronellol|limonene|linalool|glycerin(?:e)?|glycerol|stearic acid|(?:magnesium|calcium) stearate|squalane|squalene|hyaluronic acid|fatty acids?)$/i;
 const petKnown=/^(?:pea protein|pea flour|peas|chickpeas?|lentils?|potato(?:es)?|sweet potatoes?|rice|brown rice|oats?|corn|wheat|barley|flaxseed(?: meal)?|canola oil|sunflower oil|coconut oil|carrots?|pumpkin|blueberries|(?:brewers?['’]?|nutritional) yeast|yeast|salt|water|vitamin [abcde](?:[1236])?|taurine|calcium carbonate|calcium phosphate|potassium chloride|magnesium oxide|iron sulfate|zinc sulfate|sodium selenite|copper sulfate|choline chloride|sodium chloride|glycerin|glycerol|soy lecithin|lecithin|(?:corn|potato|pea) starch|pectin|cellulose|inulin)$/i;
 const cosmeticINCI=/^(?:butane|isobutane|propane|alcohol denat\.?|oryza sativa(?: \(rice\))? starch|cetrimonium chloride|parfum(?: \(fragrance\))?|fragrance|tetramethyl\s*acetyloctahydronaphthalenes|vanillin|alpha-isomethyl ionone|phytantriol|ethylhexyl salicylate|geraniol|hexyl cinnamal|benzyl salicylate|hydroxycitronellal|distearyldimonium chloride|sodium coco-sulfate|coco-glucoside|cocamidopropyl hydroxysultaine|sodium hyaluronate|kaolin|guar hydroxypropyltrimonium chloride|methyl benzoate|glyceryl oleate|hydroxypropyl guar hydroxypropyltrimonium chloride|aloe barbadensis leaf juice powder|hydrogenated palm glycerides citrate|lecithin|ascorbyl palmitate|glycol distearate|glyceryl stearate|benzoic acid|sodium lactate|lactic acid|laureth-4|cocamide mea|humulus lupulus extract|propylene glycol|formic acid|propanediol|polyquaternium-10|polyquaternium-7|tetrasodium glutamate diacetate|sodium lauroyl methyl isethionate|sodium methyl cocoyl taurate|peg-7 glyceryl cocoate|peg-120 methyl glucose trioleate|pentylene glycol|caprylyl glycol)$/i;
 const recognized=part=>{
  const normalized=part.replace(/\s*\([^)]*\)\s*$/,'').replace(/^(?:vegetable|plant[ -]derived|olive[ -]derived|microbial|synthetic)\s+/i,'').trim();
  if(safe.test(part)||safe.test(normalized))return true;
  if(!pet&&/^(?:synthetic\s+beeswax|(?:plant[ -]based|plant[ -]derived|synthetic|vegan)\s+(?:collagen|keratin|silk(?: protein)?))$/i.test(part))return true;
  if(!pet&&(cosmeticINCI.test(part)||cosmeticINCI.test(normalized)))return true;
  return pet&&(petKnown.test(part)||petKnown.test(normalized))&&!vvExplicitAdditionalAnimal(stripPlant(part)).length;
 };
 if(!parts.length||parts.some(x=>!recognized(x)))return pending('Some ingredient names or sources are not reliably recognized. Check the complete label or manufacturer.');
 const warnings=vvOriginWarning(t);
 for(const part of parts)if(/\b(?:sodium lauryl sulfate|sodium laureth sulfate|cocamidopropyl betaine|cocamidopropyl hydroxysultaine|taurine|tocopherol|panthenol|parfum|fragrance|glyceryl oleate|glyceryl stearate|glycol distearate|distearyldimonium chloride|phytantriol|sodium hyaluronate|ascorbyl palmitate|laureth-4|cocamide mea|cetrimonium chloride)\b/i.test(part)&&!/(?:vegetable|plant[ -]derived|synthetic|coconut|microbial)/i.test(part))warnings.push(part.toLowerCase());
 return {status:'Vegan',reasons:['No explicitly animal-derived ingredients detected.'],explanation:'Vegan by ingredient-text screening.',ambiguityWarnings:[...new Set(warnings)],caution:(warnings.length?'Ingredient-source notice: '+[...new Set(warnings)].join(', ')+'. Source is unspecified; confirm with the manufacturer if needed. ':'')+'This is ingredient screening, not manufacturer certification, cruelty-free verification or confirmation of nutritional suitability.'};
}
export {classify,vvNonFoodResult,vvUntrustedFoodIssue,vvExternalIngredientConflict,vvLabelScreen,quality};
export const RULE_VERSION="8b18610f4565fc55";
