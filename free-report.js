/* 사주밀서 v7.3: 상세 무료 원국 해설. 모든 해석은 전통문화 기반. */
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
const josa=(word,kind='join')=>{
  const code=String(word).charCodeAt(String(word).length-1)-0xac00;
  const final=code>=0&&code<11172?code%28:0;
  return kind==='topic'?(final?'은':'는'):kind==='subject'?(final?'이':'가'):(final?'과':'와');
};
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
 const intro='<div class="fd-eyebrow">원국 감정 · 무료 상세 해석</div><h2>네 기둥의 겉과 속을 읽다</h2><p class="fd-intro">먼저 계산한 명식의 핵심 세 가지를 읽고, 그 이유가 궁금할 때 상세 근거를 펼쳐 보세요. 결제 없이 명식·오행·십성·합충·대운·세운을 확인할 수 있습니다.</p>';
 const overview='<section class="fd-overview" aria-label="이번 사주의 핵심 요약">'
  +'<div class="fd-overview-kicker">THE READING AT A GLANCE</div><h3>먼저 읽는 세 가지 단서</h3>'
  +'<div class="fd-overview-grid">'
  +'<div class="fd-overview-card"><span>01 · 나를 읽는 기준</span><strong>일간 '+S[d]+'('+SH[d]+')</strong><p>'+el(d)+'의 글자입니다. 이것만으로 성격을 확정하지 않고, 다른 글자와의 관계를 함께 확인합니다.</p></div>'
  +'<div class="fd-overview-card"><span>02 · 계절과 자리</span><strong>월지 '+B[p.month.b]+'('+BH[p.month.b]+')</strong><p>'+SEASON[p.month.b]+'의 계절 상징입니다. 월주 '+han(p.month)+josa(B[p.month.b])+' 일주 '+han(p.day)+'를 비교해 읽으세요.</p></div>'
  +'<div class="fd-overview-card"><span>03 · 반복되는 관계</span><strong>'+groups[0].name+' '+groups[0].qty+'회</strong><p>'+groups[0].desc+'. 겉천간(일간 제외)과 지지 본기를 센 참고 분포이며 힘의 점수가 아닙니다.</p></div>'
  +'</div></section>';
 const four=section('fd-4','第一 · 네 기둥과 숨은 천간',
   '<p class="fd-helper">시·일·월·연주를 나누어 확인합니다. 지장간 표기는 통상 조견표 순서이며 마지막 글자를 본기로 표시했습니다.</p>'+
   table(['기둥','간지','겉천간 십성','지장간과 십성'],pillarRows)+
   '<p class="fd-paragraph">당신의 일간은 <strong>'+S[d]+'('+SH[d]+')</strong>이며 '+el(d)+'의 기운으로 분류됩니다. 월주 '+han(p.month)+josa(B[p.month.b],'topic')+' '+SEASON[p.month.b]+'의 계절 상징을 담고 있습니다. 명식은 한 글자가 아니라 각 자리의 관계를 함께 읽는 전통 체계입니다.</p>');
 const balance=section('fd-5','第二 · 오행과 음양, 계절의 힘',
    chips(order.map(([k,n])=>k+' '+n+'글자'))+
    '<div class="fd-grid"><div class="fd-panel"><b>음양 겉글자</b><p>양 '+yang+'개 · 음 '+yin+'개 · 합계 '+(yang+yin)+'개</p></div>'+
    '<div class="fd-panel"><b>월령</b><p>월지 '+B[p.month.b]+'('+BH[p.month.b]+')'+josa(B[p.month.b],'topic')+' '+SEASON[p.month.b]+'과 연결됩니다. 계절은 각 오행을 이해하는 맥락입니다.</p></div></div>'+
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
   table(['연도','세운 간지','십성','원국 지지 충 표식'],annual)+
   '<div class="fd-year-preview"><h4>나의 2027년, 정미년의 두 갈래</h4>'+
   '<p>2027년 정(丁)은 이 일간에서 <b>'+god(d,3)+'</b>('+NOTES[god(d,3)]+')이고, 미(未)의 본기 기(己)는 <b>'+god(d,5)+'</b>('+NOTES[god(d,5)]+')입니다. 하늘의 글자와 땅의 글자를 따로 보는 이유는 새해의 모든 일을 하나의 길흉으로 묶지 않기 위해서입니다.</p>'+
   '<p>일지 '+B[p.day.b]+josa(B[p.day.b])+' 새해의 미(未)는 '+(exactPair(CLASH,p.day.b,7)?'육충':exactPair(PAIRS,p.day.b,7)?'육합':p.day.b===7?'같은 글자':'대표적인 육합·충이 없는 조합')+'입니다. '+(exactPair(CLASH,p.day.b,7)?'가까운 생활에서 무엇을 바꾸어야 하는지 묻는 상징으로 읽되, 사고나 갈등을 예고하는 뜻은 아닙니다.':exactPair(PAIRS,p.day.b,7)?'관계와 역할이 맞물리는 경험을 떠올릴 수 있으나 실제 성사를 보장하지 않습니다.':'이 표식만으로 특정 달의 사건을 단정할 이유는 없습니다.')+'</p>'+
   '<a class="fd-year-more" href="/2027-fortune.html">2027년 월별 십성과 일지 관계 무료로 읽기 →</a></div><h4>10년 단위 대운표</h4>'+luck);
  const lens={
   비겁:{habit:'사람들의 말을 들은 뒤에도 최종 선택만큼은 스스로 책임지고 싶어 하는 모습',counter:'혼자 처리할 수 있다는 생각 때문에 도움을 요청할 시점을 늦추는 모습',money:'이익의 크기 못지않게 누가 결정권을 쥐고 있는지를 살피는 판단',bond:'상대와 나의 몫을 분명하게 나누지 않으면 마음에 묵은 빚을 남기는 장면'},
   식상:{habit:'생각이 충분히 정리되기도 전에 새로운 방법을 먼저 떠올리고 시도하는 모습',counter:'표현할 길이 막히면 일에 대한 흥미까지 빨리 식는 모습',money:'숫자를 기다리기보다 새로운 일이나 가능성에 먼저 손이 가는 판단',bond:'상대가 결론만 듣고 싶을 때는 오히려 설명하고 싶은 말이 더 많아지는 장면'},
   재성:{habit:'작은 결정에서도 시간과 자원의 쓰임을 재빨리 계산하는 모습',counter:'눈앞에 열린 선택지를 놓치기 싫어 이미 정한 한도를 바꾸는 모습',money:'확실한 관리와 새 기회 사이에서 마음이 자주 저울질하는 판단',bond:'상대를 위해 실제로 무언가 해주었지만 정작 마음은 전해지지 않는 장면'},
   관성:{habit:'누가 지켜보지 않아도 먼저 기준을 정하고 책임을 맡는 모습',counter:'내 일이 아닌 부담까지 말없이 떠안고 뒤늦게 지치는 모습',money:'좋은 수익보다 그 선택이 감당 가능한지를 먼저 확인하는 판단',bond:'상대가 약속을 가볍게 여기면 내용보다 태도에서 먼저 거리가 생기는 장면'},
   인성:{habit:'급히 나서기 전에 맥락과 원리를 충분히 파악하려는 모습',counter:'더 알아야 한다는 생각에 시작할 타이밍을 놓치는 모습',money:'정보를 충분히 모을 때까지 결정을 미루거나 반대로 익숙한 방식만 고수하는 판단',bond:'상대의 말을 오래 헤아리다가 직접 확인할 질문을 뒤로 미루는 장면'}
  };
  // A concrete first impression should be based on two independently calculated
  // chart positions, not a generic question or the paid story's first paragraph.
  const outside={
   비견:{name:'스스로 기준을 정하는 사람',scene:'남들이 정한 방법을 듣고도 마지막에는 자기 방식으로 다시 정리하려는 장면입니다. 함께하는 일에서도 최종 판단의 이유를 스스로 납득해야 움직입니다.'},
   겁재:{name:'몫과 공정함을 놓치지 않는 사람',scene:'누가 더 많이 애썼는지 말로 따지지 않아도 마음속 장부에는 남겨 두기 쉬운 결입니다. 같은 편인 줄 알았던 순간 경쟁심이 끼어드는 이유를 여기서 읽습니다.'},
   식신:{name:'작은 반복으로 신뢰를 쌓는 사람',scene:'눈에 띄는 한 번의 성과보다 오늘 맡은 것을 끝내고 내일도 같은 자리를 지키는 일이 익숙합니다. 대신 그 반복을 누가 알아주지 않으면 마음이 늦게 식을 수 있습니다.'},
   상관:{name:'어긋난 부분을 먼저 알아차리는 사람',scene:'다른 이들이 괜찮다고 넘긴 순서의 비효율이나 말의 모순을 먼저 발견하는 장면입니다. 고치려는 의도가 상대에게는 자신을 평가한다는 느낌으로 전해질 수 있습니다.'},
   편재:{name:'문이 열리면 먼저 살피는 사람',scene:'새로운 일이나 사람의 제안 앞에서 가능성을 빠르게 계산합니다. 그러나 기회가 동시에 여러 개 놓이면 하나를 끝내기 전에 다음 문을 보는 습관도 함께 살펴야 합니다.'},
   정재:{name:'작은 약속을 오래 기억하는 사람',scene:'시간과 비용, 역할을 한번 정하면 다음에도 그 기준이 유지되기를 바랍니다. 다른 사람에게는 사소한 일이라도 약속이 바뀌는 순간 그 이유부터 확인하고 싶어집니다.'},
   편관:{name:'압박 속에서 먼저 움직이는 사람',scene:'문제가 생기면 일단 손을 대고 해결 순서를 세우는 모습으로 읽습니다. 다만 아직 급하지 않은 일까지 스스로 긴급한 책임으로 바꿔 지는 장면을 주의 깊게 살펴야 합니다.'},
   정관:{name:'맡은 자리를 함부로 놓지 않는 사람',scene:'누가 지켜보지 않아도 약속과 절차를 지키려고 합니다. 그러나 책임을 다했다는 확신과 스스로 충분히 인정받았다는 감정은 서로 다른 문제입니다.'},
   편인:{name:'말하지 않은 뜻까지 헤아리는 사람',scene:'짧은 표정이나 낯선 말을 그냥 흘려보내기보다 안에 담긴 이유를 생각합니다. 단서가 적을수록 해석은 많아지고, 직접 확인하는 말은 오히려 늦어질 수 있습니다.'},
   정인:{name:'먼저 이해하고 받쳐 주는 사람',scene:'누군가 어려운 일을 말하면 조언하기 전에 그 사람이 처한 맥락을 헤아리려는 자리입니다. 이해하는 데 쓴 시간이 실제로 한 발 움직이는 일을 늦출 수도 있습니다.'}
  };
  const inside={
   비견:{name:'양보할 수 없는 자기 영역',scene:'가까운 사람이라도 내 일의 마지막 선택만큼은 스스로 내리고 싶은 결입니다. 무엇을 같이 결정하고 무엇은 혼자 결정할지 경계가 흐려지면 서운함이 남습니다.'},
   겁재:{name:'사랑보다 먼저 눈에 띄는 불균형',scene:'상대와 같은 일을 해도 부담이 한쪽으로 기울었다고 느끼는 순간이 오래 남을 수 있습니다. 계산적이라는 뜻보다 서로의 몫이 흐려질 때 불안해지는 상징입니다.'},
   식신:{name:'특별한 말보다 익숙한 생활',scene:'밥을 먹는 시각과 자주 주고받는 인사 같은 반복이 관계를 안정시키는 그림입니다. 그 시간이 깨졌을 때 비로소 얼마나 중요한 약속이었는지 깨닫는 장면입니다.'},
   상관:{name:'가까워질수록 숨기기 어려운 한마디',scene:'남에게는 삼킨 지적을 가까운 사람에게는 더 쉽게 건넬 수 있습니다. 정확한 말이더라도 상대가 그 말을 감당할 순간을 기다리는 일은 별개의 재능입니다.'},
   편재:{name:'함께 있어도 필요한 새로운 바람',scene:'좋아하는 사람과 안정된 시간을 보내면서도 새로운 경험을 원하게 되는 상징입니다. 그 움직임을 관계의 싫증으로 오해하지 않도록 사전에 설명하는 일이 중요해집니다.'},
   정재:{name:'생활 속에서 확인하고 싶은 성실함',scene:'큰 약속을 여러 번 말하는 것보다 작게 정한 일을 지켜 주는 모습을 더 오래 기억합니다. 상대에게 같은 기준이 있다는 전제부터 확인해야 하는 자리입니다.'},
   편관:{name:'침묵을 오래 두기 어려운 마음',scene:'연락이나 계획에 공백이 생기면 먼저 상황을 확인하고 싶어질 수 있습니다. 지키고 싶은 마음이 상대에게 부담으로 들리지 않도록 속도를 조절하는 장면입니다.'},
   정관:{name:'익숙함 속에서도 지키고 싶은 원칙',scene:'가까운 사이라서 괜찮다는 말보다 가까운 사이일수록 약속을 지켜야 한다는 쪽으로 마음이 움직입니다. 규칙을 만들 때 상대의 목소리도 들어갔는지가 관건입니다.'},
   편인:{name:'조용해질 때 더 바빠지는 생각',scene:'말수가 줄었다고 마음이 비어 있는 것은 아닙니다. 오히려 그날의 말과 표정을 다시 돌아보는 시간일 수 있지요. 그러나 혼자 만든 해석이 반드시 상대의 뜻은 아닙니다.'},
   정인:{name:'내 편이라는 한마디에 남는 마음',scene:'길게 설명하지 않아도 이해받았다는 감정이 관계의 바탕이 됩니다. 반대로 그 기대를 말하지 않으면 상대에게는 필요한 돌봄의 방식이 보이지 않을 수 있습니다.'}
  };
  const first=groups[0],second=groups[1],dominant=lens[first.name],support=lens[second.name];
  const monthName=god(d,p.month.s),monthPicture=NOTES[monthName];
  const rootStem=H[p.day.b][H[p.day.b].length-1],rootName=god(d,rootStem);
  const outsideRole=outside[monthName],insideRole=inside[rootName];
  const dayPair=exactPair(PAIRS,p.month.b,p.day.b)?'월지와 일지에 육합의 짝이 있어 서로 닿는 방식을 읽게 합니다.':exactPair(CLASH,p.month.b,p.day.b)?'월지와 일지에 충의 짝이 있어 서로 다른 속도를 조율하는 장면을 떠올리게 합니다.':'월지와 일지 사이에 대표적인 육합·충은 없으며, 두 자리의 상징을 따로 살피는 편이 적절합니다.';
  const paragraphs=(items)=>items.map(x=>'<p>'+e(x)+'</p>').join('');
  const contrast=monthName===rootName
   ?'바깥의 월간과 가까운 일지의 정기가 모두 '+monthName+'입니다. 같은 성향을 두 자리에서 다시 보게 되므로, 장점과 부담이 함께 강해지는 순간을 떠올려 볼 수 있습니다.'
   :'바깥의 월간은 '+monthName+', 가까운 일지의 정기는 '+rootName+'입니다. 하나는 사람들 앞에 놓인 역할이고 다른 하나는 일상의 가까운 자리이니, 서로 다르게 읽히는 까닭이 생깁니다.';
  const life=section('fd-9','원국에서 먼저 드러나는 네 장면',
    '<div class="fd-verdict"><span>原局直讀 · 첫 번째 판독</span><h4>밖에서는 '+e(outsideRole.name)+'<br>가까운 자리에는 '+e(insideRole.name)+'</h4><p>'+e(contrast)+'</p><small>근거 · 일간 '+S[d]+'('+SH[d]+') · 월간 '+S[p.month.s]+'('+monthName+') · 일지 '+B[p.day.b]+'의 정기 '+S[rootStem]+'('+rootName+')</small></div>'+
    '<p class="fd-helper">먼저 실제 명식에서 두 자리의 십성을 비교했습니다. 아래 장면은 명리학의 상징을 현실적인 언어로 옮긴 해석이며, 그대의 실제 경험을 알고 쓴 사실 진술은 아닙니다.</p>'+
    '<details open><summary>第一 · 남들이 기억하는 모습과 혼자 남는 마음</summary>'+paragraphs([
       '월간 '+S[p.month.s]+'('+SH[p.month.s]+')의 '+monthName+'을 사람들 앞의 모습으로 펼치면, '+outsideRole.scene,
       '그런데 가까운 일지 '+B[p.day.b]+'('+BH[p.day.b]+')의 정기는 '+S[rootStem]+'('+SH[rootStem]+'), 십성으로는 '+rootName+'입니다. 이 자리에는 '+insideRole.scene,
       monthName===rootName?'두 자리가 같은 이름으로 분류된다는 점이 눈에 띕니다. 겉으로도 속으로도 비슷한 기준을 붙들 때, 상대에게는 그것이 일관성으로 보일 수도 고집으로 보일 수도 있습니다.':'이렇게 바깥의 역할과 가까운 자리의 이름이 다릅니다. 남들이 기억하는 모습과 스스로 오래 붙드는 감정이 꼭 한 문장으로 일치하지 않는다는 것이 이 명식의 첫 번째 반전입니다.'
    ])+'<div class="fd-scene-evidence">월간 십성 '+monthName+' ↔ 일지 정기 십성 '+rootName+' · 서로 다른 자리의 비교</div></details>'+
    '<details><summary>第二 · 일을 맡으면 생기는 두 가지 속도</summary>'+paragraphs([
       '겉천간과 각 지지의 본기를 함께 세면 '+first.name+'이 '+first.qty+'회, '+second.name+'이 '+second.qty+'회입니다. '+first.name+'의 바탕에서는 '+dominant.habit+'이 먼저 눈에 띕니다.',
       '반면 '+second.name+'이 더하는 움직임은 '+support.counter+'입니다. 처음에는 일을 잘 굴러가게 하는 두 힘이지만, 요구가 겹치는 순간에는 어느 하나를 뒤로 미뤄야 하는 장면이 생깁니다.',
       '월간이 가리키는 '+monthPicture+'의 상징까지 더하면, 남이 보는 역할과 내가 실제로 감당할 수 있는 몫 사이의 거리를 확인하는 데 이 비교가 쓰입니다.'
    ])+'<div class="fd-scene-evidence">십성 계열 분포 '+first.name+' '+first.qty+'회 · '+second.name+' '+second.qty+'회 · 월간 '+monthName+'</div></details>'+
    '<details><summary>第三 · 돈 앞에서 달라지는 선택의 기준</summary>'+paragraphs([
       '이 명식에서 겉천간과 지지 본기로 집계한 재성은 '+groups.find(g=>g.name==='재성').qty+'회입니다. 이 숫자는 부자의 크기나 돈이 들어올 시점을 뜻하지 않습니다.',
       '오히려 '+first.name+'의 바탕에서 '+dominant.money+'이 움직이는 장면을 읽습니다. 여기에 '+second.name+'의 '+support.counter+'이 겹치면, 기회와 부담을 같은 저울에 올리는 방식이 달라집니다.',
       '큰돈이 아니라 작은 소비와 시간 약속에서도 무엇을 먼저 계산하는지 떠올려 보십시오. 실제 금전 운세의 좋고 나쁨보다 그 기준의 순서가 이 장의 핵심입니다.'
    ])+'<div class="fd-scene-evidence">재성 '+groups.find(g=>g.name==='재성').qty+'회 · 비교 기준 '+first.name+' / '+second.name+'</div></details>'+
    '<details><summary>第四 · 가까운 사람 앞에서 달라지는 말</summary>'+paragraphs([
       '일지 '+B[p.day.b]+'('+BH[p.day.b]+')'+josa(B[p.day.b])+' 월지 '+B[p.month.b]+'('+BH[p.month.b]+')를 따로 놓고 봅니다. '+dayPair,
       '그런 가운데 '+first.name+'의 상징에서는 '+dominant.bond+'이, '+second.name+'의 상징에서는 '+support.bond+'이 읽힙니다. 같은 애정도 기대하는 역할이 다르면 다른 언어로 전달되기 쉽습니다.',
       '상대의 실제 마음을 예언하는 문장은 아닙니다. 다만 그대가 가까운 사이에서 무엇을 당연하게 여겼는지 다시 보게 하는 전통적 표식입니다.'
    ])+'<div class="fd-scene-evidence">일지 '+B[p.day.b]+' · 월지 '+B[p.month.b]+' · 주요 십성 '+first.name+' / '+second.name+'</div></details>'+
    '<div class="fd-free-route"><strong>이 풀이가 어디서 나왔는지 더 보고 싶다면</strong><p>네 기둥·지장간·오행·합충·대운과 3년 세운표까지 아래에서 모두 무료로 대조할 수 있습니다.</p><a href="#free-deep-report">무료 원국 근거 전체 보기 ↘</a></div>'+
    '<p class="fd-life-hint">여기까지 읽은 네 장면은 모두 무료입니다. 아래에서 출생정보의 계산 근거도 끝까지 확인할 수 있습니다. 그 뒤에는 선택의 대가·재물·2027년·인연을 각기 다른 질문으로 펼치는 네 통의 이야기가 기다립니다. 첫 문단을 보고 계속 읽을지 결정하세요.</p>');
  // Chart-specific free takeaway before the detailed reading.
  const quick='<section class="fd-overview fd-free-quick" aria-label="무료 사주 세 줄 요약">'+
   '<div class="fd-overview-kicker">FREE · THREE TAKEAWAYS</div><h3>내 사주, 먼저 기억할 세 가지</h3>'+
   '<div class="fd-overview-grid">'+
   '<div class="fd-overview-card"><span>01 · 드러나는 강점</span><strong>'+e(outsideRole.name)+'</strong><p>'+e(outsideRole.scene.split('. ')[0]+'.')+'</p></div>'+
   '<div class="fd-overview-card"><span>02 · 조심할 반복</span><strong>'+e(second.name)+'의 또 다른 얼굴</strong><p>'+e(support.counter)+'</p></div>'+
   '<div class="fd-overview-card"><span>03 · 이번 주 나의 질문</span><strong>말과 마음의 거리</strong><p>사람들 앞의 '+e(monthName)+'와 가까운 자리의 '+e(rootName)+' 중 어느 기준을 먼저 설명해야 할까요?</p></div>'+
   '</div><p class="fd-helper">전통 명식에 따른 상징적 질문입니다. 아래 네 장면과 계산 근거는 모두 무료입니다.</p></section>';
  lifeRoot.innerHTML=quick+life;
  const evidenceNav='<nav class="fd-nav" aria-label="무료 상세 근거 목차"><a href="#fd-4">네 기둥</a><a href="#fd-5">오행·음양</a><a href="#fd-6">십성</a><a href="#fd-7">합·충</a><a href="#fd-8">대운·세운</a></nav>';
  const sourceNote='<p class="fd-bottom">※ 한국 표준시 기록을 기준으로 계산하며, 지역별 태양시·자시 처리·월령·지장간·대운법 등은 유파에 따라 차이가 있을 수 있습니다. 전통 사주해석은 미래의 사건·재물·건강을 보장하지 않습니다.</p>';
  root.innerHTML=intro+overview+
   '<details class="fd-free-evidence" id="fd-free-evidence"><summary><span><strong>명식의 계산 근거 전체 보기</strong><small>네 기둥 · 오행 · 십성 · 합충 · 대운 · 세운까지 무료</small></span><span class="fd-evidence-icon" aria-hidden="true">＋</span></summary><div class="fd-evidence-body">'+evidenceNav+four+balance+godsPart+relations+years+sourceNote+'</div></details>';
}
if(typeof root.addEventListener==='function')root.addEventListener('click',evt=>{
 const link=evt.target.closest('a[href^="#fd-"]');
 if(!link)return;
 const target=document.getElementById(link.getAttribute('href').slice(1));
 if(target&&root.contains(target)){
  const details=document.getElementById('fd-free-evidence');
  if(details)details.open=true;
 }
});
window.addEventListener('saju:calculated',evt=>{try{render(evt.detail.pillars,evt.detail.profile,evt.detail.birthYear)}catch(err){console.error('free report',err);root.textContent='무료 상세 풀이를 표시하는 중 오류가 발생했습니다. 다시 계산해 주세요.';}});
})();
