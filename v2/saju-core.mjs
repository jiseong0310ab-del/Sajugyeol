// SAJU MILSEO shared chart-facts engine (browser + Worker). Pure functions, no DOM, no I/O.
// Input "chart" = {year:{s,b}, month:{s,b}, day:{s,b}, hour:{s,b}|null} with stem 0..9 (甲..癸)
// and branch 0..11 (子..亥), as produced by global-saju.js calculate().
// Tables marked "v1" are ported unchanged from the original Korean calculator (_worker.js) so the
// classifications stay identical. Shinsal tables follow the most common Korean conventions; schools
// differ, so every shinsal carries `schoolVaries` where relevant and content must say so.

export const STEMS=['甲','乙','丙','丁','戊','己','庚','辛','壬','癸'];
export const BRANCHES=['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'];
export const STEMS_KO=['갑','을','병','정','무','기','경','신','임','계'];
export const BRANCHES_KO=['자','축','인','묘','진','사','오','미','신','유','술','해'];
export const ELEMENTS=['wood','fire','earth','metal','water'];
export const ELEMENTS_KO=['목','화','토','금','수'];
export const TEN_GODS=['비견','겁재','식신','상관','편재','정재','편관','정관','편인','정인'];
export const TEN_GOD_GROUPS=['peer','peer','output','output','wealth','wealth','power','power','resource','resource'];
export const GROUP_GODS={peer:[0,1],output:[2,3],wealth:[4,5],power:[6,7],resource:[8,9]};
export const POSITIONS=['year','month','day','hour'];
// v1 HIDDEN_STEMS: 지장간 per branch, last entry = 정기(main qi).
export const HIDDEN_STEMS=[[8,9],[9,7,5],[4,2,0],[0,1],[1,9,4],[4,6,2],[2,5,3],[3,1,5],[4,8,6],[6,7],[7,3,4],[4,0,8]];
export const ROOTS=HIDDEN_STEMS.map(x=>x[x.length-1]);
export const BRANCH_ELEMENT=[4,2,0,0,2,1,1,2,3,3,2,4];
// v1 12운성 (twelve life stages): yin stems run backwards, fire/earth share stages.
export const STAGES=['장생','목욕','관대','건록','제왕','쇠','병','사','묘','절','태','양'];
const STAGE_START=[11,6,2,9,2,9,5,0,8,3];
const STEM_HARMONY=[[0,5],[1,6],[2,7],[3,8],[4,9]];
const STEM_CLASH=[[0,6],[1,7],[2,8],[3,9]];
const BRANCH_HARMONY=[[0,1],[2,11],[3,10],[4,9],[5,8],[6,7]];
const BRANCH_CLASH=[[0,6],[1,7],[2,8],[3,9],[4,10],[5,11]];
const BRANCH_PUNISH=[[2,5],[5,8],[8,2],[1,10],[10,7],[7,1],[0,3]];
const SELF_PUNISH=[4,6,9,11];
const BRANCH_RESENT=[[0,7],[1,6],[2,9],[3,8],[4,11],[5,10]]; // 원진
const GHOST_GATE=[[0,9],[1,6],[2,7],[3,8],[4,11],[5,10]];  // 귀문관
const TRINES=[[8,0,4,'water'],[11,3,7,'wood'],[2,6,10,'fire'],[5,9,1,'metal']];
const SEASONAL=[[2,3,4,'wood'],[5,6,7,'fire'],[8,9,10,'metal'],[11,0,1,'water']];

export const mod=(n,m)=>((n%m)+m)%m;
export const stemElement=s=>Math.floor(s/2);
export const isYang=s=>s%2===0;
export function tenGod(me,other){const d=mod(Math.floor(other/2)-Math.floor(me/2),5);return (me%2===other%2?[0,2,4,6,8]:[1,3,5,7,9])[d];}
export function twelveStage(dayStem,branch){return mod(dayStem%2===0?branch-STAGE_START[dayStem]:STAGE_START[dayStem]-branch,12);}
export const yearPillar=y=>({s:mod(y-4,10),b:mod(y-4,12)});
const pairIn=(a,b,table)=>table.some(([x,y])=>(a===x&&b===y)||(a===y&&b===x));
const branchesOf=chart=>POSITIONS.filter(p=>chart[p]).map(p=>[p,chart[p].b]);
const stemsOf=chart=>POSITIONS.filter(p=>chart[p]).map(p=>[p,chart[p].s]);

