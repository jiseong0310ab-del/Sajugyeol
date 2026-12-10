import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {planLongHorizon} from '../server-v2/premium-long-planner.mjs';
import {decadeChapters,lifetimeChapters} from '../server-v2/premium-long-ko.mjs';
import {paidCollection,paidExcerpt} from '../server-v2/premium-engine.mjs';
import {freeReading} from '../v2/reading-engine.mjs';
const win={},read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
new Function('window',read('global-calendar-data.js'))(win);
new Function('window','document',read('global-saju.js'))(win,undefined);
const terms=win.SAJU_GLOBAL_TERMS;
const charts=Array.from({length:24},(_,i)=>{
 const y=1945+i*3,c=win.SajuGlobal.calculate({y,m:1+(i*7)%12,d:1+(i*5)%28,h:12,mi:0,unknownHour:i%4===0,zone:'Asia/Seoul',longitude:null,fold:0,method:'clock'});
 c.meta={sex:i%4===0?null:i%2?'male':'female',birthYear:y,startYears:3+i%7};return c;
});
test('all nine cycles retained when calculable, no extrapolation, exact decade transitions',()=>{
 for(const a of charts){
  const p=planLongHorizon(a,terms);
  assert.deepEqual(p.years.map(y=>y.year),Array.from({length:10},(_,i)=>2027+i));
  if(a.meta.sex===null)assert.equal(p.cycles,null);
  else {
   assert.equal(p.cycles.length,9);
   for(const [i,c] of p.cycles.entries()){
    assert.equal(c.index,i);assert.equal(c.toYear-c.fromYear,9);
    assert.equal(Object.keys(c.domains).length,5);
    if(i)assert.equal(c.fromYear,p.cycles[i-1].toYear+1);
   }
  }
  for(const y of p.years){
   const active=p.cycles?.find(c=>c.fromYear<=y.year&&y.year<=c.toYear);
   assert.equal(y.decade?.fromYear,active?.fromYear);
   assert.equal(y.transition,!!active&&active.fromYear===y.year);
  }
 }
 const old={...charts[1],meta:{...charts[1].meta,birthYear:1900,startYears:1}};
 assert.ok(planLongHorizon(old,terms).years.every(y=>y.decade===null));
});
test('both new reports integrate with paid collection and preserve promised chapters and excerpt',()=>{
 for(const a of charts){
  const r=paidCollection({collection:'future',a,locale:'ko',terms});
  for(const [id,fn] of [['decade',decadeChapters],['lifetime',lifetimeChapters]]){
   const direct=fn(a,terms),t=r.topics.find(t=>t.id===id),free=freeReading({topic:id,a,locale:'ko',terms});
   assert.equal(direct.length,5);
   for(const title of free.locked)assert.ok(t.sections.some(s=>s.title===title),title);
   for(const s of direct)assert.ok(t.sections.some(x=>x.title===s.title&&x.body===s.body),s.title);
   const ex=paidExcerpt({topic:id,a,locale:'ko',terms}),body=t.sections.find(s=>s.title===ex.title).body;
   assert.ok(body.includes(ex.lead));assert.ok((ex.lead+ex.rest).length<=220);assert.ok((ex.lead+ex.rest).length<body.length);
   assert.doesNotMatch(direct.map(s=>s.body).join(' '),/undefined|NaN|\bnull\b|100%|수익을 보장|수명이/);
  }
  const d=decadeChapters(a,terms)[1].body;assert.equal((d.match(/\d{4}년\([甲乙丙丁戊己庚辛壬癸]/g)||[]).length,10);
  const l=lifetimeChapters(a,terms)[1].body;
  if(a.meta.sex===null)assert.match(l,/대운을 계산할 조건이 충분하지 않습니다/);
  else assert.equal((l.match(/제\d대운 · /g)||[]).length,9);
 }
});
test('diagnostic report length and excerpt from actual generated output',()=>{
 for(const i of [0,7,15]){
  const r=paidCollection({collection:'future',a:charts[i],locale:'ko',terms});
  console.log('P03-B SAMPLE',i,r.topics.map(t=>[t.id,t.sections.length,t.sections.reduce((n,s)=>n+s.body.length,0)]),r.topics[2].sections[4].body.slice(0,300));
 }
});
