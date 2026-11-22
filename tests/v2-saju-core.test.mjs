import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
const core=await import(new URL('../v2/saju-core.mjs',import.meta.url));
const worker=read('_worker.js');
const v1=new Function(worker.replace('export default {','const handler = {')+'\nreturn {tenGod,fortuneStage,buildDaeun};')();
const win={};new Function('window',read('global-calendar-data.js'))(win);
const TERMS=win.SAJU_GLOBAL_TERMS;
const lunarWin={};new Function('window',read('lunar-calendar-data.js'))(lunarWin);
const LUNAR=lunarWin.SAJU_LUNAR_MONTHS;
const pillar=(s,b)=>({s,b});
// 乙酉年 戊寅月 甲子日 辛未時 — hand-checked shinsal example.
const sample={year:pillar(1,9),month:pillar(4,2),day:pillar(0,0),hour:pillar(7,7)};

test('ten gods, life stages and roots are identical to the v1 calculator',()=>{
 for(let a=0;a<10;a++)for(let b=0;b<10;b++)assert.equal(core.TEN_GODS[core.tenGod(a,b)],v1.tenGod(a,b));
 for(let s=0;s<10;s++)for(let b=0;b<12;b++)assert.equal(core.STAGES[core.twelveStage(s,b)],v1.fortuneStage(s,b));
 assert.deepEqual(core.ROOTS,[9,5,0,1,4,2,3,5,6,7,4,8]);
 assert.match(read('global-saju.js'),/ROOTS=\[9,5,0,1,4,2,3,5,6,7,4,8\]/,'browser chart uses the same main qi');
});

test('daeun matches v1 buildDaeun for every month pillar, direction and start age',()=>{
 for(let i=0;i<60;i++){
  const month={s:i%10,b:i%12},chart={year:pillar(0,0),month,day:pillar(4,6),hour:null};
  for(const dir of [1,-1])for(const startYears of [0.3,4.5,9.9]){
   const ours=core.daeun(chart,{dir,startYears,birthYear:1990}),old=v1.buildDaeun(chart,{dir,startYears,year:1990});
   assert.deepEqual(ours.map(x=>[x.pillar.s,x.pillar.b,x.age,x.fromYear]),old.map(x=>[x.pillar.s,x.pillar.b,x.age,x.year]));
  }
 }
 assert.equal(core.daeun(sample,{dir:null,startYears:3,birthYear:1990}),null,'no direction without sex');
 assert.equal(core.luckDirection(0,'male'),1);assert.equal(core.luckDirection(0,'female'),-1);
 assert.equal(core.luckDirection(1,'female'),1);assert.equal(core.luckDirection(3,null),null);
});

test('start age is the jie-term distance divided by three (v1 rule)',()=>{
 const instant=Date.UTC(1990,4,17,0,30);
 const terms=Object.values(TERMS).flat().map(x=>x*1000).sort((a,b)=>a-b);
 const next=terms.find(t=>t>=instant),prev=terms.slice().reverse().find(t=>t<=instant);
 assert.equal(core.startYearsFromTerms(instant,TERMS,1),Math.round((next-instant)/86400000/3*10)/10);
 assert.equal(core.startYearsFromTerms(instant,TERMS,-1),Math.round((instant-prev)/86400000/3*10)/10);
 for(const dir of [1,-1]){const y=core.startYearsFromTerms(instant,TERMS,dir);assert.ok(y>=0&&y<=10.5,String(y));}
 assert.equal(core.startYearsFromTerms(instant,TERMS,null),null);
});

test('2027 is 丁未, its solar months run 壬寅 to 癸丑, and term dates are attached',()=>{
 assert.deepEqual(core.yearPillar(2027),{s:3,b:7});
 const months=core.monthlyFlow(sample,2027,TERMS);
 assert.equal(months.map(m=>core.STEMS[m.pillar.s]+core.BRANCHES[m.pillar.b]).join(' '),'壬寅 癸卯 甲辰 乙巳 丙午 丁未 戊申 己酉 庚戌 辛亥 壬子 癸丑');
 const feb=new Date(months[0].startMs);assert.equal(feb.getUTCMonth(),1,'立春 falls in February');
 const jan=new Date(months[11].startMs);assert.equal(jan.getUTCFullYear()*100+jan.getUTCMonth(),202800,'丑월 starts in January 2028');
 assert.ok(months.every((m,i)=>i===0||m.startMs>months[i-1].startMs));
});

test('samjae follows the year-branch trine (2027 丁未 closes it for 亥卯未)',()=>{
 assert.deepEqual(core.samjae(7,2027).phase,'leave');   // 未띠
 assert.deepEqual(core.samjae(3,2025).phase,'enter');   // 卯띠, 乙巳年
 assert.deepEqual(core.samjae(11,2026).phase,'stay');   // 亥띠, 丙午年
 assert.equal(core.samjae(6,2027).active,false);        // 午띠 rests in 2027
 assert.deepEqual(core.samjae(6,2028).phase,'enter');   // 午띠 enters in 申年
 assert.deepEqual(core.samjae(0,2034),{active:true,phase:'enter',years:[2034,2035,2036]}); // 子띠, 甲寅年
});

