// P03-A: contextual temporal planning. Editorial relevance only, not luck probability.
import {analyzeNatal} from './premium-interpretation.mjs';
const GROUPS=['peer','output','wealth','power','resource'];
export const DOMAINS=['love','money','work','relations','growth'];
const POS={
 love:{day:7,hour:3,month:2,year:1},
 money:{month:6,day:4,year:2,hour:2},
 work:{month:7,hour:3,day:2,year:2},
 relations:{year:5,month:5,day:3,hour:2},
 growth:{hour:5,month:4,day:4,year:2}
};
const G={
 love:{peer:2,output:4,wealth:3,power:3,resource:3},
 money:{peer:2,output:3,wealth:5,power:2,resource:2},
 work:{peer:2,output:4,wealth:3,power:5,resource:3},
 relations:{peer:5,output:3,wealth:2,power:3,resource:3},
 growth:{peer:3,output:3,wealth:2,power:2,resource:5}
};
const TYPES={harmony:3,'stem-harmony':2,clash:4,'stem-clash':3,punishment:3,'self-punishment':3,resentment:2,harm:2,break:1};
const OPEN=new Set(['harmony','stem-harmony']);
const FRICTION=new Set(['clash','stem-clash','punishment','self-punishment','resentment','harm','break']);
const layer=s=>s.transit.split(':')[0];
export function planDomain(ctx,domain,strength){
 const p=POS[domain],g=G[domain];
 if(!p)throw Error('UNKNOWN_DOMAIN');
 // Keep separate timescales. The annual or decade signal cannot impersonate a monthly one.
 const sources=[['decade',ctx.decade,1],['year',ctx.annual,2],['month',ctx.monthly,4]].filter(x=>x[1]);
 const scores=Object.fromEntries(GROUPS.map(k=>[k,0]));
 const contributions=[];
 for(const [level,v,w] of sources){
  for(const [field,factor] of [['stemGroup',1],['branchGroup',0.75]]){
   const group=v[field],weight=w*factor*g[group];
   scores[group]+=weight;contributions.push({level,field,group,weight});
  }
 }
 const ordered=GROUPS.filter(k=>scores[k]>0).sort((a,b)=>scores[b]-scores[a]||GROUPS.indexOf(a)-GROUPS.indexOf(b));
 const signals=ctx.signals.filter(s=>TYPES[s.type]).map(s=>({...s,rank:p[s.pos]+TYPES[s.type]+({month:4,year:2,decade:1}[layer(s)]||0)})).sort((a,b)=>b.rank-a.rank||a.id.localeCompare(b.id));
 const pick=(set,level)=>signals.find(s=>set.has(s.type)&&(!level||layer(s)===level))||null;
 const cohesion=pick(OPEN),friction=pick(FRICTION),localCohesion=pick(OPEN,'month'),localFriction=pick(FRICTION,'month');
 const leading=ordered[0],secondary=ordered[1]||null;
 const balance=!strength.stable||strength.leaning==='mixed'?'unresolved':(leading==='peer'||leading==='resource')?(strength.leaning==='support-light'?'support':'moderate-support'):(strength.leaning==='support-heavy'?'expression':'pace');
 return {domain,leading,secondary,contributions,cohesion,friction,localCohesion,localFriction,mixed:!!(cohesion&&friction),balance};
}
export function planAnnual(chart,terms=null){
 const model=analyzeNatal(chart,{terms,focusYear:2027});
 const make=ctx=>({...ctx,domains:Object.fromEntries(DOMAINS.map(d=>[d,planDomain(ctx,d,model.strength)]))});
 const year=make(model.annual[0]),months=model.monthly.map(make);
 // Candidate windows rank monthly signals only. Annual/decade context belongs in interpretation,
 // not a constant baseline that manufactures a favorable month. Never force three when unsupported.
 const windows=months.map(m=>{
  const relevant=m.signals.filter(s=>layer(s)==='month');
  const count=(set)=>relevant.filter(s=>set.has(s.type)).reduce((sum,s)=>sum+(s.pos==='day'||s.pos==='month'?2:1),0);
  return {month:m.month,cohesion:count(OPEN),friction:count(FRICTION),mixed:relevant.some(s=>OPEN.has(s.type))&&relevant.some(s=>FRICTION.has(s.type))};
 });
 const best=windows.filter(x=>x.cohesion>x.friction).sort((a,b)=>(b.cohesion-b.friction)-(a.cohesion-a.friction)||a.month-b.month).slice(0,3);
 const caution=windows.filter(x=>x.friction>x.cohesion).sort((a,b)=>(b.friction-b.cohesion)-(a.friction-a.cohesion)||a.month-b.month).slice(0,3);
 return {model,year,months,windows,best,caution};
}
