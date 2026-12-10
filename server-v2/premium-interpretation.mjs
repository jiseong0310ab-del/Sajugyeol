// Premium V3 P01: deterministic interpretation evidence, not a prediction model.
// The weights below are explicit editorial heuristics, not calibrated probabilities
// or a definitive traditional school verdict. Existing public calculation stays intact.
import {validChart,POSITIONS,ELEMENTS,HIDDEN_STEMS,BRANCH_ELEMENT,stemElement,tenGod,TEN_GOD_GROUPS,relations,chartFacts,mod} from '../v2/saju-core.mjs';

export const MODEL_VERSION='premium-v3-p01';
const GROUPS=['peer','output','wealth','power','resource'];
const HARM=[[0,7],[1,6],[2,5],[3,4],[8,11],[9,10]];
const BREAK=[[0,9],[1,4],[2,11],[3,6],[5,8],[7,10]];
const hasPair=(a,b,pairs)=>pairs.some(([x,y])=>(a===x&&b===y)||(a===y&&b===x));
const group=(day,stem)=>TEN_GOD_GROUPS[tenGod(day,stem)];
const posWeight={year:1,month:2,day:1.5,hour:1};
const round=n=>Math.round(n*1000)/1000;
const ownPositions=c=>POSITIONS.filter(p=>c[p]!=null);
const support=g=>g==='peer'||g==='resource';
function assertChart(c){if(!validChart(c))throw new Error('INVALID_CHART');}
function evidence(id,kind,fields){return {id,kind,...fields};}
function extraBranches(a,b){return [
 ...(hasPair(a,b,HARM)?['harm']:[]),
 ...(hasPair(a,b,BREAK)?['break']:[])
];}
function pairSignals(a,b){
 // Reuse the shared core's complete stem and branch pair relations without
 // collapsing simultaneous relations into a single strongest label.
 return [...relations({year:a,month:b}).filter(r=>r.positions?.length===2).map(r=>r.type),...extraBranches(a.b,b.b)];
}
function strength(chart){
 const day=chart.day.s, me=stemElement(day), month=BRANCH_ELEMENT[chart.month.b];
 const contributions=[];
 const add=(id,source,pos,element,weight)=>contributions.push(evidence(id,'strength',{
  source,pos,element:ELEMENTS[element],weight,group:GROUPS[mod(element-me,5)],
  supports:element===me||mod(element-me,5)===4
 }));
 // Month branch main qi is the seasonal anchor, counted separately from
 // roots. Day stem is excluded as it cannot support itself.
 add('season:month','month-command','month',month,3);
 for(const pos of ownPositions(chart)){
  const p=chart[pos];
  if(pos!=='day')add('stem:'+pos,'visible-stem',pos,stemElement(p.s),1);
  const roots=HIDDEN_STEMS[p.b];
  roots.forEach((s,i)=>add('root:'+pos+':'+i,'hidden-stem',pos,stemElement(s),(i===roots.length-1?1:0.35)*posWeight[pos]));
 }
 const total=contributions.reduce((n,x)=>n+x.weight,0);
 const ratio=contributions.filter(x=>x.supports).reduce((n,x)=>n+x.weight,0)/total;
 const ownRoots=contributions.filter(x=>x.source==='hidden-stem'&&x.group==='peer').map(x=>x.pos);
 const leaning=ratio>=0.62?'support-heavy':ratio<=0.38?'support-light':'mixed';
 // Missing hour: one visible stem and up to 1.7 root weight could change
 // the classification. Retain the full range, not an invented hour.
 const unknown=chart.hour?0:2.7, supported=ratio*total;
 const range=[round(supported/(total+unknown)),round((supported+unknown)/(total+unknown))];
 const classify=r=>r>=0.62?'support-heavy':r<=0.38?'support-light':'mixed';
 return {leaning,ratio:round(ratio),range,stable:classify(range[0])===classify(range[1]),
  seasonalGroup:GROUPS[mod(month-me,5)],ownRootPositions:[...new Set(ownRoots)],contributions};
}
function balancing(str,day){
 const me=stemElement(day);
 // Multiple candidates only. Near a boundary or unknown-hour sensitivity
 // leaves the decision unresolved. Never equate least-count element to yongshin.
 const groups=!str.stable||str.leaning==='mixed'?[]:str.leaning==='support-heavy'?['output','wealth','power']:['resource','peer'];
 return {status:groups.length?'conditional-candidates':'undetermined',groups,
  elements:groups.map(g=>ELEMENTS[mod(me+GROUPS.indexOf(g),5)]),
  method:'support-balance-heuristic',limitations:['not-definitive-yongshin','no-climate-or-formation-resolution']};
}
function natalSignals(chart){
 const out=relations(chart).map((r,i)=>evidence('natal:'+i,'natal-relation',r));
 const pos=ownPositions(chart);
 for(let i=0;i<pos.length;i++)for(let j=i+1;j<pos.length;j++){
  const a=pos[i],b=pos[j];
  for(const type of extraBranches(chart[a].b,chart[b].b))out.push(evidence('natal:'+a+':'+b+':'+type,'natal-relation',{type,positions:[a,b]}));
 }
 return out;
}
function transit(chart,pillar,label){
 const out=[];
 if(!pillar)return out;
 for(const pos of ownPositions(chart)){
  for(const type of pairSignals(chart[pos],pillar)){
   out.push(evidence(label+':'+pos+':'+type,'transit-relation',{type,pos,transit:label}));
  }
 }
 return out;
}
function tensions(signals){
 const cohesion=signals.filter(s=>['harmony','stem-harmony','trine','half-trine','directional'].includes(s.type)).map(s=>s.id);
 const friction=signals.filter(s=>['clash','stem-clash','punishment','self-punishment','resentment','harm','break'].includes(s.type)).map(s=>s.id);
 return {cohesion,friction,coexisting:cohesion.length>0&&friction.length>0};
}
function timeContext(chart,facts,year,month=null){
 const y=facts.annual.find(x=>x.year===year);
 if(!y)throw new Error('YEAR_OUT_OF_RANGE');
 const d=facts.daeun?.find(x=>x.fromYear<=year&&year<=x.toYear)||null;
 const m=month===null?null:facts.monthly.find(x=>x.index===month);
 if(month!==null&&(!m||facts.annual[0].year!==year))throw new Error('MONTH_OUT_OF_RANGE');
 const signals=[...transit(chart,d?.pillar,'decade:'+year),...transit(chart,y.pillar,'year:'+year),...transit(chart,m?.pillar,'month:'+year+':'+month)];
 return {year,month,decade:d?{fromYear:d.fromYear,toYear:d.toYear,pillar:d.pillar,stemGroup:TEN_GOD_GROUPS[d.stemGod],branchGroup:TEN_GOD_GROUPS[d.branchGod]}:null,
  annual:{pillar:y.pillar,stage:y.stage,stemGod:y.stemGod,branchGod:y.branchGod,stemGroup:TEN_GOD_GROUPS[y.stemGod],branchGroup:TEN_GOD_GROUPS[y.branchGod]},
  monthly:m?{pillar:m.pillar,startMs:m.startMs,stemGroup:TEN_GOD_GROUPS[m.stemGod],branchGroup:TEN_GOD_GROUPS[m.branchGod]}:null,
  signals,tensions:tensions(signals)};
}
export function analyzeNatal(chart,options={}){
 assertChart(chart);
 const facts=chartFacts(chart,{sex:chart.meta?.sex,birthYear:chart.meta?.birthYear,startYears:chart.meta?.startYears,...options});
 const str=strength(chart),signals=natalSignals(chart);
 const cycles=facts.daeun?.map(d=>{const signals=transit(chart,d.pillar,'decade:'+d.fromYear);return {...d,stemGroup:TEN_GOD_GROUPS[d.stemGod],branchGroup:TEN_GOD_GROUPS[d.branchGod],signals,tensions:tensions(signals)};})??null;
 return {model:MODEL_VERSION,cycles,coverage:{hourKnown:!!chart.hour,decadeKnown:!!facts.daeun,knownPositions:ownPositions(chart)},
  strength:str,balance:balancing(str,chart.day.s),signals,tensions:tensions(signals),
  annual:facts.annual.map(y=>timeContext(chart,facts,y.year)),
  monthly:facts.monthly.map(m=>timeContext(chart,facts,facts.annual[0].year,m.index))};
}
export function analyzePair(a,b,options={}){
 assertChart(a);assertChart(b);
 const signals=[];
 for(const ap of ownPositions(a))for(const bp of ownPositions(b)){
  for(const type of pairSignals(a[ap],b[bp]))signals.push(evidence('pair:'+ap+':'+bp+':'+type,'pair-relation',{type,aPos:ap,bPos:bp}));
 }
 const left=analyzeNatal(a,options),right=analyzeNatal(b,options);
 const directional=(from,to)=>ownPositions(to).map(pos=>({pos,stemGod:tenGod(from.day.s,to[pos].s),stemGroup:group(from.day.s,to[pos].s),
  branchGod:tenGod(from.day.s,HIDDEN_STEMS[to[pos].b].at(-1)),branchGroup:group(from.day.s,HIDDEN_STEMS[to[pos].b].at(-1))}));
 return {model:MODEL_VERSION,left,right,signals,tensions:tensions(signals),
  aReadsB:directional(a,b),bReadsA:directional(b,a),
  sharedYears:left.annual.map((x,i)=>({year:x.year,a:x,b:right.annual[i]})),
  sharedMonths:left.monthly.map((x,i)=>({month:x.month,a:x,b:right.monthly[i]}))};
}
