// SajuGyeol secure paid report gateway for Cloudflare Pages Advanced Mode.
// Deploy this file with index.html. Never put PAYAPP_LINKKEY, PAYAPP_LINKVAL or PAYAPP_REQUEST_KEY in HTML.

function buildSajuStories(p){
  // Mirror this function in index.html (free teaser) and _worker.js (paid report).
  if(!p||!p.day||!p.month||!p.year)return [];
  const stems=['갑','을','병','정','무','기','경','신','임','계'];
  const branches=['자','축','인','묘','진','사','오','미','신','유','술','해'];
  const hiddenRoots=[9,5,0,1,4,2,3,5,6,7,4,8];
  const tenGroups=['비겁','식상','재성','관성','인성'];
  const godGroup={
    비견:'비겁',겁재:'비겁',식신:'식상',상관:'식상',편재:'재성',
    정재:'재성',편관:'관성',정관:'관성',편인:'인성',정인:'인성'
  };
  const getGod=(day,other)=>{
    const d=((Math.floor(other/2)-Math.floor(day/2))%5+5)%5;
    return (day%2===other%2?['비견','식신','편재','편관','편인']:['겁재','상관','정재','정관','정인'])[d];
  };
  const pillars=[p.year,p.month,p.day,...(p.hour?[p.hour]:[])];
  const counts={비겁:0,식상:0,재성:0,관성:0,인성:0};
  for(const x of [p.year,p.month,...(p.hour?[p.hour]:[])])counts[godGroup[getGod(p.day.s,x.s)]]++;
  for(const x of pillars)counts[godGroup[getGod(p.day.s,hiddenRoots[x.b])]]++;
  const ranked=tenGroups.slice().sort((a,b)=>counts[b]-counts[a]);
  const dominant=ranked[0],support=ranked[1],dayName=stems[p.day.s],monthName=branches[p.month.b],dayBranch=branches[p.day.b];
  const clashPairs=[[0,6],[1,7],[2,8],[3,9],[4,10],[5,11]];
  const harmonyPairs=[[0,1],[2,11],[3,10],[4,9],[5,8],[6,7]];
  const pair=(table,a,b)=>table.some(([x,y])=>(a===x&&b===y)||(a===y&&b===x));
  const relation=pair(clashPairs,p.month.b,p.day.b)?'충':pair(harmonyPairs,p.month.b,p.day.b)?'육합':'없음';
  const relationReading={
    충:'월지와 일지가 충을 이루니, 밖에서 요구받는 역할과 가까운 관계에서 원하는 것이 어긋나는 장면을 하나의 상징으로 읽습니다. 다툼이나 이별이 예정됐다는 뜻은 아닙니다.',
    육합:'월지와 일지가 육합을 이루니, 사람과 역할이 가까워질 때 생기는 기대의 무게를 함께 살피게 됩니다. 관계의 성패를 보장하는 징표는 아닙니다.',
    없음:'월지와 일지에 대표적인 육합·충은 없습니다. 따라서 이 두 글자만으로 관계의 화합이나 충돌을 단정하지 않습니다.'
  };
  const cards={
    비겁:{
      shadow:[
        '여럿이 같은 답을 골라도, 그 결론이 납득되지 않으면 마음 한편에 오래 남는 기질이 보입니다. 겉으로는 고개를 끄덕여도 자신만의 판단을 끝내 버리지는 못하지요.',
        '이 사주에서 먼저 눈에 띄는 것은 강한 자기 기준입니다. 단지 고집이 세다는 뜻이 아닙니다. 남이 정해 준 성공보다 자신이 책임질 수 있는 선택을 더 중요하게 여기는 모습에 가깝습니다.',
        '그대가 정말 두려워하는 것은 남에게 지는 일이 아닐 수 있습니다. 자신의 뜻을 접은 채 얻은 결과를 끝내 자기 것으로 여기지 못하는 일입니다.',
        '혼자 모든 짐을 들려고 할 때, 바로 그 독립심이 발목을 잡습니다. 의지할 사람을 고르는 능력 역시 주도권의 일부임을 잊지 말아야 합니다.'
      ],
      money:[
        '누군가와 함께 돈을 쓰거나 일을 벌일 때, 금액보다도 누가 결정권을 쥐는지가 마음에 걸리는 편입니다. 작은 분담이라도 기준이 흐려지면 오래 기억하게 되지요.',
        '비겁이 눈에 띄는 명식은 자원의 많고 적음보다 공동의 몫과 나의 몫을 구별하는 태도를 이야기의 중심에 놓습니다.',
        '당신에게 큰 기회는 혼자 쟁취하는 일보다, 함께 나눌 권한과 책임을 분명히 정하는 자리에서 시험대에 오릅니다.',
        '두 사람의 이름이 올라간 계약서에서는 금액보다 먼저 결정권과 손실 분담을 읽으십시오. 좋은 인연도 흐린 약속 앞에서는 흔들립니다.'
      ],
      bond:[
        '가까운 사람에게 도움을 청하는 일보다 혼자 해결한 뒤 알리는 일이 더 편하게 느껴질 수 있습니다. 상대가 서운해하는 이유를 나중에야 알게 되는 장면이지요.',
        '이 기질에는 사람을 밀어내고 싶어서가 아니라 자기 몫을 스스로 감당하려는 마음이 깔려 있습니다.',
        '그러나 그대가 혼자 지킨다고 여긴 평온이, 상대에게는 자신이 필요 없다는 신호로 들릴 수 있습니다.',
        '관계가 깊어질수록 허락해야 하는 것은 간섭이 아니라 참여입니다. 혼자 결정한 뒤 통보하는 방식이 반복되는지 살펴볼 대목입니다.'
      ]
    },
    식상:{
      shadow:[
        '머릿속에서 할 말이 다 정리되기도 전에 입에서 다음 생각이 먼저 나오는 때가 있습니다. 반대로 하고 싶은 말을 막아 두면 일에 대한 흥미 자체가 빠르게 식기도 하지요.',
        '표현과 생산의 기운이 두드러진 명식입니다. 이 기질은 결과물보다 새로운 시도를 떠올리는 순간에 강하게 반응합니다.',
        '그러나 그대의 두 번째 얼굴은 끝없는 자유를 원하는 사람이 아닙니다. 자신의 말을 제대로 받아들여 줄 단 한 사람을 기다리는 모습일 수도 있습니다.',
        '발상이 많을수록 마무리는 별개의 재능이 됩니다. 새로 시작하는 힘과 하나를 끝내는 힘을 같은 것으로 여기지 마십시오.'
      ],
      money:[
        '새로운 생각이 떠오를 때마다 그 생각을 바로 시험해 보고 싶어집니다. 지출의 시작도 필요한 물건보다 ‘이걸 해 보면 어떨까’ 하는 구상에서 비롯될 수 있지요.',
        '식상은 손으로 만들고 밖으로 표현하는 작용과 연결됩니다. 그래서 이 이야기의 돈은 가만히 기다리는 재물이 아니라, 무엇을 실제로 만들어 보였는가에 초점이 있습니다.',
        '문제는 아이디어의 가치가 아니라 아이디어를 검증하기 전에 준비 비용부터 커지는 순간입니다.',
        '먼저 작게 완성해 남에게 보여 주십시오. 반응을 보기 전부터 다음 도구와 다음 계획에 돈을 쓰는 버릇이 생기는지 경계해야 합니다.'
      ],
      bond:[
        '좋은 뜻으로 말을 덧붙였는데 상대의 표정이 갑자기 굳는 일이 있을 수 있습니다. 당신은 설명을 보탰을 뿐인데, 상대는 평가받는다고 느끼는 장면입니다.',
        '식상의 언어는 생각을 밖으로 내보내는 데 익숙하지만, 말이 잘 전달되는 것과 마음이 닿는 것은 다른 문제입니다.',
        '그대가 말을 잘한다는 사실이 곧 상대의 침묵까지 읽고 있다는 뜻은 아닙니다.',
        '말을 줄이라는 뜻은 아닙니다. 상대가 조언을 원하는지, 그저 들어 주기를 바라는지 구별하는 순간 관계의 결이 달라집니다.'
      ]
    },
    재성:{
      shadow:[
        '작은 소비에는 의외로 계산이 세밀한데, 마음에 꼭 든 대상 앞에서는 오랫동안 세운 기준이 한순간에 느슨해질 수 있습니다.',
        '재성이 두드러질 때 보이는 것은 돈만의 문제가 아닙니다. 시간과 애정까지 어디에 얼마나 쓸지를 가늠하는 현실적인 감각입니다.',
        '남들은 당신을 계산적인 사람이라 보기도 하겠지만, 그대가 가장 크게 움직이는 때는 숫자가 아니라 가치가 충분하다고 느껴지는 순간입니다.',
        '한 번 가치 있다고 판단한 대상을 지키려다 이미 지나간 선택까지 붙드는 일이 없는지 보아야 합니다. 좋은 판단도 시간이 지나면 다시 계산해야 합니다.'
      ],
      money:[
        '가격을 비교할 때는 작은 차이도 놓치지 않으려 하지만, 정작 큰 결정을 내린 뒤에는 ‘이번만큼은 예외’라는 말로 자신을 설득할 수 있습니다.',
        '이 명식에서는 재성이 다른 범주보다 눈에 띕니다. 자원을 다루는 판단이 중요한 주제로 떠오르지만, 재산의 크기나 수입을 예고하는 표식은 아닙니다.',
        '돈이 찾아온 날보다 중요한 것은 돈을 쓰기로 마음먹은 순간입니다. 기회가 선명해 보일수록 스스로 세운 규칙을 바꾸기 쉬워지지요.',
        '그대의 장점은 무엇이 가치 있는지 가늠하는 눈입니다. 그 눈을 지키려면 예상 이익과 함께 되돌릴 수 없는 비용을 먼저 보십시오.'
      ],
      bond:[
        '가까운 사람을 챙길 때 말보다 시간이나 실제 도움을 먼저 내어 주는 성향이 나타날 수 있습니다. 상대가 그것을 알아주지 못하면 서운함도 조용히 쌓이지요.',
        '재성의 이미지가 관계에 닿을 때는 애정의 크기보다 애정을 어떤 행동으로 보여 주는가에 무게가 실립니다.',
        '그러나 그대가 많이 해 주었다는 사실과 상대가 원했던 것이 같다는 보장은 없습니다.',
        '정성과 보답을 같은 저울에 올려놓는 순간 관계는 쉽게 지칩니다. 도움의 양보다 서로의 기대를 먼저 확인해야 할 때가 있습니다.'
      ]
    },
    관성:{
      shadow:[
        '남이 맡긴 일은 끝까지 책임지면서도, 정작 자신이 원하는 일은 뒤로 미루는 장면이 생기기 쉽습니다. 누군가 기대를 걸면 쉬겠다는 말부터 삼키게 되지요.',
        '이 사주에서 도드라진 관성은 규칙과 책임에 반응하는 방식을 상징합니다. 남들이 보는 신중함 뒤에는 실망시키고 싶지 않은 마음이 겹쳐 있을 수 있습니다.',
        '그대의 두 번째 얼굴은 질서를 지키는 사람의 반대편에 있습니다. 모든 기대를 내려놓고 자신의 뜻대로 움직이고 싶은 마음이 바로 그것입니다.',
        '가장 조용한 거절이 가장 어려운 결단이 될 때가 있습니다. 책임을 다하는 일과 끝나지 않는 책임을 떠맡는 일은 구별해야 합니다.'
      ],
      money:[
        '돈에 관한 결정을 내릴 때 얻을 액수보다 실수했을 때의 책임이 먼저 떠오를 수 있습니다. 다른 사람의 돈이 얽혀 있으면 그 무게는 더욱 커지지요.',
        '관성이 두드러진 명식에서는 신뢰와 절차를 지키려는 태도가 금전 선택에도 비쳐 보입니다.',
        '하지만 원칙을 지키는 것과 남이 정한 규칙을 끝없이 떠안는 것은 다릅니다. 거절해야 할 계약 앞에서도 책임감이 먼저 나설 수 있습니다.',
        '그대가 서명할 때 살필 것은 수익의 약속만이 아닙니다. 계약을 그만둘 수 있는 조건이 분명한지 먼저 읽어야 합니다.'
      ],
      bond:[
        '상대의 약속이 어긋났을 때 바로 화를 내기보다는 한 번 더 지켜볼 수 있습니다. 그러나 같은 일이 반복되면 갑자기 말이 짧아지는 순간이 오지요.',
        '관성의 관계 언어에는 신뢰와 역할의 무게가 실립니다. 사랑한다는 말보다 약속을 실제로 지키는지를 더 중요하게 느낄 수 있습니다.',
        '그대가 침묵을 선택한 순간 상대는 화가 풀렸다고 여기지만, 실은 마음속 기준이 다시 쓰이고 있을지 모릅니다.',
        '상대가 알아주리라 믿고 남겨 둔 경계는 전해지지 않은 약속과 같습니다. 중요한 기준은 조용해지기 전에 말로 남겨야 합니다.'
      ]
    },
    인성:{
      shadow:[
        '남의 고민에는 차분하게 답을 찾아 주면서, 자신의 문제 앞에서는 더 많은 자료가 필요하다고 느끼는 기질이 나타납니다. 해결책을 알고도 첫걸음을 늦추는 장면이지요.',
        '인성이 두드러진 명식은 관찰과 이해를 먼저 쌓는 방식과 맞닿습니다. 생각이 얕아서 망설이는 것이 아니라, 생각이 너무 많아 움직임이 늦어지는 것입니다.',
        '그대의 숨은 얼굴은 조심스러운 사람이 아니라 새로운 세계를 남보다 먼저 상상해 본 사람일 수 있습니다.',
        '모든 경우를 이해한 뒤 움직이려 하면 계절이 바뀌도록 문을 열지 못합니다. 때로는 한 가지 사실만 확인하고 나서는 지혜도 필요합니다.'
      ],
      money:[
        '새로운 기회를 보면 곧바로 손을 뻗기보다 먼저 자료를 모으고 남의 경험을 찾아볼 수 있습니다. 그러나 확인할 정보가 늘어날수록 결론은 멀어지기도 하지요.',
        '인성의 기운은 배움과 축적에 가깝습니다. 돈을 다룰 때도 지식이 안전을 지켜 준다고 여기는 태도로 나타날 수 있습니다.',
        '그런데 지식을 더 얻는 일이 실제 위험을 줄이는 일과 언제나 같은 것은 아닙니다.',
        '그대가 경계할 것은 성급함만이 아닙니다. 결정을 미루는 동안 지불하는 시간과 기회비용도 하나의 비용임을 잊지 마십시오.'
      ],
      bond:[
        '상대가 말을 마치기도 전에 그 말의 배경을 짐작하는 일이 있을 수 있습니다. 그런데 그 짐작을 확인하지 않은 채 혼자 결론을 내리는 순간 오해가 시작됩니다.',
        '인성의 관계 언어는 이해와 해석에 가깝습니다. 남의 마음을 깊게 생각한다는 장점이 때로는 질문 하나를 아끼게 만듭니다.',
        '그대가 상대의 마음을 오래 헤아렸다는 사실이, 그 마음을 실제로 들었다는 뜻은 아닙니다.',
        '가까운 사이일수록 통찰보다 확인이 필요할 때가 있습니다. 추측을 사실로 굳히기 전에 한 번 더 물으십시오.'
      ]
    }
  };
  const secondSigns={
    비겁:'여기에 비겁의 표식도 겹칩니다. 다른 사람의 의견을 듣되, 결정의 주도권만큼은 쉽게 넘기지 않으려는 순간이 더 선명해질 수 있습니다.',
    식상:'여기에 식상의 표식도 겹칩니다. 속으로 정리한 생각이 말이나 행동으로 먼저 튀어나와 뒤늦게 스스로 놀라는 장면이 생길 수 있습니다.',
    재성:'여기에 재성의 표식도 겹칩니다. 감정의 문제를 두고도 투입한 시간과 얻은 결과를 조용히 계산하는 태도가 함께 나타날 수 있습니다.',
    관성:'여기에 관성의 표식도 겹칩니다. 내 마음보다 남이 기대하는 역할을 먼저 챙기고 뒤늦게 피로를 깨닫는 모습이 함께 드러날 수 있습니다.',
    인성:'여기에 인성의 표식도 겹칩니다. 행동하기 전에 설명할 이유를 찾아 두려는 습관이 결단의 속도를 늦출 수 있습니다.'
  };
  const moneyCue={
    비겁:'여럿이 함께 움직이는 자금일수록 누가 결정하고 누가 책임지는지부터 마음에 걸리기 쉽습니다.',
    식상:'새로운 구상을 떠올린 날에는 아직 확인되지 않은 가능성에도 먼저 비용을 쓰고 싶어질 수 있습니다.',
    재성:'같은 물건도 어디에서 어떻게 사느냐에 따라 만족이 달라지니, 비교하는 시간이 길어질 수 있습니다.',
    관성:'계약이나 공동의 약속이 걸린 돈 앞에서는 이익보다 책임의 범위를 먼저 헤아릴 수 있습니다.',
    인성:'가격표보다 후기와 사례를 더 오래 읽고, 충분한 근거가 쌓여야 지갑을 열고 싶어질 수 있습니다.'
  };
  const bondCue={
    비겁:'특히 상대가 의견을 대신 정하려 들면, 평소보다 자기 기준을 분명히 세우려는 태도가 나타날 수 있습니다.',
    식상:'서운한 마음을 숨긴 채 있다가도 어느 순간 한꺼번에 설명하고 싶어지는 모습이 겹칠 수 있습니다.',
    재성:'말 대신 시간을 내거나 실제 도움을 주는 방식으로 마음을 전하려는 기질도 함께 보입니다.',
    관성:'서로 약속했던 일을 얼마나 지키는지가 관계의 온도를 가늠하는 기준이 될 수 있습니다.',
    인성:'상대의 말보다 그 말 뒤에 숨은 뜻을 먼저 헤아리는 습관이 관계에 영향을 줄 수 있습니다.'
  };
  const relationCue={
    충:' 가까운 자리의 기대와 바깥 역할의 기운이 어긋나는 충의 짝이 있어, 그 차이가 이야기의 단서로 읽힙니다.',
    육합:' 두 자리는 육합의 짝으로, 가까워질수록 생기는 기대의 무게를 함께 읽게 합니다.',
    없음:''
  };
  const main=cards[dominant],secondary=cards[support];
  const evidence=`[명식의 실마리]\n일간 ${dayName} · 월지 ${monthName} · 겉천간과 지지 정기를 합산한 ${dominant} ${counts[dominant]}회, ${support} ${counts[support]}회. 본 해석은 전통 십성 분류를 바탕으로 한 상징적 가능성이며, 실제 성격이나 사건을 단정하지 않습니다.`;
  const shadow=main.shadow;
  const yearGod=getGod(p.day.s,3),yearGroup=godGroup[yearGod],yearSignals={
    비겁:['내 몫의 결정을 남에게 맡겨 두었던 자리','남이 정한 방향을 그대로 따르는 일보다 스스로 선택한 결과를 책임지는 일이 부각됩니다.','선택의 주인이 누구인지 분명히 하는 것'],
    식상:['오랫동안 말이나 생각으로만 남겨 두었던 구상','입 밖으로 꺼낸 말이 실제 결과물이 되기까지의 거리가 중요한 주제로 떠오릅니다.','작게라도 완성해 세상에 내어놓는 것'],
    재성:['시간과 돈을 어디에 써야 할지 다시 계산하는 자리','새로운 가능성을 살피는 눈만큼 이미 가진 자원을 보존하는 기준도 중요해집니다.','기회의 크기보다 남길 수 있는 몫을 먼저 계산하는 것'],
    관성:['누군가의 기대 때문에 오래 붙들고 있던 역할','맡을 책임과 내려놓을 책임을 구별하는 문제가 한 해의 상징적 주제로 읽힙니다.','지킬 약속의 범위를 분명히 하는 것'],
    인성:['알면서도 아직 실천하지 못한 하나의 배움','정보와 준비가 실제 행동을 대신하지 않도록 하는 일이 중요한 주제로 떠오릅니다.','배운 것을 현실의 작은 행동으로 바꾸는 것']
  };
  const yearLine=yearSignals[yearGroup];
  const yearRel=[];
  for(const [nm,x] of [['연지',p.year],['월지',p.month],['일지',p.day],...(p.hour?[['시지',p.hour]]:[])]) {
    if(pair(clashPairs,x.b,7))yearRel.push(`${nm} ${branches[x.b]}와 2027년 미(未)의 충`);
    else if(pair(harmonyPairs,x.b,7))yearRel.push(`${nm} ${branches[x.b]}와 2027년 미(未)의 육합`);
  }
  const yearNote=yearRel.length?`원국에서 ${yearRel.join(', ')}이 확인됩니다. 이는 상징적 관계 표식이며 특정 사건이나 그 날짜를 예언하는 것은 아닙니다.`:'원국과 2027년 미(未) 사이에는 대표적인 육합·충 표식이 확인되지 않습니다. 이것은 좋은 일이나 나쁜 일의 부재를 뜻하지 않습니다.';
  const bond=main.bond,wealth=main.money;
  return [
    {
      key:'shadow',order:'密書一',title:'남들이 보지 못한 당신의 두 번째 얼굴',
      lead:`${shadow[0]}\n\n${shadow[1]}\n\n${secondSigns[support]}\n\n그러나 이것이 전부는 아닙니다. 타인이 보는 모습과 그대가 혼자 품고 있는 마음 사이에는 또 하나의 결이 숨어 있습니다.`,
      continuation:`${shadow[2]}\n\n${relationReading[relation]}\n\n${shadow[3]}\n\n${evidence}`
    },
    {
      key:'loop',order:'密書二',title:'재물 앞에서 드러나는 진짜 선택',
      lead:`${wealth[0]}\n\n${wealth[1]}\n\n${moneyCue[support]}\n\n그러나 재물을 다루는 기질은 얻는 순간보다 선택의 경계에서 더 선명하게 드러납니다.`,
      continuation:`${wealth[2]}\n\n${secondary.money[0]}\n\n${wealth[3]}\n\n[명식의 실마리]\n겉천간과 지지 정기에서 ${dominant} ${counts[dominant]}회, 재성 ${counts.재성}회가 나타납니다. 십성의 출현 횟수는 재산 규모나 수익 가능성을 나타내지 않습니다.`
    },
    {
      key:'peak',order:'密書三',title:'2027년 정미년이 남기는 편지',
      lead:`2027년의 간지는 정미(丁未)입니다. 그 정(丁)이 그대의 일간 ${dayName}과 만날 때 ${yearGod}의 관계가 됩니다.\n\n올해의 편지가 건드리는 것은 ${yearLine[0]}입니다.\n\n눈여겨볼 것은 미래에 일어날 사건의 이름보다, 같은 상황 앞에서 어떤 선택을 반복하게 되는가입니다.`,
      continuation:`${yearLine[1]}\n\n${yearNote}\n\n편지는 다음과 같은 문장으로 끝납니다.\n\n“변화는 먼 곳에서 오는 것이 아닙니다. ${yearLine[2]}에서 시작됩니다.”\n\n[명식의 실마리]\n2027년 정미(丁未) · 일간 ${dayName} 기준 천간 ${yearGod}. 대운·세운은 전통적인 시간 분류이며 실제 사건의 발생을 확정하지 않습니다.`
    },
    {
      key:'turn',order:'密書四',title:'인연이 어긋날 때 드러나는 두 목소리',
      lead:`${bond[0]}\n\n${bond[1]}\n\n${bondCue[support]}${relationCue[relation]}\n\n그대가 옳다고 여긴 한 장면이 상대에게는 전혀 다른 기억으로 남을 수도 있습니다.`,
      continuation:`${bond[2]}\n\n${relationReading[relation]}\n\n${bond[3]}\n\n[명식의 실마리]\n일지 ${dayBranch} · 월지 ${monthName} · 두 자리의 대표 관계 ${relation==='없음'?'별도 육합·충 없음':relation}. ${dominant}의 전통적 이미지를 관계의 서사로 각색한 것이며, 상대의 속마음을 판정하지 않습니다.`
    }
  ];
}

