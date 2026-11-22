import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
const source=read('_worker.js');
const {handler}=new Function(source.replace('export default {','const handler = {')+'\nreturn {handler};')();
const root='https://sajumilseo.test';
const KEY='85DB562A-C11D4B06-A2335A6B-8C079166';
const chartA={year:{s:0,b:4},month:{s:2,b:2},day:{s:4,b:6},hour:{s:6,b:8}};
const chartB={year:{s:2,b:6},month:{s:4,b:7},day:{s:6,b:2},hour:null};

function fakeDb({missingTable=false}={}){
 const rows=new Map(),log=[];let tableExists=!missingTable;
 const db={prepare(sql){return {bind(...args){
  const guard=()=>{if(!tableExists&&/global_licenses/.test(sql)&&!/CREATE TABLE/.test(sql))throw Error('D1_ERROR: no such table: global_licenses');};
  return {
   async first(){guard();if(/SELECT product,input,status FROM global_licenses/.test(sql))return rows.get(args[0])||null;return null;},
   async run(){
    guard();log.push(sql);
    if(/^INSERT INTO global_licenses/.test(sql)&&!rows.has(args[0]))rows.set(args[0],{sale_id:args[1],product:args[2],input:args[3],status:'active'});
    if(/SET status='revoked'/.test(sql)&&rows.has(args[0]))rows.get(args[0]).status='revoked';
    return {success:true};
   }};
 },async run(){if(/CREATE TABLE IF NOT EXISTS global_licenses/.test(sql)){tableExists=true;log.push(sql);}return {success:true};}};}};
 return {db,rows,log};
}
function env(db,extra={}){
 return {DB:db,ENABLE_GLOBAL_PAYMENTS:'true',GUMROAD_PRODUCT_ID:'prod_ABC123==',GUMROAD_PRODUCT_URL:'https://sajumilseo.gumroad.com/l/report',...extra};
}
function unlockRequest(body,headers={}){
 return new Request(root+'/api/global-unlock?lang='+(body.locale||'en'),{method:'POST',
  headers:{'Content-Type':'application/json','Origin':root,...headers},body:JSON.stringify(body)});
}
async function withGumroad(reply,run){
 const old=globalThis.fetch,calls=[];
 globalThis.fetch=async(url,init)=>{calls.push({url:String(url),body:Object.fromEntries(new URLSearchParams(init.body))});return reply();};
 try{return await run(calls);}finally{globalThis.fetch=old;}
}
const ok=(purchase={})=>()=>new Response(JSON.stringify({success:true,uses:0,purchase:{product_id:'prod_ABC123==',sale_id:'sale_1',refunded:false,chargebacked:false,disputed:false,email:'buyer@example.com',...purchase}}),{status:200});

test('global config stays off unless the flag, D1, product id and a Gumroad URL are all set',async()=>{
 const get=async e=>(await handler.fetch(new Request(root+'/api/global-config'),e)).json();
 assert.deepEqual(await get({}),{enabled:false,priceUsd:12,buyUrl:null});
 assert.equal((await get(env(fakeDb().db,{ENABLE_GLOBAL_PAYMENTS:'false'}))).enabled,false);
 assert.equal((await get(env(fakeDb().db,{GUMROAD_PRODUCT_URL:'https://evil.example/l/report'}))).enabled,false,'only gumroad.com hosts');
 assert.equal((await get(env(fakeDb().db,{GUMROAD_PRODUCT_URL:'http://sajumilseo.gumroad.com/l/report'}))).enabled,false,'https only');
 assert.deepEqual(await get(env(fakeDb().db)),{enabled:true,priceUsd:12,buyUrl:'https://sajumilseo.gumroad.com/l/report'});
});

test('unlock is refused while global sales are off and never calls Gumroad',async()=>{
 await withGumroad(()=>{throw Error('must not call Gumroad');},async()=>{
  const r=await handler.fetch(unlockRequest({locale:'en',licenseKey:KEY,product:'personal',pillars:chartA}),{});
  assert.equal(r.status,503);
 });
});

