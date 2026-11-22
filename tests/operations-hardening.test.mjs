import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';

const source=readFileSync(new URL('../_worker.js',import.meta.url),'utf8');
const {handler}=new Function(source.replace('export default {','const handler = {')+'\nreturn {handler};')();
const root='https://sajugyeol.test';
const readyEnv={PAYAPP_USERID:'seller',PAYAPP_LINKKEY:'link-key',PAYAPP_LINKVAL:'link-value',PAYAPP_REQUEST_KEY:'request-key',ENABLE_PAYMENTS:'true',LEGAL_READY:'true'};

function checkoutRequest(ip){
 return new Request(root+'/api/create-checkout',{method:'POST',headers:{'Content-Type':'application/json','Origin':root,'CF-Connecting-IP':ip},
  body:JSON.stringify({kind:'compatibility',pair:{a:{y:2004,m:3,d:10},b:{y:2006,m:7,d:12}},subjectKey:'a'.repeat(64),phone:'01012341234',requestId:'12345678-1234-4234-9234-123456789012'})});
}

test('checkout rate limit rejects bursts before touching D1 or PayApp, keyed by client IP',async()=>{
 const keys=[];
 const env={...readyEnv,
  DB:{prepare(){throw Error('A rate-limited request must not reach the database');}},
  CHECKOUT_LIMITER:{async limit({key}){keys.push(key);return {success:false};}}};
 const oldFetch=globalThis.fetch;
 globalThis.fetch=async()=>{throw Error('A rate-limited request must not call PayApp');};
 try{
  const response=await handler.fetch(checkoutRequest('203.0.113.7'),env);
  assert.equal(response.status,429);
  assert.match((await response.json()).error,/너무 잦습니다/);
  assert.deepEqual(keys,['checkout:203.0.113.7']);
 }finally{globalThis.fetch=oldFetch;}
});

test('a failing rate limiter fails open instead of blocking real buyers',async()=>{
 let reachedDatabase=false;
 const env={...readyEnv,
  DB:{prepare(){reachedDatabase=true;throw Error('stop here');}},
  CHECKOUT_LIMITER:{async limit(){throw Error('limiter unavailable');}}};
 const response=await handler.fetch(checkoutRequest('203.0.113.8'),env);
 assert.equal(reachedDatabase,true,'Checkout should continue to the order lookup when the limiter errors');
 assert.equal(response.status,503);
});

test('PayApp feedback answers FAIL 503 (so PayApp retries) when the order lookup throws',async()=>{
 const stamp=new Date(Date.now()+9*3600000).toISOString().replace(/[-:T.Z]/g,'').slice(0,14);
 const hash=createHash('sha256').update('seller'+stamp+'request-key').digest('hex');
 const body=new URLSearchParams({userid:'seller',linkkey:'link-key',linkval:'link-value',responsedate:stamp,hash,
  var1:'12345678-1234-4234-9234-123456789012',var2:'SAJUGYEOL_10000',mul_no:'456',price:'10000',pay_state:'4'});
 const env={...readyEnv,DB:{prepare(){return {bind(){return {async first(){throw Error('D1 unavailable');}};}};}}};
 const response=await handler.fetch(new Request(root+'/api/payapp-feedback',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body}),env);
 assert.equal(response.status,503);
 assert.equal(await response.text(),'FAIL');
});

test('scheduled cleanup deletes only never-paid orders past the retention window',async()=>{
 const calls=[];
 const env={DB:{prepare(sql){return {bind(...args){calls.push({sql,args});return {async run(){return {success:true,meta:{changes:3}};}};}};}}};
 const pending=[];
 await handler.scheduled({cron:'17 18 * * *'},env,{waitUntil(promise){pending.push(promise);}});
 assert.equal(pending.length,1);
 assert.equal(await pending[0],3);
 assert.equal(calls.length,1);
 assert.match(calls[0].sql,/^DELETE FROM orders WHERE paid_at IS NULL AND status IN \('pending','cancelled'\)/);
 assert.doesNotMatch(calls[0].sql,/'paid'/,'Paid orders must never be purged');
 assert.deepEqual(calls[0].args,['-90 days']);
});

test('scheduled cleanup is a no-op without D1 and never throws on database errors',async()=>{
 const pending=[];
 await handler.scheduled({},{},{waitUntil(promise){pending.push(promise);}});
 assert.equal(await pending[0],0);
 const failing={DB:{prepare(){return {bind(){return {async run(){throw Error('D1 unavailable');}};}};}}};
 const more=[];
 await handler.scheduled({},failing,{waitUntil(promise){more.push(promise);}});
 assert.equal(await more[0],0);
});

test('wrangler config declares the checkout limiter and the cleanup cron',()=>{
 const config=JSON.parse(readFileSync(new URL('../wrangler.jsonc',import.meta.url),'utf8'));
 const limiter=config.ratelimits.find(x=>x.name==='CHECKOUT_LIMITER');
 assert.ok(limiter,'CHECKOUT_LIMITER binding is required by /api/create-checkout');
 assert.ok([10,60].includes(limiter.simple.period),'Cloudflare only accepts 10 or 60 second periods');
 assert.match(limiter.namespace_id,/^\d+$/);
 assert.equal(config.triggers.crons.length,1);
});

test('owner preview rejects oversized bodies from the stream, not after buffering',async()=>{
 const env={ENABLE_ADMIN_PREVIEW:'true',ADMIN_PREVIEW_KEY:'k'.repeat(40)};
 const response=await handler.fetch(new Request(root+'/api/admin-preview',{method:'POST',
  headers:{'Content-Type':'application/json','X-Sajugyeol-Preview-Key':'k'.repeat(40)},body:'x'.repeat(5000)}),env);
 assert.equal(response.status,413);
});