const PRICE_KRW = 10000;
const STEMS = ['갑','을','병','정','무','기','경','신','임','계'];
const HANJA = ['甲','乙','丙','丁','戊','己','庚','辛','壬','癸'];
const SE = ['목','목','화','화','토','토','금','금','수','수'];
const BE = ['수','토','목','목','토','화','화','토','금','금','토','수'];
const EL = ['목','화','토','금','수'];
const ELEMENTS = {
  목: {idea:'성장과 계획',strength:'가능성을 발견하고 길을 개척하려는 태도',caution:'속도를 내다가 이미 쌓인 기반을 잊지 않는 것',practice:'장기 목표 하나를 일주일 단위의 행동으로 나눠 보세요.'},
  화: {idea:'표현과 연결',strength:'생각을 밖으로 전하고 주변에 동기를 주는 힘',caution:'강한 몰입 뒤의 회복 시간을 의식하는 것',practice:'내 에너지가 올라갈 때와 고갈될 때의 신호를 적어 보세요.'},
  토: {idea:'안정과 조율',strength:'서로 다른 의견과 역할 사이에서 균형점을 찾는 능력',caution:'책임을 혼자 떠안지 않는 것',practice:'내가 맡은 일과 타인에게 맡길 일을 분리해 보세요.'},
  금: {idea:'판단과 정리',strength:'기준을 세우고 핵심을 빠르게 구분하는 집중력',caution:'완벽한 판단을 기다리느라 시도를 늦추지 않는 것',practice:'중요한 선택 하나에 필요한 기준을 세 가지만 남겨 보세요.'},
  수: {idea:'탐색과 유연성',strength:'정보를 연결하고 다양한 가능성을 비교하는 사고',caution:'생각의 양이 행동의 양을 대신하지 않게 하는 것',practice:'더 조사하기보다 작은 실험으로 확인할 질문을 하나 고르세요.'}
};
// Deliberately interpretation-oriented, not deterministic fortune predictions.
const PERSONALITY = [
 {symbol:'큰 나무',core:'방향이 분명할 때 오래 버티는 추진력이 살아납니다. 목표와 원칙이 중요한 만큼, 성과가 더딜 때도 내가 세운 기준을 믿고 싶어 하는 면이 있습니다.',risk:'한 번 정한 계획을 수정하는 일이 패배처럼 느껴질 수 있습니다. 변화가 생겼을 때 방향은 유지하되 방법은 바꿀 수 있다는 관점이 도움이 됩니다.',relation:'상대에게는 신뢰와 일관성을 중요하게 여기되, 각자의 성장 속도가 다르다는 사실을 인정할 때 관계가 한결 편안해집니다.',work:'기획, 구조 설계, 팀의 방향 설정처럼 장기적 그림을 세우는 일에서 강점을 발견할 수 있습니다. 계획을 실제 실행 단계로 잘게 쪼개는 습관이 열쇠입니다.',money:'큰 목표를 위해 현재 자원을 과감히 투입하고 싶을 수 있습니다. 하지만 남겨둘 안전자금을 별도 규칙으로 정해 두는 편이 장기적인 선택의 폭을 넓혀줍니다.'},
 {symbol:'풀과 덩굴',core:'변하는 환경 속에서 자신의 길을 찾는 이미지입니다. 한 번에 크게 밀어붙이기보다 작은 조정과 연결을 반복하면서 성과를 만드는 방식에 어울립니다.',risk:'다른 사람에게 맞추는 능력이 커질수록 내 의사가 뒤로 밀릴 수 있습니다. 거절해야 할 지점을 미리 정의해 보세요.',relation:'상대의 말 속 미묘한 감정을 알아차리는 데 관심이 많을 수 있습니다. 추측보다는 직접 확인하는 대화가 오해를 줄여줍니다.',work:'협업, 편집, 디자인, 고객 경험 개선 등 관찰한 것을 세심하게 다듬는 역할이 잘 맞을 수 있습니다.',money:'소액을 여러 곳에 나누어 쓰다 보면 전체 흐름을 놓치기 쉽습니다. 월별로 고정비와 선택 지출을 분리해 보세요.'},
 {symbol:'태양',core:'생각을 공유하고 사람을 움직이게 하는 상징입니다. 자신이 납득한 방향에는 빠르게 열의를 보이지만, 주변도 같은 속도라고 가정하지 않는 것이 중요합니다.',risk:'강한 의욕을 매일 같은 강도로 유지하려 하면 소진될 수 있습니다. 쉬는 날을 실행 계획의 일부로 포함하세요.',relation:'솔직한 표현은 힘이 되지만 때로는 상대에게 압박으로 느껴질 수 있습니다. 조언 전에 듣는 시간을 충분히 가져 보세요.',work:'대외 소통, 발표, 콘텐츠, 팀의 분위기를 만드는 역할에서 자기 표현을 활용할 수 있습니다.',money:'기분이 고조될 때 지출이나 결정을 확대하지 않도록, 중요한 금전 결정은 하루 뒤에 재검토하는 장치를 마련해 보세요.'},
 {symbol:'촛불',core:'작은 차이를 감지하고 집중하는 빛의 이미지입니다. 하나의 일에 의미를 발견하면 깊이 파고드는 힘을 떠올리게 합니다.',risk:'섬세함이 지나치면 사소한 변수까지 모두 책임져야 할 것처럼 느껴질 수 있습니다. 충분함의 기준을 만드는 게 도움이 됩니다.',relation:'한 번 쌓인 신뢰를 오래 기억하는 편에 가깝다는 상징입니다. 불편한 점도 작을 때 말해 두면 감정이 쌓이지 않습니다.',work:'연구, 기획 세부 조정, 창작, 사용자의 작은 불편을 발견하는 일에 에너지를 쓸 수 있습니다.',money:'완벽한 준비에 비용을 들이기보다 실제로 작게 검증하고 다음 지출을 결정하는 방식이 효과적일 수 있습니다.'},
 {symbol:'산',core:'책임과 지속성, 믿을 만한 토대의 이미지입니다. 한 번 시작한 일을 쉽게 포기하지 않으려는 마음을 자신의 장점으로 발전시킬 수 있습니다.',risk:'오래 버틴 것이 곧 올바른 선택이라는 뜻은 아닙니다. 중단 기준을 미리 정해 두면 오히려 책임 있는 판단을 할 수 있습니다.',relation:'행동으로 신뢰를 보여주려는 태도는 강점이지만, 마음을 직접 설명하는 일도 중요한 관계 기술입니다.',work:'운영, 일정 관리, 품질 유지, 꾸준한 개선 프로젝트처럼 책임 범위가 분명한 분야에서 힘을 발휘할 수 있습니다.',money:'예측 가능한 지출과 비상 자금을 중시하는 규칙을 만들면 장기 계획을 안정적으로 실행하기 쉽습니다.'},
 {symbol:'기름진 땅',core:'사람과 아이디어를 키우는 땅의 이미지입니다. 주변의 필요를 읽어 조율하고, 여러 요소를 하나의 결과로 연결하는 성향을 상징합니다.',risk:'도움이 필요한 곳마다 응답하다 보면 자신의 목표가 밀릴 수 있습니다. 먼저 해결해야 하는 문제를 하나만 골라 보세요.',relation:'관계를 돌보는 능력이 관계의 모든 책임을 떠안는 일로 바뀌지 않도록 상호성을 점검하는 게 좋습니다.',work:'교육, 운영 지원, 서비스 설계, 고객 관리처럼 성장과 관리를 함께 필요로 하는 일에 적합한 면을 찾을 수 있습니다.',money:'주변을 위해 쓰는 비용과 나를 위한 비용을 분명히 나누고, 매달 먼저 남길 돈을 정해 보세요.'},
 {symbol:'단단한 쇠',core:'결단과 원칙을 담은 금속의 이미지입니다. 우선순위가 명확하면 빠르게 실행하고, 모호한 상황에서는 기준을 만들고 싶어 할 수 있습니다.',risk:'결론을 서둘러 내리면 중요한 맥락을 놓칠 수 있습니다. 판단 전에 반대 근거를 하나라도 적어 보세요.',relation:'명확함이 장점이지만 상대는 공감이 먼저 필요할 때도 있습니다. 해결책을 말하기 전에 감정을 확인하는 질문을 써 보세요.',work:'분석, 문제 해결, 최적화, 결단이 필요한 역할에서 강점을 활용할 수 있습니다.',money:'수익률보다 감당 가능한 손실을 먼저 적는 규칙이 충동적 결정을 줄이는 데 도움이 됩니다.'},
 {symbol:'보석',core:'정교하게 다듬어지는 금속의 이미지입니다. 완성도와 디테일을 중시하고 작은 개선이 모여 큰 차이를 만든다는 점에 의미를 둘 수 있습니다.',risk:'기준이 높을수록 결과를 공개하는 시점이 늦어질 수 있습니다. 70% 수준에서 먼저 시험해 보는 실험이 필요합니다.',relation:'상대의 말과 행동을 세심하게 살피는 태도가 장점이지만 완벽한 표현을 기대하면 서운함이 쌓일 수 있습니다.',work:'디자인, 검수, 브랜딩, 분석, 정교한 창작처럼 세부 차이가 가치가 되는 영역을 탐색해 보세요.',money:'좋은 것을 사고 싶은 마음과 지금 필요한 것을 구분하면 선택의 만족도가 높아질 수 있습니다.'},
 {symbol:'큰 강과 바다',core:'여러 길을 이어 흐르는 물의 이미지입니다. 다양한 주제를 연결해 새로운 가능성을 탐색하는 사고를 떠올리게 합니다.',risk:'선택지가 많을수록 오늘 해야 하는 한 가지가 흐려질 수 있습니다. 탐색의 종료 시간을 정해 두세요.',relation:'서로 다른 관점을 이해하려는 태도가 자산이 될 수 있습니다. 다만 감정이 필요한 대화에서 논리만 앞세우지 않도록 해 보세요.',work:'기술, 기획, 리서치, 콘텐츠, 여러 영역을 잇는 프로젝트에서 강점을 활용할 수 있습니다.',money:'기회가 보일 때마다 자금을 움직이는 습관보다 사전에 정한 기준과 지출 상한이 도움이 됩니다.'},
 {symbol:'비와 이슬',core:'조용히 스며드는 물의 이미지입니다. 보이지 않는 변화에 민감하게 반응하고, 생각을 깊게 다듬는 힘을 상징합니다.',risk:'가능성을 오래 검토하는 동안 실행의 순간이 지나갈 수 있습니다. 작고 되돌릴 수 있는 행동부터 시작해 보세요.',relation:'말하지 않은 마음까지 이해하려 하기보다 직접 확인하는 질문이 관계를 선명하게 합니다.',work:'관찰, 기록, 글쓰기, 문제 진단, 세심한 사용자 경험 설계에서 자신의 능력을 시험해 볼 수 있습니다.',money:'불안할 때 정보를 지나치게 탐색하는 습관을 줄이고, 확인할 숫자와 시점을 미리 정해 두세요.'}
];
function json(payload,status=200){return new Response(JSON.stringify(payload),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});}
function validPillar(p){return p && typeof p==='object' && Number.isInteger(p.s)&&p.s>=0&&p.s<=9&&Number.isInteger(p.b)&&p.b>=0&&p.b<=11;}
function cleanPillars(v){if(!v||!validPillar(v.year)||!validPillar(v.month)||!validPillar(v.day)||!(v.hour==null||validPillar(v.hour)))return null;return {year:{s:v.year.s,b:v.year.b},month:{s:v.month.s,b:v.month.b},day:{s:v.day.s,b:v.day.b},hour:v.hour?{s:v.hour.s,b:v.hour.b}:null};}
function cleanBirth(v){
 if(!v||!Number.isInteger(v.y)||!Number.isInteger(v.m)||!Number.isInteger(v.d)||v.y<1900||v.y>2027)return null;
 const dt=new Date(Date.UTC(v.y,v.m-1,v.d));
 return dt.getUTCFullYear()===v.y&&dt.getUTCMonth()===v.m-1&&dt.getUTCDate()===v.d?{y:v.y,m:v.m,d:v.d}:null;
}
function cleanCompatibility(v){
 const a=cleanBirth(v?.a),b=cleanBirth(v?.b);
 return a&&b?{kind:'compatibility',a,b}:null;
}
function dayByBirth(v){
 const n=Math.round((Date.UTC(v.y,v.m-1,v.d)-Date.UTC(2000,0,1))/86400000);
 const mod=(x,m)=>((x%m)+m)%m;
 return {s:mod(4+n,10),b:mod(6+n,12)};
}
function compatibilityReport(pair){
 const a=dayByBirth(pair.a),b=dayByBirth(pair.b);
 const branches=['자','축','인','묘','진','사','오','미','신','유','술','해'];
 const images=['큰 나무','바람에 휘는 풀','한낮의 태양','밤을 밝히는 등불','산','기름진 흙','칼날','다듬어진 보석','큰 강','이슬'];
 const elements=['목','목','화','화','토','토','금','금','수','수'];
 const order=['목','화','토','금','수'];
 const e1=elements[a.s],e2=elements[b.s],same=e1===e2;
 const produces=(from,to)=>(order.indexOf(from)+1)%5===order.indexOf(to);
 const overcomes=(from,to)=>(order.indexOf(from)+2)%5===order.indexOf(to);
 const exact=(pairs,x,y)=>pairs.some(([u,v])=>(x===u&&y===v)||(x===v&&y===u));
 const harmony=exact([[0,1],[2,11],[3,10],[4,9],[5,8],[6,7]],a.b,b.b);
 const clash=exact([[0,6],[1,7],[2,8],[3,9],[4,10],[5,11]],a.b,b.b);
 const marker=harmony?'육합':clash?'육충':'대표적인 육합·육충 없음';
 const dynamic=same?'두 사람의 언어가 닮았기에 서로 이해받는 느낌이 빠르지만, 같은 방식의 고집이 겹칠 수도 있는 짝입니다.':produces(e1,e2)?'첫 사람이 두 번째 사람의 흐름을 북돋는 상생의 방향입니다. 베푸는 쪽과 받는 쪽의 균형이 중요한 이야기로 남습니다.':produces(e2,e1)?'두 번째 사람이 첫 번째 사람의 흐름을 북돋는 상생의 방향입니다. 위로와 기대가 어느 순간 부담으로 바뀌는지 살필 필요가 있습니다.':overcomes(e1,e2)?'첫 사람의 오행이 둘째 사람을 극하는 전통적 관계입니다. 이를 지배나 불화로 단정할 수 없지만 서로의 속도를 강요하지 않는 일이 중요한 상징입니다.':overcomes(e2,e1)?'둘째 사람의 오행이 첫 사람을 극하는 전통적 관계입니다. 한 사람의 원칙이 다른 사람에게 압력처럼 들리는 순간을 돌아볼 수 있습니다.':'두 오행은 각기 다른 방향으로 움직입니다. 차이를 지워서 맞추기보다 서로 다른 선택 기준을 알아가는 장면이 떠오릅니다.';
 const branchNote=harmony?'일지의 육합은 서로에게 익숙한 언어를 발견하는 상징입니다. 가까워진 만큼 당연하다고 여기는 기대가 커지는 때를 조심하라는 이야기로도 읽힙니다.':clash?'일지의 육충은 서로의 방향이 부딪히는 상징입니다. 실제 이별이나 다툼이 예언된 것이 아니라 갈등을 해결하는 방식이 다를 수 있다는 경고의 언어입니다.':'두 일지에 대표적인 육합·육충 표식이 없다는 것은 무관심하거나 평온한 사이임을 뜻하지 않습니다. 애정은 두 글자의 짝보다 일상의 행동에서 드러납니다.';
 const first=STEMS[a.s]+branches[a.b],second=STEMS[b.s]+branches[b.b];
 const basis=`[이 풀이의 실제 근거]\n첫 사람 ${pair.a.y}년 ${pair.a.m}월 ${pair.a.d}일 → ${first}일주 · 일간 ${STEMS[a.s]}(${e1}) · 일지 ${branches[a.b]}\n둘째 사람 ${pair.b.y}년 ${pair.b.m}월 ${pair.b.d}일 → ${second}일주 · 일간 ${STEMS[b.s]}(${e2}) · 일지 ${branches[b.b]}\n일간 관계: ${same?'같은 오행':produces(e1,e2)?'첫 번째→두 번째 상생':produces(e2,e1)?'두 번째→첫 번째 상생':overcomes(e1,e2)?'첫 번째→두 번째 상극':'두 번째→첫 번째 상극'} · 일지 관계: ${marker}. 출생 시각과 월령을 반영한 전체 합혼 풀이가 아닌 양력 생일의 일주 중심 상징 해석입니다.`;
 const parts=[
 ['첫 장 · 닮아서 끌리는가, 달라서 끌리는가',`한 사람은 ${images[a.s]}이고, 다른 사람은 ${images[b.s]}입니다. 같은 단어를 듣고도 마음속에 떠올리는 풍경이 같지 않을 수 있지요.\n\n${dynamic}\n\n누가 더 좋아하는지, 누가 먼저 연락할지는 이 글자만으로 알아낼 수 없습니다. 다만 두 사람이 무엇을 자연스럽다고 여기는지 다른 지점을 찾는 첫 단서가 됩니다.\n\n둘이 같은 장소에서 같은 하루를 보내고도 전혀 다른 기억을 남겼던 때가 있다면, 먼저 그 장면을 떠올려 보십시오. 인연을 읽는 첫 실마리는 운명의 예고가 아니라 기억의 차이에 있습니다.`],
 ['둘째 장 · 처음 가까워질 때 생기는 착각',`${first}일주와 ${second}일주는 서로 다른 날의 글자를 지녔습니다. 마음이 빠르게 가까워질수록 자신이 편한 표현을 상대도 편하게 받아들일 것이라 여기기 쉽습니다.\n\n${same?'상대가 나와 비슷하다는 안도감이 곧 상대를 다 안다는 착각으로 바뀌는지 살펴야 합니다.':'서로 다른 리듬이 매력처럼 느껴지다가도 어느 날 설명이 필요한 차이가 되곤 합니다.'}\n\n처음 좋아 보였던 상대의 장점이 지금은 불편하게 느껴지는 일이 있다면, 그것은 처음의 기대를 다시 살펴야 한다는 신호일 수 있습니다.\n\n특히 ‘당연히 좋아할 거야’라며 계획을 정했던 날에 상대의 표정이 달라졌다면, 표현의 온도보다 서로에게 선택권이 있었는지를 되짚을 대목입니다.`],
 ['셋째 장 · 싸움의 첫 문장은 어디서 나오는가',`${branchNote}\n\n한 사람은 답을 빨리 내리고 싶고 다른 사람은 상황이 무르익기를 기다릴 수 있습니다. 이 문장은 실제 성격을 판정한 것이 아니라 ${marker}이라는 명리 분류를 일상의 장면으로 바꾼 해석입니다.\n\n감정이 깊어진 순간에는 ‘너는 늘 그렇다’보다 방금 실제로 일어난 일 하나를 짚는 편이 오해를 줄입니다.`],
 ['넷째 장 · 다정함이 어긋나는 시간',`한쪽은 ${e1}의 방식으로 애정을 표현하고, 다른 쪽은 ${e2}의 방식으로 그 표현을 해석한다고 상상해 볼 수 있습니다.\n\n${dynamic}\n\n정작 상대가 원한 것은 해결책이 아니라 옆에 있어 주는 일이었을 수 있습니다. 두 사람의 일주를 통해 읽는 것은 ‘누가 틀렸는가’가 아니라 같은 호의가 서로 다른 모양으로 도착하는 장면입니다.`],
 ['다섯째 장 · 서로에게 기대하는 역할',`일지는 친밀한 생활의 자리를 상징합니다. 첫 사람의 일지는 ${branches[a.b]}, 둘째 사람은 ${branches[b.b]}입니다. 이 둘의 표식은 ${marker}입니다.\n\n${harmony?'가까운 사이라는 이유로 도움과 희생을 당연하게 여기지 않도록 역할을 분명하게 나누는 일이 중요합니다.':clash?'방식이 다르다면 누가 바뀌어야 하는지부터 따지는 대신 함께 지킬 최소 규칙을 정해보는 편이 좋습니다.':'대표적인 표식이 없을 때는 오히려 서로의 생활 습관과 약속의 방식을 직접 확인해야 합니다.'}\n\n약속 시간에 늦었을 때 즉시 사과하는 편인지, 먼저 이유를 충분히 설명해야 한다고 생각하는 편인지 두 사람의 답을 나누어 보십시오. 사소해 보이는 이 차이가 갈등의 시작과 끝을 바꿉니다.\n\n첫 사람이 ${images[a.s]}의 방식으로 신뢰를 표현한다면, 둘째 사람은 ${images[b.s]}의 방식으로 그 신뢰를 받아들이는지 살펴볼 수 있습니다. 이는 특정 행동을 맞힌다는 주장이 아니라 서로가 받아들이는 신호를 확인하는 장면입니다.\n\n신뢰는 출생일이 아닌 반복된 행동으로 쌓입니다.`],
 ['여섯째 장 · 말하지 않은 기대가 쌓일 때',`둘 사이에서 한 사람이 ‘알아서 해주겠지’라고 생각한 일이 다른 사람에게는 한 번도 약속한 적 없는 일이 될 수 있습니다.\n\n${same?'비슷한 가치관이라고 생각할수록 차이를 확인하는 질문을 생략하지 마십시오.':'다른 가치관이 보일수록 상대를 설득하기 전에 서로의 이유를 먼저 들으십시오.'}\n\n특히 지지의 두 자리 ${branches[a.b]}·${branches[b.b]}에 ${marker}이라는 표식이 보입니다. 이 표식이 직접적인 정답을 주지는 않지만, 기대를 말로 꺼내지 않는 태도를 두 사람이 같은 방식으로 이해하지 않을 수 있다는 점을 떠올리게 합니다.\n\n명식에 적힌 글자보다 더 중요한 증거는 두 사람이 실제로 반복해서 했던 말과 행동입니다. 긴 대화 한 번보다 확인할 수 있는 작은 약속 하나가 관계를 바꿉니다.`],
 ['일곱째 장 · 앞으로 같이 지킬 수 있는 것',`${first}일주와 ${second}일주, 어느 쪽이 더 좋은 운명이라는 판정은 없습니다. 둘 사이에 놓인 중요한 문제는 ‘차이를 없애는가’보다 ‘차이를 다루는 약속이 있는가’입니다.\n\n${branchNote}\n\n올해 안에 한 번은 서로에게 묻는다면 좋을 질문이 있습니다. 다투었을 때 혼자 시간을 보내고 싶은지, 바로 대화를 나누고 싶은지. 그 대답은 사주보다 실제 인연에 가까운 자료입니다.`],
 ['마지막 장 · 두 사람의 명서',`이 풀이가 그대들에게 남기는 상징은 ${marker}과 ${e1}·${e2}의 관계입니다.\n\n${dynamic}\n\n두 사람의 미래를 맞힌다고 말할 수는 없습니다. 대신 이전에는 이름 붙이지 못했던 차이를 하나 발견했다면, 그걸 어떻게 다룰지는 이제 두 사람의 몫입니다.\n\n${basis}`]
 ];
 return {kind:'compatibility',title:`${first} × ${second} · 두 사람의 심층 인연서`,subtitle:`일간 ${e1}·${e2} · 일지 ${marker} · 두 사람의 관계를 다룬 8개 장`,sections:parts.map(([title,text])=>({title,text})),basis};
}
// 사주결 v6 · 명리 표준 기초 계산을 바탕으로 한 서사형 보고서.
// 십성·지장간·합충·대운·세운은 명리학 관례에 따른 '분류'이며 결과를 보장하지 않습니다.
const STEMS_HANJA = ['甲','乙','丙','丁','戊','己','庚','辛','壬','癸'];
const ZHI = ['자','축','인','묘','진','사','오','미','신','유','술','해'];
const ZHI_HANJA = ['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'];
const HIDDEN_STEMS = [[8,9],[9,7,5],[4,2,0],[0,1],[1,9,4],[4,6,2],[2,5,3],[3,1,5],[4,8,6],[6,7],[7,3,4],[4,0,8]];
const ELEMENT_SEQUENCE = ['목','화','토','금','수'];
const TEN_GOD_GROUPS={
 '비견':'비겁','겁재':'비겁','식신':'식상','상관':'식상','편재':'재성','정재':'재성','편관':'관성','정관':'관성','편인':'인성','정인':'인성'
};
const GROUP_EXPLANATIONS = {
 '비겁': ['동료·경쟁·자기주도','주도권을 스스로 잡는 태도와 함께, 협업에서 역할을 어떻게 나눌지를 돌아보는 관점'],
 '식상': ['표현·생산·실행','아이디어를 구체적 결과물로 만드는 방식과 말의 영향력을 점검하는 관점'],
 '재성': ['자원·관리·현실적 성과','돈 자체의 운명을 뜻하지 않으며 지출·협상·책임 배분의 기준을 돌아보는 관점'],
 '관성': ['규칙·책임·사회적 역할','규칙이나 기대와 나의 욕구가 어떻게 조화를 이루는지 살피는 관점'],
 '인성': ['학습·보호·지원','배움을 축적하고 도움을 주고받는 방식과 혼자 감당하는 부담을 돌아보는 관점']
};
const TEN_GOD_NOTE={
 '비견':'자기 기준을 세우고 비슷한 입장의 사람과 협력하는 문제',
 '겁재':'경쟁과 공동 자원, 역할 분담에서 균형을 잡는 문제',
 '식신':'꾸준한 생산과 표현을 생활에 자리 잡게 하는 문제',
 '상관':'익숙한 규칙에 질문을 던지고 생각을 분명하게 전하는 문제',
 '편재':'새로운 거래와 기회가 왔을 때 판단 기준을 지키는 문제',
 '정재':'예산과 반복적인 관리의 신뢰를 쌓는 문제',
 '편관':'압박 속의 대응과 권한·책임의 경계를 분명히 하는 문제',
 '정관':'지속 가능한 규칙, 신뢰, 공식적인 역할의 균형을 찾는 문제',
 '편인':'새로운 관점의 배움과 몰입을 현실의 행동으로 연결하는 문제',
 '정인':'기초를 다지고 도움을 받고 돌려주는 관계를 정리하는 문제'
};
const BRANCH_CLASH=[[0,6],[1,7],[2,8],[3,9],[4,10],[5,11]];
const BRANCH_HARMONY=[[0,1],[2,11],[3,10],[4,9],[5,8],[6,7]];
const STEM_HARMONY=[[0,5],[1,6],[2,7],[3,8],[4,9]];
const JOSA_BATCHIM=[false,true,true,false,true,false,false,false,true,false,true,false];
function branchWithJosa(b){return ZHI[b]+(JOSA_BATCHIM[b]?'과':'와');}
const SEASONS=['겨울','겨울','봄','봄','봄','여름','여름','여름','가을','가을','가을','겨울'];
const SEASON_NOTES={봄:'새싹이 자라듯 계획과 확장의 상징을 강조합니다.',여름:'활동과 표현, 밖으로 드러나는 기운을 상징합니다.',가을:'정리와 결실, 기준을 다듬는 상징을 강조합니다.',겨울:'축적과 준비, 보이지 않는 바탕을 돌아보게 합니다.'};
function mod60(n,m){return ((n%m)+m)%m;}
function stemElement(s){return ELEMENT_SEQUENCE[Math.floor(s/2)];}
function tenGod(day, other){
 const d=mod60(Math.floor(other/2)-Math.floor(day/2),5), same=(day%2)===(other%2);
 return (same?['비견','식신','편재','편관','편인']:['겁재','상관','정재','정관','정인'])[d];
}
function namePillar(p){return p?`${STEMS[p.s]}${ZHI[p.b]}(${STEMS_HANJA[p.s]}${ZHI_HANJA[p.b]})`:'미상';}
function exactPair(a,b,table){return table.some(([x,y])=>(a===x&&b===y)||(a===y&&b===x));}
function normalizeProfile(value,p){
 if(!value||typeof value!=='object')value={};
 const sex=['male','female','unspecified'].includes(value.sex)?value.sex:'unspecified';
 const year=Number.isInteger(value.year)&&value.year>=1900&&value.year<=2027?value.year:null;
 // Client computes age from the actual 12 seasonal boundaries. Verify bounds here;
 // no raw birth date or time is persisted with the payment provider.
 const startYears=typeof value.startYears==='number'&&Number.isFinite(value.startYears)&&value.startYears>=0&&value.startYears<=11?value.startYears:null;
 const dir=(sex==='unspecified')?null:((p.year.s%2===0)===(sex==='male')?1:-1);
 const concern=['general','family','money','career','relationships','later'].includes(value.concern)?value.concern:'general';
 const storyTopic=['shadow','loop','peak','turn'].includes(value.storyTopic)?value.storyTopic:'shadow';
 return {sex,year,startYears:dir!==null?startYears:null,dir,concern,storyTopic};
}
function decidePatterns(p){
 const a=[['연지',p.year.b],['월지',p.month.b],['일지',p.day.b],...(p.hour?[['시지',p.hour.b]]:[])];
 const out=[];
 for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++){
  const x=a[i],y=a[j];
  if(exactPair(x[1],y[1],BRANCH_CLASH))out.push(`${x[0]} ${branchWithJosa(x[1])} ${y[0]} ${ZHI[y[1]]}의 충(沖)`);
  else if(exactPair(x[1],y[1],BRANCH_HARMONY))out.push(`${x[0]} ${branchWithJosa(x[1])} ${y[0]} ${ZHI[y[1]]}의 육합(六合)`);
 }
 const stems=[['연간',p.year.s],['월간',p.month.s],...(p.hour?[['시간',p.hour.s]]:[])];
 for(const [nm,s] of stems)if(exactPair(s,p.day.s,STEM_HARMONY))out.push(`일간 ${STEMS[p.day.s]}와 ${nm} ${STEMS[s]}의 천간합(天干合)`);
 return out;
}
function buildDaeun(p,pro){
 if(pro.dir===null||pro.startYears===null||pro.year===null)return null;
 return Array.from({length:9},(_,i)=>{
  const stem=mod60(p.month.s+pro.dir*(i+1),10);
  const branch=mod60(p.month.b+pro.dir*(i+1),12);
  const age=Math.max(0,Math.round(pro.startYears)+i*10);
  return {pillar:{s:stem,b:branch}, age, year:pro.year+age, stemTen:tenGod(p.day.s,stem), branchTen:tenGod(p.day.s,HIDDEN_STEMS[branch].slice(-1)[0])};
 });
}
function yearPillar(year){return {s:mod60(year-4,10),b:mod60(year-4,12)};}
function yearMarker(natal,y){
 const found=[];
 for(const [name,p] of [['연지',natal.year.b],['월지',natal.month.b],['일지',natal.day.b],...(natal.hour?[['시지',natal.hour.b]]:[])]){
  if(exactPair(p,y.b,BRANCH_CLASH))found.push(`${name}와 충`);
  else if(exactPair(p,y.b,BRANCH_HARMONY))found.push(`${name}와 육합`);
 }
 return found.length?found.join(', '):'주요 육합·충 표식 없음';
}

