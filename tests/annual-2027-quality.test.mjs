import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const script=readFileSync(resolve(root,'annual-2027.js'),'utf8');
const html=readFileSync(resolve(root,'index.html'),'utf8');
const worker=readFileSync(resolve(root,'_worker.js'),'utf8');
const report=new Function(worker.replace('export default {','const handler = {')+'return report;')();
const calculate=new Function(worker.replace('export default {','const handler = {')+'return compatChart;')();

function preview(date){
 const nodes=new Map(),children=[];
 const node=id=>{
  if(!nodes.has(id))nodes.set(id,{id,textContent:'',value:'',children:[],handlers:{},classList:{add(){},toggle(){}},setAttribute(){},addEventListener(event,fn){this.handlers[event]=fn;},append(item){this.children.push(item);},scrollIntoView(){}});
  return nodes.get(id);
 };
 const document={getElementById:node,createElement(){return {type:'',textContent:'',handlers:{},classList:{toggle(){}},setAttribute(){},addEventListener(event,fn){this.handlers[event]=fn;}};}};
 const window={};
 new Function('document','window',script)(document,window);
 node('year').value=String(date.y);node('month').value=String(date.m);node('day').value=String(date.d);
 node('form').handlers.submit({preventDefault(){}});
 const jan=node('month-story').textContent;
 node('months').children[6].handlers.click();
 const july=node('month-story').textContent;
 return {jan,july,head:node('year-head').textContent,year:node('year-lead').textContent,api:window.SAJUGYEOL_ANNUAL_2027};
}

test('2027 monthly letters change with both calendar month and actual natal day',()=>{
 const first=preview({y:2004,m:3,d:10});
 const other=preview({y:2004,m:3,d:11});
 assert.notEqual(first.jan,first.july);
 assert.notEqual(first.jan,other.jan);
 assert.notEqual(first.july,other.july);
 for(const letter of [first.jan,first.july,other.jan]){
  assert.match(letter,/천간 .*지지 .*본기/);
  assert.match(letter,/일과 돈에서 읽는 갈림길/);
  assert.match(letter,/관계와 마음의 자리/);
  assert.match(letter,/12운성과 이번 달에 남길 질문/);
  assert.doesNotMatch(letter,/이\(가\)|undefined|NaN/);
  assert.doesNotMatch(letter,/겁재으로|겁재이|겁재은|축는|축와|상관와/);
  assert.ok(letter.length>520);
 }
 assert.match(first.jan,/1월은 입춘 전이므로/);
 assert.equal(first.api.months.length,12);
 assert.deepEqual(first.api.months.map(x=>x.s),[7,8,9,0,1,2,3,4,5,6,7,8]);
});

test('dynamic Korean particles stay natural across twelve branches and ten gods',()=>{
 for(let d=1;d<=20;d++){
  const {jan,july,year}=preview({y:2000,m:1,d});
  for(const str of [jan,july,year]){
   assert.doesNotMatch(str,/겁재으로|겁재이|겁재은|축는|축와|상관와|미은|정인는/);
   assert.doesNotMatch(str,/\bundefined\b|NaN/);
  }
 }
});

test('2027 seasonal mid-month pillars agree with the full solar-term calculation',()=>{
 const months=preview({y:2004,m:3,d:10}).api.months;
 for(let month=1;month<=12;month++){
  const actual=calculate({y:2027,m:month,d:15,h:null,mi:null});
  assert.equal(months[month-1].s,actual.month.s,`${month}월 월간`);
  assert.equal(months[month-1].b,actual.month.b,`${month}월 월지`);
  assert.equal(months[month-1].year,2027-(month===1?1:0));
 }
});

test('premium 2027 chapter contains twelve distinct lunar-season pillars and more than a static theme',()=>{
 const p={year:{s:0,b:0},month:{s:3,b:3},day:{s:6,b:7},hour:{s:1,b:5}};
 const got=report(p,{sex:'male',year:2000,startYears:5,concern:'career'});
 assert.equal(got.sections.length,17);
 const yearChapter=got.sections[11].text;
 assert.match(yearChapter,/2027년 월별 간지와 원국의 교차표/);
 for(let i=1;i<=12;i++)assert.match(yearChapter,new RegExp('\\n'+i+'월 · '));
 assert.match(yearChapter,/일지 .*월지 .*12운성/);
 assert.ok(yearChapter.length>2400);
 assert.match(got.sections[13].text,/드러난 재성과 숨은 재성/);
 assert.match(got.sections[15].text,/선택한 질문을 원국의 세 자리로 검증/);
});

test('buyer sees conspicuous warning if precise traditional daeun will be omitted',()=>{
 assert.match(html,/id="checkout-daeun-notice"/);
 assert.match(html,/결제해도 대운 시작 나이·간지표는 제공되지 않습니다/);
 assert.match(html,/대운 기준을 선택한 뒤 무료 풀이를 다시 실행/);
 assert.match(html,/premiumProfile\.sex!=='unspecified'/);
 assert.match(html,/id="buy-btn"/);
 assert.match(html,/10,000원/);
 assert.match(html,/purchase-scope/);
});
