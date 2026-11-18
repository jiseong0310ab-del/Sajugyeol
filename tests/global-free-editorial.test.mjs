import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const win={};
new Function('window',read('global-calendar-data.js'))(win);
new Function('window','document',read('global-saju.js'))(win,undefined);
new Function('window',read('global-free-editorial.js'))(win);
const {calculate}=win.SajuGlobal;
const {build}=win.SajuGlobalEditorial;
const birth=(i,unknownHour=false)=>calculate({
 y:1950+i,m:1+(i*5)%12,d:1+(i*11)%27,h:(i*3)%24,mi:(i*7)%60,
 zone:i%2?'America/New_York':'Asia/Tokyo',
 longitude:i%2?-74.006:139.691,unknownHour,method:'clock'
});
test('localized free editorial has four distinct, chart-grounded stories and twelve seasonal prompts',()=>{
 for(let i=0;i<55;i++){
  const chart=birth(i,i%6===0);
  for(const locale of ['en','ja']){
   const report=build(chart,locale);
   assert.equal(report.stories.length,4);
   assert.equal(report.months.length,12);
   assert.equal(new Set(report.stories.map(s=>s.title)).size,4);
   assert.ok(report.stories.every(s=>s.paragraphs.length===2));
   assert.ok(report.stories.every(s=>s.paragraphs.every(p=>p.length>(locale==='ja'?22:40))));
   assert.ok(report.months.every(m=>m.title.length>10&&m.detail.length>(locale==='ja'?42:60)));
   assert.equal(new Set(report.months.map(m=>m.title)).size,12);
   const text=[report.intro,report.monthlyIntro,...report.stories.flatMap(s=>s.paragraphs),...report.months.map(m=>m.detail)].join(' ');
   assert.doesNotMatch(text,/undefined|NaN|\{(?:strong|quiet|high|low)\}/);
   assert.match(text,/丁|2027/);
   if(i%6===0)assert.ok(chart.hour===null);
  }
 }
});
test('Ding-Wei solar months follow Tiger through Ox and include January 2028',()=>{
 const chart=birth(10);
 for(const locale of ['en','ja']){
  const r=build(chart,locale);
  assert.match(r.months[0].title,/壬寅/);
  assert.match(r.months[11].title,/癸丑/);
  assert.match(r.months[11].title,/2028/);
  assert.match(r.monthlyIntro,/2028/);
 }
});
test('localized story results change with the chart rather than repeating fixed output',()=>{
 const a=build(birth(10),'en'),b=build(birth(21),'en');
 assert.notEqual(a.stories[0].paragraphs[0],b.stories[0].paragraphs[0]);
 assert.notEqual(a.months[0].detail,b.months[0].detail);
 assert.notEqual(build(birth(10),'en').stories[0].paragraphs[0],build(birth(10),'ja').stories[0].paragraphs[0]);
});
test('strict input and language checks reject incomplete data',()=>{
 assert.throws(()=>build(null,'en'),/INVALID_CHART/);
 assert.throws(()=>build({year:{s:0,b:0},month:{s:0,b:0},day:{s:25,b:0}},'ja'),/INVALID_CHART/);
 assert.throws(()=>build(birth(1),'ko'),/INVALID_LOCALE/);
});
test('international preview remains private to search and unable to initiate purchases',()=>{
 const renderer=read('global-saju.js'),module=read('global-free-editorial.js');
 for(const locale of ['en','ja']){
  const page=read(locale+'.html');
  assert.match(page,/name="robots" content="noindex,nofollow"/);
  assert.match(page,/\/global-free-editorial\.js/);
  assert.match(page,/\/global-saju\.js/);
  assert.ok(page.indexOf('/global-free-editorial.js')<page.indexOf('/global-saju.js'));
  assert.doesNotMatch(page,/api\/create-checkout|checkout-form/);
 }
 assert.match(renderer,/SajuGlobalEditorial\?\.build/);
 assert.match(renderer,/document\.createElement\('details'\)/);
 assert.doesNotMatch(module,/fetch\(|localStorage|sessionStorage|create-checkout|internationalPersonalReport|internationalCompatibilityReport/);
});
