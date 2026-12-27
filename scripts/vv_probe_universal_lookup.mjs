import assert from 'node:assert/strict';
const res=await fetch('https://verifiedvegan.app/index.html?vv_durable_lookup_smoke=20261226',{headers:{'Cache-Control':'no-cache'},signal:AbortSignal.timeout(20000)});
assert.equal(res.status,200);
const html=await res.text();
assert(html.includes('async function vvCacheExternalIdentity(b)'));
assert(html.includes('const savedIdentity=catalog.matches.length?null:await vvPublicImportedIdentity(b)'));
assert(html.includes("await vvCacheExternalIdentity(b)"));
console.log('Production website is serving the new persistent exact-barcode lookup client.');