const FORTUNE_STAGES=['장생','목욕','관대','건록','제왕','쇠','병','사','묘','절','태','양'];
const FORTUNE_START=[11,6,2,9,2,9,5,0,8,3];
const FORTUNE_MEANINGS={
 장생:'새로운 기반과 출발',목욕:'시도와 조율',관대:'사회적 역할을 넓히는 시기',건록:'주도성을 안정적으로 사용하는 모습',제왕:'강한 추진력을 조절하는 문제',쇠:'기존 자원을 관리하는 문제',병:'생활을 재점검하는 상징',사:'한 일을 정리하고 돌아보는 상징',묘:'자원을 모으고 보존하는 상징',절:'익숙한 방식에 질문을 던지는 상징',태:'아직 보이지 않는 가능성을 구상하는 상징',양:'환경을 다듬고 준비하는 상징'};
function fortuneStage(dayStem,b){return FORTUNE_STAGES[mod60(dayStem%2===0?b-FORTUNE_START[dayStem]:FORTUNE_START[dayStem]-b,12)];}
function fullRelations(p){
 const pillars=[['연지',p.year.b],['월지',p.month.b],['일지',p.day.b],...(p.hour?[['시지',p.hour.b]]:[])];
 const set=new Set(pillars.map(x=>x[1])),out=[];
 const combos=[['육합',BRANCH_HARMONY],['육충',BRANCH_CLASH]];
 for(const [kind,pairs] of combos)for(const [a,b] of pairs)for(const L of pillars.filter(x=>x[1]===a))for(const R of pillars.filter(x=>x[1]===b))out.push(kind+' '+ZHI[a]+ZHI[b]+' — '+L[0]+'와 '+R[0]);
 const triple=[[8,0,4,'수'],[11,3,7,'목'],[2,6,10,'화'],[5,9,1,'금']];
 const seasons=[[2,3,4,'목'],[5,6,7,'화'],[8,9,10,'금'],[11,0,1,'수']];
 for(const [a,b,c,e] of triple){
  const n=[a,b,c].filter(x=>set.has(x)).length;
  if(n===3)out.push('삼합 '+ZHI[a]+ZHI[b]+ZHI[c]+' — '+e+'의 세 글자 조합');
  else if(n===2&&set.has(b))out.push('반합 '+[a,b,c].filter(x=>set.has(x)).map(x=>ZHI[x]).join('')+' — '+e+'의 부분 조합(완성된 삼합 아님)');
 }
 for(const [a,b,c,e] of seasons)if([a,b,c].every(x=>set.has(x)))out.push('방합 '+ZHI[a]+ZHI[b]+ZHI[c]+' — '+e+'의 계절 조합');
 return out;
}
const FOCUS_GUIDES={
 general:{title:'삶의 선택을 돌아보는 종합 질문',prompt:'계획을 바꾸어야 할 때와 밀고 나가야 할 때를 구분할 나만의 객관적 기준은 무엇인가요?',action:'다음 한 달의 가장 중요한 선택을 적고, 실행 조건과 중단 조건을 따로 적어 보세요.'},
 family:{title:'가족과 자녀 사이에서 먼저 확인할 질문',prompt:'나는 가까운 사람에게 나의 바람을 말하고 있나요, 아니면 상대가 이미 알고 있을 거라 생각하나요?',action:'가족 한 명에게 조언 대신 바라는 점을 먼저 물어보는 대화를 시도해 보세요.'},
 money:{title:'재물·사업 판단에서 먼저 점검할 질문',prompt:'큰 기회라고 느껴지는 순간에도 감당 가능한 손실과 생활비를 분리했나요?',action:'예상 매출·고정비·손실 상한을 한 장의 숫자표로 만든 뒤 결정을 내리세요.'},
 career:{title:'일과 진로에서 놓치지 말아야 할 질문',prompt:'내가 오래 유지해 온 역할과 지금 바꾸고 싶은 역할은 무엇이 다르며 무엇은 같나요?',action:'한 달 동안 내가 에너지를 얻는 일과 소진되는 일을 세 가지씩 기록해 보세요.'},
 relationships:{title:'인연과 반복된 갈등을 위한 질문',prompt:'상대가 실제로 한 말과 내가 해석해서 받아들인 말을 구분해 보았나요?',action:'갈등이 생기면 사실·내 생각·상대에게 물어볼 질문을 한 줄씩 나누어 적으세요.'},
 later:{title:'인생 후반기의 우선순위를 위한 질문',prompt:'시간과 자원이 제한된다면 앞으로 남기고 싶은 관계와 활동은 무엇인가요?',action:'건강·가족·생활비·소속감 중 다음 3개월에 직접 관리할 수 있는 것부터 정해 보세요.'}
};

