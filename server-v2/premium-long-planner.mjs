// P03-B: long-horizon interpretation retains exact coverage and transitions.
import {analyzeNatal} from './premium-interpretation.mjs';
import {planDomain,DOMAINS} from './premium-annual-planner.mjs';
const POS=['year','month','day','hour'];
const COHESION=new Set(['harmony','stem-harmony']);
const FRICTION=new Set(['clash','stem-clash','punishment','self-punishment','resentment','harm','break']);
const rank=s=>(s.pos==='day'?4:s.pos==='month'?3:2)+(s.type==='clash'||s.type==='harmony'?2:1);
function select(signals,group){
 return signals.filter(s=>group.has(s.type)).sort((a,b)=>rank(b)-rank(a)||a.id.localeCompare(b.id))[0]||null;
}
export function planLongHorizon(chart,terms=null){
 const model=analyzeNatal(chart,{terms,focusYear:2027});
 const years=model.annual.map((ctx,i,all)=>{
  const previous=all[i-1]?.decade;
  const active=ctx.decade;
  const transition=!!active&&active.fromYear===ctx.year;
  const endOfCoverage=!!previous&&!active;
  const annualSignals=ctx.signals.filter(s=>s.transit.startsWith('year:'));
  const decadeSignals=ctx.signals.filter(s=>s.transit.startsWith('decade:'));
  return {...ctx,transition,endOfCoverage,annualCohesion:select(annualSignals,COHESION),annualFriction:select(annualSignals,FRICTION),
   decadeCohesion:select(decadeSignals,COHESION),decadeFriction:select(decadeSignals,FRICTION),
   domains:Object.fromEntries(DOMAINS.map(d=>[d,planDomain(ctx,d,model.strength)]))};
 });
 const cycles=model.cycles?.map(c=>{
  const context={decade:c,annual:null,monthly:null,signals:c.signals};
  return {...c,cohesion:select(c.signals,COHESION),friction:select(c.signals,FRICTION),
   domains:Object.fromEntries(DOMAINS.map(d=>[d,planDomain(context,d,model.strength)])),
   timing:c.toYear<2027?'past':c.fromYear>2027?'future':'current'};
 })??null;
 return {model,years,cycles,transitions:years.filter(y=>y.transition),uncovered:years.filter(y=>!y.decade).map(y=>y.year)};
}
