import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read=(name)=>readFileSync(new URL('../'+name,import.meta.url),'utf8');
const worker=read('_worker.js'),free=read('free-report.js'),personalHTML=read('index.html'),pairHTML=read('compatibility.html'),pairJS=read('compatibility.js');
const {compatChart,cleanCompatibility,fullCompatibilityReport,report}=new Function(worker.replace('export default {','const handler = {')+'\nreturn {compatChart,cleanCompatibility,fullCompatibilityReport,report};')();
const birth={y:2004,m:3,d:10,h:9,mi:30};
const other={y:2006,m:7,d:12,h:16,mi:0};

test('free three-point summary reflects actual natal chart and remains entirely free',()=>{
 const elements=new Map(),events=new Map();
 const document={getElementById(id){if(!elements.has(id))elements.set(id,{innerHTML:'',textContent:''});return elements.get(id);}};
 new Function('document','window',free)(document,{addEventListener(type,fn){events.set(type,fn);}});
 const run=b=>{
  events.get('saju:calculated')({detail:{pillars:compatChart(b),profile:{sex:'unspecified',startYears:null},birthYear:b.y}});
  const html=elements.get('free-life-first').innerHTML;
  assert.match(html,/내 사주, 먼저 기억할 세 가지/);
  for(const phrase of ['드러나는 강점','조심할 반복','이번 주 나의 질문','원국에서 먼저 드러나는 네 장면'])assert.ok(html.includes(phrase),phrase);
  return html;
 };
 const first=run(birth),second=run({y:1994,m:9,d:18,h:11,mi:20});
 assert.notEqual(first,second,'The three takeaways must vary by natal chart');
});

test('paid 17 chapters open with 7 question-answer summaries and deepen money and relationships',()=>{
 const p=compatChart(birth);
 const male=report(p,{year:2004,sex:'male',startYears:4.8,concern:'career'});
 assert.equal(male.sections.length,17);
 assert.equal(male.quickAnswers.length,7);
 assert.ok(male.quickAnswers.every(x=>x.question&&x.answer.length>35));
 assert.match(male.sections[10].text,/현재 대운과 다음 대운을 나란히 읽기/);
 assert.match(male.sections[13].text,/재물과 일의 결정을 비교할 세 가지 실제 기준/);
 assert.match(male.sections[12].text,/인연에서 실제로 확인할 두 가지 태도/);
 assert.doesNotMatch(male.sections.map(s=>s.text).join('\n'),/간격가|장생\(새로운 기반과 출발\)와|undefined|NaN/);
 const unknown=report(p,{year:2004,sex:'unspecified',concern:'general'});
 assert.match(unknown.sections[10].text,/대운을 확정하지 않습니다/);
 assert.equal(unknown.quickAnswers.length,7);
 assert.match(personalHTML,/paid-key-questions/);
 assert.match(personalHTML,/split\('\\n\\n'\)\.slice\(0,2\)/);
});

test('five relationship choices produce distinct 16-chapter readings without changing existing untyped orders',()=>{
 const base={a:birth,b:other};
 const legacy=cleanCompatibility(base);
 assert.equal(legacy.relationshipType,undefined);
 assert.equal(fullCompatibilityReport(legacy).sections.length,16);
 const outputs=[];
 for(const kind of ['couple','married','friend','family','colleague']){
  const clean=cleanCompatibility({...base,relationshipType:kind});
  assert.equal(clean.relationshipType,kind);
  const paid=fullCompatibilityReport(clean);
  assert.equal(paid.sections.length,16);
  assert.match(paid.subtitle,/맞춤 해석/);
  assert.match(paid.sections[14].text,/실천 질문/);
  outputs.push(paid.sections[2].title);
 }
 assert.equal(new Set(outputs).size,5);
 assert.equal(cleanCompatibility({...base,relationshipType:'unsupported'}),null);
 assert.match(pairHTML,/id="relationship-type"/);
 assert.match(pairJS,/sajugyeol-compatibility-v3/);
 assert.match(pairJS,/relationshipType:\s*|relationshipType\?/);
});

test('compatibility free output provides a situational question before payment',()=>{
 assert.match(pairHTML,/freeContexts\[contextKind\]/);
 assert.match(pairHTML,/선택한 관계의 맥락/);
 assert.match(pairHTML,/가족/);
 assert.match(pairHTML,/직장·동료/);
});
