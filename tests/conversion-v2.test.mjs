import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const source=readFileSync(new URL('../_worker.js',import.meta.url),'utf8');
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const report=new Function(source.replace('export default {','const handler = {')+'return report;')();
const fake={year:{s:6,b:4},month:{s:2,b:0},day:{s:4,b:10},hour:null};

test('sample is explicitly fictional but matches the actual premium report engine',()=>{
 const paid=report(fake,{year:2000,sex:'unspecified',concern:'money'});
 assert.equal(paid.sections.length,17);
 assert.match(html,/가상 원국 경진년 · 병자월 · 무술일/);
 assert.match(html,/당신의 구매 결과가 아닙니다/);
 assert.ok(paid.sections[4].text.includes('월간 병의 편인과 일지 술 정기 무의 비견은 서로 다른 십성입니다.'));
 assert.match(paid.sections[4].text,/일간 무\(戊\)와 월지 자\(子\)를/);
 assert.match(paid.sections[4].text,/일간 무\(戊\)는 산의 상징/);
 assert.ok(html.includes('월간 병의 편인과 일지 술 정기 무의 비견은 서로 다른 십성입니다.'));
 assert.ok(paid.sections[11].text.includes('4월 · 갑진(甲辰) · 월간 편관 / 지지 정기 비견'));
 assert.ok(html.includes('4월 · 갑진(甲辰) · 월간 편관 / 지지 정기 비견'));
 assert.match(html,/id="premium-example"/);
});

test('vowel-final ten-god names take natural particles in the paid sample and public excerpt',()=>{
 const vowelFinal={year:{s:4,b:2},month:{s:2,b:4},day:{s:7,b:3},hour:null};
 const paid=report(vowelFinal,{year:1998,sex:'unspecified',concern:'general'});
 assert.match(paid.sections[4].text,/일지 묘 정기 을의 편재는 서로 다른 십성입니다/);
 assert.doesNotMatch(paid.sections[4].text,/편재은/);
 assert.match(html,/const insideParticle=.*'은':'는'/);
 assert.match(html,/\$\{insideGod\}\$\{insideParticle\}/);
});

test('2027 month questions have twelve editorially distinct purposes',()=>{
 const paid=report(fake,{year:2000,sex:'unspecified',concern:'general'});
 const questions=[...paid.sections[11].text.matchAll(/\[이번 달의 질문\] ([^\n]+)/g)].map(m=>m[1].split('?')[0]);
 assert.equal(questions.length,12);
 assert.equal(new Set(questions).size,12);
 assert.match(paid.sections[4].text,/같은 날의 두 선택/);
 assert.doesNotMatch(paid.sections[11].text,/술와|자과|문제을/);
});

test('price and PayApp path remain unchanged by conversion improvements',()=>{
 assert.match(source,/const PRICE_KRW = 10000;/);
 assert.match(html,/10,000원/);
 assert.match(html,/id="buy-btn"/);
 assert.match(html,/1회 결제 · 자동 구독 없음/);
 assert.ok(!html.includes('id="premium-example" open'));
});
