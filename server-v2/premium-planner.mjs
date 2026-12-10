// P01-B: prioritize evidence by editorial context, not by predicted outcome.
const COHESION=new Set(['harmony','stem-harmony']);
const FRICTION=new Set(['clash','stem-clash','punishment','self-punishment','resentment','harm','break']);
const WEIGHTS={clash:4,harmony:4,punishment:3,'self-punishment':3,'stem-clash':3,'stem-harmony':3,resentment:2,harm:2,break:1};
const CONTEXT={
 intimacy:{day:6,month:3,hour:2,year:1},
 routine:{month:6,day:3,year:2,hour:1},
 future:{hour:6,day:3,month:2,year:1}
};
const order=(a,b)=>b.priority-a.priority||a.id.localeCompare(b.id);
export function prioritizePair(signals,context='intimacy'){
 const weights=CONTEXT[context];
 if(!weights)throw Error('UNKNOWN_INTERPRETATION_CONTEXT');
 const ranked=signals.filter(s=>s.kind==='pair-relation'&&(COHESION.has(s.type)||FRICTION.has(s.type))).map(s=>({
  ...s,priority:weights[s.aPos]+weights[s.bPos]+(WEIGHTS[s.type]||0)+(s.aPos===s.bPos?2:0)
 })).sort(order);
 return {ranked,cohesion:ranked.find(s=>COHESION.has(s.type))||null,friction:ranked.find(s=>FRICTION.has(s.type))||null,
  mixed:ranked.some(s=>COHESION.has(s.type))&&ranked.some(s=>FRICTION.has(s.type))};
}
export function prioritizeTransit(context){
 const weight={day:6,month:4,year:2,hour:2};
 const ranked=context.signals.filter(s=>COHESION.has(s.type)||FRICTION.has(s.type)).map(s=>({...s,
  priority:(weight[s.pos]||0)+(WEIGHTS[s.type]||0)+(s.transit.startsWith('year:')?2:s.transit.startsWith('decade:')?1:0)
 })).sort(order);
 return {cohesion:ranked.find(s=>COHESION.has(s.type))||null,friction:ranked.find(s=>FRICTION.has(s.type))||null};
}
export function planPartner(model){
 const day=(rows)=>rows.find(r=>r.pos==='day');
 const month=(rows)=>rows.find(r=>r.pos==='month');
 return {intimacy:prioritizePair(model.signals,'intimacy'),routine:prioritizePair(model.signals,'routine'),future:prioritizePair(model.signals,'future'),
  perspectives:{a:day(model.aReadsB),b:day(model.bReadsA),aRoutine:month(model.aReadsB),bRoutine:month(model.bReadsA)},
  strength:{a:model.left.strength,b:model.right.strength},coverage:{a:model.left.coverage,b:model.right.coverage},
  years:model.sharedYears.slice(0,5).map(y=>({year:y.year,a:y.a,b:y.b,primaryA:prioritizeTransit(y.a),primaryB:prioritizeTransit(y.b)}))};
}
