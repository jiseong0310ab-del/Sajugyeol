import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeNatal,analyzePair} from '../server-v2/premium-interpretation.mjs';
const a={year:{s:0,b:0},month:{s:2,b:2},day:{s:0,b:0},hour:{s:8,b:0},meta:{sex:'male',birthYear:1984,startYears:4}};
const b={year:{s:6,b:6},month:{s:5,b:1},day:{s:0,b:0},hour:null};
test('same day pillar does not erase seasonal and root differences',()=>{
 const x=analyzeNatal(a),y=analyzeNatal(b);
 assert.notEqual(x.strength.ratio,y.strength.ratio);
 assert.notEqual(x.strength.seasonalGroup,y.strength.seasonalGroup);
 assert.deepEqual(x,analyzeNatal(a));
 assert.equal(x.annual.length,10);assert.equal(x.monthly.length,12);
 assert.equal(x.monthly[0].year,2027);
});
test('unknown hour is not fabricated and range contains observed ratio',()=>{
 const r=analyzeNatal(b);
 assert.equal(r.coverage.hourKnown,false);assert.equal(r.coverage.decadeKnown,false);
 assert.ok(r.strength.range[0]<=r.strength.ratio&&r.strength.ratio<=r.strength.range[1]);
 assert.ok(r.strength.contributions.every(x=>x.pos!=='hour'));
 assert.ok(r.annual.every(x=>x.decade===null));
 assert.ok(r.monthly.every(x=>x.monthly.startMs===null));
});
test('pair preserves opposing signals and both directions',()=>{
 const r=analyzePair(a,b),s=analyzePair(b,a);
 assert.ok(r.signals.some(x=>x.type==='clash'));
 assert.ok(r.signals.some(x=>x.type==='harmony'));
 assert.equal(r.tensions.coexisting,true);
 assert.deepEqual(r.aReadsB,s.bReadsA);
 assert.deepEqual(r.bReadsA,s.aReadsB);
 assert.equal(r.aReadsB.length,3);assert.equal(r.bReadsA.length,4);
 assert.ok(r.signals.every(x=>x.bPos!=='hour'));
 assert.equal(r.sharedYears.length,10);assert.equal(r.sharedMonths.length,12);
});
test('harm and break coexist with conventional relations and retain positions',()=>{
 const x={...a,year:{s:0,b:0},month:{s:7,b:7},day:{s:9,b:9},hour:null};
 const r=analyzeNatal(x);
 assert.ok(r.signals.some(s=>s.type==='harm'&&s.positions.join()==='year,month'));
 assert.ok(r.signals.some(s=>s.type==='break'&&s.positions.join()==='year,day'));
});
test('active decade evaluated per year and all evidence references resolve',()=>{
 const r=analyzeNatal(a);
 assert.ok(r.annual.every(t=>!t.decade||(t.year>=t.decade.fromYear&&t.year<=t.decade.toYear)));
 for(const t of [...r.annual,...r.monthly]){
  const ids=new Set(t.signals.map(s=>s.id));assert.equal(ids.size,t.signals.length);
  assert.ok([...t.tensions.cohesion,...t.tensions.friction].every(id=>ids.has(id)));
 }
 assert.throws(()=>analyzeNatal({...a,day:{s:0,b:1}}),/INVALID_CHART/);
});