test('a verified key binds to the first chart, opens 17 chapters and stores only a hash',async()=>{
 const {db,rows,log}=fakeDb({missingTable:true});
 await withGumroad(ok(),async calls=>{
  const r=await handler.fetch(unlockRequest({locale:'en',licenseKey:KEY,product:'personal',pillars:chartA,concern:'career'}),env(db));
  assert.equal(r.status,200,await r.clone().text());
  const data=await r.json();
  assert.equal(data.purchased,true);assert.equal(data.kind,'international-personal');assert.equal(data.locale,'en');
  assert.equal(data.sections.length,17);assert.equal(data.matchesThisChart,true);
  assert.equal(data.preview,undefined,'buyers never get the owner-preview flag');
  assert.deepEqual(calls[0],{url:'https://api.gumroad.com/v2/licenses/verify',body:{product_id:'prod_ABC123==',license_key:KEY,increment_uses_count:'false'}});
  assert.ok(log.some(sql=>/CREATE TABLE IF NOT EXISTS global_licenses/.test(sql)),'table is created on first use');
  const [hash,row]=[...rows.entries()][0];
  assert.match(hash,/^[a-f0-9]{64}$/);
  const stored=JSON.stringify([...rows.entries()]);
  assert.ok(!stored.includes(KEY)&&!stored.includes('buyer@example.com'),'raw key and e-mail are never stored');
  assert.deepEqual(JSON.parse(row.input),{pillars:chartA,concern:'career'});
  assert.equal(row.sale_id,'sale_1');
 });
});

test('the same key on another chart or device reopens the bound report, in either language',async()=>{
 const {db}=fakeDb();
 await withGumroad(ok(),async()=>{
  await handler.fetch(unlockRequest({locale:'en',licenseKey:KEY,product:'personal',pillars:chartA}),env(db));
  const other=await (await handler.fetch(unlockRequest({locale:'ja',licenseKey:KEY,product:'compatibility',pair:{a:chartA,b:chartB,relationshipType:'friend'}}),env(db))).json();
  assert.equal(other.product,'personal');assert.equal(other.sections.length,17);assert.equal(other.locale,'ja');
  assert.equal(other.matchesThisChart,false);
  const reopen=await handler.fetch(unlockRequest({locale:'en',licenseKey:' '+KEY.toLowerCase()+' '}),env(db));
  assert.equal(reopen.status,200,'reopen needs only the key; case and spaces are normalized for the binding');
 });
});

test('a compatibility unlock opens 16 chapters for the submitted pair',async()=>{
 const {db}=fakeDb();
 await withGumroad(ok(),async()=>{
  const data=await (await handler.fetch(unlockRequest({locale:'ja',licenseKey:KEY,product:'compatibility',pair:{a:chartA,b:chartB,relationshipType:'couple'}}),env(db))).json();
  assert.equal(data.kind,'international-compatibility');assert.equal(data.sections.length,16);assert.equal(data.purchased,true);
 });
});

test('refunded, charged-back or disputed purchases are refused and revoke an existing binding',async()=>{
 const {db,rows}=fakeDb();
 await withGumroad(ok(),()=>handler.fetch(unlockRequest({locale:'en',licenseKey:KEY,product:'personal',pillars:chartA}),env(db)));
 for(const flag of [{refunded:true},{chargebacked:true},{disputed:true}]){
  await withGumroad(ok(flag),async()=>{
   const r=await handler.fetch(unlockRequest({locale:'en',licenseKey:KEY,product:'personal',pillars:chartA}),env(db));
   assert.equal(r.status,403,JSON.stringify(flag));
  });
 }
 assert.equal([...rows.values()][0].status,'revoked');
});

