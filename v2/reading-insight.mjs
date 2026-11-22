// Public symbolic reading supplements. No prediction scores or premium manuscripts.
const TOPICS={
 "soulmate": {
  "axis": "inner",
  "ko": [
   "자기 일을 존중하는 독립적인 사람",
   "대화가 즐겁고 표현이 솔직한 사람",
   "약속을 지키고 생활을 함께 가꾸는 사람",
   "책임감과 분명한 가치관을 가진 사람",
   "말을 잘 들어주고 생각을 깊이 나누는 사람"
  ],
  "en": [
   "Someone independent who respects your own pursuits",
   "Someone expressive who enjoys conversation",
   "Someone consistent who builds daily life with you",
   "Someone dependable with clear values",
   "Someone attentive who enjoys deeper conversations"
  ],
  "ja": [
   "自分の活動を尊重する自立した人",
   "会話を楽しみ率直に表現する人",
   "約束を守り日常を共に築く人",
   "責任感と明確な価値観を持つ人",
   "話をよく聞き深く考えを交わす人"
  ]
 },
 "attraction": {
  "axis": "outer",
  "ko": [
   "자기 기준이 분명한 모습",
   "유머와 창의적인 표현",
   "작은 배려를 행동으로 옮기는 모습",
   "일관성과 책임감",
   "상대의 말을 기억하고 이해하는 모습"
  ],
  "en": [
   "A clear sense of your own standards",
   "Humor and original expression",
   "Thoughtfulness expressed through action",
   "Consistency and dependability",
   "Remembering and understanding what others share"
  ],
  "ja": [
   "自分の基準が明確な姿",
   "ユーモアと創造的な表現",
   "小さな気遣いを行動に移す姿",
   "一貫性と責任感",
   "相手の話を覚え理解する姿"
  ]
 },
 "marriage": {
  "axis": "inner",
  "ko": [
   "독립성과 공동 결정의 균형",
   "감정을 나누는 방식",
   "생활비와 가사의 분담",
   "책임과 가족의 경계",
   "공감과 각자의 휴식"
  ],
  "en": [
   "Independence versus shared decisions",
   "How emotions are discussed",
   "Division of expenses and household work",
   "Responsibilities and family boundaries",
   "Empathy and each person's need for rest"
  ],
  "ja": [
   "自立と共同決定のバランス",
   "感情の伝え方",
   "生活費と家事の分担",
   "責任と家族の境界",
   "共感と個々の休息"
  ]
 },
 "breakups": {
  "axis": "inner",
  "ko": [
   "일방적인 주도권 경쟁",
   "감정이 격해진 상태의 대화",
   "애정과 대가를 혼동하는 관계",
   "책임이 통제로 변하는 순간",
   "상대의 감정을 대신 책임지는 습관"
  ],
  "en": [
   "Competition over control",
   "Conversations when emotions run high",
   "Confusing affection with reciprocity owed",
   "When responsibility becomes control",
   "Taking responsibility for another person's emotions"
  ],
  "ja": [
   "主導権の争い",
   "感情が高ぶった時の会話",
   "愛情と見返りの混同",
   "責任が支配に変わる時",
   "相手の感情まで背負う習慣"
  ]
 },
 "reconnection": {
  "axis": "outer",
  "ko": [
   "각자의 선택권을 존중하는지",
   "어려웠던 대화 방식이 달라졌는지",
   "합의한 행동이 실제로 이어지는지",
   "과거의 문제에 책임을 지는지",
   "서로 거리를 둘 수 있는지"
  ],
  "en": [
   "Whether independent choices are respected",
   "Whether difficult conversations have changed",
   "Whether agreed actions remain consistent",
   "Whether past harm is addressed responsibly",
   "Whether both can take space"
  ],
  "ja": [
   "各自の選択権を尊重するか",
   "難しい会話の仕方が変わったか",
   "合意した行動が続いているか",
   "過去の問題に責任を持つか",
   "互いに距離を取れるか"
  ]
 },
 "next-love": {
  "axis": "annual",
  "ko": [
   "개인 관심사를 공유하는 모임",
   "창작·취미·문화 활동",
   "정기 활동과 공동 프로젝트",
   "역할이 뚜렷한 협업 활동",
   "학습과 깊은 대화의 공간"
  ],
  "en": [
   "Groups sharing independent interests",
   "Creative, hobby and cultural activities",
   "Regular activities and shared projects",
   "Collaboration with clear roles",
   "Learning and thoughtful conversation spaces"
  ],
  "ja": [
   "関心を共有する集まり",
   "創作・趣味・文化活動",
   "定期活動や共同企画",
   "役割が明確な協力活動",
   "学習や深い会話の場"
  ]
 },
 "partner": {
  "axis": "forward",
  "ko": [
   "친구처럼 나란히 지내는 관계",
   "표현을 주고받는 관계",
   "서로 실질적인 도움을 주는 관계",
   "약속과 책임의 균형을 찾는 관계",
   "서로의 성장을 응원하는 관계"
  ],
  "en": [
   "A side-by-side, friendship-like connection",
   "Mutual expression and exchange",
   "Reciprocal practical support",
   "Balancing promises and responsibilities",
   "Encouraging each other's growth"
  ],
  "ja": [
   "友人のように並んで歩む関係",
   "表現を交わす関係",
   "実際に助け合う関係",
   "約束と責任のバランス",
   "互いの成長を支える関係"
  ]
 },
 "couple": {
  "axis": "reverse",
  "ko": [
   "개인 공간",
   "감정 표현",
   "공동 예산",
   "생활 규칙",
   "휴식과 돌봄"
  ],
  "en": [
   "Personal space",
   "Emotional expression",
   "Shared budgets",
   "Household agreements",
   "Rest and care"
  ],
  "ja": [
   "個人の空間",
   "感情表現",
   "共同予算",
   "生活のルール",
   "休息とケア"
  ]
 },
 "crush": {
  "axis": "forward",
  "ko": [
   "공통 관심사와 취향",
   "말을 주고받는 즐거움",
   "작은 약속과 일상의 신뢰",
   "상대의 속도와 경계 존중",
   "차분한 경청과 이해"
  ],
  "en": [
   "Shared interests and tastes",
   "Enjoyable conversation",
   "Small promises and everyday trust",
   "Respect for pace and boundaries",
   "Patient listening and understanding"
  ],
  "ja": [
   "共通の関心と好み",
   "会話の楽しさ",
   "小さな約束と日常の信頼",
   "相手のペースと境界の尊重",
   "落ち着いた傾聴と理解"
  ]
 },
 "friends": {
  "axis": "forward",
  "ko": [
   "함께 즐기는 취미",
   "새로운 경험과 대화",
   "현실적인 도움",
   "신뢰할 수 있는 약속",
   "고민을 털어놓는 시간"
  ],
  "en": [
   "Shared hobbies",
   "New experiences and conversation",
   "Practical help",
   "Reliable promises",
   "Time to share concerns"
  ],
  "ja": [
   "共に楽しむ趣味",
   "新しい経験と会話",
   "現実的な助け",
   "信頼できる約束",
   "悩みを話せる時間"
  ]
 },
 "family": {
  "axis": "reverse",
  "ko": [
   "자율적인 선택",
   "자유로운 표현",
   "일상 습관",
   "이해 가능한 규칙",
   "정서적 안전감"
  ],
  "en": [
   "Independent choices",
   "Freedom to express",
   "Everyday routines",
   "Understandable rules",
   "Emotional safety"
  ],
  "ja": [
   "自律的な選択",
   "自由な表現",
   "日常習慣",
   "理解できるルール",
   "心の安全"
  ]
 },
 "business-partner": {
  "axis": "forward",
  "ko": [
   "동등한 의사결정권",
   "아이디어와 실행 역할",
   "자금과 수익 배분",
   "책임과 승인권",
   "전문 지식과 지원"
  ],
  "en": [
   "Equal decision rights",
   "Ideas versus execution",
   "Capital and profit allocation",
   "Accountability and approvals",
   "Expertise and support"
  ],
  "ja": [
   "対等な意思決定権",
   "企画と実行の役割",
   "資金と利益配分",
   "責任と承認権",
   "専門知識と支援"
  ]
 },
 "two-lives": {
  "axis": "reverse",
  "ko": [
   "서로의 독립적인 목표",
   "함께 만들고 싶은 경험",
   "공동의 생활 기반",
   "오래 지킬 약속",
   "성장과 배움을 나누는 일"
  ],
  "en": [
   "Independent personal goals",
   "Experiences to create together",
   "Shared practical foundations",
   "Long-term commitments",
   "Sharing growth and learning"
  ],
  "ja": [
   "互いの独立した目標",
   "共に作りたい経験",
   "共同生活の基盤",
   "長く守る約束",
   "成長と学びの共有"
  ]
 },
 "wealth-flow": {
  "axis": "outer",
  "ko": [
   "협력과 개인의 기술을 통한 수입",
   "만든 결과물과 서비스의 가치",
   "거래·자원 관리와 안정적인 수입원",
   "지속적인 책임과 전문 역할",
   "지식·교육·연구의 활용"
  ],
  "en": [
   "Income through collaboration and individual skills",
   "Value created through products and services",
   "Transactions, resource management and stable income sources",
   "Sustained responsibilities and specialist roles",
   "Applying knowledge, education or research"
  ],
  "ja": [
   "協力と個人技能による収入",
   "成果物やサービスの価値",
   "取引・資源管理と安定した収入源",
   "継続的な責任と専門的役割",
   "知識・教育・研究の活用"
  ]
 },
 "success": {
  "axis": "annual",
  "ko": [
   "독립적인 목표의 실행",
   "보여줄 수 있는 결과물",
   "자원 배분과 현실적 성과",
   "역할과 책임의 확장",
   "학습 기반과 조력자"
  ],
  "en": [
   "Completing an independent goal",
   "A tangible deliverable",
   "Resource allocation and measurable outcomes",
   "Expanding roles and responsibilities",
   "Learning foundations and support"
  ],
  "ja": [
   "独立した目標の実行",
   "目に見える成果物",
   "資源配分と現実的成果",
   "役割と責任の拡大",
   "学びの基盤と協力者"
  ]
 },
 "entrepreneur": {
  "axis": "outer",
  "ko": [
   "독립 서비스와 협업 프로젝트",
   "창작물·콘텐츠·제품",
   "거래·운영·고객관리",
   "품질 관리와 전문 서비스",
   "교육·연구·지식 서비스"
  ],
  "en": [
   "Independent services and collaboration",
   "Creative products and content",
   "Transactions, operations and customer management",
   "Quality management and specialist services",
   "Education, research and knowledge services"
  ],
  "ja": [
   "独立サービスと協業企画",
   "創作物・コンテンツ・製品",
   "取引・運営・顧客管理",
   "品質管理と専門サービス",
   "教育・研究・知識サービス"
  ]
 },
 "saving": {
  "axis": "inner",
  "ko": [
   "관계와 경쟁에 쓰는 비용",
   "흥미와 즉흥적인 구매",
   "수입 증가에 따른 생활비 상승",
   "의무 지출과 과한 책임",
   "정보·학습과 준비에 드는 비용"
  ],
  "en": [
   "Spending on relationships and comparison",
   "Interest-driven and impulsive purchases",
   "Lifestyle costs rising with income",
   "Obligations and excessive responsibility",
   "Spending on information, learning and preparation"
  ],
  "ja": [
   "人間関係や比較に使う費用",
   "興味や衝動的な購入",
   "収入増加に伴う生活費の上昇",
   "義務的支出と過度な責任",
   "情報・学習・準備の費用"
  ]
 },
 "independence": {
  "axis": "outer",
  "ko": [
   "나의 소득원과 협업 기반",
   "판매 가능한 작업 결과",
   "생활비와 가용 자금",
   "계약과 지속 가능한 역할",
   "재교육과 현실적 지원망"
  ],
  "en": [
   "Your income sources and collaborators",
   "Work outputs people will pay for",
   "Living costs and available cash",
   "Contracts and sustainable roles",
   "Retraining and practical support networks"
  ],
  "ja": [
   "自分の収入源と協力基盤",
   "販売できる成果物",
   "生活費と利用可能な資金",
   "契約と持続できる役割",
   "再学習と現実的な支援網"
  ]
 },
 "vocation": {
  "axis": "outer",
  "ko": [
   "독립 기획·팀 협업",
   "디자인·콘텐츠·개발·표현",
   "분석·운영·영업·자원 관리",
   "품질·프로젝트·제도 운영",
   "연구·교육·상담 지원"
  ],
  "en": [
   "Independent planning and teamwork",
   "Design, content, development and expression",
   "Analysis, operations, sales and resource management",
   "Quality, project and process management",
   "Research, education and support"
  ],
  "ja": [
   "独立企画・チーム協力",
   "デザイン・制作・開発・表現",
   "分析・運営・営業・資源管理",
   "品質・プロジェクト・制度運営",
   "研究・教育・相談支援"
  ]
 },
 "job-change": {
  "axis": "annual",
  "ko": [
   "자율성과 업무 범위",
   "창의적 업무의 비중",
   "보상과 생활 조건",
   "직책과 책임의 범위",
   "성장 기회와 교육"
  ],
  "en": [
   "Autonomy and scope",
   "Creative work opportunities",
   "Compensation and living conditions",
   "Role and responsibility",
   "Growth and training opportunities"
  ],
  "ja": [
   "裁量と業務範囲",
   "創造的な業務の割合",
   "待遇と生活条件",
   "職責と責任範囲",
   "成長機会と教育"
  ]
 },
 "learning": {
  "axis": "inner",
  "ko": [
   "스터디와 자기 목표",
   "설명·발표·실습",
   "문제 풀이와 진도 기록",
   "규칙적인 학습 계획",
   "개념 이해와 분산 복습"
  ],
  "en": [
   "Study groups and independent goals",
   "Explanation, presentation and practice",
   "Problem solving and progress tracking",
   "Structured study plans",
   "Conceptual understanding and spaced review"
  ],
  "ja": [
   "勉強会と自分の目標",
   "説明・発表・実践",
   "問題演習と進捗記録",
   "規則的な学習計画",
   "概念理解と分散復習"
  ]
 },
 "talent": {
  "axis": "outer",
  "ko": [
   "주도력과 협력",
   "표현력과 결과물 제작",
   "문제 해결과 자원 관리",
   "일의 완성과 책임",
   "개념 연결과 지식 전달"
  ],
  "en": [
   "Initiative and collaboration",
   "Expression and producing work",
   "Problem-solving and resource management",
   "Follow-through and accountability",
   "Connecting concepts and teaching"
  ],
  "ja": [
   "主体性と協力",
   "表現力と制作",
   "課題解決と資源管理",
   "完遂と責任",
   "概念の連結と知識の伝達"
  ]
 },
 "leadership": {
  "axis": "inner",
  "ko": [
   "팀원에게 권한을 나누기",
   "아이디어를 촉진하기",
   "자원과 목표를 조정하기",
   "책임을 명확히 하기",
   "질문과 경청으로 돕기"
  ],
  "en": [
   "Delegating authority",
   "Encouraging ideas",
   "Coordinating resources and goals",
   "Clarifying responsibilities",
   "Supporting through questions and listening"
  ],
  "ja": [
   "権限の分担",
   "アイデアの促進",
   "資源と目標の調整",
   "責任の明確化",
   "質問と傾聴による支援"
  ]
 },
 "personality": {
  "axis": "inner",
  "ko": [
   "자기 기준과 독립성",
   "표현 욕구와 호기심",
   "현실 감각과 교환",
   "책임과 질서",
   "내적 이해와 학습"
  ],
  "en": [
   "Personal standards and independence",
   "Expression and curiosity",
   "Practicality and exchange",
   "Responsibility and order",
   "Reflection and learning"
  ],
  "ja": [
   "自分の基準と自立",
   "表現欲求と好奇心",
   "現実感覚と交換",
   "責任と秩序",
   "内省と学び"
  ]
 },
 "purpose": {
  "axis": "outer",
  "ko": [
   "나의 선택으로 만드는 삶",
   "무언가를 만들고 표현하는 삶",
   "구체적인 가치를 만드는 삶",
   "신뢰와 책임을 쌓는 삶",
   "이해하고 배움을 나누는 삶"
  ],
  "en": [
   "A life shaped by your own choices",
   "A life of making and expression",
   "A life creating concrete value",
   "A life building trust and responsibility",
   "A life of understanding and sharing knowledge"
  ],
  "ja": [
   "自分の選択で築く人生",
   "作り表現する人生",
   "具体的な価値を作る人生",
   "信頼と責任を築く人生",
   "理解し学びを分かち合う人生"
  ]
 },
 "boundaries": {
  "axis": "inner",
  "ko": [
   "타인이 대신 내리는 결정",
   "상처 주는 표현",
   "배려에 따르는 대가 요구",
   "과도한 책임 요구",
   "감정적 돌봄의 편중"
  ],
  "en": [
   "Decisions others make for you",
   "Hurtful expression",
   "Expecting repayment for care",
   "Excessive demands of responsibility",
   "One-sided emotional care"
  ],
  "ja": [
   "他人が代わりに下す決定",
   "傷つける表現",
   "配慮への見返り要求",
   "過剰な責任要求",
   "偏った感情的ケア"
  ]
 },
 "turning-points": {
  "axis": "annual",
  "ko": [
   "자기 선택권을 넓히기",
   "새로운 결과물 만들기",
   "경제와 생활 기반 점검",
   "역할과 책임 재조정",
   "새로운 지식과 지원 찾기"
  ],
  "en": [
   "Expanding choice",
   "Creating something new",
   "Reviewing practical foundations",
   "Rebalancing roles and responsibility",
   "Seeking new knowledge and support"
  ],
  "ja": [
   "選択肢を広げる",
   "新しい成果物を作る",
   "生活と経済基盤の確認",
   "役割と責任の再調整",
   "新しい知識と支援を探す"
  ]
 },
 "abroad": {
  "axis": "outer",
  "ko": [
   "현지에서 개인 활동과 교류",
   "언어와 문화 적응",
   "생활비와 취업 기반",
   "체류 조건과 계약",
   "학습과 현지 지원망"
  ],
  "en": [
   "Local activities and social connections",
   "Language and cultural adjustment",
   "Cost of living and employment",
   "Residence conditions and contracts",
   "Learning and local support networks"
  ],
  "ja": [
   "現地での活動と交流",
   "言語と文化への適応",
   "生活費と就労基盤",
   "在留条件と契約",
   "学びと現地の支援網"
  ]
 },
 "later-life": {
  "axis": "inner",
  "ko": [
   "독립적인 일상과 친구",
   "창작과 취미",
   "지속 가능한 생활 기반",
   "새롭게 맡을 역할",
   "배움을 나누고 도움받는 관계"
  ],
  "en": [
   "Independent routines and friends",
   "Creative activities and hobbies",
   "Sustainable practical foundations",
   "New roles",
   "Relationships for sharing knowledge and receiving support"
  ],
  "ja": [
   "自立した日常と友人",
   "創作と趣味",
   "持続可能な生活基盤",
   "新たな役割",
   "学びを分け合い支援を受ける関係"
  ]
 },
 "annual": {
  "axis": "annual",
  "ko": [
   "동료와 선택권",
   "표현과 새로운 프로젝트",
   "자원과 생활의 우선순위",
   "약속과 책임",
   "학습과 지원"
  ],
  "en": [
   "Peers and choices",
   "Expression and new projects",
   "Resources and practical priorities",
   "Commitments and responsibilities",
   "Learning and support"
  ],
  "ja": [
   "仲間と選択権",
   "表現と新しい企画",
   "資源と生活の優先順位",
   "約束と責任",
   "学びと支援"
  ]
 },
 "decade": {
  "axis": "nextAnnual",
  "ko": [
   "독립 목표의 재점검",
   "창작과 경험의 확장",
   "생활 기반의 재정비",
   "맡은 역할의 재평가",
   "학습과 관계 기반 마련"
  ],
  "en": [
   "Revisiting independent goals",
   "Expanding creative experience",
   "Reviewing practical foundations",
   "Reassessing responsibilities",
   "Building knowledge and support"
  ],
  "ja": [
   "独立目標の再確認",
   "創作と経験の拡大",
   "生活基盤の見直し",
   "役割の再評価",
   "知識と支援の基盤づくり"
  ]
 },
 "lifetime": {
  "axis": "inner",
  "ko": [
   "선택권과 자율성을 지키는 일",
   "표현하고 창조하는 즐거움",
   "실질적 안정과 자원",
   "책임과 신뢰의 의미",
   "지식과 관계의 연속성"
  ],
  "en": [
   "Preserving autonomy and choice",
   "Joy in creation and expression",
   "Practical stability and resources",
   "The meaning of responsibility and trust",
   "Continuity of knowledge and relationships"
  ],
  "ja": [
   "選択権と自律を守ること",
   "表現と創造の喜び",
   "現実の安定と資源",
   "責任と信頼の意味",
   "知識と関係の継続"
  ]
 }
};
const S=['甲','乙','丙','丁','戊','己','庚','辛','壬','癸'],B=['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'],ROOT=[9,5,0,1,4,2,3,5,6,7,4,8],mod=(a,b)=>((a%b)+b)%b;
const WORDS={
ko:{labels:['연주','월주','일주','시주'],elements:['목','화','토','금','수'],groups:['비겁','식상','재성','관성','인성'],unknown:'미상',axis:{inner:'일지 본기의 십성',outer:'월간 십성',annual:'2027년 정미 천간 십성',nextAnnual:'2028년 무신 천간 십성',forward:'나의 일간에서 본 상대의 일간',reverse:'상대의 일간에서 본 나의 일간'},rel:{same:'같은 지지',harmony:'육합',clash:'육충',neutral:'대표 합충 없음'}},
en:{labels:['Year','Month','Day','Hour'],elements:['Wood','Fire','Earth','Metal','Water'],groups:['Peers','Expression','Resources','Responsibility','Support'],unknown:'Unknown',axis:{inner:'Day-branch principal root',outer:'Month-stem relationship',annual:'2027 Ding-Wei stem',nextAnnual:'2028 Wu-Shen stem',forward:'Other Day Master relative to yours',reverse:'Your Day Master relative to theirs'},rel:{same:'Matching branches',harmony:'Six Harmony',clash:'Six Clash',neutral:'No simple harmony or clash'}},
ja:{labels:['年柱','月柱','日柱','時柱'],elements:['木','火','土','金','水'],groups:['比劫','食傷','財星','官星','印星'],unknown:'不明',axis:{inner:'日支本気の通変星',outer:'月干の通変星',annual:'2027年丁未の天干',nextAnnual:'2028年戊申の天干',forward:'自分の日干から見た相手の日干',reverse:'相手の日干から見た自分の日干'},rel:{same:'同支',harmony:'六合',clash:'六冲',neutral:'単純な合冲なし'}}
};
const requireP=p=>{if(!p||!Number.isInteger(p.s)||p.s<0||p.s>9||!Number.isInteger(p.b)||p.b<0||p.b>11)throw Error('INVALID_PILLAR');return p;};
export function chartSnapshot(chart,locale){const t=WORDS[locale]||WORDS.en;const counts=[0,0,0,0,0];const pillars=['year','month','day','hour'].map((key,i)=>{const p=chart[key];if(key==='hour'&&p==null)return {key,label:t.labels[i],stem:'—',branch:'—',element:null,detail:t.unknown};requireP(p);const e=Math.floor(p.s/2),r=Math.floor(ROOT[p.b]/2);counts[e]++;counts[r]++;return {key,label:t.labels[i],stem:S[p.s],branch:B[p.b],element:e,detail:t.elements[e]+' · '+t.elements[r]};});return {pillars,elements:counts.map((count,i)=>({index:i,label:t.elements[i],count})),total:counts.reduce((a,b)=>a+b,0)};}
export function topicInsight(id,a,b,locale,core){const row=TOPICS[id],t=WORDS[locale]||WORDS.en;if(!row)throw Error('INVALID_TOPIC');requireP(a.day);requireP(a.month);const lang=Object.hasOwn(WORDS,locale)?locale:'en';let me=a.day.s,other;switch(row.axis){case 'inner':other=ROOT[a.day.b];break;case 'outer':other=a.month.s;break;case 'annual':other=3;break;case 'nextAnnual':other=4;break;case 'forward':other=requireP(b?.day).s;break;case 'reverse':me=requireP(b?.day).s;other=a.day.s;break;}const group=Math.floor(core.tenGod(me,other)/2);return {text:row[lang][group],reference:t.axis[row.axis]+' · '+S[other]+' / '+S[me]+' · '+t.groups[group],group};}
export function annualPreview(chart,locale,core,years=3){const t=WORDS[locale]||WORDS.en;requireP(chart.day);return Array.from({length:Math.min(3,Math.max(1,years))},(_,i)=>{const year=2027+i,s=mod(year-4,10),b=mod(year-4,12);return {year,sign:S[s]+B[b],group:t.groups[Math.floor(core.tenGod(chart.day.s,s)/2)],relation:t.rel[core.relation(chart.day.b,b)]};});}
