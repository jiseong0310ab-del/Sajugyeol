import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {annualChapters} from '../server-v2/premium-annual-ko.mjs';
import {paidCollection} from '../server-v2/premium-engine.mjs';
import {MONTH_VOICE,DOSA_VOICE_VERSION} from '../server-v2/premium-dosa-voice-ko.mjs';
const win={},read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
new Function('window',read('global-calendar-data.js'))(win);
new Function('window','document',read('global-saju.js'))(win,undefined);
const terms=win.SAJU_GLOBAL_TERMS;
const chart=(y,m,d,h,sex)=>{const c=win.SajuGlobal.calculate({y,m,d,h:h??12,mi:0,unknownHour:h===null,zone:'Asia/Seoul',longitude:null,fold:0,method:'clock'});c.meta={sex,birthYear:y,startYears:5};return c;};
const samples=[chart(1995,3,12,10,'female'),chart(1988,9,4,18,'male'),chart(2001,7,15,null,null)];
const sentences=b=>b.split(/(?<=[.!?])\s+/).map(x=>x.trim()).filter(x=>x.length>=24&&!x.includes('\n'));
test('dosa monthly manuscript has 75 authored scenarios and preserves 60 field sections',()=>{
 assert.equal(DOSA_VOICE_VERSION,'dosa-ko-01');
 assert.equal(Object.values(MONTH_VOICE).flatMap(d=>Object.values(d).flat()).length,75);
 for(const a of samples){
  const m=annualChapters(a,terms)[2].body;
  for(const title of ['연애와 인연','재물과 경제','직업과 성취','인간관계','배움과 자기 성장'])assert.equal(m.split('\n').filter(x=>x===title).length,12);
  assert.doesNotMatch(m,/점검할 것은|일간 지지의 기울기만으로 유리한 방향을 정하기 어려우므로/);
  assert.ok(m.length>10000);
  const s=sentences(m),ratio=new Set(s).size/s.length;console.log('P04-B MONTH UNIQUENESS',m.length,s.length,new Set(s).size,ratio);assert.ok(ratio>0.7);
 }
});
test('editorial sample diagnostic: all Korean premium topics, actual rendered excerpts and lengths',()=>{
 for(let i=0;i<samples.length;i++)for(const collection of ['relationships','future']){
  const a=samples[i],b=samples[(i+1)%samples.length];
  const r=paidCollection({collection,a,b:collection==='relationships'?b:null,locale:'ko',terms});
  for(const t of r.topics){
   const paid=t.sections.slice(3),body=paid.map(s=>s.body).join('\n');
   const s=sentences(body),unique=new Set(s).size;
   console.log('P04-B EDITORIAL',i,t.id,body.length,s.length,unique);
   // Actual two chapter openings, sufficient for a targeted review; full manual read remains a separate gate.
   for(const ch of paid.slice(0,2))console.log('P04-B TEXT',i,t.id,ch.title,ch.body.slice(0,400));
   assert.ok(body.length>500);assert.doesNotMatch(body,/undefined|NaN|\bnull\b/);
  }
 }
});