function report(p,profileData){
 const profile=normalizeProfile(profileData,p),me=p.day.s,day=PERSONALITY[me],god=(s)=>tenGod(me,s);
 const pillars=[['연주',p.year],['월주',p.month],['일주',p.day],...(p.hour?[['시주',p.hour]]:[])];
 const exposed=pillars.filter(([nm])=>nm!=='일주').map(([nm,x])=>({nm,g:god(x.s),p:x}));
 const roots=pillars.map(([nm,x])=>({nm,branch:x.b,hidden:HIDDEN_STEMS[x.b],root:HIDDEN_STEMS[x.b].slice(-1)[0]}));
 const groups={비겁:0,식상:0,재성:0,관성:0,인성:0};
 for(const x of exposed)groups[TEN_GOD_GROUPS[x.g]]+=1;
 for(const x of roots)groups[TEN_GOD_GROUPS[god(x.root)]]+=1;
 const groupList=Object.entries(groups).sort((a,b)=>b[1]-a[1]);
 const mainG=groupList[0][0],secG=groupList[1][0],gA=GROUP_EXPLANATIONS[mainG],gB=GROUP_EXPLANATIONS[secG];
 const season=SEASONS[p.month.b],pattern=decidePatterns(p);
 const raw={목:0,화:0,토:0,금:0,수:0};
 for(const x of pillars){raw[stemElement(x[1].s)]++;raw[BE[x[1].b]]++;}
 const rawLine=Object.entries(raw).map(([e,n])=>`${e} ${n}`).join(' · ');
 const skyLine=exposed.map(x=>`${x.nm} ${STEMS[x.p.s]} = ${x.g}`).join(' / ');
 const rootLine=roots.map(x=>`${x.nm} ${ZHI[x.branch]}의 정기 ${STEMS[x.root]} = ${god(x.root)}`).join(' / ');
 const hiddenLines=roots.map(x=>`${x.nm} ${ZHI[x.branch]}(${ZHI_HANJA[x.branch]}) — ${x.hidden.map((s,i)=>`${STEMS[s]}(${god(s)})${i===x.hidden.length-1?' [정기]':''}`).join(' · ')}`).join('\n');
 const patternLine=pattern.length?pattern.join('\n'):'원국 네 기둥 사이에서 대표적인 육합·충·일간 천간합 표식이 확인되지 않았습니다. 이것이 갈등이나 조화가 없다는 뜻은 아닙니다.';
 const daewoon=buildDaeun(p,profile);
 const cycleLines=daewoon?daewoon.map((c,i)=>`${i===0?'첫 ':''}대운 ${c.age}세 무렵(서기 ${c.year}년 전후) ~ ${c.age+9}세: ${namePillar(c.pillar)} · 천간 ${c.stemTen}, 지지 정기 ${c.branchTen} · ${TEN_GOD_NOTE[c.stemTen]}`).join('\n\n'):'전통 대운 계산에 필요한 순행·역행 정보가 없어 대운표를 표시하지 않습니다. 무료 입력 화면에서 「대운 계산용 선택 항목」을 남성 또는 여성으로 선택하면 종래의 양남음녀 순행·음남양녀 역행 규칙으로 계산합니다. 개인의 성별 정체성을 판정하는 목적이 아니라 전통 계산 관례를 적용하기 위한 선택입니다.';
 const nearTerm=daewoon?`전통 절입법으로 환산한 첫 대운 시작은 약 ${profile.startYears.toFixed(1)}세(보고서 표에서는 ${Math.max(0,Math.round(profile.startYears))}세로 표시)입니다. ${profile.dir===1?'순행':'역행'}이며 월주 ${namePillar(p.month)}를 출발점으로 10년씩 진행합니다.`:'전통 대운의 방향과 시작 나이는 해당 정보를 선택한 경우에만 계산합니다.';
 const thisYear=new Date().getUTCFullYear();
 const annual=Array.from({length:3},(_,i)=>{
  const year=thisYear+i,yp=yearPillar(year),g=god(yp.s),bG=god(HIDDEN_STEMS[yp.b].slice(-1)[0]);
  return `${year}년 · ${namePillar(yp)} · 천간 ${g}, 지지 정기 ${bG}\n${TEN_GOD_NOTE[g]}를 돌아보는 상징적 주제입니다. 원국과의 주요 관계: ${yearMarker(p,yp)}.`;
 }).join('\n\n');
 const e=ELEMENTS[rawLine?Object.entries(raw).sort((a,b)=>b[1]-a[1])[0][0]:'목'];
 const hUnknown=p.hour===null?'태어난 시간을 모르는 경우 시주 관련 근거는 분석에서 제외했습니다. ':'시간주까지 포함한 네 기둥을 사용했습니다. ';
 const storyChapters=buildSajuStories(p);
 const narrativeChapters=storyChapters.map(x=>({title:x.order+' · '+x.title,text:x.lead+'\n\n'+x.continuation,selected:x.key===profile.storyTopic}));
 const sections=[...narrativeChapters,
 {title:'第一章 · 네 기둥이 보여 주는 삶의 기본 무늬',text:`[실제 계산된 명식]\n${pillars.map(([nm,pl])=>`${nm} ${namePillar(pl)}`).join(' / ')}\n\n일간 ${STEMS[me]}(${STEMS_HANJA[me]})은 ${day.symbol}의 상징입니다. ${day.core}\n\n월지 ${ZHI[p.month.b]}(${ZHI_HANJA[p.month.b]})에서 계절의 바탕을 가늠합니다. 전통적 분류로 ${season}의 계절 기운에 해당하며 ${SEASON_NOTES[season]} 이것만으로 신강·신약이나 용신을 확정하지 않습니다.\n\n[겉글자 오행] ${rawLine}. 이것은 천간과 지지를 각각 한 글자씩 센 현황표이지 오행의 강약 점수는 아닙니다.\n\n${hUnknown}이 보고서는 계산 근거를 먼저 공개하고 그 위에 자기성찰 질문을 얹습니다.`},
 {title:'第二章 · 십성: 나와 바깥세계의 관계',text:`십성은 일간을 '나'로 놓고 다른 천간의 오행·음양 관계를 열 가지 이름으로 분류한 전통 규칙입니다. 실제 성격 검사나 직업 적성 판정과는 다릅니다.\n\n[겉으로 드러난 천간]\n${skyLine||'일간 외 천간 없음'}\n\n[지지 정기의 십성]\n${rootLine}\n\n본 보고서에서 겉천간(일간 제외)과 지지의 정기만 함께 세어 보면 ${mainG} ${groupList[0][1]}개, ${secG} ${groupList[1][1]}개가 먼저 눈에 띕니다. ${mainG} 범주는 ${gA[0]}의 이미지에 연결됩니다. 구체적으로 ${gA[1]}을 떠올려 볼 수 있습니다. ${secG} 범주는 ${gB[0]}의 관점과 관련되며, ${gB[1]}도 함께 볼 주제입니다.\n\n이 수치는 유파별 월령·통근·격국을 반영한 실제 세력 판정이 아닙니다. '많음=좋음' 또는 '적음=불행'으로 읽지 마세요.\n\n[나에게 남기는 질문]\n나는 ${gA[0]}의 문제 앞에서 어떤 선택을 자주 하나요? 그 선택을 바꿀 수 있는 작고 구체적인 행동은 무엇일까요?`},
 {title:'第三章 · 지장간: 겉글자 아래에 있는 단서',text:`지장간은 지지 속의 천간을 '여기·중기·정기'로 나눠 읽는 전통 분류표입니다. 이 보고서는 한국에서 흔히 사용하는 지장간 조견표를 적용했습니다.\n\n[나의 지장간과 십성]\n${hiddenLines}\n\n정기는 각 지지에 대표적으로 배정된 천간입니다. 예를 들어 월지 ${ZHI[p.month.b]}에는 ${HIDDEN_STEMS[p.month.b].map(s=>STEMS[s]).join('·')}의 순서가 들어가며, 본기는 ${STEMS[HIDDEN_STEMS[p.month.b].slice(-1)[0]]}로 분류합니다. 십성은 해당 지장간을 이 명식의 일간에 비추어 분류한 값입니다.\n\n이 표를 통해 표면에 안 보인다는 이유만으로 어떤 기운이 '완전히 없다'고 단언하지 않게 됩니다. 다만 지장간을 얼마만큼 가중할지는 학파에 따라 다르므로 점수화하지 않았습니다.`},
 {title:'第四章 · 합과 충: 관계를 바라보는 두 가지 렌즈',text:`지지 육합(六合)은 두 지지가 맞물리는 상징, 충(沖)은 서로 다른 방향이 부딪히는 상징으로 쓰입니다. 천간합은 일간과 다른 천간의 짝을 확인한 것입니다. 충이 있다고 이별이나 사고가 생기는 것은 아니며, 합이 있다고 관계가 반드시 좋아지는 것도 아닙니다.\n\n[원국에서 확인한 대표 표식]\n${patternLine}\n\n${pattern.length?'표식이 확인된 자리를 현재의 가족·일·관계 상황에 대입하되, 실제로 일어난 사실이 있는지 먼저 점검해 보세요.':'대표 표식이 없더라도 인간관계의 변화는 경험과 환경에 따라 나타날 수 있습니다.'}\n\n[실제 대화로 바꿔보기]\n상대가 한 말과 내가 그 말에 붙인 해석을 두 줄로 따로 적어 보세요. 위 표식은 미래를 단정하는 근거가 아니라, 서로 다른 입장을 살펴보는 상징적인 독서 도구입니다.`},
 {title:'第五章 · 대운: 약 10년 단위로 읽는 전통적인 흐름',text:`${nearTerm}\n\n[대운표: 시작 나이와 간지]\n${cycleLines}\n\n대운 시작 나이는 출생 순간과 전통적 절(節)의 시간 간격을 '3일=1년'으로 환산한 근사치입니다. 지역별 태양시, 시간 미상, 계산법에 따른 반올림 차이는 반영하지 않은 경우가 있습니다. 표의 서기 연도도 해당 출생연도에 간이 대운수를 더한 참고값이며 실제 발생 사건의 연도가 아닙니다.\n\n[중장년기 관찰법]\n지금의 대운 간지가 무엇을 '약속'한다고 보기보다, 그 시기 실제로 내가 감당하는 책임과 선택지가 무엇인지 기록해 두세요. 큰 계약·건강·은퇴 결정은 현실 조건과 전문가 판단을 우선해야 합니다.`},
 {title:'第六章 · 세운: 앞으로 3년을 상징적으로 비교하기',text:`세운은 연도별 간지를 일간 및 원국의 글자와 비교하는 명리학의 용어입니다. 각 해의 간지는 입춘 이후 해당 연도의 통상적인 간지이며, 1~2월 입춘 이전 날짜에는 전년도 간지가 적용될 수 있습니다.\n\n${annual}\n\n[사용법]\n서로 다른 세 해를 보며 내가 미루고 있던 결정을 떠올리고, 준비한 자료와 실제 상황을 먼저 확인해 보세요. 충이나 합 표식은 사건을 보장하는 예보가 아니므로 불안감을 일으키는 근거로 사용하지 마세요.`},
 {title:'第七章 · 가족과 자녀: 가까운 사이일수록 필요한 기준',text:`일간 ${STEMS[me]}의 ${day.symbol} 이미지로 가까운 사람과의 관계를 돌아봅니다. ${day.relation}\n\n십성 중 ${mainG} 범주를 ${gA[0]}의 상징으로 읽는다면, 가족 안에서 '내가 담당하는 역할'과 '상대에게 남겨둘 선택'의 경계를 묻는 것이 좋겠습니다. 사주는 배우자나 자녀의 마음을 직접 읽거나 결혼·진로의 결과를 확정하지 못합니다.\n\n[질문 세 가지]\n① 내가 좋은 뜻으로 했지만 상대에게는 부담이 되었던 행동이 있을까?\n② 내가 걱정하는 것과 상대가 실제로 원하는 것은 어떻게 다를까?\n③ 이번 주에 먼저 물어볼 수 있는 질문은 무엇일까?\n\n[실천]\n마음을 바꾸라고 권하기 전에 상대의 이야기를 중간에 끊지 않고 들어 보는 시간을 짧게 정해 보세요.`},
 {title:'第八章 · 재물과 사업: 선택의 속도를 다스리는 방법',text:`재성과 재물 운세는 전통 명리의 분류이며 수익률·투자 적기·부동산 상승을 뜻하는 근거가 아닙니다. 나의 일간에 대해 정재·편재가 어떤 관계로 나타나는지부터 확인해 보겠습니다.\n\n[재성 관련 표식]\n${[...exposed.map(x=>`${x.nm} ${x.g}`),...roots.flatMap(x=>x.hidden.map((s,i)=>`${x.nm} 지장간 ${STEMS[s]}(${i===x.hidden.length-1?'정기':'여·중기'}) ${god(s)}`))].filter(x=>/정재|편재/.test(x)).join(' · ')||'겉천간 및 지장간에서 재성으로 직접 분류되는 글자가 확인되지 않았습니다. 특정 재물 결과를 뜻하지는 않습니다.'}\n\n${day.money} ${day.risk}\n\n[사업·금전 체크리스트]\n① 기대 매출보다 먼저 고정비를 적었는가?\n② 수익이 나지 않아도 감당 가능한 최대 손실은 얼마인가?\n③ 오늘의 결정이 내일도 유효하도록 확인할 객관적 자료가 있는가?\n④ 되돌릴 수 없는 결정은 누구와 상의할 것인가?\n\n사주 결과 때문에 대출·투자·계약을 결정하지 마세요. 특히 시간제한에 쫓기는 돈 문제는 전문가와 현실 예산표로 판단해야 합니다.`},
 {title:'第九章 · 건강과 인생 후반기: 운명보다 일상',text:`사주로 병명·수명·치료 적합성이나 사고 시점을 판정할 수 없습니다. 건강에 관한 걱정은 검진·상담으로 확인하는 것이 먼저입니다. 여기서는 '후반기에 무엇을 지키고 싶은가'라는 질문을 다룹니다.\n\n${day.core} ${day.risk}\n\n월지 ${ZHI[p.month.b]}의 ${season} 상징과 ${gA[0]}의 주제를 함께 읽으면, 나의 책임을 유지하기 위한 회복과 생활 리듬을 점검하는 계기가 될 수 있습니다.\n\n[나의 후반기 준비]\n- 몸: 생활 리듬을 유지하기 위한 나만의 작은 규칙 하나.\n- 관계: 꾸준히 연락하고 싶은 두 사람.\n- 일: 돈이 들지 않아도 오래 하고 싶은 활동 하나.\n- 자산: 매월 지켜야 할 생활비와 비상자금 기준 하나.\n\n해당 항목은 사주가 밝혀낸 미래가 아니라 지금 선택할 수 있는 실천 목록입니다.`},
 {title:'終章 · 내 인생의 다음 30일을 쓰는 법',text:`이 보고서의 계산 재료는 일간 ${STEMS[me]}, 월지 ${ZHI[p.month.b]}, 십성 배치(${mainG}·${secG}), 지장간, 합충, 그리고 ${daewoon?'대운·':'대운 미표시·'}세운입니다. 그 위에 적힌 문장들은 당신이 실제 삶에서 확인할 질문들이지 정해진 결말이 아닙니다.\n\n[첫째 주] 가족이나 가까운 사람에게 기대하는 바를 한 문장으로 적습니다.\n[둘째 주] 재물·사업 판단의 손실 한도와 근거 자료를 먼저 확인합니다.\n[셋째 주] ${e.practice}\n[넷째 주] 올해의 세운 십성 하나를 골라 내 행동으로 바꿀 수 있는 질문을 만듭니다.\n\n${day.relation}\n\n좋은 사주는 겁을 주며 결제를 강요하지 않습니다. 나의 이야기를 조금 더 넓은 각도에서 바라보는 데 이 자료가 도움이 되었기를 바랍니다.`}
 ];

 const detailedFortune=pillars.map(([nm,x])=>{
  const phase=fortuneStage(me,x.b);
  return nm+' '+ZHI[x.b]+'('+ZHI_HANJA[x.b]+') → '+phase+' · '+FORTUNE_MEANINGS[phase];
 }).join('\n');
 const allRelations=fullRelations(p);
 const deepRelations=allRelations.length?allRelations.join('\n'):'대표적인 육합·육충·삼합·반합·방합 조합이 이 원국에서는 확인되지 않았습니다.';
 const dayStage=fortuneStage(me,p.day.b),monthStage=fortuneStage(me,p.month.b);
 const guide=FOCUS_GUIDES[profile.concern]||FOCUS_GUIDES.general;
 const fullRelNote=allRelations.length?allRelations[0]+' 등이 관찰됩니다. 조합이 겹치거나 다른 형식의 관계가 함께 나타날 수 있어 한 글자로 단정하지 않습니다.':'대표 지지 합충 관계가 보이지 않지만, 그것만으로 갈등의 유무를 추정할 수 없습니다.';
 sections.splice(4,0,
  {title:'精密章 A · 12운성: 일간이 네 지지에서 만나는 단계',text:`12운성은 일간을 중심으로 네 지지가 어느 전통적 생애 단계에 대응하는지 보여주는 조견표입니다. 이 감정서는 음간 역행과 화토동궁 방식을 사용합니다.

[실제 원국 자리별 단계]
${detailedFortune}

[중심 자리의 연결]
월지 ${ZHI[p.month.b]}의 ${monthStage}와 일지 ${ZHI[p.day.b]}의 ${dayStage}를 함께 확인합니다. 월지는 계절과 사회적 환경을 읽는 자리이고 일지는 가까운 생활을 보는 자리로 다룹니다. ${monthStage}에서는 ${FORTUNE_MEANINGS[monthStage]}을, ${dayStage}에서는 ${FORTUNE_MEANINGS[dayStage]}을 상징적인 질문으로 활용할 수 있습니다.

12운성의 '병·사·묘·절'이라는 이름은 건강상 질환·사망·불행을 예고하지 않습니다. 이 표만으로 사주의 신강·신약, 희신·용신을 확정하지 않습니다.`},
  {title:'精密章 B · 완성된 조합과 부분 조합을 구분하기',text:`앞의 기본 합충 장에서는 대표 표식만 살폈습니다. 여기서는 원국에 실제 존재하는 지지를 기준으로 완성된 세 글자 조합과 일부만 맞물린 부분 조합을 구분합니다.

[명식에서 발견한 관계]
${deepRelations}

[조합이 겹칠 때 보는 순서]
${fullRelNote}

먼저 같은 지지가 여러 조합에 중복되는지 확인한 뒤, 육충·육합과 삼합·방합을 한 가지 의미로 합치지 않습니다. 세 글자가 모두 있는 삼합·방합과 중심 글자가 포함된 반합은 서로 다른 표기로 남겨둡니다.

[이 표에서 얻을 수 있는 것]
완성된 조합이 있는지, 부분 조합만 있는지, 대표 표식이 없는지를 구분할 수 있습니다. 그 차이 자체가 실제 인간관계의 성패를 결정하지는 않습니다. 원국에 어떤 조합이 존재하는지 투명하게 확인하기 위한 목록입니다.`}
 );
 sections.splice(sections.length-1,0,{
  title:'特別章 · 지금 가장 궁금한 주제에 대한 집중 해석: '+guide.title,
  text:`[사용자가 직접 고른 관심 주제]
${guide.title}

[이 명식에서 확인한 근거]
일간 ${STEMS[me]} — ${day.symbol}. 월지 ${ZHI[p.month.b]} — ${season} 계절. 겉천간과 지지 정기에서 비교적 두드러지는 전통 분류는 ${mainG}(${groupList[0][1]}개), ${secG}(${groupList[1][1]}개)입니다.

월지 12운성은 ${monthStage}, 일지 12운성은 ${dayStage}입니다. 지지 관계로는 ${allRelations.length?allRelations.slice(0,3).join(' / '):'대표적 합·충·삼합·방합 표식 없음'}.

[이 자료를 읽는 방식]
${day.core} ${gA[1]}. 이러한 요소는 독립적으로 검증된 성격 진단이나 미래 사건의 증거가 아닙니다. 실제 경험에 맞는 부분만 자기성찰의 질문으로 사용해 보세요.

[나를 위한 세부 질문]
${guide.prompt}

[현실에서 시험할 한 가지 행동]
${guide.action}

이 장은 선택한 주제에 초점을 맞추지만 타인 마음이나 계약 결과, 건강상 변화, 돈이 들어올 시기를 예언하지 않습니다.`
 });

 const foundational=sections.splice(6,4);
 sections.splice(4,0,...foundational);

 const PALETTE={
  비겁:{force:'자기 기준과 타인과의 협력 사이의 거리',strength:'무엇을 스스로 결정하고 무엇을 함께 정할지 명확히 하는 일',risk:'동의하지 않은 책임까지 혼자 떠안는 일',trial:'공동으로 정할 일과 혼자 정할 일을 서로 다른 칸에 기록하기'},
  식상:{force:'생각을 표현하는 속도와 실제 성과의 차이',strength:'아이디어를 검증 가능한 결과로 바꾸는 순서',risk:'표현 자체를 완성이나 성과로 착각하는 일',trial:'한 가지 아이디어를 작게 공개하고 실제 반응 세 가지를 기록하기'},
  재성:{force:'새로운 자원을 쓰는 선택과 이미 가진 자원을 지키는 기준',strength:'기회비용과 반복되는 지출을 나란히 보는 습관',risk:'가능한 이익만 보고 감당할 손실을 늦게 계산하는 일',trial:'예상 이익·필요 비용·손실 한도를 같은 표에 적기'},
  관성:{force:'밖에서 요구하는 책임과 자신이 정한 경계의 차이',strength:'기대와 규칙을 우선순위로 정렬하는 능력',risk:'규칙이 바뀌어도 자신에게만 같은 의무를 부과하는 일',trial:'지금 맡은 역할 하나의 종료 조건을 명확히 적기'},
  인성:{force:'자료를 충분히 이해하는 일과 실제로 움직이는 일의 간격',strength:'알아낸 것을 오래 사용할 수 있는 체계로 남기는 방법',risk:'더 알아야만 시작할 수 있다고 판단하는 일',trial:'오늘 아는 것으로 먼저 시도할 수 있는 최소 단위 정하기'}
 };
 const one=PALETTE[mainG],two=PALETTE[secG];
 const dayName=STEMS[me]+'('+STEMS_HANJA[me]+')';
 const monthName=ZHI[p.month.b]+'('+ZHI_HANJA[p.month.b]+')';
 const dayBranch=ZHI[p.day.b]+'('+ZHI_HANJA[p.day.b]+')';
 const monthGod=god(p.month.s);
 const difference=fullRelations(p).filter(x=>/육충|육합/.test(x)).slice(0,2);
 const directMonthDay=(pairs)=>pairs.some(([a,b])=>(p.month.b===a&&p.day.b===b)||(p.month.b===b&&p.day.b===a));
 const relationText=directMonthDay([[0,6],[1,7],[2,8],[3,9],[4,10],[5,11]])?'월지·일지 육충':directMonthDay([[0,1],[2,11],[3,10],[4,9],[5,8],[6,7]])?'월지·일지 육합':'두 자리 사이에 대표적인 육충·육합 표식은 없음';
 const topElement=Object.entries(raw).sort((a,b)=>b[1]-a[1])[0];
 const dateEvidence='일간 '+dayName+', 월지 '+monthName+', 월간의 '+monthGod+' 관계';
 const label='[이 장을 개인화하는 명식 근거]';
 const accent=(i,value)=>{sections[i].text+='\n\n'+value;};
 accent(4,'[한눈에 읽는 이 원국의 세 단서]\n① 일간 '+dayName+' — '+day.symbol+'의 상징으로 읽는 해석의 출발점\n② 월지 '+monthName+' — 계절의 바탕을 가늠하는 자리\n③ 겉글자에서 상대적으로 많이 보이는 오행 '+topElement[0]+' '+topElement[1]+'개 — 단순 출현 빈도이며 실제 힘의 점수는 아님\n\n이 세 단서를 합치면 “나는 어떤 기운인가”라는 한 줄보다 “'+one.force+'를 어떤 상황에서 느끼는가”라는 구체적인 질문이 남습니다. 이 보고서는 뒤쪽 표에서 출처가 되는 각 글자를 다시 확인할 수 있도록 구성했습니다.');
 accent(5,'[두 십성 계열이 동시에 나타나는 상황]\n'+mainG+'이 던지는 질문은 '+one.force+'입니다. 함께 눈에 띄는 '+secG+'은 '+two.force+'를 묻습니다.\n\n한쪽이 늘 옳다고 판단하기보다 두 기준이 동시에 필요한 결정을 골라 보세요. 첫째 기준은 '+one.strength+', 둘째 기준은 '+two.strength+'입니다. 두 기준을 함께 생각할 때 어떤 순서가 적절할까요? 이것은 단순한 성격 형용사보다 관찰 가능한 비교 기준입니다.');
 accent(6,'[지장간에서 확인할 실마리]\n월지 '+monthName+' 안에는 '+HIDDEN_STEMS[p.month.b].map(x=>STEMS[x]+'('+god(x)+')').join(' · ')+'이 배정돼 있습니다. 앞의 십성 요약은 마지막 정기만 한 번 셌기 때문에, 이 목록은 다른 층위를 보여 줍니다.\n\n표에 있는 이름을 모두 “성격이 여러 개다”라는 뜻으로 받아들이지는 마세요. 어떤 십성이 표면 천간에도 있는지, 숨은 천간에만 보이는지 비교하는 것이 이 장에서 할 일입니다.');
 accent(12,'[이 명식의 관찰 초점]\n월간 '+STEMS[p.month.s]+'은 '+monthGod+'의 전통적 관계에 놓입니다. 가족 안에서 자주 마주하는 문제를 명식으로 확정할 수는 없지만, '+one.force+'가 실제로 갈등의 배경이었는지는 자신이 확인할 수 있습니다.\n\n이번 주에는 상대가 원하는 도움과 내가 하고 싶은 도움을 별도로 적어 보세요. 내용이 서로 다를 때 그것을 비난이 아니라 대화의 시작으로 사용할 수 있습니다.');
 accent(13,'[돈을 움직이기 전의 두 가지 다른 기준]\n'+mainG+'의 관점에서는 '+one.strength+'을, '+secG+'의 관점에서는 '+two.strength+'을 생각해 볼 수 있습니다.\n\n거래·계약·소비의 사례 하나를 정하고 실제 금액과 예상 시간을 적어 보세요. 두 기준이 충돌한다면 어느 쪽을 포기하는 것이 더 작은 손실인지 확인할 수 있는 자료를 먼저 모아야 합니다.');
 accent(14,'[후반기라는 단어를 오늘로 당겨 보기]\n이 명식의 월지 '+monthName+'와 일지 '+dayBranch+'는 서로 다른 자리에 있습니다. 과거를 되짚는 대신 지금 내 생활에서 가장 오래 유지하고 싶은 활동 하나를 적으세요.\n\n그 활동을 유지하려면 돈, 시간, 관계 중 무엇이 가장 먼저 필요한지 정하고, 이번 달에 직접 바꿀 수 있는 조건 하나만 선택합니다. 수명·건강 상태를 사주로 추정하는 뜻은 아닙니다.');
 const userLens={
  general:'다음 선택을 “유지할 것·바꿀 것·멈출 것”으로 나누고 각각에 실제 비용을 적어 보세요.',
  family:'가족과의 최근 갈등 하나를 고르고 기대했던 말, 실제로 들은 말, 이번에 확인할 질문을 분리해 보세요.',
  money:'현재 판단 중인 금전 선택의 숫자를 예측 이익, 고정비, 회복 가능한 손실 한도로 나누어 적어 보세요.',
  career:'앞으로 맡고 싶은 역할의 조건 세 가지를 적고 이번 달 실행 가능한 작은 프로젝트 하나와 비교해 보세요.',
  relationships:'반복된 관계의 장면 하나에서 사실과 나의 해석을 분리한 뒤 확인 질문을 만들어요.',
  later:'지속하고 싶은 활동을 세 가지 고른 뒤 이를 유지할 시간과 자원을 현실적으로 정리해 보세요.'
 };
 accent(15,'[선택한 주제에 이 명식의 근거 연결하기]\n'+mainG+'의 분류에서는 '+one.force+'가, '+secG+'에서는 '+two.force+'가 비교의 축이 됩니다. 월간의 '+monthGod+'도 참고할 수 있지만 어느 한 글자가 답을 확정하지는 않습니다.\n\n[오늘부터 검증할 한 가지]\n'+(userLens[profile.concern]||userLens.general)+'\n\n그 결과를 7일 동안 기록해 보세요. 처음의 해석과 실제 관찰이 달랐다면, 그 차이가 이 보고서에서 가장 중요한 발견입니다.');
 accent(16,'[30일 뒤 이 보고서를 다시 펼칠 때]\n명식의 기초 단서는 달라지지 않지만, 그동안의 선택과 상황은 달라질 수 있습니다. 다음 한 달 동안 ‘'+one.trial+'’를 시도해 보세요.\n\n한 달 뒤에는 “나의 성격이 맞았나?”보다는 “어떤 관찰은 실제로 확인됐고 어떤 부분은 맞지 않았나?”를 점검하세요. 맞지 않는 내용은 억지로 자신에게 끼워 맞추지 않아도 됩니다.');

 // Editor: oracle voice for evidence-based analysis chapters.
 const oracleOpenings=["이 명식은 한 글자의 칭찬이나 경고로 끝나지 않습니다. 명식에 기록된 각 자리가 만드는 무늬부터 살펴야 합니다.","십성은 좋고 나쁨을 판정하는 낙인이 아닙니다. 어떤 관계의 언어가 상대적으로 자주 등장하는지 보여 주는 전통 분류입니다.","겉으로 드러난 글자만으로 명식의 결을 다 읽을 수 없습니다. 지지 속에 배정된 숨은 천간도 함께 살핍니다.","두 글자가 만나면 사람은 곧 길흉을 묻습니다. 그러나 합과 충은 우선 어떤 짝이 실제로 존재하는지 확인하는 분류입니다.","같은 일간도 어느 지지를 만나느냐에 따라 전통적인 단계의 이름이 달라집니다. 그 이름은 운명의 선고가 아닙니다.","세 글자가 모두 맞물린 조합과 두 글자만 닿은 조합은 같은 이름으로 부를 수 없습니다. 이 장은 그 차이를 가릅니다.","큰 흐름은 하루의 운세보다 느리게 움직인다는 것이 대운의 전통적인 관점입니다. 시작 시점과 방향부터 확인합니다.","해마다 간지가 바뀌면 같은 일간에도 다른 십성의 이름이 붙습니다. 세운의 변화는 먼저 글자와 관계로 읽습니다.","가까운 사이일수록 선의만으로 뜻이 전해지지는 않습니다. 이 명식에 나타난 관계의 상징을 가족의 자리에서 살펴봅니다.","재물은 횡재의 약속이 아니라 선택의 방식에서도 그 흔적을 드러냅니다. 원국에 실제로 나타난 재성의 자리부터 확인합니다.","병과 수명은 명식으로 단정할 수 없습니다. 후반기를 읽는다면 먼저 오래 지킬 현실적인 토대를 살펴야 합니다.","수많은 해석 중 지금 그대가 가장 궁금한 주제가 하나 있습니다. 이 장은 그 주제를 별도의 근거와 함께 읽습니다.","명식은 바뀌지 않아도 그 글자를 대하는 태도는 달라질 수 있습니다. 이제 앞에서 읽은 단서를 한 번 더 정리합니다."];
 for(let i=4;i<sections.length;i++)sections[i].text=oracleOpenings[i-4]+'\n\n'+sections[i].text;

 const subtitle=`일간 ${STEMS[me]}(${STEMS_HANJA[me]}) · 십성·지장간·합충·${daewoon?'대운·':''}3년 세운 · ${sections.length}개 장`;
 return {title:`${day.symbol}의 사주결 심층 감정서`,subtitle, sections, methodology:{season,dayStem:STEMS[me],hidden:roots.length,tenGods:exposed.length+roots.length,daeun:!!daewoon,years:[thisYear,thisYear+1,thisYear+2]}};
}

