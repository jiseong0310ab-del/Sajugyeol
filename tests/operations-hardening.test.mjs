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

async function captureLogs(run){
 const lines=[],warn=console.warn,log=console.log;
 console.warn=(...a)=>lines.push(a.join(' '));console.log=(...a)=>lines.push(a.join(' '));
 try{const response=await run();return {response,lines,events:lines.map(x=>{try{return JSON.parse(x);}catch{return null;}}).filter(Boolean)};}
 finally{console.warn=warn;console.log=log;}
}
function feedbackRequest(fields){
 return new Request(root+'/api/payapp-feedback',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(fields)});
}

test('rejected PayApp notifications log a reason and field names, never secret or personal values',async()=>{
 const env={...readyEnv,DB:{prepare(){throw Error('must not query');}}};
 // PayApp format different from the assumed one: no responsedate/hash.
 const missing=await captureLogs(()=>handler.fetch(feedbackRequest({userid:'seller',linkkey:'link-key',linkval:'link-value',recvphone:'01012341234',var1:'x',mul_no:'1',price:'10000',pay_state:'4'}),env));
 assert.equal(missing.response.status,403);
 assert.equal(await missing.response.text(),'FAIL');
 const event=missing.events.find(e=>e.event==='payapp_feedback_rejected');
 assert.equal(event.reason,'missing_responsedate');
 assert.deepEqual(event.fields,['linkkey','linkval','mul_no','pay_state','price','recvphone','userid','var1']);
 // Wrong keys inside a valid time window.
 const stamp=new Date(Date.now()+9*3600000).toISOString().replace(/[-:T.Z]/g,'').slice(0,14);
 const wrong=await captureLogs(()=>handler.fetch(feedbackRequest({userid:'seller',linkkey:'attacker-key',linkval:'attacker-val',responsedate:stamp,hash:'0'.repeat(64)}),env));
 assert.equal(wrong.events[0].reason,'linkkey_or_linkval_mismatch');
 const allText=[...missing.lines,...wrong.lines].join('\n');
 for(const secret of ['link-key','link-value','request-key','attacker-key','attacker-val','01012341234'])assert.ok(!allText.includes(secret),'log leaked '+secret);
});

test('an applied PayApp notification logs the order transition for day-one support',async()=>{
 const orderId='12345678-1234-4234-9234-123456789012';
 const row={order_id:orderId,status:'pending',amount:10000,mul_no:'456',last_event_at:null};
 const env={...readyEnv,DB:{prepare(sql){return {bind(){return {async first(){return row;},async run(){return {success:true};}};}};}}};
 const stamp=new Date(Date.now()+9*3600000).toISOString().replace(/[-:T.Z]/g,'').slice(0,14);
 const hash=createHash('sha256').update('seller'+stamp+'request-key').digest('hex');
 const {response,events}=await captureLogs(()=>handler.fetch(feedbackRequest({userid:'seller',linkkey:'link-key',linkval:'link-value',responsedate:stamp,hash,var1:orderId,var2:'SAJUGYEOL_10000',mul_no:'456',price:'10000',pay_state:'4'}),env));
 assert.equal(await response.text(),'SUCCESS');
 assert.deepEqual(events.find(e=>e.event==='payapp_feedback_accepted'),{event:'payapp_feedback_accepted',action:'applied',orderId,mul:'456',state:'4',from:'pending',to:'paid'});
});