export function validChart(chart){
 const ok=p=>p&&Number.isInteger(p.s)&&p.s>=0&&p.s<=9&&Number.isInteger(p.b)&&p.b>=0&&p.b<=11&&(p.s%2===p.b%2);
 return Boolean(chart&&ok(chart.year)&&ok(chart.month)&&ok(chart.day)&&(chart.hour==null||ok(chart.hour)));
}
const trineGroup=b=>TRINES.find(t=>t.slice(0,3).includes(b))[3];
export const seasonOf=b=>['winter','winter','spring','spring','spring','summer','summer','summer','autumn','autumn','autumn','winter'][b];

// Five elements: visible stems + branch main qi (weight 1 each); hidden stems reported separately.
export function elementBalance(chart){
 const visible=[0,0,0,0,0],hidden=[0,0,0,0,0];
 for(const [,s] of stemsOf(chart))visible[stemElement(s)]++;
 for(const [,b] of branchesOf(chart)){visible[BRANCH_ELEMENT[b]]++;for(const h of HIDDEN_STEMS[b])hidden[stemElement(h)]++;}
 const total=visible.reduce((a,b)=>a+b,0);
 const max=Math.max(...visible);
 return {counts:visible,hiddenCounts:hidden,total,
  missing:ELEMENTS.filter((_,i)=>visible[i]===0),
  excess:ELEMENTS.filter((_,i)=>visible[i]>=3&&visible[i]===max),
  dayElement:ELEMENTS[stemElement(chart.day.s)]};
}

// Ten gods relative to the day master. Day stem itself is excluded; branches use 정기.
export function tenGodProfile(chart){
 const me=chart.day.s,places=[];
 for(const [pos,s] of stemsOf(chart))if(pos!=='day')places.push({pos,kind:'stem',god:tenGod(me,s)});
 for(const [pos,b] of branchesOf(chart))places.push({pos,kind:'branch',god:tenGod(me,ROOTS[b])});
 const counts=Array(10).fill(0),hidden=Array(10).fill(0),groups={peer:0,output:0,wealth:0,power:0,resource:0};
 for(const p of places){counts[p.god]++;groups[TEN_GOD_GROUPS[p.god]]++;}
 for(const [,b] of branchesOf(chart))for(const h of HIDDEN_STEMS[b])hidden[tenGod(me,h)]++;
 const monthBranchGod=tenGod(me,ROOTS[chart.month.b]);
 // Soft self-support leaning (peer+resource vs. the rest; month branch counts double). Not a 신강/신약 verdict.
 let support=0,weight=0;
 for(const p of places){const w=p.pos==='month'&&p.kind==='branch'?2:1;weight+=w;if(['peer','resource'].includes(TEN_GOD_GROUPS[p.god]))support+=w;}
 const ratio=weight?support/weight:0;
 return {places,counts,hiddenCounts:hidden,groups,
  monthStemGod:tenGod(me,chart.month.s),monthBranchGod,dayBranchGod:tenGod(me,ROOTS[chart.day.b]),
  hourStemGod:chart.hour?tenGod(me,chart.hour.s):null,
  absentGroups:Object.keys(groups).filter(g=>groups[g]===0&&!GROUP_GODS[g].some(i=>hidden[i]>0)),
  dominantGroup:Object.entries(groups).sort((a,b)=>b[1]-a[1])[0][0],
  selfSupport:{ratio:Math.round(ratio*100)/100,leaning:ratio>=0.6?'self-heavy':ratio<=0.3?'outward-heavy':'balanced'}};
}

// Spouse star: wealth for men, power for women (traditional convention). null when sex is not given.
export function spouseStar(chart,sex){
 if(sex!=='male'&&sex!=='female')return null;
 const gods=sex==='male'?GROUP_GODS.wealth:GROUP_GODS.power,me=chart.day.s,found=[];
 for(const [pos,s] of stemsOf(chart))if(pos!=='day'&&gods.includes(tenGod(me,s)))found.push({pos,kind:'stem',god:tenGod(me,s)});
 for(const [pos,b] of branchesOf(chart)){
  if(gods.includes(tenGod(me,ROOTS[b])))found.push({pos,kind:'branch',god:tenGod(me,ROOTS[b])});
  else if(HIDDEN_STEMS[b].some(h=>gods.includes(tenGod(me,h))))found.push({pos,kind:'hidden',god:tenGod(me,HIDDEN_STEMS[b].find(h=>gods.includes(tenGod(me,h))))});
 }
 const visible=found.filter(f=>f.kind!=='hidden');
 return {sex,gods,found,visibleCount:visible.length,hiddenOnly:found.length>0&&visible.length===0,absent:found.length===0,
  inSpousePalace:found.some(f=>f.pos==='day'),mixed:new Set(visible.map(f=>f.god)).size>1};
}

