const fs=require('fs'),acorn=require('internal/deps/acorn/acorn/dist/acorn'),walk=require('internal/deps/acorn/acorn-walk/dist/walk');
const path=require('path'); const root=path.resolve(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const main=[...html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)].filter(x=>!x[1].includes('ld+json')&&x[2].trim()).sort((a,b)=>b[2].length-a[2].length)[0][2];
const ast=acorn.parse(main,{ecmaVersion:'latest',sourceType:'script'});
const defs=new Map();
for(const n of ast.body){if(n.type==='FunctionDeclaration'&&n.id)defs.set(n.id.name,{n,code:main.slice(n.start,n.end)});
if(n.type==='VariableDeclaration')for(const d of n.declarations)if(d.id.type==='Identifier')defs.set(d.id.name,{n:d,code:n.kind+' '+main.slice(d.start,d.end)+';'});}
const roots=['classify','vvNonFoodResult','vvUntrustedFoodIssue','vvExternalIngredientConflict','vvLabelScreen','quality'];
const done=new Set(),visiting=new Set();
function add(name){if(done.has(name)||visiting.has(name))return;visiting.add(name);const d=defs.get(name);if(!d)throw Error(name);
 const locals=new Set(), refs=new Set();
 function pat(n){if(!n)return;if(n.type==='Identifier')locals.add(n.name);else if(n.type==='RestElement')pat(n.argument);else if(n.type==='AssignmentPattern')pat(n.left);else if(n.type==='ArrayPattern')n.elements.forEach(pat);else if(n.type==='ObjectPattern')n.properties.forEach(p=>pat(p.type==='Property'?p.value:p.argument))}
 walk.full(d.n,n=>{if(n.type==='VariableDeclarator')pat(n.id);else if(/Function/.test(n.type)){n.params?.forEach(pat);if(n.id)pat(n.id)}else if(n.type==='CatchClause')pat(n.param);});
 walk.fullAncestor(d.n,(n,_,anc)=>{if(n.type!=='Identifier')return;const p=anc.at(-2);if(p?.type==='MemberExpression'&&p.property===n&&!p.computed)return;if(p?.type==='Property'&&p.key===n&&!p.computed&&!p.shorthand)return;if(defs.has(n.name)&&!locals.has(n.name))refs.add(n.name)});
 for(const ref of refs)add(ref);
 visiting.delete(name);done.add(name);
}
roots.forEach(add);

const selected=[...done].sort((a,b)=>defs.get(a).n.start-defs.get(b).n.start);
const code=selected.map(x=>defs.get(x).code).join('\n\n');
const version=require('crypto').createHash('sha256').update(code).digest('hex').slice(0,16);
const output=('// Generated from the existing app classifier. Do not manually change rules.\n'+code+'\nexport {classify,vvNonFoodResult,vvUntrustedFoodIssue,vvExternalIngredientConflict,vvLabelScreen,quality};\nexport const RULE_VERSION="'+version+'";\n');
// Keep the browser's persisted-catalog version coupled to the generated classifier.
const catalog=fs.readFileSync(path.join(root,'supabase/functions/vv-live-product-lookup-v1/catalog-screen.mjs'),'utf8');
const suffix=catalog.match(/export const VERSION=RULE_VERSION\+'(-catalog-v\d+)'/);
if(!suffix)throw Error('Catalog version suffix unavailable');
const currentMarker=/const vvCurrentCatalogScreenVersion='[a-f0-9]{16}-catalog-v\d+';/g;
if((html.match(currentMarker)||[]).length!==1)throw Error('Expected exactly one browser catalog version marker');
const embeddedMarker=/const VERSION='[a-f0-9]{16}-catalog-v\d+';/g;
if((html.match(embeddedMarker)||[]).length!==1)throw Error('Expected exactly one embedded classifier version');
const updatedHtml=html.replace(currentMarker,"const vvCurrentCatalogScreenVersion='"+version+suffix[1]+"';").replace(embeddedMarker,"const VERSION='"+version+suffix[1]+"';");
if(process.argv.includes('--check')){if(updatedHtml!==html)throw Error('Browser catalog version is stale; regenerate classifier');}else if(updatedHtml!==html)fs.writeFileSync(path.join(root,'index.html'),updatedHtml);
const destination=path.join(root,'supabase/functions/vv-live-product-lookup-v1/screen-core.mjs');
if(process.argv.includes('--check')){if(fs.readFileSync(destination,'utf8')!==output)throw Error('App classifier changed: regenerate screen-core.mjs and rerun tests before edge deployment.');}else fs.writeFileSync(destination,output);
const entry=path.join(root,'supabase/functions/vv-live-product-lookup-v1/index.ts');
const entryText=fs.readFileSync(entry,'utf8');
const liveVersion=require('crypto').createHash('sha256').update(output).update(catalog).digest('hex').slice(0,16);
const liveMarker=/const LIVE_SCREEN_VERSION="[a-f0-9]{16}";/g;
if((entryText.match(liveMarker)||[]).length!==1)throw Error('Expected exactly one live screen version marker');
const updatedEntry=entryText.replace(liveMarker,'const LIVE_SCREEN_VERSION="'+liveVersion+'";');
if(process.argv.includes('--check')){if(updatedEntry!==entryText)throw Error('Live screen version stale; regenerate classifier');}else if(updatedEntry!==entryText)fs.writeFileSync(entry,updatedEntry);
console.log('Classifier parity version',version,'live',liveVersion);

