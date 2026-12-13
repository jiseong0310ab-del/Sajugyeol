import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {paidCollection,paidExcerpt} from '../server-v2/premium-engine.mjs';
import {fixJosa} from '../v2/content/ko/josa-fix.mjs';
import {freeReading} from '../v2/reading-engine.mjs';
import {friendChapters,familyChapters,businessChapters,twoLivesChapters} from '../server-v2/premium-social-ko.mjs';
import {josa} from '../server-v2/premium-ko-grammar.mjs';
const win={},read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
new Function('window',read('global-calendar-data.js'))(win);
new Function('window','document',read('global-saju.js'))(win,undefined);
const terms=win.SAJU_GLOBAL_TERMS;
const charts=Array.from({length:12},(_,i)=>{
 const y=1970+i*3;
 const c=win.SajuGlobal.calculate({y,m:1+(i*7)%12,d:1+(i*5)%28,h:12,mi:0,unknownHour:i%3===0,zone:'Asia/Seoul',longitude:null,fold:0,method:'clock'});
 c.meta={sex:i%3===0?null:i%2?'male':'female',birthYear:y,startYears:5};return c;
});
const render={friends:friendChapters,family:familyChapters,'business-partner':businessChapters,'two-lives':twoLivesChapters};
test('four social compatibility topics deliver independent chapters across 24 calculated pairs',()=>{
 for(let i=0;i<charts.length;i++)for(const off of [1,5]){
  const a=charts[i],b=charts[(i+off)%charts.length],r=paidCollection({collection:'relationships',a,b,locale:'ko',terms});
  assert.equal(r.topics.length,7);
  for(const [id,fn] of Object.entries(render)){
   const t=r.topics.find(x=>x.id===id),direct=fn(a,b,terms),free=freeReading({topic:id,a,b,locale:'ko',terms});
   assert.equal(direct.length,9);
   assert.ok(direct.every(s=>s.body.length>=100&&s.evidence&&!/undefined|NaN|\bnull\b/.test(s.body)));
   for(const title of free.locked)assert.ok(t.sections.some(s=>s.title===title),id+' '+title);
   for(const s of direct)assert.ok(t.sections.some(x=>x.title===s.title&&x.body===fixJosa(s.body)),id+' '+s.title);
   const ex=paidExcerpt({topic:id,a,b,locale:'ko',terms}),body=t.sections.find(s=>s.title===ex.title).body;
   assert.ok(body.includes(ex.lead));assert.ok((ex.lead+ex.rest).length<=220);assert.ok((ex.lead+ex.rest).length<body.length);
  }
  const all=r.topics.flatMap(t=>t.sections.map(s=>s.body));assert.equal(all.length,new Set(all).size);
 }
});
test('scope limits, ten-year timeline and topic-specific partner assignment',()=>{
 const a=charts[0],b=charts[1],c=charts[2],r=paidCollection({collection:'relationships',a,b,locale:'ko',terms,partners:{family:c}});
 assert.ok(r.topics.find(t=>t.id==='family').sections.some(s=>s.body===fixJosa(familyChapters(a,c,terms)[0].body)));
 assert.match(twoLivesChapters(a,b,terms)[1].body,/현재 대운을 확정할 수 없습니다/);
 const timeline=twoLivesChapters(a,b,terms).find(s=>s.title==='함께 지나는 10년').body;
 assert.equal((timeline.match(/\d{4}년 · /g)||[]).length,10);
 assert.match(businessChapters(a,b,terms).map(s=>s.body).join('\n'),/매출이나 투자 수익의 예측이 아닙니다/);
 assert.match(familyChapters(a,b,terms).map(s=>s.body).join('\n'),/성격이나 능력을 고정하는 꼬리표로 사용하지 마십시오/);
});
test('Korean particles reflect final consonants',()=>{
 assert.equal(josa('여유','을를'),'여유를');assert.equal(josa('흐름','으로로'),'흐름으로');
 assert.equal(josa('일관성','이가'),'일관성이');assert.equal(josa('자율성','과와'),'자율성과');
 assert.equal(josa('말','으로로'),'말로');assert.equal(josa('기대','을를'),'기대를');
});
test('sample diagnostics for four social products',()=>{
 for(const [i,j] of [[0,1],[3,8],[6,11]])for(const [id,fn] of Object.entries(render)){
  const c=fn(charts[i],charts[j],terms);
  console.log('P04-C SAMPLE',i,j,id,c.length,c.reduce((n,s)=>n+s.body.length,0),c[0].body.slice(0,180));
 }
});

test('new social portraits and calendar depend on the actual chart pair',()=>{
 const a=charts[0],b=charts[1],c=charts[4];
 for(const [id,fn] of Object.entries(render)){
  const x=fn(a,b,terms),y=fn(a,c,terms);
  const depth=x.slice(-4,-1),other=y.slice(-4,-1);
  assert.equal(depth.length,3);
  assert.notDeepEqual(depth,other,id);
  assert.ok(depth[0].body.includes('지지 정기'));
  assert.equal((depth[2].body.match(/\d{4}-\d{2}-\d{2}경/g)||[]).length,12);
  assert.ok(x.reduce((n,s)=>n+s.body.length,0)>3500,id);
  console.log('P04-C FULL CHAPTER',id,depth[0].title,depth[0].body);
  console.log('P04-C MONTH SAMPLE',id,depth[2].body.slice(0,450));
 }
});
