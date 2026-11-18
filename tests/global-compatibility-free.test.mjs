import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const source=read('global-compatibility.js');
const en=read('en-compatibility.html'),ja=read('ja-compatibility.html');
const css=read('global-compatibility.css');
const old={};
new Function('window',read('global-calendar-data.js'))(old);
new Function('window','document',read('global-saju.js'))(old,undefined);
for(const lang of ['en','ja']){
 new Function('window','document',source)(old,{documentElement:{lang},getElementById:()=>null});
}
const local=old.SajuGlobalCompatibility,calc=old.SajuGlobal.calculate;
const birthA={y:2004,m:3,d:10,h:9,mi:30,zone:'Asia/Seoul',longitude:126.978};
const birthB={y:2006,m:7,d:12,h:16,mi:0,zone:'Asia/Tokyo',longitude:139.691};

test('both global compatibility landing pages have usable 2-person birth forms and are not indexed',()=>{
 for(const [lang,html] of [['en',en],['ja',ja]]){
  assert.match(html,new RegExp('<html lang="'+lang+'">'));
  assert.match(html,/name="robots" content="noindex,nofollow"/);
  for(const key of ['pair-form','pair-relation','pair-method','pair-result','pair-reading','pair-notes','pair-premium-toc',
   'pa-city','pb-city','pa-year','pb-year','pa-month','pb-month','pa-day','pb-day',
   'pa-hour','pb-hour','pa-minute','pb-minute','pa-unknown','pb-unknown',
   'pa-fold','pb-fold','pa-zone','pb-zone','pa-longitude','pb-longitude']){
    assert.match(html,new RegExp('id="'+key+'"'));
  }
  assert.match(html,/global-calendar-data\.js/);
  assert.match(html,/global-saju\.js/);
  assert.match(html,/global-compatibility\.js/);
  assert.match(html,/global-compatibility\.css/);
  assert.doesNotMatch(html,/\/api\/create-checkout|PayApp checkout|id="pair-submit"|id="buyer-phone"/);
 }
});

test('the free chart results remain client-side and never send or share birth input',()=>{
 assert.doesNotMatch(source,/fetch\s*\(|\/api\/|localStorage|sessionStorage|access_token/i);
 assert.match(source,/location\.origin\+location\.pathname/);
 assert.match(source,/form\.addEventListener\('input'/);
 assert.match(source,/form\.addEventListener\('change'/);
 assert.match(source,/pair-result'\)\.hidden=true/);
 assert.match(source,/return core\.calculate\(birth\)/);
});

test('all relation types are localized and have distinct practical questions',()=>{
 for(const lang of ['en','ja']){
  const info=local.UI[lang];
  assert.equal(info.chapters.length,16);
  const types=Object.keys(info.relationNames);
  assert.deepEqual(types,['couple','married','friend','family','colleague']);
  assert.equal(new Set(Object.values(info.questions)).size,5);
  assert.equal(new Set(Object.values(info.examples)).size,5);
  assert.ok(info.relationNames.colleague.length>0);
  assert.ok(info.relationNames.friend.length>0);
  assert.ok(info.chapters.every(title=>title.length>(lang==='ja'?3:5)));
 }
 assert.doesNotMatch(local.UI.en.examples.colleague,/love|dating|marriage/);
 assert.doesNotMatch(local.UI.ja.examples.colleague,/恋愛|結婚/);
});

test('comparison follows actual day pillars and ten gods in both directions',()=>{
 const a=calc(birthA),b=calc(birthB);
 const godAB=old.SajuGlobal.tenGod(a.day.s,b.day.s);
 const godBA=old.SajuGlobal.tenGod(b.day.s,a.day.s);
 assert.equal(typeof godAB,'number');
 assert.equal(typeof godBA,'number');
 assert.equal(local.UI.en.branch[old.SajuGlobal.relation(a.day.b,b.day.b)].length>40,true);
 for(const lang of ['en','ja']){
  assert.ok(old.SajuGlobal.LABELS[lang].gods[godAB].length>0);
  assert.ok(old.SajuGlobal.LABELS[lang].gods[godBA].length>0);
  assert.match(local.elementCounts(a),/: [0-8]/);
 }
});

test('missing time remains missing and timezone overlaps and gaps are supported for both people',()=>{
 const unknown=calc({...birthA,unknownHour:true});
 assert.equal(unknown.hour,null);
 const sample={y:2024,m:11,d:3,h:1,mi:30,zone:'America/New_York',longitude:-74.006};
 const one=calc({...sample,fold:0}),two=calc({...sample,fold:1});
 assert.equal(one.civilAmbiguous,true);
 assert.equal(two.civilAmbiguous,true);
 assert.equal(two.instant-one.instant,3600000);
 assert.throws(()=>calc({...sample,m:3,d:10,h:2}),/NONEXISTENT_LOCAL_TIME/);
 assert.match(en,/id="pa-fold"/);
 assert.match(ja,/id="pb-fold"/);
});

test('five elements use recorded stems and principal hidden stems, with optional hour omitted',()=>{
 const person=calc(birthA),notime=calc({...birthA,unknownHour:true});
 const withTime=local.elementCounts(person),without=local.elementCounts(notime);
 assert.notEqual(withTime,without);
 const count=txt=>[...txt.matchAll(/:\s(\d+)/g)].map(x=>Number(x[1])).reduce((a,b)=>a+b,0);
 assert.equal(count(withTime),8);
 assert.equal(count(without),6);
});

test('mobile compatibility pages use a single column and touch-size inputs',()=>{
 assert.match(css,/@media\(max-width:760px\)/);
 assert.match(css,/grid-template-columns:1fr/);
 assert.match(css,/\.pair-person-grid/);
 assert.match(css,/\.pair-premium/);
 assert.match(read('global-ui.css'),/min-height:49px/);
 assert.match(en,/href="\/en-compatibility.html"/);
 assert.match(ja,/href="\/ja-compatibility.html"/);
 assert.match(read('en.html'),/href="\/en-compatibility.html"/);
 assert.match(read('ja.html'),/href="\/ja-compatibility.html"/);
});
