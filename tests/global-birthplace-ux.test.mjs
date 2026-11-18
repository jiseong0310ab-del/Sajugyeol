import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const w={};
new Function('window',read('global-calendar-data.js'))(w);
new Function('window','document',read('global-saju.js'))(w,undefined);
const {calculate}=w.SajuGlobal;
const standard=(i,zone,longitude)=>({
 y:1950+i,m:1+(i*7)%12,d:1+(i*11)%27,h:(i*5)%24,mi:(i*13)%60,zone,longitude,method:'clock'
});
test('clock-time births use only timezone and date; longitude stays unknown when absent',()=>{
 for(let i=0;i<90;i++){
  const zone=i%2?'America/New_York':'Asia/Tokyo';
  const lon=i%2?-74.006:139.691;
  const known=calculate(standard(i,zone,lon));
  const unmeasured=calculate(standard(i,zone,null));
  for(const key of ['year','month','day','hour'])assert.deepEqual(known[key],unmeasured[key],key+' #'+i);
  assert.equal(unmeasured.apparent,null);
  assert.equal(unmeasured.correctionMinutes,null);
  assert.equal(unmeasured.longitude,null);
  assert.equal(unmeasured.instant,known.instant);
 }
});
test('solar-time correction remains unavailable until exact longitude is entered',()=>{
 const b=standard(35,'Asia/Tokyo',null);
 assert.throws(()=>calculate({...b,method:'solar'}),/INVALID_LONGITUDE/);
 assert.throws(()=>calculate({...b,longitude:190}),/INVALID_LONGITUDE/);
 const corrected=calculate({...b,method:'solar',longitude:139.691});
 assert.ok(Number.isFinite(corrected.correctionMinutes));
 assert.ok(typeof corrected.apparent==='string');
});
test('both international languages offer searchable time zones and conditional longitude',()=>{
 const js=read('global-saju.js');
 assert.match(js,/Intl\.supportedValuesOf/);
 assert.match(js,/needsLongitude=other&&\$\('chart-method'\)\.value==='solar'/);
 assert.match(js,/longitude=useSolar\?Number\(raw\):null/);
 for(const lang of ['en','ja']){
  const page=read(lang+'.html');
  assert.match(page,/id="global-zone-options"/);
  assert.match(page,/id="birth-zone"[^>]+list="global-zone-options"/);
  assert.match(page,/id="global-longitude-group" hidden/);
  assert.match(page,/name="robots" content="noindex,nofollow"/);
  assert.doesNotMatch(page,/api\/create-checkout/);
 }
});
