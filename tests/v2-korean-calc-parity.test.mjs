import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

// The v1 Korean calculator (old index.html getPillars) was removed with v1. Its results for 612 birth
// moments — random 1900–2027 dates, DST years, the UTC+8:30 era, LMT before 1908, 立春 and midnight
// boundaries, unknown hours — are frozen in tests/fixtures so the v2 calculator stays identical.
const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
const {cases}=JSON.parse(read('tests/fixtures/v1-korean-pillars.json'));
const win={};
new Function('window',read('global-calendar-data.js'))(win);
new Function('window','document',read('global-saju.js'))(win,undefined);

test('v2 chart calculation reproduces every frozen v1 Korean result',()=>{
 assert.ok(cases.length>=600);
 const mismatches=[];
 for(const {input,pillars} of cases){
  const unknownHour=input.h===null;
  const out=win.SajuGlobal.calculate({y:input.y,m:input.m,d:input.d,h:unknownHour?12:input.h,mi:unknownHour?0:input.mi,
   unknownHour,zone:'Asia/Seoul',longitude:null,fold:0,method:'clock'});
  const got={year:out.year,month:out.month,day:out.day,hour:out.hour};
  if(JSON.stringify(got)!==JSON.stringify(pillars))mismatches.push({input,expected:pillars,got});
 }
 assert.deepEqual(mismatches.slice(0,5),[],mismatches.length+' mismatches');
});
