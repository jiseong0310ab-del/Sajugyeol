// SajuGyeol secure paid report gateway for Cloudflare Pages Advanced Mode.
// Deploy this file with index.html. Never put PAYAPP_LINKKEY, PAYAPP_LINKVAL or PAYAPP_REQUEST_KEY in HTML.

function buildSajuStories(p){
 if(!p||!p.day||!p.month||!p.year)return [];
 const stems=['갑','을','병','정','무','기','경','신','임','계'];
 const branches=['자','축','인','묘','진','사','오','미','신','유','술','해'];
 const symbols=['큰 나무','자라나는 풀','태양','어둠 속의 등불','높은 산','기름진 땅','단단한 칼','빛나는 보석','넓은 강','새벽의 이슬'];
 const secrets=['놓지 못한 약속','남에게 맞춘 선택','너무 빨랐던 결론','오래 품은 기억','혼자 짊어진 책임','비워 둔 나의 자리','굽히지 않은 원칙','완성하지 못한 두려움','새로 나타나는 갈림길','끝내 말하지 못한 질문'];
 const stages=['겨울 한가운데','겨울의 끝','봄의 시작','봄 한가운데','봄의 끝','여름의 시작','여름 한가운데','여름의 끝','가을의 시작','가을 한가운데','가을의 끝','겨울의 시작'];
 const letters=['빛바랜 사진','오래된 장부','받지 않은 전화','닫힌 문','마지막 식탁','먼 곳의 초대장','붉은 봉투','비어 있는 의자','작은 열쇠','마지막 열차표','고쳐 쓴 편지','끝내 쓰지 않은 일기'];
 const s=p.day.s,b=p.day.b,mb=p.month.b,ms=p.month.s;
 const same=s%2===ms%2,dist=(Math.floor(ms/2)-Math.floor(s/2)+5)%5;
 const god=(same?['비견','식신','편재','편관','편인']:['겁재','상관','정재','정관','정인'])[dist];
 const futureSame=s%2===3%2,fdist=(Math.floor(3/2)-Math.floor(s/2)+5)%5;
 const futureGod=(futureSame?['비견','식신','편재','편관','편인']:['겁재','상관','정재','정관','정인'])[fdist];
 const symbol=symbols[s],secret=secrets[s],stage=stages[mb],letter=letters[(b+p.year.b)%12];
 const clash=[[0,6],[1,7],[2,8],[3,9],[4,10],[5,11]].some(x=>x.includes(b)&&x.includes(mb));
 const harmony=[[0,1],[2,11],[3,10],[4,9],[5,8],[6,7]].some(x=>x.includes(b)&&x.includes(mb));
 const tension=clash?'서로 반대 방향을 바라보는 두 자리':harmony?'서로의 손을 잡으려는 두 자리':'서로 쉽게 읽히지 않는 두 자리';
 const name=stems[s]+' 일간',tag=branches[mb]+'월',birth=branches[b]+'일지';
 return [
 {key:'shadow',order:'密書一',title:'당신이 감추고 살았던 두 번째 얼굴',
  lead:'당신의 사주 한가운데에는 '+symbol+'의 상징인 '+name+'이 있습니다. '+stage+'에 태어난 이 글자 앞에는 유독 오래 닫혀 있는 문이 하나 놓여 있습니다.\n\n문 옆에 놓인 물건은 '+letter+'입니다. 그 곁에 “'+secret+'”이라고 적힌 종이가 한 장 놓여 있습니다.\n\n그런데 이 명식에는 더 흥미로운 단서가 있습니다. 월지 '+branches[mb]+'와 일지 '+branches[b]+'가 만든 '+tension+'가 그 문을 여는 방법을 바꿔 놓습니다. 문고리에 손을 얹은 순간 보이는 것은…',
  continuation:'오래전의 누군가가 아니라, 스스로에게 맡겼던 역할입니다.\n\n'+symbol+' 같은 사람이 되어야 한다고 느낀 순간마다, 실제로 지키려 했던 것은 '+secret+'이었을지도 모릅니다. 타인이 기억하는 모습과 혼자 있을 때 원하는 모습은 언제부터 달라졌을까요?\n\n'+(clash?'이 사주의 월지와 일지는 전통적인 충의 짝입니다. 서로 다른 요구가 부딪히는 이야기로 읽을 수 있지만 실제 불화나 불운의 예언은 아닙니다.':harmony?'월지와 일지는 육합의 짝입니다. 가까워지는 움직임의 상징으로 읽을 수 있지만 좋은 관계가 보장된다는 뜻은 아닙니다.':'월지와 일지는 대표적인 육합·충의 짝이 아닙니다. 하나로 묶이지 않는 두 자리를, 서로 다른 책임을 조율하는 이미지로 읽을 수 있습니다.')+'\n\n월간과 일간 사이에는 '+god+'의 십성 관계가 있습니다. 다른 사람이 실제로 당신을 어떻게 보는지는 알 수 없지만, 그 분류를 거울로 삼아 기대와 책임을 가려볼 수 있습니다.\n\n이 장의 마지막 질문은 “나는 어떤 사람이 될 운명인가”가 아닙니다. 남들이 모르는 두 번째 얼굴에 오늘 단 하나의 선택권을 준다면, 무엇부터 바꾸겠습니까?'},
 {key:'loop',order:'密書二',title:'돈이 찾아왔던 날, 두 개의 봉투',
  lead:'어느 날 당신 앞에 두 개의 봉투가 놓였다고 상상해 보세요. 하나에는 확실하지만 작은 약속이, 다른 하나에는 결과를 알 수 없는 큰 기회가 적혀 있습니다.\n\n'+symbol+'이라는 일간의 이미지는 두 봉투를 앞에 두고도 “'+secret+'”을 먼저 떠올리게 할 수 있습니다.\n\n월간 '+stems[ms]+'과 일간 '+stems[s]+'의 십성 관계는 '+god+'입니다. 이 두 글자가 이 이야기의 또 다른 단서입니다. 두 봉투 사이에서 진짜 중요한 것은…',
  continuation:'봉투 안에 적힌 금액이 아니라, 결정 이후에도 남아 있을 자신의 기준입니다.\n\n'+god+'은 전통 명리에서 자원·표현·책임 등의 관계로 해석되기도 합니다. 그러나 재산이나 투자 수익을 예측하는 지표는 아닙니다.\n\n기회가 선명해지는 순간에는 누구나 확신이 커질 수 있습니다. 그때 이 명식이 비춰 주는 '+symbol+'의 이미지는, 추진력 뒤에 어떤 안전장치가 필요한지 질문하게 합니다.\n\n첫 번째 봉투에는 “지킬 생활비”, 두 번째에는 “감당할 수 있는 최대 손실”, 세 번째 줄에는 “하루 뒤에도 같은 판단일 이유”라고 적어 보세요.\n\n예언을 사는 대신, 되풀이되던 선택을 달리하는 한 문장을 얻는 것이 이 장의 결말입니다.'},
 {key:'peak',order:'密書三',title:'2027년, 이름 없는 편지가 도착한다면',
  lead:'2027년 정미(丁未)가 다가옵니다. 당신의 '+name+'에게 정(丁)은 전통 십성에서 '+futureGod+'의 관계로 분류됩니다.\n\n그러나 좋은 해와 나쁜 해를 단정하는 대신, '+stage+'에 놓인 '+symbol+'이 새해 첫날 편지를 받았다고 상상해 보세요.\n\n겉봉에는 이렇게 적혀 있습니다. “당신이 오래 미뤄 온 일이 있다면, 이번에는 어느 문을 열 것인가.” 봉투의 마지막 문장은…',
  continuation:'“앞으로 무슨 일이 생길까를 맞히려 하지 말고, 무엇을 준비할지를 먼저 적어라.”\n\n2027년의 정미 간지는 세운이라는 전통 분류입니다. '+futureGod+'이라는 십성 관계를 자기 점검의 질문으로 바꿀 수 있지만, 특정 사건이 발생할 날짜나 수익을 보장하지는 않습니다.\n\n봄은 계획을 드러내는 계절, 여름은 진도를 확인하는 계절, 가을은 남길 것을 정하는 계절, 겨울은 다음 해를 준비하는 계절로 상상해 보세요. 이것은 월별 사건 예보가 아닌 글쓰기의 네 장면입니다.\n\n그 편지의 맨 아래에는 아직 빈칸이 남아 있습니다. “다른 사람이 알아주지 않아도 지킬 한 가지 약속은 ______.” 이제 그 칸을 채울 차례입니다.'},
 {key:'turn',order:'密書四',title:'인연이 돌아서는 순간, 두 사람의 목소리',
  lead:'한 식탁에 두 사람이 마주 앉아 있습니다. 한 사람은 “'+secret+'”을 말하려 하지만 끝내 말을 삼킵니다. 다른 사람은 그 침묵을 자기 방식으로 해석합니다.\n\n당신의 일지 '+branches[b]+'와 월지 '+branches[mb]+'가 보여 주는 '+tension+'는 그 식탁 위에 놓인 두 잔의 찻잔을 떠올리게 합니다.\n\n그러면 이 사주가 묻는 첫 질문은 “그 사람이 나를 사랑할까”가 아닙니다. 오히려…',
  continuation:'“내가 전하고 싶은 말과 상대가 실제로 들은 말 사이에는 무엇이 빠져 있을까”입니다.\n\n'+symbol+'의 이미지로 자신의 태도를 돌아볼 수는 있지만, 상대의 속마음을 사주로 직접 알아낼 수는 없습니다.\n\n'+(clash?'월지와 일지의 충이라는 표식은 서로 다른 해석이 부딪히는 장면을 떠올리게 합니다.':harmony?'월지와 일지의 육합이라는 표식은 닮은 기대가 만나려는 장면을 떠올리게 합니다.':'두 자리 사이에 대표적인 충·육합이 없다는 점을, 서로 다른 언어를 배우는 이미지로 읽을 수 있습니다.')+'\n\n종이 두 장에 써보세요. 첫 장에는 “내가 들은 말”, 둘째에는 “상대가 실제로 한 말”. 두 문장을 비교하면 대화에서 놓친 단서가 드러날 수 있습니다.\n\n이 장의 마지막 문장: 침묵은 같은 뜻으로 해석되지 않습니다. 가까운 사람에게 다시 물어볼 한 문장을 골라보세요.'}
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
 accent(0,'[바깥의 역할과 혼자 남긴 기준]\n'+dateEvidence+'. 월지는 사회적 환경을, 일간은 해석의 기준점을 나타내는 전통적 자리입니다.\n\n[겉모습과 속마음의 차이를 점검할 장면]\n'+one.force+'가 일상에서 반복되는지 먼저 살펴보세요. '+one.risk+'과 같은 순간이 실제로 있었는지, 있다면 언제였는지 기록합니다.\n\n다음에 비슷한 상황이 오면 ‘'+one.trial+'’를 시도해 보세요. 장면과 행동이 구체적으로 남을수록 이 글은 막연한 성격 묘사를 벗어납니다.');
 accent(1,'[두 번째 봉투의 명식 근거]\n월간 '+STEMS[p.month.s]+'의 십성은 '+monthGod+'이고, 겉천간과 지지 정기에서 비교적 눈에 띄는 분류는 '+mainG+'('+groupList[0][1]+'회)입니다.\n\n[두 제안을 비교하는 실제 질문]\n금액만 바꿔 계산하지 말고 시간·관계·회복 가능한 정도까지 포함해 보세요. 먼저 '+one.strength+'을 검토하고, 다음으로 ‘'+two.trial+'’를 시도해 보세요. 같은 선택을 24시간 뒤에도 설명할 수 있다면, 비로소 기준이 기록된 셈입니다.');
 accent(2,'[정미년을 읽는 계산 근거]\n2027년 정(丁)은 일간 '+dayName+'에 대해 '+god(3)+'으로 분류됩니다. 이 분류를 예언이 아닌 연간 검토 주제로 바꾸어 보겠습니다.\n\n[지금 기록해 둘 세 가지]\n① 올해 그대로 두고 싶은 습관 하나\n② 내년에는 중단할 반복 하나\n③ 내년 말 확인할 수 있는 숫자 또는 행동 기록 하나\n\n'+one.trial+'. 어느 일이 실제로 일어나는지를 맞히는 대신, 실제로 해 본 일과 하지 못한 일을 나누는 편지로 남겨 보세요.');
 accent(3,'[서로 다르게 들은 말의 자리]\n월지 '+monthName+'와 일지 '+dayBranch+'의 대표 관계: '+relationText+'. 이 글자들은 상대방의 감정 상태를 판정하는 장치가 아닙니다.\n\n[다음 대화에서 시험할 방법]\n사실·해석·요청을 세 줄로 나눕니다. 사실은 상대가 실제로 한 말, 해석은 내가 그 말에 붙인 의미, 요청은 확인하고 싶은 질문입니다. '+two.risk+'이 반복되는 상황이라면, 해결책을 설명하기 전에 서로 같은 사실을 말하고 있는지 확인해 보세요.');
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

 const subtitle=`일간 ${STEMS[me]}(${STEMS_HANJA[me]}) · 십성·지장간·합충·${daewoon?'대운·':''}3년 세운 · ${sections.length}개 장`;
 return {title:`${day.symbol}의 사주결 심층 감정서`,subtitle, sections, methodology:{season,dayStem:STEMS[me],hidden:roots.length,tenGods:exposed.length+roots.length,daeun:!!daewoon,years:[thisYear,thisYear+1,thisYear+2]}};
}

// PayApp + Cloudflare Pages Advanced mode + D1
// 판매자 심사/법적 안내 확인 전 결제 활성화 금지.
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
   const p=cleanPillars(data?.pillars);if(!p)return deny('먼저 사주 결과를 생성해 주세요.');
   const phone=String(data?.phone||'').replace(/[^0-9]/g,'');if(!/^01[016789]\d{7,8}$/.test(phone))return deny('한국 휴대전화번호를 확인해 주세요.');
   const pro=normalizeProfile(data.profile,p);
   const subjectKey=String(data.subjectKey||'');
   if(!/^[a-f0-9]{64}$/.test(subjectKey))return deny('구매할 명식 정보를 다시 확인해 주세요. 페이지를 새로고침해 주세요.');
   const orderId=crypto.randomUUID();const secret=Array.from(crypto.getRandomValues(new Uint8Array(32))).map(x=>x.toString(16).padStart(2,'0')).join('');
   try{await env.DB.prepare('INSERT INTO orders (order_id, access_token, status, amount, pillars, profile) VALUES (?,?,?,?,?,?)')
     .bind(orderId,secret,'pending',PRICE_KRW,JSON.stringify(p),JSON.stringify({sex:pro.sex,year:pro.year,startYears:pro.startYears,concern:pro.concern,storyTopic:pro.storyTopic,subjectKey})).run();}
   catch(e){return deny('주문 정보를 저장하지 못했습니다.',503)}
   const form=new URLSearchParams({cmd:'payrequest',userid:env.PAYAPP_USERID,goodname:'사주결 프리미엄 밀서와 종합 감정서 17개 장',price:String(PRICE_KRW),recvphone:phone,
    reqaddr:'0',feedbackurl:url.origin+'/api/payapp-feedback',returnurl:url.origin+'/?access_token='+secret,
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
   let p,pro;try{p=cleanPillars(JSON.parse(row.pillars));pro=JSON.parse(row.profile)}catch{}
   if(!p)return deny('보고서 입력 정보 오류',503);
   return json({...report(p,pro),subjectKey:typeof pro.subjectKey==='string'?pro.subjectKey:null});
  }
  if(path.startsWith('/api/'))return deny('지원하지 않는 API입니다.',404);
  return env.ASSETS.fetch(request);
 }
};