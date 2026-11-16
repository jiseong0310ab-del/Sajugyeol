import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname,resolve} from 'node:path';

const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const source=readFileSync(resolve(root,'_worker.js'),'utf8');
const service=new Function(source.replace('export default {','const handler = {')+'\nreturn {cleanCompatibility,compatibilityReport,fullCompatibilityReport,compatChart,dayByBirth,handler};')();
const sample={kind:'compatibility',a:{y:2004,m:3,d:10},b:{y:2006,m:7,d:12}};

test('16-section compatibility reading preserves the pair and analyzes all available pillars',()=>{
 const pair=service.cleanCompatibility(sample);
 assert.deepEqual(pair,{kind:'compatibility',a:{...sample.a,h:null,mi:null},b:{...sample.b,h:null,mi:null}});
 const result=service.fullCompatibilityReport(pair);
 assert.equal(result.kind,'compatibility');
 assert.equal(result.sections.length,16);
 assert.match(result.basis,/2004년 3월 10일/);
 assert.match(result.basis,/2006년 7월 12일/);
 assert.ok(result.sections.every(x=>x.text.length>=350),'Every paid chapter needs a substantive standalone interpretation, even without birth hours');
 assert.ok(result.sections.every(x=>/第[一二三四五六七八九十]+章|終章/.test(x.title)));
 assert.match(result.sections[6].text,/월주|월지/);
 assert.match(result.sections[7].text,/연주|연지/);
 assert.match(result.sections[13].text,/1월|12월/);
 const changed=service.fullCompatibilityReport(service.cleanCompatibility({...pair,b:{y:2006,m:7,d:13}}));
 assert.notEqual(changed.title,result.title);
 assert.notEqual(changed.basis,result.basis);
});

test('paid compatibility differentiates scenes, never recycles free one-pillar copy, and explains the calculated monthly relationship',()=>{
 const pair=service.cleanCompatibility({a:{y:2000,m:5,d:15,h:11,mi:30},b:{y:2001,m:10,d:22,h:7,mi:20}});
 const paid=service.fullCompatibilityReport(pair);
 const free=service.compatibilityReport(pair);
 assert.equal(paid.sections.length,16);
 assert.ok(paid.sections.every(x=>x.text.length>=350));
 assert.match(paid.sections[6].text,/월지는 사와 술이고, 두 자리의 관계는 원진/);
 assert.match(paid.sections[6].text,/원진은 가까이 마음이 쓰이면서도/);
 const freeParagraphs=new Set(free.sections.flatMap(x=>x.text.split(/\n\n+/).filter(p=>p.length>70)));
 const paidParagraphs=paid.sections.flatMap(x=>x.text.split(/\n\n+/).filter(p=>p.length>70));
 assert.equal(paidParagraphs.filter(p=>freeParagraphs.has(p)).length,0,'Paid content must not copy a free paragraph');
 assert.equal(new Set(paidParagraphs).size,paidParagraphs.length,'Paid chapters must not repeat full paragraphs');
 for(const x of paid.sections){
  assert.doesNotMatch(x.text,/undefined|NaN|무을|정재으로|편인와|진와|계과/);
 }
 assert.notEqual(paid.sections[3].text,paid.sections[5].text);
 assert.notEqual(paid.sections[5].text,paid.sections[9].text);
});

test('120 different paid couples retain chapter density, clean particles, and distinct paragraphs',()=>{
 let cases=0;
 for(let i=0;i<12;i++)for(let j=0;j<10;j++){
  const a={y:1990+i*2,m:i+1,d:10+i,...(i%3?{}:{h:8,mi:15})};
  const b={y:1995+j*2,m:j+1,d:16+j,...(j%4?{}:{h:20,mi:30})};
  const pair=service.cleanCompatibility({a,b});
  assert.ok(pair,'Generated input must be valid');
  const result=service.fullCompatibilityReport(pair);
  assert.equal(result.sections.length,16);
  assert.ok(result.sections.every(s=>s.text.length>=350),'Undersized premium chapter');
  const content=result.sections.map(s=>s.text).join('\n');
  assert.doesNotMatch(content,/undefined|NaN|무을|정재으로|편인와|진와|계과|식신가|편인는|육합가|대표 합충 없음가/);
  const paragraphs=result.sections.flatMap(s=>s.text.split(/\n\n+/).filter(p=>p.length>80));
  assert.equal(new Set(paragraphs).size,paragraphs.length,'Identical paragraph recycled across chapters');
  cases++;
 }
 assert.equal(cases,120);
});

