import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzePair} from '../server-v2/premium-interpretation.mjs';
import {prioritizePair,planPartner} from '../server-v2/premium-planner.mjs';
import {partnerChapters} from '../server-v2/premium-partner-ko.mjs';
import {paidCollection,paidExcerpt} from '../server-v2/premium-engine.mjs';
import {fixJosa} from '../v2/content/ko/josa-fix.mjs';
import {freeReading} from '../v2/reading-engine.mjs';
const a={year:{s:0,b:0},month:{s:2,b:2},day:{s:0,b:0},hour:{s:8,b:0},meta:{sex:'male',birthYear:1984,startYears:4}};
const b={year:{s:6,b:6},month:{s:5,b:1},day:{s:0,b:0},hour:null};
const c={...b,month:{s:7,b:7},year:{s:8,b:8}};
const titles=['상대의 눈에 비친 당신','두 사람이 함께 지나는 2027~2031','연인을 위한 처방'];
test('priority is contextual and retains contradictory evidence',()=>{
 const signals=[{id:'day',kind:'pair-relation',type:'clash',aPos:'day',bPos:'day'},{id:'month',kind:'pair-relation',type:'clash',aPos:'month',bPos:'month'},{id:'join',kind:'pair-relation',type:'harmony',aPos:'day',bPos:'month'}];
 const p=prioritizePair(signals),r=prioritizePair(signals,'routine');
 assert.equal(p.friction.id,'day');assert.equal(r.friction.id,'month');
 assert.equal(p.cohesion.id,'join');assert.equal(p.mixed,true);
 assert.equal(planPartner(analyzePair(a,b)).years.length,5);
});
test('pilot is deterministic, specific beyond the day pillar, and includes evidence',()=>{
 const first=partnerChapters(a,b),second=partnerChapters(a,c);
 assert.deepEqual(first,partnerChapters(a,b));assert.equal(first.length,10);
 assert.notDeepEqual(first,second);
 assert.notEqual(first[2].body,second[2].body);
 assert.ok(first.every(s=>s.body.length>100&&s.evidence.length>0));
 assert.ok(first[4].body.includes('2027년')&&first[4].body.includes('2031년'));
 assert.doesNotMatch(first.map(s=>s.body).join(' '),/undefined|NaN|\bnull\b/);
});
test('actual paid collection delivers all promised titles and excerpt matches',()=>{
 const result=paidCollection({collection:'relationships',a,b,locale:'ko'});
 const topic=result.topics.find(t=>t.id==='partner');
 const free=freeReading({topic:'partner',a,b,locale:'ko'});
 for(const title of [...titles,...free.locked])assert.ok(topic.sections.some(s=>s.title===title),title);
 for(const section of partnerChapters(a,b))assert.ok(topic.sections.some(s=>s.title===section.title&&s.body===fixJosa(section.body)),section.title);
 const excerpt=paidExcerpt({topic:'partner',a,b,locale:'ko'});
 assert.ok(topic.sections.find(s=>s.title===excerpt.title).body.includes(excerpt.lead));
 assert.ok((excerpt.lead+excerpt.rest).length<=220);
 assert.equal(result.topics.length,7);
});
test('per-topic partner override uses the replacement chart and other locales stay V2',()=>{
 const r=paidCollection({collection:'relationships',a,b,locale:'ko',partners:{partner:c}});
 assert.ok(r.topics.find(t=>t.id==='partner').sections.some(s=>s.body===partnerChapters(a,c)[2].body));
 const en=paidCollection({collection:'relationships',a,b,locale:'en'});
 assert.ok(en.topics.find(t=>t.id==='partner').sections.every(s=>!/[가-힣]/.test(s.body)));
});
