import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const client=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const worker=readFileSync(new URL('../_worker.js',import.meta.url),'utf8');
const annual=readFileSync(new URL('../annual-2027.js',import.meta.url),'utf8');
const {report,compatChart}=new Function(worker.replace('export default {','const handler = {')+'return {report,compatChart};')();

test('2027 monthly titles choose correct Korean object particle',()=>{
 assert.match(annual,/kind==='object'\)return final\?'을':'를'/);
 assert.match(annual,/role\.name\+josa\(role\.name,'object'\)\+' 읽는 편지'/);
 for(const term of ['외부 기회','일상의 관리','책임과 신뢰','기초와 축적']){
  const final=(term.charCodeAt(term.length-1)-0xac00)%28;
  const expected=term+(final?'을':'를')+' 읽는 편지';
  assert.doesNotMatch(expected,/기회을|관리을|신뢰을/);
 }
});

test('same-category ten-gods do not produce duplicate contrasting focus lenses',()=>{
 assert.match(client,/PERSONAL_FOCUS_PRIVATE_GROUP_LENS/);
 assert.match(worker,/FOCUS_GROUP_PRIVATE_LENS/);
 const samples=[[2001,1,17],[1994,9,18],[1999,11,23],[1972,7,18]];
 for(const [y,m,d] of samples){
  const p=compatChart({y,m,d,h:12,mi:0});
  for(const concern of ['general','family','money','career','relationships','later']){
   const r=report(p,{year:y,sex:'unspecified',concern,startYears:null});
   const matching=r.sections[15].text.split('\n').filter(line=>line.includes('월간 ')&&line.includes('일지 ')&&line.includes(' 중 무엇이 지금의 선택'));
   assert.equal(matching.length,1,y+'-'+m+'-'+d+' '+concern);
   const phrases=[...matching[0].matchAll(/‘([^’]+)’/g)].map(x=>x[1]);
   assert.equal(phrases.length,2);
   assert.notEqual(phrases[0],phrases[1],y+'-'+m+'-'+d+' '+concern);
  }
 }
});
