import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read=name=>readFileSync(new URL('../'+name,import.meta.url),'utf8');
const home=read('index.html');
const pairClient=read('compatibility.js');
const uiCss=read('reading-refinement.css');
const worker=read('_worker.js');
const engine=new Function(worker.replace('export default {','const handler = {')+'\nreturn {compatChart,report,cleanCompatibility,fullCompatibilityReport};')();
const first={y:1990,m:5,d:16,h:10,mi:0};
const second={y:1987,m:12,d:8,h:20,mi:0};

test('personal edits invalidate calculated results and guard every checkout stage',()=>{
 assert.match(home,/function sajuFormSnapshot\(\)/);
 assert.match(home,/function invalidateChangedSaju\(\)/);
 assert.match(home,/saju-form'\)\.addEventListener\('input',invalidateChangedSaju\)/);
 assert.match(home,/saju-form'\)\.addEventListener\('change',invalidateChangedSaju\)/);
 assert.match(home,/modeSwitch\(newMode\)\{mode=newMode;invalidateChangedSaju\(\)/);
 assert.match(home,/submittedSnapshot!==sajuFormSnapshot\(\)/);
 assert.match(home,/if\(!currentSajuResult\(\)\)/);
 assert.match(home,/if\(!currentSajuResult\(\)\)\{checkoutReadyMessage/);
 assert.match(home,/birthSelectionVersion/);
});

test('compatibility form changes prevent stale purchases and guard asynchronous callbacks',()=>{
 assert.match(pairClient,/function invalidateChangedPair\(\)/);
 assert.match(pairClient,/calculatedPairSnapshot===pairFormSignature\(\)/);
 assert.match(pairClient,/form'\)\.addEventListener\('input',invalidateChangedPair\)/);
 assert.match(pairClient,/form'\)\.addEventListener\('change',invalidateChangedPair\)/);
 assert.match(pairClient,/version!==calcVersion\|\|snapshot!==pairFormSignature\(\)/);
 assert.match(pairClient,/if\(!currentPair\(\)\)/);
 assert.match(pairClient,/calculatedPairSnapshot=pairFormSignature\(\)/);
 assert.match(pairClient,/pairFocusReturn\.focus\(\)/);
 assert.match(pairClient,/event\.shiftKey&&document\.activeElement===first/);
});

test('free summary CSS targets its real container and has responsive layout',()=>{
 assert.match(home,/id="free-life-first"/);
 assert.match(read('free-report.js'),/lifeRoot\.innerHTML=quick\+life/);
 assert.match(uiCss,/#free-life-first \.fd-overview-grid/);
 assert.match(uiCss,/#free-life-first \.fd-overview-card/);
 assert.match(uiCss,/@media\(max-width:850px\)\{#free-life-first/);
});

test('nonromantic paid compatibility uses context-relevant phrasing across different birth pairs',()=>{
 const relationTypes=['friend','family','colleague'];
 for(let n=0;n<22;n++){
  const a={y:1970+n,m:1+n%12,d:1+n%27,h:null,mi:null};
  const b={y:1980+n,m:1+(n*7)%12,d:1+(n*13)%27,h:n%2===0?9:null,mi:n%2===0?20:null};
  for(const type of relationTypes){
   const pair=engine.cleanCompatibility({a,b,relationshipType:type});
   const report=engine.fullCompatibilityReport(pair);
   const text=report.sections.map(s=>s.text).join('\n');
   assert.equal(report.sections.length,16);
   assert.doesNotMatch(text,/배려을|첫인상의 호감이 앞서더라도|실제 동거 여부|가족을 만나는 약속이나 명절의 일정처럼|undefined|NaN/);
   assert.match(text,/선택한 관계/);
  }
 }
});

test('personal reports keep 17 chapters while removing repetitive raw relation label',()=>{
 for(let n=0;n<36;n++){
  const birth={y:1970+n,m:1+n%12,d:1+(n*7)%27,h:n%2===0?8:null,mi:n%2===0?30:null};
  const p=engine.compatChart(birth);
  const report=engine.report(p,{year:birth.y,sex:'unspecified',concern:'general',startYears:null});
  const text=report.sections.map(s=>s.text).join('\n');
  assert.equal(report.sections.length,17);
  assert.equal(report.quickAnswers.length,7);
  assert.doesNotMatch(text,/대표 육합·충 없음|없음이라는 분류|undefined|NaN/);
  assert.match(report.sections[11].text,/월별 표기 안내/);
 }
});

test('informational pages declare their own canonical URLs',()=>{
 for(const page of ['guide.html','2027-newyear.html','2027-fortune.html']){
  assert.match(read(page),new RegExp('rel="canonical" href="https://sajugyeol\\.dark-smoke-6a9b\\.workers\\.dev/'+page.replace('.','\\.')+'"'));
 }
});
