// Free readings for English and Japanese (public asset).
// Same chart facts and the same branching as the Korean library (v2/content/ko/free.mjs).
// Each language supplies a pack of tables and phrases (v2/content/en/free.mjs, v2/content/ja/free.mjs),
// written for native readers rather than translated sentence by sentence.
import {TEN_GOD_GROUPS,STAGES,branchPair,tenGod} from '../../saju-core.mjs';

const STEM_CHAR='甲乙丙丁戊己庚辛壬癸',BRANCH_CHAR='子丑寅卯辰巳午未申酉戌亥';
const EL=['wood','fire','earth','metal','water'];
const groupOf=g=>TEN_GOD_GROUPS[g];
const BAND_OF=st=>['장생','목욕','관대','건록','제왕'].includes(st)?'rising':['쇠','병','사','묘'].includes(st)?'settling':'seeding';
const RISING=['장생','관대','건록','제왕'];
const sexagenary=(s,b)=>{for(let i=0;i<60;i++)if(i%10===s&&i%12===b)return i;return -1;};
const stemPair=(a,b)=>a===b?'same':[[0,5],[1,6],[2,7],[3,8],[4,9]].some(([x,y])=>(a===x&&b===y)||(a===y&&b===x))?'harmony':[[0,6],[1,7],[2,8],[3,9]].some(([x,y])=>(a===x&&b===y)||(a===y&&b===x))?'clash':'none';
const TRINE_OF=b=>[[8,0,4],[11,3,7],[2,6,10],[5,9,1]].findIndex(t=>t.includes(b));
const S=(title,body,evidence)=>({title,body,evidence});

