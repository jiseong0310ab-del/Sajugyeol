import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const dataSource=read('global-calendar-data.js');
const script=read('global-saju.js');
const worker=read('_worker.js');
const en=read('en.html'),ja=read('ja.html');
const window={};
new Function('window',dataSource)(window);
new Function('window','document',script)(window,undefined);
const {calculate,resolveCivil,CITIES,LABELS}=window.SajuGlobal;
const {compatChart}=new Function(worker.replace('export default {','const handler = {')+'\nreturn {compatChart};')();

test('global preview uses the same astronomical solar-term dataset as the core calculator',()=>{
 assert.equal(Object.keys(window.SAJU_GLOBAL_TERMS).length,131);
 assert.deepEqual(window.SAJU_GLOBAL_TERMS['2004'].length,12);
 assert.equal(window.SAJU_GLOBAL_KOREA_TZ.length,29);
});

test('Korean recorded clock-time mode gives exactly the existing year/month/day/hour pillars',()=>{
 for(let i=0;i<120;i++){
  const birth={y:1900+i,m:1+(i*7)%12,d:1+(i*13)%27,h:(i*5)%24,mi:(i*17)%60};
  const baseline=compatChart(birth);
  const worldwide=calculate({...birth,zone:'Asia/Seoul',longitude:126.978,method:'clock'});
  for(const pillar of ['year','month','day','hour'])assert.deepEqual(worldwide[pillar],baseline[pillar],JSON.stringify(birth)+' '+pillar);
 }
});

test('birth location and optional calculation method have observable effects',()=>{
 const birth={y:2004,m:3,d:10,h:9,mi:30};
 const tokyo=calculate({...birth,zone:'Asia/Tokyo',longitude:139.691});
 const newYork=calculate({...birth,zone:'America/New_York',longitude:-74.006});
 const solar=calculate({...birth,zone:'Asia/Tokyo',longitude:139.691,method:'solar'});
 assert.notEqual(tokyo.instant,newYork.instant);
 assert.equal(tokyo.method,'clock');
 assert.equal(solar.method,'solar');
 assert.ok(Number.isFinite(solar.correctionMinutes));
 assert.ok(CITIES.length>=20);
});

test('daylight-saving repeated hours require an explicit first or second occurrence',()=>{
 const birth={y:2024,m:11,d:3,h:1,mi:30,zone:'America/New_York',longitude:-74.006};
 const first=calculate({...birth,fold:0}),second=calculate({...birth,fold:1});
 assert.equal(first.civilAmbiguous,true);
 assert.equal(second.civilAmbiguous,true);
 assert.equal(second.instant-first.instant,3600000);
});

test('nonexistent historical clock times are rejected rather than silently shifted',()=>{
 assert.throws(()=>calculate({y:2024,m:3,d:10,h:2,mi:30,zone:'America/New_York',longitude:-74.006}),/NONEXISTENT_LOCAL_TIME/);
 assert.throws(()=>calculate({y:2027,m:2,d:30,h:13,mi:45,zone:'Asia/Tokyo',longitude:139.691}),/INVALID_DATE/);
 assert.throws(()=>calculate({y:2025,m:3,d:10,h:25,mi:0,zone:'Asia/Tokyo',longitude:139.691}),/INVALID_TIME/);
 assert.throws(()=>calculate({y:2025,m:3,d:10,h:10,mi:0,zone:'Pacific/NotAZone',longitude:20}),/INVALID_TIMEZONE/);
});

test('not knowing birth time leaves hour pillar empty, not fabricated',()=>{
 const result=calculate({y:1999,m:4,d:3,unknownHour:true,zone:'Europe/London',longitude:-0.13});
 assert.equal(result.hour,null);
 assert.equal(result.unknownHour,true);
});

test('English and Japanese free readings expose chart-derived five-element evidence',()=>{
 for(const locale of ['en','ja']){
  assert.ok(LABELS[locale].balance.length>0);
  assert.ok(LABELS[locale].balanceNote.length>15);
  assert.ok(LABELS[locale].monthNote.length>15);
 }
 assert.match(script,/const counts=\[0,0,0,0,0\]/);
 assert.match(script,/Math\.floor\(ROOTS\[p\.b\]\/2\)/);
 assert.match(script,/t\.balanceNote/);
 assert.match(script,/form\.addEventListener\('input'/);
 assert.match(script,/\$\('global-results'\)\.hidden=true/);
});

test('localized previews include birthplace time, method explanation and no checkout',()=>{
 for(const [page,lang] of [[en,'en'],[ja,'ja']]){
  assert.match(page,new RegExp('<html lang="'+lang+'">'));
  assert.match(page,/id="global-form"/);
  assert.match(page,/id="birth-zone"/);
  assert.match(page,/id="birth-longitude"/);
  assert.match(page,/id="time-unknown"/);
  assert.match(page,/id="chart-method"/);
  assert.match(page,/id="dst-fold"/);
  assert.match(page,/name="robots" content="noindex,nofollow"/);
  assert.match(page,/\/global-calendar-data\.js/);
  assert.match(page,/\/global-saju\.js/);
  assert.match(page,/\/global-ui\.css/);
  assert.doesNotMatch(page,/\/api\/create-checkout|id="buyer-phone"|id="pair-submit"/);
 }
 assert.equal(LABELS.en.masters.length,10);
 assert.equal(LABELS.ja.masters.length,10);
 assert.equal(LABELS.en.themes.length,10);
 assert.equal(LABELS.ja.themes.length,10);
});
