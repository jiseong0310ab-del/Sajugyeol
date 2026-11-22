/* 사주밀서 2027: 일주와 월별 절기 간지를 교차하는 무료 신년 감정. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  if (!$('form') || !$('months')) return;
  const S = ['갑','을','병','정','무','기','경','신','임','계'];
  const B = ['자','축','인','묘','진','사','오','미','신','유','술','해'];
  const H = ['甲','乙','丙','丁','戊','己','庚','辛','壬','癸'];
  const BH = ['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'];
  const ELEMENT = ['목','화','토','금','수'];
  const ROOT = [9,5,0,1,4,2,3,5,6,7,4,8];
  const MONTHS = [
    {s:7,b:1,boundary:'소한 무렵',year:2026},
    {s:8,b:2,boundary:'입춘 무렵',year:2027},
    {s:9,b:3,boundary:'경칩 무렵',year:2027},
    {s:0,b:4,boundary:'청명 무렵',year:2027},
    {s:1,b:5,boundary:'입하 무렵',year:2027},
    {s:2,b:6,boundary:'망종 무렵',year:2027},
    {s:3,b:7,boundary:'소서 무렵',year:2027},
    {s:4,b:8,boundary:'입추 무렵',year:2027},
    {s:5,b:9,boundary:'백로 무렵',year:2027},
    {s:6,b:10,boundary:'한로 무렵',year:2027},
    {s:7,b:11,boundary:'입동 무렵',year:2027},
    {s:8,b:0,boundary:'대설 무렵',year:2027}
  ];
  const MONTH_SCENES = [
    '아직 완성되지 않은 계획을 현실의 일정과 맞춰 보는 달',
    '새로운 역할이 들어올 때 시작의 조건부터 살펴보는 달',
    '말로 정리한 생각을 첫 결과물로 시험해 보는 달',
    '상대의 기대와 내가 지킬 기준을 분리해야 하는 달',
    '낯선 제안의 매력과 실제 비용을 함께 확인하는 달',
    '이미 시작한 일의 속도를 조율하고 책임을 다듬는 달',
    '올해의 한가운데서 선택과 소진을 나란히 보는 달',
    '성과를 남기는 방식과 다른 사람의 시선을 다시 정하는 달',
    '말보다 숫자와 일정으로 진행 상태를 확인하는 달',
    '오래 지킨 약속의 의미를 서로 다르게 읽을 수 있는 달',
    '새로운 시도보다 남길 것과 정리할 것을 골라 보는 달',
    '다음 해에 가져갈 선택과 놓아둘 질문을 구별하는 달'
  ];
  const GOD = {
    비견:{name:'나의 기준',work:'동료와 역할을 나눌 때 내가 끝까지 맡을 부분을 정해 보십시오.',money:'남들과 같은 선택이라는 이유보다 내 조건에 맞는지를 먼저 확인할 때입니다.',bond:'가까운 사람에게도 각자가 결정할 수 있는 몫을 남겨 두는 일이 중요합니다.',ask:'나만의 기준을 지키면서도 타인과 함께 정할 수 있는 일은 무엇인가?'},
    겁재:{name:'경쟁과 분담',work:'비슷한 위치의 사람과 비교하는 대신 책임과 성과의 기준을 적어 보십시오.',money:'공동 지출과 빌려주는 돈에는 금액뿐 아니라 종료 조건도 필요합니다.',bond:'마음의 공평함과 실제 부담의 분배가 같은지 확인해 보십시오.',ask:'상대와 내가 맡은 몫을 서로 똑같이 이해하고 있는가?'},
    식신:{name:'꾸준한 생산',work:'완벽한 기획보다 매주 남길 수 있는 작은 결과물 하나를 먼저 정해 보십시오.',money:'당장 큰 수익을 기대하기보다 반복 비용과 유지 가능성을 살필 때입니다.',bond:'거창한 약속보다 반복해 지킬 수 있는 생활의 리듬이 말을 대신할 수 있습니다.',ask:'이번 달 끝에 실제로 남겨 둘 결과물은 무엇인가?'},
    상관:{name:'다르게 표현하는 힘',work:'기존 방식의 문제를 발견했다면 대안과 실행 순서를 함께 제시해 보십시오.',money:'새로운 방법이 떠오를수록 계약의 작은 글씨와 숨은 비용을 확인하십시오.',bond:'정확한 지적과 상대가 들을 준비가 된 말은 다를 수 있습니다.',ask:'바꾸고 싶은 규칙 하나와 그 규칙을 지켜야 하는 이유를 모두 적을 수 있는가?'},
    편재:{name:'외부 기회',work:'바깥에서 온 제안을 받아들이기 전 내 시간과 자원이 얼마나 필요한지 계산하십시오.',money:'가능한 이익과 감당할 수 있는 손실을 같은 종이에 적어 보십시오.',bond:'새로운 사람이나 경험에 마음이 움직일 때 오래된 약속을 놓치지 않도록 살피십시오.',ask:'눈에 띄는 기회 중 나중에 다시 되돌릴 수 있는 선택은 무엇인가?'},
    정재:{name:'일상의 관리',work:'한 번 세운 계획이 실제 일정과 비용에 맞는지 차분하게 고쳐 보십시오.',money:'새 수입을 상상하기 전에 반복되는 고정지출부터 확인하십시오.',bond:'작게 정한 약속이 계속 지켜지는지 서로의 기대를 확인할 때입니다.',ask:'매주 같은 기준으로 점검할 숫자 하나는 무엇인가?'},
    편관:{name:'압박과 결단',work:'빨리 해결해야 하는 일과 지금 당장 답할 필요 없는 일을 분리하십시오.',money:'촉박하게 결정하라는 요구에는 먼저 시간을 달라고 말할 수 있어야 합니다.',bond:'도우려는 마음이 상대의 선택권을 좁히지는 않았는지 돌아보십시오.',ask:'누가 정한 기한인지 확인하지 않고 서두른 일이 있는가?'},
    정관:{name:'책임과 신뢰',work:'맡은 일을 성실히 처리하되 역할의 범위와 마감 기준을 분명히 적으십시오.',money:'안전하다는 말보다 실제 조건과 기록을 확인하는 습관을 세우십시오.',bond:'약속의 내용뿐 아니라 두 사람이 함께 정한 약속인지 살펴보십시오.',ask:'내가 지키는 규칙 중 지금도 필요한 것은 무엇인가?'},
    편인:{name:'새로운 관찰',work:'자료를 모으는 일과 직접 해 보는 일을 구분해 작은 시도를 남기십시오.',money:'충분한 정보를 모았다는 느낌과 검증한 사실을 구별하십시오.',bond:'상대가 말하지 않은 의도를 추측하기보다 짧은 질문으로 확인하십시오.',ask:'더 알아보지 않고 오늘 시험할 수 있는 최소한의 행동은 무엇인가?'},
    정인:{name:'기초와 축적',work:'이미 배우고 익힌 것을 남에게 설명하거나 기록할 틀로 만들어 보십시오.',money:'익숙한 방식만 믿지 말고 현재의 숫자와 비교하십시오.',bond:'도움을 주고받는 관계라면 필요한 도움의 형태를 직접 물어보십시오.',ask:'지금까지 쌓아 온 것 가운데 다시 꺼내 쓸 수 있는 지식은 무엇인가?'}
  };
  const N=(x,m)=>((x%m)+m)%m;
  const josa=(word,kind)=>{
    const last=String(word).charCodeAt(String(word).length-1)-0xac00;
    const final=last>=0&&last<11172?last%28:0;
    if(kind==='subject')return final?'이':'가';
    if(kind==='topic')return final?'은':'는';
    if(kind==='object')return final?'을':'를';
    if(kind==='join')return final?'과':'와';
    if(kind==='route')return final&&final!==8?'으로':'로';
    return '';
  };
  const exact=(pairs,x,y)=>pairs.some(([a,b])=>(x===a&&y===b)||(x===b&&y===a));
  const CLASH=[[0,6],[1,7],[2,8],[3,9],[4,10],[5,11]];
  const HARMONY=[[0,1],[2,11],[3,10],[4,9],[5,8],[6,7]];
  const PHASE=['장생','목욕','관대','건록','제왕','쇠','병','사','묘','절','태','양'];
  const PHASE_START=[11,6,2,9,2,9,5,0,8,3];
  const PHASE_NOTE={장생:'새로운 토대를 살피는 자리',목욕:'시도를 조율하는 자리',관대:'역할을 넓혀 보는 자리',건록:'스스로 세운 기준을 지키는 자리',제왕:'힘의 속도를 조절하는 자리',쇠:'이미 가진 자원을 관리하는 자리',병:'지나온 습관을 점검하는 자리',사:'한 가지를 정리하는 자리',묘:'축적한 것을 보존하는 자리',절:'익숙한 선택을 바꾸어 보는 자리',태:'아직 드러나지 않은 가능성을 구상하는 자리',양:'새 단계에 필요한 환경을 가꾸는 자리'};
  const element = s=>ELEMENT[Math.floor(s/2)];
  function god(s,t){const d=N(Math.floor(t/2)-Math.floor(s/2),5),same=s%2===t%2;return (same?['비견','식신','편재','편관','편인']:['겁재','상관','정재','정관','정인'])[d];}
  function phase(s,b){return PHASE[N(s%2===0?b-PHASE_START[s]:PHASE_START[s]-b,12)];}
  function dayPillar(y,m,d){
    const date=new Date(Date.UTC(y,m-1,d));
    if(!Number.isInteger(y)||y<1900||y>2027||date.getUTCFullYear()!==y||date.getUTCMonth()!==m-1||date.getUTCDate()!==d)throw Error('양력 생년월일을 확인해 주세요.');
    const n=Math.round((Date.UTC(y,m-1,d)-Date.UTC(2000,0,1))/86400000);
    return {s:N(4+n,10),b:N(6+n,12)};
  }
  function relation(a,b,period='이번 달'){
    if(a===b)return '같은 지지가 겹칩니다. 익숙한 기준이 한층 크게 느껴질 수 있지만, 한 가지 경험으로 길흉을 정할 수는 없습니다.';
    if(exact(CLASH,a,b))return '일지 '+B[a]+josa(B[a],'join')+' '+period+' '+B[b]+josa(B[b],'topic')+' 육충의 짝입니다. 가까운 생활과 바깥 일정의 속도가 어긋나는 상황을 점검하는 상징으로 읽습니다. 이것이 다툼이나 사고의 예고는 아닙니다.';
    if(exact(HARMONY,a,b))return '일지 '+B[a]+josa(B[a],'join')+' '+period+' '+B[b]+josa(B[b],'topic')+' 육합의 짝입니다. 가까운 사람과 역할이 맞물리는 장면을 상상할 수 있지만, 실제 화합을 보장하는 표식은 아닙니다.';
    return '일지 '+B[a]+josa(B[a],'join')+' '+period+' '+B[b]+' 사이에는 대표적인 육합·충이 없습니다. 따라서 억지로 사건을 만들기보다 각각의 십성과 생활 자리를 따로 비교합니다.';
  }
  let p=null;
  function readMonth(i){
    const data=MONTHS[i],main=$('months');
    Array.from(main.children).forEach((btn,n)=>{btn.classList.toggle('active',n===i);btn.setAttribute('aria-pressed',String(n===i));});
    const g=god(p.s,data.s),root=god(p.s,ROOT[data.b]),role=GOD[g],stage=phase(p.s,data.b),j=relation(p.b,data.b);
    const label=S[data.s]+B[data.b]+'('+H[data.s]+BH[data.b]+')';
    $('month-sub').textContent=(i+1)+'월 중순 기준 · '+label+' · '+data.boundary+'에 절입 전환';
    $('month-title').textContent=(i+1)+'월 · '+role.name+josa(role.name,'object')+' 읽는 편지';
    $('month-story').textContent=`${MONTH_SCENES[i]}입니다. 그대의 일간 ${S[p.s]}(${H[p.s]})${josa(S[p.s],'subject')} 이 달의 천간 ${S[data.s]}을 만나면 ${g}, 지지 ${B[data.b]}의 본기를 만나면 ${root}${josa(root,'route')} 분류됩니다. 같은 달이라도 다른 일간에는 다른 이름의 해석이 붙습니다.\n\n[일과 돈에서 읽는 갈림길]\n${role.work} ${role.money} ${g===root?'월간과 지지 본기의 십성이 같으니 한 기준이 반복해 나타나는 장면을 살펴보십시오.':'월간의 십성 '+g+josa(g,'join')+' 지지 본기의 '+root+josa(root,'subject')+' 서로 다르므로, 두 기준 중 어떤 것을 먼저 적용해야 할지 구분해 보십시오.'}\n\n[관계와 마음의 자리]\n${j} ${role.bond}\n\n[12운성과 이번 달에 남길 질문]\n그대의 일간에서 ${B[data.b]}${josa(B[data.b],'topic')} 12운성 ${stage}, 곧 ${PHASE_NOTE[stage]}로 읽힙니다. “${role.ask}”에 직접 답을 적어 보십시오. 답을 쓰기 어렵다면 떠오른 실제 장면을 하나만 적어도 좋습니다.\n\n※ 이 달의 간지는 ${data.boundary} 이후를 기준으로 한 중순의 표식입니다. 절입 전에는 앞선 월주가 적용됩니다. ${data.year===2026?'1월은 입춘 전이므로 정미년이 아니라 병오년의 끝자락입니다. ':''}사주밀서의 편지는 미래 사건의 발생 여부를 예언하지 않습니다.`;
  }
  $('form').addEventListener('submit',e=>{
    e.preventDefault();
    try{p=dayPillar(+$('year').value,+$('month').value,+$('day').value);}catch(err){alert(err.message);return;}
    const yearGod=god(p.s,3),yearBranch=god(p.s,ROOT[7]);
    const marker=relation(p.b,7,'2027년 세운');
    $('year-head').textContent=S[p.s]+B[p.b]+'일주와 2027년 정미년';
    $('year-lead').textContent=`그대의 일간은 ${S[p.s]}(${H[p.s]}), 일지는 ${B[p.b]}(${BH[p.b]})입니다. 2027년의 정(丁)은 ${yearGod}, 미(未)의 본기는 ${yearBranch}${josa(yearBranch,'route')} 그대를 비춥니다.\n\n[올해의 첫 단서] 천간 ${yearGod}${josa(yearGod,'topic')} ${GOD[yearGod].name}, 지지 본기의 ${yearBranch}${josa(yearBranch,'topic')} ${GOD[yearBranch].name}이라는 서로 다른 질문을 남깁니다. ${marker}\n\n월별 편지는 그달의 천간 십성·지지 본기·일지 관계·12운성을 함께 대조합니다. 같은 연도에 태어나더라도 일주가 다르면 실제로 다른 해석이 열립니다. 각 편지 아래에는 계산 근거와 절기 경계도 표시했습니다.`;
    const el=$('months');el.textContent='';
    for(let i=0;i<12;i++){const btn=document.createElement('button');btn.type='button';btn.textContent=(i+1)+'월';btn.addEventListener('click',()=>readMonth(i));el.append(btn);}
    $('result').classList.add('active');readMonth(0);$('result').scrollIntoView({behavior:'smooth'});
  });
  // Expose pure calculations for automated checks without exposing any personal data.
  window.SAJUGYEOL_ANNUAL_2027={dayPillar, god, relation, phase, months:MONTHS};
})();
