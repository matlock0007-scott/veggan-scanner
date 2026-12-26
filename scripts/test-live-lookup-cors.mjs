import assert from 'node:assert/strict';
let handler;let calls=0;
globalThis.Deno={env:{get:()=>undefined},serve:f=>handler=f};
globalThis.fetch=async()=>{calls++;return new Response(null,{status:404});};
await import('../supabase/functions/vv-live-product-lookup-v1/index.ts');
const url='https://test.invalid/functions/v1/vv-live-product-lookup-v1';
const allowed=['https://verifiedvegan.app','https://www.verifiedvegan.app','https://matlock0007-scott.github.io'];
const cases=[];
for(const origin of allowed){
 const opt=await handler(new Request(url,{method:'OPTIONS',headers:{Origin:origin,'Access-Control-Request-Method':'GET','Access-Control-Request-Headers':'authorization,apikey'}}));
 assert.equal(opt.status,204);assert.equal(opt.headers.get('access-control-allow-origin'),origin);assert.equal(opt.headers.get('vary'),'Origin');cases.push('preflight '+origin);
 const res=await handler(new Request(url+'?barcode=827854005919',{headers:{Origin:origin}}));
 assert.equal(res.status,200);assert.equal(res.headers.get('access-control-allow-origin'),origin);assert.equal(res.headers.get('vary'),'Origin');assert.deepEqual((await res.json()).products,[]);cases.push('lookup '+origin);
}
for(const origin of ['https://evil.example','https://verifiedvegan.app.evil.example','null']){
 const res=await handler(new Request(url,{method:'OPTIONS',headers:{Origin:origin}}));
 assert.equal(res.headers.get('access-control-allow-origin'),null);cases.push('reject '+origin);
}
const post=await handler(new Request(url,{method:'POST',headers:{Origin:allowed[0]}}));assert.equal(post.status,405);assert.equal(post.headers.get('access-control-allow-origin'),allowed[0]);cases.push('method error CORS');
const invalid=await handler(new Request(url+'?barcode=bad',{headers:{Origin:allowed[0]}}));assert.equal(invalid.status,400);assert.equal(invalid.headers.get('access-control-allow-origin'),allowed[0]);cases.push('invalid input CORS');
const noorigin=await handler(new Request(url+'?barcode=827854005919'));assert.equal(noorigin.status,200);assert.equal(noorigin.headers.get('access-control-allow-origin'),null);cases.push('non-browser unchanged');
assert.equal(calls,1);cases.push('shared cached response retains request-specific CORS');
console.log(cases.length+' tests passed: '+cases.join('; '));