export function makeLibrary(T){
 const L=T.L,X=T.TOPIC;T.comma=T.comma||', ';T.colon=T.colon||': ';const paren=T.paren||(x=>' ('+x+')');
 const godLabel=T.godLabel,pillar=p=>p?STEM_CHAR[p.s]+BRANCH_CHAR[p.b]:'';
 const hasSal=(f,k)=>f.shinsal.find(s=>s.key===k)||null;
 const groupCount=(f,g)=>f.tenGods.groups[g];
 const hiddenGroup=(f,g)=>({peer:[0,1],output:[2,3],wealth:[4,5],power:[6,7],resource:[8,9]})[g].reduce((n,i)=>n+f.tenGods.hiddenCounts[i],0);
 const groupState=(f,g)=>{const v=groupCount(f,g);if(v>=3)return 'many';if(v>=1)return 'one';return hiddenGroup(f,g)>0?'hidden':'absent';};
 const yearGroup=y=>groupOf(y.stemGod);
 const dayRel=f=>{const types=f.relations.filter(r=>r.positions?.includes('day')).map(r=>r.type);return ['clash','punishment','resentment','harmony'].find(t=>types.includes(t))||'none';};
 const stageName=i=>T.STAGE_NAME[STAGES[i]];
 const stageText=(i,lens)=>T.STAGE_LINE[STAGES[i]]+' '+T.STAGE_LENS[lens][BAND_OF(STAGES[i])];
 const salLines=list=>list.map(x=>T.SHINSAL_LINE[x.key]).join(' ');
 const salEvidence=(f,keys)=>keys.map(k=>hasSal(f,k)).filter(Boolean).map(s=>T.SHINSAL[s.key]+paren(s.positions.map(p=>T.POS[p]).join(T.sep))).join(T.comma)||L.noSal;
 const samjae=f=>f.samjae.active?' '+T.SAMJAE_LINE[f.samjae.phase]:'';
 const teaser2027=(f,frame)=>{const y=f.annual[0];return {title:L.year2027,body:(frame?frame+' ':'')+T.YEAR_THEME[yearGroup(y)]+samjae(f),evidence:'2027 丁未 · '+L.stem+' '+godLabel(y.stemGod)+' · '+L.branch+' '+godLabel(y.branchGod)};};
 const dayBranchEv=f=>L.dayBranch+' '+BRANCH_CHAR[f._chart.day.b]+' · '+godLabel(f.tenGods.dayBranchGod);
 const dmEv=f=>L.dayMaster+' '+T.STEM[f.dayMaster.stem];
 const elemEv=f=>L.elements+' '+f.elements.counts.join('·')+paren(L.elementOrder);
 const leanEv=f=>T.LEAN[f.tenGods.selfSupport.leaning];
 const wealthKey=f=>groupState(f,'wealth');
 const decadeCounts=f=>{const c={peer:0,output:0,wealth:0,power:0,resource:0};for(const y of f.annual){c[groupOf(y.stemGod)]++;c[groupOf(y.branchGod)]++;}return Object.entries(c).filter(([,n])=>n>0).sort((a,b)=>b[1]-a[1]);};
 const bigYears=f=>f.annual.filter(y=>y.hits.some(h=>h.type==='clash'||h.pos==='day'));
 const elemColor=f=>f.elements.excess[0]?T.ELEM_EXCESS[f.elements.excess[0]]:f.elements.missing[0]?T.ELEM_MISSING[f.elements.missing[0]]:T.ELEM_BALANCED;

 function pairFacts(fa,fb){
  const viewGod=tenGod(fa.dayMaster.stem,fb.dayMaster.stem),ya=fa._chart.year.b,yb=fb._chart.year.b;
  const comp=fa.elements.missing.filter(e=>fb.elements.counts[EL.indexOf(e)]>=2);
  const same=fa.elements.excess.filter(e=>fb.elements.excess.includes(e));
  const elem=comp.length?T.PAIR_ELEM.comp(T.list(comp.map(e=>T.ELEMENT[e]))):same.length?T.PAIR_ELEM.same(T.list(same.map(e=>T.ELEMENT[e]))):T.PAIR_ELEM.none;
  const lead=g=>fa.tenGods.groups[g]===fb.tenGods.groups[g]?'both':fa.tenGods.groups[g]>fb.tenGods.groups[g]?'me':'them';
  return {viewGod,view:groupOf(viewGod),day:branchPair(fa._chart.day.b,fb._chart.day.b)||'none',month:branchPair(fa._chart.month.b,fb._chart.month.b)||'none',
   year:TRINE_OF(ya)===TRINE_OF(yb)&&ya!==yb?'trine':branchPair(ya,yb)||'none',elem,roles:T.ROLES(lead('output'),lead('wealth'),lead('power'))};
 }

 function opening(f,collection){
  const g=f.tenGods.dominantGroup;
  return T.opening(f.dayMaster.stem,f.season,g,T.COLLECTION_OPEN[collection]?.[g]||'');
 }
 function portrait(day,other=false){
  // [image, reading for you, neutral story]: the other person in a pair reading gets the neutral story.
  const i=sexagenary(day.s,day.b);if(i<0)return null;const [image,mine,neutral]=T.ILJU[i];const body=other&&neutral?neutral:mine;
  return {title:T.portraitTitle(day.s,day.b,image),body,evidence:L.dayPillar+' '+STEM_CHAR[day.s]+BRANCH_CHAR[day.b]};
 }

 const PAIR_TOPICS=['partner','couple','crush','friends','family','business-partner','two-lives'];
 const FREE={
  soulmate(f){
   const g=f.tenGods.dayBranchGod,signals=['dohwa','hongyeom','yeokma','cheoneul','hwagae'].map(k=>hasSal(f,k)).filter(Boolean),x=X.soulmate;
   const signalText=signals.length?x.signalLead(T.list(signals.map(s=>T.SHINSAL[s.key])))+' '+salLines(signals):x.noSignal+' '+T.DAY_REL[dayRel(f)];
   return {headline:x.headline(godLabel(g)),sections:[S(x.titles[0],T.GOD_LOVE[g],dayBranchEv(f)),S(x.titles[1],T.DM_LOVE[f.dayMaster.stem],dmEv(f)),S(x.titles[2],signalText,salEvidence(f,['dohwa','hongyeom','yeokma','cheoneul','hwagae'])+' · '+L.dayRelation+T.colon+T.REL[dayRel(f)])],
    teaser:teaser2027(f,x.teaser),locked:x.locked};
  },
  attraction(f){
   const d=hasSal(f,'dohwa'),h=hasSal(f,'hongyeom'),key=d&&h?'both':d?'dohwa':h?'hongyeom':'none',out=groupCount(f,'output'),x=X.attraction;
   return {headline:x.headline(f.dayMaster.stem),sections:[S(x.titles[0],T.ATTRACT[f.dayMaster.stem],dmEv(f)),S(x.titles[1],T.FLOWER[key]+' '+T.EXPRESS[out>=3?'many':out>=1?'some':'none'],salEvidence(f,['dohwa','hongyeom'])+' · '+T.GROUP.output+' '+out),S(x.titles[2],elemColor(f),elemEv(f))],
    teaser:teaser2027(f,x.teaser),locked:x.locked};
  },
  marriage(f){
   const g=groupOf(f.tenGods.dayBranchGod),x=X.marriage;
   return {headline:x.headline(g),sections:[S(x.titles[0],T.MARRIAGE_FRAME[g],dayBranchEv(f)),S(x.titles[1],T.DAY_REL[dayRel(f)],L.dayRelation+T.colon+T.REL[dayRel(f)]),S(x.titles[2],T.MARRIAGE_PACE[f.dayMaster.element],L.dayElement+' '+T.ELEMENT[f.dayMaster.element])],
    teaser:teaser2027(f,x.teaser),locked:x.locked};
  },
  breakups(f){
   const rel=dayRel(f),t=f.tenGods,lean=t.selfSupport.leaning,x=X.breakups;
   const key=['clash','punishment'].includes(rel)?'clash':(rel==='resentment'||hasSal(f,'gwimun'))?'resent':(t.groups.output>=2&&t.groups.power>=1)?'outputPower':lean==='self-heavy'?'selfHeavy':lean==='outward-heavy'?'outwardHeavy':'drift';
   return {headline:x.headline,sections:[S(x.titles[0],T.PATTERN[key],L.dayRelation+T.colon+T.REL[rel]+' · '+T.LEAN[lean]),S(x.titles[1],T.LEANING[lean],T.LEAN[lean]),S(x.titles[2],stageText(f.stages.day,'love'),L.dayBranchStage+' '+stageName(f.stages.day))],
    teaser:teaser2027(f,x.teaser),locked:x.locked};
  },
  reconnection(f){
   const g=groupOf(f.tenGods.dayBranchGod),x=X.reconnection;
   return {headline:x.headline,sections:[S(x.titles[0],T.REUNION[g],dayBranchEv(f)),S(x.titles[1],T.REVIEW[hasSal(f,'hwagae')?'yes':'no'],salEvidence(f,['hwagae'])),S(x.titles[2],T.REUNION_STANCE[f.dayMaster.element],L.dayElement+' '+T.ELEMENT[f.dayMaster.element])],
    teaser:teaser2027(f,x.teaser),locked:x.locked};
  },
  'next-love'(f){
   const meet=hasSal(f,'yeokma')?'yeokma':hasSal(f,'munchang')?'munchang':hasSal(f,'cheoneul')?'cheoneul':'none',x=X['next-love'];
   return {headline:x.headline,sections:[S(x.titles[0],T.MEET[meet],salEvidence(f,['yeokma','munchang','cheoneul'])),S(x.titles[1],T.NEXT_LOVE_SHIFT[yearGroup(f.annual[0])],'2027 丁未 · '+godLabel(f.annual[0].stemGod)),S(x.titles[2],stageText(f.annual[0].stage,'year'),'2027 · '+stageName(f.annual[0].stage))],
    teaser:teaser2027(f,''),locked:x.locked};
  },
  ...Object.fromEntries(PAIR_TOPICS.map(topic=>[topic,(fa,fb)=>{
   if(!fb)return null;
   const P=pairFacts(fa,fb),x=X.pair;
   const viewSec=S(x.view,T.PAIR_VIEW[P.view]+(T.VIEW_SUFFIX[topic]?' '+T.VIEW_SUFFIX[topic]:''),L.me+' '+STEM_CHAR[fa.dayMaster.stem]+' → '+L.them+' '+STEM_CHAR[fb.dayMaster.stem]+' · '+godLabel(P.viewGod));
   const daySec=S(x.day,T.PAIR_REL[P.day],L.dayBranch+' '+BRANCH_CHAR[fa._chart.day.b]+' · '+BRANCH_CHAR[fb._chart.day.b]+' · '+T.REL[P.day]);
   const monthSec=S(x.month,T.PAIR_MONTH[P.month],L.monthBranch+' '+BRANCH_CHAR[fa._chart.month.b]+' · '+BRANCH_CHAR[fb._chart.month.b]+' · '+T.REL[P.month]);
   const yearSec=S(x.year,T.PAIR_YEAR[P.year](T.ANIMAL[fa._chart.year.b],T.ANIMAL[fb._chart.year.b]),L.yearBranch+' '+BRANCH_CHAR[fa._chart.year.b]+' · '+BRANCH_CHAR[fb._chart.year.b]);
   const elemSec=S(x.elem,P.elem,L.me+' '+fa.elements.counts.join('·')+' / '+L.them+' '+fb.elements.counts.join('·'));
   const other=(text,label)=>S(label,text,L.them+' · '+L.dayMaster+' '+T.STEM[fb.dayMaster.stem]);
   const stems=S(x.stems,T.PAIR_STEM[stemPair(fa.dayMaster.stem,fb.dayMaster.stem)],L.dayMaster+' '+STEM_CHAR[fa.dayMaster.stem]+' · '+STEM_CHAR[fb.dayMaster.stem]);
   const sections={
    partner:[viewSec,stems,other(T.OTHER_LOVE[fb.dayMaster.stem],x.theirLove)],
    couple:[daySec,monthSec,elemSec],
    crush:[viewSec,S(x.weapon,T.ATTRACT[fa.dayMaster.stem],L.me+' · '+L.dayMaster+' '+T.STEM[fa.dayMaster.stem]),S(x.express,T.EXPRESS[fa.tenGods.groups.output>=3?'many':fa.tenGods.groups.output>=1?'some':'none'],L.me+' · '+T.GROUP.output+' '+fa.tenGods.groups.output)],
    friends:[yearSec,viewSec,elemSec],
    family:[other(T.OTHER_CORE[fb.dayMaster.stem]+' '+x.familyNote,x.theirNature),viewSec,yearSec],
    'business-partner':[S(x.roles,P.roles,T.GROUP.output+'·'+T.GROUP.wealth+'·'+T.GROUP.power+' — '+L.me+' '+[fa,fb].map(v=>v.tenGods.groups.output+'·'+v.tenGods.groups.wealth+'·'+v.tenGods.groups.power).join(' / '+L.them+' ')),monthSec,other(T.OTHER_WORK[fb.dayMaster.stem],x.theirWork)],
    'two-lives':[S(x.seasons,T.TWO_SEASONS(fa.season,fb.season),L.monthBranch+' '+BRANCH_CHAR[fa._chart.month.b]+' · '+BRANCH_CHAR[fb._chart.month.b]),viewSec,S(x.firstLetters,T.FIRST_LETTERS(fa.dayMaster.stem,fb.dayMaster.stem)+' '+T.PAIR_STEM[stemPair(fa.dayMaster.stem,fb.dayMaster.stem)],L.dayMaster+' '+STEM_CHAR[fa.dayMaster.stem]+' · '+STEM_CHAR[fb.dayMaster.stem])]
   }[topic];
   return {headline:T.ROLE_FRAME[topic],sections,
    teaser:{title:x.teaserTitle,body:x.teaser(T.GROUP[yearGroup(fa.annual[0])],T.GROUP[yearGroup(fb.annual[0])]),evidence:'2027 丁未 · '+L.me+' '+godLabel(fa.annual[0].stemGod)+' / '+L.them+' '+godLabel(fb.annual[0].stemGod)},
    locked:T.PAIR_LOCKED[topic]};
  }])),
  'wealth-flow'(f){
   const key=wealthKey(f),feeds=groupCount(f,'output')>=1&&groupCount(f,'wealth')>=1,peer=groupCount(f,'peer')>=3,x=X['wealth-flow'];
   return {headline:x.headline(f.dayMaster.stem),sections:[S(x.titles[0],T.DM_MONEY[f.dayMaster.stem],dmEv(f)),S(x.titles[1],T.WEALTH_STATE[key]+(feeds?' '+T.WEALTH_STATE.outputFeeds:'')+(peer?' '+T.WEALTH_STATE.peerHeavy:''),T.GROUP.wealth+' '+groupCount(f,'wealth')+' · '+L.hidden+' '+hiddenGroup(f,'wealth')+' · '+T.GROUP.output+' '+groupCount(f,'output')+' · '+T.GROUP.peer+' '+groupCount(f,'peer')),S(x.titles[2],T.LEANING[f.tenGods.selfSupport.leaning],leanEv(f))],
    teaser:teaser2027(f,''),locked:x.locked};
  },
  success(f){
   const g=f.tenGods.dominantGroup,x=X.success;
   return {headline:x.headline(g),sections:[S(x.titles[0],T.GROUP_LIFE[g],L.strongest+' '+T.GROUP[g]),S(x.titles[1],T.GOD_WORK[f.tenGods.monthBranchGod],L.monthBranch+' '+BRANCH_CHAR[f._chart.month.b]+' · '+godLabel(f.tenGods.monthBranchGod)),S(x.titles[2],T.STAGE_LINE[STAGES[f.stages.day]]+' '+x.stageTail,L.dayBranchStage+' '+stageName(f.stages.day))],
    teaser:teaser2027(f,''),locked:x.locked};
  },
  entrepreneur(f){
   const t=f.tenGods.groups,key=t.peer>=3?'peerHeavy':t.power>=3?'powerHeavy':t.output>=1&&t.wealth>=1?'both':t.output>=1?'outputOnly':t.wealth>=1?'wealthOnly':'neither',x=X.entrepreneur;
   return {headline:x.headline,sections:[S(x.titles[0],T.ENTRE[key],T.GROUP.output+' '+t.output+' · '+T.GROUP.wealth+' '+t.wealth+' · '+T.GROUP.power+' '+t.power+' · '+T.GROUP.peer+' '+t.peer),S(x.titles[1],T.DM_WORK[f.dayMaster.stem],dmEv(f)),S(x.titles[2],hasSal(f,'yeokma')?T.SHINSAL_LINE.yeokma+' '+x.moving:x.rooted,salEvidence(f,['yeokma']))],
    teaser:teaser2027(f,''),locked:x.locked};
  },
  saving(f){
   const t=f.tenGods.groups,wealthPos=t.wealth?f.tenGods.places.filter(p=>groupOf(p.god)==='wealth').map(p=>p.pos):[],x=X.saving;
   const wealthClash=f.relations.some(r=>r.type==='clash'&&r.positions?.some(p=>wealthPos.includes(p)));
   const key=t.peer>=3?'peerHeavy':t.output>=3?'outputHeavy':wealthClash?'wealthClash':(t.wealth===0&&hiddenGroup(f,'wealth')>0)?'hiddenWealth':'steady';
   return {headline:x.headline,sections:[S(x.titles[0],T.LEAK[key],T.GROUP.peer+' '+t.peer+' · '+T.GROUP.output+' '+t.output+' · '+T.GROUP.wealth+' '+t.wealth),S(x.titles[1],T.SPEND[f.dayMaster.element],L.dayElement+' '+T.ELEMENT[f.dayMaster.element]),S(x.titles[2],f.elements.excess[0]?T.ELEM_EXCESS[f.elements.excess[0]]:T.LEANING[f.tenGods.selfSupport.leaning],elemEv(f))],
    teaser:teaser2027(f,''),locked:x.locked};
  },
  independence(f){
   const lean=f.tenGods.selfSupport.leaning,x=X.independence;
   return {headline:x.headline,sections:[S(x.titles[0],T.INDEP[lean],T.LEAN[lean]+paren(f.tenGods.selfSupport.ratio)),S(x.titles[1],T.INDEP_STEP[f.dayMaster.element],L.dayElement+' '+T.ELEMENT[f.dayMaster.element]),S(x.titles[2],hasSal(f,'yeokma')?x.helpMoving:hasSal(f,'cheoneul')?x.helpNoble:x.helpHabit,salEvidence(f,['yeokma','cheoneul']))],
    teaser:teaser2027(f,''),locked:x.locked};
  },
  vocation(f){
   const fields=['munchang','hwagae','yeokma','cheoneul'].map(k=>hasSal(f,k)).filter(Boolean),x=X.vocation;
   return {headline:x.headline,sections:[S(x.titles[0],T.GOD_WORK[f.tenGods.monthBranchGod],L.monthBranch+' '+BRANCH_CHAR[f._chart.month.b]+' · '+godLabel(f.tenGods.monthBranchGod)),S(x.titles[1],T.DM_WORK[f.dayMaster.stem],dmEv(f)),S(x.titles[2],fields.length?salLines(fields)+' '+x.fieldsTail:x.noFields,salEvidence(f,['munchang','hwagae','yeokma','cheoneul']))],
    teaser:teaser2027(f,''),locked:x.locked};
  },
  'job-change'(f){
   const y=f.annual[0],g=yearGroup(y),x=X['job-change'];
   return {headline:x.headline,sections:[S(x.titles[0],T.JOBFRAME[g],'2027 丁未 · '+godLabel(y.stemGod)+' / '+godLabel(y.branchGod)),S(x.titles[1],stageText(y.stage,'year'),'2027 未 · '+stageName(y.stage)),S(x.titles[2],T.JOB_STANCE[f.tenGods.selfSupport.leaning],leanEv(f))],
    teaser:{title:x.teaserTitle,body:T.YEAR_THEME[g]+samjae(f),evidence:'2027 丁未'},locked:x.locked};
  },
  learning(f){
   const key=groupState(f,'resource'),mc=hasSal(f,'munchang'),x=X.learning;
   return {headline:x.headline,sections:[S(x.titles[0],T.STUDY[key]+(mc?' '+T.STUDY.munchang:''),T.GROUP.resource+' '+groupCount(f,'resource')+' · '+L.hidden+' '+hiddenGroup(f,'resource')+' · '+salEvidence(f,['munchang'])),S(x.titles[1],hasSal(f,'hwagae')?T.SHINSAL_LINE.hwagae+' '+x.canopyTail:stageText(f.stages.day,'study'),salEvidence(f,['hwagae'])),S(x.titles[2],f.elements.excess[0]?T.ELEM_EXCESS[f.elements.excess[0]]:f.elements.missing[0]?T.ELEM_MISSING[f.elements.missing[0]]:T.LEANING[f.tenGods.selfSupport.leaning],elemEv(f))],
    teaser:teaser2027(f,''),locked:x.locked};
  },
  talent(f){
   const hiddenOnly=['peer','output','wealth','power','resource'].filter(g=>groupCount(f,g)===0&&hiddenGroup(f,g)>0),hourG=f.tenGods.hourStemGod,x=X.talent;
   return {headline:x.headline,sections:[S(x.titles[0],hiddenOnly.length?hiddenOnly.map(g=>T.HIDDEN_TALENT[g]).join(' ')+' '+x.hiddenTail:x.visible+' '+T.GROUP_LIFE[f.tenGods.dominantGroup],L.hiddenStems+' '+f.tenGods.hiddenCounts.join('·')),S(x.titles[1],T.DM_CORE[f.dayMaster.stem],dmEv(f)),S(x.titles[2],hourG!=null?x.hour(godLabel(hourG))+' '+T.LATER_LIFE[groupOf(hourG)]:x.noHour,hourG!=null?L.hourStem+' '+godLabel(hourG):L.hourUnknown)],
    teaser:teaser2027(f,''),locked:x.locked};
  },
  leadership(f){
   const t=f.tenGods.groups,key=t.power>=2&&t.peer>=2?'both':t.power>=2?'power':t.peer>=2?'peer':'soft',strong=['yangin','goegang','baekho'].map(k=>hasSal(f,k)).filter(Boolean),x=X.leadership;
   return {headline:x.headline,sections:[S(x.titles[0],T.LEAD[key],T.GROUP.power+' '+t.power+' · '+T.GROUP.peer+' '+t.peer),S(x.titles[1],strong.length?salLines(strong)+' '+x.strongTail:x.noStrong,salEvidence(f,['yangin','goegang','baekho'])),S(x.titles[2],stageText(f.stages.month,'lead'),L.monthBranchStage+' '+stageName(f.stages.month))],
    teaser:teaser2027(f,''),locked:x.locked};
  },
  personality(f){
   const x=X.personality;
   return {headline:x.headline(f.dayMaster.stem),sections:[S(x.titles[0],T.DM_CORE[f.dayMaster.stem],dmEv(f)),S(x.titles[1],T.SEASON_TEXT[f.season]+' '+T.STAGE_LINE[STAGES[f.stages.month]],L.monthBranch+' '+BRANCH_CHAR[f._chart.month.b]+' · '+stageName(f.stages.month)),S(x.titles[2],T.LEANING[f.tenGods.selfSupport.leaning],L.selfRatio+' '+f.tenGods.selfSupport.ratio)],
    teaser:teaser2027(f,''),locked:x.locked};
  },
  purpose(f){
   const g=f.tenGods.dominantGroup,sig=['hwagae','cheoneul'].map(k=>hasSal(f,k)).filter(Boolean),x=X.purpose;
   return {headline:x.headline,sections:[S(x.titles[0],T.GROUP_LIFE[g],L.strongest+' '+T.GROUP[g]),S(x.titles[1],sig.length?salLines(sig)+' '+x.starTail:x.noStar,salEvidence(f,['hwagae','cheoneul'])),S(x.titles[2],T.PURPOSE_LINE[f.dayMaster.element],L.dayElement+' '+T.ELEMENT[f.dayMaster.element])],
    teaser:teaser2027(f,''),locked:x.locked};
  },
  boundaries(f){
   const t=f.tenGods.groups,key=t.peer>=2&&t.power>=2?'both':t.peer>t.power+1?'peerOver':t.power>t.peer+1?'powerOver':'balanced',sens=['wonjin','gwimun'].map(k=>hasSal(f,k)).filter(Boolean),x=X.boundaries;
   return {headline:x.headline,sections:[S(x.titles[0],T.BOUND[key],T.GROUP.peer+' '+t.peer+' · '+T.GROUP.power+' '+t.power),S(x.titles[1],sens.length?salLines(sens)+' '+x.sensTail:x.noSens,salEvidence(f,['wonjin','gwimun'])),S(x.titles[2],hasSal(f,'cheoneul')?x.helpNoble:x.helpFew,salEvidence(f,['cheoneul']))],
    teaser:teaser2027(f,''),locked:x.locked};
  },
  'turning-points'(f){
   const clashes=f.annual.filter(y=>y.hits.some(h=>h.type==='clash')).length,x=X['turning-points'];
   return {headline:x.headline,sections:[S(x.titles[0],clashes>=3?x.many(clashes):x.few(clashes),'2027–2036 · '+T.REL.clash+' '+clashes),S(x.titles[1],T.CHANGE_STYLE[f.tenGods.selfSupport.leaning],leanEv(f)),S(x.titles[2],stageText(f.annual[0].stage,'year')+samjae(f),'2027 · '+stageName(f.annual[0].stage))],
    teaser:teaser2027(f,''),locked:x.locked};
  },
  abroad(f){
   const yearClash=f.relations.some(r=>r.type==='clash'&&r.positions?.includes('year')),key=hasSal(f,'yeokma')?'yeokma':yearClash?'clash':'home',x=X.abroad;
   return {headline:x.headline,sections:[S(x.titles[0],T.ABROAD[key],salEvidence(f,['yeokma'])+(yearClash?' · '+L.yearClash:'')),S(x.titles[1],T.DM_WORK[f.dayMaster.stem],dmEv(f)),S(x.titles[2],T.INDEP[f.tenGods.selfSupport.leaning],leanEv(f))],
    teaser:teaser2027(f,''),locked:x.locked};
  },
  'later-life'(f){
   const h=f._chart.hour,hg=f.tenGods.hourStemGod,x=X['later-life'];
   return {headline:x.headline,sections:[S(x.titles[0],h?x.hour(pillar(h),godLabel(hg),T.GROUP[groupOf(hg)])+' '+T.LATER_LIFE[groupOf(hg)]:x.noHour+' '+T.GROUP_LIFE[f.tenGods.dominantGroup],h?L.hourPillar+' '+pillar(h)+' · '+godLabel(hg):L.hourUnknown),S(x.titles[1],h?stageText(f.stages.hour,'later'):T.LEANING[f.tenGods.selfSupport.leaning],h?L.hourBranchStage+' '+stageName(f.stages.hour):leanEv(f)),S(x.titles[2],f.elements.missing[0]?T.ELEM_MISSING[f.elements.missing[0]]:x.balanced,elemEv(f))],
    teaser:teaser2027(f,''),locked:x.locked};
  },
  annual(f){
   const y=f.annual[0],g=yearGroup(y),x=X.annual,hits=y.hits.map(h=>T.HIT(h.pos,h.type));
   const meet=hits.length?x.hits(T.list(hits))+' '+(y.hits.some(h=>h.type==='clash')?x.clash:y.hits.some(h=>h.type==='harmony')?x.harmony:x.friction):x.quiet;
   return {headline:x.headline(T.GROUP[g]),sections:[S(x.titles[0],T.YEAR_THEME[g],'2027 丁未 · '+L.stem+' '+godLabel(y.stemGod)+' · '+L.branch+' '+godLabel(y.branchGod)),S(x.titles[1],stageText(y.stage,'year'),L.dayMaster+' '+STEM_CHAR[f.dayMaster.stem]+' · 未 · '+stageName(y.stage)),S(x.titles[2],meet+samjae(f),'未: '+(hits.join(T.comma)||L.none)+' · '+L.samjae+T.colon+(T.SAMJAE[f.samjae.phase]||L.none))],
    teaser:{title:x.teaserTitle,body:x.teaser,evidence:'壬寅 – 癸丑'},locked:x.locked};
  },
  decade(f){
   const cur=f.currentDaeun,top=decadeCounts(f),lead=top[0][0],x=X.decade,big=bigYears(f).length;
   return {headline:x.headline,sections:[S(x.titles[0],cur?x.current(pillar(cur.pillar),cur.fromYear,cur.toYear,T.GROUP[groupOf(cur.stemGod)])+' '+T.DAEUN_GROUP[groupOf(cur.stemGod)]:x.noSex(T.GROUP[lead])+' '+T.DECADE_LEAD[lead],cur?L.daeun+' '+pillar(cur.pillar)+' · '+godLabel(cur.stemGod):L.daeunNone),
    S(x.titles[1],x.counts(top.map(([g,n])=>x.count(T.GROUP[g],n)).join(T.comma),T.GROUP[lead])+' '+x.theme[lead],'2027–2036'),
    S(x.titles[2],f.annual.map(y=>y.year+' '+pillar(y.pillar)).join(' · ')+'. '+x.namesTail,'2027–2036')],
    teaser:{title:x.teaserTitle,body:x.teaser(big),evidence:'2027–2036 · '+big},locked:x.locked};
  },
  lifetime(f){
   const d=f.daeun,x=X.lifetime,rising=d?d.filter(v=>RISING.includes(STAGES[v.stage])).length:0;
   return {headline:x.headline,sections:[S(x.titles[0],d?x.flow(d[0].age,pillar(d[0].pillar),rising)+' '+T.LIFE_RISE[Math.min(2,Math.floor(rising/2))]+(f.currentDaeun?' '+x.now(pillar(f.currentDaeun.pillar),f.currentDaeun.fromYear,f.currentDaeun.toYear):''):x.noSex,d?L.daeunStart+' '+d[0].age+' · '+pillar(d[0].pillar):L.daeunNone),S(x.titles[1],T.DM_CORE[f.dayMaster.stem],dmEv(f)),S(x.titles[2],T.GROUP_LIFE[f.tenGods.dominantGroup],L.strongest+' '+T.GROUP[f.tenGods.dominantGroup])],
    teaser:teaser2027(f,''),locked:x.locked};
  }
 };
 // Japanese runs sentences together without spaces; the shared builder joins parts with a space.
 const tidy=T.tight?(v=>v.replace(/([。」』）！？：、])\s+/g,'$1').replace(/\s+([。、）])/g,'$1')):(v=>v);
 const deep=v=>typeof v==='string'?tidy(v):Array.isArray(v)?v.map(deep):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).map(([k,x])=>[k,deep(x)])):v;
 for(const k of Object.keys(FREE)){const build=FREE[k];FREE[k]=(...args)=>deep(build(...args));}
 return {FREE,opening:(...a)=>deep(opening(...a)),portrait:(...a)=>deep(portrait(...a))};
}
