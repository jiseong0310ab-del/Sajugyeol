// Korean long-horizon manuscript. Symbolic themes, not a lifespan or outcome forecast.
import {planLongHorizon} from './premium-long-planner.mjs';
import {STEMS,BRANCHES,STAGES,TEN_GODS} from '../v2/saju-core.mjs';
import {josa as J} from './premium-ko-grammar.mjs';
const S=(title,body,evidence)=>({title,body,evidence});
const G={peer:'비겁',output:'식상',wealth:'재성',power:'관성',resource:'인성'};
const P={year:'연주',month:'월주',day:'일주',hour:'시주'};
const T={harmony:'육합','stem-harmony':'천간합',clash:'충','stem-clash':'천간충',punishment:'형','self-punishment':'자형',resentment:'원진',harm:'해',break:'파'};
const pillar=p=>STEMS[p.s]+BRANCHES[p.b];
const signal=(s,chart)=>P[s.pos]+'('+pillar(chart[s.pos])+')의 '+T[s.type];
const PERIOD={
 peer:{theme:'자신의 선택과 타인과의 협력 사이에 균형을 찾는 시기',question:'혼자 결정할 일과 함께 결정할 일이 구분되어 있습니까?',practice:'책임의 범위를 정하고 자신이 실제로 원하는 목표를 확인하십시오.'},
 output:{theme:'배운 것을 표현하고 새로운 결과물을 만드는 시기',question:'어떤 작업이 결과로 남고 어떤 작업은 시도에 그치고 있습니까?',practice:'작은 결과를 끝까지 완성하고 실제 반응을 토대로 다음 시도를 설계하십시오.'},
 wealth:{theme:'시간과 자원을 실제 생활의 기반으로 연결하는 시기',question:'지금의 목표를 감당할 비용과 시간이 마련되어 있습니까?',practice:'생활비와 준비 자원을 구분하고 목표별로 필요한 조건을 확인하십시오.'},
 power:{theme:'책임과 약속, 사회적인 기준을 다듬는 시기',question:'맡은 책임이 자신의 가치관과 현실적 여건에 맞습니까?',practice:'의무의 범위를 명확하게 하고 바꿀 수 없는 조건과 협의할 조건을 구분하십시오.'},
 resource:{theme:'배움과 회복, 장기적 기반을 쌓는 시기',question:'준비와 휴식이 실제로 다음 선택을 돕고 있습니까?',practice:'배운 내용을 적용하고 지속 가능한 생활 리듬을 확보하십시오.'}
};
const DOMAIN={
 love:{peer:'대등한 관계와 선택권',output:'마음의 표현과 상대의 응답을 존중하는 태도',wealth:'실제로 지킬 수 있는 배려와 약속',power:'신뢰와 책임의 경계',resource:'정서적 안정과 개인적인 회복'},
 money:{peer:'공동 비용과 개인 비용의 구분',output:'기술과 결과물의 비용 대비 가치',wealth:'수입·지출·저축의 실제 균형',power:'계약과 고정 의무의 검토',resource:'예비비와 배움에 필요한 자원'},
 work:{peer:'협력과 역할 분담',output:'성과물과 피드백',wealth:'실질적인 결과와 자원 배분',power:'업무 책임과 평가 기준',resource:'역량의 축적과 적용'},
 relations:{peer:'서로의 독립성과 협의',output:'대화 방식과 오해의 해소',wealth:'도움의 범위와 부담',power:'사회적 역할과 관계의 규칙',resource:'정서적 지원과 휴식'},
 growth:{peer:'비교하지 않는 자기 목표',output:'완성하는 경험',wealth:'배움을 실제 생활에 적용하는 일',power:'지속 가능한 습관',resource:'학습과 회복의 기반'}
};
const STAGE_COPY=[
 ['시작과 가능성','새로운 과제를 작게 시험하고 필요한 기반을 먼저 살피십시오.'],
 ['탐색과 표현','경험의 폭을 넓히되 외부의 반응만으로 자신을 평가하지 마십시오.'],
 ['준비와 역할의 형성','늘어난 책임에 맞는 기술과 지원 체계를 갖추십시오.'],
 ['자립과 실행','이미 확보한 역량을 활용하되 타인과 협력할 여지를 남기십시오.'],
 ['활동의 집중','자신이 맡을 수 있는 범위를 확인하고 과도한 책임을 줄이십시오.'],
 ['조정과 재배치','그동안의 활동을 검토하고 유지할 목표와 바꿀 목표를 구분하십시오.'],
 ['속도 조절','정리와 휴식에 필요한 시간을 현실적인 계획에 포함하십시오.'],
 ['마무리의 상징','완료할 과제와 다음 단계로 넘길 일을 구분하십시오.'],
 ['축적과 정리','이미 얻은 경험을 보존하고 새 과제에 사용할 기반을 점검하십시오.'],
 ['전환과 재검토','기존 방식이 맞지 않는 부분을 확인하고 작은 대안을 시험하십시오.'],
 ['구상의 시작','아직 결정되지 않은 가능성을 살피고 필요한 조건을 기록하십시오.'],
 ['기반의 양성','새로운 활동이 지속될 수 있도록 배움과 지원을 확보하십시오.']
];
const state=({past:'이미 지난 계산 구간',current:'2027년이 포함된 계산 구간',future:'2027년 이후 계산 구간'});
const fields=p=>[['직업',p.work],['재물',p.money],['관계',p.relations],['연애',p.love],['성장',p.growth]].map(([label,v])=>label+' — '+DOMAIN[v.domain][v.leading]+(v.secondary?' / 보조 주제: '+DOMAIN[v.domain][v.secondary]:'')).join('\n');
function crossed(chart,a,b,context){
 if(!a&&!b)return context+'에서 특정 교차 관계를 우선할 근거는 부족합니다.';
 if(a&&b)return context+'에서는 '+J(signal(a,chart),'과와')+' '+J(signal(b,chart),'이가')+' 함께 나타납니다. 조율의 가능성과 조정이 필요한 조건을 서로 지워지는 길흉으로 보지 않습니다.';
 return context+'에서는 '+J(signal(a||b,chart),'을를')+' 참고합니다. '+(a?'서로 맞춰 볼 조건을 점검하십시오.':'기존 방식과 달라진 요구가 있는지 확인하십시오.');
}
function yearBlock(y,chart){
 const g=y.annual.stemGroup,h=y.annual.branchGroup,stage=STAGE_COPY[y.annual.stage];
 return y.year+'년('+pillar(y.annual.pillar)+')\n'+G[g]+'·'+G[h]+' / 12운성 '+STAGES[y.annual.stage]+'\n'+PERIOD[g].theme+'라는 관점에서 읽습니다. '+(g!==h?'생활 속에서는 '+PERIOD[h].question:PERIOD[g].question)+' '+stage[1]+'\n'+(y.decade?'이 해가 속하는 '+pillar(y.decade.pillar)+' 대운의 장기 주제는 '+PERIOD[y.decade.stemGroup].theme+'입니다. ':'이 해의 대운은 확인된 계산 범위에 없으므로 세운만 읽습니다. ')+(y.transition?'대운의 연도 단위 전환 표시가 있는 해입니다. ':'')+crossed(chart,y.annualCohesion,y.annualFriction,'세운')+'\n'+fields(y.domains)+'\n'+PERIOD[g].practice;
}
function cycleBlock(c,chart){
 const g=c.stemGroup,h=c.branchGroup,stage=STAGE_COPY[c.stage];
 return '제'+(c.index+1)+'대운 · '+pillar(c.pillar)+'\n'+c.fromYear+'~'+c.toYear+'년 / 시작 나이 약 '+c.age+'세 / '+state[c.timing]+'\n'+TEN_GODS[c.stemGod]+'·'+TEN_GODS[c.branchGod]+' / 12운성 '+STAGES[c.stage]+'\n'+PERIOD[g].theme+'라는 해석을 중심에 둡니다. '+(g!==h?'지지에서는 '+PERIOD[h].theme+'라는 다른 주제를 함께 읽습니다. ':'천간과 지지가 같은 십성 계열을 이루므로 해당 주제를 두 층위에서 검토합니다. ')+stage[0]+'이라는 12운성 상징은 생물학적 나이, 건강이나 수명의 표시가 아닙니다. '+stage[1]+'\n'+crossed(chart,c.cohesion,c.friction,'대운과 원국')+'\n'+fields(c.domains)+'\n돌아볼 질문: '+PERIOD[h].question+' '+PERIOD[g].practice;
}
export function decadeChapters(chart,terms=null){
 const p=planLongHorizon(chart,terms),first=p.years[0],last=p.years.at(-1),strength=p.model.strength;
 const intro='2027년부터 2036년까지의 세운과 해당 해에 실제로 계산되는 대운을 구분합니다. 첫해 '+pillar(first.annual.pillar)+'에서 마지막 해 '+pillar(last.annual.pillar)+'까지 각 해의 천간과 지지, 원국의 교차 관계를 살핍니다. 월령의 주요 십성 계열은 '+G[strength.seasonalGroup]+'입니다. '+(p.cycles?'대운의 방향과 시작 나이가 주어진 범위에서만 긴 흐름을 덧붙입니다.':'대운의 계산 조건이 부족해 세운을 중심으로 해석합니다.')+'\n\n목표는 앞으로의 10년을 돌아볼 여러 주제를 제공하는 것입니다. 사주만으로 직업 이동, 결혼, 투자 결과를 특정 연도에 확정하지 않습니다.';
 const transitions=(p.transitions.length?p.transitions.map(y=>y.year+'년 · '+pillar(y.decade.pillar)+' 대운의 시작 연도\n'+PERIOD[y.decade.stemGroup].theme+'라는 장기 주제로 이동합니다. '+crossed(chart,y.decadeCohesion,y.decadeFriction,'새 대운')+' '+PERIOD[y.decade.branchGroup].question).join('\n\n'):(p.cycles?'2027~2036년 범위에서 확인된 대운 시작 연도가 없습니다.':'대운 방향이나 시작 정보가 확인되지 않아 전환 시기를 제시하지 않습니다.'))+(p.uncovered.length?'\n\n대운이 확인되지 않는 연도: '+p.uncovered.join(', ')+'년. 해당 구간을 앞뒤 대운으로 임의 연장하지 않습니다.':'')+'\n\n전환 표시는 기존 계산의 연도 단위 근사이며 정확한 날짜나 특정 사건의 예측이 아닙니다.';
 const windows=p.years.map(y=>({year:y.year,group:y.annual.stemGroup}));const firstHalf=windows.slice(0,5),secondHalf=windows.slice(5);
 const phase=(arr)=>arr.map(y=>y.year+'년: '+PERIOD[y.group].question).join('\n');
 return [
 S('앞으로 10년을 읽는 기준',intro,'월령 · 2027~2036 세운 · 계산된 활성 대운'),
 S('2027~2036 해마다의 풀이',p.years.map(y=>yearBlock(y,chart)).join('\n\n'),'세운 10년 · 양쪽 십성 · 12운성 · 원국 관계 · 5개 분야'),
 S('대운이 바뀌는 순간',transitions,'대운 시작·종료 연도 및 계산 범위'),
 S('10년을 나누어 돌아보는 질문','2027~2031년\n'+phase(firstHalf)+'\n\n2032~2036년\n'+phase(secondHalf)+'\n\n매년 실제 상황에 따라 질문의 우선순위를 고치십시오. 특정 해가 더 좋다는 순위를 매기지 않습니다.','각 해의 세운 천간 십성'),
 S('10년을 준비하는 처방','2027년의 중심 과제부터 정리하십시오. '+PERIOD[first.annual.stemGroup].practice+' 2036년의 상징적 주제는 '+PERIOD[last.annual.stemGroup].theme+'입니다. 지금부터 결과를 확정해 두기보다 현실적인 목표를 세우고 검토할 기준을 남기는 데 집중하십시오.\n\n한 해가 끝날 때 소득과 지출, 건강 관리, 업무와 관계에서 실제로 변화한 내용을 돌아보십시오. 대운이 달라지더라도 선택은 구체적인 상황과 개인의 의사에 근거해야 합니다.','첫해와 마지막 해의 세운 주제')
 ];
}
export function lifetimeChapters(chart,terms=null){
 const p=planLongHorizon(chart,terms),cycles=p.cycles;
 const missing='대운을 계산할 조건이 충분하지 않습니다. 전통적인 방향 계산에 필요한 입력과 시작 시기가 확인되어야 하며, 누락된 값을 임의로 정하지 않습니다. 지금은 알려진 원국과 세운의 범위만 참고할 수 있습니다.';
 const stages=cycles?cycles.map(c=>pillar(c.pillar)+' 대운('+c.fromYear+'~'+c.toYear+'년): '+STAGES[c.stage]+' — '+STAGE_COPY[c.stage][0]+'. '+STAGE_COPY[c.stage][1]).join('\n'):missing;
 const strength=p.model.strength,first=cycles?.[0],last=cycles?.at(-1);
 const changes=cycles?cycles.slice(1).map((c,i)=>{const prev=cycles[i];return c.fromYear+'년 전환: '+pillar(prev.pillar)+' → '+pillar(c.pillar)+' / '+G[prev.stemGroup]+' → '+G[c.stemGroup]+'. '+(prev.stemGroup===c.stemGroup?'이전 주제와 같은 계열의 과제를 다른 생활 조건에서 점검합니다.':PERIOD[c.stemGroup].question);}).join('\n'):missing;
 return [
 S('평생 대운을 읽는 법','대운은 약 10년 단위의 전통적인 해석 틀입니다. '+(cycles?'현재 명식에서 계산된 아홉 구간은 '+first.fromYear+'년부터 '+last.toYear+'년까지입니다. 이 범위는 계산표의 범위이지 개인의 실제 생애 기간을 의미하지 않습니다.':missing)+'\n\n월령의 '+G[strength.seasonalGroup]+' 흐름과 '+(strength.ownRootPositions.length?strength.ownRootPositions.map(x=>P[x]).join('·')+'의 통근':'알려진 기둥에 동일 오행 통근이 확인되지 않는 점')+'을 참고합니다. '+(!strength.stable?'출생시간에 따라 지지 경향이 바뀔 수 있습니다. ':'일간 지지의 기울기는 하나의 해석 기준입니다. ')+'생애의 성공, 건강, 수명 또는 특정 사건을 정하는 표가 아닙니다.','대운 계산 범위 · 월령 · 통근'),
 S('아홉 대운 전체 풀이',cycles?cycles.map(c=>cycleBlock(c,chart)).join('\n\n'):missing,'전체 대운 9개 또는 계산 불가 · 천간·지지·12운성·원국 교차'),
 S('인생의 정점과 쉬어 갈 구간','이 장의 정점과 쉼은 실제 성공과 실패의 순위를 의미하지 않습니다. 12운성의 전통적 상징을 활동·정리·전환 등의 주제로 읽습니다.\n\n'+stages+'\n\n어느 구간에서도 건강이나 위험을 단정하지 않습니다. 현실에서 휴식과 활동의 균형을 조절하는 것이 중요합니다.','대운 12운성의 상징적 주제'),
 S('대운 사이의 여덟 전환',changes+'\n\n계산상 시작 연도는 근사값입니다. 지난 전환은 자신의 실제 경험과 비교하고, 미래 전환은 구체적인 목표를 점검하는 계기로만 활용하십시오.','연속 대운의 시작 연도와 십성 비교'),
 S('평생의 운을 쓰는 처방','계산된 구간이 있다면 먼저 지난 구간에서 실제로 어떤 경험을 했는지 적어 보십시오. 예상과 달랐던 일을 제외하지 않는 것이 중요합니다. '+(cycles?'첫 대운의 주제는 '+PERIOD[first.stemGroup].theme+'이며 마지막 계산 구간은 '+PERIOD[last.stemGroup].theme+'라는 상징으로 읽습니다.':'대운을 확정할 수 없는 경우에도 자신의 경험을 기록하고 앞으로의 목표를 정할 수 있습니다.')+'\n\n앞으로는 현실적으로 유지하고 싶은 생활과 바꾸고 싶은 습관을 구분하십시오. 사주를 이유로 삶의 중요한 결정을 미루거나 포기할 필요는 없습니다.','대운 계산 범위와 개인의 실천 과제')
 ];
}
