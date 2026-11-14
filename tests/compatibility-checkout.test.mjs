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
