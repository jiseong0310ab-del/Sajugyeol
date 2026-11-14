import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const source=readFileSync(new URL('../_worker.js',import.meta.url),'utf8');
const report=new Function(source.replace('export default {','const handler = {')+'return report;')();
const a={year:{s:6,b:4},month:{s:2,b:0},day:{s:4,b:10},hour:null};
const b={year:{s:9,b:9},month:{s:1,b:3},day:{s:2,b:7},hour:{s:4,b:1}};
const run=(p,options={})=>report(p,{year:2000,sex:'unspecified',concern:'general',...options});

test('paid relationship, family and finance chapters interpret actual distinct natal positions',()=>{
 const first=run(a),second=run(b);
 for(const chapter of [7,12,13,16]){
  assert.notEqual(first.sections[chapter].text,second.sections[chapter].text,`chapter ${chapter+1}`);
 }
 assert.match(first.sections[7].text,/연지 진.*일지 술.*육충/);
 assert.match(first.sections[12].text,/연지 진과 일지 술 사이의 분류는 육충/);
 assert.match(first.sections[13].text,/겉으로 확인되는 재성: 없음/);
 assert.match(first.sections[13].text,/지장간에서 확인되는 재성: 3자리/);
 assert.doesNotMatch(first.sections[12].text,/진와|술는|비겁와/);
});

test('unspecified traditional direction still yields two labeled conditional pillar sequences',()=>{
 const paid=run(a);
 const decade=paid.sections[10].text;
 assert.match(decade,/가정 A · 순행일 경우/);
 assert.match(decade,/1구간 정축\(丁丑\)/);
 assert.match(decade,/가정 B · 역행일 경우/);
 assert.match(decade,/1구간 을해\(乙亥\)/);
 assert.match(decade,/시작 나이·해당 서기 연도·현재 대운은 제공하지 않습니다/);
 assert.doesNotMatch(decade,/\*\*|현재 나이 기준 약/);
});

test('personalized 30 day exercise changes when customer selects another concern',()=>{
 const family=run(a,{concern:'family'}),money=run(a,{concern:'money'});
 assert.match(family.sections[16].text,/가까운 사람과 합의가 필요한 생활 규칙/);
 assert.match(money.sections[16].text,/반복 지출 한 항목의 실제 금액/);
 assert.notEqual(family.sections[16].text,money.sections[16].text);
 assert.match(family.sections[16].text,/\[1주차.*\[2주차.*\[3주차.*\[4주차/s);
});

test('12 month editorial removes repetitive filler without losing actual day/month markers',()=>{
 const text=run(a).sections[11].text;
 assert.equal([...text.matchAll(/\[이번 달의 질문\]/g)].length,12);
 assert.equal([...text.matchAll(/\[원국 교차\]/g)].length,12);
 assert.equal([...text.matchAll(/\[이달의 장면\]/g)].length,12);
 assert.ok(text.length<5000,'monthly report should not be padded with repeated disclaimers');
 assert.doesNotMatch(text,/겁재과는|편재은|문제 지지|undefined|NaN/);
});

test('price stays fixed and paid reports never silently claim birth hour',()=>{
 const paid=run(a);
 assert.equal(paid.sections.length,17);
 assert.match(source,/const PRICE_KRW = 10000;/);
 assert.match(paid.sections[4].text,/태어난 시간을 모르는 경우/);
});
