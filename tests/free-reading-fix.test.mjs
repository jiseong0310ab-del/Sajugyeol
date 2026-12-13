import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {freeReading} from '../v2/reading-engine.mjs';
import {paidExcerpt,paidCollection} from '../server-v2/premium-engine.mjs';
import {fixJosa} from '../v2/content/ko/josa-fix.mjs';
import {luckDirection,startYearsFromTerms} from '../v2/saju-core.mjs';
const win={},read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
new Function('window',read('global-calendar-data.js'))(win);
new Function('window','document',read('global-saju.js'))(win,undefined);
const terms=win.SAJU_GLOBAL_TERMS;
function chart(y,m,d,h,sex){
 const c=win.SajuGlobal.calculate({y,m,d,h:h??12,mi:0,unknownHour:h==null,zone:'Asia/Seoul',longitude:null,fold:0,method:'clock'});
 const dir=luckDirection(c.year.s,sex);c.meta={sex,birthYear:y,startYears:dir?startYearsFromTerms(c.instant,terms,dir):null};return c;
}
const people=Array.from({length:30},(_,i)=>chart(1960+i*1.5|0,1+i%12,1+(i*7)%28,i%5?(i*5)%24:null,i%3?(i%2?'female':'male'):null));
test('Korean particles follow the final consonant of the noun before them',()=>{
 assert.equal(fixJosa('편재은 돈을 뜻합니다.'),'편재는 돈을 뜻합니다.');
 assert.equal(fixJosa('상대을 믿고, 상대은 웃습니다.'),'상대를 믿고, 상대는 웃습니다.');
 assert.equal(fixJosa('정관이 들어옵니다. 겁재가 있습니다.'),'정관이 들어옵니다. 겁재가 있습니다.');
 assert.equal(fixJosa('배려이라는 말'),'배려라는 말');
 assert.equal(fixJosa('사이가 좋습니다.'),'사이가 좋습니다.');
});
test('the 2027 reading ties the year theme and its strength into one conclusion',()=>{
 for(const a of people){
  const r=freeReading({topic:'annual',a,locale:'ko',terms});
  assert.match(r.headline,/^2027년은 당신에게 .+ 해이고, /);
  assert.match(r.sections[1].body,/^2027년의 지지 未는 일간 .+의 자리, 곧 기운이/);
  assert.ok(a.meta.sex?/대운\(\d{4}~\d{4}\)/.test(r.sections[1].body)||/성별을 선택하면/.test(r.sections[1].body):/성별을 선택하면/.test(r.sections[1].body));
 }
});
test('the first line of every sold reading differs from person to person',()=>{
 for(const topic of ['annual','decade','lifetime']){
  const set=new Set(people.map(a=>freeReading({topic,a,locale:'ko',terms}).headline));
  assert.ok(set.size>=8,topic+' '+set.size);
 }
 for(const topic of ['partner','couple','crush','friends','family','business-partner','two-lives']){
  const set=new Set(people.slice(0,20).map((a,i)=>freeReading({topic,a,b:people[(i+7)%people.length],locale:'ko',terms}).headline));
  assert.ok(set.size>=5,topic+' '+set.size);
 }
});
test('the sealed preview shows a line only this chart produces',()=>{
 let months=0,crush=0;
 for(const a of people.filter(x=>x.meta.sex)){
  const x=paidExcerpt({topic:'annual',a,locale:'ko',terms});
  if(x.title==='좋은 달 3개, 조심할 달 3개'){months++;assert.match(x.lead,/^\S+월\(..\) · 202[78]-\d\d-\d\d경 시작/);}
  const l=paidExcerpt({topic:'lifetime',a,locale:'ko',terms});
  if(l.title==='인생의 정점과 쉬어 갈 구간')assert.match(l.lead,/^\S+ 대운\(\d{4}~\d{4}년\): (장생|관대|건록|제왕) — /);
  const body=paidCollection({collection:'future',a,locale:'ko',terms}).topics.find(t=>t.id==='annual').sections.find(s=>s.title===x.title).body;
  assert.ok(body.includes(x.lead));
  const c=paidExcerpt({topic:'crush',a,b:people[0],locale:'ko',terms});
  if(c.title==='2027년 마음을 전하기 좋은 달'){crush++;assert.match(c.lead,/월\(..\) · 202[78]-\d\d-\d\d경$/);}
 }
 assert.ok(months>=10,'annual months '+months);assert.ok(crush>=10,'crush months '+crush);
 const p=paidExcerpt({topic:'partner',a:people[1],b:people[2],locale:'ko',terms});
 assert.match(p.lead,/[甲乙丙丁戊己庚辛壬癸子丑寅卯辰巳午未申酉戌亥]|비견|겁재|식신|상관|편재|정재|편관|정관|편인|정인|일간|일지|월주/);
});
test('sold readings ask for sex before checkout, and the form default stays as it was',()=>{
 const app=read('v2/app.mjs');
 assert.match(app,/function sexAsk\(c,prefixes\)/);
 assert.match(app,/if\(sexPending\)\{b\.disabled=true;/);
 assert.match(app,/\[\['',t\.sexNone\],\['female',t\.female\],\['male',t\.male\]\]/);
});
