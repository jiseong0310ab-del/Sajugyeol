// P02-B: four independent Korean compatibility manuscripts.
import {analyzePair} from './premium-interpretation.mjs';
import {prioritizePair} from './premium-planner.mjs';
import {STEMS,BRANCHES,TEN_GODS} from '../v2/saju-core.mjs';
import {josa as J} from './premium-ko-grammar.mjs';
import {socialDepth} from './premium-social-depth-ko.mjs';
const S=(title,body,evidence)=>({title,body,evidence});
const G={peer:'비겁',output:'식상',wealth:'재성',power:'관성',resource:'인성'};
const P={year:'연주',month:'월주',day:'일주',hour:'시주'};
const T={harmony:'육합','stem-harmony':'천간합',clash:'충','stem-clash':'천간충',punishment:'형','self-punishment':'자형',resentment:'원진',harm:'해',break:'파'};
const pillar=p=>STEMS[p.s]+BRANCHES[p.b];
const by=(rows,pos)=>rows.find(r=>r.pos===pos);
const name=(s,a,b)=>'당신의 '+P[s.aPos]+'('+pillar(a[s.aPos])+')와 상대의 '+P[s.bPos]+'('+pillar(b[s.bPos])+') 사이 '+T[s.type];
const ev=(a,b,pos)=>'당신 기준 상대 '+P[pos]+' 천간 '+TEN_GODS[a.stemGod]+'·지지 '+TEN_GODS[a.branchGod]+' / 상대 기준 당신 '+P[pos]+' 천간 '+TEN_GODS[b.stemGod]+'·지지 '+TEN_GODS[b.branchGod];
function setup(a,b,terms){
 const m=analyzePair(a,b,{terms});
 const pair=pos=>[by(m.aReadsB,pos),by(m.bReadsA,pos)];
 const context=key=>{
  const q=prioritizePair(m.signals,key);
  return {good:q.cohesion?name(q.cohesion,a,b):null,bad:q.friction?name(q.friction,a,b):null};
 };
 return {m,day:pair('day'),month:pair('month'),year:pair('year'),hour:pair('hour'),intimacy:context('intimacy'),routine:context('routine'),future:context('future')};
}
const E=(x,fallback)=>[x.good,x.bad].filter(Boolean).join(' · ')||fallback;
const annual=(m,n,fn)=>m.sharedYears.slice(0,n).map(y=>y.year+'년 · '+pillar(y.a.annual.pillar)+'\n당신: '+fn(y.a)+'\n상대: '+fn(y.b)).join('\n\n');
function active(c){return c.decade?' 해당 연도의 '+pillar(c.decade.pillar)+' 대운('+G[c.decade.stemGroup]+')도 참고합니다.':'';}
const F={
 peer:{bond:'서로의 선택을 존중하는 동등한 우정',activity:'함께 목표를 정하되 각자 맡을 몫이 있는 활동',strain:'비교나 경쟁으로 우정의 의미를 재는 습관',repair:'성과 비교를 멈추고 각자 응원받고 싶은 일을 말해 보십시오.'},
 output:{bond:'가벼운 대화와 함께 만드는 새로운 추억',activity:'취미, 창작 또는 서로 새로운 경험을 나누는 모임',strain:'농담이 한쪽의 마음을 다치게 하는 상황',repair:'농담의 의도보다 상대가 어떻게 받아들였는지를 먼저 확인하십시오.'},
 wealth:{bond:'실제로 시간을 내고 약속을 지키는 신뢰',activity:'서로에게 부담 없는 일정이나 비용을 함께 정하는 활동',strain:'도움이나 선물의 가치를 계산하며 서운함을 쌓는 상황',repair:'어려운 부탁은 거절할 수 있다는 원칙을 미리 정하십시오.'},
 power:{bond:'오래 지킬 수 있는 약속과 분명한 경계',activity:'일정과 책임이 명확한 공동 프로젝트',strain:'친구의 선택에 기준을 강요하는 상황',repair:'조언을 원하는지 먼저 묻고 최종 선택은 친구에게 맡기십시오.'},
 resource:{bond:'판단받지 않고 이야기를 나누는 안정감',activity:'서로의 이야기를 충분히 들을 수 있는 편안한 만남',strain:'한 사람에게만 정서적 부담이 쏠리는 상황',repair:'상담할 여유가 있는지 먼저 묻고 서로의 휴식을 보장하십시오.'}
};
export function friendChapters(a,b,terms=null){
 const q=setup(a,b,terms),[d,e]=q.day,[m,n]=q.month,[y,z]=q.year,A=F[d.stemGroup],B=F[e.stemGroup],U=F[m.branchGroup],V=F[n.branchGroup];
 const ed=ev(d,e,'day'),em=ev(m,n,'month'),ey=ev(y,z,'year');
 return [
 S('상대의 눈에 비친 당신','오래 보고 싶은 벗에게는 각자 나름의 이유가 있습니다. 두 명식에서 그 이유를 살펴보겠습니다. 당신의 일간에서 상대를 읽으면 '+TEN_GODS[d.stemGod]+'입니다. '+J(A.bond,'을를')+' 생각하게 합니다. '+(A===B?'상대 쪽에서도 같은 우정의 결이 보입니다.':'상대 쪽의 '+TEN_GODS[e.stemGod]+'에서는 '+J(B.bond,'을를')+' 함께 읽습니다.')+' '+(A===B?'같은 우정의 가치를 중요하게 보더라도 연락과 만남의 빈도가 같다는 뜻은 아닙니다.':'우정을 지키는 방법이 달라도 신뢰의 깊이를 비교할 이유는 없습니다.')+'\n\n친구에게 실제로 고마웠던 행동 하나를 떠올리고 직접 표현해 보십시오. 벗의 속마음은 명식이 아니라 나누는 이야기 속에서 알 수 있습니다.',ed),
 S('함께 있을 때의 즐거움','일상과 사회생활을 보는 월주 비교에서는 당신 쪽 '+TEN_GODS[m.branchGod]+', 상대 쪽 '+TEN_GODS[n.branchGod]+'을 살핍니다. 당신에게는 '+U.activity+', 상대에게는 '+V.activity+'이라는 결을 살펴볼 만합니다.\n\n두 사람이 늘 같은 취미를 가질 필요는 없습니다. 시간과 비용이 감당 가능한 활동을 하나 제안하고 상대가 선택하거나 거절할 여지를 남기십시오. 친구로서 즐거운 기억을 만드는 방식은 실제 만남 속에서 찾아야 합니다.',em),
 S('서로에게 기대도 되는 범위','당신 쪽에는 '+A.strain+', 상대 쪽에는 '+B.strain+'이라는 점검 주제가 있습니다. '+(q.routine.bad?J(q.routine.bad,'은는')+' 부탁이나 약속을 조율하는 과정에 참고할 상징입니다.':'일상 영역의 특정 마찰을 크게 읽을 근거는 부족합니다.')+'\n\n시간, 금전, 감정적인 부탁에는 각자 감당할 범위가 있습니다. 도움을 받지 못했다고 해서 우정 자체를 부정하지 않고, 거절을 존중하는 규칙을 만들어 두십시오.',E(q.routine,ed)),
 S('오래된 우정이 변하는 순간','연주는 성장 환경과 오래된 관계의 배경을 살피는 자리입니다. 당신 기준 '+TEN_GODS[y.stemGod]+'에서는 '+F[y.stemGroup].bond+', 상대 기준 '+TEN_GODS[z.stemGod]+'에서는 '+F[z.stemGroup].bond+'이라는 주제를 비교합니다.\n\n학교를 졸업하거나 직업과 거주지가 달라질 때 연락 방식이 바뀔 수 있습니다. 과거의 빈도를 기준으로 서운함을 판단하기보다 지금의 일정에서 서로 가능한 방식을 다시 정하십시오.',ey),
 S('두 사람이 함께 지나는 2027~2029',annual(q.m,3,c=>G[c.annual.stemGroup]+'·'+G[c.annual.branchGroup]+'의 상징을 '+J(F[c.annual.stemGroup].activity,'으로로')+' 연결해 볼 수 있습니다. '+F[c.annual.branchGroup].repair+active(c)),'양쪽 세운 · 해당 연도의 활성 대운'),
 ...socialDepth('friends',a,b,q.m),
 S('우정을 위한 처방','당신 쪽에서 시도할 조정은 다음과 같습니다. '+A.repair+' 상대와는 다음 방식도 논의하십시오. '+B.repair+'\n\n우정의 목표를 연락의 양으로만 정하지 말고, 서로 편안하게 도움을 주고받는 관계로 정해 보십시오. 불편함이 반복된다면 그 상황에서 어떤 경계가 필요한지 서로의 말을 듣고 직접 판단하십시오.',ed)
 ];
}
const K={
 peer:{learn:'스스로 선택하고 시도할 기회',support:'작은 선택지를 주고 결정의 이유를 듣는 방식',risk:'비교하거나 서열을 정하는 말'},
 output:{learn:'표현하고 직접 만들어 보는 경험',support:'결과뿐 아니라 과정과 질문을 인정하는 방식',risk:'표현을 버릇없음으로만 받아들이는 말'},
 wealth:{learn:'생활 속에서 결과를 확인하는 경험',support:'실제로 해 볼 수 있는 작은 과제를 나누는 방식',risk:'성취나 보상만으로 가치를 재는 말'},
 power:{learn:'예측 가능한 규칙과 책임의 범위',support:'규칙의 목적을 설명하고 지킬 수 있는 기준을 합의하는 방식',risk:'이유 없이 순종을 요구하는 말'},
 resource:{learn:'안정적으로 질문하고 배우는 시간',support:'실패해도 다시 시도할 수 있도록 곁에서 기다리는 방식',risk:'지나친 보호로 선택을 대신하는 행동'}
};
export function familyChapters(a,b,terms=null){
 const q=setup(a,b,terms),[d,e]=q.day,[m,n]=q.month,[y,z]=q.year,A=K[d.branchGroup],B=K[e.branchGroup],U=K[m.stemGroup],V=K[n.stemGroup];
 const ed=ev(d,e,'day'),em=ev(m,n,'month'),ey=ev(y,z,'year');
 return [
 S('서로 다른 세대의 기대','가족이어서 더 가까운 말이 때로는 더 아프게 남기도 합니다. 부모와 자녀의 역할은 명식이 아니라 실제 관계에 따라 읽겠습니다. 당신 기준 상대 일지의 '+TEN_GODS[d.branchGod]+'은 '+A.learn+', 상대 기준 당신 일지의 '+TEN_GODS[e.branchGod]+'은 '+B.learn+'이라는 결로 읽겠습니다.\n\n같은 집에서 생활하더라도 필요한 도움과 독립의 정도는 다를 수 있습니다. 실제 나이와 성장 단계, 각자의 사정을 고려해 도움을 주고받는 방식부터 확인하십시오.',ed),
 S('말을 건네고 듣는 방법','월주의 비교에서 당신 기준 '+TEN_GODS[m.stemGod]+'은 '+U.support+', 상대 기준 '+TEN_GODS[n.stemGod]+'은 '+V.support+'이라는 태도를 돌아볼 만합니다. '+(q.routine.bad?J(q.routine.bad,'은는')+' 일상 규칙과 말의 전달 방식을 돌아볼 상징입니다.':'어떤 일로 다툴지까지 정해져 있는 것은 아닙니다.')+'\n\n먼저 어떤 일 때문에 어려움을 느끼는지 상대가 자기 말로 설명할 기회를 주십시오. 보호자라면 안전에 필요한 규칙과 협의 가능한 규칙을 나누고, 성인 가족이라면 각자의 결정권을 존중하십시오.',E(q.routine,em)+' · '+em),
 S('가족에게 물려받은 기준','연주의 양방향 비교는 당신 쪽 '+TEN_GODS[y.stemGod]+', 상대 쪽 '+TEN_GODS[z.stemGod]+'입니다. 이를 각각 '+K[y.stemGroup].learn+', '+K[z.stemGroup].learn+'이라는 가족 내 기대와 연결해 검토할 수 있습니다.\n\n집안의 전통과 현재의 필요가 다르다면 무엇을 계속 지키고 무엇을 바꿀지 함께 생각하십시오. 가족의 교육 방식이나 과거의 상처를 출생정보만으로 추정하지 않습니다.',ey),
 S('상대가 자라는 해',annual(q.m,4,c=>G[c.annual.stemGroup]+'·'+G[c.annual.branchGroup]+'의 관점에서 '+J(K[c.annual.stemGroup].learn,'을를')+' 중심 주제로 살피고 '+J(K[c.annual.branchGroup].support,'을를')+' 검토합니다.'+active(c))+'\n\n여기서 성장은 시험 성적이나 특정 발달 결과의 예언이 아닙니다. 나이와 환경에 적합한 배움과 지원을 실제 상황에 맞춰 선택하십시오.','양쪽 세운 및 알려진 대운 · 성장 주제'),
 S('세대의 기운 차이','2027년 당신의 세운 천간은 '+G[q.m.sharedYears[0].a.annual.stemGroup]+', 상대의 세운 천간은 '+G[q.m.sharedYears[0].b.annual.stemGroup]+'으로 읽습니다. '+(q.m.sharedYears[0].a.annual.stemGroup===q.m.sharedYears[0].b.annual.stemGroup?'같은 해석 주제가 있더라도 필요한 도움은 나이와 상황에 따라 달라집니다.':'서로 다른 해석 주제는 상대의 우선순위를 직접 물어볼 계기로 사용할 수 있습니다.')+'\n\n같은 나이였을 때 자신이 했던 선택을 상대에게 그대로 적용하지 마십시오. 서로의 실제 환경이 어떻게 다른지부터 확인하는 것이 좋습니다.','2027년 세운 천간의 양방향 십성'),
 ...socialDepth('family',a,b,q.m),
 S('부모와 자녀를 위한 처방','당신 쪽에서 조심할 표현은 '+A.risk+', 상대와의 관계에서 다시 점검할 표현은 '+B.risk+'입니다. '+U.support+'을 작은 대화에서 시도해 보고, 상대에게 실제로 어떤 도움이 필요한지 물으십시오.\n\n사주를 자녀의 성격이나 능력을 고정하는 꼬리표로 사용하지 마십시오. 보호가 필요한 상황이라면 안전과 실제 발달 상태를 우선하고, 성인 자녀와는 서로의 선택을 존중하는 관계를 만들어 가십시오.',ed+' · '+em)
 ];
}
const W={
 peer:{role:'공동 의사결정과 협력',task:'역할 경계 및 의사결정권 명문화',risk:'지분이나 권한을 둘러싼 경쟁'},
 output:{role:'제품 구상과 고객에게 전달하는 표현',task:'실험 범위와 납기 합의',risk:'아이디어 확장에 비해 실행과 검증이 늦어지는 일'},
 wealth:{role:'판매와 비용, 자원 배분',task:'원가·매출·현금흐름 확인',risk:'단기 성과만 보고 장기 비용을 놓치는 일'},
 power:{role:'운영 기준과 계약 책임',task:'계약·결재·규정의 명확화',risk:'결정 절차가 경직되거나 책임을 전가하는 일'},
 resource:{role:'조사와 지식, 업무 지원',task:'자료 검증과 지식 공유 체계',risk:'준비와 검토가 실제 고객 검증을 대신하는 일'}
};
export function businessChapters(a,b,terms=null){
 const q=setup(a,b,terms),[d,e]=q.day,[m,n]=q.month,[y,z]=q.year,A=W[m.stemGroup],B=W[n.stemGroup],U=W[d.branchGroup],V=W[e.branchGroup];
 const ed=ev(d,e,'day'),em=ev(m,n,'month'),ey=ev(y,z,'year');
 return [
 S('사업에서 서로 보완할 역할','일의 자리인 월주부터 보겠습니다. 당신 쪽 '+TEN_GODS[m.stemGod]+'은 '+A.role+', 상대 쪽 '+TEN_GODS[n.stemGod]+'은 '+B.role+'에서 서로의 재주를 살펴볼 수 있습니다. '+(A===B?'겹치는 역할이 있을 때는 실제 역량과 가용 시간을 기준으로 책임자를 정하십시오.':'서로 다른 역할의 상징이 있더라도 실제 경험을 확인하고 적합한 업무를 분담해야 합니다.')+'\n\n각자 잘할 수 있는 일과 하기 어려운 일을 적고, 작은 공동 과제에서 실제 수행 능력을 검증하십시오. 출생정보는 업무 능력이나 성실성을 보증하지 않습니다.',em),
 S('함께 돈이 들어오는 해',annual(q.m,5,c=>G[c.annual.stemGroup]+'·'+G[c.annual.branchGroup]+'의 해석 주제는 '+W[c.annual.stemGroup].role+' 및 '+W[c.annual.branchGroup].role+'입니다. 실제 수익과 관계없이 '+J(W[c.annual.stemGroup].task,'을를')+' 먼저 검토할 시점으로 활용하십시오.'+active(c))+'\n\n이 연표는 매출이나 투자 수익의 예측이 아닙니다. 실제 계약, 수요, 자금 상황을 기준으로 판단하십시오.','2027~2031 양쪽 세운 · 활성 대운'),
 S('동업에서 조심할 자리',(q.routine.bad?J(q.routine.bad,'은는')+' 업무 흐름이나 기준의 차이를 살피는 상징입니다. ':'명식에서 큰 마찰이 보이지 않더라도 계약은 반드시 따로 챙기십시오. ')+(q.routine.good?J(q.routine.good,'은는')+' 조율 가능성에 관한 별도의 신호입니다. ':'')+'당신 쪽에서 점검할 위험은 '+A.risk+', 상대 쪽은 '+B.risk+'입니다.\n\n의사결정이 늦어지는 상황과 손실이 발생하는 상황을 미리 가정하고, 누구에게 어떤 권한과 책임이 있는지 서면으로 정하십시오.',E(q.routine,em)),
 S('돈과 권한을 나누는 계약','일지의 양방향 비교에서 '+G[d.branchGroup]+'과 '+G[e.branchGroup]+'이라는 상징을 바탕으로 '+U.task+', '+V.task+'이라는 점검 항목을 제안합니다.\n\n출자액, 지분, 보수, 비용 승인 한도, 지식재산권, 탈퇴 및 손실 부담을 실제 자료에 근거해 합의하십시오. 구두 약속이나 궁합 결과는 계약의 대체물이 아니며, 필요하면 전문적인 계약 검토를 받으십시오.',ed),
 S('업무 갈등과 외부 이해관계','연주의 비교에서 당신 기준 '+TEN_GODS[y.stemGod]+', 상대 기준 '+TEN_GODS[z.stemGod]+'이라는 상징을 확인합니다. 외부 이해관계와 업무 배경을 검토할 때 '+W[y.stemGroup].task+' 및 '+W[z.stemGroup].task+'에 주목할 수 있습니다.\n\n가족이나 친구 관계가 업무 판단에 영향을 미치는 경우 이해관계를 공개하고, 고객이나 직원에게 영향을 주는 결정은 정해진 절차를 따르십시오. 문제를 사람의 타고난 운으로 돌리지 말고 기록과 실제 결과로 해결하십시오.',ey),
 ...socialDepth('business-partner',a,b,q.m),
 S('파트너십을 위한 처방','첫 단계는 '+J(A.task,'을를')+' 맡을 사람과 '+J(B.task,'을를')+' 맡을 사람을 정하는 것입니다. 둘째 단계는 소규모 검증 과제와 종료 기준을 합의하는 것입니다. 셋째 단계는 실제 고객 반응과 지출을 검토하는 회의를 여는 것입니다.\n\n누구에게 유리한 사업운인지보다 책임과 위험을 감당할 수 있는 구조인지를 우선하십시오. 궁합을 근거로 투자하거나 상대의 신용을 보증하지 마십시오.',em)
 ];
}
const L={
 peer:{theme:'자율성을 지키며 함께 선택하는 일',project:'각자의 목표와 공동 목표의 구분'},
 output:{theme:'표현과 경험의 폭을 넓히는 일',project:'함께 배울 활동과 개인적인 창작 시간'},
 wealth:{theme:'생활 기반을 구체적으로 다지는 일',project:'주거와 비용, 필요한 자원의 현실적인 계획'},
 power:{theme:'장기적인 약속과 책임을 정리하는 일',project:'가족 및 사회적 역할에 관한 합의'},
 resource:{theme:'회복하고 배우며 서로의 기반을 돕는 일',project:'휴식과 배움, 돌봄을 위한 시간'}
};
export function twoLivesChapters(a,b,terms=null){
 const q=setup(a,b,terms),[d,e]=q.day,[m,n]=q.month,A=L[d.stemGroup],B=L[e.stemGroup],U=L[m.branchGroup],V=L[n.branchGroup];
 const ed=ev(d,e,'day'),em=ev(m,n,'month');
 const decade=(side,who)=>{
  const first=side.annual[0].decade;
  if(!first)return who+': 알려진 정보만으로 현재 대운을 확정할 수 없습니다. 대운의 시작 시기나 방향을 추정하지 않습니다.';
  const transitions=side.annual.filter((x,i,all)=>i===0||x.decade?.fromYear!==all[i-1].decade?.fromYear).filter(x=>x.decade);
  return who+': '+transitions.map(x=>x.decade.fromYear+'~'+x.decade.toYear+'년 '+pillar(x.decade.pillar)+' 대운 — '+L[x.decade.stemGroup].theme).join(' / ');
 };
 return [
 S('두 사람이 함께 그리는 인생','함께 갈 길을 생각할 때 먼저 각자의 뜻을 살피는 것이 순서입니다. 당신 기준 '+TEN_GODS[d.stemGod]+'은 '+A.theme+', 상대 기준 '+TEN_GODS[e.stemGod]+'은 '+B.theme+'이라는 주제를 제공합니다. '+(A===B?'공통된 방향이 있어도 각자의 속도와 현실 조건은 다를 수 있습니다.':'같은 시기에 서로 다른 목표를 중요하게 여길 수 있으므로 한쪽이 다른 쪽의 삶을 대신 계획하지 않는 것이 중요합니다.')+'\n\n앞으로의 삶에서 혼자 이루고 싶은 목표와 함께 이루고 싶은 목표를 각각 적으십시오. 두 사람의 관계 유형이나 결말은 명식으로 확정할 수 없습니다.',ed),
 S('두 사람의 대운 지도',decade(q.m.left,'당신')+'\n'+decade(q.m.right,'상대')+'\n\n대운은 전통적으로 긴 시간의 주제를 읽는 틀입니다. 두 명식의 대운이 같은 시기에 바뀌는지, 서로 다른 과제에 놓이는지를 살피되 실제 사건과 성공 시점을 확정하지 않습니다. 알려진 대운이 없으면 연도별 세운을 참고할 수 있습니다.','두 명식의 대운 시작·종료 연도 · 계산 가능 여부'),
 S('같은 길에서 각자의 속도','월지 비교에서 당신 쪽 '+TEN_GODS[m.branchGod]+'은 '+U.project+', 상대 쪽 '+TEN_GODS[n.branchGod]+'은 '+V.project+'라는 생활 과제를 제시합니다. '+(q.future.good?J(q.future.good,'은는')+' 미래의 목표를 조율하는 상징입니다. ':'미래 영역에 주요 합이 뚜렷하지 않아 실제 합의가 더욱 중요합니다. ')+(q.future.bad?J(q.future.bad,'은는')+' 우선순위가 다를 가능성을 별도로 검토할 근거입니다. ':'')+'\n\n한 사람이 먼저 변화를 원하는 경우 상대에게 선택할 시간을 주십시오. 삶의 중요한 결정을 함께하는 것과 각자의 선택권을 포기하는 것은 다릅니다.',E(q.future,em)),
 S('함께 지나는 10년',annual(q.m,10,c=>G[c.annual.stemGroup]+'·'+G[c.annual.branchGroup]+'의 흐름을 '+J(L[c.annual.stemGroup].theme,'으로로')+' 읽고, '+J(L[c.annual.branchGroup].project,'을를')+' 별도의 현실 과제로 검토합니다.'+active(c)),'2027~2036 두 명식의 세운 및 활성 대운'),
 S('서로의 변화에 적응하는 약속','당신이 생활에서 살필 과제는 '+U.project+', 상대 쪽은 '+V.project+'입니다. '+(q.intimacy.bad?J(q.intimacy.bad,'은는')+' 가까운 관계에서 기대를 조정할 때 참고할 신호입니다. ':'가까운 관계의 특정 마찰을 정할 근거는 부족합니다.')+'\n\n큰 변화가 생기면 지금 당장 필요한 지원과 앞으로 함께 정해야 할 일을 구분하십시오. 정기적으로 계획을 다시 검토하면서 한 사람에게만 희생을 기대하고 있지 않은지 확인하십시오.',E(q.intimacy,ed)),
 ...socialDepth('two-lives',a,b,q.m),
 S('두 사람을 위한 처방','함께 살아가는 시간이 길어질수록 중요한 것은 약속을 고정하는 능력보다 변화에 맞춰 다시 합의하는 능력입니다. 당신 쪽의 '+J(A.theme,'을를')+' 잊지 않고 상대 쪽의 '+J(B.theme,'을를')+' 함께 존중할 방법을 찾아보십시오.\n\n올해에는 공동 목표 하나와 개인 목표 하나를 각각 정하고, 세 달마다 실제 여건에 맞게 고치십시오. 앞날은 이미 쓰인 책이 아닙니다. 두 사람에게 남은 페이지는 함께 살아가며 채울 몫입니다.',ed+' · '+em)
 ];
}