export function relations(chart){
 const out=[],br=branchesOf(chart),st=stemsOf(chart);
 for(let i=0;i<st.length;i++)for(let j=i+1;j<st.length;j++){
  const [pa,a]=st[i],[pb,b]=st[j];
  if(pairIn(a,b,STEM_HARMONY))out.push({type:'stem-harmony',positions:[pa,pb],chars:STEMS[a]+STEMS[b]});
  if(pairIn(a,b,STEM_CLASH))out.push({type:'stem-clash',positions:[pa,pb],chars:STEMS[a]+STEMS[b]});
 }
 for(let i=0;i<br.length;i++)for(let j=i+1;j<br.length;j++){
  const [pa,a]=br[i],[pb,b]=br[j],chars=BRANCHES[a]+BRANCHES[b];
  if(pairIn(a,b,BRANCH_HARMONY))out.push({type:'harmony',positions:[pa,pb],chars});
  if(pairIn(a,b,BRANCH_CLASH))out.push({type:'clash',positions:[pa,pb],chars});
  if(pairIn(a,b,BRANCH_PUNISH))out.push({type:'punishment',positions:[pa,pb],chars});
  if(a===b&&SELF_PUNISH.includes(a))out.push({type:'self-punishment',positions:[pa,pb],chars});
  if(pairIn(a,b,BRANCH_RESENT))out.push({type:'resentment',positions:[pa,pb],chars});
 }
 const set=new Set(br.map(x=>x[1]));
 for(const [a,b,c,element] of TRINES){
  const n=[a,b,c].filter(x=>set.has(x));
  if(n.length===3)out.push({type:'trine',element,chars:[a,b,c].map(x=>BRANCHES[x]).join('')});
  else if(n.length===2&&set.has(b))out.push({type:'half-trine',element,chars:n.map(x=>BRANCHES[x]).join('')});
 }
 for(const [a,b,c,element] of SEASONAL)if([a,b,c].every(x=>set.has(x)))out.push({type:'directional',element,chars:[a,b,c].map(x=>BRANCHES[x]).join('')});
 return out;
}

const PEACH={water:9,fire:3,metal:6,wood:0},HORSE={water:2,fire:8,metal:11,wood:5},CANOPY={water:4,fire:10,metal:1,wood:7};
const NOBLE=[[1,7],[0,8],[11,9],[11,9],[1,7],[0,8],[1,7],[2,6],[5,3],[5,3]];
const LITERARY=[5,6,8,9,8,9,11,0,2,3];
const RED_FLAME=[6,6,2,7,4,4,10,9,0,8];
const BLADE={0:3,2:6,4:6,6:9,8:0};
const WHITE_TIGER=[[0,4],[1,7],[2,10],[3,1],[4,4],[8,10],[9,1]];
const KUIGANG=[[6,4],[6,10],[8,4],[8,10],[4,10]];
export const SHINSAL_KEYS=['dohwa','yeokma','hwagae','cheoneul','munchang','hongyeom','yangin','baekho','goegang','gwimun','wonjin'];
// Returns [{key, positions:[...], basis, schoolVaries}]
export function shinsal(chart){
 const br=branchesOf(chart),me=chart.day.s,out=[];
 const add=(key,positions,basis,schoolVaries=false)=>{
  const uniq=[...new Set(positions)];
  if(!uniq.length)return;
  const prev=out.find(x=>x.key===key);
  if(prev){prev.positions=[...new Set([...prev.positions,...uniq])];if(!prev.basis.includes(basis))prev.basis.push(basis);}
  else out.push({key,positions:uniq,basis:[basis],schoolVaries});
 };
 for(const basePos of ['year','day']){
  const base=chart[basePos].b,g=trineGroup(base);
  const at=target=>br.filter(([pos,b])=>pos!==basePos&&b===target).map(([pos])=>pos);
  add('dohwa',at(PEACH[g]),basePos);add('yeokma',at(HORSE[g]),basePos);add('hwagae',at(CANOPY[g]),basePos);
 }
 add('cheoneul',br.filter(([,b])=>NOBLE[me].includes(b)).map(([p])=>p),'dayStem');
 add('munchang',br.filter(([,b])=>b===LITERARY[me]).map(([p])=>p),'dayStem');
 add('hongyeom',br.filter(([,b])=>b===RED_FLAME[me]).map(([p])=>p),'dayStem',true);
 if(BLADE[me]!==undefined)add('yangin',br.filter(([,b])=>b===BLADE[me]).map(([p])=>p),'dayStem',true);
 add('baekho',POSITIONS.filter(p=>chart[p]&&WHITE_TIGER.some(([s,b])=>chart[p].s===s&&chart[p].b===b)),'pillar');
 add('goegang',POSITIONS.filter(p=>chart[p]&&KUIGANG.some(([s,b])=>chart[p].s===s&&chart[p].b===b)),'pillar',true);
 for(const other of ['month','hour'])if(chart[other]&&pairIn(chart.day.b,chart[other].b,GHOST_GATE))add('gwimun',['day',other],'dayBranch',true);
 for(let i=0;i<br.length;i++)for(let j=i+1;j<br.length;j++)if(pairIn(br[i][1],br[j][1],BRANCH_RESENT))add('wonjin',[br[i][0],br[j][0]],'pair');
 return out;
}

