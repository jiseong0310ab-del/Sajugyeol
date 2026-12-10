// P04-C: relationship-specific, ten-god portraits and concrete interaction scenes.
// The readings describe traditional symbolic lenses, not verified personality or events.
import {TEN_GODS,STEMS,BRANCHES} from '../v2/saju-core.mjs';
import {josa as J} from './premium-ko-grammar.mjs';
const S=(title,body,evidence)=>({title,body,evidence});
const pillar=p=>STEMS[p.s]+BRANCHES[p.b];
const POS={year:'연주',month:'월주',day:'일주',hour:'시주'};
const G={peer:'비겁',output:'식상',wealth:'재성',power:'관성',resource:'인성'};
const REL={harmony:'육합','stem-harmony':'천간합',clash:'충','stem-clash':'천간충',punishment:'형','self-punishment':'자형',resentment:'원진',harm:'해',break:'파'};
// Indexed in the shared core's ten-god order. Each entry addresses a distinct
// scene for this particular relationship; no swapping the name of a generic topic.
const VOICE={
 friends:[
 '서로의 취향이나 생각이 닮으면 설명하지 않아도 편안하게 느낄 수 있겠습니다. 다만 친구가 다른 길을 선택한 날에도 그 결정을 응원할 수 있는지 보십시오.',
 '함께 시작한 일이 경쟁으로 바뀌지는 않는지 살펴야겠습니다. 친구에게 좋은 일이 생겼을 때 비교하지 않고 기뻐할 수 있는 자리를 남겨 두십시오.',
 '별일 없이 밥을 먹고 이야기하는 시간이 우정의 바탕이 될 수 있습니다. 새로운 약속을 억지로 만들기보다 편안한 만남부터 이어 가십시오.',
 '재치 있는 말이 사이를 가깝게 만들기도 합니다. 그러나 친구의 약점을 소재로 삼은 농담이라면 웃었다는 이유만으로 괜찮았다고 여기지 마십시오.',
 '새로운 장소와 사람을 함께 만나는 즐거움이 먼저 보입니다. 사람을 많이 아는 것과 오랫동안 믿고 지낼 벗을 두는 일은 다르다는 점도 기억하십시오.',
 '정해 둔 약속을 기억하고 어려운 날에 작은 도움을 건네는 우정을 떠올립니다. 도움의 크기를 장부처럼 세지 않는 편이 좋겠습니다.',
 '서로에게 자극을 주는 친구가 될 수도 있겠습니다. 다만 격려의 말이 경쟁을 부추기거나 쉬어야 할 순간에도 힘을 내라고 다그치지는 않는지 보십시오.',
 '시간을 지키고 책임 있게 행동하는 태도가 신뢰의 바탕이 될 수 있습니다. 사소한 실수까지 인격의 문제로 여기지 말고 상황을 물어보십시오.',
 '다른 사람과 쉽게 나누지 못한 생각을 이야기할 벗이 필요할 때가 있습니다. 상대가 혼자 있고 싶어 하는 날에는 그 침묵도 존중하십시오.',
 '힘들 때 조용히 이야기를 들어 주는 관계를 떠올립니다. 서로의 고민을 모두 대신 해결해 주어야 한다는 부담은 덜어도 좋겠습니다.'
 ],
 family:[
 '가족에게도 자기 방식으로 시도하고 선택할 기회가 필요합니다. 닮았다는 이유로 같은 결정을 기대하지 말고, 서로 다른 부분을 먼저 들어 보십시오.',
 '성과를 두고 형제나 다른 가족과 비교하는 말에 주의할 자리입니다. 집은 누가 더 잘했는지 증명하는 곳이 아니라 쉬고 다시 힘을 얻는 곳이어야 합니다.',
 '어린 가족이라면 손으로 만들어 보고 놀며 배우는 경험을, 성인이라면 일상에서 편안하게 이야기를 나누는 시간을 생각해 볼 만합니다.',
 '자신의 생각을 거침없이 말하는 상황에서 의견과 태도를 분리하십시오. 이유를 설명할 자리를 준 뒤 필요한 안전 규칙을 함께 정하는 것이 좋겠습니다.',
 '새로운 경험을 허락하는 일과 필요한 비용·안전을 챙기는 일을 함께 생각하십시오. 관심이 생겼다고 모든 것을 즉시 제공할 필요는 없습니다.',
 '생활의 안정과 반복되는 돌봄을 살피는 자리입니다. 정해진 약속을 지키되 성장하면서 바뀌는 필요를 다시 물어보십시오.',
 '기대와 책임이 무거워지는 순간을 돌아볼 만합니다. 가족의 좋은 뜻이 압박이 되는 날에는 먼저 어떤 도움을 원하는지 듣는 것이 낫겠습니다.',
 '안전과 책임을 위한 규칙이라면 그 이유를 이해할 수 있게 설명하십시오. 나이가 들고 상황이 바뀌면 규칙도 함께 바꾸어야겠습니다.',
 '혼자 집중하거나 자신만의 방식으로 배우는 시간을 존중하십시오. 그 시간을 가족에 대한 무관심으로 받아들이지 않는 편이 좋겠습니다.',
 '도움이 필요할 때 안심하고 돌아올 자리를 생각합니다. 보호한다는 이유로 상대가 할 수 있는 선택까지 대신하지는 마십시오.'
 ],
 'business-partner':[
 '같은 분야에서 일할 때 의사결정 기준이 닮았을 수 있습니다. 그렇더라도 최종 승인권을 두 사람 모두에게 막연히 맡기지 말고 결정할 책임을 나누십시오.',
 '같은 자원을 두고 경쟁할 여지를 살펴야겠습니다. 지분과 보수, 고객의 소유권을 친분이나 기분에 따라 바꾸지 않도록 문서로 정하십시오.',
 '꾸준히 만들고 고객에게 제공하는 일을 생각합니다. 반복 가능한 제작 과정과 품질 기준을 작은 공동 작업으로 먼저 확인하십시오.',
 '기존 방식에 질문을 던지고 새로운 표현을 시험하는 역할을 살펴봅니다. 반대 의견이 나와도 사람을 평가하지 않고 실험 결과로 판단할 기준이 필요합니다.',
 '새로운 거래나 기회를 살펴보는 결입니다. 가능성이 많다는 이유로 계약 전 지출을 늘리지 말고 손실 범위와 종료 조건을 먼저 정하십시오.',
 '정해진 비용과 매출, 반복되는 업무를 관리하는 자리입니다. 현금흐름과 미수금, 실제 남는 비용을 기록할 담당자를 두십시오.',
 '급한 결정을 내려야 하는 상황에서 책임의 무게를 생각합니다. 한쪽의 판단을 무조건 따르기보다 승인 한도와 긴급 절차를 정해 두십시오.',
 '계약과 규정을 지키는 운영의 결입니다. 법적 책임과 내부 업무 책임을 나누고 실제 서류와 권한을 확인하십시오.',
 '자료를 파고들고 새로운 가설을 찾는 일을 떠올립니다. 검토가 길어질 때는 무엇을 확인하면 실행에 옮길 것인지 기준을 미리 정하십시오.',
 '지식과 문서, 팀원의 역량을 쌓는 역할을 살펴봅니다. 한 사람만 아는 업무가 생기지 않게 기록과 인수인계 방식을 마련하십시오.'
 ],
 'two-lives':[
 '서로 닮은 뜻이 있더라도 두 사람이 반드시 같은 길을 걸어야 하는 것은 아닙니다. 각자의 계획이 달라질 때에도 응원할 자리를 남겨 두십시오.',
 '같은 시간과 자원을 써야 하는 때에는 누구의 목표가 계속 미뤄지는지 돌아보십시오. 함께 가는 길이 한 사람의 희생으로만 유지되어서는 안 됩니다.',
 '일상의 즐거움을 함께 만드는 시간이 오래 남을 수 있습니다. 큰 목표뿐 아니라 평범한 날에 함께하고 싶은 일을 한 가지 정해 보십시오.',
 '새로운 생각과 다른 길을 시도하는 결입니다. 한 사람이 변화를 원할 때 다른 사람에게도 그 의미를 이해하고 선택할 시간을 주십시오.',
 '삶의 무대를 넓히거나 자원을 새롭게 써 보는 결을 살핍니다. 이사나 새로운 활동을 생각할 때 비용과 실제 여건을 함께 확인하십시오.',
 '오랜 생활의 기반을 차근차근 다지는 일에 눈길이 갑니다. 큰 약속보다 반복해서 지킬 수 있는 작은 계획이 서로에게 맞는지 돌아보십시오.',
 '책임이 무거워질 때 삶의 우선순위가 달라질 수 있습니다. 급하게 결론을 내리기보다 필요한 도움과 각자의 한계를 분명히 이야기하십시오.',
 '오래 지킬 약속과 사회적 역할을 생각하는 자리입니다. 시간에 따라 여건이 달라질 수 있으니 한 번 정한 계획을 평생 고정하지 마십시오.',
 '각자만의 배움과 회복이 필요한 때를 살핍니다. 혼자 있는 시간이 공동의 목표를 포기한다는 뜻은 아니라는 점을 서로 기억하십시오.',
 '서로에게 배움과 지원의 기반이 되어 주는 결을 떠올립니다. 돌봄의 방식도 상대가 실제로 원하는 것인지 물어보고 조정하십시오.'
 ]
};
const SCENE={
 friends:['오래 기억에 남는 친구의 태도','서로 다른 하루를 함께 보내는 법','2027년 벗과 나누는 열두 달'],
 family:['가족이 서로에게 기대하는 마음','성장과 독립을 돕는 말','2027년 가족의 열두 달'],
 'business-partner':['신뢰를 쌓는 일과 결정권','실제 업무에서 드러나는 서로의 결','2027년 동업의 열두 달 운영 메모'],
 'two-lives':['서로의 길을 대하는 태도','함께할 목표와 각자의 시간','2027년 두 사람이 지나는 열두 달']
};
const GUIDE={
 friends:{peer:'만남의 빈도와 각자의 선택',output:'대화와 함께할 취미',wealth:'부탁과 실제 도움',power:'약속과 경계',resource:'고민을 나눌 여유'},
 family:{peer:'선택권과 비교하지 않는 태도',output:'표현하고 배울 기회',wealth:'생활의 안정과 필요한 지원',power:'안전 규칙과 책임',resource:'회복할 시간과 정서적 도움'},
 'business-partner':{peer:'권한과 지분의 경계',output:'실험할 범위와 납기',wealth:'매출과 비용의 기록',power:'계약과 승인 절차',resource:'자료 검증과 인수인계'},
 'two-lives':{peer:'공동 목표와 독립적인 목표',output:'경험과 새로운 시도',wealth:'주거와 생활 자원',power:'장기적 약속과 책임',resource:'배움과 돌봄의 시간'}
};
function portrait(topic,model,pos){
 const a=model.aReadsB.find(x=>x.pos===pos),b=model.bReadsA.find(x=>x.pos===pos);
 const voices=VOICE[topic];
 const used=new Set();
 function side(row,who,target){
  const fresh=[row.stemGod,row.branchGod].filter((v,i,arr)=>arr.indexOf(v)===i&&!used.has(v));
  fresh.forEach(v=>used.add(v));
  return who+'의 일간에서 '+target+' '+POS[pos]+'를 보면 천간 '+TEN_GODS[row.stemGod]+', 지지 정기 '+TEN_GODS[row.branchGod]+'입니다. '+(fresh.length?fresh.map(v=>voices[v]).join(' '):'앞서 읽은 십성이 이 방향에서도 보입니다. 두 사람이 같은 상황에서 실제로 어떻게 행동하는지 살피는 일이 남아 있습니다.');
 }
 return side(a,'당신','상대의')+'\n\n'+side(b,'상대','당신의');
}
function facts(ctx,chart,pos){
 const xs=ctx.signals.filter(s=>s.transit.startsWith('month:')&&s.pos===pos&&REL[s.type]);
 return xs.length?POS[pos]+'('+pillar(chart[pos])+')과 월운의 '+[...new Set(xs.map(s=>REL[s.type]))].join('·'):POS[pos]+'에 두드러진 월운 합·충 등 없음';
}
function month(q,a,b,topic,pos){
 const x=q.a.monthly,y=q.b.monthly,guide=GUIDE[topic];
 const date=x.startMs==null?'절기 시작일 미확인':new Date(x.startMs+9*3600000).toISOString().slice(0,10)+'경';
 const u=guide[x.stemGroup],v=guide[y.stemGroup];
 return date+' · '+pillar(x.pillar)+'월\n'+(u===v?'두 사람 모두 '+J(u,'을를')+' 함께 살펴볼 만합니다.':'당신은 '+J(u,'을를')+', 상대는 '+J(v,'을를')+' 돌아볼 주제로 삼을 만합니다.')+'\n당신: '+G[x.stemGroup]+'·'+G[x.branchGroup]+' / '+facts(q.a,a,pos)+'\n상대: '+G[y.stemGroup]+'·'+G[y.branchGroup]+' / '+facts(q.b,b,pos);
}
export function socialDepth(topic,a,b,model){
 const titles=SCENE[topic],pos=topic==='friends'?'day':topic==='family'?'year':'month';
 const lead={
 friends:'우정은 오랫동안 알고 지냈다는 사실만으로 깊어지는 것이 아닙니다. 일주에서는 서로가 가까워졌을 때 어떤 기대를 품기 쉬운지 읽어 보겠습니다.',
 family:'가족이라는 이름이 같아도 서로에게 원하는 도움은 다를 수 있습니다. 가까운 자리인 일주와 생활의 자리인 월주를 나누어 살펴보겠습니다.',
 'business-partner':'함께 돈을 버는 관계에서는 친분과 업무 능력을 따로 보아야 합니다. 일주의 십성은 서로를 바라보는 상징으로만 읽고, 맡길 권한은 실제 능력과 기록으로 정하십시오.',
 'two-lives':'같은 시간을 살아가는 사람도 각자 다른 뜻을 품을 수 있습니다. 일주에 보이는 두 방향의 십성부터 가만히 읽어 보겠습니다.'
 }[topic];
 return [
 S(titles[0],lead+'\n\n'+portrait(topic,model,'day'),'양방향 일주 천간·일지 정기 10십성'),
 S(titles[1],portrait(topic,model,'month')+'\n\n'+(topic==='family'?'어린 자녀에게는 나이에 맞는 선택권을, 성인 가족에게는 스스로 결정할 권리를 남겨 두십시오.':topic==='business-partner'?'이 풀이를 사람의 역량 판정표로 쓰지 마십시오. 실제 작은 업무를 함께 해 보아야 어느 역할이 맞는지 알 수 있습니다.':'두 사람의 실제 하루를 떠올려 보십시오. 이 글에서 와 닿는 부분이 있다면 서로의 이야기를 통해 확인하는 것이 좋겠습니다.'),'양방향 월주 천간·월지 정기 10십성'),
 S(titles[2],model.sharedMonths.map(q=>month(q,a,b,topic,pos)).join('\n\n')+'\n\n절기 월운의 흐름을 관계에서 나눌 이야기의 실마리로 삼아 보십시오. 특정 사건이나 상대의 마음이 정해져 있다는 뜻은 아닙니다.','2027 절기 월운 12개 · 양쪽 십성·원국 '+POS[pos]+' 교차')
 ];
}