test('shinsal on a hand-checked chart',()=>{
 const found=Object.fromEntries(core.shinsal(sample).map(x=>[x.key,x.positions.sort()]));
 assert.deepEqual(Object.keys(found).sort(),['cheoneul','dohwa','wonjin','yeokma']);
 assert.deepEqual(found.dohwa,['year']);      // 子 일지 → 酉
 assert.deepEqual(found.yeokma,['month']);    // 子 일지 → 寅
 assert.deepEqual(found.cheoneul,['hour']);   // 甲 → 丑·未
 assert.deepEqual(found.wonjin,['day','hour','month','year']); // 子未, 酉寅
 // 庚辰 day pillar: 괴강 (school-dependent) and 甲辰-type 백호 check
 const kg=core.shinsal({year:pillar(0,4),month:pillar(2,2),day:pillar(6,4),hour:null});
 assert.ok(kg.some(x=>x.key==='goegang'&&x.positions.includes('day')&&x.schoolVaries));
 assert.ok(kg.some(x=>x.key==='baekho'&&x.positions.includes('year')));
});

test('spouse star follows the traditional sex convention and stays null without it',()=>{
 const male=core.spouseStar(sample,'male'),female=core.spouseStar(sample,'female');
 assert.deepEqual(male.found.filter(f=>f.kind!=='hidden').map(f=>f.pos).sort(),['hour','month']); // 戊 = 편재, 未 정기 己 = 정재
 assert.deepEqual(female.found.filter(f=>f.kind!=='hidden').map(f=>f.pos).sort(),['hour','year']); // 辛·酉 = 정관
 assert.equal(core.spouseStar(sample,null),null);
});

test('element balance, ten-god profile and relations',()=>{
 const e=core.elementBalance(sample);
 assert.deepEqual(e.counts,[3,0,2,2,1]); // 乙寅甲 / – / 戊未 / 酉辛 / 子
 assert.deepEqual(e.missing,['fire']);assert.deepEqual(e.excess,['wood']);
 const t=core.tenGodProfile(sample);
 assert.equal(core.TEN_GODS[t.monthBranchGod],'비견');assert.equal(core.TEN_GODS[t.dayBranchGod],'정인');
 const types=core.relations(sample).map(r=>r.type+':'+r.chars);
 assert.ok(types.includes('resentment:子未')&&types.includes('resentment:酉寅'),types.join());
 assert.ok(core.relations({year:pillar(0,2),month:pillar(4,8),day:pillar(2,6),hour:null}).some(r=>r.type==='clash'&&r.chars==='寅申'));
});

test('Korean lunar conversion uses the carried-over table',()=>{
 assert.deepEqual(core.lunarToSolar(LUNAR,2024,1,1),{y:2024,m:2,d:10});
 assert.deepEqual(core.lunarToSolar(LUNAR,2000,1,1),{y:2000,m:2,d:5});
 assert.deepEqual(core.lunarLeapMonths(LUNAR,2023),[2]);
 assert.deepEqual(core.lunarLeapMonths(LUNAR,2020),[4]);
 assert.throws(()=>core.lunarToSolar(LUNAR,2024,2,1,true),/LUNAR_MONTH_NOT_FOUND/);
 assert.throws(()=>core.lunarToSolar(LUNAR,2024,1,31),/LUNAR_DAY_OUT_OF_RANGE/);
 assert.equal(LUNAR.length,1596);
});

test('chartFacts is deterministic, serializable and safe for every day pillar',()=>{
 for(let i=0;i<60;i++){
  const day={s:i%10,b:i%12},chart={year:pillar(6,6),month:pillar(7,5),day,hour:i%3?pillar((i*3)%10,((i*3)%10)%2):null};
  if(chart.hour&&chart.hour.s%2!==chart.hour.b%2)chart.hour=null;
  for(const sex of ['male','female',null]){
   const f=core.chartFacts(chart,{sex,birthYear:1990,startYears:4.2,terms:TERMS});
   assert.equal(JSON.stringify(f),JSON.stringify(core.chartFacts(chart,{sex,birthYear:1990,startYears:4.2,terms:TERMS})));
   assert.equal(f.annual.length,10);assert.equal(f.monthly.length,12);
   assert.equal(Boolean(f.daeun),sex!==null);
   assert.equal(f.spouse===null,sex===null);
  }
 }
 assert.throws(()=>core.chartFacts({year:pillar(0,1),month:pillar(0,0),day:pillar(0,0)}),/INVALID_CHART/);
});