test('same branch never masquerades as a 육합 or 충',()=>{
 const same={kind:'compatibility',a:{y:2004,m:3,d:10},b:{y:2004,m:3,d:10}};
 const content=service.fullCompatibilityReport(service.cleanCompatibility(same));
 assert.match(content.basis,/일지 동일 지지/);
 assert.doesNotMatch(content.basis,/일지 육합|일지 육충/);
});

test('full-chart year/month/hour calculation matches validated Korean birth time inputs',()=>{
 const known=service.cleanCompatibility({a:{y:2004,m:3,d:10,h:3,mi:1},b:{y:2006,m:7,d:12,h:16,mi:30}});
 const a=service.compatChart(known.a);
 assert.deepEqual(a,{year:{s:0,b:8},month:{s:3,b:3},day:{s:4,b:0},hour:{s:0,b:2}});
 const report=service.fullCompatibilityReport(known);
 assert.match(report.basis,/03:01/);
 assert.match(report.basis,/16:30/);
 assert.match(report.sections[11].text,/시주/);
 assert.notEqual(report.sections[11].text,service.fullCompatibilityReport(service.cleanCompatibility(sample)).sections[11].text);
});

test('invalid dates are rejected before a paid order',()=>{
 assert.equal(service.cleanCompatibility({...sample,a:{y:2025,m:2,d:30}}),null);
 assert.equal(service.cleanCompatibility({...sample,b:{y:2025,m:0,d:10}}),null);
 assert.equal(service.cleanCompatibility({...sample,b:{y:2025,m:6,d:31}}),null);
 assert.equal(service.cleanCompatibility({...sample,b:{y:2025,m:6,d:30,h:25,mi:1}}),null);
 assert.equal(service.cleanCompatibility({...sample,b:{y:2025,m:6,d:30,h:22,mi:60}}),null);
});

test('free compatibility evidence exposes calculated pillars but never the paid sixteen chapters',async()=>{
 const request=new Request('https://sajugyeol.test/api/compatibility-preview',{method:'POST',headers:{'content-type':'application/json','origin':'https://sajugyeol.test'},body:JSON.stringify({pair:{a:{y:2004,m:3,d:10,h:3,mi:1},b:{y:2006,m:7,d:12}}})});
 const response=await service.handler.fetch(request,{});
 assert.equal(response.status,200);
 const result=await response.json();
 assert.equal(result.kind,'compatibility-preview');
 assert.match(result.first,/갑신\(甲申\)년 · 정묘\(丁卯\)월 · 무자\(戊子\)일 · 갑인\(甲寅\)시/);
 assert.equal(result.includedPillars.a,4);
 assert.equal(result.includedPillars.b,3);
 assert.equal(result.highlights.length,3);
 assert.equal(result.sections,undefined);
 const bad=await service.handler.fetch(new Request('https://sajugyeol.test/api/compatibility-preview',{method:'POST',headers:{'content-type':'application/json','origin':'https://other.test'},body:JSON.stringify({pair:sample})}),{});
 assert.equal(bad.status,403);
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
 assert.deepEqual(body.pair,service.cleanCompatibility(sample));
 assert.equal(body.subjectKey,'b'.repeat(64));
});

test('personal and compatibility gateways cannot be confused',async()=>{
 const token='a'.repeat(64);
 const row={status:'paid',pillars:JSON.stringify(sample),profile:JSON.stringify({product:'compatibility',subjectKey:'b'.repeat(64)})};
 const env={DB:{prepare:()=>({bind:()=>({first:async()=>row})})}};
 const result=await service.handler.fetch(new Request('https://example.com/api/report?token='+token),env);
 assert.equal((await result.json()).sections.length,16);
 assert.match(readFileSync(resolve(root,'compatibility.html'),'utf8'),/compatibility.js/);
 assert.match(readFileSync(resolve(root,'index.html'),'utf8'),/locked-cta/);
});

