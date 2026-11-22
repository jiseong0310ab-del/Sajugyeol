import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';

const source=readFileSync(new URL('../_worker.js',import.meta.url),'utf8');
const {handler}=new Function(source.replace('export default {','const handler = {')+'\nreturn {handler};')();
const root='https://sajugyeol.test';
const pair={a:{y:2004,m:3,d:10},b:{y:2006,m:7,d:12}};
const subjectKey='a'.repeat(64);
const firstId='12345678-1234-4234-9234-123456789012';
const secondId='12345678-1234-4234-9234-123456789013';

function fakeDatabase(){
 const rows=new Map();
 const db={prepare(sql){return {bind(...args){return {
  async first(){
   if(sql.includes("json_extract(profile,'$.requestId')")){
    const row=[...rows.values()].find(x=>JSON.parse(x.profile).requestId===args[0]);
    return row?{status:row.status}:null;
   }
   if(sql.includes('WHERE access_token=?'))return [...rows.values()].find(x=>x.access_token===args[0])||null;
   if(sql.includes('WHERE order_id=?'))return rows.get(args[0])||null;
   return null;
  },
  async run(){
   if(sql.startsWith('INSERT INTO orders')){
    if(rows.has(args[0]))throw Error('UNIQUE constraint failed: orders.order_id');
    rows.set(args[0],{order_id:args[0],access_token:args[1],status:args[2],amount:args[3],pillars:args[4],profile:args[5],mul_no:null,last_event_at:null});
   }else if(sql.startsWith('UPDATE orders SET mul_no=')){
    const row=rows.get(args[1]);if(row?.status===args[2])row.mul_no=args[0];
   }else if(sql.includes('last_event_at=?')){
    const row=rows.get(args[3]);
    const newer=!row?.last_event_at||row.last_event_at<args[5];
    const sameSecondCancel=args[6]==='cancelled'&&row?.last_event_at===args[7]&&row?.status!=='cancelled';
    if(row?.mul_no===args[4]&&(newer||sameSecondCancel)){
     row.status=args[0];row.last_event_at=args[1];
    }
   }else if(sql.includes("status='cancelled'")){
    const row=rows.get(args[0]);if(row?.status==='pending'&&!row.mul_no)row.status='cancelled';
   }
   return {success:true};
  }
 };}}}};
 return {db,rows};
}

function checkout(id){return new Request(root+'/api/create-checkout',{
 method:'POST',headers:{'Content-Type':'application/json','Origin':root},
 body:JSON.stringify({kind:'compatibility',pair,subjectKey,phone:'01012341234',requestId:id})
});}

function payappFeedback(orderId,mul,state,stamp){
 const hash=createHash('sha256').update('seller'+stamp+'request-key').digest('hex');
 const body=new URLSearchParams({userid:'seller',linkkey:'link-key',linkval:'link-value',responsedate:stamp,hash,var1:orderId,var2:'SAJUGYEOL_10000',mul_no:mul,price:'10000',pay_state:state});
 return new Request(root+'/api/payapp-feedback',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body});
}

test('simulated PayApp lifecycle: purchase, confirmed unlock, cancellation lock, and safe repurchase',async()=>{
 const {db,rows}=fakeDatabase();
 const env={DB:db,PAYAPP_USERID:'seller',PAYAPP_LINKKEY:'link-key',PAYAPP_LINKVAL:'link-value',PAYAPP_REQUEST_KEY:'request-key',ENABLE_PAYMENTS:'true',LEGAL_READY:'true'};
 const oldFetch=globalThis.fetch;
 let payappCalls=0;
 globalThis.fetch=async()=>{
  payappCalls++;
  return new Response('state=1&mul_no=456&payurl='+encodeURIComponent('https://payapp.kr/pay/456'));
 };
 try{
  const requested=await handler.fetch(checkout(firstId),env);
  assert.equal(requested.status,200,await requested.clone().text());
  const {token}=await requested.json();
  const lookup=()=>handler.fetch(new Request(root+'/api/report?token='+token),env);
  assert.equal((await lookup()).status,402,'Unpaid orders must never reveal paid content');

  const stamp=new Date(Date.now()+9*3600000).toISOString().replace(/[-:T.Z]/g,'').slice(0,14);
  const approved=await handler.fetch(payappFeedback(firstId,'456','4',stamp),env);
  assert.equal(approved.status,200);
  assert.equal(await approved.text(),'SUCCESS');
  assert.equal(rows.get(firstId).status,'paid');
  const unlocked=await lookup();
  assert.equal(unlocked.status,200);
  assert.equal((await unlocked.json()).sections.length,16);

  // Approval and cancellation in the same second: arrival order is unknown, so cancellation wins.
  const cancelled=await handler.fetch(payappFeedback(firstId,'456','9',stamp),env);
  assert.equal(cancelled.status,200);
  assert.equal(rows.get(firstId).status,'cancelled','A same-second cancellation must revoke access');
  assert.equal((await lookup()).status,402,'Cancelled orders must lose access');
  // A replayed same-second approval must not reopen the cancelled order.
  assert.equal(await (await handler.fetch(payappFeedback(firstId,'456','4',stamp),env)).text(),'SUCCESS');
  assert.equal(rows.get(firstId).status,'cancelled');
  const nextStamp=new Date(Date.now()+9*3600000+1000).toISOString().replace(/[-:T.Z]/g,'').slice(0,14);
  assert.equal((await handler.fetch(payappFeedback(firstId,'456','9',nextStamp),env)).status,200);
  assert.equal(rows.get(firstId).status,'cancelled');
  assert.equal((await lookup()).status,402,'Cancelled orders must lose access');

  const stale=await handler.fetch(checkout(firstId),env);
  assert.equal(stale.status,409,'A cancelled request id cannot be reused');
  assert.deepEqual(await stale.json(),{error:'이전 결제 요청이 취소되었습니다. 새 주문으로 다시 시도해 주세요.',retryAllowed:true});
  assert.equal(payappCalls,1,'A rejected stale intent must not create a new PayApp charge');

  const renewed=await handler.fetch(checkout(secondId),env);
  assert.equal(renewed.status,200,await renewed.clone().text());
  assert.equal(rows.get(secondId).status,'pending');
  assert.equal(payappCalls,2);
 }finally{globalThis.fetch=oldFetch;}
});

test('both frontends retire cancelled session intents and compatibility rereads the updated receipt',()=>{
 const personal=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const compatibility=readFileSync(new URL('../compatibility.js',import.meta.url),'utf8');
 assert.match(personal,/sessionStorage\.removeItem\('sajugyeol_intent_'\+subject\)/);
 assert.match(personal,/sessionStorage\.removeItem\('sajugyeol_intent_'\+activeSubjectKey\)/);
 assert.match(compatibility,/sessionStorage\.removeItem\('sajugyeol_pair_intent_'\+key\)/);
 assert.match(compatibility,/if\(await refreshExisting\(key\)\)return;\s*existing=rec\(key\)/);
});
