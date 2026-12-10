// P02-A: distinct editorial models for dating, marriage and unreciprocated interest.
// All chart claims are symbolic readings, not statements of observed behavior.
import {analyzePair} from './premium-interpretation.mjs';
import {prioritizePair} from './premium-planner.mjs';
import {josa as J} from './premium-ko-grammar.mjs';
import {marriageDepth,crushDepth} from './premium-romance-depth-ko.mjs';
import {STEMS,BRANCHES,TEN_GODS} from '../v2/saju-core.mjs';
const S=(title,body,evidence)=>({title,body,evidence});
const G={peer:'비겁',output:'식상',wealth:'재성',power:'관성',resource:'인성'};
const P={year:'연주',month:'월주',day:'일주',hour:'시주'};
const T={harmony:'육합','stem-harmony':'천간합',clash:'충','stem-clash':'천간충',punishment:'형','self-punishment':'자형',resentment:'원진',harm:'해',break:'파'};
const pillar=p=>STEMS[p.s]+BRANCHES[p.b];
const named=(s,a,b)=>'당신의 '+P[s.aPos]+'('+pillar(a[s.aPos])+')와 상대의 '+P[s.bPos]+'('+pillar(b[s.bPos])+') 사이 '+T[s.type];
const by=(rows,pos)=>rows.find(x=>x.pos===pos);
const facts=(x,y,pos)=>'당신 기준 상대 '+P[pos]+' 천간 '+TEN_GODS[x.stemGod]+'·지지 정기 '+TEN_GODS[x.branchGod]+' / 상대 기준 당신 '+P[pos]+' 천간 '+TEN_GODS[y.stemGod]+'·지지 정기 '+TEN_GODS[y.branchGod];
const M={
 peer:{home:'각자의 자유와 대등한 결정권',money:'개인 지출의 자율성',work:'누가 정했는지보다 양쪽의 동의 여부',family:'원가족의 요구를 둘이 함께 검토하는 경계',repair:'각자 의견을 적고 공동 안건을 하나만 정하십시오.'},
 output:{home:'활기 있는 대화와 함께 즐길 수 있는 시간',money:'경험과 취미에 사용하는 비용',work:'일상에서 원하는 방식으로 기여할 여지',family:'가족 모임에서 자연스럽게 표현할 자유',repair:'부탁과 불평을 구별하고 한 번에 한 가지 행동만 요청하십시오.'},
 wealth:{home:'예측 가능한 생활과 손에 잡히는 배려',money:'저축 목표와 생활비의 실제 배분',work:'집안일의 분량과 완료 여부',family:'부모 지원이나 경조사 비용의 범위',repair:'기대하는 행동을 숫자나 일정으로 구체화하십시오.'},
 power:{home:'서로 책임지는 약속과 일관된 기준',money:'고정 지출과 공동 책임의 명확성',work:'담당자와 결정 권한의 구분',family:'부부의 결정과 가족의 역할을 구분하는 원칙',repair:'규칙을 강요하기 전에 왜 필요한지 설명하고 수정 시점을 합의하십시오.'},
 resource:{home:'쉴 수 있는 공간과 정서적인 안전',money:'예상하지 못한 상황에 대비한 여유',work:'눈에 띄지 않는 준비와 돌봄 노동',family:'가족의 기대에서 잠시 떨어져 회복하는 시간',repair:'도움을 요청할 때 필요한 시간과 행동을 직접 말하십시오.'}
};
const C={
 peer:{draw:'비슷한 기준과 독립적인 태도에 눈길이 가는 모습',ask:'공통의 관심사를 가볍게 묻는 대화',trap:'자존심 때문에 거절을 경쟁처럼 받아들이는 일',check:'상대도 먼저 대화를 시작하거나 시간을 제안하는지'},
 output:{draw:'대화를 넓히고 새로운 모습을 표현하게 하는 모습',ask:'함께 이야기할 만한 가벼운 주제나 취미',trap:'대화의 재미를 호감의 증거로 과대 해석하는 일',check:'상대도 질문하고 이야기를 이어 가는지'},
 wealth:{draw:'구체적인 행동과 현실적인 매력에 관심이 모이는 모습',ask:'부담 없이 거절할 수 있는 짧은 만남 제안',trap:'선물이나 도움에 대한 보답을 애정으로 요구하는 일',check:'도움이나 선물과 무관하게 만나고 싶다고 표현하는지'},
 power:{draw:'분명한 태도와 신뢰할 만한 기준에 주목하는 모습',ask:'서로의 일정에 맞는 명확하고 작은 제안',trap:'상대의 예의나 책임감을 개인적인 관심으로 오해하는 일',check:'의무가 없는 상황에서도 시간을 내고 싶어 하는지'},
 resource:{draw:'이해받고 편안해지고 싶은 마음이 움직이는 모습',ask:'상대가 편하게 답할 수 있는 일상적인 안부',trap:'친절을 특별한 관계의 약속으로 해석하는 일',check:'상대가 자발적으로 개인적인 이야기를 나누려 하는지'}
};
const CONFLICT={
 clash:'서로 다른 일정이나 방식이 동시에 요구되는 상황',
 'stem-clash':'말로 정한 기준이 서로 엇갈리는 상황',
 punishment:'상대를 고쳐 주려는 요구가 반복되는 상황',
 'self-punishment':'이미 합의한 문제를 다시 되풀이하는 상황',
 resentment:'말하지 않은 기대가 서운함으로 돌아오는 상황',
 harm:'배려의 의도가 다르게 전달되는 상황',
 break:'작은 약속이 조금씩 어긋나는 상황'
};
function selected(model,context,a,b){
 const p=prioritizePair(model.signals,context);
 return {positive:p.cohesion?named(p.cohesion,a,b):null,negative:p.friction?named(p.friction,a,b):null,scene:p.friction?CONFLICT[p.friction.type]:null};
}
function priorityEvidence(x,fallback){return [x.positive,x.negative].filter(Boolean).join(' · ')||fallback;}
function marriageYear(c){
 const x=M[c.annual.stemGroup],y=M[c.annual.branchGroup];
 const issues=x===y?'같은 주제를 실제 생활에서 어떻게 실행할지 점검하십시오.':J(x.money,'을를')+' 검토하면서 '+y.work+'도 빠뜨리지 마십시오.';
 const day=c.signals.filter(s=>s.pos==='day'&&s.transit.startsWith('year:')).map(s=>T[s.type]).filter(Boolean);
 return G[c.annual.stemGroup]+'·'+G[c.annual.branchGroup]+' 흐름: '+issues+(c.decade?' 현재 해당 연도의 '+pillar(c.decade.pillar)+' 대운에서는 '+M[c.decade.stemGroup].home+'이라는 장기 과제도 함께 살핍니다.':'')+(day.length?' 세운과 일주의 '+[...new Set(day)].join('·')+'은 부부의 약속을 검토할 상징적 근거입니다.':'');
}
export function marriageChapters(a,b,terms=null){
 const model=analyzePair(a,b,{terms});
 const d=by(model.aReadsB,'day'),e=by(model.bReadsA,'day'),m=by(model.aReadsB,'month'),n=by(model.bReadsA,'month'),f=by(model.aReadsB,'year'),g=by(model.bReadsA,'year');
 const A=M[d.branchGroup],B=M[e.branchGroup],U=M[m.stemGroup],V=M[n.stemGroup];
 const r=selected(model,'routine',a,b),future=selected(model,'future',a,b);
 const evidenceD=facts(d,e,'day'),evidenceM=facts(m,n,'month'),evidenceY=facts(f,g,'year');
 const known=model.left.coverage.hourKnown&&model.right.coverage.hourKnown;
 return [
 S('두 사람의 결혼 주제','결혼의 밀서는 설렘보다 함께 살아가는 방식을 읽습니다. 상대 일지를 당신의 일간에서 보면 '+TEN_GODS[d.branchGod]+'입니다. '+J(A.home,'을를')+' 먼저 떠올려 봅니다. '+(A===B?'반대 방향에서도 같은 생활의 결이 보입니다. ':'상대 쪽에서 읽는 당신의 일지는 '+TEN_GODS[e.branchGod]+'이니 '+J(B.home,'을를')+' 함께 헤아려야겠습니다. ')+''+(A===B?'비슷한 생활상을 기대할 가능성을 살피되 누가 먼저 그 환경을 만들 것인지 의논하십시오.':'서로 다른 기준을 한쪽의 사랑 부족으로 해석하지 않는 것이 중요합니다.')+'\n\n결혼 전에 각각 가장 편안했던 하루를 구체적으로 설명해 보십시오. 일어나고 쉬는 시간, 말하는 양, 혼자 있는 시간이 실제로 맞는지 확인하는 것이 이 장의 목적입니다.',evidenceD),
 S('생활비와 재정의 약속','돈을 쓰는 방식은 사랑을 표현하는 방식과 다를 수 있습니다. 당신에게는 '+A.money+', 상대에게는 '+J(B.money,'을를')+' 확인하는 대화가 필요해 보입니다. 월주 관점에서는 '+(U===V?U.work:J(U.work,'과와')+' '+V.work)+'도 함께 읽습니다.\n\n공동생활을 시작하기 전에 필수 생활비, 개인 자유 지출, 공동 저축, 가족 지원을 네 항목으로 나누어 각자의 기준을 적어 보십시오. 소득이나 자산을 명식으로 추정하지 말고 실제 자료와 상호 동의를 기준으로 결정해야 합니다. 한 사람에게만 재정 책임이 몰리는지도 확인하십시오.',evidenceD+' · '+evidenceM),
 S('가사와 보이지 않는 책임','월주는 사회와 일상 리듬을 상징하는 자리입니다. 당신의 월주 비교는 '+TEN_GODS[m.stemGod]+'에 해당하여 '+J(U.work,'을를')+', 상대의 비교는 '+TEN_GODS[n.stemGod]+'에 해당하여 '+J(V.work,'을를')+' 살피는 관점을 제공합니다. '+(r.negative?r.negative+'은 '+r.scene+'을 검토할 근거입니다.':'일상에 특정 마찰이 두드러지지 않아도 역할 분담은 필요합니다.')+'\n\n청소나 요리뿐 아니라 장보기 계획, 일정 조율, 가족 연락처럼 실제로 시간을 쓰는 일까지 목록으로 만드십시오. 담당자와 완료 기준을 함께 정하고, 일주일 뒤 불균형이 있었는지 다시 확인하는 방식이 좋습니다.',priorityEvidence(r,evidenceM)+' · '+evidenceM),
 S('두 집안과 부부의 경계','가족 관계는 두 사람만의 기준으로 해결되지 않는 상황도 만듭니다. 연주를 양방향으로 비교하면 당신 쪽 '+G[f.stemGroup]+'에서는 '+M[f.stemGroup].family+'을, 상대 쪽 '+G[g.stemGroup]+'에서는 '+M[g.stemGroup].family+'을 생각해 볼 수 있습니다.\n\n명절 방문, 가족 행사, 부모 지원에 대한 기대를 결혼 전에 직접 묻고 공통 원칙을 정하십시오. 서로의 가족을 평가하는 대신 부부가 직접 결정할 범위와 외부 도움을 요청할 범위를 구분하는 것이 핵심입니다.',evidenceY),
 S('다툼이 생활의 규칙으로 굳기 전에',(r.positive?'생활 영역의 '+r.positive+'은 서로의 방식을 조율하는 상징으로 읽습니다. ':'생활 영역에서는 직접적인 합보다 실제 협의 과정에 주목할 필요가 있습니다. ')+(r.negative?'동시에 '+r.negative+'이 있어 '+r.scene+'을 별도로 다뤄야 합니다. ':'뚜렷한 교차 마찰이 적다고 해도 갈등이 없는 것은 아닙니다. ')+'\n\n당신이 먼저 시도할 조정: '+U.repair+' 상대에게 제안할 조정: '+V.repair+' 다툼을 멈출 때는 다음 대화 시간을 합의하고, 상대가 쉬고 싶다는 요청을 존중하십시오. 두 사람의 길은 결국 두 사람이 함께 만들어 가는 것입니다.',priorityEvidence(r,evidenceM)),
 S('주거와 장기 계획',(known?'두 명식의 시주까지 포함하여 미래의 구상을 살핍니다. ':'두 사람 모두의 시주가 확인된 것은 아니므로 미래 계획의 해석 범위를 알려진 기둥에 한정합니다. ')+(future.positive?future.positive+'은 장기적인 목표를 공유하는 관점에서 검토합니다. ':'미래 영역에 직접적인 합이 뚜렷하지 않아 공통 목표는 실제 합의에 더 의존합니다. ')+(future.negative?future.negative+'은 '+future.scene+'을 점검할 근거입니다. ':'특정 미래 갈등을 정할 근거는 부족합니다.')+'\n\n주거지, 커리어 이동, 돌봄과 자녀 여부에 대한 의견을 각각 기록하십시오. 바뀔 수 있는 계획과 바꾸기 어려운 조건을 분리하고, 한쪽이 원하는 미래를 두 사람 모두의 의사로 간주하지 마십시오.',priorityEvidence(future,'확인된 기둥의 미래 영역 교차 비교')),
 S('부부의 2027~2031',model.sharedYears.slice(0,5).map(q=>q.year+'년 · '+pillar(q.a.annual.pillar)+'\n당신: '+marriageYear(q.a)+'\n상대: '+marriageYear(q.b)).join('\n\n'),'두 명식의 연도별 십성 · 활성 대운 · 일주 교차 관계'),
 ...marriageDepth(a,b,model),
 S('부부를 위한 처방','당신에게 필요한 생활의 기준은 '+A.home+', 상대 쪽에서 살필 기준은 '+B.home+'입니다. 한 달 동안 두 사람이 함께 정할 결정 하나와 각자가 자율적으로 정할 결정 하나를 구분해 보십시오. '+U.repair+' '+V.repair+'\n\n감정서의 상징을 이유로 결혼을 서두르거나 포기하지 마십시오. 합의가 어려운 문제는 충분히 논의하고, 강압이나 폭력이 있다면 운세보다 안전과 도움을 우선하십시오.',evidenceD+' · '+evidenceM)
 ];
}
function expressionMonth(q){
 const a=q.a.monthly,b=q.b.monthly, own=q.a.signals.filter(s=>s.transit.startsWith('month:')&&s.pos==='day'), other=q.b.signals.filter(s=>s.transit.startsWith('month:')&&s.pos==='day');
 const both=own.some(s=>s.type==='harmony')&&other.some(s=>s.type==='harmony');
 return {index:q.month,month:a,other:b,own,otherSignals:other,score:(a.stemGroup==='output'?2:0)+(a.branchGroup==='output'?1:0)+(own.some(s=>s.type==='harmony')?2:0)+(both?1:0)-(own.some(s=>s.type==='clash')?2:0)};
}
const monthName=m=>BRANCHES[m.pillar.b]+'월('+pillar(m.pillar)+')'+(m.startMs?' · '+new Date(m.startMs+9*3600000).toISOString().slice(0,10)+'경':'');
export function crushChapters(a,b,terms=null){
 const model=analyzePair(a,b,{terms}),d=by(model.aReadsB,'day'),e=by(model.bReadsA,'day'),m=by(model.aReadsB,'month'),n=by(model.bReadsA,'month');
 const A=C[d.stemGroup],B=C[e.stemGroup],Ai=C[d.branchGroup],r=selected(model,'intimacy',a,b);
 const evidenceD=facts(d,e,'day'),evidenceM=facts(m,n,'month');
 const months=model.sharedMonths.map(expressionMonth),ranked=months.filter(x=>x.score>0).sort((x,y)=>y.score-x.score||x.index-y.index).slice(0,3).sort((x,y)=>x.index-y.index);
 const windows=ranked.map(x=>monthName(x.month)+'\n당신의 월운은 '+G[x.month.stemGroup]+'·'+G[x.month.branchGroup]+'으로 읽습니다. '+J(C[x.month.stemGroup].ask,'을를')+' 생각해 볼 수 있습니다. '+(x.own.length?'월운과 당신 일주의 '+[...new Set(x.own.map(s=>T[s.type]))].join('·')+'을 참고합니다. ':'일주 교차의 두드러진 신호는 적습니다. ')+(x.otherSignals.length?'상대의 월운에도 일주 교차 신호가 있지만 그것은 상대의 호감이나 응답을 뜻하지 않습니다.':'상대의 실제 일정과 의사가 가장 중요한 조건입니다.')).join('\n\n');
 return [
 S('상대의 눈에 비친 당신','짝사랑에서 궁금한 상대의 시선은 명식만으로 확인할 수 없습니다. 다만 서로의 일간을 비교하면 당신 쪽에는 '+TEN_GODS[d.stemGod]+'이 놓여 '+J(A.draw,'을를')+' 읽고, 상대 쪽에는 '+TEN_GODS[e.stemGod]+'이 놓여 '+B.draw+'으로도 읽어 볼 수 있습니다.\n\n그 관점은 상대가 현재 당신을 좋아한다는 증거가 아닙니다. 실제 대화에서 '+B.check+' 자연스럽게 살피십시오. 반응을 끌어내려고 시험하거나 압박할 필요는 없습니다.',evidenceD),
 S('내 마음이 먼저 움직인 이유','당신이 상대의 어떤 모습을 특별하게 여기는지 살펴봅니다. 일간 비교의 '+G[d.stemGroup]+'은 '+J(A.draw,'을를')+', 일지 정기의 '+G[d.branchGroup]+'은 '+J(Ai.draw,'을를')+' 주제로 삼습니다. '+(A===Ai?'겉으로 끌리는 이유와 더 가까워지고 싶은 이유가 비슷한 주제를 가질 수 있습니다.':'첫인상에서 느낀 매력과 더 가까워졌을 때 기대하는 모습은 다를 수 있습니다.')+'\n\n상대에게 직접 확인한 사실과 내가 상상하는 모습을 따로 적어 보십시오. 기대가 사실보다 커지고 있다면 새로운 증거를 찾으려 애쓰기보다 일상적인 만남 속에서 천천히 알아가는 편이 좋습니다.',evidenceD),
 S('편한 접점과 오해하기 쉬운 순간',(r.positive?r.positive+'은 두 명식에서 접점을 생각해 볼 상징입니다. ':'명식의 직접적인 합이 두드러지지 않아도 공통 관심사는 실제로 발견할 수 있습니다. ')+(r.negative?r.negative+'은 '+r.scene+'에서 의미를 오해하지 않도록 돌아볼 근거입니다. ':'뚜렷한 교차 마찰이 적다는 것이 마음의 일치를 보장하지는 않습니다. ')+'당신의 경우 특히 '+J(A.trap,'을를')+' 구별할 만합니다.\n\n상대가 편안하게 대화하는 것과 연애를 원하는 것은 서로 다른 일입니다. 상대의 표정이나 메시지 하나만으로 결론 내리지 않고, 자발적이고 지속적인 의사 표현을 존중하십시오.',priorityEvidence(r,evidenceD)),
 S('부담 없이 마음을 전하는 방법','월주 비교에서는 당신 쪽 '+TEN_GODS[m.stemGod]+'과 상대 쪽 '+TEN_GODS[n.stemGod]+'을 읽습니다. 당신의 접근 방식은 '+J(C[m.stemGroup].ask,'을를')+' 출발점으로 생각할 수 있고, 상대에게는 '+C[n.stemGroup].ask+'처럼 선택권이 남아 있는 방식이 적절한지 직접 확인할 수 있습니다.\n\n한 번의 제안에 충분히 답할 시간을 주십시오. 거절하거나 답하지 않으면 같은 요청을 반복하지 않습니다. 바쁜 이유를 추측하거나 질투를 유도할 필요도 없습니다. 관계는 상대가 동의할 때에만 다음 단계로 이어질 수 있습니다.',evidenceM),
 S('2027년 마음을 전하기 좋은 달',(windows?'다음 달들은 당신의 표현과 일주 교차를 중심으로 뽑은 전통적 해석 후보입니다. 상대가 수락할 확률이나 고백 성공일이 아닙니다.\n\n'+windows:'표현과 일주 교차 조건이 뚜렷한 달을 선정할 근거가 부족합니다. 날짜를 기다리기보다 상대가 편안하게 이야기할 수 있는 실제 상황에 맞추십시오.')+'\n\n절기 기준 월운은 달력의 매월 1일과 다릅니다. 어느 달이든 상대가 원하지 않는 접근은 하지 마십시오.','2027 절기 월운 · 당신의 식상 및 양쪽 일주 교차'),
 S('관계를 이어 갈지 판단하는 현실 기준','당신 쪽에서 특히 살펴볼 점은 '+A.trap+'입니다. 상대에게서 확인해야 할 행동은 '+B.check+'입니다. 이것은 상대의 명식으로 실제 행동을 예언하는 것이 아니라 마음을 짐작하는 대신 실제로 살필 수 있는 태도입니다.\n\n서로 관심이 있고 약속을 함께 정한다면 관계를 알아갈 여지가 있습니다. 명확한 거절, 불편하다는 표현, 답을 원하지 않는 태도는 그대로 존중하십시오. 혼자만 노력해야 이어지는 관계라면 자신이 원하는 관계의 형태도 다시 생각해 보십시오.',evidenceD),
 ...crushDepth(a,b,model),
 S('짝사랑을 위한 처방','마음을 표현하는 용기와 상대의 선택을 받아들이는 태도는 함께 필요합니다. 당신에게 어울릴 수 있는 출발점은 '+A.ask+'이며 마음이 급해질 때에는 '+J(A.trap,'을를')+' 조심하십시오.\n\n결과와 무관하게 당신의 가치는 달라지지 않습니다. 관심을 전하고 상대의 답을 존중한 뒤에는 자신의 일상으로 돌아가십시오. 이 감정서는 상대의 실제 감정이나 앞으로의 관계를 확정하지 않습니다.',evidenceD)
 ];
}
const R={
 peer:{stress:'의견을 존중받지 못한다고 느끼는 상황',repair:'서로의 제안을 같은 조건에서 검토하고 결정할 시간을 나누는 방식',affection:'함께 선택할 자유'},
 output:{stress:'말을 꺼냈는데 평가받거나 반응을 얻지 못하는 상황',repair:'감정을 요약해 되돌려 준 뒤 해결책을 의논하는 방식',affection:'마음을 표현하고 반응을 나누는 시간'},
 wealth:{stress:'약속이 실행되지 않거나 일방적으로 애쓰는 상황',repair:'작고 현실적인 약속을 정해 지키는 방식',affection:'기억하고 실천하는 배려'},
 power:{stress:'합의된 기준이 일방적으로 바뀌는 상황',repair:'바뀐 조건을 설명하고 서로 지킬 수 있는 약속으로 고치는 방식',affection:'신뢰할 수 있는 일관성'},
 resource:{stress:'혼자 회복할 시간이 없거나 이해받지 못하는 상황',repair:'쉴 시간을 합의하고 필요한 도움을 직접 요청하는 방식',affection:'판단하지 않고 들어 주는 태도'}
};
export function datingExtraChapters(a,b,model){
 const d=by(model.aReadsB,'day'),e=by(model.bReadsA,'day'),m=by(model.aReadsB,'month'),n=by(model.bReadsA,'month');
 const A=R[d.branchGroup],B=R[e.branchGroup],U=R[m.branchGroup],V=R[n.branchGroup];
 const r=selected(model,'intimacy',a,b);
 const months=model.sharedMonths.map(q=>{
  const x=q.a.monthly,y=q.b.monthly,aa=R[x.branchGroup],bb=R[y.branchGroup];
  const ac=q.a.signals.filter(s=>s.pos==='day'&&s.transit.startsWith('month:')).map(s=>T[s.type]);
  const bc=q.b.signals.filter(s=>s.pos==='day'&&s.transit.startsWith('month:')).map(s=>T[s.type]);
  return monthName(x)+'\n당신: '+J(aa.affection,'을를')+' 주제로 살핍니다('+G[x.branchGroup]+'). 상대: '+J(bb.affection,'을를')+' 주제로 살핍니다('+G[y.branchGroup]+'). '+(aa===bb?'같은 방식의 배려라도 각자가 원하는 정도와 시점을 물어보십시오.':'각자 원하는 배려를 하나씩 말하고 이번 달에 가능한 행동을 합의하십시오.')+(ac.length||bc.length?' 일주 교차: 당신 '+(ac.join('·')||'주요 신호 없음')+', 상대 '+(bc.join('·')||'주요 신호 없음')+'.':'');
 }).join('\n\n');
 return [
 S('사랑을 표현하는 언어의 차이','두 사람이 가까워질 때 당신의 관점에는 '+A.affection+', 상대 쪽에는 '+B.affection+'이라는 주제가 놓입니다. '+(A===B?'비슷한 표현에 기대더라도 그 행동을 어느 정도 원하는지는 별개입니다.':'한쪽이 애정을 전달했다고 느낀 순간에 다른 쪽은 아직 필요한 것을 받지 못했을 수 있습니다.')+' 사회적 생활 리듬에서는 '+J(U.affection,'과와')+' '+V.affection+'도 함께 살핍니다.\n\n서로 가장 고마웠던 행동을 하나씩 고르고, 그 행동이 왜 의미 있었는지 설명해 보십시오. 상대에게 받고 싶은 표현을 실제 행동으로 정하면 추측을 줄일 수 있습니다.',facts(d,e,'day')+' · '+facts(m,n,'month')),
 S('갈등의 시작에서 회복까지',(r.negative?r.negative+'은 '+r.scene+'을 살피는 근거입니다. ':'구체적인 교차 마찰을 한 가지로 정할 근거는 부족하지만 실제 갈등은 언제든 생길 수 있습니다. ')+'당신에게는 '+A.stress+', 상대에게는 '+B.stress+'이 해석의 주제가 됩니다.\n\n갈등이 시작되면 먼저 지금 불편한 행동을 구체적으로 말하십시오. 당신 쪽에서 살필 회복 방식은 '+A.repair+'이며 상대 쪽은 '+B.repair+'입니다. 한 번에 해결할 수 없는 문제라면 다음 대화 시간을 정하고 잠시 쉬는 것도 선택지입니다.',priorityEvidence(r,facts(d,e,'day'))),
 S('2027년 열두 달 관계의 결',months,'2027 절기 월운 · 양쪽 월지 십성 · 일주 교차'),
 S('두 사람의 관계를 위한 한 달 연습','첫 주에는 '+J(A.affection,'과와')+' '+B.affection+'이 실제로 어떤 행동을 뜻하는지 묻습니다. 둘째 주에는 각자 편안한 연락 및 휴식 시간을 정합니다. 셋째 주에는 불편했던 장면 하나를 골라 '+J(A.repair,'과와')+' '+J(B.repair,'을를')+' 시험합니다. 넷째 주에는 어떤 변화가 도움이 되었는지 직접 이야기하고 합의를 수정합니다.\n\n한쪽의 노력만으로 관계의 결과를 정할 수는 없습니다. 이 연습은 둘 다 원할 때에만 진행하고, 서로의 경계와 안전을 먼저 고려하십시오.',facts(d,e,'day')+' · 월주 비교')
 ];
}
