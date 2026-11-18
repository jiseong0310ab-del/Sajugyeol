import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
const native=new Function(read('_worker.js').replace('export default {','const handler = {')+'\nreturn {compatChart};')();
const international={};
new Function('window',read('global-calendar-data.js'))(international);
new Function('window','document',read('global-saju.js'))(international,undefined);
const calc=international.SajuGlobal;
const toKorean=birth=>native.compatChart(birth);
const sameFour=(a,b)=>({year:a.year,month:a.month,day:a.day,hour:a.hour});

test('EN and JA preview pages are responsive and deliberately not indexed before international checkout',()=>{
 for(const locale of ['en','ja']){
  const html=read(locale+'.html');
  assert.match(html,new RegExp('<html lang="'+locale+'">'));
  assert.match(html,/meta name="robots" content="noindex,nofollow"/);
  assert.match(html,/id="global-form"/);
  assert.match(html,/id="chart-method"/);
  assert.match(html,/id="birth-city"/);
  assert.match(html,/id="time-unknown"/);
  assert.match(html,/id="dst-fold"/);
  assert.match(html,/global-calendar-data\.js/);
  assert.match(html,/global-saju\.js/);
  assert.doesNotMatch(html,/api\/create-checkout|checkout-form|payapp-payrequest/);
 }
 assert.match(read('global-ui.css'),/@media\(max-width:690px\)/);
 assert.match(read('global-ui.css'),/min-height:49px/);
});

test('locales contain distinct Day Master, Ten Gods and contextual reading content',()=>{
 const {LABELS}=calc;
 for(const l of ['en','ja']){
  assert.equal(LABELS[l].masters.length,10);
  assert.equal(LABELS[l].themes.length,10);
  assert.equal(LABELS[l].gods.length,10);
  // Japanese conveys the same meaning in fewer written characters than English.
  const minSentenceLength=l==='ja'?15:25;
  const minThemeLength=l==='ja'?29:45;
  assert.ok(LABELS[l].masters.every(row=>row.length===3&&row.every(x=>x.length>minSentenceLength)));
  assert.ok(LABELS[l].themes.every(t=>t.length>minThemeLength));
 }
 assert.notEqual(LABELS.en.masters[0][0],LABELS.ja.masters[0][0]);
});

test('Korean clock convention retains exactly the four pillars of the live Korean engine',()=>{
 const samples=[
  {y:1900,m:5,d:10,h:9,mi:30},
  {y:1955,m:7,d:18,h:11,mi:0},
  {y:1987,m:7,d:18,h:11,mi:0},
  {y:1994,m:9,d:18,h:11,mi:20},
  {y:2004,m:3,d:10,h:9,mi:30},
  {y:2027,m:1,d:31,h:23,mi:57}
 ];
 for(const birth of samples){
  const out=calc.calculate({...birth,zone:'Asia/Seoul',longitude:126.978});
  const original=toKorean(birth);
  assert.deepEqual(sameFour(out),sameFour(original),JSON.stringify(birth));
  assert.equal(out.method,'clock');
 }
});

test('different historical daylight-saving clock cases are not silently treated as unique',()=>{
 const base={y:2024,m:11,d:3,h:1,mi:30,zone:'America/New_York',longitude:-74.006};
 const a=calc.calculate({...base,fold:0}),b=calc.calculate({...base,fold:1});
 assert.equal(a.civilAmbiguous,true);
 assert.equal(b.civilAmbiguous,true);
 assert.equal(b.instant-a.instant,3600000);
 assert.throws(()=>calc.calculate({...base,m:3,d:10,h:2}),/NONEXISTENT_LOCAL_TIME/);
 const paris=calc.calculate({y:1900,m:5,d:10,h:9,mi:30,zone:'Europe/Paris',longitude:2.352});
 assert.equal(new Date(paris.instant).toISOString(),'1900-05-10T09:20:39.000Z');
});

test('birthplace longitude and mode are explicit, not conflated with Korean civil time',()=>{
 const birth={y:2004,m:3,d:10,h:9,mi:30,zone:'Asia/Seoul',longitude:126.978};
 const clock=calc.calculate(birth),solar=calc.calculate({...birth,method:'solar'});
 assert.equal(clock.day.s,solar.day.s);
 assert.notDeepEqual(clock.hour,solar.hour);
 assert.ok(solar.correctionMinutes>400&&solar.correctionMinutes<550);
 assert.equal(solar.method,'solar');
});

test('seasonal year switches near Ipchun rather than on Gregorian January 1',()=>{
 const base={zone:'Asia/Tokyo',longitude:139.69,h:12,mi:0};
 const before=calc.calculate({...base,y:2027,m:2,d:2});
 const after=calc.calculate({...base,y:2027,m:2,d:6});
 assert.deepEqual(before.year,{s:2,b:6});
 assert.deepEqual(after.year,{s:3,b:7});
});

test('invalid dates, impossible places, unknown hour and range are handled',()=>{
 const b={y:2004,m:3,d:10,h:9,mi:30,zone:'Asia/Tokyo',longitude:139.7};
 assert.throws(()=>calc.calculate({...b,m:2,d:30}),/INVALID_DATE/);
 assert.throws(()=>calc.calculate({...b,y:2028}),/INVALID_DATE/);
 assert.throws(()=>calc.calculate({...b,zone:'Not/A_Zone'}),/INVALID_TIMEZONE/);
 assert.throws(()=>calc.calculate({...b,longitude:220}),/INVALID_LONGITUDE/);
 assert.throws(()=>calc.calculate({...b,h:25}),/INVALID_TIME/);
 const unknown=calc.calculate({...b,unknownHour:true,h:null,mi:null});
 assert.equal(unknown.hour,null);
 assert.equal(unknown.unknownHour,true);
});

test('shared solar-term table is copied from the Korean calculation reference',()=>{
 const data=international.SAJU_GLOBAL_TERMS;
 assert.deepEqual(Object.keys(data)[0],'1899');
 assert.ok(data['1900']?.length===12&&data['2027']?.length===12);
 assert.equal(international.SAJU_GLOBAL_KOREA_TZ.length,29);
 assert.match(read('global-saju.js'),/location\.origin\+location\.pathname/);
});
