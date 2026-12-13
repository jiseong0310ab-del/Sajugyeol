import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {paidCollection,paidExcerpt} from '../server-v2/premium-engine.mjs';
import {fixJosa} from '../v2/content/ko/josa-fix.mjs';
import {freeReading} from '../v2/reading-engine.mjs';
import {partnerChapters} from '../server-v2/premium-partner-ko.mjs';
import {marriageChapters,crushChapters} from '../server-v2/premium-romance-ko.mjs';
const win={};const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
new Function('window',read('global-calendar-data.js'))(win);
new Function('window','document',read('global-saju.js'))(win,undefined);
const terms=win.SAJU_GLOBAL_TERMS;
const charts=Array.from({length:12},(_,i)=>{
 const y=1980+i*2;
 const c=win.SajuGlobal.calculate({y,m:1+(i*5)%12,d:1+(i*7)%28,h:12,mi:0,unknownHour:i%3===0,zone:'Asia/Seoul',longitude:null,fold:0,method:'clock'});
 c.meta={sex:i%3===0?null:i%2?'male':'female',birthYear:y,startYears:4};return c;
});
const map={partner:partnerChapters,couple:marriageChapters,crush:crushChapters};
const bad=/undefined|NaN|\bnull\b|100%|반드시 이혼|수익을 보장/;
test('romance products generate distinct chapter sets for 24 real calculated pairs and preserve all promises',()=>{
 for(let i=0;i<charts.length;i++)for(const offset of [1,5]){
  const a=charts[i],b=charts[(i+offset)%charts.length],r=paidCollection({collection:'relationships',a,b,locale:'ko',terms});
  for(const [id,render] of Object.entries(map)){
   const direct=render(a,b,terms),topic=r.topics.find(t=>t.id===id),free=freeReading({topic:id,a,b,locale:'ko',terms});
   assert.ok(direct.length>=(id==='partner'?10:id==='couple'?8:7));
   assert.ok(direct.every(s=>s.body.length>=100&&s.evidence&&!bad.test(s.body)));
   for(const title of free.locked)assert.ok(topic.sections.some(s=>s.title===title),id+' '+title);
   for(const s of direct)assert.ok(topic.sections.some(x=>x.title===s.title&&x.body===fixJosa(s.body)),id+' '+s.title);
   const x=paidExcerpt({topic:id,a,b,locale:'ko',terms}),s=topic.sections.find(s=>s.title===x.title);
   assert.ok(s.body.includes(x.lead));assert.ok((x.lead+x.rest).length<=220);
   assert.ok(x.lead.length+x.rest.length<s.body.length);
  }
  const bodies=Object.values(map).flatMap(render=>render(a,b,terms).map(s=>s.body));
  assert.equal(new Set(bodies).size,bodies.length);
 }
});
test('monthly dating report has twelve sections of time context and crush is non-predictive',()=>{
 const a=charts[1],b=charts[2];
 const p=partnerChapters(a,b,terms),m=p.find(s=>s.title==='2027년 열두 달 관계의 결');
 assert.equal((m.body.match(/일주 교차:|당신: /g)||[]).filter(x=>x==='당신: ').length,12);
 const c=crushChapters(a,b,terms).map(s=>s.body).join('\n');
 assert.match(c,/거절하거나 답하지 않으면 같은 요청을 반복하지 않습니다/);
 assert.match(c,/상대가 현재 당신을 좋아한다는 증거가 아닙니다/);
});
test('topic overrides independently alter marriage and crush outputs',()=>{
 const a=charts[0],b=charts[1],c=charts[2],d=charts[3];
 const r=paidCollection({collection:'relationships',a,b,locale:'ko',terms,partners:{couple:c,crush:d}});
 for(const [id,other] of [['couple',c],['crush',d]]){
  const direct=map[id](a,other,terms);
  assert.ok(r.topics.find(t=>t.id===id).sections.some(s=>s.body===fixJosa(direct[0].body)));
 }
});
test('sample diagnostic: actual generated chapter counts and character lengths',()=>{
 for(const [i,j] of [[0,1],[3,8],[6,11]]){
  for(const [id,render] of Object.entries(map)){
   const chapters=render(charts[i],charts[j],terms);
   console.log('P02-A SAMPLE',i,j,id,chapters.length,chapters.reduce((n,s)=>n+s.body.length,0),chapters[1].body.slice(0,180));
  }
 }
});
