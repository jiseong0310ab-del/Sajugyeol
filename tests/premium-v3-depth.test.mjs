import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {marriageChapters,crushChapters} from '../server-v2/premium-romance-ko.mjs';
import {annualChapters} from '../server-v2/premium-annual-ko.mjs';
import {MONTH_PRACTICE} from '../server-v2/premium-month-practice-ko.mjs';
const win={},read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
new Function('window',read('global-calendar-data.js'))(win);
new Function('window','document',read('global-saju.js'))(win,undefined);
const terms=win.SAJU_GLOBAL_TERMS;
const chart=(y,m,d,h,sex)=>{const c=win.SajuGlobal.calculate({y,m,d,h:h??12,mi:0,unknownHour:h===null,zone:'Asia/Seoul',longitude:null,fold:0,method:'clock'});c.meta={sex,birthYear:y,startYears:5};return c;};
const a=chart(1995,3,12,10,'female'),b=chart(1988,9,4,18,'male'),c=chart(2001,7,15,null,null);
test('monthly exercise is a distinct authored practice per field and month',()=>{
 const all=Object.values(MONTH_PRACTICE).flat();
 assert.equal(all.length,60);assert.equal(new Set(all).size,60);
 const body=annualChapters(a,terms)[2].body;
 for(const text of all)assert.ok(body.includes(text));
});
test('marriage and crush retain a full 12-month reading and distinct ten-god chapters',()=>{
 for(const other of [b,c]){
  const m=marriageChapters(a,other,terms),k=crushChapters(a,other,terms);
  assert.equal(m.length,11);assert.equal(k.length,10);
  for(const [list,title] of [[m,'2027년 부부의 열두 달 생활 밀서'],[k,'2027년 마음의 열두 달']]){
   const body=list.find(x=>x.title===title).body;
   assert.equal((body.match(/\d{4}-\d{2}-\d{2}경/g)||[]).length,12);
   assert.match(list.at(-2).evidence,/월운/);
   assert.ok(list.every(x=>x.evidence&&x.body.length>100));
  }
  assert.ok(m.reduce((n,x)=>n+x.body.length,0)>5000);
  assert.ok(k.reduce((n,x)=>n+x.body.length,0)>4000);
  console.log('P04-B DEPTH',m.reduce((n,x)=>n+x.body.length,0),k.reduce((n,x)=>n+x.body.length,0));
  console.log('P04-B FULL CHAPTER',m.find(x=>x.title==='집 안에서 만나는 두 사람의 결').body);
  console.log('P04-B FULL CHAPTER',k.find(x=>x.title==='마음이 향하는 자리와 실제 인연').body);
 }
 assert.notEqual(marriageChapters(a,b,terms).find(x=>x.title==='집 안에서 만나는 두 사람의 결').body,marriageChapters(a,c,terms).find(x=>x.title==='집 안에서 만나는 두 사람의 결').body);
});
