// Paid chapters for English and Japanese (server only, never served as a static asset).
// Same facts, scoring and branching as the Korean paid library (../ko/paid.mjs). T is the language's
// free pack (names and shared tables, v2/content/{en,ja}/free.mjs → PACK); P is its paid pack.
import {STAGES,TEN_GOD_GROUPS,tenGod} from '../../../v2/saju-core.mjs';

const STEM_CHAR='甲乙丙丁戊己庚辛壬癸',BRANCH_CHAR='子丑寅卯辰巳午未申酉戌亥';
const ELEMENTS=['wood','fire','earth','metal','water'];
const groupOf=g=>TEN_GOD_GROUPS[g];
const S=(title,body,evidence)=>({title,body,evidence});
const pillar=p=>p?STEM_CHAR[p.s]+BRANCH_CHAR[p.b]:'';
const PAIR_TOPICS=['partner','couple','crush','friends','family','business-partner','two-lives'];

export function makePaid(T,P){
 const L=P.L,X=P.X,G=g=>T.GROUP[g],god=T.godLabel,comma=T.comma||', ';
 const hasSal=(f,k)=>f.shinsal.find(s=>s.key===k)||null;
 const hiddenGroup=(f,g)=>({peer:[0,1],output:[2,3],wealth:[4,5],power:[6,7],resource:[8,9]})[g].reduce((n,i)=>n+f.tenGods.hiddenCounts[i],0);
 const dayRel=f=>{const types=f.relations.filter(r=>r.positions?.includes('day')).map(r=>r.type);return ['clash','punishment','resentment','harmony'].find(t=>types.includes(t))||'none';};
 const fill=(t,when)=>t.replace('{when}',when);
 const yearName=y=>P.yearName(y.year,pillar(y.pillar));
 const monthName=m=>P.monthName(m.index,pillar(m.pillar),m.startMs);
 const hitText=hits=>{if(!hits.length)return '';const h=hits.find(x=>x.type==='clash')||hits.find(x=>x.type==='harmony')||hits[0];return ' '+P.hit(h.pos,h.type);};
 const yearLines=(f,persp,score,limit,from=0,to=10)=>f.annual.slice(from,to).map(y=>({y,s:score(y)})).filter(x=>x.s>0).sort((a,b)=>b.s-a.s||a.y.year-b.y.year).slice(0,limit).sort((a,b)=>a.y.year-b.y.year)
  .map(({y})=>yearName(y)+' — '+fill(P.YEAR_LINE[persp][groupOf(y.stemGod)],P.WHEN.year)+hitText(y.hits)).join('\n');
 const monthLines=(f,persp,score,limit)=>f.monthly.map(m=>({m,s:score(m)})).sort((a,b)=>b.s-a.s||a.m.index-b.m.index).slice(0,limit).sort((a,b)=>a.m.index-b.m.index)
  .map(({m})=>monthName(m)+' — '+fill(P.YEAR_LINE[persp][groupOf(m.stemGod)],P.WHEN.month)+hitText(m.hits)).join('\n');
 const hasHit=(x,type,pos)=>x.hits.some(h=>h.type===type&&(!pos||h.pos===pos));
 const inGroups=(x,g)=>x.groups.includes(g);
 const first=t=>P.firstSentence(t);
 function spouseSection(f,title=L.spouse){
  if(!f.spouse)return S(title,P.NO_SEX,L.noSex);
  const sp=f.spouse,table=P.SPOUSE[sp.sex];
  const key=sp.inSpousePalace?'palace':sp.absent?'absent':sp.hiddenOnly?'hidden':sp.mixed?'mixed':'visible';
  const where=sp.found.filter(x=>x.kind!=='hidden').map(x=>P.where(x.pos,x.kind)).join(comma);
  return S(title,table[key].replace('{where}',where||L.hiddenStems),P.spouseEvidence(sp.sex,sp.found.map(x=>T.POS[x.pos]+' '+god(x.god)+(x.kind==='hidden'?P.hiddenMark:'')).join(comma)));
 }
 const loveScore=f=>{const star=f.spouse?.gods||[];return y=>(star.includes(y.stemGod)||star.includes(y.branchGod)?3:0)+(hasHit(y,'harmony','day')?3:0)+(inGroups(y,'output')?1:0)-(hasHit(y,'clash','day')?1:0);};
 function daeunSection(f,title,persp){
  if(!f.daeun)return S(title,P.NO_SEX+'\n'+X.common.yearsInstead+'\n'+yearLines(f,persp,y=>(y.hits.length?2:0)+1,4),L.noDaeunYears);
  const cur=f.currentDaeun;
  const lines=f.daeun.slice(0,8).map(d=>P.daeunRow(d.age,d.fromYear,d.toYear,pillar(d.pillar),G(groupOf(d.stemGod)),first(P.DAEUN_LINE[groupOf(d.stemGod)]),P.BAND(STAGES[d.stage]),Boolean(cur&&d.index===cur.index)));
  return S(title,lines.join('\n'),L.daeunStart+' '+f.daeun[0].age+' · '+pillar(f.daeun[0].pillar));
 }
 const advice=(persp,g,extra='')=>S(L.advice,P.ADVICE[persp][g]+(extra?' '+extra:''),L.adviceBasis+' '+G(g));
 function luckSection(f,title){
  const c=f.elements.counts;let min=Infinity,idx=0;c.forEach((n,i)=>{if(n<min){min=n;idx=i;}});const e=ELEMENTS[idx];
  return S(title,P.luckText(T.ELEMENT[e],P.LUCK[e]),L.weakest+' '+T.ELEMENT[e]+' · '+L.elements+' '+c.join('·'));
 }
 const weakElement=f=>{const c=f.elements.counts;let min=Infinity,idx=0;c.forEach((n,i)=>{if(n<min){min=n;idx=i;}});return ELEMENTS[idx];};

 const PAID={
  soulmate:f=>[spouseSection(f),S(X.soulmate.years,yearLines(f,'love',loveScore(f),4)||X.soulmate.noYears,X.soulmate.yearsEv),advice('love',groupOf(f.tenGods.dayBranchGod),X.soulmate.extra)],
  attraction:f=>{const peach={0:9,4:9,8:9,2:3,6:3,10:3,5:6,9:6,1:6,11:0,3:0,7:0},targets=new Set(['year','day'].map(p=>peach[f._chart[p].b]));
   return [S(X.attraction.poison,P.LEANING_LOVE[f.tenGods.selfSupport.leaning]+(f.elements.excess[0]?' '+T.ELEM_EXCESS[f.elements.excess[0]]:''),X.attraction.poisonEv),S(X.attraction.months,monthLines(f,'love',m=>(inGroups(m,'output')?3:0)+(hasHit(m,'harmony','day')?2:0)+(targets.has(m.pillar.b)?1:0)+1,3),X.attraction.monthsEv),advice('love',f.tenGods.dominantGroup)];},
  marriage:f=>{const x=X.marriage;
   const timing=f.daeun?S(x.timing,x.daeunIntro+'\n'+(f.daeun.filter(d=>d.age>=18&&d.toYear>=2027&&(f.spouse?.gods||[]).some(g=>g===d.stemGod||g===d.branchGod)).slice(0,3).map(d=>P.daeunAt(d.age,pillar(d.pillar),d.fromYear,d.toYear)).join(comma)||x.noDaeun)+P.stop+'\n'+(yearLines(f,'love',loveScore(f),3)||''),x.timingEv)
    :S(x.timing,P.NO_SEX+'\n'+yearLines(f,'love',y=>(hasHit(y,'harmony','day')?3:0)+(inGroups(y,'power')||inGroups(y,'wealth')?1:0),3),x.timingEvNoSex);
   return [spouseSection(f,x.spouse),timing,advice('love',groupOf(f.tenGods.dayBranchGod),x.extra)];},
  breakups:f=>{const x=X.breakups,rels=f.relations.filter(r=>r.positions?.includes('day')&&r.type in P.REL_SHORT),t=f.tenGods,rel=dayRel(f),lean=t.selfSupport.leaning;
   const key=['clash','punishment'].includes(rel)?'clash':(rel==='resentment'||hasSal(f,'gwimun'))?'resent':(t.groups.output>=2&&t.groups.power>=1)?'outputPower':lean==='self-heavy'?'selfHeavy':lean==='outward-heavy'?'outwardHeavy':'drift';
   return [S(x.where,rels.length?rels.map(r=>{const other=r.positions.find(p=>p!=='day');return P.relLine(T.POS[other],P.POS_ROLE[other],P.REL_SHORT[r.type]);}).join('\n'):x.noRel,x.whereEv(rels.length)),
    S(x.years,yearLines(f,'love',y=>(hasHit(y,'clash','day')?3:0)+(hasHit(y,'punishment','day')?2:0)+(hasHit(y,'clash')?1:0),3)||x.noYears,x.yearsEv),
    S(x.heal,P.BREAKUP_HEAL[f.dayMaster.element],L.dayElement+' '+T.ELEMENT[f.dayMaster.element]),S(L.advice,P.ADVICE_BREAKUP[key],x.adviceEv)];},
  reconnection:f=>{const x=X.reconnection;
   return [S(x.closure,f.annual.slice(0,3).map(y=>yearName(y)+' — '+(hasHit(y,'harmony','day')?x.harmony:hasHit(y,'clash','day')?x.clash:x.quiet)+' '+fill(P.YEAR_LINE.love[groupOf(y.stemGod)],P.WHEN.year)).join('\n'),x.closureEv),
    S(x.door,yearLines(f,'love',loveScore(f),3,0,5)||x.noDoor,x.doorEv),
    S(L.advice,(groupOf(f.tenGods.dayBranchGod)==='wealth'?x.adviceWealth:x.adviceOther)+' '+x.adviceTail,L.adviceOnly)];},
  'next-love':f=>{const x=X['next-love'];
   return [S(x.months,monthLines(f,'love',m=>((f.spouse?.gods||[]).some(g=>g===m.stemGod||g===m.branchGod)?3:0)+(hasHit(m,'harmony','day')?3:0)+(inGroups(m,'output')?1:0)+1,3),x.monthsEv),
    S(x.flow,f.annual.slice(1,4).map(y=>yearName(y)+' — '+fill(P.YEAR_LINE.love[groupOf(y.stemGod)],P.WHEN.year)+hitText(y.hits)).join('\n'),x.flowEv),advice('love',groupOf(f.tenGods.dayBranchGod))];},
  ...Object.fromEntries(PAIR_TOPICS.map(topic=>[topic,(fa,fb)=>{
   if(!fb)return [];
   const x=X.pair,revGod=tenGod(fb.dayMaster.stem,fa.dayMaster.stem),rev=groupOf(revGod);
   const revSec=S(x.rev,P.PAIR_VIEW_REV[rev]+(P.REV_SUFFIX[topic]?' '+P.REV_SUFFIX[topic]:''),L.them+' '+STEM_CHAR[fb.dayMaster.stem]+' → '+L.me+' '+STEM_CHAR[fa.dayMaster.stem]+' · '+god(revGod));
   const together=(title,n,lens)=>S(title,fa.annual.slice(0,n).map((ya,i)=>{const yb=fb.annual[i],ga=groupOf(ya.stemGod),gb=groupOf(yb.stemGod);
    return yearName(ya)+' — '+P.togetherYear(G(ga),G(gb))+' '+(lens?fill(P.YEAR_LINE[lens][ga],P.WHEN.forYou)+' ':'')+(ga===gb?x.sameFlow:x.diffFlow)+(ya.hits.some(h=>h.pos==='day'&&h.type==='clash')||yb.hits.some(h=>h.pos==='day'&&h.type==='clash')?' '+x.palaceShake:'');}).join('\n'),x.togetherEv);
   const care=S(x.care,P.ADVICE_PAIR[topic],x.careEv);
   const themeA=P.MARRIAGE_THEME[groupOf(fa.tenGods.dayBranchGod)],themeB=P.MARRIAGE_THEME[groupOf(fb.tenGods.dayBranchGod)];
   const byTopic={
    partner:()=>[revSec,together(x.partnerYears,5,'love'),care],
    couple:()=>[S(x.themes,P.marriageThemes(themeA,themeB)+' '+(themeA===themeB?x.themeSame:x.themeDiff),x.themesEv(god(fa.tenGods.dayBranchGod),god(fb.tenGods.dayBranchGod))),
     S(x.coupleYears,fa.annual.slice(0,5).map((ya,i)=>{const yb=fb.annual[i],hit=[...ya.hits.filter(h=>h.pos==='day').map(h=>['me',h.type]),...yb.hits.filter(h=>h.pos==='day').map(h=>['them',h.type])];
      return yearName(ya)+' — '+(hit.length?P.palaceHits(hit)+' '+(hit.some(([,t])=>t==='clash')?x.coupleBig:x.coupleWarm):x.coupleCalm+' '+fill(P.YEAR_LINE.money[groupOf(ya.stemGod)],P.WHEN.household));}).join('\n'),x.coupleYearsEv),care],
    crush:()=>[revSec,S(x.crushMonths,monthLines(fa,'love',m=>(inGroups(m,'output')?3:0)+(m.hits.some(h=>h.type==='harmony')?2:0)+1,3),x.crushMonthsEv),care],
    friends:()=>[revSec,together(x.friendYears,3,'life'),care],
    family:()=>[S(x.grow,yearLines(fb,'work',y=>(inGroups(y,'resource')?3:0)+(inGroups(y,'output')?2:0),3)||x.noGrow,x.growEv),
     S(x.generation,P.generation(G(groupOf(fa.annual[0].stemGod)),G(groupOf(fb.annual[0].stemGod)))+' '+(groupOf(fa.annual[0].stemGod)===groupOf(fb.annual[0].stemGod)?x.genSame:x.genDiff),x.generationEv),care],
    'business-partner':()=>[S(x.money,fa.annual.map((ya,i)=>({ya,yb:fb.annual[i]})).filter(({ya,yb})=>inGroups(ya,'wealth')||inGroups(yb,'wealth')).slice(0,4).map(({ya,yb})=>yearName(ya)+' — '+(inGroups(ya,'wealth')&&inGroups(yb,'wealth')?x.bothWealth:inGroups(ya,'wealth')?x.myWealth:x.theirWealth)).join('\n')||x.noWealth,x.moneyEv),
     S(x.caution,fa.tenGods.groups.peer>=3||fb.tenGods.groups.peer>=3?x.peerHeavy:x.peerCalm,G('peer')+': '+L.me+' '+fa.tenGods.groups.peer+' / '+L.them+' '+fb.tenGods.groups.peer),care],
    'two-lives':()=>[fa.daeun&&fb.daeun?S(x.daeunMap,P.twoDaeun(pillar(fa.currentDaeun?.pillar),G(groupOf(fa.currentDaeun?.stemGod??0)),pillar(fb.currentDaeun?.pillar),G(groupOf(fb.currentDaeun?.stemGod??0)))+' '+(groupOf(fa.currentDaeun?.stemGod??0)===groupOf(fb.currentDaeun?.stemGod??0)?x.daeunSame:x.daeunDiff),x.daeunMapEv):S(x.daeunMap,x.noDaeun,L.noDaeun),
     together(x.decade,10,'work'),care]
   };
   return byTopic[topic]();
  }])),
  'wealth-flow':f=>{const x=X['wealth-flow'],t=f.tenGods.groups,wealthPos=f.tenGods.places.filter(p=>groupOf(p.god)==='wealth').map(p=>p.pos),clash=f.relations.some(r=>r.type==='clash'&&r.positions?.some(p=>wealthPos.includes(p)));
   return [S(x.years,yearLines(f,'money',y=>(inGroups(y,'wealth')?3:0)+(inGroups(y,'output')?1:0)+(hasHit(y,'harmony')?1:0),4)||x.noYears,x.yearsEv),
    S(x.leak,t.peer>=3?x.leakPeer:t.output>=3?x.leakOutput:clash?x.leakClash:x.leakSteady,G('peer')+' '+t.peer+' · '+G('output')+' '+t.output+' · '+x.clashEv(clash)),advice('money',t.wealth>=1?'wealth':t.output>=1?'output':'resource')];},
  success:f=>{const x=X.success;
   return [f.daeun?S(x.prime,f.daeun.filter(d=>['관대','건록','제왕'].includes(STAGES[d.stage])||['wealth','power'].includes(groupOf(d.stemGod))).slice(0,3).map(d=>P.daeunAt(d.age,pillar(d.pillar),d.fromYear,d.toYear)+' — '+P.DAEUN_LINE[groupOf(d.stemGod)]+' '+P.BAND(STAGES[d.stage])).join('\n')||x.even,x.primeEv):S(x.prime,P.NO_SEX,L.noDaeun),
    f.currentDaeun?S(x.now,P.nowDaeun(pillar(f.currentDaeun.pillar),f.currentDaeun.fromYear,f.currentDaeun.toYear)+' '+P.DAEUN_LINE[groupOf(f.currentDaeun.stemGod)]+' '+P.BAND(STAGES[f.currentDaeun.stage]),L.currentDaeun):S(x.now,x.nowYear+' '+fill(P.YEAR_LINE.work[groupOf(f.annual[0].stemGod)],P.WHEN.thisYear),'2027'),
    S(x.block,P.SUCCESS_BLOCK[f.tenGods.selfSupport.leaning],T.LEAN[f.tenGods.selfSupport.leaning]),advice('work',f.tenGods.dominantGroup)];},
  entrepreneur:f=>{const x=X.entrepreneur,t=f.tenGods.groups,clash=f.relations.some(r=>r.type==='clash');
   return [S(x.years,yearLines(f,'money',y=>(inGroups(y,'output')&&inGroups(y,'wealth')?4:0)+(inGroups(y,'wealth')?2:0)+(inGroups(y,'output')?1:0),3)||x.noYears,x.yearsEv),
    S(x.caution,P.ENTRE_CAUTION[t.peer>=3?'peerHeavy':clash?'clash':'steady'],G('peer')+' '+t.peer+' · '+x.clashEv(clash)),S(x.check,x.checklist+' '+P.ADVICE.money[t.wealth>=1?'wealth':'output'],L.adviceOnly)];},
  saving:f=>{const x=X.saving;
   return [S(x.months,monthLines(f,'money',m=>(inGroups(m,'peer')?3:0)+(hasHit(m,'clash')?2:0)+(inGroups(m,'output')?1:0)+1,3),x.monthsEv),
    S(x.years,yearLines(f,'money',y=>(inGroups(y,'wealth')?2:0)+(inGroups(y,'resource')?2:0)-(inGroups(y,'peer')?1:0),3)||x.noYears,x.yearsEv),advice('money',f.tenGods.groups.peer>=3?'peer':f.tenGods.groups.output>=3?'output':'power')];},
  independence:f=>{const x=X.independence,cur=f.currentDaeun;
   return [cur?S(x.timing,P.nowDaeun(pillar(cur.pillar),cur.fromYear,cur.toYear)+' '+P.DAEUN_LINE[groupOf(cur.stemGod)]+' '+(['peer','wealth'].includes(groupOf(cur.stemGod))?x.go:x.wait),L.currentDaeun):S(x.timing,P.NO_SEX,L.noDaeun),
    S(x.years,yearLines(f,'money',y=>(inGroups(y,'peer')?2:0)+(inGroups(y,'wealth')?2:0),3)||x.noYears,x.yearsEv),advice('money',f.tenGods.selfSupport.leaning==='outward-heavy'?'peer':'wealth')];},
  vocation:f=>{const x=X.vocation;
   return [S(x.env,[f.elements.excess[0]&&P.ENV_FIT.excess[f.elements.excess[0]],f.elements.missing[0]&&P.ENV_FIT.missing[f.elements.missing[0]]].filter(Boolean).join(' ')||x.envEven,x.envEv(f.elements.excess.map(e=>T.ELEMENT[e]).join(T.sep)||L.none,f.elements.missing.map(e=>T.ELEMENT[e]).join(T.sep)||L.none)),
    S(x.years,yearLines(f,'work',y=>(inGroups(y,'power')?2:0)+(inGroups(y,'output')?2:0)+(inGroups(y,'wealth')?1:0)+(hasHit(y,'harmony','month')?2:0),4)||x.noYears,x.yearsEv),advice('work',groupOf(f.tenGods.monthBranchGod))];},
  'job-change':f=>{const x=X['job-change'];
   return [S(x.months,monthLines(f,'work',m=>(inGroups(m,'power')?3:0)+(inGroups(m,'wealth')?2:0)+(hasHit(m,'clash','month')?2:0)+(hasHit(m,'harmony','month')?1:0),3),x.monthsEv),
    S(x.flow,f.annual.slice(0,3).map(y=>yearName(y)+' — '+fill(P.YEAR_LINE.work[groupOf(y.stemGod)],P.WHEN.year)+hitText(y.hits)).join('\n'),x.flowEv),
    S(x.check,x.checklist+' '+P.ADVICE.work[groupOf(f.annual[0].stemGod)],L.adviceOnly)];},
  learning:f=>{const x=X.learning;
   return [S(x.months,monthLines(f,'work',m=>(inGroups(m,'resource')?3:0)+(inGroups(m,'power')?2:0)+1,3),x.monthsEv),S(x.years,yearLines(f,'work',y=>(inGroups(y,'resource')?3:0)+(inGroups(y,'power')?2:0),3)||x.noYears,x.yearsEv),advice('work','resource')];},
  talent:f=>{const x=X.talent,absent=f.tenGods.absentGroups;
   return [S(x.borrow,absent.length?absent.map(g=>P.BORROW[g]).join(' '):x.noAbsent,x.borrowEv(absent.map(g=>G(g)).join(T.sep)||L.none)),
    S(x.years,yearLines(f,'life',y=>(inGroups(y,'output')?3:0)+(inGroups(y,'resource')?1:0)+(absent.some(g=>inGroups(y,g))?2:0),3)||x.noYears,x.yearsEv),advice('life','output')];},
  leadership:f=>{const x=X.leadership;
   return [S(x.months,monthLines(f,'work',m=>(inGroups(m,'power')?3:0)+(hasHit(m,'clash')?2:0)+1,3),x.monthsEv),S(x.years,yearLines(f,'work',y=>(inGroups(y,'power')?3:0)+(inGroups(y,'wealth')?1:0),3)||x.noYears,x.yearsEv),
    S(x.talk,P.LEAD_TALK[f.dayMaster.element],L.dayElement+' '+T.ELEMENT[f.dayMaster.element]),advice('work','power')];},
  personality:f=>{const x=X.personality,hiddenTop=['peer','output','wealth','power','resource'].map(g=>[g,hiddenGroup(f,g)]).sort((a,b)=>b[1]-a[1])[0][0];
   return [S(x.balance,[...f.elements.excess.map(e=>T.ELEM_EXCESS[e]),...f.elements.missing.map(e=>T.ELEM_MISSING[e])].join(' ')||x.even,L.elements+' '+f.elements.counts.join('·')),
    S(x.engine,P.HIDDEN_ENGINE[hiddenTop],x.engineEv(f.tenGods.hiddenCounts.join('·'))),luckSection(f,x.luck),advice('life',f.tenGods.dominantGroup)];},
  purpose:f=>{const x=X.purpose,h=f._chart.hour;
   return [daeunSection(f,x.direction,'life'),S(x.later,h?P.hourAim(god(f.tenGods.hourStemGod))+' '+T.GROUP_LIFE[groupOf(f.tenGods.hourStemGod)]:x.noHour,h?L.hourPillar+' '+pillar(h):L.hourUnknown),advice('life',f.tenGods.dominantGroup)];},
  boundaries:f=>{const x=X.boundaries,rel=f.relations.filter(r=>['clash','punishment','resentment'].includes(r.type)),pos=['year','month','hour'].find(p=>rel.some(r=>r.positions?.includes(p)))||'none';
   return [S(x.map,P.REL_SOCIAL[pos]+(rel.length?' '+P.relSeen(rel.slice(0,3).map(r=>r.positions.map(p=>T.POS[p]).join(T.sep)+' '+T.REL[r.type]).join(comma)):''),x.mapEv(rel.length)),
    S(x.years,yearLines(f,'life',y=>(hasHit(y,'harmony')?2:0)+(hasHit(y,'clash')?2:0)+(inGroups(y,'peer')?1:0),3)||x.noYears,x.yearsEv),
    S(x.tiring,P.TIRING[f.dayMaster.element]+' '+x.tiringTail,L.dayElement+' '+T.ELEMENT[f.dayMaster.element]),advice('life',f.tenGods.groups.peer>f.tenGods.groups.power?'peer':'power')];},
  'turning-points':f=>{const x=X['turning-points'];
   return [f.daeun?S(x.changes,f.daeun.slice(0,8).map(d=>P.daeunStarts(d.fromYear,d.age,pillar(d.pillar))+(d.dayBranch==='clash'?x.changeClash:d.dayBranch==='harmony'?x.changeHarmony:'')).join('\n'),x.changesEv):S(x.changes,P.NO_SEX,L.noDaeun),
    S(x.timeline,f.annual.filter(y=>y.hits.length||y.samjae).slice(0,5).map(y=>yearName(y)+' — '+(y.hits.length?hitText(y.hits).trim():'')+(y.samjae?' '+P.samjaeYear(T.SAMJAE[y.samjae]):'')).join('\n')||x.calm,x.timelineEv),advice('life',groupOf(f.annual[0].stemGod))];},
  abroad:f=>{const x=X.abroad,bases=['year','day'].map(p=>f._chart[p].b),horse={0:2,4:2,8:2,2:8,6:8,10:8,5:11,9:11,1:11,11:5,3:5,7:5},targets=new Set(bases.map(b=>horse[b]));
   const key=hasSal(f,'yeokma')?'yeokma':f.relations.some(r=>r.type==='clash'&&r.positions?.includes('year'))?'clash':'home',w=weakElement(f);
   return [S(x.years,f.annual.filter(y=>targets.has(y.pillar.b)||hasHit(y,'clash','year')).slice(0,4).map(y=>yearName(y)+' — '+(targets.has(y.pillar.b)?x.horseYear:x.rootYear)).join('\n')||x.noYears,x.yearsEv),
    S(x.conditions,P.ABROAD_COND[key]+' '+P.abroadDir(P.ABROAD_DIR[w]),x.conditionsEv(T.ELEMENT[w])),advice('life','peer')];},
  'later-life':f=>{const x=X['later-life'];
   return [f.daeun?S(x.after50,f.daeun.filter(d=>d.age>=45).slice(0,4).map(d=>P.daeunAt(d.age,pillar(d.pillar),d.fromYear,d.toYear)+' — '+P.DAEUN_LINE[groupOf(d.stemGod)]+' '+P.BAND(STAGES[d.stage])).join('\n'),x.after50Ev):S(x.after50,P.NO_SEX,L.noDaeun),
    S(x.prepare,P.LATER_PREP[f.tenGods.hourStemGod!=null?groupOf(f.tenGods.hourStemGod):f.tenGods.dominantGroup]+' '+P.LATER_BOND[groupOf(f.tenGods.dayBranchGod)],x.prepareEv(god(f.tenGods.dayBranchGod))),
    advice('life','resource',x.health)];},
  annual:f=>{const x=X.annual,score=m=>(m.hits.some(h=>h.type==='harmony')?2:0)-(m.hits.some(h=>h.type==='clash')?2:0)+(['wealth','resource','output'].includes(groupOf(m.stemGod))?1:0);
   const ranked=[...f.monthly].sort((a,b)=>score(b)-score(a)||a.index-b.index),short=m=>P.monthShort(m.index,m.startMs);
   return [S(x.months,f.monthly.map(m=>monthName(m)+' — '+fill(P.YEAR_LINE.life[groupOf(m.stemGod)],P.WHEN.month)+hitText(m.hits)).join('\n'),x.monthsEv),
    S(x.goodBad,P.goodBad(ranked.slice(0,3).sort((a,b)=>a.index-b.index).map(short).join(comma),ranked.slice(-3).sort((a,b)=>a.index-b.index).map(short).join(comma)),x.goodBadEv),
    luckSection(f,x.luck),advice('life',groupOf(f.annual[0].stemGod))];},
  decade:f=>{const x=X.decade,change=f.daeun?.find(d=>d.fromYear>=2027&&d.fromYear<=2036);
   return [S(x.years,f.annual.map(y=>yearName(y)+' — '+fill(P.YEAR_LINE.life[groupOf(y.stemGod)],P.WHEN.year)+hitText(y.hits)+(y.samjae?' '+P.samjaeYear(T.SAMJAE[y.samjae]):'')).join('\n'),x.yearsEv),
    f.daeun?S(x.change,change?P.daeunChange(change.fromYear,pillar(change.pillar))+' '+P.DAEUN_LINE[groupOf(change.stemGod)]+' '+x.changeTail:x.noChange,x.changeEv):S(x.change,P.NO_SEX,L.noDaeun),
    advice('life',f.currentDaeun?groupOf(f.currentDaeun.stemGod):groupOf(f.annual[0].stemGod))];},
  lifetime:f=>{const x=X.lifetime;
   return [daeunSection(f,x.all,'life'),f.daeun?S(x.peaks,P.peaksAndRests(f.daeun.filter(d=>['건록','제왕','관대'].includes(STAGES[d.stage])).map(d=>P.ageLabel(d.age)+' '+pillar(d.pillar)).join(comma)||x.evenPeaks,f.daeun.filter(d=>['병','사','묘','절'].includes(STAGES[d.stage])).map(d=>P.ageLabel(d.age)+' '+pillar(d.pillar)).join(comma)||x.noRests),x.peaksEv):S(x.peaks,P.NO_SEX,L.noDaeun),
    advice('life',f.tenGods.dominantGroup)];}
 };
 // Japanese runs sentences together; the builder joins parts with spaces.
 const tidy=T.tight?(v=>v.replace(/([。」』）！？：、])[ \t]+/g,'$1').replace(/[ \t]+([。、）])/g,'$1')):(v=>v);
 const deep=v=>typeof v==='string'?tidy(v):Array.isArray(v)?v.map(deep):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).map(([k,y])=>[k,deep(y)])):v;
 for(const k of Object.keys(PAID)){const build=PAID[k];PAID[k]=(...args)=>deep(build(...args));}
 return {PAID,TOPIC_TIP:P.TOPIC_TIP,crossReference:P.crossReference};
}
