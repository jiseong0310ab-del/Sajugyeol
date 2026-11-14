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

test('free first impression and calculation preview precede the checkout teaser on result pages',()=>{
 const css=readFileSync(resolve(root,'experience-v9.css'),'utf8');
 assert.match(css,/#technical-preview\{order:4\}/);
 assert.match(css,/#advanced-free\{order:5\}/);
 assert.match(css,/\.spoiler-panel\{order:6\}/);
 assert.match(css,/#free-deep-report\{order:8\}/);
 assert.match(css,/\.fd-verdict/);
});