// PayApp + Cloudflare Pages Advanced mode + D1.
// ENABLE_PAYMENTS and LEGAL_READY are controlled server-side, never by the browser.
function plain(str,status=200){return new Response(str,{status,headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'}})}
function isReady(env){return Boolean(env.DB&&env.PAYAPP_USERID&&env.PAYAPP_LINKKEY&&env.PAYAPP_LINKVAL&&env.PAYAPP_REQUEST_KEY&&env.ENABLE_PAYMENTS==='true'&&env.LEGAL_READY==='true');}
function equalSecret(a,b){if(typeof a!=='string'||typeof b!=='string'||a.length!==b.length)return false;let d=0;for(let i=0;i<a.length;i++)d|=a.charCodeAt(i)^b.charCodeAt(i);return d===0;}
async function sha256(s){const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return [...new Uint8Array(bytes)].map(b=>b.toString(16).padStart(2,'0')).join('');}
function timestampSeoul(iso){if(!/^\d{14}$/.test(iso))return null;const y=+iso.slice(0,4),m=+iso.slice(4,6),d=+iso.slice(6,8),h=+iso.slice(8,10),mi=+iso.slice(10,12),se=+iso.slice(12,14);const t=Date.UTC(y,m-1,d,h-9,mi,se);const check=new Date(t+9*3600000);if(check.getUTCFullYear()!==y||check.getUTCMonth()+1!==m||check.getUTCDate()!==d||check.getUTCHours()!==h||check.getUTCMinutes()!==mi)return null;return t;}
const CHECK_HEADERS={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'};
function deny(message,status=400){return json({error:message},status)}
const ALLOWED_PAYAPP_HOSTS=new Set(['payapp.kr','www.payapp.kr','m.payapp.kr']);
export default {
 async fetch(request,env){
  const url=new URL(request.url),path=url.pathname;
  if(path==='/api/admin-preview' && request.method==='POST'){
   // Owner-only preview. No charge, no DB order, no pay-state mutation.
   // Disabled unless both a strong secret and the explicit feature flag are set.
   const expected=env.ADMIN_PREVIEW_KEY||'';
   if(env.ENABLE_ADMIN_PREVIEW!=='true'||typeof expected!=='string'||expected.length<32)return deny('미리보기 기능이 비활성화되어 있습니다.',404);
   const origin=request.headers.get('origin');
   if(origin&&origin!==url.origin)return deny('허용되지 않은 요청입니다.',403);
   const supplied=request.headers.get('X-Sajugyeol-Preview-Key')||'';
   if(!equalSecret(supplied,expected))return deny('미리보기 인증키가 올바르지 않습니다.',403);
   let raw;
   try{raw=await request.text();if(raw.length>4096)return deny('요청이 너무 깁니다.',413);}catch{return deny('미리보기 데이터를 읽을 수 없습니다.')}
   let data;
   try{data=JSON.parse(raw)}catch{return deny('잘못된 입력 형식입니다.')}
   const pillars=cleanPillars(data?.pillars);
   if(!pillars)return deny('먼저 무료 명식을 생성해 주세요.');
   const profile=normalizeProfile(data?.profile,pillars);
   try{return json({...report(pillars,profile),preview:true});}catch{return deny('보고서 생성에 실패했습니다.',500);}
  }
  if(path==='/api/health'){
   const dbBound=Boolean(env.DB);
   let storageReady=false;
   if(dbBound){try{await env.DB.prepare('SELECT order_id FROM orders LIMIT 0').all();storageReady=true;}catch{}}
   return json({ok:true,paymentReady:Boolean(isReady(env)&&storageReady),provider:'payapp',dbBound,ordersTableReady:storageReady,storageReady,price:PRICE_KRW,previewEnabled:env.ENABLE_ADMIN_PREVIEW==='true',previewKeyReady:typeof env.ADMIN_PREVIEW_KEY==='string'&&env.ADMIN_PREVIEW_KEY.length>=32});
  }
  if(path==='/api/create-checkout' && request.method==='POST'){
   if(!isReady(env))return deny('현재 결제 준비 중입니다. 페이앱 인증과 판매자 정보를 확인해 주세요.',503);
   const origin=request.headers.get('origin');if(origin&&origin!==url.origin)return deny('허용되지 않은 요청입니다.',403);
   let data;try{data=await request.json()}catch{return deny('잘못된 요청입니다.')}
   const kind=data?.kind==='compatibility'?'compatibility':'personal';
   const p=kind==='compatibility'?cleanCompatibility(data?.pair):cleanPillars(data?.pillars);
   if(!p)return deny(kind==='compatibility'?'두 사람의 생년월일을 정확히 입력해 주세요.':'먼저 사주 결과를 생성해 주세요.');
   const phone=String(data?.phone||'').replace(/[^0-9]/g,'');if(!/^01[016789]\d{7,8}$/.test(phone))return deny('한국 휴대전화번호를 확인해 주세요.');
   const pro=kind==='compatibility'?{product:'compatibility'}:normalizeProfile(data.profile,p);
   const subjectKey=String(data.subjectKey||'');
   if(!/^[a-f0-9]{64}$/.test(subjectKey))return deny('구매할 명식 정보를 다시 확인해 주세요. 페이지를 새로고침해 주세요.');
   // Do not issue a second order for a subject that still has a pending or paid order.
   // A receipt token, not a predictable birth-date hash, is required to recover it.
   try{
    const existing=await env.DB.prepare("SELECT status FROM orders WHERE json_extract(profile,'$.subjectKey')=? AND status IN ('paid','pending') LIMIT 1").bind(subjectKey).first();
    if(existing)return deny('이 입력값으로 진행 중이거나 완료된 결제가 있습니다. 기존 구매 페이지에서 확인하시고, 조회할 수 없으면 판매자에게 문의해 주세요.',409);
   }catch{return deny('기존 구매 내역을 확인하지 못했습니다. 중복 결제 방지를 위해 새 주문을 중단했습니다.',503)}
   const orderId=crypto.randomUUID();const secret=Array.from(crypto.getRandomValues(new Uint8Array(32))).map(x=>x.toString(16).padStart(2,'0')).join('');
   try{await env.DB.prepare('INSERT INTO orders (order_id, access_token, status, amount, pillars, profile) VALUES (?,?,?,?,?,?)')
     .bind(orderId,secret,'pending',PRICE_KRW,JSON.stringify(p),JSON.stringify({...pro,subjectKey,product:kind})).run();}
   catch(e){return deny('주문 정보를 저장하지 못했습니다.',503)}
   const form=new URLSearchParams({cmd:'payrequest',userid:env.PAYAPP_USERID,goodname:kind==='compatibility'?'사주결 두 사람의 심층 인연서 8개 장':'사주결 프리미엄 밀서와 종합 감정서 17개 장',price:String(PRICE_KRW),recvphone:phone,
    reqaddr:'0',feedbackurl:url.origin+'/api/payapp-feedback',returnurl:url.origin+(kind==='compatibility'?'/compatibility.html':'/')+'?access_token='+secret,
    var1:orderId,var2:'SAJUGYEOL_10000',smsuse:'n',checkretry:'y',openpaytype:'card,kakaopay,naverpay,tosspay,applepay,payco,smilepay,rbank'});
   let result;try{
     const r=await fetch('https://api.payapp.kr/oapi/v2',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:form.toString()});
     if(!r.ok)throw Error('payapp_unavailable');
     result=Object.fromEntries(new URLSearchParams(await r.text()));
   }catch{return deny('결제 서비스 연결에 실패했습니다. 잠시 후 다시 시도해 주세요.',502)}
   const mul=String(result.mul_no||'');let pay;
   try{pay=new URL(result.payurl)}catch{}
   if(result.state!=='1'||!/^\d+$/.test(mul)||!pay||!ALLOWED_PAYAPP_HOSTS.has(pay.hostname))return deny('페이앱 결제 요청이 승인되지 않았습니다. 판매자 설정을 확인해 주세요.',502);
   pay.protocol='https:';
   try{await env.DB.prepare('UPDATE orders SET mul_no=?,updated_at=datetime(\'now\') WHERE order_id=? AND status=?')
      .bind(mul,orderId,'pending').run();}catch{return deny('결제 정보를 기록하지 못했습니다. 결제를 진행하지 마세요.',503)}
   return json({url:pay.href,orderId,token:secret});
  }
  if(path==='/api/payapp-feedback' && request.method==='POST'){
   if(!env.DB||!env.PAYAPP_USERID||!env.PAYAPP_LINKKEY||!env.PAYAPP_LINKVAL||!env.PAYAPP_REQUEST_KEY)return plain('FAIL',503);
   let p;try{p=new URLSearchParams(await request.text())}catch{return plain('FAIL',400)}
   const uid=p.get('userid')||'',key=p.get('linkkey')||'',val=p.get('linkval')||'',stamp=p.get('responsedate')||'',sig=p.get('hash')||'';
   const at=timestampSeoul(stamp);
   // 결제 요청 자체와 결제 완료 통보는 별개. 한국 표준시로 ±20분 허용.
   if(!at||Math.abs(Date.now()-at)>20*60000)return plain('FAIL',403);
   const calc=await sha256(uid+stamp+env.PAYAPP_REQUEST_KEY);
   if(!equalSecret(uid,env.PAYAPP_USERID)||!equalSecret(key,env.PAYAPP_LINKKEY)||!equalSecret(val,env.PAYAPP_LINKVAL)||!equalSecret(sig.toLowerCase(),calc))return plain('FAIL',403);
   const orderId=p.get('var1')||'',mul=p.get('mul_no')||'',price=p.get('price')||'',state=p.get('pay_state')||'';
   const validPriceTag=(price==='10000'&&p.get('var2')==='SAJUGYEOL_10000')||(price==='9900'&&p.get('var2')==='SAJUGYEOL_9900')||(price==='12900'&&p.get('var2')==='SAJUGYEOL_12900');
   if(!/^[a-z0-9-]{36}$/i.test(orderId)||!/^\d+$/.test(mul)||!validPriceTag)return plain('FAIL',400);
   const row=await env.DB.prepare('SELECT order_id,status,amount,mul_no,last_event_at FROM orders WHERE order_id=?').bind(orderId).first();
   if(!row||String(row.amount)!==price||row.mul_no!==mul)return plain('FAIL',400);
   // 동일/오래된 이벤트는 멱등 처리; 이전 결제 완료를 취소한 뒤 오래된 승인 통보로 재열람되는 사고 방지
   if(row.last_event_at&&String(stamp)<=row.last_event_at)return plain('SUCCESS');
   const next=state==='4'?'paid':(['9','64','70','71','8','32'].includes(state)?'cancelled':null);
   if(!next)return plain('SUCCESS');
   // 취소된 주문이 뒤늦은 이전 승인으로 다시 열리지 않도록 기존 상태 확인
   if(row.status==='cancelled'&&next==='paid')return plain('SUCCESS');
   try{await env.DB.prepare("UPDATE orders SET status=?,last_event_at=?,updated_at=datetime('now'),paid_at=CASE WHEN ?='paid' THEN datetime('now') ELSE paid_at END WHERE order_id=? AND mul_no=? AND (last_event_at IS NULL OR last_event_at < ?)")
      .bind(next,stamp,next,orderId,mul,stamp).run();}catch{return plain('FAIL',503)}
   return plain('SUCCESS');
  }
  if(path==='/api/report' && request.method==='GET'){
   if(!env.DB)return deny('데이터베이스가 연결되지 않았습니다.',503);
   const token=url.searchParams.get('token')||'';
   if(!/^[a-f0-9]{64}$/.test(token))return deny('올바른 구매 정보가 아닙니다.');
   let row;try{row=await env.DB.prepare('SELECT * FROM orders WHERE access_token=?').bind(token).first()}catch{return deny('구매 조회 오류',503)}
   if(!row)return deny('구매 정보를 찾지 못했습니다.',404);
   if(row.status!=='paid')return deny(row.status==='cancelled'?'취소된 주문입니다.':'결제 완료 통보를 기다리고 있습니다.',402);
   let p,pro;try{p=JSON.parse(row.pillars);pro=JSON.parse(row.profile)}catch{}
   if(!p)return deny('보고서 입력 정보 오류',503);
   if(pro?.product==='compatibility'||p.kind==='compatibility'){
    const pair=cleanCompatibility(p);
    if(!pair)return deny('궁합 입력 정보 오류',503);
    return json({...compatibilityReport(pair),pair,subjectKey:typeof pro?.subjectKey==='string'?pro.subjectKey:null});
   }
   p=cleanPillars(p);
   if(!p)return deny('보고서 명식 입력 정보 오류',503);
   return json({...report(p,pro),subjectKey:typeof pro?.subjectKey==='string'?pro.subjectKey:null});
  }
  if(path.startsWith('/api/'))return deny('지원하지 않는 API입니다.',404);
  return env.ASSETS.fetch(request);
 }
};