// Strongest relation between two branches (e.g. two people's day branches): clash > punishment > resentment > harmony.
export function branchPair(a,b){
 if(pairIn(a,b,BRANCH_CLASH))return 'clash';
 if(pairIn(a,b,BRANCH_PUNISH)||(a===b&&SELF_PUNISH.includes(a)))return 'punishment';
 if(pairIn(a,b,BRANCH_RESENT))return 'resentment';
 if(pairIn(a,b,BRANCH_HARMONY))return 'harmony';
 return null;
}

// 삼재 by the year branch's trine: 申子辰→寅卯辰, 巳酉丑→亥子丑, 寅午戌→申酉戌, 亥卯未→巳午未.
const SAMJAE_START={water:2,metal:11,fire:8,wood:5};
export function samjae(natalYearBranch,year){
 const start=SAMJAE_START[trineGroup(natalYearBranch)],b=yearPillar(year).b,step=mod(b-start,12);
 return step<3?{active:true,phase:['enter','stay','leave'][step],years:[0,1,2].map(i=>year-step+i)}:{active:false,phase:null,years:null};
}

export const luckDirection=(yearStem,sex)=>sex!=='male'&&sex!=='female'?null:((yearStem%2===0)===(sex==='male')?1:-1);
// v1 getLuckProfile: days to the next (forward) or previous (backward) jie term ÷ 3 = start age in years.
export function startYearsFromTerms(instantMs,termsByYear,dir){
 if(!Number.isFinite(instantMs)||(dir!==1&&dir!==-1)||!termsByYear)return null;
 const y=new Date(instantMs).getUTCFullYear(),list=[];
 for(let yy=y-1;yy<=y+1;yy++)for(const sec of termsByYear[String(yy)]||[])list.push(sec*1000);
 list.sort((a,b)=>a-b);
 const chosen=dir===1?list.find(t=>t>=instantMs):list.slice().reverse().find(t=>t<=instantMs);
 return typeof chosen==='number'?Math.round(Math.abs(chosen-instantMs)/86400000/3*10)/10:null;
}
// v1 buildDaeun, extended with life stage and day-branch relation. Ages follow v1 (birthYear + age).
export function daeun(chart,{dir,startYears,birthYear}={}){
 if((dir!==1&&dir!==-1)||!Number.isFinite(startYears)||!Number.isInteger(birthYear))return null;
 const me=chart.day.s;
 return Array.from({length:9},(_,i)=>{
  const p={s:mod(chart.month.s+dir*(i+1),10),b:mod(chart.month.b+dir*(i+1),12)};
  const age=Math.max(0,Math.round(startYears)+i*10);
  return {index:i,pillar:p,age,fromYear:birthYear+age,toYear:birthYear+age+9,
   stemGod:tenGod(me,p.s),branchGod:tenGod(me,ROOTS[p.b]),stage:twelveStage(me,p.b),
   dayBranch:pairIn(p.b,chart.day.b,BRANCH_CLASH)?'clash':pairIn(p.b,chart.day.b,BRANCH_HARMONY)?'harmony':null};
 });
}
function branchHits(chart,b){
 const hits=[];
 for(const [pos,nb] of branchesOf(chart)){
  if(pairIn(nb,b,BRANCH_CLASH))hits.push({pos,type:'clash'});
  else if(pairIn(nb,b,BRANCH_HARMONY))hits.push({pos,type:'harmony'});
  else if(pairIn(nb,b,BRANCH_PUNISH)||(nb===b&&SELF_PUNISH.includes(b)))hits.push({pos,type:'punishment'});
 }
 return hits;
}
export function annualFlow(chart,fromYear,count=10,sex=null){
 const me=chart.day.s,star=spouseStar(chart,sex);
 return Array.from({length:count},(_,i)=>{
  const year=fromYear+i,p=yearPillar(year),stemGod=tenGod(me,p.s),branchGod=tenGod(me,ROOTS[p.b]);
  return {year,pillar:p,stemGod,branchGod,stage:twelveStage(me,p.b),hits:branchHits(chart,p.b),
   samjae:samjae(chart.year.b,year).phase,
   groups:[...new Set([TEN_GOD_GROUPS[stemGod],TEN_GOD_GROUPS[branchGod]])],
   spouseStar:star?star.gods.includes(stemGod)||star.gods.includes(branchGod):null};
 });
}
// Twelve solar months of `year` from 寅월 (立春) to the following 丑월 (小寒). termsByYear optional (UTC seconds).
export function monthlyFlow(chart,year,termsByYear=null){
 const me=chart.day.s,ys=yearPillar(year).s;
 return Array.from({length:12},(_,k)=>{
  const p={s:mod((ys%5)*2+2+k,10),b:(2+k)%12},stemGod=tenGod(me,p.s),branchGod=tenGod(me,ROOTS[p.b]);
  const startSec=k<11?termsByYear?.[String(year)]?.[k+1]:termsByYear?.[String(year+1)]?.[0];
  return {index:k,pillar:p,startMs:Number.isFinite(startSec)?startSec*1000:null,stemGod,branchGod,
   stage:twelveStage(me,p.b),hits:branchHits(chart,p.b),groups:[...new Set([TEN_GOD_GROUPS[stemGod],TEN_GOD_GROUPS[branchGod]])]};
 });
}

