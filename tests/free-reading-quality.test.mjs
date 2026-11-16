import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname,resolve} from 'node:path';

const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const script=readFileSync(resolve(root,'free-report.js'),'utf8');
const worker=readFileSync(resolve(root,'_worker.js'),'utf8');
const service=new Function(worker.replace('export default {','const handler = {')+'return {compatChart};')();

function freeResult(date,profile={sex:'male',startYears:8.4}){
 const elements=new Map();
 const document={getElementById(id){if(!elements.has(id))elements.set(id,{innerHTML:'',textContent:''});return elements.get(id);}};
 const events=new Map();
 const window={addEventListener(type,listener){events.set(type,listener);}};
 new Function('document','window',script)(document,window);
 const chart=service.compatChart(date);
 events.get('saju:calculated')({detail:{pillars:chart,profile,birthYear:date.y}});
 return {summary:document.getElementById('free-life-first').innerHTML,details:document.getElementById('free-deep-report').innerHTML,chart};
}

test('free reading immediately shows evidence-backed outward and private interpretations',()=>{
 const report=freeResult({y:2004,m:3,d:10,h:3,mi:1});
 assert.match(report.summary,/原局直讀 · 첫 번째 판독/);
 assert.match(report.summary,/밖에서는 .+가까운 자리에는/s);
 assert.match(report.summary,/월간 십성 .+일지 정기 십성/s);
 assert.match(report.summary,/第一 · 남들이 기억하는 모습/);
 assert.match(report.summary,/第二 · 일을 맡으면/);
 assert.match(report.summary,/第三 · 돈 앞에서/);
 assert.match(report.summary,/第四 · 가까운 사람 앞에서/);
 assert.match(report.summary,/href="#free-deep-report"/);
 assert.match(report.details,/네 기둥과 숨은 천간/);
 assert.match(report.details,/대운 8단계와 앞으로 3년 세운/);
 assert.doesNotMatch(report.summary,/undefined|NaN|null|미래의 사건이 반드시/);
});

test('free oracle content varies by chart and missing hours stay explicitly unknown',()=>{
 const first=freeResult({y:2004,m:3,d:10,h:3,mi:1});
 const second=freeResult({y:2000,m:5,d:15,h:null,mi:null},{sex:'unspecified',startYears:null});
 assert.notEqual(first.summary,second.summary);
 assert.match(second.details,/출생 시각 미상/);
 assert.match(second.details,/대운의 방향과 시작 나이를 보려면/);
 assert.equal((second.summary.match(/fd-scene-evidence/g)||[]).length,4);
});

test('free chapter explanations use natural particles for month and day branches',()=>{
 const noBatchim=freeResult({y:2000,m:1,d:1,h:null,mi:null},{sex:'unspecified',startYears:null});
 assert.match(noBatchim.details,/월주 병자\(丙子\)와 일주/);
 assert.match(noBatchim.details,/월지 자\(子\)는 겨울/);
 assert.doesNotMatch(noBatchim.details,/자\(子\)은|병자\(丙子\)과/);
 const batchim=freeResult({y:2000,m:2,d:15,h:null,mi:null},{sex:'unspecified',startYears:null});
 assert.doesNotMatch(batchim.details,/자\(子\)은|축\(丑\)와|인\(寅\)와/);
});

test('free first impression and calculation preview precede the checkout teaser on result pages',()=>{
 const css=readFileSync(resolve(root,'conversion-v2.css'),'utf8');
 const previous=readFileSync(resolve(root,'experience-v9.css'),'utf8');
 assert.match(css,/#free-deep-report\{order:4/);
 assert.match(css,/#advanced-free\{order:5/);
 assert.match(css,/\.feature-links\{order:7/);
 assert.match(css,/\.spoiler-panel\{order:8/);
 assert.match(css,/#technical-preview\{display:none\}/);
 assert.match(previous,/\.fd-verdict/);
 assert.match(readFileSync(resolve(root,'index.html'),'utf8'),/experience-v9\.css"><link rel="stylesheet" href="\/conversion-v2\.css"/);
});

test('free overview is visible and complete technical tables remain openable without buying',()=>{
 const result=freeResult({y:2004,m:3,d:10,h:3,mi:1});
 assert.match(result.details,/fd-overview/);
 assert.match(result.details,/<details class="fd-free-evidence"/);
 assert.match(result.details,/명식의 계산 근거 전체 보기/);
 assert.match(result.details,/id="fd-4"/);
 assert.match(result.details,/id="fd-8"/);
 assert.ok(result.details.indexOf('fd-overview')<result.details.indexOf('fd-free-evidence'));
});

test('the landing page promises the actual free scope before asking for payment',()=>{
 const html=readFileSync(resolve(root,'index.html'),'utf8');
 assert.match(html,/태어난 여덟 글자에서 나의 기질과 인연, 돈 앞의 선택을 먼저 무료로 읽어보세요/);
 assert.match(html,/결제하지 않아도 계산 근거를 끝까지 확인할 수 있습니다/);
 assert.match(html,/무료와 유료 감정 범위 비교/);
 assert.match(html,/10,000원/);
});

test('free elemental introduction chooses Korean particles from the visible day stem',()=>{
 const html=readFileSync(resolve(root,'index.html'),'utf8');
 assert.match(html,/\['무','기','계'\]\.includes\(STEMS\[s\]\)\?'는':'은'/);
 assert.doesNotMatch(html,/\$\{STEMS\[s\]\}\(\$\{STEM_H\[s\]\}\)은 사주에서/);
});
