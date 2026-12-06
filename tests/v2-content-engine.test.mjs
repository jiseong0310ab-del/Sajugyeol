import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {freeReading} from '../v2/reading-engine.mjs';
import {paidCollection} from '../server-v2/premium-engine.mjs';
import {categories} from '../v2/catalog.mjs';

const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
const win={};
new Function('window',read('global-calendar-data.js'))(win);
new Function('window','document',read('global-saju.js'))(win,undefined);
const TERMS=win.SAJU_GLOBAL_TERMS;
let seed=20261122;const rnd=n=>{seed=(seed*1103515245+12345)%2147483648;return seed%n;};
const charts=Array.from({length:36},(_,i)=>{
 const y=1945+rnd(70),unknown=i%6===0;
 const c=win.SajuGlobal.calculate({y,m:1+rnd(12),d:1+rnd(28),h:unknown?12:rnd(24),mi:rnd(60),unknownHour:unknown,zone:'Asia/Seoul',longitude:null,fold:0,method:'clock'});
 c.meta={sex:[null,'male','female'][i%3],birthYear:y,startYears:i%3?1+rnd(9):null};
 return c;
});
const BAD=/undefined|NaN|\bnull\b|\[object|\{when\}|\{where\}|\{a\}|\{b\}/;
// Confident tone is fine; these claims are not: death/lifespan/disease, guaranteed divorce or riches, investment guarantees.
const BANNED=/사망|죽음|수명이|단명|질병에 걸|암에 걸|반드시 이혼|이혼하게 됩니다|반드시 부자|100%|수익을 보장|대박이 납니다/;
const textOf=r=>[r.opening,...(r.portraits||[]).flatMap(p=>[p.title,p.body]),r.headline,...r.sections.flatMap(s=>[s.title,s.body,s.evidence]),r.teaser?.title,r.teaser?.body,r.teaser?.evidence,...(r.locked||[])].filter(Boolean).join('\n');

test('every one of the 32 topics has a chart-specific Korean free reading',()=>{
 const topics=categories.flatMap(c=>c.questions.map(q=>[c.id,q.id]));
 assert.equal(topics.length,32);
 for(const [collection,topic] of topics)for(let i=0;i<charts.length;i++){
  const r=freeReading({topic,a:charts[i],b:collection==='relationships'?charts[(i+5)%charts.length]:null,locale:'ko',terms:TERMS});
  assert.ok(r,topic);
  assert.equal(r.collection,collection);
  assert.equal(r.sections.length,3,topic);
  assert.ok(r.locked.length>=3,topic);
  const text=textOf(r),body=[r.opening,r.headline,...r.sections.map(s=>s.body),r.teaser.body].join('');
  assert.doesNotMatch(text,BAD,topic);
  assert.doesNotMatch(text,BANNED,topic);
  assert.doesNotMatch(text,/\b[a-z]{4,}\b/,topic+' leaks an English key');
  assert.ok(body.length>=650,topic+' free reading too short: '+body.length);
  // Every free reading opens with the day-pillar story (both people for compatibility).
  assert.equal(r.portraits.length,collection==='relationships'?2:1,topic);
  assert.ok(r.portraits.every(p=>p.body.length>=150&&/일주\(/.test(p.title)),topic);
  if(collection==='relationships')assert.doesNotMatch(r.portraits[1].body,/당신|자네|십시오|게\.$/,'partner story is third person without advice');
  assert.ok(r.sections.every(s=>s.body.length>=60&&s.evidence),topic);
 }
});

test('free readings really differ between charts',()=>{
 for(const topic of ['soulmate','wealth-flow','vocation','personality','annual']){
  const bodies=new Set(charts.map(a=>freeReading({topic,a,locale:'ko',terms:TERMS}).sections.map(s=>s.body).join('|')));
  assert.ok(bodies.size>=charts.length*0.6,topic+' only '+bodies.size+' distinct readings');
 }
});

test('paid collections: every topic deepened, no paragraph repeated inside a purchase, no banned claims',()=>{
 for(const category of categories)for(let i=0;i<charts.length;i+=2){
  const out=paidCollection({collection:category.id,a:charts[i],b:category.id==='relationships'?charts[i+1]:null,locale:'ko',terms:TERMS});
  assert.ok(out,category.id);
  assert.equal(out.topics.length,category.questions.length);
  const bodies=out.topics.flatMap(t=>t.sections.map(s=>s.body));
  assert.equal(bodies.length-new Set(bodies).size,0,category.id+' repeats a paragraph');
  let total=0;
  for(const t of out.topics){
   assert.ok(t.sections.length>=5,t.id+' has only '+t.sections.length+' sections');
   const text=[t.opening,t.headline,...t.sections.flatMap(s=>[s.title,s.body,s.evidence])].join('\n');
   assert.doesNotMatch(text,BAD,t.id);
   assert.doesNotMatch(text,BANNED,t.id);
   total+=[t.opening,t.headline,...t.sections.map(s=>s.body)].join('').length;
  }
  assert.ok(total>=4000,category.id+' collection only '+total+' characters');
 }
});

test('all 60 day-pillar stories exist, are distinct and match the pillar facts',async()=>{
 const {ILJU,portrait}=await import('../v2/content/ko/ilju.mjs');
 assert.equal(ILJU.length,60);
 assert.equal(new Set(ILJU.map(x=>x[1])).size,60);
 for(let i=0;i<60;i++){const p=portrait({s:i%10,b:i%12});assert.ok(p.body.length>=200,String(i));assert.doesNotMatch(p.body,BANNED);}
 // spot checks against the calculation: 丙午 has 양인 and 간여지동, 庚辰 is 괴강, 丁酉 sits on 천을귀인
 // The day-pillar stories speak in the reader's (도사) voice: addressed to 자네, no hedging connector.
 assert.ok(ILJU.every(([,b])=>b.startsWith('자네는')&&!/다만|당신/.test(b)));
 assert.match(portrait({s:2,b:6}).body,/양인/);assert.match(portrait({s:6,b:4}).body,/괴강/);assert.match(portrait({s:3,b:9}).body,/천을귀인/);
});

test('compatibility needs both charts; unknown locales fall back to the existing previews',()=>{
 assert.equal(paidCollection({collection:'relationships',a:charts[0],locale:'ko',terms:TERMS}),null);
 assert.equal(freeReading({topic:'partner',a:charts[0],locale:'ko',terms:TERMS}),null);
 assert.equal(freeReading({topic:'soulmate',a:charts[0],locale:'xx',terms:TERMS}),null);
 assert.ok(freeReading({topic:'soulmate',a:charts[0],locale:'en',terms:TERMS}));
});

test('paid manuscripts stay server-side',()=>{
 assert.match(read('.assetsignore'),/^server-v2\/\*\*$/m);
 assert.doesNotMatch(read('v2/reading-engine.mjs')+read('v2/content/ko/free.mjs'),/from ['"][^'"]*server-v2/,'public modules must not import private manuscripts');
});

test('English and Japanese free readings: every topic, native text, same chart facts',async()=>{
 const {ILJU:EN_ILJU}=await import('../v2/content/en/ilju.mjs');
 const {ILJU:JA_ILJU}=await import('../v2/content/ja/ilju.mjs');
 assert.equal(EN_ILJU.length,60);assert.equal(JA_ILJU.length,60);
 assert.equal(new Set(EN_ILJU.map(x=>x[1])).size,60);assert.equal(new Set(JA_ILJU.map(x=>x[1])).size,60);
 // Your own pillar is read in the reader voice (the Master / 仙人); the other person's keeps the neutral story.
 assert.ok(EN_ILJU.every(x=>x.length===3&&/^You are /.test(x[1])&&!/\byou\b/i.test(x[2])),'en voice');
 assert.ok(JA_ILJU.every(x=>x.length===3&&x[1].startsWith('おぬしは')&&!/おぬし/.test(x[2])),'ja voice');
 for(const [locale,re] of [['en',/^You are /],['ja',/^おぬしは/]]){
  const pair=freeReading({topic:'couple',a:charts[0],b:charts[1],locale,terms:TERMS});
  assert.match(pair.portraits[0].body,re);assert.doesNotMatch(pair.portraits[1].body,re,locale+' partner keeps the neutral story');
 }
 const BANNED_EN=/\bdeath\b|\bdie\b|\bcancer\b|lifespan|will divorce|guaranteed? (profit|return|riches)|100%/i;
 const BANNED_JA=/死亡|死ぬ|寿命|がんに|必ず離婚|必ず儲か|100%/;
 const topics=categories.flatMap(c=>c.questions.map(q=>[c.id,q.id]));
 for(const [locale,banned,minBody] of [['en',BANNED_EN,1100],['ja',BANNED_JA,450]])for(const [collection,topic] of topics)for(let i=0;i<charts.length;i+=3){
  const r=freeReading({topic,a:charts[i],b:collection==='relationships'?charts[(i+5)%charts.length]:null,locale,terms:TERMS});
  assert.ok(r,locale+' '+topic);
  assert.equal(r.sections.length,3);assert.ok(r.locked.length>=3);
  assert.equal(r.portraits.length,collection==='relationships'?2:1);
  const text=textOf(r),body=[r.opening,r.headline,...r.sections.map(s=>s.body),r.teaser.body].join('');
  assert.doesNotMatch(text,BAD,locale+' '+topic);
  assert.doesNotMatch(text,banned,locale+' '+topic);
  assert.doesNotMatch(text,/[가-힣]/,locale+' '+topic+' leaks Korean');
  assert.ok(body.length>=minBody,locale+' '+topic+' too short: '+body.length);
  if(locale==='ja')assert.doesNotMatch(text,/。 |\) |\(/,'Japanese spacing and full-width brackets');
 }
 // Same facts drive every language: the spouse-palace ten god in the headline matches the chart.
 const ko=freeReading({topic:'soulmate',a:charts[1],locale:'ko',terms:TERMS}),en=freeReading({topic:'soulmate',a:charts[1],locale:'en',terms:TERMS}),ja=freeReading({topic:'soulmate',a:charts[1],locale:'ja',terms:TERMS});
 const hanja=ko.sections[0].evidence.match(/\(([^)]+)\)/)[1];
 assert.match(en.headline,new RegExp(hanja));
 assert.match(ja.sections[0].evidence,/日支/);
});

test('English and Japanese paid collections: every topic deepened, no repeats, native text',()=>{
 for(const locale of ['en','ja'])for(const category of categories)for(let i=0;i<charts.length;i+=4){
  const out=paidCollection({collection:category.id,a:charts[i],b:category.id==='relationships'?charts[i+1]:null,locale,terms:TERMS});
  assert.ok(out,locale+' '+category.id);
  assert.equal(out.locale,locale);
  assert.equal(out.topics.length,category.questions.length);
  const bodies=out.topics.flatMap(t=>t.sections.map(s=>s.body));
  assert.equal(bodies.length-new Set(bodies).size,0,locale+' '+category.id+' repeats a paragraph');
  for(const t of out.topics){
   assert.ok(t.sections.length>=5,locale+' '+t.id+' has only '+t.sections.length+' sections');
   const text=[t.headline,...t.sections.flatMap(s=>[s.title,s.body,s.evidence])].join('\n');
   assert.doesNotMatch(text,BAD,locale+' '+t.id);
   assert.doesNotMatch(text,/[가-힣]|\{when\}|\{where\}/,locale+' '+t.id+' leaks Korean or a placeholder');
   assert.doesNotMatch(text,locale==='en'?/\bdeath\b|\bdie\b|lifespan will|guaranteed (profit|return)/i:/死亡|死ぬ|寿命が|必ず離婚|必ず儲か/,locale+' '+t.id);
  }
 }
});
