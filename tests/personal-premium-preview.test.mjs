import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const worker=readFileSync(new URL('../_worker.js',import.meta.url),'utf8');
const service=new Function(worker.replace('export default {','const handler = {')+'return {report,tenGod,HIDDEN_STEMS,STEMS,STEMS_HANJA,ZHI,ZHI_HANJA};')();

function preview(chart,concern='general',startYears=null){
 const elements=new Map();
 const $=id=>{
  if(!elements.has(id))elements.set(id,{hidden:true,value:'',textContent:'',addEventListener(){}});
  return elements.get(id);
 };
 $('focus-topic').value=concern;
 const start=html.indexOf('const PERSONAL_PREVIEW_PUBLIC=');
 const end=html.indexOf('/* Purchases belong',start);
 assert.ok(start>=0&&end>start);
 const source=html.slice(start,end);
 const render=new Function('$','getTenGod','HIDDEN_ROOTS','STEMS','STEM_H','BRANCHES','BRANCH_H','premiumInput','premiumProfile',source+'\nreturn renderPersonalPremiumPreview;')(
  $,service.tenGod,service.HIDDEN_STEMS,service.STEMS,service.STEMS_HANJA,service.ZHI,service.ZHI_HANJA,chart,{startYears}
 );
 render(chart);
 return {elements,$,render};
}

const first={year:{s:6,b:4},month:{s:2,b:0},day:{s:4,b:10},hour:null};
const second={year:{s:9,b:9},month:{s:1,b:3},day:{s:2,b:7},hour:{s:4,b:1}};

test('individual preview is a genuine excerpt from paid chapter five, not generic sales copy',()=>{
 for(const chart of [first,second]){
  const { $ }=preview(chart,'money');
  const paid=service.report(chart,{year:2000,sex:'unspecified',concern:'money'});
  assert.equal($('personal-premium-preview').hidden,false);
  for(const id of ['personal-premium-line1','personal-premium-line2']){
   const line=$(id).textContent;
   assert.ok(line.length>80);
   assert.ok(paid.sections[4].text.includes(line),`${id} must match the paid engine verbatim`);
  }
  assert.ok(paid.sections[15].text.includes($('personal-premium-focus-question').textContent));
  assert.match($('personal-premium-daewoon').textContent,/시작 나이·연도는 확정해 보여주지 않습니다/);
 }
});

test('preview changes with the chart and the selected question',()=>{
 const a=preview(first,'family');const b=preview(second,'family');
 assert.notEqual(a.$('personal-premium-line1').textContent,b.$('personal-premium-line1').textContent);
 assert.notEqual(a.$('personal-premium-focus-question').textContent,b.$('personal-premium-focus-question').textContent,'focus question must use chart, not just chosen category');
 const previous=a.$('personal-premium-focus-question').textContent;
 a.$('focus-topic').value='career';a.render(first);
 assert.notEqual(previous,a.$('personal-premium-focus-question').textContent);
 assert.match(a.$('personal-premium-focus-name').textContent,/진로/);
});

test('when both positions have the same ten god, paid and preview still pose distinct public/private questions',()=>{
 const sameGodChart={year:first.year,month:{s:4,b:4},day:{s:4,b:10},hour:null};
 const { $ }=preview(sameGodChart,'relationships');
 const paid=service.report(sameGodChart,{year:2000,sex:'unspecified',concern:'relationships'});
 const text=$('personal-premium-line2').textContent;
 assert.match($('personal-premium-line1').textContent,/같은 십성/);
 assert.match(text,/결정의 책임자를 분명히/);
 assert.match(text,/선택권까지 내 판단/);
 assert.ok(paid.sections[4].text.includes(text));
});

test('the personal preview stays hidden before calculation and warns about missing daeun',()=>{
 const ui=preview(null);
 assert.equal(ui.$('personal-premium-preview').hidden,true);
 const full=preview(first,'general',4.3);
 assert.match(full.$('personal-premium-daewoon').textContent,/약 4.3세부터/);
 assert.match(html,/id="personal-premium-preview"[^>]*hidden/);
 assert.match(html,/무료와 유료 감정 범위 비교/);
 assert.match(html,/10,000원/);
});
