import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {randomUUID} from 'node:crypto';
const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
const between=(a,b)=>{const start=html.indexOf(a),end=html.indexOf(b,start);assert(start>=0&&end>start);return html.slice(start,end);};
const src=[
  between('let vvAuthEpoch=0,','function vvStoredSession'),
  between('async function checkAdmin(){','async function afterLogin'),
  between('const vvAnalyticsQueueKey=','window.addEventListener(\'online\',()=>void vvFlushEvents())'),
  between('const vvUsageKeys=','async function vvUsageLoad')
].join('\n');
const storage=(map=new Map())=>({get length(){return map.size},key:i=>[...map.keys()][i],getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,String(v)),removeItem:k=>map.delete(k)});
function env({local=storage(),search='',admin=false,restoring=false,online=true}={}){
 const sent=[],sessionStorage=storage();
 const ctx=vm.createContext({AUTHKEY:'auth-test',isAdmin:false,user:{id:'owner'},accountUI(){},$(){return {}},localStorage:local,sessionStorage,location:{search},URLSearchParams,navigator:{onLine:online},document:{hidden:false},crypto:{randomUUID},console,BASE:'https://example.invalid',headers:()=>({}),vvGs1Key:()=> '0123456789012',clean:s=>String(s),AbortController,setTimeout,clearTimeout,request:async(path,options)=>{if(path.includes('vv_admins'))return admin?[{user_id:'owner'}]:[];sent.push({path,options});return null;},fetch:async(path,options)=>{sent.push({path,options});return {ok:true}}});
 vm.runInContext(src,ctx); const run=code=>vm.runInContext(code,ctx);if(restoring)run('vvRestoring=true');return {ctx,run,sent,local};
}
async function capture(e){e.run("vvUsageVisible();vvUsageRecordScan('test');vvEvent('product_view','0123456789012','test','test','main')");await e.run('vvUsageFlush()');await e.run('vvFlushEvents()');await new Promise(r=>setTimeout(r,0));}
const publicUser=env();await capture(publicUser);
assert.equal(publicUser.sent.filter(x=>x.path.includes('vv_record_usage')).length,2);
assert.equal(publicUser.sent.filter(x=>x.path.includes('vv_record_analytics')).length,1);
const owner=env({admin:true});assert.equal(await owner.run('checkAdmin()'),true);
await capture(owner);owner.run('isAdmin=false;user=null');await capture(owner);assert.equal(owner.sent.length,0);
const reloaded=env({local:owner.local});await capture(reloaded);assert.equal(reloaded.sent.length,0);
const explicit=env({search:'?vv_internal=1'});await capture(explicit);assert.equal(explicit.sent.length,0);
const otherTab=env({local:explicit.local});await capture(otherTab);assert.equal(otherTab.sent.length,0);
const restoring=env({restoring:true});await capture(restoring);assert.equal(restoring.sent.length,0);restoring.run('vvRestoring=false');await capture(restoring);assert.equal(restoring.sent.length,3);
const queued=env({online:false});await capture(queued);assert.equal(queued.sent.length,0);queued.run('vvMarkAnalyticsInternalDevice();navigator.onLine=true');await capture(queued);assert.equal(queued.sent.length,0);
const ordinaryAccount=env();assert.equal(await ordinaryAccount.run('checkAdmin()'),false);await capture(ordinaryAccount);assert.equal(ordinaryAccount.sent.length,3);
const disabled={get length(){throw Error('blocked')},getItem(){throw Error('blocked')},setItem(){throw Error('blocked')},removeItem(){throw Error('blocked')}};
const privateTest=env({search:'?vv_internal=1',local:disabled});await capture(privateTest);assert.equal(privateTest.sent.length,0);
console.log('PASS: normal traffic, ordinary accounts, admin sign-in, logout, reload, internal link, other tab, auth restoration, blocked storage and queued events.');