test('compatibility PayApp request uses a distinct purchase intent without global birth-date lock',async()=>{
 const subjectKey='c'.repeat(64),orders=[];
 const db={prepare:(sql)=>({bind:(...args)=>({
  first:async()=>sql.includes('requestId')&&orders.some(row=>JSON.parse(row[5]).requestId===args[0])?{status:'pending'}:null,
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
  const request=(requestId)=>new Request('https://sajugyeol.test/api/create-checkout',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({kind:'compatibility',pair:sample,subjectKey,requestId,phone:'01012341234'})});
  const firstId='12345678-1234-4234-9234-123456789012';
  const first=await service.handler.fetch(request(firstId),env);
  assert.equal(first.status,200,await first.clone().text());
  const data=await first.json();
  assert.match(data.url,/^https:\/\/payapp.kr/);
  assert.equal(orders.length,1);
  assert.equal(JSON.parse(orders[0][4]).kind,'compatibility');
  assert.equal(new URLSearchParams(encodedRequest).get('returnurl'),'https://sajugyeol.test/compatibility.html?access_token='+data.token);
  assert.match(new URLSearchParams(encodedRequest).get('goodname'),/궁합|인연서|합혼서/);
  const second=await service.handler.fetch(request(firstId),env);
  assert.equal(second.status,409);
  assert.equal(orders.length,1);
  // A different customer, even with identical birth data, is allowed to purchase.
  const another=await service.handler.fetch(request('12345678-1234-4234-9234-123456789013'),env);
  assert.equal(another.status,200);
  assert.equal(orders.length,2);
 }finally{globalThis.fetch=previous;}
});

test('failed PayApp initiation cancels an unissued order and explicitly allows a fresh attempt',async()=>{
 const rows=[];
 const db={prepare:sql=>({bind:(...args)=>({
  first:async()=>sql.includes('requestId')?rows.find(x=>x.requestId===args[0]&&x.status==='pending')||null:null,
  run:async()=>{
   if(sql.startsWith('INSERT INTO orders'))rows.push({id:args[0],requestId:JSON.parse(args[5]).requestId,status:'pending'});
   if(sql.includes("status='cancelled'")){const row=rows.find(x=>x.id===args[0]);if(row)row.status='cancelled';}
   return {success:true};
  }
 })})};
 const env={DB:db,PAYAPP_USERID:'seller',PAYAPP_LINKKEY:'key',PAYAPP_LINKVAL:'val',PAYAPP_REQUEST_KEY:'request',ENABLE_PAYMENTS:'true',LEGAL_READY:'true'};
 const oldFetch=globalThis.fetch;
 let fail=true;
 globalThis.fetch=async()=>{
  if(fail)throw Error('PayApp temporarily unavailable');
  return new Response('state=1&mul_no=456&payurl='+encodeURIComponent('https://payapp.kr/pay/456'));
 };
 try{
  const request=id=>new Request('https://sajugyeol.test/api/create-checkout',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({kind:'compatibility',pair:sample,subjectKey:'c'.repeat(64),phone:'01012341234',requestId:id})});
  const error=await service.handler.fetch(request('12345678-1234-4234-9234-123456789012'),env);
  assert.equal(error.status,502);
  assert.equal((await error.json()).retryAllowed,true);
  assert.equal(rows[0].status,'cancelled');
  fail=false;
  const retried=await service.handler.fetch(request('12345678-1234-4234-9234-123456789013'),env);
  assert.equal(retried.status,200);
  assert.equal(rows.length,2);
 }finally{globalThis.fetch=oldFetch;}
});

test('compatibility grammar and missing-relation labels stay readable',()=>{
 let checked=0;
 for(let i=0;i<120;i++){
  const a={y:1980+i%38,m:i%12+1,d:i%25+1,h:9,mi:0};
  const b={y:1982+(i*7)%37,m:(i*5)%12+1,d:(i*13)%25+1,h:17,mi:30};
  const pair=service.cleanCompatibility({a,b});
  const paid=service.fullCompatibilityReport(pair);
  const text=paid.sections.map(x=>x.text).join('\n');
  assert.doesNotMatch(text,/무은|기은|계은|대표 합충 없음/);
  assert.match(text,/육합·충 관계 없음|육합|육충|원진|형|해|동일 지지/);
  checked++;
 }
 assert.equal(checked,120);
});
