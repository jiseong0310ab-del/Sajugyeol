import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import worker from '../_worker.js';
import {chartKey} from '../v2/catalog.mjs';
import {paidCollection} from '../server-v2/premium-engine.mjs';

let DatabaseSync=null;
try{({DatabaseSync}=await import('node:sqlite'));}catch{}

// Minimal D1 over node:sqlite: prepare().bind().run()/first()/all().
function d1(){
 const db=new DatabaseSync(':memory:');
 const stmt=(sql,args=[])=>({
  bind:(...next)=>stmt(sql,next),
  async run(){const r=db.prepare(sql).run(...args);return {success:true,meta:{changes:r.changes}};},
  async first(){return db.prepare(sql).get(...args)??null;},
  async all(){return {results:db.prepare(sql).all(...args)};}
 });
 return {prepare:sql=>stmt(sql),raw:db};
}
// Compare direct renderer with the exact solar-term input passed by the worker.
const source=readFileSync(new URL('../_worker.js',import.meta.url),'utf8');
const terms=JSON.parse(source.match(/const COMPAT_SOLAR_TERMS=(\{[^\n]+\});/)[1]);
const root='https://milseo.test';
const sha=s=>createHash('sha256').update(s).digest('hex');
const seoulNow=()=>{const d=new Date(Date.now()+9*3600000);return d.toISOString().replace(/[-:T]/g,'').slice(0,14);};
const chart={year:{s:6,b:6},month:{s:4,b:2},day:{s:6,b:6},hour:{s:2,b:2},meta:{sex:'female',birthYear:1990,startYears:4.3}};
const partner={year:{s:8,b:2},month:{s:0,b:2},day:{s:1,b:7},hour:null,meta:{sex:'male',birthYear:1992,startYears:7}};
const env=db=>({DB:db,PAYAPP_USERID:'seller',PAYAPP_LINKKEY:'k'.repeat(30),PAYAPP_LINKVAL:'v'.repeat(30),PAYAPP_REQUEST_KEY:'r'.repeat(20),ENTITLEMENT_SECRET:'e'.repeat(40),ENABLE_PAYMENTS:'true',LEGAL_READY:'true',ASSETS:{fetch(){return new Response('asset')}}});
const post=(path,body,headers={})=>new Request(root+path,{method:'POST',headers:{'Content-Type':'application/json',Origin:root,...headers},body:JSON.stringify(body)});
const cookieOf=res=>(res.headers.get('set-cookie')||'').split(';')[0];
function payappStub(calls){
 return async(url,init)=>{
  assert.equal(url,'https://api.payapp.kr/oapi/v2');
  const form=new URLSearchParams(init.body);calls.push(form);
  return new Response('state=1&mul_no='+(1000+calls.length)+'&payurl='+encodeURIComponent('https://payapp.kr/L/abc'+calls.length));
 };
}
function feedback(e,form,state,stamp=seoulNow()){
 const body=new URLSearchParams({userid:e.PAYAPP_USERID,linkkey:e.PAYAPP_LINKKEY,linkval:e.PAYAPP_LINKVAL,responsedate:stamp,hash:sha(e.PAYAPP_USERID+stamp+e.PAYAPP_REQUEST_KEY),
  var1:form.get('var1'),var2:form.get('var2'),price:form.get('price'),mul_no:form.get('mul'),pay_state:state});
 return new Request(root+'/api/v2/payapp-feedback',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:body.toString()});
}
async function buy(e,calls,product='future',extra={}){
 const res=await worker.fetch(post('/api/v2/checkout',{product,locale:'ko',phone:'010-1234-5678',a:chart,...extra}),e);
 assert.equal(res.status,200,await res.clone().text());
 const out=await res.json(),form=calls.at(-1);form.set('mul',String(1000+calls.length));
 return {out,form};
}

test('checkout is closed until payments, legal notice and secrets are all set',async()=>{
 const db=DatabaseSync?d1():{};
 for(const change of [{ENABLE_PAYMENTS:'false'},{LEGAL_READY:'false'},{ENTITLEMENT_SECRET:'short'},{PAYAPP_REQUEST_KEY:''}]){
  const res=await worker.fetch(post('/api/v2/checkout',{product:'future',phone:'01012345678',a:chart}),{...env(db),...change});
  assert.equal(res.status,503);
 }
 const config=await (await worker.fetch(new Request(root+'/api/v2/config'),{...env(db),ENABLE_PAYMENTS:'false'})).json();
 assert.deepEqual(config.payments,{krw:false,usd:false});
});

