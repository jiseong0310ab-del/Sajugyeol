/* 사주결 v7.3: 상세 무료 원국 해설. 모든 해석은 전통문화 기반. */
(() => {
'use strict';
const root=document.getElementById('free-deep-report');
const lifeRoot=document.getElementById('free-life-first');
if(!root||!lifeRoot)return;
const S=['갑','을','병','정','무','기','경','신','임','계'];
const SH=['甲','乙','丙','丁','戊','己','庚','辛','壬','癸'];
const B=['자','축','인','묘','진','사','오','미','신','유','술','해'];
const BH=['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'];
const E=['목','화','토','금','수'];
const BE=['수','토','목','목','토','화','화','토','금','금','토','수'];
const H=[[8,9],[9,7,5],[4,2,0],[0,1],[1,9,4],[4,6,2],[2,5,3],[3,1,5],[4,8,6],[6,7],[7,3,4],[4,0,8]];
const ROLES=[['연주','뿌리와 어린 시절'],['월주','계절·사회적 환경'],['일주','나 자신과 가까운 관계'],['시주','계획과 후반기']];
const NOTES={'비견':'자기 기준과 동료','겁재':'경쟁과 자원 공유','식신':'꾸준한 표현과 생산','상관':'기존 질서를 바꾸는 표현','편재':'거래와 넓은 자원 활용','정재':'생활 자원의 안정적 관리','편관':'과제와 압박에 대응','정관':'공식적 역할과 책임','편인':'새로운 학습 방식과 관찰','정인':'기초 공부·보호와 축적'};
const GP={'비겁':['비견','겁재'],'식상':['식신','상관'],'재성':['편재','정재'],'관성':['편관','정관'],'인성':['편인','정인']};
const GNOTE={'비겁':'독립성과 협력의 균형','식상':'생각을 밖으로 내보내는 방식','재성':'자원을 다루고 지출을 관리하는 방식','관성':'규칙과 책임을 감당하는 방식','인성':'배움과 기반을 쌓는 방식'};
const SEASON=['겨울','겨울','봄','봄','봄','여름','여름','여름','가을','가을','가을','겨울'];
const PAIRS=[[0,1],[2,11],[3,10],[4,9],[5,8],[6,7]];
const CLASH=[[0,6],[1,7],[2,8],[3,9],[4,10],[5,11]];
const STEMPAIR=[[0,5],[1,6],[2,7],[3,8],[4,9]];
// Membership-only checks misidentify identical branches as a harmony or clash.
// Both elements must match the two *different* ends of an actual pair.
const exactPair=(pairs,a,b)=>pairs.some(([x,y])=>(a===x&&b===y)||(a===y&&b===x));
const TRI=[[[8,0,4],'수국'],[[11,3,7],'목국'],[[2,6,10],'화국'],[[5,9,1],'금국']];
const DIR=[[[2,3,4],'봄 목방합'],[[5,6,7],'여름 화방합'],[[8,9,10],'가을 금방합'],[[11,0,1],'겨울 수방합']];
const mod=(x,n)=>((x%n)+n)%n;
const el=s=>E[Math.floor(s/2)];
const god=(d,s)=>{const diff=mod(Math.floor(s/2)-Math.floor(d/2),5),same=d%2===s%2;return(same?['비견','식신','편재','편관','편인']:['겁재','상관','정재','정관','정인'])[diff];};
const e=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const han=p=>S[p.s]+B[p.b]+'('+SH[p.s]+BH[p.b]+')';
const section=(id,title,content)=>'<article class="fd-block" id="'+id+'"><h3>'+title+'</h3>'+content+'</article>';
const table=(cols,rows)=>'<div class="fd-table-wrap"><table><thead><tr>'+cols.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const chips=items=>'<div class="fd-chips">'+items.map(x=>'<span class="fd-chip">'+x+'</span>').join('')+'</div>';
function render(p,profile,birthYear){
 const valid=q=>q&&Number.isInteger(q.s)&&q.s>=0&&q.s<10&&Number.isInteger(q.b)&&q.b>=0&&q.b<12;
 if(!p||!valid(p.year)||!valid(p.month)||!valid(p.day)||(p.hour&&!valid(p.hour)))return;
 const d=p.day.s, list=[['연주',p.year],['월주',p.month],['일주',p.day],['시주',p.hour]];
 const known=list.filter(x=>x[1]), count=Object.fromEntries(E.map(x=>[x,0]));
 let yang=0,yin=0;
 for(const [,q] of known){
   count[el(q.s)]++;count[BE[q.b]]++;
   yang+=(q.s%2===0?1:0)+(q.b%2===0?1:0);
   yin+=(q.s%2!==0?1:0)+(q.b%2!==0?1:0);
 }
 const order=Object.entries(count).sort((a,b)=>b[1]-a[1]);
 const pillarRows=list.map(([name,q],i)=>q?[
   '<strong>'+name+'</strong><div class="fd-muted">'+ROLES[i][1]+'</div>',
   '<strong>'+han(q)+'</strong>',
   name==='일주'?'일간(기준)':god(d,q.s)+'<div class="fd-muted">'+NOTES[god(d,q.s)]+'</div>',
   H[q.b].map((h,j)=>'<div>'+S[h]+'('+SH[h]+') · '+god(d,h)+(j===H[q.b].length-1?' <b>본기</b>':'')+'</div>').join('')
 ]:[name,'출생 시각 미상','계산 생략','시주가 필요합니다']);
 const surfaceGods=known.filter(x=>x[0]!=='일주').map(x=>god(d,x[1].s));
 const mainGods=known.map(([,q])=>god(d,H[q.b][H[q.b].length-1]));
 const gods=surfaceGods.concat(mainGods);
 const groups=Object.entries(GP).map(([name,items])=>({name,qty:gods.filter(x=>items.includes(x)).length,desc:GNOTE[name]})).sort((a,b)=>b.qty-a.qty);
 let mark=[];
 for(let i=0;i<known.length;i++)for(let j=i+1;j<known.length;j++){
   const [na,a]=known[i],[nb,b]=known[j];
    if(exactPair(PAIRS,a.b,b.b))mark.push('지지 육합 · '+na+' '+B[a.b]+' ↔ '+nb+' '+B[b.b]);
    if(exactPair(CLASH,a.b,b.b))mark.push('지지 충 · '+na+' '+B[a.b]+' ↔ '+nb+' '+B[b.b]);
    if(exactPair(STEMPAIR,a.s,b.s))mark.push('천간합 · '+na+' '+S[a.s]+' ↔ '+nb+' '+S[b.s]);
 }
 const bset=new Set(known.map(([,q])=>q.b));
 for(const [branches,name] of TRI)if(branches.every(b=>bset.has(b)))mark.push('삼합 · '+branches.map(b=>B[b]).join('·')+' '+name);
 for(const [branches,name] of DIR)if(branches.every(b=>bset.has(b)))mark.push('방합 · '+branches.map(b=>B[b]).join('·')+' '+name);
 const intro='<div class="fd-eyebrow">원국 감정 · 무료 상세 해석</div><h2>네 기둥의 겉과 속을 읽다</h2><p class="fd-intro">숫자와 표를 많이 보여 주는 것보다, 어떤 글자를 근거로 읽는지 이해하기 쉽게 정리했습니다. 먼저 핵심 요약을 확인하고, 궁금한 항목을 선택해 아래의 실제 명식표와 비교해 보세요.</p><nav class="fd-nav"><a href="#fd-4">명식 전체</a><a href="#fd-5">오행·음양</a><a href="#fd-6">십성</a><a href="#fd-7">합·충</a><a href="#fd-8">대운·세운</a><a href="#fd-9">실생활</a></nav>';
 const overview='<section class="fd-overview" aria-label="이번 사주의 핵심 요약">'
  +'<div class="fd-overview-kicker">THE READING AT A GLANCE</div><h3>먼저 읽는 세 가지 단서</h3>'
  +'<div class="fd-overview-grid">'
  +'<div class="fd-overview-card"><span>01 · 나를 읽는 기준</span><strong>일간 '+S[d]+'('+SH[d]+')</strong><p>'+el(d)+'의 글자입니다. 이것만으로 성격을 확정하지 않고, 다른 글자와의 관계를 함께 확인합니다.</p></div>'
  +'<div class="fd-overview-card"><span>02 · 계절과 자리</span><strong>월지 '+B[p.month.b]+'('+BH[p.month.b]+')</strong><p>'+SEASON[p.month.b]+'의 계절 상징입니다. 월주 '+han(p.month)+'과 일주 '+han(p.day)+'를 비교해 읽으세요.</p></div>'
  +'<div class="fd-overview-card"><span>03 · 반복되는 관계</span><strong>'+groups[0].name+' '+groups[0].qty+'회</strong><p>'+groups[0].desc+'. 겉천간(일간 제외)과 지지 본기를 센 참고 분포이며 힘의 점수가 아닙니다.</p></div>'
  +'</div></section>';
 const four=section('fd-4','第一 · 네 기둥과 숨은 천간',
   '<p class="fd-helper">시·일·월·연주를 나누어 확인합니다. 지장간 표기는 통상 조견표 순서이며 마지막 글자를 본기로 표시했습니다.</p>'+
   table(['기둥','간지','겉천간 십성','지장간과 십성'],pillarRows)+
   '<p class="fd-paragraph">당신의 일간은 <strong>'+S[d]+'('+SH[d]+')</strong>이며 '+el(d)+'의 기운으로 분류됩니다. 월주 '+han(p.month)+'은 '+SEASON[p.month.b]+'의 계절 상징을 담고 있습니다. 명식은 한 글자가 아니라 각 자리의 관계를 함께 읽는 전통 체계입니다.</p>');
 const balance=section('fd-5','第二 · 오행과 음양, 계절의 힘',
    chips(order.map(([k,n])=>k+' '+n+'글자'))+
    '<div class="fd-grid"><div class="fd-panel"><b>음양 겉글자</b><p>양 '+yang+'개 · 음 '+yin+'개 · 합계 '+(yang+yin)+'개</p></div>'+
    '<div class="fd-panel"><b>월령</b><p>월지 '+B[p.month.b]+'('+BH[p.month.b]+')은 '+SEASON[p.month.b]+'과 연결됩니다. 계절은 각 오행을 이해하는 맥락입니다.</p></div></div>'+
    '<p class="fd-paragraph">겉글자에서 가장 자주 나타난 것은 '+order[0][0]+'('+order[0][1]+'개), 가장 적게 나타난 것은 '+order[order.length-1][0]+'('+order[order.length-1][1]+'개)입니다. 이것은 천간·지지를 한 글자씩 센 분포이지, 용신·신강·신약이나 실제 오행의 강약을 확정한 결과는 아닙니다.</p>');
 const godsPart=section('fd-6','第三 · 십성의 다섯 계열',
   '<p class="fd-helper">겉천간(일간 제외)과 각 지지의 본기를 한 번씩 세어 분류합니다. 지장간 전체의 가중치는 포함하지 않습니다.</p>'+
   '<div class="fd-grid">'+groups.map(g=>'<div class="fd-panel"><b>'+g.name+' '+g.qty+'회</b><p>'+g.desc+'</p></div>').join('')+'</div>'+
   '<p class="fd-paragraph">두드러지는 상징은 <strong>'+groups[0].name+'</strong>('+groups[0].qty+'회)으로, '+groups[0].desc+'을 살펴보는 관점과 연결됩니다. 두 번째는 <strong>'+groups[1].name+'</strong>('+groups[1].qty+'회)입니다. 십성은 성격 진단이나 재산 등급이 아니라 천간 사이의 전통적인 관계 이름입니다.</p>');
 const relations=section('fd-7','第四 · 합·충과 기둥의 상호작용',
    (mark.length?chips(mark):'<p class="fd-paragraph">이번에 표시하는 주요 천간합·지지 육합·충·삼합·방합은 확인되지 않았습니다. 다른 관계가 전혀 없다는 뜻은 아닙니다.</p>')+
    '<p class="fd-paragraph">합은 글자들이 맞물리는 상징, 충은 상반된 방향이 마주하는 상징입니다. 특히 충을 사고·이별이 예정됐다는 의미로 해석하지 마세요. 명리의 관계 표식을 실제 생활의 관계와 대조할 때는 확인 가능한 사실부터 살펴보는 것이 좋습니다.</p>');
 const now=new Date().getFullYear();
 const annual=Array.from({length:3},(_,i)=>{const y=now+i, s=mod(y-4,10),b=mod(y-4,12);return [y+'년',han({s,b}),god(d,s),known.filter(([,q])=>exactPair(CLASH,q.b,b)).map(x=>x[0]).join('·')||'해당 충 표식 없음'];});
 let luck='<p class="fd-paragraph">대운의 방향과 시작 나이를 보려면 입력창의 전통 대운 계산 기준을 선택한 후 다시 풀이해 주세요. 출생 시간이 없으면 시작 시각에 오차가 있습니다.</p>';
 const start=Number(profile&&profile.startYears);
 if(profile&&(profile.sex==='male'||profile.sex==='female')&&Number.isFinite(start)&&start>0&&start<50){
   const dir=((p.year.s%2===0)===(profile.sex==='male'))?1:-1;
   const rows=Array.from({length:8},(_,i)=>{const s=mod(p.month.s+(i+1)*dir,10),b=mod(p.month.b+(i+1)*dir,12);return [String(i+1)+'대운',han({s,b}),(start+10*i).toFixed(1)+'세 전후',god(d,s)];});
   luck='<p class="fd-helper">전통 '+(dir===1?'순행':'역행')+' 기준 · 첫 대운 약 '+start.toFixed(1)+'세. 대운 시작 나이는 절입 간격을 사용한 근삿값이며 관례별 오차가 있습니다.</p>'+table(['단계','대운 간지','시작 연령','십성'],rows);
 }
 const years=section('fd-8','第五 · 대운 8단계와 앞으로 3년 세운',
   '<p class="fd-helper">세운은 입춘 이후의 연도 간지를 기준으로 표기합니다. 특정 사건이 일어난다는 예언은 아닙니다.</p>'+
   table(['연도','세운 간지','십성','원국 지지 충 표식'],annual)+'<h4>10년 단위 대운표</h4>'+luck);
  const lens={
   비겁:{habit:'사람들의 말을 들은 뒤에도 최종 선택만큼은 스스로 책임지고 싶어 하는 모습',counter:'혼자 처리할 수 있다는 생각 때문에 도움을 요청할 시점을 늦추는 모습',money:'이익의 크기 못지않게 누가 결정권을 쥐고 있는지를 살피는 판단',bond:'상대와 나의 몫을 분명하게 나누지 않으면 마음에 묵은 빚을 남기는 장면'},
   식상:{habit:'생각이 충분히 정리되기도 전에 새로운 방법을 먼저 떠올리고 시도하는 모습',counter:'표현할 길이 막히면 일에 대한 흥미까지 빨리 식는 모습',money:'숫자를 기다리기보다 새로운 일이나 가능성에 먼저 손이 가는 판단',bond:'상대가 결론만 듣고 싶을 때는 오히려 설명하고 싶은 말이 더 많아지는 장면'},
   재성:{habit:'작은 결정에서도 시간과 자원의 쓰임을 재빨리 계산하는 모습',counter:'눈앞에 열린 선택지를 놓치기 싫어 이미 정한 한도를 바꾸는 모습',money:'확실한 관리와 새 기회 사이에서 마음이 자주 저울질하는 판단',bond:'상대를 위해 실제로 무언가 해주었지만 정작 마음은 전해지지 않는 장면'},
   관성:{habit:'누가 지켜보지 않아도 먼저 기준을 정하고 책임을 맡는 모습',counter:'내 일이 아닌 부담까지 말없이 떠안고 뒤늦게 지치는 모습',money:'좋은 수익보다 그 선택이 감당 가능한지를 먼저 확인하는 판단',bond:'상대가 약속을 가볍게 여기면 내용보다 태도에서 먼저 거리가 생기는 장면'},
   인성:{habit:'급히 나서기 전에 맥락과 원리를 충분히 파악하려는 모습',counter:'더 알아야 한다는 생각에 시작할 타이밍을 놓치는 모습',money:'정보를 충분히 모을 때까지 결정을 미루거나 반대로 익숙한 방식만 고수하는 판단',bond:'상대의 말을 오래 헤아리다가 직접 확인할 질문을 뒤로 미루는 장면'}
  };
  const first=groups[0],second=groups[1],dominant=lens[first.name],support=lens[second.name];
  const monthName=god(d,p.month.s),monthPicture=NOTES[monthName];
  const dayPair=exactPair(PAIRS,p.month.b,p.day.b)?'월지와 일지에 육합의 짝이 있어 서로 닿는 방식을 읽게 합니다.':exactPair(CLASH,p.month.b,p.day.b)?'월지와 일지에 충의 짝이 있어 서로 다른 속도를 조율하는 장면을 떠올리게 합니다.':'월지와 일지 사이에 대표적인 육합·충은 없으며, 두 자리의 상징을 따로 살피는 편이 적절합니다.';
  const paragraphs=(items)=>items.map(x=>'<p>'+e(x)+'</p>').join('');
  const life=section('fd-9','먼저 읽는 그대의 네 가지 결',
    '<p class="fd-helper">당신의 일간 '+S[d]+'('+SH[d]+'), 월지 '+B[p.month.b]+'('+BH[p.month.b]+'), 가장 자주 등장한 십성 계열 '+first.name+'을 엮어 현실의 장면으로 풀었습니다. 아래 내용은 전통적 상징 해석이며 실제 삶과 다를 수 있습니다.</p>'+
    '<details open><summary>첫 번째 결 · 겉모습과 혼자 있을 때</summary>'+paragraphs([
       '이 명식은 '+first.name+'의 표식이 '+first.qty+'회, '+second.name+'의 표식이 '+second.qty+'회 나타납니다. 가장 먼저 읽히는 것은 '+dominant.habit+'입니다.',
       '그러나 그 아래에는 '+support.counter+'이 겹칠 수 있습니다. 그래서 밖에서 보이는 모습과 혼자 결정을 내리는 모습이 늘 똑같지는 않을 수 있습니다.',
       '그대의 실제 행동과 겹치는 장면이 있다면, 두 십성 계열이 같은 날 서로 다른 방향으로 작동한다고 읽어볼 만합니다.'
    ])+'</details>'+
    '<details><summary>두 번째 결 · 일과 사회에서 맡는 자리</summary>'+paragraphs([
       '월간 '+S[p.month.s]+'('+SH[p.month.s]+')는 일간에 대해 '+monthName+'입니다. '+monthPicture+'의 상징을 가진 글자로, 타인과 함께 일할 때 드러나는 기준을 읽는 근거입니다.',
       '이 자리에서 '+dominant.habit+'과 '+support.habit+'이 서로 겹칠 수 있습니다. 특히 역할이나 규칙이 모호한 상황에서는 어느 쪽을 먼저 택하느냐가 중요해집니다.',
       '능력이나 성공을 예언하는 것이 아닙니다. 다만 익숙한 상황에서 반복되는 선택의 순서를 살펴볼 실마리입니다.'
    ])+'</details>'+
    '<details><summary>세 번째 결 · 돈이 오갈 때 나타나는 태도</summary>'+paragraphs([
       '이 명식의 재성은 '+groups.find(g=>g.name==='재성').qty+'회로 집계됩니다. 재성은 재물의 액수가 아니라 자원을 다루는 관계를 가리키는 전통적 이름입니다.',
       '여기에 '+first.name+'의 성향을 겹쳐 읽으면 '+dominant.money+'이 떠오릅니다. 한편 '+second.name+'은 '+support.counter+'을 덧붙입니다.',
       '비슷한 갈림길에서 반복해서 쓴 기준이 무엇이었는지 확인하는 데 의미가 있습니다. 투자 결과나 수익 시점을 알려주는 값은 아닙니다.'
    ])+'</details>'+
    '<details><summary>네 번째 결 · 가까워질수록 드러나는 얼굴</summary>'+paragraphs([
       '가까운 관계의 일지는 '+B[p.day.b]+'('+BH[p.day.b]+'), 사회적 환경의 월지는 '+B[p.month.b]+'('+BH[p.month.b]+')입니다. '+dayPair,
       '십성의 가장 강한 표식인 '+first.name+'을 관계에 놓으면 '+dominant.bond+'을 떠올릴 수 있습니다. 그리고 '+second.name+'에서는 '+support.bond+'도 함께 나타납니다.',
       '이 해석은 상대가 실제로 무슨 생각을 하는지 알아낸 것이 아닙니다. 다만 가까운 사람 앞에서 스스로 보였던 태도를 다른 각도에서 다시 볼 수 있게 합니다.'
    ])+'</details><p class="fd-life-hint">이 네 갈래의 뒷이야기는 아래 네 통의 밀서에서 더 깊게 이어집니다.</p>');
  lifeRoot.innerHTML=life;
  root.innerHTML=intro+overview+four+balance+godsPart+relations+years+'<p class="fd-bottom">※ 한국 표준시 기록을 기준으로 계산하며, 지역별 태양시·자시 처리·월령·지장간·대운법 등은 유파에 따라 차이가 있을 수 있습니다. 전통 사주해석은 미래의 사건·재물·건강을 보장하지 않습니다.</p>';
}
window.addEventListener('saju:calculated',evt=>{try{render(evt.detail.pillars,evt.detail.profile,evt.detail.birthYear)}catch(err){console.error('free report',err);root.textContent='무료 상세 풀이를 표시하는 중 오류가 발생했습니다. 다시 계산해 주세요.';}});
})();
