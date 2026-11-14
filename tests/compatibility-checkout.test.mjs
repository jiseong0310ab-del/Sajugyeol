import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname,resolve} from 'node:path';

const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const source=readFileSync(resolve(root,'_worker.js'),'utf8');
const service=new Function(source.replace('export default {','const handler = {')+'\nreturn {cleanCompatibility,compatibilityReport,dayByBirth,handler};')();
const sample={kind:'compatibility',a:{y:2004,m:3,d:10},b:{y:2006,m:7,d:12}};

test('compatible product has its own eight substantial sections and authentic matching dates',()=>{
 const pair=service.cleanCompatibility(sample);
 assert.deepEqual(pair,sample);
 const result=service.compatibilityReport(pair);
 assert.equal(result.kind,'compatibility');
 assert.equal(result.sections.length,8);
 assert.match(result.basis,/2004년 3월 10일/);
 assert.match(result.basis,/2006년 7월 12일/);
 assert.ok(result.sections.every(x=>x.text.length>240));
 const changed=service.compatibilityReport({...pair,b:{y:2006,m:7,d:13}});
 assert.notEqual(changed.title,result.title);
 assert.notEqual(changed.basis,result.basis);
});

test('same branch never masquerades as a 육합 or 충',()=>{
 const same={kind:'compatibility',a:{y:2004,m:3,d:10},b:{y:2004,m:3,d:10}};
 const content=service.compatibilityReport(same);
 assert.match(content.basis,/대표적인 육합·육충 없음/);
 assert.doesNotMatch(content.basis,/일지 관계: 육합|일지 관계: 육충/);
});

test('invalid dates are rejected before a paid order',()=>{
 assert.equal(service.cleanCompatibility({...sample,a:{y:2025,m:2,d:30}}),null);
 assert.equal(service.cleanCompatibility({...sample,b:{y:2025,m:0,d:10}}),null);
 assert.equal(service.cleanCompatibility({...sample,b:{y:2025,m:6,d:31}}),null);
});

test('API never discloses a paid report until authenticated receipt is paid',async()=>{
 const token='a'.repeat(64);
 let status='pending';
 const row={status,pillars:JSON.stringify(sample),profile:JSON.stringify({product:'compatibility',subjectKey:'b'.repeat(64)})};
 const db={prepare:()=>({bind:()=>({first:async()=>({...row,status})})})};
 const env={DB:db};
 const url='https://sajugyeol.test/api/report?token='+token;
 const pending=await service.handler.fetch(new Request(url),env);
 assert.equal(pending.status,402);
 status='paid';
 const paid=await service.handler.fetch(new Request(url),env);
 assert.equal(paid.status,200);
 const body=await paid.json();
 assert.equal(body.kind,'compatibility');
 assert.deepEqual(body.pair,sample);
 assert.equal(body.subjectKey,'b'.repeat(64));
});

test('personal and compatibility gateways cannot be confused',async()=>{
 const token='a'.repeat(64);
 const row={status:'paid',pillars:JSON.stringify(sample),profile:JSON.stringify({product:'compatibility',subjectKey:'b'.repeat(64)})};
 const env={DB:{prepare:()=>({bind:()=>({first:async()=>row})})}};
 const result=await service.handler.fetch(new Request('https://example.com/api/report?token='+token),env);
 assert.equal((await result.json()).sections.length,8);
 assert.match(readFileSync(resolve(root,'compatibility.html'),'utf8'),/compatibility.js/);
 assert.match(readFileSync(resolve(root,'index.html'),'utf8'),/locked-cta/);
});

test('compatibility PayApp request has a pair-specific return URL and refuses duplicate orders',async()=>{
 const subjectKey='c'.repeat(64),orders=[];
 const db={prepare:(sql)=>({bind:(...args)=>({
  first:async()=>sql.includes('json_extract')&&orders.length?{status:'pending'}:null,
  run:async()=>{if(sql.startsWith('INSERT INTO orders'))orders.push(args);return {success:true};}
 })})};
 const env={DB:db,PAYAPP_USERID:'seller',PAYAPP_LINKKEY:'key',PAYAPP_LINKVAL:'val',PAYAPP_REQUEST_KEY:'request',ENABLE_PAYMENTS:'true',LEGAL_READY:'true'};
 const previous=globalThis.fetch;
 let encodedRequest='';
 globalThis.fetch=async(_url,options)=>{
  encodedRequest=String(options.body);
  return new Response('state=1&mul_no=123&payurl='+encodeURIComponent('https://payapp.kr/pay/123'),{status:200});
 };
 try{
  const request=()=>new Request('https://sajugyeol.test/api/create-checkout',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({kind:'compatibility',pair:sample,subjectKey,phone:'01012341234'})});
  const first=await service.handler.fetch(request(),env);
  assert.equal(first.status,200,await first.clone().text());
  const data=await first.json();
  assert.match(data.url,/^https:\/\/payapp.kr/);
  assert.equal(orders.length,1);
  assert.equal(JSON.parse(orders[0][4]).kind,'compatibility');
  assert.equal(new URLSearchParams(encodedRequest).get('returnurl'),'https://sajugyeol.test/compatibility.html?access_token='+data.token);
  assert.match(new URLSearchParams(encodedRequest).get('goodname'),/궁합|인연서/);
  const second=await service.handler.fetch(request(),env);
  assert.equal(second.status,409);
  assert.equal(orders.length,1);
 }finally{globalThis.fetch=previous;}
});