test('unknown keys, wrong products, bad input and Gumroad outages fail safely',async()=>{
 const {db,rows}=fakeDb();
 await withGumroad(()=>new Response(JSON.stringify({success:false,message:'That license does not exist for the provided product.'}),{status:404}),async()=>{
  assert.equal((await handler.fetch(unlockRequest({locale:'en',licenseKey:KEY,product:'personal',pillars:chartA}),env(db))).status,404);
 });
 await withGumroad(ok({product_id:'someone_elses_product'}),async()=>{
  assert.equal((await handler.fetch(unlockRequest({locale:'en',licenseKey:KEY,product:'personal',pillars:chartA}),env(db))).status,404);
 });
 await withGumroad(()=>{throw Error('network down');},async()=>{
  assert.equal((await handler.fetch(unlockRequest({locale:'en',licenseKey:KEY,product:'personal',pillars:chartA}),env(db))).status,502);
 });
 await withGumroad(ok(),async calls=>{
  assert.equal((await handler.fetch(unlockRequest({locale:'en',licenseKey:'<script>',product:'personal',pillars:chartA}),env(db))).status,400);
  assert.equal(calls.length,0,'malformed keys never reach Gumroad');
  const noChart=await handler.fetch(unlockRequest({locale:'en',licenseKey:KEY}),env(db));
  assert.equal(noChart.status,400,'a first unlock needs a chart');
  assert.match((await noChart.json()).error,/Calculate your chart/);
  assert.equal((await handler.fetch(unlockRequest({locale:'en',licenseKey:KEY,product:'personal',pillars:{year:{s:99,b:0}}}),env(db))).status,400);
 });
 assert.equal(rows.size,0,'nothing is bound by failed attempts');
 const cross=await handler.fetch(unlockRequest({locale:'en',licenseKey:KEY,product:'personal',pillars:chartA},{Origin:'https://evil.example'}),env(db));
 assert.equal(cross.status,403);
});

test('the per-IP limiter stops unlock bursts before Gumroad is called',async()=>{
 const {db}=fakeDb(),keys=[];
 await withGumroad(()=>{throw Error('must not call Gumroad');},async()=>{
  const r=await handler.fetch(unlockRequest({locale:'ja',licenseKey:KEY,product:'personal',pillars:chartA},{'CF-Connecting-IP':'198.51.100.4'}),
   env(db,{CHECKOUT_LIMITER:{async limit({key}){keys.push(key);return {success:false};}}}));
  assert.equal(r.status,429);
  assert.match((await r.json()).error,/1分/);
 });
 assert.deepEqual(keys,['unlock:198.51.100.4']);
});

test('reader accepts verified purchases and labels them as purchases, not owner previews',()=>{
 const nodes=[];
 class Node{constructor(tag){this.tagName=tag;this.children=[];this.attributes={};this.classList={add(){},remove(){},toggle(){}};this.dataset={};this.hidden=false;this.textContent='';nodes.push(this);}
  append(...c){this.children.push(...c);}replaceChildren(...c){this.children=c;}setAttribute(k,v){this.attributes[k]=v;}addEventListener(){}querySelectorAll(){return [];}}
 const win={document:{createElement:t=>new Node(t)},navigator:{},console};win.window=win;
 vm.runInNewContext(read('global-premium-reader.js'),win);
 const internationalPersonalReport=new Function(source.replace('export default {','const handler = {')+'\nreturn internationalPersonalReport;')();
 const report={...internationalPersonalReport(chartA,'en',{}),purchased:true};
 assert.deepEqual({...win.SajuPremiumReader.validate(report)},{locale:'en',expected:17});
 win.SajuPremiumReader.render(report,new Node('div'));
 const text=nodes.map(n=>n.textContent).join('|');
 assert.match(text,/YOUR SAJU MILSEO READING/);
 assert.match(text,/One-time purchase · license verified/);
 assert.doesNotMatch(text,/Owner preview only|PRIVATE MANUSCRIPT REVIEW/);
 assert.throws(()=>win.SajuPremiumReader.validate({...report,purchased:false}),/INVALID_MANUSCRIPT/);
});

test('checkout module talks only to the two global endpoints, writes no HTML and stores no key',()=>{
 const module=read('global-checkout.js');
 const fetched=[...module.matchAll(/fetch\('([^']+)'/g)].map(m=>m[1]);
 assert.deepEqual(fetched,['/api/global-config','/api/global-unlock?lang=']);
 assert.doesNotMatch(module,/innerHTML|localStorage|sessionStorage|admin-preview|create-checkout/);
 assert.match(module,/u\.hostname==='gumroad\.com'\|\|u\.hostname\.endsWith\('\.gumroad\.com'\)/);
 for(const page of ['en.html','ja.html','en-compatibility.html','ja-compatibility.html']){
  const html=read(page);
  assert.match(html,/id="global-reopen" data-global-sale="on" hidden/);
  assert.match(html,/data-global-sale="off"/);
 }
 assert.match(read('en-compatibility.html'),/<div id="pair-checkout"><\/div>/);
 assert.match(read('global-compatibility.js'),/checkout\.replaceChildren\(\)/);
});