// Korean lunar → solar using the v1 table rows [lunarYear, lunarMonth, isLeap(0/1), firstDayAsDaysSinceEpoch].
export function lunarToSolar(table,y,m,d,leap=false){
 const idx=table.findIndex(x=>x[0]===y&&x[1]===m&&x[2]===(leap?1:0));
 if(idx<0)throw Error('LUNAR_MONTH_NOT_FOUND');
 const cur=table[idx],next=table[idx+1];
 if(!next||!Number.isInteger(d)||d<1||d>next[3]-cur[3])throw Error('LUNAR_DAY_OUT_OF_RANGE');
 const t=new Date((cur[3]+d-1)*86400000);
 return {y:t.getUTCFullYear(),m:t.getUTCMonth()+1,d:t.getUTCDate()};
}
export const lunarLeapMonths=(table,y)=>table.filter(x=>x[0]===y&&x[2]===1).map(x=>x[1]);

// Everything the content engine may branch on, in one deterministic object.
// meta: {sex:'male'|'female'|null, birthYear, startYears, focusYear (default 2027), terms (optional)}
export function chartFacts(chart,meta={}){
 if(!validChart(chart))throw Error('INVALID_CHART');
 const sex=meta.sex==='male'||meta.sex==='female'?meta.sex:null;
 const focusYear=Number.isInteger(meta.focusYear)?meta.focusYear:2027;
 const dir=luckDirection(chart.year.s,sex);
 const luck=daeun(chart,{dir,startYears:meta.startYears,birthYear:meta.birthYear});
 return {
  dayMaster:{stem:chart.day.s,element:ELEMENTS[stemElement(chart.day.s)],yang:isYang(chart.day.s)},
  season:seasonOf(chart.month.b),hourKnown:Boolean(chart.hour),sex,
  elements:elementBalance(chart),tenGods:tenGodProfile(chart),spouse:spouseStar(chart,sex),
  relations:relations(chart),shinsal:shinsal(chart),
  stages:Object.fromEntries(POSITIONS.filter(p=>chart[p]).map(p=>[p,twelveStage(chart.day.s,chart[p].b)])),
  samjae:{year:focusYear,...samjae(chart.year.b,focusYear)},
  daeun:luck,currentDaeun:luck?luck.filter(x=>x.fromYear<=focusYear).at(-1)||null:null,
  annual:annualFlow(chart,focusYear,10,sex),monthly:monthlyFlow(chart,focusYear,meta.terms||null)
 };
}
