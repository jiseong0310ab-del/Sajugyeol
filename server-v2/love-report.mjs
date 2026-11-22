// PRIVATE editorial draft, no public endpoint. Caller must authenticate purchases separately.
import {findCategory} from '../v2/catalog.mjs';
const COPY={
 "ko": {
  "head": [
   "인연을 알아보는 기준",
   "매력이 관계로 이어지는 순간",
   "함께 살아가는 방식",
   "반복되는 갈등을 읽는 법",
   "다시 만날지 결정하기 전에",
   "새로운 관계를 준비하는 흐름"
  ],
  "sections": [
   "핵심 해석",
   "관계에서 확인할 신호",
   "실제로 해볼 일",
   "명리 근거"
  ],
  "groups": [
   "비겁",
   "식상",
   "재성",
   "관성",
   "인성"
  ],
  "relations": {
   "same": "같은 지지",
   "harmony": "육합",
   "clash": "육충",
   "neutral": "단순 합충 없음"
  },
  "time": "향후 다섯 해의 세운",
  "timeNote": "아래는 입춘을 기준으로 하는 해의 간지와 원국 일지의 관계입니다. 만남·혼인·재회를 예측하거나 날짜를 정하는 자료가 아닙니다.",
  "unknown": "출생 시각이 없어 시주를 제외했습니다. 시주에 따라 달라지는 해석은 보류합니다.",
  "disclaimer": "사주 전통에 따른 상징적 읽기입니다. 실제 관계의 안전, 상대의 동의, 생활 조건을 먼저 고려하세요.",
  "desire": [
   "자기 삶을 지키면서 함께하는 관계",
   "솔직한 표현과 즐거운 교류",
   "일상과 약속을 함께 쌓는 안정감",
   "공정한 책임 분담과 명확한 경계",
   "판단을 서두르지 않는 정서적 이해"
  ],
  "red": [
   "독립을 이유로 공동의 선택을 계속 미루는 사람",
   "농담이나 솔직함이라는 이유로 감정을 무시하는 사람",
   "호의를 경제적 의무나 거래로 바꾸는 사람",
   "책임이라는 이름으로 상대를 통제하는 사람",
   "이해받고 싶다는 이유로 일방적인 돌봄을 요구하는 사람"
  ],
  "charm": [
   "다른 사람을 따라가기보다 자기 기준을 설명하는 순간",
   "감정과 생각을 솔직하면서도 상대가 들을 수 있게 전달하는 순간",
   "큰 약속보다 반복되는 작은 행동으로 마음을 전하는 순간",
   "말한 일을 지키고 어려운 문제를 외면하지 않는 순간",
   "상대의 말을 끝까지 듣고 맥락을 기억하는 순간"
  ],
  "cost": [
   "고집과 자기 보호가 어떻게 구분되는지",
   "표현과 평가가 어떻게 다른지",
   "배려와 대가를 바라는 행동이 어떻게 다른지",
   "책임과 통제가 어떻게 다른지",
   "이해와 일방적 희생이 어떻게 다른지"
  ],
  "house": [
   "혼자만의 시간과 함께 결정해야 하는 범위",
   "갈등이 생겼을 때 감정을 말하는 순서와 방법",
   "생활비, 저장 목표, 가사와 돌봄의 실제 분담",
   "공동 규칙과 가족의 기대가 충돌할 때 결정하는 방식",
   "스트레스가 생겼을 때 조언과 휴식 중 무엇이 필요한지"
  ],
  "repair": {
   "same": "비슷한 습관이 안정감이 될 수도 있고 교착이 될 수도 있습니다. 각자 양보 가능한 것 한 가지와 어려운 것 한 가지를 말해 보세요.",
   "harmony": "전통적 육합은 가까움과 조율의 상징입니다. 겉으로 평온하기 위해 불편함을 숨기고 있지는 않은지 살펴보세요.",
   "clash": "전통적 육충은 다른 방향과 마찰을 돌아보게 하는 상징입니다. 속도 차이를 애정 부족으로 해석하지 말고 실제 요구를 확인하세요.",
   "neutral": "대표 육합·육충이 없는 것은 관계의 좋고 나쁨을 말하지 않습니다. 갈등이 생기는 실제 상황과 그 직후의 행동을 적어 보세요."
  },
  "rebuild": [
   "상대가 혼자 결정할 권리를 반복해서 존중하는지",
   "어려운 감정을 말할 때 비난 대신 듣고 질문하는지",
   "합의한 행동이 일정 기간 실제로 유지되는지",
   "과거의 잘못에 대해 책임을 인정하고 수정하는지",
   "서로가 원할 때 거리를 둘 수 있는지"
  ],
  "meet": [
   "독립적 관심사를 공유하는 모임",
   "취미·창작·문화 활동",
   "정기적으로 만나는 일상 활동이나 공동 프로젝트",
   "책임 있는 봉사나 협업 활동",
   "학습 모임이나 깊게 대화할 수 있는 소규모 활동"
  ],
  "actions": [
   "관계 초반에 서로 원하는 연락 빈도와 관계의 목적을 물어보고, 불일치할 때 어떤 선택을 하는지 관찰하세요.",
   "최근 칭찬받았던 행동 세 가지를 적고, 상대에게 무엇을 편하게 해 주는 행동인지 직접 확인해 보세요.",
   "주거·돈·가족·가사·개인 시간에 관한 대화를 한 번씩 나눠 보세요. 합의되지 않은 부분은 결혼 전에 해결할 문제로 남겨 두세요.",
   "지난 갈등을 사실, 내가 붙인 의미, 상대의 실제 답변, 다음 행동 네 칸으로 정리해 보세요.",
   "재연락을 결정하기 전에 서로 달라진 행동과 아직 해결되지 않은 문제를 각각 적으세요. 거절이나 무응답은 존중하세요.",
   "새로운 활동 하나를 골라 4주 동안 참여해 보세요. 좋은 대화가 생기더라도 상대의 속도와 의사를 존중하세요."
  ]
 },
 "en": {
  "head": [
   "What to look for in a connection",
   "When personal appeal becomes connection",
   "How to build a shared life",
   "Reading recurring conflict",
   "Before deciding to reconnect",
   "Preparing for a new relationship"
  ],
  "sections": [
   "Core interpretation",
   "Signals worth checking",
   "A practical next step",
   "Chart reference"
  ],
  "groups": [
   "Peers",
   "Expression",
   "Resources",
   "Responsibility",
   "Support"
  ],
  "relations": {
   "same": "matching branches",
   "harmony": "Six Harmony",
   "clash": "Six Clash",
   "neutral": "neither simple harmony nor clash"
  },
  "time": "Five upcoming annual symbols",
  "timeNote": "The table compares traditional years beginning around Ipchun with the natal day branch. It cannot determine a meeting, marriage or reconciliation date.",
  "unknown": "Birth hour is unavailable. The hour pillar and hour-dependent conclusions are omitted.",
  "disclaimer": "A symbolic reading from Saju tradition. Prioritize actual safety, mutual consent and real circumstances.",
  "desire": [
   "a bond with room for both people's independence",
   "honest expression and enjoyable exchange",
   "stability built through ordinary promises",
   "fair responsibility and clear boundaries",
   "emotional understanding without rushed judgment"
  ],
  "red": [
   "someone who repeatedly postpones shared decisions in the name of independence",
   "someone who dismisses feelings as a joke or blunt honesty",
   "someone who turns care into a financial obligation or transaction",
   "someone who uses responsibility as a reason to control",
   "someone who demands one-sided caretaking in the name of understanding"
  ],
  "charm": [
   "moments when you explain your own standards instead of merely following others",
   "moments when you express feelings in a way another person can hear",
   "moments when consistent small actions show care rather than grand promises",
   "moments when you keep your word and address a difficult problem",
   "moments when you listen fully and remember the context"
  ],
  "cost": [
   "the difference between stubbornness and self-protection",
   "the difference between expression and judgment",
   "the difference between generosity and expecting repayment",
   "the difference between responsibility and control",
   "the difference between empathy and one-sided sacrifice"
  ],
  "house": [
   "how to balance time alone with genuinely shared decisions",
   "how to discuss feelings when disagreement arises",
   "how to divide expenses, savings goals, chores and caregiving",
   "how to make decisions when shared rules and family expectations collide",
   "whether advice, listening or rest is wanted during stress"
  ],
  "repair": {
   "same": "Similar habits can feel comforting or create a stalemate. Have each person name one compromise they can make and one they find difficult.",
   "harmony": "Traditional Six Harmony symbolizes closeness and adjustment. Consider whether anyone hides discomfort to keep the peace.",
   "clash": "Traditional Six Clash is a lens for friction and differing directions. Do not equate a different pace with a lack of affection; ask what each person actually needs.",
   "neutral": "No major simple harmony or clash does not rate the bond. Write down a real conflict situation and what each person did next."
  },
  "rebuild": [
   "whether the other person's right to decide independently is consistently respected",
   "whether difficult feelings receive listening and questions rather than blame",
   "whether agreed changes remain visible over time",
   "whether responsibility for earlier harm is acknowledged and addressed",
   "whether both people may take distance when they need it"
  ],
  "meet": [
   "a group built around independent interests",
   "hobby, creative or cultural activities",
   "regular everyday activities or shared projects",
   "volunteering or collaborative work with clear responsibilities",
   "learning groups or small settings with room for deeper conversation"
  ],
  "actions": [
   "Ask about communication frequency and intentions early on. Observe how each person handles a difference in preference.",
   "List three actions someone has recently appreciated, then ask what those actions actually meant to them.",
   "Discuss housing, money, family, chores and personal time. Leave unresolved points visible instead of assuming marriage will fix them.",
   "Record a past disagreement in four columns: facts, your interpretation, the other person's actual response and the next action.",
   "Before reaching out, separate observable changes from unresolved issues. Respect refusal or silence.",
   "Choose one new activity and attend for four weeks. Even when conversation feels promising, respect the other person's pace and consent."
  ]
 },
 "ja": {
  "head": [
   "縁を見極める基準",
   "魅力が関係につながる瞬間",
   "共に暮らすための話し合い",
   "繰り返す対立の読み方",
   "もう一度会うと決める前に",
   "新しい関係を迎える準備"
  ],
  "sections": [
   "中心となる解釈",
   "確認したい行動",
   "実際に試すこと",
   "命式の根拠"
  ],
  "groups": [
   "比劫",
   "食傷",
   "財星",
   "官星",
   "印星"
  ],
  "relations": {
   "same": "同支",
   "harmony": "六合",
   "clash": "六冲",
   "neutral": "単純な合冲なし"
  },
  "time": "今後5年の年運の象徴",
  "timeNote": "立春頃からの伝統的な年の干支と命式の日支を比較します。出会い・結婚・復縁の日を予測するものではありません。",
  "unknown": "出生時刻が不明なため時柱を省き、時柱に依存する解釈は保留します。",
  "disclaimer": "四柱推命の伝統に基づく象徴的な読み物です。実際の安全、互いの同意、生活条件を優先してください。",
  "desire": [
   "互いの自立を守りながら共に過ごせる関係",
   "率直な表現と楽しい交流",
   "日常の約束を積み重ねる安定感",
   "公平な責任分担と明確な境界",
   "判断を急がない心の理解"
  ],
  "red": [
   "自立を理由に共同の決定を繰り返し先延ばしにする人",
   "冗談や率直さを理由に感情を軽視する人",
   "思いやりを金銭的な義務や取引に変える人",
   "責任を口実に相手を支配する人",
   "理解を求める一方で一方的な世話を要求する人"
  ],
  "charm": [
   "人に合わせるだけでなく自分の基準を説明する時",
   "相手が受け取れる形で気持ちを率直に伝える時",
   "大きな約束より日々の小さな行動で心を示す時",
   "約束を守り、難しい問題にも向き合う時",
   "相手の話を最後まで聞き、文脈を覚えている時"
  ],
  "cost": [
   "頑固さと自分を守ることの違い",
   "表現と評価の違い",
   "思いやりと見返りを期待することの違い",
   "責任と支配の違い",
   "理解と一方的な犠牲の違い"
  ],
  "house": [
   "一人の時間と共同で決める範囲",
   "対立した時に気持ちを伝える順序と方法",
   "生活費・貯蓄目標・家事・ケアの分担",
   "共同のルールと家族の期待が衝突した時の決め方",
   "負担を感じた時に助言・傾聴・休息の何が必要か"
  ],
  "repair": {
   "same": "似た習慣は安心にも行き詰まりにもなり得ます。譲れることと難しいことを一つずつ話しましょう。",
   "harmony": "伝統的な六合は親しさと調整の象徴です。平穏を保つため不満を隠していないか考えましょう。",
   "clash": "伝統的な六冲は摩擦や方向の違いを考える象徴です。ペースの違いを愛情の不足と決めつけず、実際の要望を確認しましょう。",
   "neutral": "単純な合冲がないことは関係の良し悪しを示しません。実際に対立が起こる場面と、その後の行動を書き出しましょう。"
  },
  "rebuild": [
   "相手が自分で決める権利を継続的に尊重しているか",
   "難しい感情に対して非難ではなく傾聴と質問があるか",
   "合意した変化が一定期間行動に表れているか",
   "過去の問題の責任を認め、修正に努めているか",
   "互いが必要な時に距離を取れるか"
  ],
  "meet": [
   "独立した関心を共有する集まり",
   "趣味・創作・文化活動",
   "定期的な日常活動や共同プロジェクト",
   "役割が明確なボランティアや協力活動",
   "学習会や深い話ができる小規模な活動"
  ],
  "actions": [
   "関係の初めに連絡頻度と目的を聞き、希望が違う時の互いの行動を観察しましょう。",
   "最近感謝された行動を三つ挙げ、相手にとって実際にどんな意味があったか聞きましょう。",
   "住居・お金・家族・家事・個人の時間を話し合い、未解決の点を結婚で解消すると仮定しないようにしましょう。",
   "過去の対立を事実、自分の解釈、相手の実際の返答、次の行動の四つに分けましょう。",
   "連絡する前に、確認できる変化と未解決の問題を分けて書きましょう。拒否や無回答を尊重してください。",
   "新しい活動を一つ選び、4週間参加しましょう。会話が弾んでも、相手のペースと同意を尊重しましょう。"
  ]
 }
};
const S=['甲','乙','丙','丁','戊','己','庚','辛','壬','癸'],B=['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'],ROOT=[9,5,0,1,4,2,3,5,6,7,4,8];
const valid=p=>p&&Number.isInteger(p.s)&&p.s>=0&&p.s<10&&Number.isInteger(p.b)&&p.b>=0&&p.b<12;
const group=n=>Math.floor(n/2),mod=(a,b)=>((a%b)+b)%b,pillar=p=>S[p.s]+B[p.b];
export function buildLoveDraft(chart,locale,core){
 if(!chart||!valid(chart.year)||!valid(chart.month)||!valid(chart.day)||chart.hour!=null&&!valid(chart.hour)||!core||typeof core.tenGod!=='function'||typeof core.relation!=='function')throw Error('INVALID_CHART');
 const lang=Object.hasOwn(COPY,locale)?locale:'en',t=COPY[lang],day=chart.day,month=chart.month,root=ROOT[day.b],d=group(core.tenGod(day.s,root)),m=group(core.tenGod(day.s,month.s)),r=core.relation(day.b,month.b);
 const years=Array.from({length:5},(_,i)=>{const year=2027+i,s=mod(year-4,10),b=mod(year-4,12),g=group(core.tenGod(day.s,s)),rel=core.relation(day.b,b);return {year,sign:S[s]+B[b],group:t.groups[g],relation:t.relations[rel],reflection:t.house[g]};});
 const next=group(core.tenGod(day.s,mod(2027-4,10)));
 const ko=[
 ['일지 본기의 십성은 '+t.groups[d]+'입니다. 전통적 관계 읽기에서는 '+'‘'+t.desire[d]+'’이라는 주제를 탐색할 수 있습니다.','명식의 글자로 특정인을 정할 수는 없습니다. 오히려 현실에서 주의할 행동의 예시는 '+t.red[d]+'입니다.'],
 ['월간에는 '+t.groups[m]+'의 관계가 보입니다. 매력의 상징을 일상에 적용한다면 '+t.charm[m]+'에 주목해 볼 수 있습니다.','관계가 깊어지면 '+'‘'+t.cost[m]+'’에 주목하는 것이 중요합니다.'],
 ['일지의 본기와 일간의 관계는 '+t.groups[d]+'입니다. 결혼 생활을 생각한다면 '+'‘'+t.house[d]+'’에 관해 구체적으로 이야기할 가치가 있습니다.','두 사람의 결혼 적합성은 개인 명식으로 판단할 수 없습니다. 애정 표현 외에 안전, 상호 동의, 실제 생활 조건을 확인하세요.'],
 [t.repair[r],'과거 이별의 원인이 정해져 있다는 뜻은 아닙니다. 반복되는 장면에서 내가 한 해석과 상대가 실제로 한 행동이 달랐는지 살펴보세요.'],
 ['월간의 '+t.groups[m]+'을 관계 회복의 질문으로 전환하면 '+t.rebuild[m]+'를 살펴보는 것입니다.','재회가 반드시 더 나은 선택은 아닙니다. 서로의 기대와 행동이 바뀌지 않았다면 익숙함과 안전을 구분해야 합니다.'],
 ['2027년 천간의 '+t.groups[next]+' 상징으로 생각해 볼 활동은 '+t.meet[next]+'입니다.','이것은 만날 장소나 날짜의 예언이 아니라 새로운 연결을 만들고 싶은 사람을 위한 실천 아이디어입니다.']
 ];
 const en=[
 ['The principal root of your day branch belongs to '+t.groups[d]+'. In a traditional reading, this makes '+t.desire[d]+' a theme worth exploring.','A chart cannot identify a particular person. An example of a real behavior to watch for is '+t.red[d]+'.'],
 ['Your month stem belongs to '+t.groups[m]+'. In everyday life, consider '+t.charm[m]+'.','When a bond deepens, notice '+t.cost[m]+'.'],
 ['Your day-branch root belongs to '+t.groups[d]+'. One subject to discuss before sharing a life is '+t.house[d]+'.','One person’s chart cannot assess a marriage. Check real safety, mutual consent and practical conditions, not only romantic expression.'],
 [t.repair[r],'This does not establish the cause of any prior breakup. Ask whether your interpretation of a repeated scene differed from the other person’s actual actions.'],
 ['Using the month-stem '+t.groups[m]+' symbol as a repair question, consider '+t.rebuild[m]+'.','Reconnecting is not necessarily the better choice. If expectations and behavior have not changed, distinguish familiarity from safety.'],
 ['The 2027 stem belongs to '+t.groups[next]+'. One activity to consider is '+t.meet[next]+'.','This is a practical idea for building new connections, not a prediction of a place or date.']
 ];
 const ja=[
 ['日支の本気は'+t.groups[d]+'です。伝統的な関係の読み方では、'+t.desire[d]+'を考えるテーマにできます。','命式の文字から特定の人物は決められません。現実の行動で注意したい例は、'+t.red[d]+'です。'],
 ['月干には'+t.groups[m]+'の関係があります。日常の魅力を考えるなら、'+t.charm[m]+'に注目できます。','関係が深まる時には、'+t.cost[m]+'を見分けることが大切です。'],
 ['日支の本気は'+t.groups[d]+'です。結婚生活を考えるなら、'+t.house[d]+'を具体的に話す価値があります。','一人の命式で結婚の適否は判断できません。愛情表現だけでなく、安全・同意・実際の生活条件を確認しましょう。'],
 [t.repair[r],'過去の別れの原因を決定するものではありません。繰り返す場面で、自分の解釈と相手の実際の行動が異なっていなかったか確認しましょう。'],
 ['月干の'+t.groups[m]+'を関係修復の問いにするなら、'+t.rebuild[m]+'を確認しましょう。','復縁が常により良い選択とは限りません。期待と行動が変わっていない場合、慣れと安全を区別しましょう。'],
 ['2027年の天干は'+t.groups[next]+'です。考えてみたい活動の一例は、'+t.meet[next]+'です。','出会う場所や日付の予言ではなく、新しいつながりを作りたい人への実践的な提案です。']
 ];
 const bodies={ko,en,ja}[lang],evidence=[pillar(day)+' / '+S[root]+' · '+t.groups[d],pillar(month)+' · '+t.groups[m],pillar(day)+' · '+t.groups[d],pillar(day)+' ↔ '+pillar(month)+' · '+t.relations[r],pillar(month)+' · '+t.groups[m],'2027 丁未 · '+t.groups[next]];
 const chapters=findCategory('love').questions.map((q,i)=>({id:q.id,title:q.title[lang],subtitle:t.head[i],sections:[{title:t.sections[0],body:bodies[i][0]},{title:t.sections[1],body:bodies[i][1]},{title:t.sections[2],body:t.actions[i]},{title:t.sections[3],body:evidence[i]}],...(i===2||i===5?{timeline:{title:t.time,note:t.timeNote,rows:years}}:{})}));
 return {kind:'editorial-draft',collection:'love',locale:lang,chapters,notice:t.disclaimer,unknownHour:chart.hour?null:t.unknown};
}
