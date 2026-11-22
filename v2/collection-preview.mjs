// Public, local-only differentiated free topic previews. Not premium reports.
import {findCategory} from './catalog.mjs';
import {lovePreview} from './love-preview.mjs';
const DATA={
 "partner": [
  "pairDay",
  [
   "함께 보내는 평범한 시간이 관계의 자산이 될 수 있어요. 서로 편안한 방식이 실제로 같은지 확인해 보세요.",
   "서로의 생활 속도 차이를 먼저 다루는 것이 좋아요. 연락 빈도와 혼자만의 시간에 대해 합의해 보세요.",
   "명식의 단순 합충만으로는 관계의 방향을 정할 수 없어요. 상대가 신뢰를 보여 주는 행동을 구체적으로 확인해 보세요."
  ],
  [
   "Everyday time together may be a useful lens for connection. Check whether your ideas of comfort actually match.",
   "Start with differences in pace. Agree on communication frequency and time alone.",
   "A simple branch comparison cannot determine the relationship. Notice concrete actions that demonstrate trust."
  ],
  [
   "日常を共に過ごす時間を手がかりに、安心できる過ごし方が本当に一致するか話しましょう。",
   "生活のペースの違いから考え、連絡頻度と一人の時間について合意してみましょう。",
   "単純な支の関係だけで相性は決まりません。信頼を示す具体的な行動を確認しましょう。"
  ]
 ],
 "couple": [
  "pairMonth",
  [
   "생활 리듬을 함께 만드는 과정에 주목하세요. 가사와 생활비를 어떻게 나눌지 이야기해 보세요.",
   "일과 가족의 우선순위가 다를 때를 대비해 역할을 미리 합의해 보세요.",
   "일상 환경의 상징만으로 결혼을 판단할 수 없어요. 돈·가사·거주지에 관한 세 가지 실제 합의를 확인하세요."
  ],
  [
   "Focus on everyday rhythms. Discuss household work and shared expenses.",
   "Before a disagreement arises, agree on responsibilities when work and family priorities differ.",
   "A chart does not decide marriage. Check three real agreements: money, household work and where to live."
  ],
  [
   "日々のリズムに注目し、家事や生活費の分担を話し合いましょう。",
   "仕事と家族の優先順位が異なる場合に備え、役割を合意しておきましょう。",
   "命式だけで結婚は判断できません。お金・家事・居住地の三つについて現実の合意を確認しましょう。"
  ]
 ],
 "crush": [
  "aToB",
  [
   "공통 활동이나 대화를 계기로 상대를 알아가는 방향을 생각해 보세요. 관심은 직접적인 반응과 동의로 확인하세요.",
   "상대에게 기대하는 안정감이나 책임이 무엇인지 먼저 구분해 보세요. 상대의 마음은 명식에서 알 수 없어요.",
   "충분히 듣고 거리를 존중하는 관계를 상상해 보세요. 일방적인 호감이 상호적인지 추측하지 마세요."
  ],
  [
   "Get to know them through a shared interest or conversation; mutual interest requires actual responses and consent.",
   "Distinguish what you expect in reliability or commitment. Their feelings cannot be inferred from a chart.",
   "Make space for listening and boundaries. Do not interpret a one-sided hope as reciprocal interest."
  ],
  [
   "共通の活動や会話から相手を知り、実際の反応と同意で好意を確認しましょう。",
   "相手に期待する安定感や責任を整理しましょう。相手の気持ちは命式ではわかりません。",
   "話を聞き、距離を尊重することを考えましょう。一方的な好意を相互のものと決めつけないでください。"
  ]
 ],
 "friends": [
  "pairDay",
  [
   "함께 즐기는 일뿐 아니라 힘든 날에 어떤 도움을 원하는지도 물어보세요.",
   "약속이나 연락을 둘러싼 기대 차이를 일찍 확인하면 불필요한 오해를 줄일 수 있어요.",
   "공통의 가치와 서로 다른 생활을 동시에 존중하는 우정을 생각해 보세요."
  ],
  [
   "Ask what support each person wants on a difficult day, not only what you enjoy together.",
   "Clarify expectations around plans and messages before small misunderstandings build up.",
   "Consider a friendship that respects common values and different lives."
  ],
  [
   "一緒に楽しむことだけでなく、つらい日にどんな支えを望むかも聞いてみましょう。",
   "約束や連絡への期待の違いを早めに確認しましょう。",
   "共通の価値観と異なる生活の両方を尊重する友情を考えてみましょう。"
  ]
 ],
 "family": [
  "bToA",
  [
   "자녀가 자신의 의견을 말하거나 새로운 것을 시도하도록 안전한 선택지를 만들어 주세요.",
   "규칙과 역할을 설명하고, 자녀의 발달 단계와 실제 필요에 따라 조정해 보세요.",
   "조언하기 전에 먼저 이야기를 듣고, 휴식과 도움을 요청할 공간을 주세요."
  ],
  [
   "Offer safe choices and opportunities for the child to voice an opinion or try something new.",
   "Explain rules and adjust them to the child's actual developmental stage and needs.",
   "Listen before offering advice; make room for rest and asking for help."
  ],
  [
   "子どもが意見を言い、新しいことを試せる安全な選択肢を作りましょう。",
   "ルールを説明し、子どもの発達段階と実際の必要に合わせて調整しましょう。",
   "助言の前に話を聞き、休息や助けを求められる余地を作りましょう。"
  ]
 ],
 "business-partner": [
  "pairMonth",
  [
   "협업에서 잘 맞는 부분을 가정하지 말고 실제 역할 분담표로 확인하세요.",
   "업무 속도나 의사결정 방식이 다를 때를 대비해 승인권과 이견 처리 절차를 문서화하세요.",
   "계약·자금·책임의 기본 원칙을 먼저 정하세요. 명식은 사업성이나 신뢰도를 검증하지 못해요."
  ],
  [
   "Test apparent alignment with a written division of roles.",
   "Document approval rights and dispute procedures in case working pace or decision-making differs.",
   "Establish contract, funding and responsibility terms first. A chart cannot verify business viability or trustworthiness."
  ],
  [
   "協力しやすい点を仮定せず、役割分担表で確認しましょう。",
   "仕事のペースや判断方法が異なる場合に備え、承認権と異議処理を文書化しましょう。",
   "契約・資金・責任の原則を先に決めましょう。命式は事業性や信用を証明しません。"
  ]
 ],
 "two-lives": [
  "pairElement",
  [
   "비슷한 성향을 공유한다고 느낀다면 각자의 독립적인 목표도 적어 보세요.",
   "서로 다른 방식이 보완이 되는지, 한쪽의 희생으로 유지되는지 확인해 보세요.",
   "두 사람의 장기적인 이야기는 명식의 원소보다 실제로 쌓아 온 선택과 변화에서 시작해요."
  ],
  [
   "If you sense a similar approach, write down separate personal goals as well.",
   "Check whether different approaches complement each other or depend on one person sacrificing more.",
   "A shared life story begins with choices and changes you have actually made, not elemental symbolism alone."
  ],
  [
   "似た傾向を感じるなら、それぞれの独立した目標も書き出してみましょう。",
   "違う方法が補い合うのか、一方の犠牲で成り立つのか確認しましょう。",
   "二人の長い物語は、五行だけではなく実際の選択と変化から始まります。"
  ]
 ],
 "wealth-flow": [
  "wealth",
  [
   "재성의 표시가 이 제한된 집계에서 적어요. 돈에 대한 능력이 낮다는 뜻은 아니며, 실제 수입·지출을 기록해 보세요.",
   "재성의 표시가 일부 확인돼요. 수입을 늘리는 활동과 지출을 관리하는 활동을 구분해 보세요.",
   "재성의 표시가 여러 곳에 보여요. 기회가 많다는 예언은 아니며, 여러 경제적 목표 중 우선순위를 정해 보세요."
  ],
  [
   "Few wealth-group markers appear in this limited count. It does not mean low financial ability; track actual income and expenses.",
   "Some wealth-group markers appear. Separate earning activities from spending management.",
   "Several wealth-group markers appear. This is not a prediction of opportunities; prioritize competing financial goals."
  ],
  [
   "限られた集計で財星の表示が少なめです。経済能力の低さではなく、実際の収支を記録するきっかけにしましょう。",
   "財星の表示が一部あります。収入を得る活動と支出管理を分けて考えましょう。",
   "財星の表示が複数あります。機会の予言ではなく、経済的な目標の優先順位を整理しましょう。"
  ]
 ],
 "success": [
  "annualGroup",
  [
   "2027년의 상징은 표현과 자율에 가까운 계열이에요. 완성된 결과물로 작게 성취를 확인해 보세요.",
   "2027년의 상징은 자원과 책임에 가까운 계열이에요. 현실적으로 측정할 수 있는 목표 하나를 정해 보세요.",
   "2027년의 상징은 학습과 지원에 가까운 계열이에요. 배운 내용을 기록하고 도움을 받을 경로를 살펴보세요."
  ],
  [
   "The 2027 symbol belongs to a group associated with expression or autonomy. Set a small milestone you can demonstrate.",
   "The 2027 symbol belongs to a resource or responsibility group. Choose one measurable goal.",
   "The 2027 symbol belongs to a learning or support group. Document what you learn and identify real support."
  ],
  [
   "2027年の象徴は表現や自律に近い系統です。小さな成果で達成を確かめましょう。",
   "2027年の象徴は資源や責任に近い系統です。測定できる目標を一つ選びましょう。",
   "2027年の象徴は学習や支援に近い系統です。学んだことを記録し、助けを求める道筋を考えましょう。"
  ]
 ],
 "entrepreneur": [
  "monthGroup",
  [
   "아이디어나 결과물로 고객 문제를 해결하는 방식을 탐색해 보세요. 비용을 들이기 전에 작은 수요 검증을 하세요.",
   "운영과 책임을 다루는 사업 방식을 생각해 보세요. 가격, 원가, 손익분기점은 실제 숫자로 검증하세요.",
   "전문 지식이나 지원을 제공하는 사업을 탐색해 보세요. 실제 고객이 필요로 하는 문제인지 먼저 확인하세요."
  ],
  [
   "Explore solving customer problems through ideas or deliverables. Validate demand before spending.",
   "Consider operational or responsibility-focused work. Verify prices, costs and break-even with real numbers.",
   "Explore businesses built around expertise or support. Confirm that real customers need the service."
  ],
  [
   "アイデアや成果物で顧客の課題を解決する方法を探り、支出前に小さく需要を検証しましょう。",
   "運営や責任を扱う事業を考え、価格・原価・損益分岐点を実際の数字で確かめましょう。",
   "専門知識や支援を提供する事業を探り、実際に顧客が必要とする課題か確認しましょう。"
  ]
 ],
 "saving": [
  "dayGroup",
  [
   "관심사나 즉흥적인 선택에 쓰는 돈을 알아보기 위해 자유지출 한도를 정해 보세요.",
   "필수비용과 미래 목표를 위한 지출을 분리해, 정기적으로 예산을 점검해 보세요.",
   "정보를 모으는 것만큼 실제 지출 기록을 남기는 습관을 만들어 보세요."
  ],
  [
   "Set a discretionary budget to observe spending on interests or spontaneous choices.",
   "Separate essential expenses from future goals and review the budget regularly.",
   "Make recording actual purchases as routine as gathering information."
  ],
  [
   "趣味や思いつきの支出を見るため、自由に使う予算を決めてみましょう。",
   "必要経費と将来の目標の支出を分け、予算を定期的に確認しましょう。",
   "情報収集と同じくらい実際の支出を記録する習慣を作りましょう。"
  ]
 ],
 "independence": [
  "monthGroup",
  [
   "독립적인 생활에 필요한 소득원과 자신의 작업 시간을 구체적으로 적어 보세요.",
   "고정비와 비상금, 책임져야 할 지출을 실제 숫자로 계산해 보세요.",
   "도움을 받을 수 있는 사람과 기관을 정리하면서 독립에 필요한 기술을 차근차근 익혀 보세요."
  ],
  [
   "List the income sources and working hours needed for independent living.",
   "Calculate fixed expenses, cash reserves and obligations using real figures.",
   "Map support networks and learn practical skills needed for independent living."
  ],
  [
   "自立生活に必要な収入源と作業時間を具体的に書き出しましょう。",
   "固定費・予備資金・責任を負う支出を実際の数字で計算しましょう。",
   "頼れる人や機関を整理し、自立に必要な技能を身につけましょう。"
  ]
 ],
 "vocation": [
  "monthGroup",
  [
   "표현·창작·독립적인 과제를 탐색해 보세요. 직업명보다 실제 업무에 흥미가 있는지 확인하는 것이 중요해요.",
   "운영·분석·책임 있는 과제를 탐색해 보세요. 반복되는 업무를 만족스럽게 수행할 수 있는지 확인하세요.",
   "연구·학습·상담 지원과 같은 과제를 탐색해 보세요. 필요한 자격과 실제 업무를 확인하세요."
  ],
  [
   "Explore expressive, creative or independent tasks. Test interest in the work itself rather than a job title.",
   "Explore operational, analytical or responsibility-focused tasks. Check whether the everyday duties appeal to you.",
   "Explore research, learning or support tasks. Check actual duties and required qualifications."
  ],
  [
   "表現・創作・自立的な課題を探り、職業名ではなく実際の仕事内容への関心を確かめましょう。",
   "運営・分析・責任を持つ課題を探り、毎日の業務に納得できるか確認しましょう。",
   "研究・学習・支援の課題を探り、業務内容と必要な資格を確認しましょう。"
  ]
 ],
 "job-change": [
  "annualRelation",
  [
   "새로운 업무 환경에 관심이 있다면 내부 이동이나 외부 채용의 실제 조건을 비교해 보세요.",
   "변화를 결정하기 전에 현재 일에서 무엇이 맞지 않는지 정리하고, 지원과 면접으로 현실적인 대안을 확인하세요.",
   "명식에 단순 합충이 없다고 변화가 없는 것은 아니에요. 이직 조건과 생활상의 비용을 비교해 보세요."
  ],
  [
   "If you want a new work environment, compare real opportunities for internal moves and external hiring.",
   "Before a change, identify what is not working and test alternatives through applications and interviews.",
   "An absent simple branch relation does not mean no change. Compare employment conditions and practical costs."
  ],
  [
   "新しい環境に関心があるなら、社内異動と外部求人の実際の条件を比べましょう。",
   "転職を決める前に現職の不一致を整理し、応募や面接で代替案を確認しましょう。",
   "単純な合冲がないから変化がないわけではありません。雇用条件と生活費を比較しましょう。"
  ]
 ],
 "learning": [
  "dayGroup",
  [
   "배운 것을 직접 설명하거나 결과물을 만드는 방식으로 이해도를 점검해 보세요.",
   "공부 시간을 짧게 나눠 문제 풀이와 오답 기록으로 진도를 측정해 보세요.",
   "개념의 연결을 먼저 정리하고 일정 간격의 복습으로 기억을 확인해 보세요."
  ],
  [
   "Test understanding by explaining what you learned or making a small project.",
   "Divide study time into manageable blocks and track practice problems and mistakes.",
   "Organize conceptual connections, then test recall at spaced intervals."
  ],
  [
   "学んだことを説明したり成果物を作ったりして、理解を確かめましょう。",
   "学習時間を短く区切り、問題演習と誤答記録で進捗を測りましょう。",
   "概念のつながりを整理し、間隔を空けた復習で記憶を確認しましょう。"
  ]
 ],
 "talent": [
  "monthGroup",
  [
   "생각을 표현하거나 스스로 시작하는 일을 작은 과제로 시험해 보세요.",
   "복잡한 일을 정리하거나 끝까지 책임지는 일을 작은 과제로 시험해 보세요.",
   "정보를 연결하고 다른 사람의 이해를 돕는 일을 작은 과제로 시험해 보세요."
  ],
  [
   "Test an expressive or self-directed task in a small project.",
   "Test organizing a complex task or completing a responsibility in a small project.",
   "Test connecting information or helping another person understand a topic."
  ],
  [
   "考えを表現することや自分で始めることを小さな課題で試しましょう。",
   "複雑な仕事を整理し、責任を持って終える課題を試しましょう。",
   "情報を結びつけ、他の人の理解を助ける課題を試しましょう。"
  ]
 ],
 "leadership": [
  "dayGroup",
  [
   "팀원에게 의견을 표현할 시간을 주고, 리더 자신의 의견과 팀의 결정을 구분해 보세요.",
   "목표와 책임 범위를 명확히 하되, 진행 방식에는 팀원의 재량을 남겨 보세요.",
   "먼저 질문하고 경청하면서, 언제 결정을 내려야 하는지도 명시해 보세요."
  ],
  [
   "Invite team members to speak and distinguish your opinion from the team's decision.",
   "Set clear objectives and responsibilities while leaving discretion about how to proceed.",
   "Ask and listen first, while clearly specifying when a decision is needed."
  ],
  [
   "メンバーに意見を述べる機会を作り、自分の意見とチームの決定を区別しましょう。",
   "目標と責任範囲を明確にし、進め方には裁量を残しましょう。",
   "まず質問して耳を傾け、いつ決定する必要があるかも明示しましょう。"
  ]
 ],
 "personality": [
  "dayGroup",
  [
   "내가 직접 선택하고 표현하고 싶을 때와, 타인의 의견을 받아들이고 싶을 때를 구분해 보세요.",
   "결과나 책임에 집중할 때와, 성과와 무관하게 쉬고 싶을 때를 구분해 보세요.",
   "혼자 깊이 생각할 때와, 다른 사람에게 자신의 생각을 공유하고 싶을 때를 구분해 보세요."
  ],
  [
   "Distinguish when you want to choose or express something yourself and when you welcome others' input.",
   "Distinguish when you focus on results or responsibility and when you want rest without performance expectations.",
   "Distinguish private reflection from moments when you want to share your thoughts."
  ],
  [
   "自分で選択・表現したい時と、他者の意見を受け入れたい時を区別しましょう。",
   "成果や責任に集中する時と、成果に関係なく休みたい時を分けましょう。",
   "一人で深く考える時と、考えを人に共有したい時を区別しましょう。"
  ]
 ],
 "purpose": [
  "monthGroup",
  [
   "무엇을 만들거나 표현할 때 의미가 느껴지는지 적어 보세요. 타인의 평가와 자신의 가치도 구분해 보세요.",
   "어떤 책임을 완수했을 때 만족감을 느끼는지 적어 보세요. 일이 삶의 전부가 되지 않도록 돌아보세요.",
   "무엇을 배우고 누구를 돕는 것이 의미 있는지 적어 보세요. 자신의 필요도 함께 고려하세요."
  ],
  [
   "Write down what feels meaningful to create or express. Separate other people's approval from your own values.",
   "Write down which responsibilities feel meaningful to complete. Consider what matters beyond work.",
   "Write down what you want to learn and whom you want to support. Include your own needs."
  ],
  [
   "何を作り表現すると意味を感じるか書き、他者の評価と自分の価値観を分けましょう。",
   "どんな責任を果たすと満足するか書き、仕事以外の大切なことも考えましょう。",
   "何を学び誰を支えたいかを書き、自分の必要も含めて考えましょう。"
  ]
 ],
 "boundaries": [
  "natalRelation",
  [
   "친밀함과 배려 때문에 거절하기 어려운 일이 있는지 확인하고, 작은 요청부터 자신의 한계를 말해 보세요.",
   "기대나 생활 방식이 다를 때 상대를 바꾸기보다 자신의 경계를 설명해 보세요.",
   "특정 관계 패턴을 명식으로 확정할 수는 없어요. 힘이 되는 관계와 소진되는 관계를 실제 경험으로 구분하세요."
  ],
  [
   "Notice whether closeness makes it hard to say no. State a small boundary first.",
   "When expectations differ, explain your limits rather than trying to change the other person.",
   "A chart cannot establish a relationship pattern. Distinguish replenishing and draining relationships through experience."
  ],
  [
   "親しさから断りにくいことがないか確認し、小さな頼み事から境界を伝えましょう。",
   "期待や生活が異なる時、相手を変えるより自分の境界を説明しましょう。",
   "命式で関係のパターンは確定できません。実際の経験から支えになる関係と疲れる関係を分けましょう。"
  ]
 ],
 "turning-points": [
  "annualRelation",
  [
   "다가오는 흐름을 계기로 지금 유지하고 싶은 것과 새로 시도하고 싶은 것을 한 가지씩 정해 보세요.",
   "변화에 대응할 여유를 마련하세요. 새로운 계획은 되돌릴 수 있는 작은 단계부터 시작해 보세요.",
   "예정된 사건이 있다는 뜻은 아니에요. 자신의 실제 일정에서 중요한 전환점을 찾아보세요."
  ],
  [
   "Use the upcoming symbolic cycle to identify one thing to preserve and one thing to try.",
   "Create room for uncertainty. Begin new plans with a small reversible step.",
   "This does not announce a future event. Identify real milestones on your own calendar."
  ],
  [
   "今後の象徴的な流れを機に、守りたいことと試したいことを一つずつ選びましょう。",
   "変化に対応する余裕を作り、新しい計画は戻せる小さな段階から始めましょう。",
   "将来の出来事を告げるものではありません。実際の予定から大切な転機を探しましょう。"
  ]
 ],
 "abroad": [
  "monthGroup",
  [
   "새로운 문화에서 관심사를 나눌 장소와 일상의 소통 방법을 찾아보세요.",
   "거주비·언어·취업 조건처럼 해외생활을 지탱하는 실제 조건을 확인하세요.",
   "언어 학습과 지역의 지원 네트워크를 준비해 낯선 환경에서 도움을 요청할 방법을 정해 보세요."
  ],
  [
   "Find places to share interests and ways to communicate in a new culture.",
   "Check real conditions such as housing costs, language and employment requirements.",
   "Prepare language learning and local support networks so you know how to ask for help."
  ],
  [
   "新しい文化で関心を共有できる場所や日常の交流方法を探しましょう。",
   "住居費・言語・就労条件など、海外生活を支える現実の条件を確認しましょう。",
   "語学学習と地域の支援ネットワークを準備し、助けを求める方法を考えましょう。"
  ]
 ],
 "later-life": [
  "dayGroup",
  [
   "나이가 들어도 계속 즐기고 싶은 창작과 교류를 생각해 보세요.",
   "역할과 책임이 바뀔 때 유지하고 싶은 일상과 생활 기반을 적어 보세요.",
   "배움과 관계의 지혜를 다음 세대와 나누는 방식, 그리고 자신이 받을 지원을 생각해 보세요."
  ],
  [
   "Consider creative pursuits and connections you want to enjoy as you grow older.",
   "Write down daily routines and practical foundations you want to retain as responsibilities change.",
   "Consider how to share learning across generations and what support you may want yourself."
  ],
  [
   "年齢を重ねても続けたい創作や交流を考えましょう。",
   "役割や責任が変わる時、守りたい日常と生活基盤を書きましょう。",
   "学びを次の世代に伝える方法と、自分が受けたい支援を考えましょう。"
  ]
 ],
 "annual": [
  "annualGroup",
  [
   "2027년 정미년의 천간을 표현과 자율이라는 주제로 읽고, 미뤄 둔 작은 결과물을 정해 보세요.",
   "2027년 정미년의 천간을 자원과 책임이라는 주제로 읽고, 현실적인 계획의 우선순위를 정해 보세요.",
   "2027년 정미년의 천간을 배움과 지원이라는 주제로 읽고, 도움받을 방법을 정해 보세요."
  ],
  [
   "Read the 2027 Ding-Wei stem as a theme of expression or autonomy, and choose a small deliverable.",
   "Read the 2027 Ding-Wei stem as a theme of resources or responsibility, and prioritize a realistic plan.",
   "Read the 2027 Ding-Wei stem as a theme of learning or support, and identify how to get help."
  ],
  [
   "2027年丁未の天干を表現や自律のテーマとして読み、小さな成果物を決めましょう。",
   "2027年丁未の天干を資源や責任のテーマとして読み、現実的な計画に優先順位をつけましょう。",
   "2027年丁未の天干を学びや支援のテーマとして読み、助けを得る方法を考えましょう。"
  ]
 ],
 "decade": [
  "decadeMix",
  [
   "향후 10년 중 처음 세 해에서 먼저 나타나는 합충·동일 지지 표식은 육합 또는 동일 지지예요. 편안함과 익숙함을 돌아보는 상징으로 활용해 보세요.",
   "향후 10년 중 처음 세 해에서 먼저 나타나는 합충·동일 지지 표식은 육충이에요. 예정된 사건이 아니라 계획을 재검토하는 상징으로 활용해 보세요.",
   "향후 10년 중 처음 세 해에는 대표 육합·육충·동일 지지 표식이 없어요. 길흉 점수 대신 각 해의 전통적 십성 관계를 비교해 보세요."
  ],
  [
   "In the first three years of the ten-year window, the earliest notable branch marker is harmony or a match. Use it as a prompt about comfort and familiarity.",
   "In the first three years of the ten-year window, the earliest notable branch marker is a clash. This is not a scheduled event; use it to reflect on adapting plans.",
   "No simple harmony, clash or matching marker appears in the first three years of the ten-year window. Compare the annual stem relations rather than scoring years as lucky or unlucky."
  ],
  [
   "今後10年の最初の3年に現れる最初の主要な支の関係は六合または同支です。安心や慣れを振り返る問いにしましょう。",
   "今後10年の最初の3年に現れる最初の主要な支の関係は六冲です。出来事の予告ではなく、計画を見直す手がかりにしましょう。",
   "今後10年の最初の3年には単純な六合・六冲・同支がありません。吉凶の点数ではなく、年の天干の関係を比べましょう。"
  ]
 ],
 "lifetime": [
  "natalRelation",
  [
   "월지와 일지의 조화·유사성을 상징으로 삼아, 인생의 여러 단계에 걸쳐 유지하고 싶은 가치를 돌아보세요.",
   "월지와 일지의 차이를 상징으로 삼아, 외부 역할과 개인의 삶 사이에서 바뀌어 온 우선순위를 돌아보세요.",
   "월지와 일지에서 단순 합충이 확인되지 않아도 인생의 변화가 없다는 의미는 아니에요. 생애의 실제 사건과 선택을 정리해 보세요."
  ],
  [
   "Use harmony or similarity between month and day branches as a symbol for values you want to preserve across life stages.",
   "Use the branch difference as a symbol for evolving priorities between outer roles and private life.",
   "An absent simple relation does not mean an absence of change. Map real life events and choices."
  ],
  [
   "月支と日支の調和・類似を象徴として、人生の各段階で守りたい価値観を振り返りましょう。",
   "月支と日支の違いを象徴として、外での役割と個人生活の間で変化した優先順位を振り返りましょう。",
   "単純な合冲がなくても人生に変化がないわけではありません。実際の出来事と選択を整理しましょう。"
  ]
 ]
};
const STEM=['甲','乙','丙','丁','戊','己','庚','辛','壬','癸'],BRANCH=['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'],ROOT=[9,5,0,1,4,2,3,5,6,7,4,8];
const COPY={
 ko:{e:'명리 근거',group:['비겁','식상','재성','관성','인성'],rel:{harmony:'육합',clash:'육충',same:'동일 지지',neutral:'단순 육합·육충 없음'},day:'일지 본기',month:'월간',pairDay:'두 일지',pairMonth:'두 월지',forward:'첫째 일간 → 둘째 일간',reverse:'둘째 일간 → 첫째 일간',element:'두 일간 오행',wealth:'재성 (일간 제외 겉천간 + 지지 본기)',annual:'2027 丁未',decade:'2027–2036 세운 · 대운 아님',direction:'생성·상극의 전통적 분류',cycle:'세운은 입춘 기준의 전통 연도이며 미래 사건 예측이 아닙니다.',unknown:'시주 미상 — 알려진 기둥만 집계'},
 en:{e:'Chart reference',group:['Peers','Expression','Resources','Responsibility','Support'],rel:{harmony:'Six Harmony',clash:'Six Clash',same:'matching branches',neutral:'neither simple Six Harmony nor Six Clash'},day:'Day-branch principal root',month:'Month stem',pairDay:'Two day branches',pairMonth:'Two month branches',forward:'First → second Day Master',reverse:'Second → first Day Master',element:'Day Master elements',wealth:'Wealth-group counts (other visible stems and principal roots)',annual:'2027 丁未',decade:'2027–2036 annual cycles, not decade luck pillars',direction:'traditional generating / controlling classification',cycle:'Annual symbols follow traditional years beginning near Ipchun, not predictions of events.',unknown:'Unknown hour: only known pillars counted'},
 ja:{e:'命式の根拠',group:['比劫','食傷','財星','官星','印星'],rel:{harmony:'六合',clash:'六冲',same:'同支',neutral:'単純な六合・六冲なし'},day:'日支の本気',month:'月干',pairDay:'二人の日支',pairMonth:'二人の月支',forward:'第一の日干 → 第二の日干',reverse:'第二の日干 → 第一の日干',element:'二人の日干の五行',wealth:'財星（自身の日干を除く天干と地支の本気）',annual:'2027 丁未',decade:'2027–2036年の年運・大運ではない',direction:'伝統的な相生・相剋の分類',cycle:'年運は立春頃からの伝統的な年を指し、出来事の予測ではありません。',unknown:'時柱不明：判明した柱のみ集計'}
};
const group=n=>Math.floor(n/2),kind=n=>n<2?0:n<4?1:2,relIndex=r=>r==='harmony'||r==='same'?0:r==='clash'?1:2,mod=(a,b)=>((a%b)+b)%b,pillar=p=>STEM[p.s]+BRANCH[p.b];
const valid=p=>p&&Number.isInteger(p.s)&&p.s>=0&&p.s<10&&Number.isInteger(p.b)&&p.b>=0&&p.b<12;
function requireChart(a){if(!a||!valid(a.day)||!valid(a.month)||!valid(a.year)||a.hour!=null&&!valid(a.hour))throw Error('INVALID_CHART');}
function annualRows(a,core,t){return Array.from({length:10},(_,i)=>{const year=2027+i,p={s:mod(year-4,10),b:mod(year-4,12)},relation=core.relation(a.day.b,p.b),g=group(core.tenGod(a.day.s,p.s));return {year,sign:pillar(p),relation,group:g,label:t.rel[relation]+' · '+t.group[g]}})}
function getFacts(a,b,core,t){
 const out={};const set=(id,index,evidence)=>out[id]={index,evidence};
 const relation=(id,label,p,q)=>{const r=core.relation(p.b,q.b);set(id,relIndex(r),label+' '+BRANCH[p.b]+' ↔ '+BRANCH[q.b]+' · '+t.rel[r]);};
 const stem=(id,label,s,reference)=>{const g=group(core.tenGod(reference,s));set(id,kind(g),label+' '+STEM[s]+' / '+STEM[reference]+' · '+t.group[g]);};
 stem('dayGroup',t.day,ROOT[a.day.b],a.day.s);stem('monthGroup',t.month,a.month.s,a.day.s);
 stem('annualGroup',t.annual,3,a.day.s);relation('natalRelation',t.month+' / '+t.day,a.month,a.day);relation('annualRelation',t.annual,a.day,{b:7});
 const ps=[a.year,a.month,a.day,...(a.hour?[a.hour]:[])],visible=[a.year.s,a.month.s,...(a.hour?[a.hour.s]:[])],roots=ps.map(p=>ROOT[p.b]),n=[...visible,...roots].filter(s=>group(core.tenGod(a.day.s,s))===2).length;
 set('wealth',n===0?0:n===1?1:2,t.wealth+' '+n+'/'+(visible.length+roots.length)+(a.hour?'':' · '+t.unknown));
 const series=annualRows(a,core,t),first=series.slice(0,3).find(x=>x.relation!=='neutral');
 set('decadeMix',first?relIndex(first.relation):2,t.decade+' · '+series.slice(0,3).map(x=>x.year+' '+x.sign+' '+x.label).join(' / ')+' · '+t.cycle);
 if(b){relation('pairDay',t.pairDay,a.day,b.day);relation('pairMonth',t.pairMonth,a.month,b.month);stem('aToB',t.forward,b.day.s,a.day.s);stem('bToA',t.reverse,a.day.s,b.day.s);const diff=mod(Math.floor(b.day.s/2)-Math.floor(a.day.s/2),5);set('pairElement',diff===0?0:diff===1||diff===4?1:2,t.element+' '+STEM[a.day.s]+' ↔ '+STEM[b.day.s]+' · '+t.direction);}
 return out;
}
export function collectionPreview(id,a,b,locale,core){
 const cat=findCategory(id);if(!cat)throw Error('INVALID_COLLECTION');
 if(!core||typeof core.relation!=='function'||typeof core.tenGod!=='function')throw Error('MISSING_CORE');
 requireChart(a);if(id==='relationships')requireChart(b);
 const lang=Object.hasOwn(COPY,locale)?locale:'en';if(id==='love')return lovePreview(a,lang,core.relation);
 const t=COPY[lang],facts=getFacts(a,id==='relationships'?b:null,core,t),li={ko:1,en:2,ja:3}[lang];
 return cat.questions.map(q=>{const row=DATA[q.id],fact=facts[row?.[0]];if(!row||!fact)throw Error('MISSING_TOPIC_RULE');return {id:q.id,title:q.title[lang],body:row[li][fact.index],evidence:t.e+': '+fact.evidence};});
}
