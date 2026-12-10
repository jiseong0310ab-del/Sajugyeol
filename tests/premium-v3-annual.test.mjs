import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {planAnnual,DOMAINS} from '../server-v2/premium-annual-planner.mjs';
import {annualChapters} from '../server-v2/premium-annual-ko.mjs';
import {paidCollection,paidExcerpt} from '../server-v2/premium-engine.mjs';
import {freeReading} from '../v2/reading-engine.mjs';
const win={},read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
new Function('window',read('global-calendar-data.js'))(win);
new Function('window','document',read('global-saju.js'))(win,undefined);
const terms=win.SAJU_GLOBAL_TERMS;
const charts=Array.from({length:24},(_,i)=>{
 const y=1970+i*2;
 const c=win.SajuGlobal.calculate({y,m:1+(i*7)%12,d:1+(i*5)%28,h:12,mi:0,unknownHour:i%3===0,zone:'Asia/Seoul',longitude:null,fold:0,method:'clock'});
 c.meta={sex:i%3===0?null:i%2?'male':'female',birthYear:y,startYears:5};return c;
});
test('2027 contexts include 12 real solar months and five independently planned domains',()=>{
 for(const a of charts){
  const p=planAnnual(a,terms);assert.equal(p.months.length,12);assert.equal(p.year.year,2027);
  assert.equal(new Date(p.months[0].monthly.startMs).getUTCFullYear(),2027);
  assert.equal(new Date(p.months[11].monthly.startMs).getUTCFullYear(),2028);
  for(const m of p.months){
   assert.deepEqual(Object.keys(m.domains),DOMAINS);
   for(const d of DOMAINS){
    const v=m.domains[d];assert.ok(v.contributions.some(x=>x.level==='month'));
    assert.ok(v.contributions.some(x=>x.level==='year'));
    assert.equal(v.contributions.some(x=>x.level==='decade'),!!m.decade);
    for(const s of [v.localCohesion,v.localFriction].filter(Boolean))assert.match(s.transit,/^month:/);
   }
  }
  assert.ok(p.best.every(x=>x.cohesion>x.friction));assert.ok(p.caution.every(x=>x.friction>x.cohesion));
  assert.ok(p.best.every(x=>!p.caution.some(y=>y.month===x.month)));
 }
});
test('actual paid annual report preserves promised sections, five fields per month and sealed excerpt',()=>{
 for(const a of charts){
  const r=paidCollection({collection:'future',a,locale:'ko',terms}),t=r.topics.find(x=>x.id==='annual');
  const free=freeReading({topic:'annual',a,locale:'ko',terms}),direct=annualChapters(a,terms);
  assert.equal(r.topics.length,3);assert.equal(direct.length,6);
  for(const title of free.locked)assert.ok(t.sections.some(s=>s.title===title),title);
  for(const s of direct)assert.ok(t.sections.some(x=>x.title===s.title&&x.body===s.body),s.title);
  const m=direct.find(s=>s.title==='2027년 열두 달 풀이').body;
  for(const title of ['연애와 인연','재물과 경제','직업과 성취','인간관계','배움과 자기 성장'])assert.equal(m.split('\n').filter(x=>x===title).length,12);
  assert.ok(m.length>10000);
  assert.doesNotMatch(direct.map(x=>x.body).join(' '),/undefined|NaN|\bnull\b|100%|수익을 보장/);
  const ex=paidExcerpt({topic:'annual',a,locale:'ko',terms}),body=t.sections.find(s=>s.title===ex.title).body;
  assert.ok(body.includes(ex.lead));assert.ok((ex.lead+ex.rest).length<=220);assert.ok((ex.lead+ex.rest).length<body.length);
 }
});
test('unknown decade/time stays unknown; same day pillar differing natal context changes output',()=>{
 const a=charts[0],b={...a,month:charts[1].month};
 const p=planAnnual(a,null);
 assert.equal(p.model.coverage.hourKnown,false);assert.equal(p.year.decade,null);
 assert.ok(p.months.every(m=>m.monthly.startMs===null));
 assert.notDeepEqual(annualChapters(a,terms),annualChapters(b,terms));
 assert.match(annualChapters(a,null)[2].body,/절기 시작일 미확인/);
 assert.match(annualChapters(a,null)[0].body,/대운을 확인할 수 없으므로/);
});
test('sample diagnostic for annual paid manuscript',()=>{
 for(const i of [0,7,15]){
  const c=annualChapters(charts[i],terms);
  console.log('P03-A SAMPLE',i,c.length,c.reduce((n,s)=>n+s.body.length,0),c[2].body.slice(0,350));
 }
});