test('Korean checkout: KRW price, PayApp request, verified feedback, cookie access to that collection only',{skip:!DatabaseSync&&'node:sqlite unavailable'},async()=>{
 const db=d1(),e=env(db),calls=[],realFetch=globalThis.fetch;globalThis.fetch=payappStub(calls);
 try{
  assert.equal((await worker.fetch(post('/api/v2/checkout',{product:'future',phone:'01012345678',a:chart},{Origin:'https://evil.test'}),e)).status,403);
  assert.equal((await worker.fetch(post('/api/v2/checkout',{product:'future',phone:'12345',a:chart}),e)).status,400);
  assert.equal((await worker.fetch(post('/api/v2/checkout',{product:'relationships',phone:'01012345678',a:chart}),e)).status,400,'compatibility needs two charts');
  const {out,form}=await buy(e,calls);
  assert.equal(form.get('price'),'9900');
  assert.equal(form.get('var2'),'MILSEO_future_9900');
  assert.equal(form.get('recvphone'),'01012345678');
  assert.equal(form.get('feedbackurl'),root+'/api/v2/payapp-feedback');
  assert.match(form.get('returnurl'),new RegExp('^'+root+'/\\?order='+out.orderId+'&claim=[0-9a-f]{64}$'));
  assert.match(form.get('goodname'),/미래와 운세/);
  const stored=db.raw.prepare('SELECT * FROM v2_orders').get();
  assert.equal(stored.amount,9900);assert.equal(stored.currency,'KRW');
  assert.doesNotMatch(stored.chart,/1234|5678|phone/,'no phone number stored');
  assert.notEqual(stored.claim_hash,out.claim,'claim token stored only as a hash');

  // Unpaid: claim reports pending, reading is refused.
  let res=await worker.fetch(post('/api/v2/claim',{orderId:out.orderId,claim:out.claim}),e);
  assert.deepEqual(await res.json(),{status:'pending'});
  // Forged or mismatched feedback is rejected.
  const bad=new URLSearchParams(form);bad.set('price','100');
  assert.equal(await (await worker.fetch(feedback(e,bad,'4'),e)).text(),'FAIL');
  const forged=feedback({...e,PAYAPP_REQUEST_KEY:'wrong'},form,'4');
  assert.equal((await worker.fetch(forged,e)).status,403);
  const stale=feedback(e,form,'4','20200101000000');
  assert.equal((await worker.fetch(stale,e)).status,403);
  // Real approval.
  assert.equal(await (await worker.fetch(feedback(e,form,'4'),e)).text(),'SUCCESS');
  assert.equal(db.raw.prepare('SELECT status FROM v2_orders').get().status,'paid');

  assert.equal((await worker.fetch(post('/api/v2/claim',{orderId:out.orderId,claim:'0'.repeat(64)}),e)).status,404,'wrong claim token');
  res=await worker.fetch(post('/api/v2/claim',{orderId:out.orderId,claim:out.claim}),e);
  const claimed=await res.json(),cookie=cookieOf(res);
  assert.equal(claimed.status,'paid');
  assert.match(claimed.recoveryCode,/^[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/);
  assert.match(res.headers.get('set-cookie'),/HttpOnly/);assert.match(res.headers.get('set-cookie'),/Secure/);assert.match(res.headers.get('set-cookie'),/Path=\/api\/v2/);

  const ent=await (await worker.fetch(new Request(root+'/api/v2/entitlements',{headers:{cookie}}),e)).json();
  assert.deepEqual(ent.orders.map(o=>o.collections),[['future']]);
  res=await worker.fetch(post('/api/v2/reading',{orderId:out.orderId,collection:'future',locale:'ko'},{cookie}),e);
  assert.equal(res.status,200);
  const paid=await res.json();
  assert.equal(paid.collection,'future');assert.equal(paid.topics.length,3);
  assert.ok(paid.topics.every(t=>t.sections.length>=5));
  // The cookie opens future only, needs the signature, and the order id alone is not enough.
  assert.equal((await worker.fetch(post('/api/v2/reading',{orderId:out.orderId,collection:'wealth',locale:'ko'},{cookie}),e)).status,403);
  assert.equal((await worker.fetch(post('/api/v2/reading',{orderId:out.orderId,collection:'future',locale:'ko'}),e)).status,403);
  const [name,value]=cookie.split('=');const tampered=name+'='+value.split('.')[0]+'.'+'0'.repeat(64);
  assert.equal((await worker.fetch(post('/api/v2/reading',{orderId:out.orderId,collection:'future',locale:'ko'},{cookie:tampered}),e)).status,403);

  // Recovery code re-opens the purchase in a fresh browser.
  assert.equal((await worker.fetch(post('/api/v2/recover',{code:'AAAA-AAAA-AAAA'}),e)).status,404);
  res=await worker.fetch(post('/api/v2/recover',{code:claimed.recoveryCode.toLowerCase().replace(/-/g,' ')}),e);
  assert.equal(res.status,200);
  const fresh=cookieOf(res);
  assert.equal((await worker.fetch(post('/api/v2/reading',{orderId:out.orderId,collection:'future',locale:'ko'},{cookie:fresh}),e)).status,200);

  // Refund/cancel notice revokes access, and a late approval cannot re-open it.
  assert.equal(await (await worker.fetch(feedback(e,form,'9',seoulNow()),e)).text(),'SUCCESS');
  assert.equal(db.raw.prepare('SELECT status FROM v2_orders').get().status,'cancelled');
  assert.equal(await (await worker.fetch(feedback(e,form,'4',seoulNow()),e)).text(),'SUCCESS');
  assert.equal(db.raw.prepare('SELECT status FROM v2_orders').get().status,'cancelled');
  assert.equal((await worker.fetch(post('/api/v2/reading',{orderId:out.orderId,collection:'future',locale:'ko'},{cookie}),e)).status,403);
  const after=await worker.fetch(new Request(root+'/api/v2/entitlements',{headers:{cookie}}),e);
  assert.deepEqual((await after.json()).orders,[]);
  assert.match(after.headers.get('set-cookie')||'',/milseo_ent=/,'revoked ids are dropped from the cookie');
 }finally{globalThis.fetch=realFetch;}
});

test('compatibility and complete pass: prices, pair binding and coverage',{skip:!DatabaseSync&&'node:sqlite unavailable'},async()=>{
 const db=d1(),e=env(db),calls=[],realFetch=globalThis.fetch;globalThis.fetch=payappStub(calls);
 try{
  const pair=await buy(e,calls,'relationships',{b:partner});
  assert.equal(pair.form.get('price'),'12900');
  const all=await buy(e,calls,'all-access');
  assert.equal(all.form.get('price'),'19900');
  for(const x of [pair,all])assert.equal(await (await worker.fetch(feedback(e,x.form,'4'),e)).text(),'SUCCESS');
  let cookie='';
  for(const x of [pair,all]){const res=await worker.fetch(post('/api/v2/claim',{orderId:x.out.orderId,claim:x.out.claim},cookie?{cookie}:{}),e);cookie=cookieOf(res);}
  const ent=await (await worker.fetch(new Request(root+'/api/v2/entitlements',{headers:{cookie}}),e)).json();
  assert.equal(ent.orders.length,2,'one cookie holds both purchases');
  const read=(orderId,collection,extra={})=>worker.fetch(post('/api/v2/reading',{orderId,collection,locale:'ko',...extra},{cookie}),e);
  assert.equal((await read(pair.out.orderId,'relationships')).status,200);
  assert.equal((await read(pair.out.orderId,'future')).status,403,'compatibility purchase does not open the 2027 reading');
  for(const id of ['love','wealth','career','self','future'])assert.equal((await read(all.out.orderId,id)).status,200,id);
  assert.equal((await read(all.out.orderId,'relationships')).status,409,'complete pass asks for the partner once');
  assert.equal((await read(all.out.orderId,'relationships',{b:partner})).status,200);
  const other={...partner,day:{s:3,b:3}};
  const again=await (await read(all.out.orderId,'relationships',{b:other})).json();
  assert.deepEqual(again.order.b.day,partner.day,'the first partner stays bound');
 }finally{globalThis.fetch=realFetch;}
});

test('compatibility: each question can be given its own partner once; the purchase partner is the default',{skip:!DatabaseSync&&'node:sqlite unavailable'},async()=>{
 const db=d1(),e=env(db),calls=[],realFetch=globalThis.fetch;globalThis.fetch=payappStub(calls);
 try{
  const pair=await buy(e,calls,'relationships',{b:partner}),love=await buy(e,calls,'future');
  for(const x of [pair,love])assert.equal(await (await worker.fetch(feedback(e,x.form,'4'),e)).text(),'SUCCESS');
  let cookie='';
  for(const x of [pair,love]){const res=await worker.fetch(post('/api/v2/claim',{orderId:x.out.orderId,claim:x.out.claim},cookie?{cookie}:{}),e);cookie=cookieOf(res);}
  const mother={year:{s:4,b:4},month:{s:2,b:2},day:{s:9,b:11},hour:null,meta:{sex:'female',birthYear:1964,startYears:6}};
  const assign=(body,headers={})=>worker.fetch(post('/api/v2/partner',{orderId:pair.out.orderId,locale:'ko',...body},{cookie,...headers}),e);
  // Validation: known compatibility question, a valid chart, same origin, an order that covers compatibility.
  assert.equal((await assign({topic:'soulmate',b:mother})).status,400);
  assert.equal((await assign({topic:'family',b:{year:{s:99,b:0}}})).status,400);
  assert.equal((await assign({topic:'family',b:mother},{Origin:'https://evil.test'})).status,403);
  assert.equal((await worker.fetch(post('/api/v2/partner',{orderId:love.out.orderId,topic:'family',b:mother},{cookie}),e)).status,403,'a 2027 reading purchase has no partners');
  assert.equal((await worker.fetch(post('/api/v2/partner',{orderId:pair.out.orderId,topic:'family',b:mother}),e)).status,403,'needs the purchase cookie');
  // The purchase partner is already the default: nothing to assign.
  assert.equal((await (await assign({topic:'family',b:partner})).json()).error,'partner_same');
  // Assign the mother to the parent-child question.
  let res=await assign({topic:'family',b:mother});assert.equal(res.status,200);
  const order=(await res.json()).order;
  assert.equal(order.partners.family.key,chartKey(mother));assert.deepEqual(order.partners.family.day,mother.day);
  assert.equal(order.bKey,chartKey(partner),'the default partner is unchanged');
  // Fixed once assigned.
  res=await assign({topic:'family',b:{...mother,day:{s:1,b:1}}});assert.equal(res.status,409);assert.equal((await res.json()).error,'partner_fixed');
  // The reading uses the mother for that question only, and says so.
  const reading=await (await worker.fetch(post('/api/v2/reading',{orderId:pair.out.orderId,collection:'relationships',locale:'ko'},{cookie}),e)).json();
  const family=reading.topics.find(t=>t.id==='family'),lover=reading.topics.find(t=>t.id==='partner');
  assert.deepEqual(family.partner.day,mother.day);assert.equal(lover.partner,undefined);
  const expected=paidCollection({collection:'relationships',a:chart,b:partner,partners:{family:mother},locale:'ko',terms});
  assert.deepEqual(family.sections.map(s=>s.body),expected.topics.find(t=>t.id==='family').sections.map(s=>s.body));
  const plain=paidCollection({collection:'relationships',a:chart,b:partner,locale:'ko',terms});
  assert.notDeepEqual(family.sections.map(s=>s.body),plain.topics.find(t=>t.id==='family').sections.map(s=>s.body));
  assert.deepEqual(lover.sections.map(s=>s.body),plain.topics.find(t=>t.id==='partner').sections.map(s=>s.body));
  // Only pillars and calculation inputs are stored for the new person.
  const stored=JSON.parse(db.raw.prepare('SELECT chart FROM v2_orders WHERE order_id=?').get(pair.out.orderId).chart);
  assert.deepEqual(Object.keys(stored.partners.family).sort(),['day','hour','meta','month','year']);
  // Entitlements report the partners so the browser can tell which question belongs to whom.
  const ent=await (await worker.fetch(new Request(root+'/api/v2/entitlements',{headers:{cookie}}),e)).json();
  assert.equal(ent.orders.find(o=>o.orderId===pair.out.orderId).partners.family.key,chartKey(mother));
 }finally{globalThis.fetch=realFetch;}
});

test('payments module stays private and secrets never live in the repository',()=>{
 const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
 assert.match(read('.assetsignore'),/^server-v2\/\*\*$/m);
 const config=read('wrangler.jsonc');
 for(const secret of ['PAYAPP_LINKKEY','PAYAPP_LINKVAL','PAYAPP_REQUEST_KEY','ENTITLEMENT_SECRET'])assert.doesNotMatch(config,new RegExp(secret));
 assert.match(read('schema.sql'),/CREATE TABLE IF NOT EXISTS v2_orders/);
});

test('purchase policy: per-chart ownership, no duplicates, upgrade credit, one correction within 24 hours',{skip:!DatabaseSync&&'node:sqlite unavailable'},async()=>{
 const db=d1(),e=env(db),calls=[],realFetch=globalThis.fetch;globalThis.fetch=payappStub(calls);
 const checkout=(product,a,cookie,b=null)=>worker.fetch(post('/api/v2/checkout',{product,locale:'ko',phone:'01012345678',a,b},cookie?{cookie}:{}),e);
 const pay=async(res,cookie)=>{const out=await res.json(),form=calls.at(-1);form.set('mul',String(1000+calls.length));
  assert.equal(await (await worker.fetch(feedback(e,form,'4'),e)).text(),'SUCCESS');
  const claimed=await worker.fetch(post('/api/v2/claim',{orderId:out.orderId,claim:out.claim},cookie?{cookie}:{}),e);
  return {orderId:out.orderId,form,cookie:cookieOf(claimed)};};
 const other={...chart,day:{s:7,b:7},meta:{...chart.meta,birthYear:1991}};
 const stranger={...partner,meta:{...partner.meta,birthYear:1999}};
 try{
  const love=await pay(await checkout('future',chart));
  let res=await checkout('future',chart,love.cookie);
  assert.equal(res.status,409,'same chart, same collection');assert.equal((await res.json()).error,'already_owned');
  res=await checkout('future',stranger,love.cookie);
  assert.equal(res.status,200,'another person can be bought for');
  // Bundle as an upgrade: 19,900 - 9,900 already paid for this chart.
  res=await checkout('all-access',chart,love.cookie);assert.equal(res.status,200);
  assert.equal(calls.at(-1).get('price'),'10000');assert.equal(calls.at(-1).get('var2'),'MILSEO_all-access_10000');
  const pass=await pay(res,love.cookie);
  const stored=JSON.parse(db.raw.prepare('SELECT chart FROM v2_orders WHERE order_id=?').get(pass.orderId).chart);
  assert.deepEqual(stored.upgrade,{credit:9900,from:[love.orderId]});
  assert.equal((await checkout('all-access',chart,pass.cookie)).status,409);
  assert.equal((await checkout('relationships',chart,pass.cookie,partner)).status,409,'the bundle already covers compatibility for this chart');
  assert.equal((await checkout('wealth',chart,pass.cookie)).status,400,'collections no longer sold cannot be bought');
  // A stranger's chart pays the full price, even in the same browser.
  assert.equal((await checkout('all-access',stranger,pass.cookie)).status,200);assert.equal(calls.at(-1).get('price'),'19900');

  // Correction: once, within 24 hours, same person.
  const ent=await (await worker.fetch(new Request(root+'/api/v2/entitlements',{headers:{cookie:pass.cookie}}),e)).json();
  const loveOrder=ent.orders.find(o=>o.orderId===love.orderId);
  assert.equal(loveOrder.correctable,true);assert.equal(loveOrder.aKey.split('/').at(-2),'1990');
  const fix=(orderId,a,cookie)=>worker.fetch(post('/api/v2/correct',{orderId,a},{cookie}),e);
  assert.equal((await (await fix(love.orderId,stranger,pass.cookie)).json()).error,'correction_person');
  assert.equal((await (await fix(love.orderId,chart,pass.cookie)).json()).error,'correction_same');
  res=await fix(love.orderId,other,pass.cookie);assert.equal(res.status,200);
  assert.equal((await res.json()).order.birthYear,1991);
  assert.equal((await (await fix(love.orderId,{...other,day:{s:5,b:5}},pass.cookie)).json()).error,'already_corrected');
  const paid=await (await worker.fetch(post('/api/v2/reading',{orderId:love.orderId,collection:'future',locale:'ko'},{cookie:pass.cookie}),e)).json();
  assert.equal(paid.order.a.birthYear,1991,'the paid reading follows the corrected chart');
  assert.deepEqual(paid.order.a.day,other.day);
  // After 24 hours the correction window is closed.
  db.raw.prepare("UPDATE v2_orders SET paid_at=datetime('now','-2 days') WHERE order_id=?").run(pass.orderId);
  assert.equal((await (await fix(pass.orderId,other,pass.cookie)).json()).error,'correction_closed');
  // Without the cookie nothing can be corrected.
  assert.equal((await fix(pass.orderId,other,'')).status,403);
 }finally{globalThis.fetch=realFetch;}
});

test('price helpers: per-chart ownership and upgrade pricing are shared by browser and server',async()=>{
 const {purchaseQuote,chartKey,correctionAllowed}=await import('../v2/catalog.mjs');
 const A=chartKey(chart),B=chartKey(partner);
 assert.equal(purchaseQuote('future',[],A).amount,9900);
 const paid=[{orderId:'1',product:'future',amount:19900,currency:'KRW',aKey:A,bKey:null},{orderId:'3',product:'wealth',amount:19900,currency:'KRW',aKey:A,bKey:null}];
 const pair=[{orderId:'2',product:'relationships',amount:24900,currency:'KRW',aKey:A,bKey:B}];
 assert.equal(purchaseQuote('future',paid,A).owned,true);
 assert.equal(purchaseQuote('future',paid,B).owned,false);
 assert.equal(purchaseQuote('relationships',pair,A,B).owned,true);
 assert.equal(purchaseQuote('relationships',pair,A,chartKey({...partner,day:{s:3,b:3}})).owned,false,'another partner is another purchase');
 const up=purchaseQuote('all-access',paid,A);
 assert.equal(up.amount,1000,'already paid as much as the bundle: the minimum upgrade charge (old wealth purchase gives no credit)');
 assert.ok(up.amount+up.credit===19900);
 assert.equal(purchaseQuote('all-access',[...paid,...pair],A).owned,true,'both sold readings owned individually');
 assert.equal(correctionAllowed({correctable:true,birthYear:1990},{meta:{birthYear:1991}}),true);
 assert.equal(correctionAllowed({correctable:true,birthYear:1990},{meta:{birthYear:1993}}),false);
 assert.equal(correctionAllowed({correctable:false,birthYear:1990},{meta:{birthYear:1990}}),false);
});

test('international purchase: Gumroad license key unlocks the collection for the entered chart',{skip:!DatabaseSync&&'node:sqlite unavailable'},async()=>{
 const db=d1(),products={love:{id:'prodLove',url:'https://milseo.gumroad.com/l/love'},relationships:{id:'prodPair',url:'https://milseo.gumroad.com/l/pair'},'all-access':{id:'prodAll',url:'https://milseo.gumroad.com/l/all'}};
 const e={...env(db),ENABLE_GLOBAL_PAYMENTS:'true',GUMROAD_PRODUCTS:JSON.stringify(products)};
 const sales={'LOVE-KEY-0001':{product:'prodLove',price:1999,sale:'s1'},'LOVE-KEY-0002':{product:'prodLove',price:1999,sale:'s2'},'ALL-KEY-0001':{product:'prodAll',price:5999,sale:'s3'},'PAIR-KEY-0001':{product:'prodPair',price:2499,sale:'s4'}};
 const refunded=new Set();let down=false,calls=0;const realFetch=globalThis.fetch;
 globalThis.fetch=async(url,init)=>{
  assert.equal(url,'https://api.gumroad.com/v2/licenses/verify');calls++;
  if(down)return new Response('oops',{status:500});
  const f=new URLSearchParams(init.body),sale=sales[f.get('license_key')];
  assert.equal(f.get('increment_uses_count'),'false');
  if(!sale||sale.product!==f.get('product_id'))return Response.json({success:false,message:'That license does not exist for the provided product.'},{status:404});
  return Response.json({success:true,purchase:{product_id:sale.product,sale_id:sale.sale,price:sale.price,currency:'usd',email:'buyer@example.com',refunded:refunded.has(sale.sale),chargebacked:false,disputed:false}});
 };
 const unlock=(key,body={},cookie='')=>worker.fetch(post('/api/v2/license',{key,product:'love',locale:'en',a:chart,...body},cookie?{cookie}:{}),e);
 try{
  const config=await (await worker.fetch(new Request(root+'/api/v2/config'),e)).json();
  assert.equal(config.payments.usd,true);
  assert.deepEqual(config.gumroad,{love:products.love.url,relationships:products.relationships.url,'all-access':products['all-access'].url});
  const off=await (await worker.fetch(new Request(root+'/api/v2/config'),{...e,GUMROAD_PRODUCTS:JSON.stringify({love:{id:'prodLove',url:'https://evil.example/l/love'}})})).json();
  assert.equal(off.payments.usd,false,'only gumroad.com product links are accepted');

  assert.equal((await unlock('NOT-A-KEY-999')).status,404);
  let res=await unlock('LOVE-KEY-0001');assert.equal(res.status,200);
  const cookie=cookieOf(res),first=await res.json();
  assert.equal(first.order.currency,'USD');assert.equal(first.order.amount,1999);assert.deepEqual(first.order.collections,['love']);
  const stored=db.raw.prepare('SELECT * FROM v2_orders').get();
  assert.equal(stored.provider,'gumroad');assert.equal(stored.mul_no,'gumroad:s1');
  assert.doesNotMatch(JSON.stringify(stored),/LOVE-KEY-0001|buyer@example/,'no raw key or e-mail stored');
  res=await worker.fetch(post('/api/v2/reading',{orderId:first.order.orderId,collection:'love',locale:'en'},{cookie}),e);
  assert.equal(res.status,200);const paid=await res.json();assert.equal(paid.locale,'en');assert.ok(paid.topics.every(t=>t.sections.length>=5));

  // The same key reopens the same purchase in another browser; no second order.
  res=await unlock('love-key-0001',{a:{...chart,day:{s:1,b:1}}});assert.equal(res.status,200);
  assert.equal((await res.json()).order.orderId,first.order.orderId);
  assert.equal(db.raw.prepare('SELECT count(*) n FROM v2_orders').get().n,1);
  // A second key for the same chart in the same browser is refused (keep it for someone else).
  assert.equal((await unlock('LOVE-KEY-0002',{},cookie)).status,409);
  // A complete-pass key is recognised even when the buyer is on the love page.
  res=await unlock('ALL-KEY-0001',{a:{...chart,day:{s:1,b:1}}});assert.equal(res.status,200);
  assert.equal((await res.json()).order.product,'all-access');
  assert.equal((await unlock('PAIR-KEY-0001',{product:'relationships'})).status,400,'compatibility needs the partner');

  // Refunds close access at the next re-check (every 12 hours).
  refunded.add('s1');
  db.raw.prepare("UPDATE v2_orders SET chart=json_set(chart,'$.gumroad.checked',0) WHERE order_id=?").run(first.order.orderId);
  res=await worker.fetch(post('/api/v2/reading',{orderId:first.order.orderId,collection:'love',locale:'en'},{cookie}),e);
  assert.equal(res.status,403);assert.equal((await res.json()).error,'license_refunded');
  assert.equal(db.raw.prepare('SELECT status FROM v2_orders WHERE order_id=?').get(first.order.orderId).status,'cancelled');
  assert.equal((await unlock('LOVE-KEY-0001')).status,403,'a refunded key stays closed');

  down=true;assert.equal((await unlock('LOVE-KEY-0002')).status,502);
 }finally{globalThis.fetch=realFetch;}
});

test('Gumroad checks: short outages tolerated, 7 days without a check asks for the key again, closed sales keep buyers',{skip:!DatabaseSync&&'node:sqlite unavailable'},async()=>{
 const db=d1(),products={love:{id:'prodLove',url:'https://milseo.gumroad.com/l/love'}};
 const open={...env(db),ENABLE_GLOBAL_PAYMENTS:'true',GUMROAD_PRODUCTS:JSON.stringify(products)},closed={...open,ENABLE_GLOBAL_PAYMENTS:'false'};
 const sales={'LOVE-KEY-1111':'g1','LOVE-KEY-2222':'g2'},refunded=new Set();let down=false;const realFetch=globalThis.fetch;
 globalThis.fetch=async(url,init)=>{if(down)return new Response('down',{status:503});const f=new URLSearchParams(init.body),sale=sales[f.get('license_key')];
  if(!sale||f.get('product_id')!=='prodLove')return Response.json({success:false},{status:404});
  return Response.json({success:true,purchase:{product_id:'prodLove',sale_id:sale,price:1999,refunded:refunded.has(sale),chargebacked:false,disputed:false}});};
 const unlock=(e,key,cookie='')=>worker.fetch(post('/api/v2/license',{key,product:'love',locale:'en',a:chart},cookie?{cookie}:{}),e);
 const read=(e,orderId,cookie)=>worker.fetch(post('/api/v2/reading',{orderId,collection:'love',locale:'en'},{cookie}),e);
 const setChecked=(id,daysAgo)=>db.raw.prepare("UPDATE v2_orders SET chart=json_set(chart,'$.gumroad.checked',?) WHERE order_id=?").run(Date.now()-daysAgo*86400000,id);
 try{
  let res=await unlock(open,'LOVE-KEY-1111');const cookie=cookieOf(res),{order}=await res.json();
  down=true;setChecked(order.orderId,2);
  assert.equal((await read(open,order.orderId,cookie)).status,200,'a two-day outage does not lock the buyer out');
  setChecked(order.orderId,8);
  res=await read(open,order.orderId,cookie);assert.equal(res.status,403);assert.equal((await res.json()).error,'license_recheck');
  down=false;
  db.raw.exec("CREATE TRIGGER deny_reseal BEFORE UPDATE OF chart ON v2_orders BEGIN SELECT RAISE(ABORT,'storage failure'); END");
  const failed=await unlock(open,'LOVE-KEY-1111',cookie);assert.equal(failed.status,503);assert.equal(failed.headers.get('set-cookie'),null);
  db.raw.exec("DROP TRIGGER deny_reseal");
  assert.equal((await unlock(open,'LOVE-KEY-1111',cookie)).status,200,'entering the key again re-verifies it');
  assert.equal((await read(open,order.orderId,cookie)).status,200);
  // An unreadable sealed key behaves like an outage: tolerated for 7 days, then the key is asked for again.
  db.raw.prepare("UPDATE v2_orders SET chart=json_set(chart,'$.gumroad.key','broken') WHERE order_id=?").run(order.orderId);
  setChecked(order.orderId,3);assert.equal((await read(open,order.orderId,cookie)).status,200);
  setChecked(order.orderId,9);assert.equal((await (await read(open,order.orderId,cookie)).json()).error,'license_recheck');
  assert.equal((await unlock(open,'LOVE-KEY-1111',cookie)).status,200);
  setChecked(order.orderId,1);assert.equal((await read(open,order.orderId,cookie)).status,200,'the key was sealed again');
  // New sales closed: existing buyers still reopen with their key and refunds are still checked; new keys are not bound.
  const cfg=await (await worker.fetch(new Request(root+'/api/v2/config'),closed)).json();
  assert.equal(cfg.payments.usd,false);assert.equal(cfg.license,true);
  assert.equal((await unlock(closed,'LOVE-KEY-1111')).status,200);
  assert.equal((await unlock(closed,'LOVE-KEY-2222')).status,503);
  refunded.add('g1');setChecked(order.orderId,1);
  assert.equal((await (await read(closed,order.orderId,cookie)).json()).error,'license_refunded');
 }finally{globalThis.fetch=realFetch;}
});

test('concurrent PayApp requests for the same phone, chart and product do not create two payment links',{skip:!DatabaseSync&&'node:sqlite unavailable'},async()=>{
 const db=d1(),e=env(db),calls=[],realFetch=globalThis.fetch;globalThis.fetch=payappStub(calls);
 try{
  const send=(phone='01012345678')=>worker.fetch(post('/api/v2/checkout',{product:'future',locale:'ko',phone,a:chart}),e);
  const results=await Promise.all([send(),send()]);
  assert.deepEqual(results.map(r=>r.status).sort(),[200,409]);
  assert.equal((await results.find(r=>r.status===409).json()).error,'order_in_progress');
  assert.equal(calls.length,1);
  assert.equal((await send('01098765432')).status,200,'another customer is not blocked');
 }finally{globalThis.fetch=realFetch}
});

test('compatibility ownership follows the specific question, not just the default partner',async()=>{
 const {purchaseQuote}=await import('../v2/catalog.mjs');
 const A=chartKey(chart),B=chartKey(partner),C=chartKey({...partner,day:{s:3,b:3}});
 const order={product:'relationships',orderId:'1',aKey:A,bKey:B,partners:{family:{key:C}},amount:24900,currency:'KRW'};
 assert.equal(purchaseQuote('relationships',[order],A,B,'KRW','family').owned,false);
 assert.equal(purchaseQuote('relationships',[order],A,C,'KRW','family').owned,true);
 assert.equal(purchaseQuote('relationships',[order],A,B,'KRW','couple').owned,true);
});

// Existing orders retain their original paid amounts after a catalog price cut.
test('KRW repricing preserves historical credits for the readings still sold',async()=>{
 const {quote,purchaseQuote}=await import('../v2/catalog.mjs');
 assert.equal(quote('future','USD').amount,2499);assert.equal(quote('relationships','USD').amount,2499);assert.equal(quote('all-access','USD').amount,3999);
 const old={orderId:'historical',product:'future',amount:12900,currency:'KRW',aKey:'A',bKey:null};
 assert.equal(purchaseQuote('future',[old],'A').owned,true);
 const upgrade=purchaseQuote('all-access',[old],'A');assert.equal(upgrade.amount,7000);assert.equal(upgrade.credit,12900);
 assert.equal(purchaseQuote('all-access',[old,{...old,orderId:'historical2',product:'relationships'}],'A').owned,true);
 // An old purchase of a collection that is now free still opens, but is not credited toward the bundle.
 const love={...old,product:'love',amount:19900};assert.equal(purchaseQuote('love',[love],'A').owned,true);assert.equal(purchaseQuote('all-access',[love],'A').amount,19900);
});
