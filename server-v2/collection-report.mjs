// Private editorial drafts; not a payment or entitlement mechanism.
import {findCategory,locales} from '../v2/catalog.mjs';
import {collectionPreview} from '../v2/collection-preview.mjs';
import {buildLoveDraft} from './love-report.mjs';
const TOPICS={
 "partner": {
  "ko": [
   "평일 저녁 연락이 늦어지는 상황에서 서로 다른 기대가 드러날 수 있습니다.",
   "애정 표현보다 중요한 것은 약속이 바뀔 때 어떻게 알리고 조율하는가입니다.",
   "각자 원하는 연락 빈도와 혼자 쉬는 시간을 적고 일주일 동안 합의한 방식을 시험하세요."
  ],
  "en": [
   "A late message on an ordinary weekday can reveal different expectations.",
   "Notice how each person communicates changes to a promise, not just how they express affection.",
   "Write down preferred contact frequency and time alone; try an agreed routine for a week."
  ],
  "ja": [
   "平日の連絡が遅れた場面で期待の違いが見えることがあります。",
   "愛情表現だけでなく約束が変わった時の伝え方を確認しましょう。",
   "連絡頻度と一人の時間を各自書き、一週間合意した方法を試しましょう。"
  ]
 },
 "couple": {
  "ko": [
   "함께 살면 연애 때 보이지 않던 생활비·가사·돌봄 결정이 반복됩니다.",
   "서로 동의하지 않는 큰 결정을 결혼으로 해결할 수 있다고 가정하지 마세요.",
   "주거, 가사, 돈, 가족 행사, 자녀 계획의 합의 여부를 따로 표시하고 미해결 항목을 논의하세요."
  ],
  "en": [
   "Living together brings recurring decisions about expenses, chores and care.",
   "Do not assume marriage will resolve a major disagreement.",
   "Review housing, chores, money, family events and plans for children; identify unresolved decisions."
  ],
  "ja": [
   "共同生活では生活費・家事・ケアの判断が繰り返されます。",
   "大きな不一致が結婚で解決すると仮定しないでください。",
   "住居・家事・お金・家族行事・子どもの計画の合意状況を別々に確認しましょう。"
  ]
 },
 "crush": {
  "ko": [
   "상대가 친절하게 반응하는 것과 연애 의사를 표시하는 것은 다릅니다.",
   "한쪽의 기대가 상대의 선택을 대신하지 않도록 하세요.",
   "부담 없는 제안을 한 번 하고 명확한 관심이나 거절을 존중하세요. 무응답을 반복 연락의 이유로 삼지 마세요."
  ],
  "en": [
   "Kindness and romantic interest are not the same signal.",
   "One person's hope must not replace the other person's decision.",
   "Make one low-pressure invitation and respect clear interest or refusal. Silence is not a reason to keep contacting them."
  ],
  "ja": [
   "親切な反応と恋愛の意思表示は別です。",
   "一方の期待で相手の選択を置き換えないようにしましょう。",
   "負担の少ない誘いを一度行い、関心や拒否を尊重しましょう。無回答を繰り返し連絡する理由にしないでください。"
  ]
 },
 "friends": {
  "ko": [
   "오랜 친구라도 시간과 경제 상황이 바뀌면 교류 방식도 달라집니다.",
   "연락의 횟수보다 약속의 신뢰성과 서로의 경계가 중요합니다.",
   "함께 즐기는 활동과 각자 부담스러운 부탁을 한 가지씩 이야기하세요."
  ],
  "en": [
   "Even long friendships change as schedules and finances change.",
   "Reliability and boundaries matter more than the raw number of messages.",
   "Discuss one activity you both enjoy and one kind of request that feels burdensome."
  ],
  "ja": [
   "長い友情も時間や経済状況が変われば交流の形が変わります。",
   "連絡回数より約束の信頼性と境界が大切です。",
   "一緒に楽しめることと負担に感じる頼み事を一つずつ話しましょう。"
  ]
 },
 "family": {
  "ko": [
   "부모의 의도와 자녀가 경험하는 감정은 일치하지 않을 수 있습니다.",
   "성향 풀이를 자녀의 능력이나 인생 진로에 대한 낙인으로 사용하지 마세요.",
   "자녀가 먼저 설명하게 하고 규칙의 목적과 선택 가능한 범위를 나이에 맞게 말해 주세요."
  ],
  "en": [
   "A parent's intention may differ from a child's experience.",
   "Do not use a reading to label ability or dictate a child's future.",
   "Let the child explain first; give age-appropriate reasons for rules and realistic choices."
  ],
  "ja": [
   "親の意図と子どもの経験は一致しないことがあります。",
   "鑑定で能力を決めつけたり進路を固定したりしないでください。",
   "子どもの説明を先に聞き、年齢に合ったルールの理由と選択肢を示しましょう。"
  ]
 },
 "business-partner": {
  "ko": [
   "매출이 늘어날 때보다 손실과 업무 부담이 생길 때 역할 분담의 품질이 드러납니다.",
   "명식은 상대의 성실성·재무 상태·계약 이행을 검증하지 못합니다.",
   "출자, 지분, 결재권, 비용 상한과 탈퇴 절차를 서면으로 합의하세요."
  ],
  "en": [
   "Role clarity becomes visible when losses or workload rise, not only when sales grow.",
   "A chart cannot verify integrity, finances or contract performance.",
   "Document contributions, ownership, approval authority, spending limits and exit procedures."
  ],
  "ja": [
   "売上増加時より損失や負担が生じた時に役割分担が重要になります。",
   "命式は誠実さ・財務・契約履行を証明しません。",
   "出資・持分・承認権・支出上限・退出手順を書面で合意しましょう。"
  ]
 },
 "two-lives": {
  "ko": [
   "장기적인 관계에서는 두 사람의 꿈이 같은 방향일 때도 달라질 때도 있습니다.",
   "공동 목표가 한 사람의 희생을 당연하게 만드는지 확인하세요.",
   "각자의 1년 목표와 공동 목표를 따로 기록하고 분기마다 서로 확인하세요."
  ],
  "en": [
   "In long relationships, two people's goals may converge and diverge over time.",
   "Check whether a shared goal assumes one person's sacrifice.",
   "Write individual one-year goals and shared goals separately; review them quarterly."
  ],
  "ja": [
   "長い関係では二人の夢が重なる時も異なる時もあります。",
   "共同目標が一方の犠牲を当然としていないか確認しましょう。",
   "各自の一年の目標と共同目標を分け、三か月ごとに見直しましょう。"
  ]
 },
 "wealth-flow": {
  "ko": [
   "수입이 늘어도 고정비가 함께 오르면 실제로 남는 돈은 달라지지 않을 수 있습니다.",
   "재성의 수는 소득액이나 부자가 될 확률이 아닙니다.",
   "지난 3개월의 순수입, 고정비, 변동비, 남은 돈을 나누어 실제 재무 흐름을 확인하세요."
  ],
  "en": [
   "Higher income may not improve retained cash if fixed expenses rise with it.",
   "The number of wealth symbols is not an income or probability of riches.",
   "Review three months of net income, fixed costs, variable costs and remaining cash."
  ],
  "ja": [
   "収入が増えても固定費が増えれば手元の資金は変わらないことがあります。",
   "財星の数は所得や富裕になる確率ではありません。",
   "過去三か月の手取り・固定費・変動費・残額を分けて確認しましょう。"
  ]
 },
 "success": {
  "ko": [
   "성공의 기준이 타인의 평가와 자신의 목표 사이에서 달라질 수 있습니다.",
   "한 해의 십성은 성공 시기나 성과를 확정하지 않습니다.",
   "향후 12개월에 달성하고 싶은 측정 가능한 결과 하나와 필요한 능력·시간·예산을 적으세요."
  ],
  "en": [
   "Your definition of success may differ between public recognition and personal goals.",
   "An annual stem relationship cannot establish the timing of success.",
   "Choose a measurable twelve-month outcome and list the skills, time and budget it requires."
  ],
  "ja": [
   "成功の基準は他者の評価と自分の目標で異なることがあります。",
   "一年の通変星で成功時期は確定できません。",
   "今後一年の測定できる成果を一つ選び、必要な能力・時間・予算を書きましょう。"
  ]
 },
 "entrepreneur": {
  "ko": [
   "아이디어가 마음에 들어도 고객이 실제로 비용을 지불할지는 별도 문제입니다.",
   "사주와 무관하게 사업 위험은 시장·원가·현금흐름으로 확인해야 합니다.",
   "잠재고객 다섯 명에게 문제를 확인하고 작은 시제품과 손실 한도를 정하세요."
  ],
  "en": [
   "An appealing idea does not establish willingness to pay.",
   "Business risk must be assessed using market evidence, costs and cash flow.",
   "Interview five potential customers, define a small prototype and set a loss limit."
  ],
  "ja": [
   "魅力的な企画でも顧客が支払うかは別問題です。",
   "事業リスクは市場・原価・資金繰りで確認すべきです。",
   "見込み客五人に課題を聞き、小さな試作品と損失上限を決めましょう。"
  ]
 },
 "saving": {
  "ko": [
   "지출이 반복될 때는 구매 직전의 환경과 감정도 기록할 가치가 있습니다.",
   "운이 부족해서 돈이 모이지 않는다는 결론을 내릴 필요는 없습니다.",
   "한 달간 지출을 필수·선택·예상외로 분류하고 반복되는 한 항목을 조정하세요."
  ],
  "en": [
   "Repeated purchases are worth examining in their situational and emotional context.",
   "You do not need to explain insufficient savings as bad luck.",
   "Classify a month of spending into essential, discretionary and unexpected; adjust one recurring item."
  ],
  "ja": [
   "繰り返す支出では購入前の状況や感情も記録しましょう。",
   "貯蓄できない理由を運の不足と決める必要はありません。",
   "一か月の支出を必須・選択・予想外に分類し、一つの反復項目を調整しましょう。"
  ]
 },
 "independence": {
  "ko": [
   "경제적 독립은 소득뿐 아니라 생활비와 예상치 못한 지출에 대응할 여유도 필요합니다.",
   "독립의 구체적인 시기는 확인 가능한 자금과 조건으로 판단하세요.",
   "현재 생활비와 예상 독립 비용을 비교하고, 비상 지출에 대비한 계획을 세우세요."
  ],
  "en": [
   "Financial independence requires room for normal living costs and unexpected expenses, not income alone.",
   "Judge its timing by verifiable resources and conditions.",
   "Compare current and projected independent living costs; prepare for unexpected expenses."
  ],
  "ja": [
   "経済的自立には収入だけでなく生活費と予想外の支出への余裕が必要です。",
   "具体的な時期は確認できる資金と条件で判断しましょう。",
   "現在と自立後の生活費を比べ、予想外の支出への計画を作りましょう。"
  ]
 },
 "vocation": {
  "ko": [
   "같은 직업명 안에도 고객 대응, 분석, 창작, 관리처럼 서로 다른 일상이 존재합니다.",
   "상징적 적성은 실제 역량·조건·흥미를 대체하지 않습니다.",
   "관심 직무 세 개의 업무를 비교하고 각각 작은 과제나 인터뷰로 검증하세요."
  ],
  "en": [
   "One job title can contain very different tasks: customer contact, analysis, creation or management.",
   "Symbolic aptitude cannot replace skills, conditions and genuine interests.",
   "Compare three roles and test each with a small task or an informational interview."
  ],
  "ja": [
   "同じ職種でも顧客対応・分析・制作・管理など日常は異なります。",
   "象徴的な適性は実際の能力・条件・関心に代わりません。",
   "関心のある三職種を比較し、小さな課題や面談で確かめましょう。"
  ]
 },
 "job-change": {
  "ko": [
   "지금의 불편이 조직 문제인지 직무 자체인지 구분하면 대안이 달라집니다.",
   "세운의 합충은 퇴직이나 채용 날짜를 의미하지 않습니다.",
   "현직에서 바꿀 수 있는 것과 이직해야 바뀌는 것을 분리하고 구인 조건을 확인하세요."
  ],
  "en": [
   "Distinguishing organizational friction from the nature of the job changes your alternatives.",
   "Annual branch markers do not announce a resignation or hiring date.",
   "Separate changes possible in your current job from those requiring a move; review actual vacancies."
  ],
  "ja": [
   "職場の不満が組織の問題か仕事内容の問題かで選択肢が変わります。",
   "年運の合冲は退職日や採用日を示しません。",
   "現職で変えられることと転職が必要なことを分け、求人条件を確認しましょう。"
  ]
 },
 "learning": {
  "ko": [
   "시험 공부에서 이해한 느낌과 실제로 답을 떠올릴 수 있는 능력은 다를 수 있습니다.",
   "명식은 합격 여부를 정할 수 없습니다.",
   "일주일 동안 책을 덮고 설명하는 과제와 오답 복습 시간을 기록해 성과를 비교하세요."
  ],
  "en": [
   "Feeling familiar with a topic is different from recalling an answer in an exam.",
   "A chart cannot determine whether you pass.",
   "Track closed-book explanations and mistake reviews for a week, then compare actual performance."
  ],
  "ja": [
   "理解した感覚と試験で答えを思い出せることは異なります。",
   "命式で合否は決まりません。",
   "一週間、資料なしの説明と誤答復習を記録して成果を比べましょう。"
  ]
 },
 "talent": {
  "ko": [
   "재능은 익숙한 일뿐 아니라 배우는 속도와 반복하고 싶은 마음에서도 드러납니다.",
   "명식의 분류만으로 능력의 상한을 정하지 마세요.",
   "서로 다른 과제 세 개를 해보고 결과, 즐거움, 개선 속도를 함께 평가하세요."
  ],
  "en": [
   "Talent may show through learning speed and willingness to practise as well as familiar work.",
   "Do not set a ceiling on ability from a symbolic category.",
   "Try three different tasks and compare output, enjoyment and rate of improvement."
  ],
  "ja": [
   "才能は慣れた作業だけでなく習得速度や続けたい気持ちにも現れます。",
   "命式の分類で能力の限界を決めないようにしましょう。",
   "異なる三課題を試し、成果・楽しさ・改善速度を比較しましょう。"
  ]
 },
 "leadership": {
  "ko": [
   "팀에서 신속한 결정과 의견 수렴이 충돌할 수 있습니다.",
   "리더십을 성격의 우열이 아니라 상황에 맞는 행동으로 보세요.",
   "다음 회의에서 결정권자, 의견 수렴 시간, 실행 담당자를 명확히 하고 피드백을 받으세요."
  ],
  "en": [
   "Fast decisions and consultation can conflict within a team.",
   "Treat leadership as situational behavior rather than a ranking of personalities.",
   "In the next meeting clarify the decision owner, consultation period and execution owner; request feedback."
  ],
  "ja": [
   "チームでは迅速な判断と意見収集が衝突することがあります。",
   "リーダーシップを性格の優劣ではなく状況に応じた行動と考えましょう。",
   "次の会議で決定者・意見収集時間・実行担当を明確にし、意見を聞きましょう。"
  ]
 },
 "personality": {
  "ko": [
   "집에서의 모습과 일할 때의 모습이 다르다고 어느 한쪽이 가짜인 것은 아닙니다.",
   "상징은 성격을 진단하거나 하나의 유형에 가두는 도구가 아닙니다.",
   "편안했던 상황과 지쳤던 상황을 세 가지씩 적어 공통 조건을 비교하세요."
  ],
  "en": [
   "Being different at home and at work does not make either version false.",
   "Symbolism is not a personality diagnosis or a fixed identity.",
   "List three energizing and three draining situations; compare their shared conditions."
  ],
  "ja": [
   "家と仕事で違う姿を見せても、どちらかが偽りとは限りません。",
   "象徴は性格診断や固定的な分類ではありません。",
   "心地よかった場面と疲れた場面を三つずつ書き、共通する条件を比べましょう。"
  ]
 },
 "purpose": {
  "ko": [
   "좋아하는 일, 잘하는 일, 남에게 필요한 일, 생계를 유지하는 일이 항상 일치하지는 않습니다.",
   "삶의 목적을 단 하나의 직업이나 관계로 제한하지 마세요.",
   "네 영역을 따로 적고 현재 가장 중요하게 유지하고 싶은 가치를 선택하세요."
  ],
  "en": [
   "Enjoyment, ability, usefulness and earning a living do not always overlap.",
   "Do not reduce life's purpose to a single job or relationship.",
   "Write these four dimensions separately and choose a value you want to preserve now."
  ],
  "ja": [
   "好きなこと・得意なこと・役立つこと・生活を支えることは必ずしも一致しません。",
   "人生の目的を一つの職業や関係に限定しないようにしましょう。",
   "四つの領域を書き、今守りたい価値を選びましょう。"
  ]
 },
 "boundaries": {
  "ko": [
   "가까운 사이일수록 작은 불편을 계속 참고 넘어가기 쉽습니다.",
   "상대의 명식을 문제 행동의 변명으로 사용하지 마세요.",
   "거절하고 싶은 요청을 하나 골라 가능한 범위와 대안을 구체적으로 전달하세요."
  ],
  "en": [
   "Closeness can make it easy to repeatedly overlook minor discomfort.",
   "Do not use someone's chart to excuse harmful behavior.",
   "Choose one request you want to decline; state your limit and any alternative clearly."
  ],
  "ja": [
   "親しいほど小さな不満を我慢し続けることがあります。",
   "相手の命式を問題行動の言い訳にしないでください。",
   "断りたい頼み事を一つ選び、可能な範囲と代案を具体的に伝えましょう。"
  ]
 },
 "turning-points": {
  "ko": [
   "변화의 크기는 사건뿐 아니라 당시의 자원과 선택 가능성에 달려 있습니다.",
   "전통 연도의 표식이 실제 사건을 예약하는 것은 아닙니다.",
   "이미 예정된 변화와 스스로 원하는 변화를 나누고 되돌릴 수 있는 첫 조치를 정하세요."
  ],
  "en": [
   "The scale of a transition depends on resources and choices, not just the event.",
   "Traditional annual markers do not schedule actual events.",
   "Separate scheduled changes from desired ones and choose a reversible first action."
  ],
  "ja": [
   "転機の大きさは出来事だけでなく資源と選択肢にも左右されます。",
   "伝統的な年の記号が実際の出来事を予約するわけではありません。",
   "予定された変化と望む変化を分け、戻せる最初の一歩を決めましょう。"
  ]
 },
 "abroad": {
  "ko": [
   "새 나라에서의 생활은 여행과 달리 언어, 행정, 일자리와 지지망이 필요합니다.",
   "이민 가능성이나 체류 자격을 사주로 판단할 수 없습니다.",
   "희망 지역의 실제 비자 조건과 생활비를 확인하고 언어 학습 및 현지 연결 계획을 세우세요."
  ],
  "en": [
   "Living abroad requires language, administration, work and support networks beyond those needed for a visit.",
   "A chart cannot determine immigration eligibility.",
   "Check actual visa requirements and living costs; plan language learning and local connections."
  ],
  "ja": [
   "海外生活には旅行とは異なり言語・手続き・仕事・支援網が必要です。",
   "命式で移住や在留資格の可否は判断できません。",
   "実際のビザ条件と生活費を調べ、語学と現地でのつながりを計画しましょう。"
  ]
 },
 "later-life": {
  "ko": [
   "일이나 가족 역할이 줄어드는 시기에 새로운 일상의 의미를 만들 수 있습니다.",
   "나이에 따라 일률적으로 만족이나 고립을 예측하지 않습니다.",
   "유지하고 싶은 교류, 활동, 주거와 돌봄의 선택지를 적고 실제 필요를 점검하세요."
  ],
  "en": [
   "Changing work or family roles can create space for new daily meaning.",
   "Age does not determine satisfaction or isolation.",
   "List relationships, activities, housing and care options you want to preserve; check practical needs."
  ],
  "ja": [
   "仕事や家庭の役割が変わる時、新しい日常の意味を作れることがあります。",
   "年齢で満足や孤立を一律に予測しません。",
   "守りたい交流・活動・住居・ケアの選択肢を書き、現実の必要を確認しましょう。"
  ]
 },
 "annual": {
  "ko": [
   "새해의 계획은 실제 생활을 바탕으로 수정할 수 있어야 합니다.",
   "월별 간지의 표식은 사건이나 수익에 대한 날씨 예보가 아닙니다.",
   "아래 12개 절기월의 주제를 월별 회고 질문으로 사용하고 실제 일정을 따로 기록하세요."
  ],
  "en": [
   "An annual plan must remain adjustable to real life.",
   "Monthly stem and branch markers are not forecasts of events or returns.",
   "Use the twelve solar-month themes as reflection prompts while keeping a separate real calendar."
  ],
  "ja": [
   "一年の計画は現実の生活に合わせて修正できるべきです。",
   "月の干支は出来事や収益の予報ではありません。",
   "以下の十二節月のテーマを振り返りに使い、実際の予定は別に記録しましょう。"
  ]
 },
 "decade": {
  "ko": [
   "10년이라는 기간을 한 번의 길흉으로 설명하면 실제 선택이 가려집니다.",
   "아래 연도별 표는 세운이며 출생시각·순역·절입에 따른 개인 대운 계산이 아닙니다.",
   "1년·3년·10년 목표를 나누고 해마다 현실적 조건과 우선순위를 검토하세요."
  ],
  "en": [
   "Treating ten years as one lucky or unlucky phase obscures real choices.",
   "The table uses annual cycles, not personalized Daewoon calculated from direction and solar-term distance.",
   "Set one-, three- and ten-year goals; revisit practical constraints and priorities annually."
  ],
  "ja": [
   "十年を一度の吉凶で説明すると現実の選択が見えにくくなります。",
   "以下は年運であり順逆や節入りまでの距離による個人の大運ではありません。",
   "一年・三年・十年の目標を分け、毎年実際の条件と優先順位を確認しましょう。"
  ]
 },
 "lifetime": {
  "ko": [
   "어린 시절의 환경과 이후 자신의 선택은 서로 영향을 주지만 같은 궤적을 만들지는 않습니다.",
   "원국의 네 기둥은 인생 사건을 재구성하거나 수명을 계산하는 기록이 아닙니다.",
   "이미 경험한 중요한 전환점과 앞으로 지키고 싶은 가치의 연대표를 만들어 보세요."
  ],
  "en": [
   "Early environments and later decisions can interact without creating a fixed trajectory.",
   "Four Pillars cannot reconstruct life events or calculate lifespan.",
   "Make a timeline of real past transitions and values you want to preserve in the future."
  ],
  "ja": [
   "幼少期の環境とその後の選択は影響し合いますが固定された道筋ではありません。",
   "四柱は人生の出来事を再現したり寿命を計算したりする記録ではありません。",
   "実際に経験した転機と将来守りたい価値の年表を作りましょう。"
  ]
 }
};
const S=['甲','乙','丙','丁','戊','己','庚','辛','壬','癸'],B=['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'];
const ROOT=[9,5,0,1,4,2,3,5,6,7,4,8],mod=(a,b)=>((a%b)+b)%b,group=n=>Math.floor(n/2);
export const reportCore={tenGod(me,other){return (me%2===other%2?0:1)+2*mod(Math.floor(other/2)-Math.floor(me/2),5)},relation(a,b){return a===b?'same':mod(a+b,12)===1?'harmony':mod(a-b,12)===6?'clash':'neutral'}};
const WORDS={
 ko:{head:['명식에서 출발하는 해석','일상에서 나타날 수 있는 장면','함께 살펴볼 교차 근거','판단할 때 주의할 점','나에게 적용하는 실천 기록'],group:['비겁','식상','재성','관성','인성'],lens:['독립과 동료의 관점','표현과 창작의 관점','자원과 교환의 관점','역할과 책임의 관점','학습과 지원의 관점'],rel:{same:'동일 지지',harmony:'육합',clash:'육충',neutral:'단순 합충 없음'},cross:'일간에서 본 월지 본기 / 일지 본기',pair:'상대 일간을 바라보는 두 방향',year:'입춘 기준 세운',month:'절기월 (2월경부터 다음 해 1월경까지)',time:'시기별 상징과 성찰 주제',note:'전통적 관계를 비교한 자료이며 사건의 발생·성공·결혼 날짜를 예측하지 않습니다.',missing:'출생시각 미상의 명식은 시주를 제외했습니다.'},
 en:{head:['Chart-based reading','A concrete everyday scenario','A second chart lens','What to distinguish','Personal reflection exercise'],group:['Peers','Expression','Resources','Responsibility','Support'],lens:['independence and peers','expression and creation','resources and exchange','roles and responsibility','learning and support'],rel:{same:'matching branches',harmony:'Six Harmony',clash:'Six Clash',neutral:'no simple harmony or clash'},cross:'Month and day branch roots relative to the Day Master',pair:'Two directions of the Day Master comparison',year:'Annual cycles beginning near Ipchun',month:'Solar months, around February to the following January',time:'Symbolic cycles and reflection themes',note:'Traditional comparisons, not predictions of events, success or marriage dates.',missing:'Unknown birth hours are omitted.'},
 ja:{head:['命式からの読み方','日常の具体的な場面','別の命式の視点','判断の注意点','自分への実践課題'],group:['比劫','食傷','財星','官星','印星'],lens:['自立と仲間','表現と創作','資源と交換','役割と責任','学習と支援'],rel:{same:'同支',harmony:'六合',clash:'六冲',neutral:'単純な合冲なし'},cross:'日干から見た月支と日支の本気',pair:'二人の日干の双方向比較',year:'立春頃からの年運',month:'節月（2月頃から翌年1月頃）',time:'時期別の象徴と振り返り',note:'伝統的な比較であり、出来事・成功・結婚の日を予測するものではありません。',missing:'時刻不明の場合は時柱を省いています。'}
};
export function buildCollectionDraft(id,a,b,locale,core=reportCore){
 if(!locales.includes(locale)||!findCategory(id))throw Error('INVALID_COLLECTION');
 if(id==='love')return buildLoveDraft({...a,branchGod:core.tenGod(a.day.s,ROOT[a.day.b]),monthGod:core.tenGod(a.day.s,a.month.s),yearGod2027:core.tenGod(a.day.s,3)},locale,core);
 const free=collectionPreview(id,a,b,locale,core),t=WORDS[locale],g=s=>group(core.tenGod(a.day.s,s));
 const mk=(s,br,label)=>({label,sign:S[s]+B[br],theme:t.lens[g(s)],relation:t.rel[core.relation(a.day.b,br)]});
 const years=Array.from({length:10},(_,i)=>{const y=2027+i;return mk(mod(y-4,10),mod(y-4,12),String(y))});
 const months=Array.from({length:12},(_,i)=>mk(mod(8+i,10),mod(2+i,12),String(i+2>12?1:i+2)+(i===11?' / 2028':' / 2027')));
 const cross=t.cross+': '+S[ROOT[a.month.b]]+' · '+t.group[g(ROOT[a.month.b])]+' / '+S[ROOT[a.day.b]]+' · '+t.group[g(ROOT[a.day.b])]+'. '+t.lens[g(ROOT[a.month.b])]+' ↔ '+t.lens[g(ROOT[a.day.b])]+'.';
 const pair=id==='relationships'?t.pair+': '+S[a.day.s]+' → '+S[b.day.s]+' '+t.group[g(b.day.s)]+' / '+S[b.day.s]+' → '+S[a.day.s]+' '+t.group[group(core.tenGod(b.day.s,a.day.s))]+'. '+t.rel[core.relation(a.month.b,b.month.b)]+'.':null;
 const chapters=free.map(q=>{const parts=TOPICS[q.id]?.[locale];if(!parts)throw Error('MISSING_DRAFT');const sections=[{title:t.head[0],body:q.body+' '+q.evidence},{title:t.head[1],body:parts[0]},{title:t.head[2],body:pair||cross},{title:t.head[3],body:parts[1]},{title:t.head[4],body:parts[2]}];return {id:q.id,title:q.title,sections,...(q.id==='annual'?{timeline:{title:t.month,note:t.note,rows:months}}:q.id==='decade'?{timeline:{title:t.year,note:t.note,rows:years}}:['success','job-change','turning-points'].includes(q.id)?{timeline:{title:t.time,note:t.note,rows:years.slice(0,5)}}:{})};});
 return {kind:'editorial-draft',collection:id,locale,chapters,notice:t.note,unknownHour:!a.hour||id==='relationships'&&!b.hour?t.missing:null};
}
