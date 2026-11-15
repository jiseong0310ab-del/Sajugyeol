import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const source=readFileSync(new URL('../_worker.js',import.meta.url),'utf8');
const {report,compatChart,buildSajuStories}=new Function(
 source.replace('export default {','const handler = {')+
 'return {report,compatChart,buildSajuStories};'
)();

const samples=[
 ['1992-01-07',6,45,'career'],
 ['1993-03-09',21,10,'money'],
 ['1994-05-21',11,35,'relationships'],
 ['1995-07-02',null,null,'family'],
 ['1996-09-17',23,20,'later'],
 ['1997-11-29',2,8,'money'],
 ['1998-04-14',14,30,'general'],
 ['1999-06-06',0,10,'career'],
 ['2000-08-25',null,null,'family'],
 ['2001-10-31',17,55,'relationships'],
 ['2002-12-12',8,33,'money'],
 ['2003-02-05',19,16,'later'],
 ['1972-07-18',12,0,'family'],
 ['2015-01-01',null,null,'general']
];
const cases=samples.map(([date,h,mi,concern])=>{
 const [y,m,d]=date.split('-').map(Number);
 const pillars=compatChart({y,m,d,h,mi});
 const result=report(pillars,{year:y,sex:'unspecified',concern,startYears:null});
 const letters=buildSajuStories(pillars);
 return {date,concern,pillars,result,letters};
});

const words=[
 '갑','을','병','정','무','기','경','신','임','계',
 '자','축','인','묘','진','사','오','미','신','유','술','해',
 '비견','겁재','식신','상관','편재','정재','편관','정관','편인','정인'
];
function badParticleExamples(text){
 const errors=[];
 for(const word of words){
  const code=word.charCodeAt(word.length-1);
  const hasJong=(code-0xac00)%28!==0;
  const forbidden=hasJong?['는','가','를','와']:['은','이','을','과'];
  for(const suffix of forbidden){
   const pattern=new RegExp('(?<![가-힣])'+word+suffix+'(?![가-힣])','g');
   if(pattern.test(text))errors.push(word+suffix);
  }
 }
 for(const [,quoted,suffix] of text.matchAll(/‘([^’]+)’(은|는|이|가|을|를|과|와)/g)){
  const last=quoted.at(-1),code=last.charCodeAt(0);
  if(code<0xac00||code>0xd7a3)continue;
  const hasJong=(code-0xac00)%28!==0;
  const forbidden=hasJong?['는','가','를','와']:['은','이','을','과'];
  if(forbidden.includes(suffix))errors.push('‘'+quoted+'’'+suffix);
 }
 return errors;
}

test('fourteen real birthdays maintain seventeen substantial chapters without malformed grammar',()=>{
 assert.equal(cases.length,14);
 for(const {date,result,letters} of cases){
  assert.equal(result.sections.length,17,date);
  assert.equal(letters.length,4,date);
  for(const chapter of result.sections)assert.ok(chapter.text.length>=350,date+' '+chapter.title);
  const errors=badParticleExamples(result.sections.map(s=>s.text).join('\n'));
  assert.deepEqual(errors,[],date);
  for(let i=0;i<4;i++)assert.ok(result.sections[i].text.startsWith(letters[i].lead),date+' free/paid '+i);
 }
});

test('main story leads and financial chapter open with unique chart-specific evidence',()=>{
 for(const chapter of [0,1,2,3,11,13]){
  const leads=cases.map(({result})=>result.sections[chapter].text.slice(0,180));
  assert.ok(new Set(leads).size>=13,'chapter '+(chapter+1)+' should vary across 14 birthdays');
 }
});

test('a minor receives age-appropriate practical content instead of adult retirement assumptions',()=>{
 const young=cases.find(x=>x.date==='2015-01-01').result;
 assert.match(young.sections[13].text,/용돈과 공동 자원/);
 assert.match(young.sections[13].text,/용돈과 공동 준비물/);
 assert.match(young.sections[14].text,/성장하는 동안 지킬 생활의 토대/);
 assert.doesNotMatch(young.sections[14].text,/은퇴 시기|중장년기 관찰법/);
});

test('the 2027 monthly series shows distinct monthly question and actual chart calculations',()=>{
 for(const {date,result,pillars} of cases){
  const text=result.sections[11].text;
  assert.equal((text.match(/\[이달의 장면\]/g)||[]).length,12,date);
  assert.equal((text.match(/\[이번 달의 질문\]/g)||[]).length,12,date);
  assert.ok(text.includes('일지 '+['자','축','인','묘','진','사','오','미','신','유','술','해'][pillars.day.b]),date);
 }
});
