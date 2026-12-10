// P03-A Korean 2027 premium manuscript. Shared traditional evidence, domain-specific language.
import {planAnnual,DOMAINS} from './premium-annual-planner.mjs';
import {STEMS,BRANCHES} from '../v2/saju-core.mjs';
import {josa as J} from './premium-ko-grammar.mjs';
import {MONTH_VOICE,SECONDARY} from './premium-dosa-voice-ko.mjs';
import {MONTH_PRACTICE} from './premium-month-practice-ko.mjs';
const S=(title,body,evidence)=>({title,body,evidence});
const G={peer:'비겁',output:'식상',wealth:'재성',power:'관성',resource:'인성'};
const P={year:'연주',month:'월주',day:'일주',hour:'시주'};
const T={harmony:'육합','stem-harmony':'천간합',clash:'충','stem-clash':'천간충',punishment:'형','self-punishment':'자형',resentment:'원진',harm:'해',break:'파'};
const D={love:'연애와 인연',money:'재물과 경제',work:'직업과 성취',relations:'인간관계',growth:'배움과 자기 성장'};
const E={wood:'목(木)',fire:'화(火)',earth:'토(土)',metal:'금(金)',water:'수(水)'};
const N=['인','묘','진','사','오','미','신','유','술','해','자','축'];
const pillar=p=>STEMS[p.s]+BRANCHES[p.b];
const dates=m=>m.startMs==null?'절기 시작일 미확인':new Date(m.startMs+9*3600000).toISOString().slice(0,10)+'경 시작(한국시간)';
const monthName=c=>N[c.month]+'월('+pillar(c.monthly.pillar)+') · '+dates(c.monthly);
const layer=s=>({month:'월운',year:'세운',decade:'대운'}[s.transit.split(':')[0]]);
const name=(s,chart)=>layer(s)+'과 원국 '+P[s.pos]+'('+pillar(chart[s.pos])+')의 '+T[s.type];
// Each entry contains a distinct scene, check and realistic action, not a fortune guarantee.
const COPY={
 love:{
 peer:['관계에서 나와 상대의 선택권을 구분하는 일이 중심이 됩니다. 가까워지고 싶다는 마음과 혼자 쉬고 싶다는 마음이 동시에 있을 수 있습니다.','연락 빈도와 만남의 방식에 각자가 동의하고 있는지','상대가 원하는 시간을 먼저 묻고 서로 가능한 약속을 하나 정해 보십시오.'],
 output:['마음을 말과 행동으로 표현하는 장면에 주목합니다. 새로운 대화를 시작할 때에도 상대가 편안하게 응답할 여지를 남기는 것이 중요합니다.','즐거운 대화와 상대의 실제 관심을 혼동하고 있지 않은지','부담 없는 질문이나 제안을 한 번 건네고 상대의 답을 그대로 받아들이십시오.'],
 wealth:['애정을 구체적인 배려와 생활의 약속으로 옮기는 해석입니다. 관계를 위해 지출하거나 시간을 내는 일이 서로에게 어떤 의미인지 살필 만합니다.','선물이나 수고에 대한 보답을 사랑의 증거로 요구하고 있지 않은지','둘 다 원하는 만남을 선택하고 과한 비용이나 일방적인 희생을 피하십시오.'],
 power:['신뢰를 만드는 책임과 경계가 관계의 화두입니다. 원하는 관계의 형태를 명확하게 말하되 상대의 기준을 대신 정하지 마십시오.','합의된 약속인지 한쪽만 기대하는 규칙인지','바꾸기 어려운 조건과 협의 가능한 조건을 구분해 이야기하십시오.'],
 resource:['정서적으로 편안한 관계와 회복을 생각해 볼 시기입니다. 이해받고 싶다는 기대가 크다면 필요한 것을 말로 전하는 것이 도움이 됩니다.','친절이나 위로를 연애 의사의 증거로 받아들이고 있지 않은지','자신의 휴식과 일상을 지키고 상대의 의사를 직접 확인하십시오.']},
 money:{
 peer:['다른 사람과 돈을 함께 쓰거나 비교하는 장면에 주목합니다. 소비의 기준이 자신의 필요인지 주변의 기대인지 분리할 필요가 있습니다.','공동 지출과 개인 지출의 경계가 명확한지','공동 비용은 사전에 합의하고 감당 가능한 개인 예산을 기록하십시오.'],
 output:['아이디어와 기술을 실제 결과로 바꾸는 과정에 초점을 둡니다. 수익을 기대하더라도 먼저 만드는 데 드는 시간과 비용을 확인해야 합니다.','새로운 시도의 비용이 예상 수입을 앞서고 있지 않은지','작은 예산 안에서 수요를 검증하고 실제 순수입을 기록하십시오.'],
 wealth:['돈의 유입과 지출을 동시에 살피는 재성의 주제입니다. 매출이나 급여가 늘어나는 것과 실제로 남는 돈이 늘어나는 것은 다릅니다.','고정비와 변동비를 빼고 실제 남는 금액이 얼마인지','한 달의 현금흐름을 정리하고 미리 정한 지출 한도를 지키십시오.'],
 power:['계약과 고정 의무의 관리가 중심입니다. 지불 조건, 납기, 수수료를 제대로 확인해야 예상하지 못한 부담을 줄일 수 있습니다.','약정 조건과 책임 범위를 확인하지 않은 결제가 있는지','서류와 납부 일정을 점검하고 큰 결정은 실제 조건을 비교하십시오.'],
 resource:['금전적 여유와 배움에 쓰는 자원의 균형을 살핍니다. 필요한 준비와 단순한 불안에서 비롯된 지출을 구별하는 것이 중요합니다.','구매나 교육에 쓴 돈이 실제 목표와 연결되는지','예비비와 필수 비용을 먼저 확보한 후 나머지 지출을 검토하십시오.']},
 work:{
 peer:['협업에서 자신의 역할과 다른 사람의 역할을 구별하는 것이 주제입니다. 모든 일을 직접 맡거나 결과를 비교하는 데 에너지를 쓰지 않도록 살피십시오.','결정권과 책임자가 실제로 정해져 있는지','작은 공동 목표 하나에 담당자와 마감을 명확히 정하십시오.'],
 output:['새로운 결과물을 보여 주고 반응을 얻는 과정을 중심으로 읽습니다. 완벽한 준비를 기다리기보다 검증 가능한 형태로 결과를 내는 것이 중요합니다.','업무의 완성 기준과 실제 피드백을 얻을 방법이 있는지','작은 결과물을 제출하고 받은 의견을 다음 작업에 반영하십시오.'],
 wealth:['성과가 실제 가치와 연결되는지를 살피는 흐름입니다. 일을 더 많이 하는 것과 중요한 성과를 내는 것은 다를 수 있습니다.','시간을 많이 쓰는 일이 목표 달성에 실제로 기여하는지','측정할 수 있는 결과 한 가지를 정하고 필요한 자원을 먼저 배분하십시오.'],
 power:['직무의 책임, 규칙, 평가 기준을 정돈하는 관점입니다. 요구받은 일과 자신의 판단으로 할 수 있는 일을 구분하면 불필요한 갈등을 줄일 수 있습니다.','업무 범위와 마감, 평가 기준이 서로 합의되어 있는지','불확실한 요구를 문서로 확인하고 일정에 여유를 두십시오.'],
 resource:['배움과 자료의 축적을 결과로 이어 가는 일이 중심입니다. 준비 자체에 머물지 않고 실제 문제에 적용할 방법을 찾는 것이 중요합니다.','학습 내용이 현재 업무의 어떤 문제를 해결하는지','한 가지 능력을 골라 실제 작업에 적용하고 결과를 기록하십시오.']},
 relations:{
 peer:['친구나 동료와 대등하게 지내는 경계를 살피는 흐름입니다. 친하다는 이유로 각자의 선택이 같아야 한다고 생각할 필요는 없습니다.','부탁을 거절할 권리가 양쪽에 있는지','지금 감당할 수 있는 시간과 역할을 분명하게 말하십시오.'],
 output:['대화와 활동이 관계를 넓히는 장면에 주목합니다. 재미있는 표현과 상대를 불편하게 하는 표현은 같은 것이 아닙니다.','자신의 의도만으로 대화의 결과를 평가하고 있지 않은지','상대의 반응을 듣고 오해가 있다면 구체적으로 설명하십시오.'],
 wealth:['도움과 신뢰가 실제 행동에서 확인되는 관계를 살핍니다. 호의와 의무를 혼동하면 작은 서운함이 쌓일 수 있습니다.','시간이나 금전을 지원할 때 서로 합의했는지','가능한 도움과 어려운 도움을 구분해 솔직히 말하십시오.'],
 power:['사회적 역할과 관계의 책임을 구분하는 관점입니다. 상대를 존중하는 것과 모든 요구를 받아들이는 것은 다릅니다.','관계에서 정한 규칙이 양쪽에 공정하게 적용되는지','갈등이 생긴 규칙의 목적을 확인하고 바꿀 조건을 합의하십시오.'],
 resource:['서로의 이야기를 들어 주는 관계와 개인적인 회복의 균형을 살핍니다. 한 사람에게만 정서적인 부담이 몰리지 않는지가 중요합니다.','상대의 여유를 확인하지 않고 고민을 떠맡기고 있지 않은지','이야기할 시간과 쉴 시간을 먼저 확인하고 필요한 도움을 구체적으로 요청하십시오.']},
 growth:{
 peer:['자기 기준을 다시 정하고 다른 사람과 비교하는 습관을 살핍니다. 자신의 속도로 배워도 충분한 과제가 있는지 생각하십시오.','타인의 목표를 그대로 자신의 목표로 받아들이고 있지 않은지','지난달과 비교해 실제 달라진 행동 하나를 기록하십시오.'],
 output:['생각을 표현하거나 직접 만들어 보는 과정이 중심입니다. 계획이 많아질수록 작게 완료하는 경험이 중요해집니다.','시작한 일 중 끝까지 마친 것이 얼마나 되는지','작은 창작이나 학습 과제 하나를 완성해 결과를 남기십시오.'],
 wealth:['배운 내용을 생활에 적용해 실제 변화를 확인하는 관점입니다. 모든 노력이 금전적 결과로 이어져야 한다는 기준은 내려놓을 수 있습니다.','현재 목표에 필요한 자원과 실제 가용 시간이 맞는지','생활에서 한 가지 반복되는 불편을 고쳐 보고 효과를 확인하십시오.'],
 power:['스스로 지킬 수 있는 규칙과 꾸준한 실행을 생각합니다. 지나치게 엄격한 기준은 쉽게 포기하게 만드는 조건이 될 수 있습니다.','계획이 현재 생활에서 지속 가능한 크기인지','실행할 시간을 정하고 지키지 못한 날에도 다시 시작할 수 있게 설계하십시오.'],
 resource:['배움과 휴식의 기반을 살피는 흐름입니다. 더 많이 배우는 것보다 이미 얻은 지식을 정리하고 회복할 여지를 만드는 것이 중요할 수 있습니다.','휴식 없이 공부나 준비만 이어 가고 있지 않은지','학습 자료를 정리하고 충분히 쉬는 시간을 일정에 넣으십시오.']}
};
const BRIDGE={
 peer:'자율성과 협의',output:'표현과 실제 결과',wealth:'자원과 실행 가능한 약속',power:'기준과 책임',resource:'준비와 회복'
};
const BAL={
 support:'일간 지지 경향상 기반을 확보하는 관점도 참고할 만합니다.',
 'moderate-support':'이미 일간을 돕는 기운이 강하게 읽히므로 기존 기반을 반복하는 것만이 해법은 아닙니다.',
 expression:'일간을 돕는 기운이 강한 편으로 읽혀 이를 실제 활동과 결과로 옮기는 관점도 고려할 만합니다.',
 pace:'일간 지지가 약한 편으로 읽혀 외부 요구를 무리하게 늘리기보다 감당할 범위를 확인할 필요가 있습니다.',
 unresolved:'일간 지지의 기울기만으로 유리한 방향을 정하기 어려우므로 실제 조건을 우선합니다.'
};
const TOPIC_POS={
 love:{year:'가족과 가까운 관계의 기대',month:'일과 만남의 일정',day:'친밀한 관계의 약속',hour:'앞으로 함께할 계획'},
 money:{year:'가족이나 외부의 금전 요청',month:'고정비와 업무 관련 비용',day:'개인 소비와 자원 관리',hour:'장기적인 지출 계획'},
 work:{year:'외부 조직이나 환경의 요구',month:'업무 범위와 마감',day:'개인 목표와 현재 업무',hour:'장기적인 기술과 프로젝트'},
 relations:{year:'가족과 오래된 관계',month:'동료와 사회적인 역할',day:'가까운 사람과의 경계',hour:'미래의 약속과 지원'},
 growth:{year:'성장 환경과 기존 기준',month:'일상에서 반복하는 습관',day:'자신의 판단과 선택',hour:'장기 학습 계획'}
};
function reading(chart,p,ctx,seen=null){
 const [scene,check,action]=COPY[p.domain][p.leading],secondary=p.secondary?BRIDGE[p.secondary]:null;
 const a=p.localCohesion||p.cohesion,b=p.localFriction||p.friction;
 if(!ctx.monthly){
  const links=[a,b].filter(Boolean).map(s=>name(s,chart));
  return scene+' '+(secondary?'올해는 '+secondary+'도 함께 돌아볼 만합니다. ':'')+(links.length?'명식에서 눈여겨본 자리는 '+links.join(', ')+'입니다. ':'')+BAL[p.balance]+' '+action;
 }
 // A year of prose is one manuscript, not 60 independent reports.
 // Repeat facts in the header once, then keep each domain's strongest evidence.
 const key=p.domain+':'+p.leading,choices=MONTH_VOICE[p.domain][p.leading],used=seen.counts.get(key)||0;
 const voice=choices[used%choices.length];seen.counts.set(key,used+1);
 const localA=p.localCohesion,localB=p.localFriction;
 const point=localB||localA;
 let cross='';
 if(localA&&localB)cross=J(name(localA,chart),'과와')+' '+J(name(localB,chart),'이가')+' 함께 놓입니다. '+J(TOPIC_POS[p.domain][localB.pos],'은는')+' 서두르지 말고 조율해 보십시오.';
 else if(point)cross=J(name(point,chart),'은는')+' '+J(TOPIC_POS[p.domain][point.pos],'을를')+' 돌아보게 합니다.';
 const parts=[voice,cross,p.secondary&&p.secondary!==p.leading?SECONDARY[p.secondary]:''];
 // Remove only sentences already delivered verbatim in this chapter. Repeated
 // technical evidence remains in each month's header and explicit domain lens.
 const fresh=parts.filter(Boolean).flatMap(t=>t.split(/(?<=[.!?])\s+/)).filter(t=>{
  if(seen.sentences.has(t))return false;
  seen.sentences.add(t);return true;
 });
 const lens='이 분야에서 살필 결: '+G[p.leading]+(p.secondary?'·'+G[p.secondary]:'')+(point?' / '+name(point,chart):'');
 return [lens,...fresh,MONTH_PRACTICE[p.domain][ctx.month]].join(' ');

}
function summary(chart,ctx){
 const parts=['세운 '+pillar(ctx.annual.pillar)+'('+G[ctx.annual.stemGroup]+'·'+G[ctx.annual.branchGroup]+')'];
 if(ctx.decade)parts.push('대운 '+pillar(ctx.decade.pillar)+'('+G[ctx.decade.stemGroup]+'·'+G[ctx.decade.branchGroup]+')');
 if(ctx.monthly)parts.push('월운 '+pillar(ctx.monthly.pillar)+'('+G[ctx.monthly.stemGroup]+'·'+G[ctx.monthly.branchGroup]+')');
 return parts.join(' · ');
}
function focusWindow(windows,months,chart){
 if(!windows.length)return '해당 조건을 뚜렷하게 충족하는 달이 없어 억지로 선정하지 않았습니다.';
 return windows.slice().sort((a,b)=>a.month-b.month).map(w=>{
  const m=months[w.month],signals=m.signals.filter(s=>s.transit.startsWith('month:'));
  const groups=signals.filter(s=>['harmony','stem-harmony','clash','stem-clash','punishment','self-punishment','resentment','harm','break'].includes(s.type)).map(s=>name(s,chart));
  return monthName(m)+' — '+(groups.length?groups.join(' · '):'직접적인 주요 교차 신호 없음')+(w.mixed?' (합과 마찰이 함께 있음)':'');
 }).join('\n');
}
export function annualChapters(chart,terms=null){
 const p=planAnnual(chart,terms),s=p.model.strength,y=p.year;
 const overview='한 해를 읽을 때 먼저 살피는 것은 그 해의 기운이 당신의 타고난 결에 어떻게 닿는가입니다. 2027년 정미년을 그 눈으로 들여다보겠습니다. '+summary(chart,y)+'입니다. 월령에서 읽는 주요 계열은 '+G[s.seasonalGroup]+'이며 '+(s.ownRootPositions.length?'같은 오행의 통근이 확인된 자리는 '+s.ownRootPositions.map(x=>P[x]).join('·')+'입니다.':'알려진 기둥에서 같은 오행의 통근은 확인되지 않습니다.')+' '+(!s.stable?'출생시간에 따라 일간 지지 경향이 달라질 수 있어 해석을 한쪽으로 확정하지 않습니다.':'일간을 돕는 기운의 기울기를 보되 절대적인 신강·신약 판정으로 사용하지 않습니다.')+'\n\n'+(y.decade?'올해의 흐름은 위 대운의 장기 과제와 함께 해석합니다.':'2027년에 적용되는 대운을 확인할 수 없으므로 세운과 월운 중심으로 읽습니다.')+' 운의 흐름은 길을 비추는 등불과 같으나, 어디로 걸을지는 당신이 정할 일입니다. 이 글은 전통 명리의 풀이이지 미래를 확정하는 예언은 아닙니다.';
 const fields=DOMAINS.map(d=>D[d]+'\n'+reading(chart,y.domains[d],y)).join('\n\n');
 const seen={counts:new Map(),sentences:new Set()};
 const monthly=p.months.map(m=>monthName(m)+'\n'+summary(chart,m)+'\n'+(m.signals.filter(s=>s.transit.startsWith('month:')).map(s=>name(s,chart)).join(' · ')||'이달 원국과의 주요 합·충 등 교차 없음')+'\n\n'+DOMAINS.map(d=>D[d]+'\n'+reading(chart,m.domains[d],m,seen)).join('\n\n')).join('\n\n');
 const windows='좋은 달과 조심할 달은 실제 행운이나 위험의 예측이 아니라, 원국과 월운의 교차 신호에 따라 조율 또는 점검의 주제를 선정한 것입니다. 근거가 부족하면 세 개를 채우지 않습니다.\n\n조율을 살필 달\n'+focusWindow(p.best,p.months,chart)+'\n\n점검을 살필 달\n'+focusWindow(p.caution,p.months,chart)+'\n\n두 종류의 신호가 공존하는 달은 어느 한 방향으로 정하지 마십시오. 계약·투자·관계 결정은 실제 상황을 우선하십시오.';
 const candidates=p.model.balance.elements;
 const colors={wood:'초록·청색, 3·8, 동쪽',fire:'붉은색·주황, 2·7, 남쪽',earth:'노랑·황토색, 5·10, 중앙',metal:'흰색·은색, 4·9, 서쪽',water:'검정·남색, 1·6, 북쪽'};
 const symbols=(candidates.length?'일간 지지 구조를 기준으로 조건부 보완 후보를 읽으면 '+candidates.map(e=>E[e]).join('·')+'입니다. 전통적인 대응 상징은 다음과 같습니다.\n'+candidates.map(e=>E[e]+' — '+colors[e]).join('\n'):'일간 지지 구조만으로 보완할 오행을 확정하기 어려워 개인 행운색이나 숫자를 임의로 지정하지 않습니다.')+'\n\n오행의 색, 숫자, 방향은 전통적 상징이며 실제 성공을 보장하지 않습니다. 조후와 격국 등 추가 판단이 필요한 용신의 확정 결과도 아닙니다.';
 const care='한 해를 잘 보낸다는 것은 모든 것을 이루는 일이 아닐지도 모릅니다. 지금 당신에게 소중한 것 하나를 지키고, 필요한 것 하나를 바꾸는 데서 시작해 보십시오.\n\n'+DOMAINS.map(d=>D[d]+': '+COPY[d][y.domains[d].leading][2]).join('\n')+'\n\n석 달에 한 번쯤 지난 시간을 돌아보십시오. 운을 기다리느라 오늘을 놓치지 않기를 바랍니다.';
 return [
 S('2027년 당신의 명식과 흐름',overview,summary(chart,y)+' · 월령·통근·출생정보 범위'),
 S('2027년 분야별 심층 운세',fields,'세운과 활성 대운의 천간·지지 십성 및 원국 교차'),
 S('2027년 열두 달 풀이',monthly,'2027 입춘~2028 소한 시작 월운 12개 · 월운·세운·대운 · 5개 분야'),
 S('좋은 달 3개, 조심할 달 3개',windows,'월운의 합·충·형·파·해 등 위치별 교차 신호'),
 S('2027년 행운의 색·숫자·방향',symbols,'일간 지지 구조의 조건부 오행 후보 · 용신 미확정'),
 S('2027년 도사의 처방',care,'올해 다섯 분야의 해석 주제 및 실천 방향')
 ];
}
