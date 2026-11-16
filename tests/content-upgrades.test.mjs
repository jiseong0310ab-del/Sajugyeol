import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const worker=readFileSync(new URL('../_worker.js',import.meta.url),'utf8');
const index=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const free=readFileSync(new URL('../free-report.js',import.meta.url),'utf8');
const compatibility=readFileSync(new URL('../compatibility.html',import.meta.url),'utf8');
const compatibilityClient=readFileSync(new URL('../compatibility.js',import.meta.url),'utf8');
const service=new Function(worker.replace('export default {','const handler = {')+'\nreturn {report,compatChart,cleanCompatibility,fullCompatibilityReport};')();
const birthA={y:2004,m:3,d:10,h:9,mi:30},birthB={y:2006,m:7,d:12,h:16,mi:0};

test('free results include accessible three-point chart reading without removing detailed analysis',()=>{
 assert.match(free,/fd-free-quick/);
 assert.match(free,/강점|드러나는 강점/);
 assert.match(free,/조심할 반복/);
 assert.match(free,/이번 주 나의 질문/);
 assert.match(free,/lifeRoot\.innerHTML=quick\+life/);
});

test('premium preview shows an excerpt while full paid report remains available',()=>{
 assert.ok(index.includes("story.lead.split('\\n\\n').slice(0,2)"));
 assert.match(index,/실제 앞부분 · 무료 공개/);
 assert.match(index,/paid-key-questions/);
 assert.match(index,/obj\.quickAnswers/);
});

test('paid report has seven chart-dependent answers, 17 chapters and current/next decade comparison',()=>{
 const inputs=[birthA,{y:1994,m:9,d:18,h:11,mi:20},{y:1972,m:7,d:18,h:null,mi:null}];
 const summaries=[];
 for(const [i,birth] of inputs.entries()){
  const p=service.compatChart(birth);
  const r=service.report(p,{year:birth.y,sex:i===0?'male':i===1?'female':'unspecified',startYears:i===2?null:5.4,concern:['career','relationships','money'][i]});
  assert.equal(r.sections.length,17);
  assert.equal(r.quickAnswers.length,7);
  assert.ok(r.quickAnswers.every(q=>q.question.length>6&&q.answer.length>35));
  assert.match(r.sections[10].text,/현재 대운과 다음 대운/);
  assert.ok(r.sections[13].text.length>900);
  assert.ok(r.sections[12].text.length>850);
  const all=r.sections.map(s=>s.text).join('\n');
  assert.doesNotMatch(all,/간격가|장생\(새로운 기반과 출발\)와|undefined|NaN/);
  summaries.push(r.quickAnswers[0].answer);
 }
 assert.notEqual(summaries[0],summaries[1]);
});

test('new relationship types change paid interpretations without altering the birth pillars',()=>{
 const base=service.cleanCompatibility({a:birthA,b:birthB});
 const baseline=service.fullCompatibilityReport(base);
 assert.equal(baseline.sections.length,16);
 const types=['couple','married','friend','family','colleague'];
 const texts=new Set();
 for(const relationshipType of types){
  const p=service.cleanCompatibility({a:birthA,b:birthB,relationshipType});
  assert.equal(p.relationshipType,relationshipType);
  assert.deepEqual(p.a,base.a);
  assert.deepEqual(p.b,base.b);
  const result=service.fullCompatibilityReport(p);
  assert.equal(result.sections.length,16);
  assert.equal(result.kind,'compatibility');
  assert.ok(result.sections.every(s=>s.text.length>=350));
  assert.match(result.sections[0].text,/선택한 관계/);
  assert.match(result.sections[5].text,/의사소통을 위한 점검/);
  assert.match(result.sections[14].text,/실천 질문/);
  texts.add(result.sections[2].title);
 }
 assert.equal(texts.size,5);
 assert.deepEqual(service.cleanCompatibility({a:birthA,b:birthB}),base,'legacy pair remains unchanged');
 assert.equal(service.cleanCompatibility({a:birthA,b:birthB,relationshipType:'not-supported'}),null);
});

test('relationship type is included in frontend purchase intent and restored receipts',()=>{
 assert.match(compatibility,/id="relationship-type"/);
 assert.match(compatibilityClient,/sajugyeol-compatibility-v3/);
 assert.match(compatibilityClient,/selectedPair\.relationshipType/);
 assert.match(compatibilityClient,/kind:'compatibility',pair,subjectKey:/);
 assert.match(worker,/COMPAT_RELATION_TYPES/);
});
