// Korean pilot manuscript: one real paid topic, with contextual evidence.
import {analyzePair} from './premium-interpretation.mjs';
import {planPartner} from './premium-planner.mjs';
import {datingExtraChapters} from './premium-romance-ko.mjs';
import {josa as J} from './premium-ko-grammar.mjs';
import {STEMS,BRANCHES,TEN_GODS} from '../v2/saju-core.mjs';
const S=(title,body,evidence)=>({title,body,evidence});
const POS={year:'연주',month:'월주',day:'일주',hour:'시주'};
const GROUP={peer:'비겁',output:'식상',wealth:'재성',power:'관성',resource:'인성'};
const TYPE={harmony:'육합','stem-harmony':'천간합',clash:'충','stem-clash':'천간충',punishment:'형','self-punishment':'자형',resentment:'원진',harm:'해',break:'파'};
const PILLAR=p=>STEMS[p.s]+BRANCHES[p.b];
const signal=(s,a,b)=>'당신의 '+POS[s.aPos]+'('+PILLAR(a[s.aPos])+')와 상대의 '+POS[s.bPos]+'('+PILLAR(b[s.bPos])+') 사이 '+TYPE[s.type];
const LENS={
 peer:{receive:'나와 비슷한 기준을 가진 사람으로 읽는 흐름',need:'대등한 대우와 스스로 정할 권리',risk:'의견이 다를 때 누가 옳은지 겨루는 일',action:'각자의 선택을 먼저 듣고 공통 기준 하나를 정해 보십시오.'},
 output:{receive:'마음이나 생각을 표현하게 하는 사람으로 읽는 흐름',need:'감정을 나누는 재미와 자연스러운 반응',risk:'솔직한 표현이 상대에게 평가나 압박처럼 전달되는 일',action:'조언하기 전에 상대가 공감을 원하는지 해결책을 원하는지 물어보십시오.'},
 wealth:{receive:'관계를 생활 속 약속으로 구체화하게 하는 흐름',need:'눈에 보이는 배려와 꾸준한 행동',risk:'애정을 연락 횟수나 해 준 일의 크기로만 확인하는 일',action:'서로에게 의미 있는 작은 약속을 하나씩 정하고 지켜 보십시오.'},
 power:{receive:'관계에 기준과 책임을 생각하게 하는 흐름',need:'신뢰할 수 있는 약속과 안정된 태도',risk:'기대와 책임이 상대의 자유를 좁히는 일',action:'지켜야 할 약속과 각자에게 맡길 선택을 구별해 보십시오.'},
 resource:{receive:'마음을 쉬게 하고 이해받고 싶은 욕구를 자극하는 흐름',need:'정서적 안전과 충분히 생각할 시간',risk:'이해받기를 기다리다가 필요한 말을 하지 않는 일',action:'상대가 알아서 눈치채기를 기다리지 말고 필요한 도움을 말로 요청하십시오.'}
};
const LEAN={
 'support-heavy':'자기 기준을 지키는 쪽에 무게가 실린 구조',
 'support-light':'주변 관계와 환경의 영향을 함께 살필 구조',
 mixed:'자기 기준과 주변 조건을 함께 살필 구조'
};
const OPEN={
 harmony:'서로의 방식에 자연스럽게 맞춰 보는 장면을 살필 만합니다.',
 'stem-harmony':'대화나 겉으로 드러나는 태도에서 접점을 찾는 해석이 가능합니다.'
};
const FRICTION={
 clash:'한쪽이 움직이려 할 때 다른 쪽은 현재의 방식을 지키려 할 수 있습니다.',
 'stem-clash':'같은 일을 두고도 말의 방향이나 판단 기준이 엇갈리는 장면을 살필 만합니다.',
 punishment:'서로를 돕겠다는 말이 고치려는 말로 들리지 않는지 살펴보십시오.',
 'self-punishment':'비슷한 기준에 기대다가 같은 문제를 반복하지 않는지 살필 만합니다.',
 resentment:'작은 서운함을 설명하지 않고 쌓아 두는 상황에 주의할 만합니다.',
 harm:'의도한 배려와 실제 받아들인 의미가 다를 수 있는 장면을 돌아보십시오.',
 break:'당연하게 여긴 약속이 조금씩 어긋나는 장면에서 기대를 다시 확인하십시오.'
};
const SCENE={
 year:'가족이나 자라온 환경에 관한 기대',
 month:'일정, 일과 생활 리듬에 관한 약속',
 day:'친밀감과 사적인 관계에서의 기대',
 hour:'앞으로의 계획과 사적인 미래 구상'
};
const focus=(s)=>SCENE[s.aPos]===SCENE[s.bPos]?SCENE[s.aPos]:SCENE[s.aPos]+' 및 상대의 '+SCENE[s.bPos];
const factText=(p)=>'일간 기준 상대 일주 천간 '+TEN_GODS[p.stemGod]+' · 일지 정기 '+TEN_GODS[p.branchGod];
function strengthText(s){
 if(!s.stable)return '출생시간에 따라 일간을 돕는 기운의 판정이 달라질 수 있어 성향을 한쪽으로 정하지 않습니다.';
 return '월령의 '+GROUP[s.seasonalGroup]+' 흐름과 '+(s.ownRootPositions.length?s.ownRootPositions.map(p=>POS[p]).join('·')+'의 통근':'확인된 동기운 통근이 없는 구조')+'을 함께 보아 '+LEAN[s.leaning]+'로 읽습니다.';
}
const timeSignal=s=>((s.transit.startsWith('decade:')?'대운':s.transit.startsWith('month:')?'월운':'세운')+'과 '+POS[s.pos]+'의 '+TYPE[s.type]);
function timeLine(who,c,p){
 const theme=LENS[c.annual.stemGroup],ground=LENS[c.annual.branchGroup];
 const frame=who+'에게는 '+J(GROUP[c.annual.stemGroup],'과와')+' '+GROUP[c.annual.branchGroup]+'의 조합이 놓입니다. '+theme.need+'에 관심을 두면서도 '+J(ground.need,'으로로')+' 읽는 다른 관점도 함께 생각할 만합니다.';
 const signals=[p.cohesion,p.friction].filter(Boolean).map(timeSignal);
 const decade=c.decade?' '+PILLAR(c.decade.pillar)+' 대운의 '+GROUP[c.decade.stemGroup]+' 흐름도 함께 놓입니다.':'';
 return frame+decade+(signals.length?' '+signals.join(', ')+'을 함께 살피되 어느 한 신호만으로 실제 사건을 예언하지 않습니다.':' 직접적인 주요 교차 신호가 두드러지지 않아 구체적인 사건을 정할 근거는 부족합니다.');
}
export function partnerChapters(a,b,terms=null){
 const model=analyzePair(a,b,{terms}),p=planPartner(model),v=p.perspectives;
 const A=LENS[v.a.stemGroup],B=LENS[v.b.stemGroup],Ai=LENS[v.a.branchGroup],Bi=LENS[v.b.branchGroup];
 const x=p.intimacy.cohesion,y=p.intimacy.friction;
 const perspective='같은 사랑을 하고 있어도 두 사람이 바라보는 풍경은 조금씩 다릅니다. 당신의 일간에서 상대를 보면 '+TEN_GODS[v.a.stemGod]+'입니다. '+J(A.receive,'으로로')+' 읽습니다. '+(v.a.stemGod===v.b.stemGod?'반대 방향에서도 같은 십성이 보입니다. 닮았다는 느낌과 실제로 마음이 맞는 일은 구분해야겠습니다.':'상대의 일간에서 당신을 보면 '+TEN_GODS[v.b.stemGod]+'입니다. '+J(B.receive,'으로로')+' 읽을 수 있겠습니다.')+'\n\n사람은 가까워질수록 겉으로 보이던 모습만으로 설명되지 않습니다. 마음이 머무는 자리인 일지까지 살펴보겠습니다. 당신 쪽에는 '+Ai.need+', 상대 쪽에는 '+J(Bi.need,'이가')+' 각각 마음에 닿는 주제로 보입니다. '+(v.a.branchGroup===v.b.branchGroup?'비슷한 기대가 있어도 표현과 타이밍은 서로 다를 수 있습니다.':'한쪽이 애정이라고 여긴 행동을 다른 쪽은 같은 의미로 받아들이지 않을 수 있습니다.')+' 마음은 결국 서로에게 물어야 알 수 있는 법입니다.';
 const attraction=(x?signal(x,a,b)+'이 먼저 눈에 들어옵니다. '+OPEN[x.type]+' 특히 '+J(focus(x),'을를')+' 가만히 돌아보십시오. 두 사람 사이에서 이 기운이 어떻게 드러나는지 생각해 볼 만합니다.':'두 명식의 주요 교차 합이 뚜렷하지 않습니다. 이것만으로 인연이 약하다고 읽지는 않습니다. 서로에게서 확인하는 '+J(A.need,'과와')+' '+B.need+'에 더 주목해 보십시오.')+'\n\n'+(y?'동시에 '+signal(y,a,b)+'도 놓여 있습니다. '+FRICTION[y.type]+' 합이 있다고 모든 갈등이 사라지는 것은 아니며, 충이 있다고 인연이 끊어지는 것도 아닙니다. 접점을 느끼는 장면과 기대를 다시 맞출 장면은 다를 수 있습니다.':'가까운 관계의 자리에서 큰 마찰이 먼저 눈에 띄지는 않습니다. 그러나 실제 갈등이 없다는 뜻은 아닙니다. 평소 각자가 편안하게 여기는 거리와 연락 방식을 알아 두십시오.');
 const r=p.routine.friction,c=p.routine.cohesion;
 const routine='연애가 일상으로 들어오면 마음만큼 일정과 약속이 중요해집니다. '+(r?signal(r,a,b)+'을 생활 맥락에서 먼저 살핍니다. '+FRICTION[r.type]+' '+J(focus(r),'을를')+' 이야기할 때 이를 구체적으로 확인할 수 있습니다.':'생활 맥락에서 특정 마찰을 크게 읽을 근거는 부족합니다.')+'\n\n'+(c?'한편 '+signal(c,a,b)+'은 조율의 가능성을 읽는 근거입니다. ':'조율은 명식의 합이 아니라 실제 행동으로 만들어 갈 수도 있습니다. ')+'당신의 월주 관점에서는 '+LENS[v.aRoutine.stemGroup].need+', 상대의 관점에서는 '+LENS[v.bRoutine.stemGroup].need+'이 해석의 주제가 됩니다. 서로에게 일방적으로 적용하기보다 연락, 쉬는 시간, 약속 변경 중 지금 필요한 주제 하나부터 합의하십시오.';
 const strength='당신은 '+strengthText(p.strength.a)+' 상대는 '+strengthText(p.strength.b)+'\n\n'+(p.strength.a.stable&&p.strength.b.stable&&p.strength.a.leaning!==p.strength.b.leaning?'두 명식의 기울기가 다르게 나타나므로 결정을 내리는 속도와 개인 공간에 대한 기대를 별도로 확인할 만합니다. 어느 쪽이 더 강하거나 더 많이 사랑한다는 뜻은 아닙니다.':'이 기울기만으로 관계의 주도권을 정할 수는 없습니다. 함께 정할 일과 각자가 정할 일을 구별해 보십시오.')+' 일간의 지지 구조는 전통 해석의 한 기준이며 실제 성격이나 우열의 측정값은 아닙니다.';
 const timeline=p.years.map(q=>q.year+'년 · '+PILLAR(q.a.annual.pillar)+'\n'+timeLine('당신',q.a,q.primaryA)+'\n'+timeLine('상대',q.b,q.primaryB)).join('\n\n');
 const care='사랑을 잘 이어 가는 사람은 상대를 자기 마음대로 바꾸려 하지 않습니다. 같은 말이 서로에게 어떤 뜻인지 먼저 묻는 법을 익힙니다. 당신 쪽에서 조심할 장면은 '+A.risk+'이며 상대 쪽에서 살필 장면은 '+B.risk+'입니다.\n\n당신에게 권하는 방법: '+A.action+' 상대와 의논할 방법: '+B.action+' 이번 주에는 이 작은 약속 하나를 지켜 보십시오. 마음이 어떻게 달라졌는지 서로 이야기해 보아도 좋겠습니다. 명식은 두 사람의 결을 읽는 글일 뿐, 아직 나누지 않은 마음까지 대신 말해 주지는 않습니다.';
 return [
 S('상대의 눈에 비친 당신',perspective,factText(v.a)+' / 상대 기준 '+factText(v.b)),
 S('서로에게 끌리는 이유와 엇갈리는 지점',attraction,[x,y].filter(Boolean).map(s=>signal(s,a,b)).join(' · ')||'두 명식의 교차 관계 및 양방향 십성'),
 S('연애가 일상이 될 때',routine,[r,c].filter(Boolean).map(s=>signal(s,a,b)).join(' · ')||'월주 중심 양방향 십성'),
 S('서로에게 필요한 거리와 안정감',strength,'월령 · 지장간 · 통근 · 출생시간 확인 범위'),
 S('두 사람이 함께 지나는 2027~2031',timeline,'두 사람의 세운과 해당 연도의 대운 · 원국 교차 관계'),
 S('연인을 위한 처방',care,'두 사람의 일간 기준 십성 및 관계 유형'),
 ...datingExtraChapters(a,b,model)
 ];
}
