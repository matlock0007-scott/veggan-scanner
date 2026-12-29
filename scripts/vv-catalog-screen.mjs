import {classify,vvNonFoodResult,vvUntrustedFoodIssue,vvLabelScreen,RULE_VERSION} from '../supabase/functions/vv-live-product-lookup-v1/screen-core.mjs';
export const VERSION=RULE_VERSION+'-catalog-v1';
export function category(name=''){
 const q=String(name).toLowerCase().normalize('NFKC');
 if(/\b(?:dog|cat|pet)\s+(?:food|treats?|kibble)\b/.test(q))return 'petfood';
 if(/\b(?:shampoo|conditioner|lipstick|lip balm|body lotion|body wash|body butter|face cream|mascara|makeup|cosmetics?|sunscreen|deodorant|toothpaste|moisturizer|moisturiser|face wash)\b/.test(q))return 'beauty';
 if(/\b(?:detergent|dish soap|laundry soap|cleaning spray|household cleaner|dishwasher tablets?|fabric softener)\b/.test(q))return 'product';
 if(/\bsoap\b/.test(q))return 'beauty';
 return '';
}
function balanced(s){const a=[];for(const c of s){if('([{'.includes(c))a.push(c);else if(')]}'.includes(c)&&a.pop()!=='([{'.charAt(')]}'.indexOf(c)))return false;}return a.length===0;}
export function screen(row){
 const raw=String(row.ingredients??'').trim(),name=row.name||'', inferred=category(name);
 const type=inferred||row.product_type||'food', lang=row.label_language||'en';
 const pending=(reason)=>({status:'Needs Verification',reasons:[reason],warnings:[]});
 if(!raw)return pending('No complete ingredient list available.');
 let r=type==='food'?classify(raw):vvNonFoodResult(raw,{_vvType:type});
 if(r.status==='Vegan'){
  const issue=type==='food'?vvUntrustedFoodIssue(name,raw):'';
  if(issue)return pending(issue);
  if(!balanced(raw))return pending('Ingredient label has incomplete or unbalanced ingredient sections.');
  if(type==='food'&&lang!=='en'&&!vvLabelScreen(raw,lang))return pending('The ingredient language could not be reliably interpreted.');
 }
 const reasons=Array.isArray(r.reasons)&&r.reasons.length?r.reasons:[r.explanation||'Ingredient evidence could not support a reliable decision.'];
 const warnings=[...(r.ambiguityWarnings||[])];
 if(/\b(?:may\s+(?:also\s+)?contain|traces?\s+of|shared\s+(?:equipment|facility)|manufactured\s+in\s+a\s+facility|processed\s+in\s+a\s+facility)\b/i.test(raw))warnings.push('Cross-contact or precautionary label statement present; check the original label.');
 if(!['Vegan','Not Vegan','Needs Verification'].includes(r.status))throw new Error('Unexpected classification status');
 return {status:r.status,reasons,warnings:[...new Set(warnings)]};
}
