// P04-B. Ten-god polarity distinctions used as symbolic questions rather than mind reading.
import {TEN_GODS,STEMS,BRANCHES} from '../v2/saju-core.mjs';
import {josa as J} from './premium-ko-grammar.mjs';
const S=(title,body,evidence)=>({title,body,evidence});
const pillar=p=>STEMS[p.s]+BRANCHES[p.b];
const POS={year:'연주',month:'월주',day:'일주',hour:'시주'};
const TEN=[
 ['자기와 비슷한 기질','서로의 선택이 닮아 편안할 수 있는 만큼, 의견이 다를 때에도 각자의 자리를 지켜 주는 것이 중요합니다.','나와 비슷한 사람이라는 첫인상이 실제 이해로 이어지는지'],
 ['자기 몫과 경쟁의식','같은 목표를 향하더라도 시간과 인정, 책임이 한쪽에 몰리지 않는지 살피는 것이 좋겠습니다.','상대에게 인정받고 싶다는 마음과 실제 호감을 구분하는지'],
 ['여유 있게 돌보고 표현하는 결','말로 재촉하기보다 작은 일상의 즐거움을 함께 만드는 방식이 잘 맞는지 살펴보십시오.','편안한 대화와 함께 보낸 시간이 서로에게 기꺼운 것인지'],
 ['자유롭게 말하고 다르게 보는 결','솔직한 말이 친밀함의 계기가 될 수도, 상대에게 평가로 들릴 수도 있습니다. 상대가 원하는 대화를 먼저 물어 보십시오.','재미있는 말이나 인상 깊은 대답을 애정으로 성급히 받아들이지 않는지'],
 ['움직이는 자원과 넓은 경험','새로운 계획을 함께 시험할 때에도 비용과 책임을 감당할 수 있는 범위에서 합의하는 것이 좋겠습니다.','새로움이나 선물보다 평범한 날에도 자발적으로 만나는지'],
 ['꾸준히 지키는 생활의 기반','반복되는 작은 배려와 안정된 생활의 약속을 중시하는 결로 읽습니다. 약속의 크기보다 서로 원하는 방식인지 살피십시오.','한두 번의 친절이 아니라 서로 의논한 약속을 실제로 지키는지'],
 ['긴장 속에서 세우는 기준','급한 판단과 높은 기대가 일상의 압박이 되지 않도록 서로의 속도를 확인하십시오.','분명한 태도에 끌리는 마음이 상대의 권위에 기대는 마음과 다른지'],
 ['지속할 수 있는 책임과 질서','서로 납득할 수 있는 규칙을 정하는 데 눈길이 갑니다. 역할을 성별이나 당연한 의무로 고정하지 마십시오.','상대의 예의와 의무적인 응답을 개인적인 관심으로 오해하지 않는지'],
 ['한 사람만의 감각과 깊은 이해','혼자 생각하고 회복할 시간을 존중하며 표현하지 않은 요구를 알아서 헤아리기를 기대하지 않는 편이 좋겠습니다.','신비롭게 느껴지는 부분을 자신의 상상으로 채우고 있지는 않은지'],
 ['안정적인 이해와 배움','힘든 때 곁을 내어 주는 관계를 살피되 도움을 주고받는 방식도 서로 합의해야 합니다.','위로받은 기억이 상대의 실제 연애 의사와 구분되는지']
];
function portrait(row,who,mode,seen=new Set()){
 const x=TEN[row.stemGod],y=TEN[row.branchGod];
 const label=who+' 쪽에서 읽는 '+(who==='당신'?'상대의 ':'당신의 ')+POS[row.pos]+' — 천간 '+TEN_GODS[row.stemGod]+', 지지 정기 '+TEN_GODS[row.branchGod];
 const body=J(TEN_GODS[row.stemGod],'은는')+' '+J(x[0],'으로로')+' 읽습니다. '+(mode==='marriage'?x[1]:'이런 질문을 떠올려 보십시오. '+x[2]+' 스스로 살펴보아도 좋겠습니다.')+(row.stemGod!==row.branchGod?' 한편 지지의 '+TEN_GODS[row.branchGod]+'에서는 '+J(y[0],'을를')+' 함께 읽습니다. '+(mode==='marriage'?y[1]:'가까워질수록 '+y[2]+' 돌아볼 만합니다.'):' 천간과 지지가 같은 십성으로 보이므로 이 결을 한 번 더 살펴도 좋겠습니다.');
 const unique=body.split(/(?<=[.!?])\s+/).filter(t=>{if(seen.has(t))return false;seen.add(t);return true;});
 return label+'\n'+(unique.join(' ')||'앞서 읽은 결이 이 방향에서도 보입니다.');
}
const rows=(model,pos)=>[model.aReadsB.find(x=>x.pos===pos),model.bReadsA.find(x=>x.pos===pos)];
const REL={
 'harmony':'함께 맞추어 볼 여지','stem-harmony':'말과 태도의 접점',clash:'서로 원하는 방향의 차이','stem-clash':'판단과 표현의 차이',punishment:'되풀이되는 요구','self-punishment':'익숙한 방식의 반복',resentment:'말하지 않은 서운함',harm:'의도와 전달의 차이',break:'작은 약속의 어긋남'
};
function actualMonth(c){return c.monthly.startMs==null?pillar(c.monthly.pillar)+'월':new Date(c.monthly.startMs+9*3600000).toISOString().slice(0,10)+'경 '+pillar(c.monthly.pillar)+'월';}
function local(c,chart,pos){
 const s=c.signals.filter(x=>x.pos===pos&&x.transit.startsWith('month:'));
 return s.length?s.map(x=>REL[x.type]+'('+POS[pos]+' '+pillar(chart[pos])+')').join(' · '):POS[pos]+'에서 두드러진 월운 교차 없음';
}
const FIELDS={
 peer:'두 사람이 각자 선택할 수 있는 일',output:'표현과 함께 즐길 활동',wealth:'생활 비용과 실천할 약속',power:'지킬 기준과 책임 분담',resource:'휴식과 배려가 필요한 시간'
};
export function marriageDepth(a,b,model){
 const [d,e]=rows(model,'day'),[m,n]=rows(model,'month');
 const two=(r,s)=>{const seen=new Set();return portrait(r,'당신','marriage',seen)+'\n\n'+portrait(s,'상대','marriage',seen);};
 const months=model.sharedMonths.map(q=>{
  const x=q.a.monthly,y=q.b.monthly;
  return actualMonth(q.a)+'\n당신이 돌아볼 일: '+FIELDS[x.stemGroup]+' / 상대가 돌아볼 일: '+FIELDS[y.stemGroup]+'. '+(x.stemGroup===y.stemGroup?'같은 문제라도 각자 원하는 정도를 먼저 묻습니다.':'서로 다른 과제를 동시에 감당할 수 있는 일정인지 살펴봅니다.')+'\n명리의 근거 — 당신: '+local(q.a,a,'month')+' / 상대: '+local(q.b,b,'month');
 }).join('\n\n');
 return [
 S('집 안에서 만나는 두 사람의 결',two(d,e)+'\n\n가까운 사이에서는 밖에서 보여 준 장점보다 집으로 돌아온 뒤의 모습이 중요할 때가 많습니다. 각자 편안함을 느끼는 하루가 어떤 모습인지 구체적으로 나누어 보십시오.','양방향 일주 천간·일지 정기 10십성'),
 S('밖에서의 역할이 집으로 이어질 때',two(m,n)+'\n\n일에서 책임을 많이 지는 날에도 집에서 같은 역할을 계속해야 하는 것은 아닙니다. 상대의 업무 사정을 듣고 서로 쉬는 시간을 남겨 두는 쪽으로 조정해 보십시오.','양방향 월주 천간·월지 정기 10십성'),
 S('2027년 부부의 열두 달 생활 밀서',months+'\n\n이 달력은 결혼이나 이별의 날짜를 정하는 글이 아닙니다. 함께 살며 실제 필요한 대화를 잊지 않기 위한 순서로 읽어 주십시오.','양쪽 절기 월운 12개 · 월주 관계 · 십성')
 ];
}
export function crushDepth(a,b,model){
 const [d,e]=rows(model,'day'),[m,n]=rows(model,'month');
 const two=(r,s)=>{const seen=new Set();return portrait(r,'당신','crush',seen)+'\n\n'+portrait(s,'상대','crush',seen);};
 const months=model.sharedMonths.map(q=>{
  const x=q.a.monthly,y=q.b.monthly;
  return actualMonth(q.a)+'\n당신의 관심에서 살필 결: '+FIELDS[x.stemGroup]+'. 상대 명식의 이달 주제: '+FIELDS[y.stemGroup]+'.\n'+local(q.a,a,'day')+' / 상대: '+local(q.b,b,'day');
 }).join('\n\n');
 return [
 S('마음이 향하는 자리와 실제 인연',two(d,e)+'\n\n마음이 먼저 움직였을 때에는 상대에 관해 이미 알고 있는 사실보다 더 많은 것을 상상하기 쉽습니다. 이 풀이에서 마음에 와 닿는 부분이 있다면 실제 대화로 확인한 것과 아직 모르는 것을 나누어 보십시오.','일주 양방향 10십성 · 일지 정기'),
 S('서로 다른 대화의 온도',two(m,n)+'\n\n연락의 길이보다 상대가 자신의 의사로 대화하고 있는지를 보십시오. 말을 잘 맞추는 사람에게 끌릴 수도 있지만, 서로 편안하게 질문하고 답할 수 있는 관계인지 확인하는 것이 먼저입니다.','월주 양방향 10십성 · 월지 정기'),
 S('2027년 마음의 열두 달',months+'\n\n이 달력은 상대가 어떤 답을 할지 알려 주지 않습니다. 앞서 고른 표현 후보 달이 아니어도 서로 원하는 때라면 대화할 수 있습니다. 반대로 달력에 표시가 있어도 거절하거나 응답하지 않는 사람에게 다시 마음을 요구하지 마십시오.','양쪽 절기 월운 12개 · 일주 교차 · 십성')
 ];
}
