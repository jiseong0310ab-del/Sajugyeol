// 사주밀서 v2 — 유료 심층 감정서 원고 (한국어, 서버 전용 · 공개 자산 제외).
// 무료 장(v2/content/ko/free.mjs) 뒤에 이어지는 장들입니다. 결제 확인 후 서버에서만 조립됩니다.
import {STAGES,TEN_GOD_GROUPS,tenGod,branchPair} from '../../../v2/saju-core.mjs';
import {GOD,GOD_HANJA,GROUP_KO,POS_KO,ELEMENT_KO,STEM_CHAR,BRANCH_CHAR,josa,godLabel,pillarLabel,groupOf,hasSal,groupCount,hiddenGroup,dayRel,REL_KO,
 GROUP_LIFE,ELEM_EXCESS,ELEM_MISSING,STAGE_LINE,LEANING,SHINSAL_LINE,SAMJAE_KO} from '../../../v2/content/ko/free.mjs';

const S=(title,body,evidence)=>({title,body,evidence});
const YEAR_LINE={
 love:{peer:'{when} 친구와 모임이 늘어 인연의 문이 넓어지지만, 경쟁자나 삼각관계도 함께 나타날 수 있습니다.',output:'{when} 표현이 풍부해지고 매력이 살아나 먼저 다가가기 좋은 때입니다.',wealth:'{when} 현실적인 만남과 데이트의 기회가 늘어나는 때입니다. 마음에 드는 사람에게 구체적인 약속을 청하십시오.',power:'{when} 진지한 관계와 책임 있는 약속이 화두가 되는 때입니다. 결혼 이야기가 오가기 쉽습니다.',resource:'{when} 나를 아껴 주고 마음을 돌봐 주는 사람에게 끌리는 때입니다. 소개와 인연의 도움이 따릅니다.'},
 money:{peer:'{when} 돈이 사람과 함께 움직입니다. 공동 지출과 돈거래는 조심하십시오.',output:'{when} 재능과 부업이 수입으로 이어지기 쉬운 때입니다. 아이디어를 팔 기회를 놓치지 마십시오.',wealth:'{when} 수입과 기회가 눈에 보이게 늘어나는 때입니다. 움직인 만큼 거둡니다.',power:'{when} 버는 것보다 책임이 커지는 때입니다. 세금·계약·보험을 점검하면 돈이 지켜집니다.',resource:'{when} 당장의 수입보다 자산의 기반을 다지기 좋은 때입니다. 문서와 계약, 자격이 재산이 됩니다.'},
 work:{peer:'{when} 독립과 경쟁의 기운이 강해집니다. 내 몫과 내 이름을 분명히 하십시오.',output:'{when} 새로운 일과 아이디어가 쏟아지는 때입니다. 시작하기에 좋습니다.',wealth:'{when} 성과가 보상으로 돌아오는 때입니다. 연봉과 조건 협상에 유리합니다.',power:'{when} 승진·평가·책임이 커지는 때입니다. 실력을 증명할 무대가 열립니다.',resource:'{when} 배우고 준비하기 좋은 때입니다. 시험과 자격, 윗사람의 추천에 유리합니다.'},
 life:{peer:'{when} 나를 세우고 독립하려는 기운이 커집니다. 내 뜻대로 해 보는 경험이 운을 엽니다.',output:'{when} 표현하고 시작하는 기운이 커집니다. 미뤄 둔 일을 세상에 내놓기 좋습니다.',wealth:'{when} 현실의 성과를 거두는 기운이 커집니다. 구체적인 목표가 결실을 맺습니다.',power:'{when} 책임과 명예의 기운이 커집니다. 무거운 역할이 당신을 키웁니다.',resource:'{when} 배우고 채우는 기운이 커집니다. 쉼과 공부가 다음 도약의 발판이 됩니다.'}
};
const HIT_LINE={clash:'충(沖)을 이루어 변화와 이동이 생기기 쉽습니다.',harmony:'합(合)을 이루어 인연과 협력이 맺어지기 쉽습니다.',punishment:'형(刑)이 걸려 마찰을 조정하는 지혜가 필요합니다.'};
const POS_HIT={year:'집안과 뿌리의 자리(연지)',month:'일과 사회의 자리(월지)',day:'배우자와 나 자신의 자리(일지)',hour:'자녀와 미래의 자리(시지)'};
const DAEUN_LINE={peer:'나를 세우는 10년입니다. 독립하고 내 길을 가려는 힘이 강해지며, 동료와 경쟁자가 함께 늘어납니다.',output:'재능을 꽃피우는 10년입니다. 표현하고 만들고 시작하는 일이 늘며, 후배와 자녀와의 인연도 깊어집니다.',wealth:'현실을 거두는 10년입니다. 돈과 기회, 활동 반경이 넓어지며 결혼과 재산의 변화가 생기기 쉽습니다.',power:'이름을 세우는 10년입니다. 책임과 직위가 커지고, 사회적으로 인정받는 대신 압박도 함께 큽니다.',resource:'내공을 쌓는 10년입니다. 배움과 문서, 윗사람의 도움이 따르며 다음 도약을 준비하는 시기입니다.'};
const BAND=s=>['장생','목욕','관대','건록','제왕'].includes(s)?'기운이 차오르는 구간이라 추진력이 붙습니다.':['쇠','병','사','묘'].includes(s)?'기운이 무르익어 정리하고 다지는 구간입니다.':'새 판을 구상하고 씨앗을 심는 구간입니다.';
const SPOUSE={
 male:{palace:'남명(男命)에서 아내를 뜻하는 재성이 바로 배우자 자리(일지)에 있습니다. 인연이 곧 생활이 되는 구조로, 만나면 깊이 정착하고 배우자와 함께 살림을 일으키는 운입니다.',visible:'남명에서 아내를 뜻하는 재성이 명식에 드러나 있습니다({where}). 이성 인연을 알아보는 눈이 있고, 마음에 드는 사람에게 적극적으로 다가가는 편입니다.',mixed:'남명에서 재성이 정재와 편재로 섞여 있습니다. 안정적인 인연과 자유로운 인연 사이에서 마음이 오가기 쉬우니, 내가 진짜 원하는 관계가 무엇인지 분명히 할수록 좋은 인연을 지킵니다.',hidden:'남명에서 아내를 뜻하는 재성이 지장간 속에 숨어 있습니다. 인연이 늦게 드러나거나 오래 알던 사람과 이어지는 구조이니 서두르지 않아도 됩니다.',absent:'남명에서 아내를 뜻하는 재성이 명식에 드러나지 않습니다. 인연이 없다는 뜻이 아니라 운에서 재성이 들어올 때 맺어지는 구조라는 뜻이니, 그 해를 놓치지 마십시오.'},
 female:{palace:'여명(女命)에서 남편을 뜻하는 관성이 바로 배우자 자리(일지)에 있습니다. 배우자와의 인연이 깊고, 결혼 후 배우자의 존재가 삶의 중심이 되는 구조입니다.',visible:'여명에서 남편을 뜻하는 관성이 명식에 드러나 있습니다({where}). 믿음직한 사람을 알아보는 눈이 있고, 연애가 결혼으로 이어지는 흐름이 분명한 편입니다.',mixed:'여명에서 관성이 정관과 편관으로 섞여 있습니다. 안정적인 사람과 강렬한 사람 모두에게 끌리기 쉬워 선택이 어려울 수 있으니, 나를 존중하는 사람을 기준으로 삼으십시오.',hidden:'여명에서 남편을 뜻하는 관성이 지장간 속에 숨어 있습니다. 인연이 천천히 무르익는 구조로, 시간을 두고 알아 갈수록 좋은 사람을 만납니다.',absent:'여명에서 남편을 뜻하는 관성이 명식에 드러나지 않습니다. 인연이 약한 것이 아니라 운에서 관성이 들어올 때 인연이 맺어지는 구조이니, 그 해를 기억해 두십시오.'}
};
const NO_SEX='출생정보에서 성별을 선택하지 않아 배우자 별과 대운 풀이는 생략했습니다. 성별을 선택하면 전통 명리의 배우자 별(남성은 재성, 여성은 관성)과 열 해 단위의 대운으로 인연의 모습과 시기를 더 깊이 읽어 드립니다.';
const ADVICE={
 love:{peer:'이번 달에는 연인 또는 마음에 둔 사람과 "각자의 시간" 하루를 정해 보십시오. 대등함을 지키는 연습이 당신의 인연을 단단하게 만듭니다.',output:'하고 싶은 말을 바로 하기 전에 세 번 숨을 고르고, 칭찬 한마디를 먼저 건네십시오. 당신의 말이 관계를 살리는 칼이 됩니다.',wealth:'조건표를 잠시 내려놓고, 함께 있을 때 내가 웃는 사람인지를 기준으로 사람을 보십시오. 계산은 그다음입니다.',power:'상대에게 기대하는 "바른 모습" 세 가지를 적고, 그중 하나를 지우십시오. 여유가 생기는 만큼 인연이 편해집니다.',resource:'이번 주에는 받는 쪽이 아니라 주는 쪽이 되어 보십시오. 작은 선물이나 먼저 건네는 연락이 관계의 균형을 되찾아 줍니다.'},
 money:{peer:'이번 달 "사람 때문에 쓴 돈"을 따로 적어 보십시오. 그 숫자가 보이는 순간 새는 구멍이 막힙니다.',output:'월급날 자동이체로 저축을 먼저 떼고, 남은 돈으로 즐기십시오. 순서만 바꿔도 재물이 남습니다.',wealth:'기회가 여러 개 보여도 올해는 하나만 고르십시오. 집중한 재성은 반드시 열매를 맺습니다.',power:'계약서와 보험, 세금을 한 번에 점검하는 날을 잡으십시오. 지키는 돈이 버는 돈입니다.',resource:'돈을 불리기 전에 나를 불리십시오. 자격과 공부에 쓰는 돈이 3년 뒤 몇 배로 돌아옵니다.'},
 work:{peer:'혼자 다 하려 하지 말고 이번 달 한 가지 일을 동료에게 맡겨 보십시오. 나눌 줄 아는 사람이 더 큰 자리에 오릅니다.',output:'머릿속 아이디어 하나를 이번 달 안에 작게라도 세상에 내놓으십시오. 꺼낸 재능만이 운을 부릅니다.',wealth:'지금 하는 일의 성과를 숫자로 정리해 두십시오. 협상의 순간 그 숫자가 당신의 몸값이 됩니다.',power:'맡은 책임 중 하나는 내려놓아도 된다고 스스로 허락하십시오. 지치지 않는 사람이 끝까지 갑니다.',resource:'미뤄 둔 공부나 자격 하나를 시작하십시오. 당신의 운은 배움을 통해 문이 열립니다.'},
 life:{peer:'이번 달에는 "나를 위한 결정" 하나를 남의 눈치 없이 내려 보십시오. 작은 일이어도 좋습니다. 내 뜻대로 정하고 끝까지 해 본 경험이 쌓일 때, 비겁의 기운은 고집이 아니라 추진력이 됩니다.',output:'매일 10분, 생각을 글이나 그림, 사진으로 꺼내 놓으십시오. 머릿속에만 있는 재능은 운을 부르지 못합니다. 한 달이 지나면 쌓인 기록이 당신이 가야 할 길을 먼저 보여 줄 것입니다.',wealth:'이루고 싶은 것을 구체적인 숫자와 날짜로 적어 눈에 보이는 곳에 두십시오. "언젠가"는 운을 움직이지 못합니다. 현실의 기운은 목표가 구체적일수록, 기한이 분명할수록 빠르게 움직입니다.',power:'남이 정한 기준 하나를 내려놓고, 나만의 원칙 하나를 세우십시오. 책임감이 강한 사람은 남의 기대에 지치기 쉽습니다. 스스로 정한 기준으로 사는 순간 관성의 무게는 명예로 바뀝니다.',resource:'배운 것을 누군가에게 가르치거나 글로 정리해 보십시오. 머릿속에 쌓아 둔 지혜는 나눌 때 비로소 운이 됩니다. 가르치는 자리에서 뜻밖의 귀인과 기회가 함께 찾아옵니다.'}
};
const ADVICE_PAIR={
 partner:'한 달에 한 번, 서로에게 고마웠던 일과 서운했던 일을 하나씩 말하는 날을 정하십시오. 작은 서운함을 그때그때 꺼내는 커플이 오래갑니다.',
 couple:'돈·집안일·가족 행사·쉬는 방식 네 가지를 표로 만들어 누가 무엇을 맡을지 적어 보십시오. 생활의 약속이 사랑을 지켜 줍니다.',
 crush:'부담 없는 제안을 한 번만 건네고, 상대의 대답을 그대로 존중하십시오. 명식이 알려 주는 것은 상대의 마음이 아니라 당신의 매력과 타이밍입니다.',
 friends:'함께 즐길 새로운 경험 하나를 계획하고, 서로 부담스러운 부탁의 선을 이야기해 두십시오. 선을 아는 우정이 평생 갑니다.',
 family:'규칙을 말하기 전에 이유를 먼저 설명하고, 자녀의 이야기를 끝까지 들어 주는 시간을 정하십시오. 명식으로 자녀를 규정하지 마십시오.',
 'business-partner':'지분·역할·수익 배분·헤어질 때의 원칙을 문서로 남기십시오. 좋을 때 정한 규칙이 나쁠 때 관계를 지킵니다.',
 'two-lives':'각자의 다음 10년 목표를 적어 바꿔 읽어 보십시오. 서로의 계절을 아는 것이 함께 걷는 법입니다.'
};
const PAIR_VIEW_REV={
 peer:'상대에게 당신은 "말이 통하는 동지"입니다. 같은 오행의 일간이라 상대는 당신에게서 자기 모습을 보고, 편안함과 경쟁심을 함께 느낍니다.',
 output:'상대에게 당신은 "자꾸 챙겨 주고 싶은 사람"입니다. 상대는 당신 앞에서 표현이 늘고, 무언가를 해 주며 기쁨을 느낍니다.',
 wealth:'상대에게 당신은 "곁에 두고 싶은 현실의 사람"입니다. 상대는 당신과의 관계를 주도하고 구체적으로 꾸려 가고 싶어 합니다.',
 power:'상대에게 당신은 "긴장하게 만드는 사람"입니다. 상대는 당신 앞에서 더 잘 보이고 싶어 하고, 때로는 당신의 말에 크게 흔들립니다.',
 resource:'상대에게 당신은 "기댈 수 있는 언덕"입니다. 상대는 당신 곁에서 위로받고 배우며, 당신을 든든한 보호자처럼 여깁니다.'
};
const LEANING_LOVE={
 'self-heavy':'당신의 매력이 독이 되는 순간은 "내가 옳다"는 확신이 강해질 때입니다. 매력이 넘치는 만큼 상대가 맞춰 주기를 기다리고, 그 기다림이 길어지면 상대는 지칩니다.',
 balanced:'당신의 매력이 독이 되는 순간은 모두에게 좋은 사람이 되려 할 때입니다. 누구에게나 다정한 모습이 연인에게는 "나만 특별하지 않다"는 서운함이 됩니다.',
 'outward-heavy':'당신의 매력이 독이 되는 순간은 상대에게 맞추느라 내가 사라질 때입니다. 처음엔 배려로 보이던 모습이 시간이 지나면 "속을 모르겠다"는 거리감이 됩니다.'
};
const ADVICE_BREAKUP={
 clash:'다툼이 시작되면 "오늘은 결론 내지 않기"를 규칙으로 정하십시오. 충의 기운은 하룻밤만 지나도 절반은 가라앉습니다.',
 resent:'서운한 일은 그날 안에 한 문장으로 말하십시오. "아까 그 말이 서운했어." 이 한마디가 쌓이는 이별을 막습니다.',
 outputPower:'말싸움에서 이기려는 순간 멈추고 "네 말도 맞아"를 먼저 하십시오. 관계는 이긴 사람이 아니라 지켜 낸 사람의 것입니다.',
 selfHeavy:'이번 관계에서는 당신이 먼저 손을 내미는 날을 한 번 만들어 보십시오. 먼저 사과하는 것은 지는 것이 아니라 관계를 이끄는 것입니다.',
 outwardHeavy:'연애 중에도 일주일에 하루는 온전히 나를 위해 쓰십시오. 내가 채워져야 지치지 않고 사랑할 수 있습니다.',
 drift:'한 달에 한 번, 휴대폰을 내려놓고 둘만의 대화를 나누는 날을 달력에 적으십시오. 물을 주는 관계는 시들지 않습니다.'
};
const POS_ROLE={year:'집안·뿌리',month:'일·사회',day:'배우자·나 자신',hour:'자녀·미래'};
const REL_SHORT={clash:'충(沖) — 서로 밀어내며 움직이는 자리입니다. 이 자리가 걸린 일에서 갑작스러운 변화와 다툼이 생기기 쉽습니다.',punishment:'형(刑) — 서로를 바로잡으려다 마찰이 생기는 자리입니다. 잔소리와 간섭이 갈등의 씨앗이 됩니다.',resentment:'원진(怨嗔) — 서운함이 쌓이는 자리입니다. 작은 말 한마디가 오래 남습니다.',harmony:'합(合) — 서로 끌어당기는 자리입니다. 묶이는 만큼 쉽게 놓지 못합니다.'};
const ENV_FIT={
 excess:{wood:'목 기운이 넘쳐 늘 성장하고 확장하는 환경에서 살아납니다. 정체된 조직, 변화 없는 일에서는 금세 답답해집니다.',fire:'화 기운이 넘쳐 사람들 앞에 서고 반응이 바로 오는 환경이 맞습니다. 혼자 오래 앉아 있는 일은 당신의 불을 꺼뜨립니다.',earth:'토 기운이 넘쳐 안정적이고 체계가 잡힌 환경에서 강합니다. 매일 바뀌는 혼란스러운 환경에서는 실력을 다 쓰지 못합니다.',metal:'금 기운이 넘쳐 기준과 규칙이 분명한 환경에서 빛납니다. 애매하고 감정적인 조직에서는 부딪힘이 잦습니다.',water:'수 기운이 넘쳐 생각하고 기획하고 정보를 다루는 환경이 맞습니다. 몸만 쓰는 반복 업무에서는 의욕이 꺼집니다.'},
 missing:{wood:'목 기운이 비어 있어 스스로 일을 벌이기보다 방향을 잡아 주는 리더나 조직이 있을 때 더 잘합니다.',fire:'화 기운이 비어 있어 자신을 알려 주는 사람, 무대를 마련해 주는 환경이 필요합니다.',earth:'토 기운이 비어 있어 안정된 소속과 루틴이 있을 때 흔들리지 않고 성과를 냅니다.',metal:'금 기운이 비어 있어 마감과 기준을 정해 주는 구조 속에서 실력이 정리됩니다.',water:'수 기운이 비어 있어 충분히 생각할 시간을 주는 환경, 서두르지 않는 조직이 맞습니다.'}
};
const BORROW={peer:'당신의 명식에 비겁이 드러나 있지 않습니다. 함께 버텨 줄 동료와 내 편이 되어 줄 사람의 힘을 빌려야 큰일을 해냅니다.',output:'당신의 명식에 식상이 드러나 있지 않습니다. 생각을 결과물로 꺼내 주는 사람, 홍보와 표현을 맡아 줄 파트너가 필요합니다.',wealth:'당신의 명식에 재성이 드러나 있지 않습니다. 숫자와 돈 관리를 맡아 줄 사람의 힘을 빌리면 실력이 재물로 이어집니다.',power:'당신의 명식에 관성이 드러나 있지 않습니다. 마감과 규칙을 정해 주는 조직이나 코치가 있을 때 재능이 흩어지지 않습니다.',resource:'당신의 명식에 인성이 드러나 있지 않습니다. 배울 스승과 조언자를 곁에 두면 시행착오가 절반으로 줄어듭니다.'};
const HIDDEN_ENGINE={peer:'당신을 움직이는 숨은 엔진은 "자존심"입니다. 지장간 깊은 곳에 비겁이 가장 많아, 겉으로는 유해 보여도 결정적인 순간에는 절대 물러서지 않습니다.',output:'당신을 움직이는 숨은 엔진은 "표현 욕구"입니다. 지장간 깊은 곳에 식상이 가장 많아, 하고 싶은 말과 만들고 싶은 것이 늘 마음속에 끓고 있습니다.',wealth:'당신을 움직이는 숨은 엔진은 "현실 감각"입니다. 지장간 깊은 곳에 재성이 가장 많아, 무엇을 하든 결국 손에 잡히는 결과를 원합니다.',power:'당신을 움직이는 숨은 엔진은 "책임감"입니다. 지장간 깊은 곳에 관성이 가장 많아, 남이 보지 않는 곳에서도 스스로를 엄하게 다그칩니다.',resource:'당신을 움직이는 숨은 엔진은 "이해하고 싶은 마음"입니다. 지장간 깊은 곳에 인성이 가장 많아, 납득이 되어야 움직이고 한번 납득하면 끝까지 갑니다.'};
const REL_SOCIAL={year:'연주(집안·뿌리)와 얽힌 관계가 있어 가족과의 관계가 인생의 큰 주제가 됩니다. 집안의 기대와 내 길 사이에서 균형을 잡는 것이 숙제입니다.',month:'월주(일·사회)와 얽힌 관계가 있어 직장과 사회에서 만나는 사람들과의 관계가 운을 좌우합니다. 동료와의 거리 조절이 곧 커리어 관리입니다.',hour:'시주(자녀·미래)와 얽힌 관계가 있어 아랫사람, 자녀, 후배와의 관계에 마음을 많이 씁니다.',none:'명식의 기둥 사이에 관계를 크게 흔드는 충·형이 두드러지지 않습니다. 인간관계가 비교적 평탄하게 흘러가는 구조입니다.'};
const LATER_PREP={peer:'인생 후반에도 독립성을 지키는 것이 행복의 조건입니다. 나만의 일, 나만의 공간을 미리 준비하십시오.',output:'인생 후반에 재능과 취미가 새로운 수입과 보람이 되는 구조입니다. 지금 좋아하는 일을 꾸준히 기록하고 쌓아 두십시오.',wealth:'인생 후반에 재물을 관리하는 힘이 커집니다. 지금부터 자산을 한곳에 모으는 구조를 만들어 두면 노후가 든든합니다.',power:'인생 후반에도 사회적 역할과 이름이 이어지는 구조입니다. 은퇴 후에도 맡을 수 있는 역할을 미리 그려 두십시오.',resource:'인생 후반에 배움과 가르침이 삶의 중심이 됩니다. 지식과 경험을 나누는 자리를 준비하면 존경과 평안이 함께 옵니다.'};
const ABROAD_COND={yeokma:'역마가 움직이는 해에 거처나 일터를 옮기면 운이 함께 움직입니다. 단, 도망치듯 떠나는 이동은 같은 문제를 새 장소로 옮길 뿐이니 목적을 분명히 하십시오.',clash:'뿌리의 자리가 흔들리는 구조라, 떠남이 곧 성장의 계기가 됩니다. 새로운 곳에서는 그 지역의 사람과 문화를 빨리 받아들일수록 운이 붙습니다.',home:'해외 경험은 당신에게 넓은 시야를 주지만, 운의 뿌리는 익숙한 터전에 있습니다. 떠나더라도 돌아올 기반을 남겨 두는 방식이 맞습니다.'};
const ENTRE_CAUTION={peerHeavy:'가장 조심할 자리는 동업과 지분입니다. 친구와 시작하는 사업일수록 지분·역할·정산 규칙을 처음에 문서로 정하십시오.',clash:'가장 조심할 자리는 급한 확장입니다. 명식에 충이 있어 기회가 왔을 때 무리하게 판을 키우다 흔들리기 쉬우니, 단계마다 검증한 뒤 키우십시오.',steady:'가장 조심할 자리는 지나친 신중함입니다. 준비만 하다 때를 놓치기 쉬우니, 작은 규모로 먼저 시장에 내놓고 반응을 보십시오.'};

const ELEMENTS=['wood','fire','earth','metal','water'];
const LUCK={wood:{color:'초록·청색',number:'3과 8',dir:'동쪽',item:'나무 소품과 화분'},fire:{color:'붉은색·주황',number:'2와 7',dir:'남쪽',item:'따뜻한 조명과 향초'},earth:{color:'노랑·황토색',number:'5와 10',dir:'중앙(집과 일터의 중심)',item:'도자기와 돌 소품'},metal:{color:'흰색·은색',number:'4와 9',dir:'서쪽',item:'금속 액세서리와 시계'},water:{color:'검정·남색',number:'1과 6',dir:'북쪽',item:'물이 담긴 소품과 유리'}};
function weakElement(f){const c=f.elements.counts;let min=Infinity,idx=0;c.forEach((n,i)=>{if(n<min){min=n;idx=i;}});return ELEMENTS[idx];}
function luckSection(f,title){const e=weakElement(f),l=LUCK[e];return S(title,'명식에서 가장 약한 기운은 '+josa(ELEMENT_KO[e],'이라라')+'고 봅니다. 전통적으로 모자란 기운을 생활에서 채우면 운의 균형이 잡힌다고 합니다. 당신을 돕는 색은 '+l.color+', 숫자는 '+l.number+', 방향은 '+l.dir+'입니다. 중요한 약속이 있는 날 이 색을 몸에 지니고, '+l.item+'을 가까이 두십시오. 작은 습관이지만 마음의 결을 바꾸는 데는 충분합니다.','가장 약한 오행 '+ELEMENT_KO[e]+' · 오행 '+f.elements.counts.join('·'));}
const BREAKUP_HEAL={wood:'다시 사랑할 때 당신이 기억할 것은 "굽힐 줄 아는 나무가 오래 산다"는 것입니다. 옳고 그름보다 관계를 지키는 쪽을 택하는 연습이 다음 사랑을 지켜 줍니다.',fire:'다시 사랑할 때 당신이 기억할 것은 "불은 천천히 지펴야 오래 탄다"는 것입니다. 처음부터 모든 것을 쏟기보다 속도를 조절하면 식어 버리는 이별을 피할 수 있습니다.',earth:'다시 사랑할 때 당신이 기억할 것은 "마음은 말로 꺼내야 전해진다"는 것입니다. 묵묵히 지키는 것만으로는 상대가 당신의 사랑을 확신하지 못합니다.',metal:'다시 사랑할 때 당신이 기억할 것은 "날카로운 칼도 칼집이 있어야 한다"는 것입니다. 옳은 말도 부드럽게 건네는 순간 당신의 사랑은 훨씬 오래갑니다.',water:'다시 사랑할 때 당신이 기억할 것은 "혼자 결론 내리지 않는 것"입니다. 상대의 마음을 짐작하기 전에 물어보는 습관이 쌓이는 오해를 막습니다.'};
const ABROAD_DIR={wood:'동쪽',fire:'남쪽',earth:'중앙',metal:'서쪽',water:'북쪽'};
const SUCCESS_BLOCK={'self-heavy':'성공을 가로막는 습관은 "혼자 다 하려는 마음"입니다. 당신은 실력이 있는 만큼 남에게 맡기지 못해 성장의 속도를 스스로 늦춥니다. 사람을 쓰는 법을 익히는 순간 성공의 크기가 달라집니다.',balanced:'성공을 가로막는 습관은 "결정을 미루는 마음"입니다. 균형 감각이 뛰어난 만큼 양쪽을 다 보느라 결정적인 순간을 놓칩니다. 기한을 정하고 그 안에 결정하는 습관이 당신을 정상으로 데려갑니다.','outward-heavy':'성공을 가로막는 습관은 "나를 돌보지 않는 마음"입니다. 해야 할 일과 남의 기대를 쫓느라 정작 실력을 키울 시간이 없습니다. 쉬고 배우는 시간을 일정에 먼저 넣으십시오.'};
const LEAD_TALK={wood:'리더로서 당신의 말은 곧고 분명합니다. 다만 "내가 해 봐서 아는데"라는 말이 잦아지면 팀은 입을 닫습니다. 먼저 묻고 나중에 말하십시오.',fire:'리더로서 당신의 말은 사람을 움직이는 힘이 있습니다. 다만 열정이 앞서 약속을 남발하면 신뢰가 깎입니다. 지킬 수 있는 약속만 하십시오.',earth:'리더로서 당신의 말은 무게가 있습니다. 다만 말수가 적어 팀원들이 당신의 생각을 짐작해야 합니다. 방향은 자주, 분명하게 말해 주십시오.',metal:'리더로서 당신의 말은 날카롭고 정확합니다. 다만 공개적인 지적은 팀의 사기를 꺾습니다. 칭찬은 모두 앞에서, 지적은 따로 하십시오.',water:'리더로서 당신의 말은 깊고 전략적입니다. 다만 생각을 다 말하지 않아 팀이 방향을 놓칩니다. 결정의 이유를 한 문장으로라도 공유하십시오.'};
const LATER_BOND={peer:'인생 후반의 관계는 "친구 같은 동반자"가 중심이 됩니다. 오래 함께한 벗과 배우자가 노후의 가장 큰 재산이니, 지금 그 관계에 시간을 쓰십시오.',output:'인생 후반의 관계는 "자녀와 후배"가 중심이 됩니다. 아랫사람에게 베푼 것이 노후에 돌아오는 구조이니, 가르치고 나누는 자리를 늘리십시오.',wealth:'인생 후반의 관계는 "실속 있는 인연"이 중심이 됩니다. 넓은 인맥보다 서로 돕는 몇 사람이 노후를 든든하게 합니다.',power:'인생 후반의 관계는 "존경받는 자리"가 중심이 됩니다. 지금 쌓는 신뢰와 평판이 노후의 품격이 됩니다.',resource:'인생 후반의 관계는 "마음을 나누는 사람"이 중심이 됩니다. 함께 배우고 이야기 나누는 벗이 노후의 행복을 정합니다.'};

// ── 시기 계산 도우미 ─────────────────────────────────────────────
const fill=(t,when)=>t.replace('{when}',when);
const yearName=y=>y.year+'년('+pillarLabel(y.pillar)+')';
const kstDate=ms=>{if(!ms)return '';const d=new Date(ms+9*3600000);return (d.getUTCMonth()+1)+'월 '+d.getUTCDate()+'일경';};
const MONTH_NAMES=['인월','묘월','진월','사월','오월','미월','신월','유월','술월','해월','자월','축월'];
const monthName=m=>MONTH_NAMES[m.index]+'('+pillarLabel(m.pillar)+')'+(m.startMs?' · '+kstDate(m.startMs)+' 시작':'');
function hitText(hits){
 if(!hits.length)return '';
 const h=hits.find(x=>x.type==='clash')||hits.find(x=>x.type==='harmony')||hits[0];
 return ' 특히 당신의 '+josa(POS_HIT[h.pos],'과와')+' '+HIT_LINE[h.type];
}
function yearLines(f,persp,score,limit,from=0,to=10){
 const picked=f.annual.slice(from,to).map(y=>({y,s:score(y)})).filter(x=>x.s>0).sort((a,b)=>b.s-a.s||a.y.year-b.y.year).slice(0,limit).sort((a,b)=>a.y.year-b.y.year);
 return picked.map(({y})=>yearName(y)+' — '+fill(YEAR_LINE[persp][groupOf(y.stemGod)],'이 해에는')+hitText(y.hits)).join('\n');
}
function monthLines(f,persp,score,limit){
 return f.monthly.map(m=>({m,s:score(m)})).sort((a,b)=>b.s-a.s||a.m.index-b.m.index).slice(0,limit).sort((a,b)=>a.m.index-b.m.index)
  .map(({m})=>monthName(m)+' — '+fill(YEAR_LINE[persp][groupOf(m.stemGod)],'이 달에는')+hitText(m.hits)).join('\n');
}
const hasHit=(x,type,pos)=>x.hits.some(h=>h.type===type&&(!pos||h.pos===pos));
const inGroups=(x,g)=>x.groups.includes(g);
function spouseSection(f,title='배우자 별로 본 인연의 모습'){
 if(!f.spouse)return S(title,NO_SEX,'성별 미선택');
 const sp=f.spouse,table=SPOUSE[sp.sex];
 const key=sp.inSpousePalace?'palace':sp.absent?'absent':sp.hiddenOnly?'hidden':sp.mixed?'mixed':'visible';
 const where=sp.found.filter(x=>x.kind!=='hidden').map(x=>POS_KO[x.pos]+(x.kind==='stem'?' 천간':' 지지')).join(', ');
 return S(title,table[key].replace('{where}',where||'지장간'),(sp.sex==='male'?'남명 재성':'여명 관성')+' · '+(sp.found.map(x=>POS_KO[x.pos]+' '+GOD[x.god]+(x.kind==='hidden'?'(지장간)':'')).join(', ')||'원국에 없음'));
}
function loveScore(f){const star=f.spouse?.gods||[];return y=>(star.includes(y.stemGod)||star.includes(y.branchGod)?3:0)+(hasHit(y,'harmony','day')?3:0)+(inGroups(y,'output')?1:0)-(hasHit(y,'clash','day')?1:0);}
function daeunSection(f,title,persp){
 if(!f.daeun)return S(title,NO_SEX+'\n대신 앞으로 10년의 세운 가운데 흐름이 두드러지는 해를 먼저 짚어 드립니다.\n'+(yearLines(f,persp==='life'?'life':persp,y=>(y.hits.length?2:0)+1,4)),'대운 미계산 · 세운으로 대신 표시');
 const cur=f.currentDaeun;
 const lines=f.daeun.slice(0,8).map(d=>d.age+'세('+d.fromYear+'~'+d.toYear+') '+pillarLabel(d.pillar)+' 대운 — '+GROUP_KO[groupOf(d.stemGod)]+'의 '+DAEUN_LINE[groupOf(d.stemGod)].split('. ')[0]+'. '+BAND(STAGES[d.stage])+(cur&&d.index===cur.index?' ← 지금 이 대운':''));
 return S(title,lines.join('\n'),'대운 시작 '+f.daeun[0].age+'세 · '+(f.daeun[0].pillar?pillarLabel(f.daeun[0].pillar):''));
}
const advice=(persp,g,extra='')=>S('도사의 처방',ADVICE[persp][g]+(extra?' '+extra:''),'처방 기준: '+GROUP_KO[g]);

// ── 주제별 유료 장 ───────────────────────────────────────────────
export const PAID={
 soulmate:f=>[spouseSection(f),S('인연이 들어오는 해 (2027~2036)',yearLines(f,'love',loveScore(f),4)||'앞으로 10년 동안 인연의 별이 크게 움직이는 해가 두드러지지 않습니다. 이런 명식은 운을 기다리기보다 생활 반경을 스스로 넓힐 때 인연이 옵니다.','배우자 별이 들어오거나 일지와 합하는 해'),advice('love',groupOf(f.tenGods.dayBranchGod),'운명의 상대는 처음부터 완성된 모습으로 오지 않습니다. 당신의 배우자 자리가 가리키는 사람을 알아보는 눈을 기르십시오.')],
 attraction:f=>{const peach={0:9,4:9,8:9,2:3,6:3,10:3,5:6,9:6,1:6,11:0,3:0,7:0},dohwaTargets=new Set(['year','day'].map(p=>peach[f._chart[p].b]));return [S('매력이 독이 되는 순간',LEANING_LOVE[f.tenGods.selfSupport.leaning]+' '+(f.elements.excess[0]?ELEM_EXCESS[f.elements.excess[0]]:''),'기운의 쏠림 · 넘치는 오행'),S('2027년 매력이 빛나는 달',monthLines(f,'love',m=>(inGroups(m,'output')?3:0)+(hasHit(m,'harmony','day')?2:0)+(dohwaTargets.has(m.pillar.b)?1:0)+1,3),'식상의 달·일지와 합하는 달'),advice('love',f.tenGods.dominantGroup)]},
 marriage:f=>[spouseSection(f,'배우자 별과 결혼운'),f.daeun?S('결혼 시기의 후보 (대운·세운)','배우자 별이 움직이는 대운과 해를 함께 봅니다.\n'+(f.daeun.filter(d=>d.age>=18&&d.toYear>=2027&&(f.spouse?.gods||[]).some(g=>g===d.stemGod||g===d.branchGod)).slice(0,3).map(d=>d.age+'세 무렵 '+pillarLabel(d.pillar)+' 대운('+d.fromYear+'~'+d.toYear+')').join(', ')||'지금 이후로 배우자 별이 크게 들어오는 대운은 두드러지지 않으니, 아래의 해를 중심으로 보십시오')+'.\n'+(yearLines(f,'love',loveScore(f),3)||''),'배우자 별이 들어오는 대운과 세운'):S('결혼 시기의 후보 (대운·세운)',NO_SEX+'\n'+(yearLines(f,'love',y=>(hasHit(y,'harmony','day')?3:0)+(inGroups(y,'power')||inGroups(y,'wealth')?1:0),3)),'성별 미선택: 일지 합과 재성·관성의 해만 표시'),advice('love',groupOf(f.tenGods.dayBranchGod),'결혼은 사랑의 끝이 아니라 생활의 시작입니다. 명식이 말하는 당신의 결혼 주제를 상대와 먼저 나누십시오.')],
 breakups:f=>{const rels=f.relations.filter(r=>r.positions?.includes('day')&&r.type in REL_SHORT);const t=f.tenGods,rel=dayRel(f),lean=t.selfSupport.leaning;
  const key=['clash','punishment'].includes(rel)?'clash':(rel==='resentment'||hasSal(f,'gwimun'))?'resent':(t.groups.output>=2&&t.groups.power>=1)?'outputPower':lean==='self-heavy'?'selfHeavy':lean==='outward-heavy'?'outwardHeavy':'drift';
  return [S('갈등이 시작되는 자리',rels.length?rels.map(r=>{const other=r.positions.find(p=>p!=='day');return '일주와 '+POS_KO[other]+'('+POS_ROLE[other]+')의 '+REL_SHORT[r.type];}).join('\n'):'배우자 자리(일지)는 다른 기둥과 크게 부딪히지 않습니다. 당신의 갈등은 구조보다 상황에서 생기니, 바쁘고 지칠 때의 말투만 조심하면 됩니다.','일지가 걸린 관계 '+rels.length+'개'),S('마음이 흔들리는 해',yearLines(f,'love',y=>(hasHit(y,'clash','day')?3:0)+(hasHit(y,'punishment','day')?2:0)+(hasHit(y,'clash')?1:0),3)||'앞으로 10년 동안 배우자 자리를 크게 흔드는 해는 두드러지지 않습니다. 이별의 원인은 시기보다 습관에 있으니 처방에 집중하십시오.','일지와 충·형을 이루는 해'),S('다시 사랑할 때 기억할 것',BREAKUP_HEAL[f.dayMaster.element],'일간 오행 '+ELEMENT_KO[f.dayMaster.element]),S('도사의 처방',ADVICE_BREAKUP[key],'이별 패턴 기준')]},
 reconnection:f=>[S('2027~2029 정리와 재시작의 해',f.annual.slice(0,3).map(y=>yearName(y)+' — '+(hasHit(y,'harmony','day')?'배우자 자리와 합을 이루는 해입니다. 끊어진 인연이 다시 이어지거나, 새 인연이 빠르게 가까워지기 쉽습니다.':hasHit(y,'clash','day')?'배우자 자리와 충을 이루는 해입니다. 미련을 정리하고 새 판을 짜기에 알맞은 해입니다.':'관계의 큰 변화보다 마음이 숙성되는 해입니다. 서두르지 말고 내 감정을 정리하십시오.')+' '+fill(YEAR_LINE.love[groupOf(y.stemGod)],'이 해에는')).join('\n'),'2027~2029 세운과 일지'),S('새 인연의 문이 열리는 해',yearLines(f,'love',loveScore(f),3,0,5)||'앞으로 5년 사이에는 새 인연의 별이 두드러지게 움직이지 않습니다. 지금은 지난 관계를 정리하고 나를 채우는 데 집중할 때입니다.','2027~2031 인연의 해'),S('도사의 처방',(groupOf(f.tenGods.dayBranchGod)==='wealth'?'재회를 고민한다면 "다시 만나서 달라질 구체적인 한 가지"를 종이에 적어 보십시오. 적을 수 없다면 답은 이미 나와 있습니다.':'재회든 새 출발이든, 결정은 상대의 마음이 아니라 나의 기준으로 내리십시오. 상대의 선택을 존중하는 것까지가 당신의 몫입니다.')+' 명식은 재회를 약속하지 않습니다. 다만 언제 마음을 정리하고 언제 다가가기 좋은지를 알려 줄 뿐입니다.','처방')],
 'next-love':f=>[S('2027년 연애운이 열리는 달 TOP 3',monthLines(f,'love',m=>((f.spouse?.gods||[]).some(g=>g===m.stemGod||g===m.branchGod)?3:0)+(hasHit(m,'harmony','day')?3:0)+(inGroups(m,'output')?1:0)+1,3),'배우자 별·일지 합·식상의 달'),S('2028~2030 연애의 흐름',f.annual.slice(1,4).map(y=>yearName(y)+' — '+fill(YEAR_LINE.love[groupOf(y.stemGod)],'이 해에는')+hitText(y.hits)).join('\n'),'세운 2028~2030'),advice('love',groupOf(f.tenGods.dayBranchGod))],
 ...Object.fromEntries(['partner','couple','crush','friends','family','business-partner','two-lives'].map(topic=>[topic,(fa,fb)=>{
  if(!fb)return [];
  const revGod=tenGod(fb.dayMaster.stem,fa.dayMaster.stem),rev=groupOf(revGod);
  const REV_SUFFIX={partner:'연인으로서 상대는 이 감정 때문에 당신 곁에 머뭅니다.',crush:'상대가 아직 마음을 표현하지 않았다면, 이 감정이 어떤 모양으로 자라고 있는지 살펴보십시오.',friends:'친구로서 상대가 당신을 찾는 이유도 여기에 있습니다.'};
  const revSec=S('상대의 눈에 비친 당신',PAIR_VIEW_REV[rev]+(REV_SUFFIX[topic]?' '+REV_SUFFIX[topic]:''),'상대 일간 '+STEM_CHAR[fb.dayMaster.stem]+' → 나 '+STEM_CHAR[fa.dayMaster.stem]+' · '+godLabel(revGod));
  const together=(title,n,lens)=>S(title,fa.annual.slice(0,n).map((ya,i)=>{const yb=fb.annual[i];const both=groupOf(ya.stemGod)===groupOf(yb.stemGod);return yearName(ya)+' — 당신은 '+GROUP_KO[groupOf(ya.stemGod)]+', 상대는 '+GROUP_KO[groupOf(yb.stemGod)]+'의 해. '+(lens?fill(YEAR_LINE[lens][groupOf(ya.stemGod)],'당신에게 이 해는').replace('당신에게 이 해는 ','당신에게는 ')+' ':'')+(both?'같은 기운을 함께 지나니 한 방향으로 힘을 모으기 좋습니다.':'서로 다른 기운을 지나니 상대의 속도를 존중해야 합니다.')+(ya.hits.some(h=>h.pos==='day'&&h.type==='clash')||yb.hits.some(h=>h.pos==='day'&&h.type==='clash')?' 한 사람의 배우자 자리가 흔들리는 해라 감정 기복을 서로 너그럽게 받아 주어야 합니다.':'');}).join('\n'),'두 사람의 세운 비교');
  const care=S('두 사람을 위한 처방',ADVICE_PAIR[topic],'관계 유형별 처방');
  const MARRIAGE_THEME={peer:'대등한 동반',output:'즐거운 일상',wealth:'현실의 안정',power:'믿음과 책임',resource:'마음의 쉼터'};
  const byTopic={
   partner:()=>[revSec,together('두 사람이 함께 지나는 2027~2031',5,'love'),care],
   couple:()=>[S('두 사람의 결혼 주제','당신이 결혼에서 가장 원하는 것은 "'+MARRIAGE_THEME[groupOf(fa.tenGods.dayBranchGod)]+'", 상대가 원하는 것은 "'+MARRIAGE_THEME[groupOf(fb.tenGods.dayBranchGod)]+'"입니다. '+(groupOf(fa.tenGods.dayBranchGod)===groupOf(fb.tenGods.dayBranchGod)?'같은 것을 원하는 부부는 방향이 쉽게 맞춰집니다. 다만 둘 다 같은 것을 기대하니, 누가 먼저 채워 줄지를 정해 두십시오.':'서로 원하는 것이 다르다는 것을 아는 것만으로 다툼의 절반이 사라집니다. 상대가 원하는 것을 한 달에 한 번 의식적으로 채워 주십시오.'),'배우자 자리 십성: 나 '+GOD[fa.tenGods.dayBranchGod]+' / 상대 '+GOD[fb.tenGods.dayBranchGod]),S('부부의 2027~2031',fa.annual.slice(0,5).map((ya,i)=>{const yb=fb.annual[i],hit=[...ya.hits.filter(h=>h.pos==='day').map(h=>['당신',h.type]),...yb.hits.filter(h=>h.pos==='day').map(h=>['상대',h.type])];return yearName(ya)+' — '+(hit.length?hit.map(([who,t])=>who+'의 배우자 자리가 '+{clash:'흔들리는(충)',harmony:'묶이는(합)',punishment:'조정이 필요한(형)'}[t]).join(', ')+' 해입니다. '+(hit.some(([,t])=>t==='clash')?'생활의 큰 결정은 서로 충분히 상의한 뒤 내리십시오.':'부부의 정이 깊어지는 일을 함께 계획하기 좋습니다.'):'부부 사이를 크게 흔드는 기운은 없는 해입니다. '+fill(YEAR_LINE.money[groupOf(ya.stemGod)],'살림으로 보면'));}).join('\n'),'두 사람의 일지와 세운'),care],
   crush:()=>[revSec,S('2027년 마음을 전하기 좋은 달',monthLines(fa,'love',m=>(inGroups(m,'output')?3:0)+(m.hits.some(h=>h.type==='harmony')?2:0)+1,3),'나의 식상의 달·합의 달'),care],
   friends:()=>[revSec,together('두 사람이 함께 지나는 2027~2029',3,'life'),care],
   family:()=>[S('상대가 자라는 해',yearLines(fb,'work',y=>(inGroups(y,'resource')?3:0)+(inGroups(y,'output')?2:0),3)||'앞으로 10년 동안 배움의 기운이 특별히 몰리는 해는 두드러지지 않습니다. 꾸준한 격려가 가장 좋은 운입니다.','상대의 인성·식상의 해'),S('세대의 기운 차이','2027년에 당신은 '+GROUP_KO[groupOf(fa.annual[0].stemGod)]+', 상대는 '+GROUP_KO[groupOf(fb.annual[0].stemGod)]+'의 해를 지납니다. '+(groupOf(fa.annual[0].stemGod)===groupOf(fb.annual[0].stemGod)?'같은 기운을 지나는 해라 서로의 마음을 이해하기 쉽습니다.':'서로 다른 과제를 안고 있는 해이니, 상대의 고민을 내 기준으로 판단하지 마십시오.'),'2027 세운 비교'),care],
   'business-partner':()=>[S('함께 돈이 들어오는 해',fa.annual.map((ya,i)=>({ya,yb:fb.annual[i]})).filter(({ya,yb})=>inGroups(ya,'wealth')||inGroups(yb,'wealth')).slice(0,4).map(({ya,yb})=>yearName(ya)+' — '+(inGroups(ya,'wealth')&&inGroups(yb,'wealth')?'두 사람 모두에게 재성이 들어오는 해입니다. 확장과 투자를 검토하기 좋습니다.':inGroups(ya,'wealth')?'당신에게 재성이 들어오는 해입니다. 영업과 수익은 당신이 앞장서십시오.':'상대에게 재성이 들어오는 해입니다. 돈의 흐름은 상대의 감각을 믿어 보십시오.')).join('\n')||'앞으로 10년 동안 재성이 두드러지게 들어오는 해가 많지 않습니다. 비용 관리와 신용으로 버티는 사업이 맞습니다.','두 사람의 재성의 해'),S('동업에서 조심할 자리',(fa.tenGods.groups.peer>=3||fb.tenGods.groups.peer>=3?'두 사람 중 비겁이 강한 사람이 있어 이익 배분과 주도권에서 다툼이 생기기 쉽습니다. 지분과 결정권을 숫자로 정해 두십시오.':'두 사람 모두 비겁이 과하지 않아 주도권 다툼은 적은 편입니다. 대신 결정을 서로 미루다 기회를 놓치지 않도록 최종 결정권자를 정하십시오.'),'비겁: 나 '+fa.tenGods.groups.peer+' / 상대 '+fb.tenGods.groups.peer),care],
   'two-lives':()=>[fa.daeun&&fb.daeun?S('두 사람의 대운 지도','당신은 지금 '+pillarLabel(fa.currentDaeun?.pillar)+' 대운('+GROUP_KO[groupOf(fa.currentDaeun?.stemGod??0)]+'), 상대는 '+pillarLabel(fb.currentDaeun?.pillar)+' 대운('+GROUP_KO[groupOf(fb.currentDaeun?.stemGod??0)]+')을 지나고 있습니다. '+(groupOf(fa.currentDaeun?.stemGod??0)===groupOf(fb.currentDaeun?.stemGod??0)?'같은 기운의 대운을 함께 지나는 드문 시기입니다. 함께 큰 목표를 세우기 좋습니다.':'서로 다른 과제의 10년을 지나고 있습니다. 상대의 계절을 이해하는 것이 함께 걷는 비결입니다.'),'두 사람의 현재 대운'):S('두 사람의 대운 지도','두 사람 중 성별이 선택되지 않은 사람이 있어 대운을 비교하지 않았습니다. 성별을 선택하면 두 사람이 지나는 열 해 단위의 계절을 나란히 펼쳐 드립니다.','대운 미계산'),together('함께 지나는 10년',10,'work'),care]
  };
  return byTopic[topic]();
 }])),
 'wealth-flow':f=>{const t=f.tenGods.groups,wealthPos=f.tenGods.places.filter(p=>groupOf(p.god)==='wealth').map(p=>p.pos),clash=f.relations.some(r=>r.type==='clash'&&r.positions?.some(p=>wealthPos.includes(p)));
  return [S('재물이 들어오는 해 (2027~2036)',yearLines(f,'money',y=>(inGroups(y,'wealth')?3:0)+(inGroups(y,'output')?1:0)+(hasHit(y,'harmony')?1:0),4)||'앞으로 10년 동안 재성이 크게 들어오는 해는 두드러지지 않습니다. 이런 흐름에서는 수입의 크기보다 자산의 구조를 다지는 쪽이 재물을 키웁니다.','재성·식상이 들어오는 해'),S('돈이 새는 자리와 막는 법',(t.peer>=3?'비겁이 강해 사람과 의리로 나가는 돈이 가장 큰 구멍입니다. 돈거래와 보증은 원칙적으로 거절하십시오.':t.output>=3?'식상이 강해 하고 싶은 것과 보여 주고 싶은 것에 돈이 나갑니다. 즐기는 돈의 한도를 미리 정하십시오.':clash?'재성 자리에 충이 걸려 있어 갑작스러운 지출과 급한 결정이 돈을 흔듭니다. 생활비 3개월치를 비상금으로 묶어 두십시오.':'돈이 크게 새는 구조는 아닙니다. 다만 기회가 왔을 때 망설이다 놓치는 쪽이 손실이니, 확인이 끝난 기회에는 과감해지십시오.'),'비겁 '+t.peer+' · 식상 '+t.output+' · 재성 자리 충 '+(clash?'있음':'없음')),advice('money',t.wealth>=1?'wealth':t.output>=1?'output':'resource')]},
 success:f=>[f.daeun?S('인생의 전성기: 대운으로 본 정점',f.daeun.filter(d=>['관대','건록','제왕'].includes(STAGES[d.stage])||['wealth','power'].includes(groupOf(d.stemGod))).slice(0,3).map(d=>d.age+'세 무렵 '+pillarLabel(d.pillar)+' 대운('+d.fromYear+'~'+d.toYear+') — '+DAEUN_LINE[groupOf(d.stemGod)]+' '+BAND(STAGES[d.stage])).join('\n')||'아홉 대운이 고르게 흘러 한 번의 정점보다 여러 번의 작은 상승이 이어지는 명식입니다.','기운이 차오르는 대운'):S('인생의 전성기: 대운으로 본 정점',NO_SEX,'대운 미계산'),f.currentDaeun?S('지금 당신은 어디쯤인가','지금은 '+pillarLabel(f.currentDaeun.pillar)+' 대운('+f.currentDaeun.fromYear+'~'+f.currentDaeun.toYear+')입니다. '+DAEUN_LINE[groupOf(f.currentDaeun.stemGod)]+' '+BAND(STAGES[f.currentDaeun.stage]),'현재 대운'):S('지금 당신은 어디쯤인가','2027년의 흐름으로 보면 '+fill(YEAR_LINE.work[groupOf(f.annual[0].stemGod)],'올해는'),'2027 세운'),S('성공을 가로막는 습관',SUCCESS_BLOCK[f.tenGods.selfSupport.leaning],'기운의 쏠림'),advice('work',f.tenGods.dominantGroup)],
 entrepreneur:f=>{const t=f.tenGods.groups,clash=f.relations.some(r=>r.type==='clash');return [S('창업하기 좋은 해',yearLines(f,'money',y=>(inGroups(y,'output')&&inGroups(y,'wealth')?4:0)+(inGroups(y,'wealth')?2:0)+(inGroups(y,'output')?1:0),3)||'앞으로 10년 동안 창업의 기운이 몰리는 해는 두드러지지 않습니다. 부업으로 작게 시작해 검증하는 방식이 맞습니다.','식상과 재성이 함께 들어오는 해'),S('사업에서 조심할 자리',ENTRE_CAUTION[t.peer>=3?'peerHeavy':clash?'clash':'steady'],'비겁 '+t.peer+' · 원국의 충 '+(clash?'있음':'없음')),S('창업 전 도사의 점검표','첫째, 1년 동안 수입이 없어도 버틸 생활비가 있습니까. 둘째, 내 상품을 돈 내고 산 첫 손님이 있습니까. 셋째, 동업자와 헤어질 때의 원칙을 글로 남겼습니까. 세 가지 중 하나라도 "아니오"라면 아직은 준비의 해입니다. '+ADVICE.money[t.wealth>=1?'wealth':'output'],'처방')]},
 saving:f=>[S('2027년 지출을 조심할 달',monthLines(f,'money',m=>(inGroups(m,'peer')?3:0)+(hasHit(m,'clash')?2:0)+(inGroups(m,'output')?1:0)+1,3),'비겁의 달·충의 달'),S('돈이 모이기 시작하는 해',yearLines(f,'money',y=>(inGroups(y,'wealth')?2:0)+(inGroups(y,'resource')?2:0)-(inGroups(y,'peer')?1:0),3)||'앞으로 10년 중 돈이 저절로 모이는 해는 두드러지지 않습니다. 습관이 곧 재물운이니 처방을 꾸준히 지키십시오.','재성·인성의 해'),advice('money',f.tenGods.groups.peer>=3?'peer':f.tenGods.groups.output>=3?'output':'power')],
 independence:f=>[f.currentDaeun?S('지금 대운에서 본 독립의 시기','지금은 '+pillarLabel(f.currentDaeun.pillar)+' 대운('+f.currentDaeun.fromYear+'~'+f.currentDaeun.toYear+')입니다. '+DAEUN_LINE[groupOf(f.currentDaeun.stemGod)]+' '+(['peer','wealth'].includes(groupOf(f.currentDaeun.stemGod))?'독립에 힘이 실리는 대운이니 계획을 실행으로 옮기십시오.':'독립을 서두르기보다 기반과 실력을 쌓아 두면 다음 대운에서 크게 일어섭니다.'),'현재 대운'):S('지금 대운에서 본 독립의 시기',NO_SEX,'대운 미계산'),S('독립을 앞당기는 해',yearLines(f,'money',y=>(inGroups(y,'peer')?2:0)+(inGroups(y,'wealth')?2:0),3)||'독립에 특히 힘이 실리는 해는 두드러지지 않습니다. 꾸준한 저축이 독립의 시기를 앞당깁니다.','비겁·재성의 해'),advice('money',f.tenGods.selfSupport.leaning==='outward-heavy'?'peer':'wealth')],
 vocation:f=>[S('나에게 맞는 환경, 맞지 않는 환경',[f.elements.excess[0]&&ENV_FIT.excess[f.elements.excess[0]],f.elements.missing[0]&&ENV_FIT.missing[f.elements.missing[0]]].filter(Boolean).join(' ')||'오행이 고르게 갖춰져 있어 환경을 크게 가리지 않습니다. 대신 함께 일하는 사람의 결이 당신의 성과를 좌우합니다.','넘치는 오행 '+(f.elements.excess.map(e=>ELEMENT_KO[e]).join('·')||'없음')+' · 빈 오행 '+(f.elements.missing.map(e=>ELEMENT_KO[e]).join('·')||'없음')),S('일이 풀리는 해 (2027~2036)',yearLines(f,'work',y=>(inGroups(y,'power')?2:0)+(inGroups(y,'output')?2:0)+(inGroups(y,'wealth')?1:0)+(hasHit(y,'harmony','month')?2:0),4),'관성·식상·재성의 해, 월지와 합하는 해'),advice('work',groupOf(f.tenGods.monthBranchGod))],
 'job-change':f=>[S('이직·취업에 유리한 달 (2027)',monthLines(f,'work',m=>(inGroups(m,'power')?3:0)+(inGroups(m,'wealth')?2:0)+(hasHit(m,'clash','month')?2:0)+(hasHit(m,'harmony','month')?1:0),3),'관성·재성의 달, 월지가 움직이는 달'),S('2027~2029 일의 흐름',f.annual.slice(0,3).map(y=>yearName(y)+' — '+fill(YEAR_LINE.work[groupOf(y.stemGod)],'이 해에는')+hitText(y.hits)).join('\n'),'세운 2027~2029'),S('움직이기 전 도사의 점검표','첫째, 옮기려는 이유가 "싫어서"인지 "원해서"인지 적어 보십시오. 둘째, 새 자리에서 1년 뒤 내가 할 일을 구체적으로 그려 보십시오. 셋째, 지금 자리에서 마무리할 일을 정리하십시오. '+ADVICE.work[groupOf(f.annual[0].stemGod)],'처방')],
 learning:f=>[S('2027년 시험·공부에 좋은 달',monthLines(f,'work',m=>(inGroups(m,'resource')?3:0)+(inGroups(m,'power')?2:0)+1,3),'인성·관성의 달'),S('합격운이 오르는 해',yearLines(f,'work',y=>(inGroups(y,'resource')?3:0)+(inGroups(y,'power')?2:0),3)||'앞으로 10년 중 시험운이 특별히 몰리는 해는 두드러지지 않습니다. 꾸준함이 곧 합격운입니다.','인성·관성의 해'),advice('work','resource')],
 talent:f=>{const absent=f.tenGods.absentGroups;return [S('남에게 빌려야 할 능력',absent.length?absent.map(g=>BORROW[g]).join(' '):'명식에 완전히 비어 있는 기운이 없습니다. 모든 능력을 조금씩 갖춘 대신, 하나를 날카롭게 벼리는 것이 숙제입니다.','명식에 없는 십성 묶음: '+(absent.map(g=>GROUP_KO[g]).join('·')||'없음')),S('재능이 꽃피는 해',yearLines(f,'life',y=>(inGroups(y,'output')?3:0)+(inGroups(y,'resource')?1:0)+(f.tenGods.absentGroups.some(g=>inGroups(y,g))?2:0),3),'식상의 해, 비어 있던 기운이 들어오는 해'),advice('life','output')]},
 leadership:f=>[S('2027년 리더십이 시험받는 달',monthLines(f,'work',m=>(inGroups(m,'power')?3:0)+(hasHit(m,'clash')?2:0)+1,3),'관성의 달·충의 달'),S('이름이 높아지는 해',yearLines(f,'work',y=>(inGroups(y,'power')?3:0)+(inGroups(y,'wealth')?1:0),3)||'명예의 기운이 몰리는 해는 두드러지지 않습니다. 리더십은 직함보다 매일의 신뢰에서 쌓입니다.','관성의 해'),S('리더의 말버릇',LEAD_TALK[f.dayMaster.element],'일간 오행 '+ELEMENT_KO[f.dayMaster.element]),advice('work','power')],
 personality:f=>{const hiddenTop=['peer','output','wealth','power','resource'].map(g=>[g,hiddenGroup(f,g)]).sort((a,b)=>b[1]-a[1])[0][0];return [S('넘치는 기운과 모자란 기운',[...f.elements.excess.map(e=>ELEM_EXCESS[e]),...f.elements.missing.map(e=>ELEM_MISSING[e])].join(' ')||'다섯 기운이 고르게 갖춰진 드문 명식입니다. 어느 한쪽으로 치우치지 않아 어디서든 적응하지만, 그만큼 "나만의 색"을 의식적으로 키워야 합니다.','오행 '+f.elements.counts.join('·')),S('당신을 움직이는 숨은 엔진',HIDDEN_ENGINE[hiddenTop],'지장간 십성 '+f.tenGods.hiddenCounts.join('·')),luckSection(f,'나를 보완하는 색·숫자·방향'),advice('life',f.tenGods.dominantGroup)]},
 purpose:f=>[daeunSection(f,'대운이 가리키는 인생의 방향','life'),S('인생 후반의 지향 (시주)',f._chart.hour?'시주의 천간 '+josa(godLabel(f.tenGods.hourStemGod),'은는')+' 인생 후반에 당신이 향할 곳을 가리킵니다. '+GROUP_LIFE[groupOf(f.tenGods.hourStemGod)]:'태어난 시간을 몰라 시주를 읽지 않았습니다. 일간과 월령이 가리키는 방향을 따라가면 됩니다.',f._chart.hour?'시주 '+pillarLabel(f._chart.hour):'시주 미상'),advice('life',f.tenGods.dominantGroup)],
 boundaries:f=>{const rel=f.relations.filter(r=>['clash','punishment','resentment'].includes(r.type));const pos=['year','month','hour'].find(p=>rel.some(r=>r.positions?.includes(p)))||'none';return [S('가족·사회와의 관계 지도',REL_SOCIAL[pos]+(rel.length?' '+rel.slice(0,3).map(r=>r.positions.map(p=>POS_KO[p]).join('·')+' '+REL_KO[r.type==='resentment'?'resentment':r.type]).join(', ')+'이 보입니다.':''),'명식의 충·형·원진 '+rel.length+'개'),S('관계가 바뀌는 해',yearLines(f,'life',y=>(hasHit(y,'harmony')?2:0)+(hasHit(y,'clash')?2:0)+(inGroups(y,'peer')?1:0),3)||'인간관계가 크게 바뀌는 해는 두드러지지 않습니다.','합·충의 해'),S('당신이 지치는 관계',{wood:'당신이 가장 지치는 관계는 내 성장을 막는 관계입니다. 늘 같은 자리에 머물자고 붙잡는 사람 곁에서 목의 기운은 시듭니다.',fire:'당신이 가장 지치는 관계는 반응이 없는 관계입니다. 열정을 쏟아도 돌아오는 것이 없을 때 화의 기운은 꺼집니다.',earth:'당신이 가장 지치는 관계는 일방적으로 기대는 관계입니다. 받아 주기만 하다 보면 토의 기운도 무너집니다.',metal:'당신이 가장 지치는 관계는 약속을 가볍게 여기는 관계입니다. 기준이 다른 사람과는 매번 부딪히며 금의 기운이 닳습니다.',water:'당신이 가장 지치는 관계는 생각할 틈을 주지 않는 관계입니다. 쉼 없이 몰아붙이는 사람 곁에서 수의 기운은 탁해집니다.'}[f.dayMaster.element]+' 이런 관계에서는 거리를 두는 것이 이기적인 것이 아니라 나를 지키는 일입니다.','일간 오행 '+ELEMENT_KO[f.dayMaster.element]),advice('life',f.tenGods.groups.peer>f.tenGods.groups.power?'peer':'power')]},
 'turning-points':f=>[f.daeun?S('대운이 바뀌는 해',f.daeun.slice(0,8).map(d=>d.fromYear+'년('+d.age+'세) '+pillarLabel(d.pillar)+' 대운 시작'+(d.dayBranch==='clash'?' — 배우자·나 자신의 자리가 크게 흔들리는 전환점':d.dayBranch==='harmony'?' — 새로운 인연과 결합이 들어오는 전환점':'')).join('\n'),'대운 교체 시점'):S('대운이 바뀌는 해',NO_SEX,'대운 미계산'),S('10년 안의 전환점 연표',f.annual.filter(y=>y.hits.length||y.samjae).slice(0,5).map(y=>yearName(y)+' — '+(y.hits.length?hitText(y.hits).trim():'')+(y.samjae?' 삼재('+SAMJAE_KO[y.samjae]+')의 해입니다.':'')).join('\n')||'앞으로 10년은 큰 충돌 없이 흐르는 시기입니다.','명식과 합·충·형, 삼재의 해'),advice('life',groupOf(f.annual[0].stemGod))],
 abroad:f=>{const bases=['year','day'].map(p=>f._chart[p].b);const horse={0:2,4:2,8:2,2:8,6:8,10:8,5:11,9:11,1:11,11:5,3:5,7:5};const targets=new Set(bases.map(b=>horse[b]));
  const key=hasSal(f,'yeokma')?'yeokma':f.relations.some(r=>r.type==='clash'&&r.positions?.includes('year'))?'clash':'home';
  return [S('이동과 이주의 기운이 오는 해',f.annual.filter(y=>targets.has(y.pillar.b)||hasHit(y,'clash','year')).slice(0,4).map(y=>yearName(y)+' — '+(targets.has(y.pillar.b)?'역마의 자리가 움직이는 해입니다. 이사·해외·이직처럼 자리를 옮기는 일이 생기기 쉽습니다.':'뿌리의 자리(연지)가 흔들리는 해입니다. 떠남과 새 출발의 기운이 있습니다.')).join('\n')||'앞으로 10년 동안 이동의 기운이 크게 들어오는 해는 두드러지지 않습니다.','역마 자리·연지 충의 해'),S('해외에서 운이 열리는 조건',ABROAD_COND[key]+' 전통적으로는 명식에 가장 모자란 기운의 방향이 길하다고 보는데, 당신에게는 '+ABROAD_DIR[weakElement(f)]+'이 그 방향입니다. 이주나 유학, 출장지를 고를 때 하나의 기준으로 삼아 보십시오.','명식의 이동 구조 · 보완 오행 '+ELEMENT_KO[weakElement(f)]),advice('life','peer')]},
 'later-life':f=>[f.daeun?S('50세 이후의 대운',f.daeun.filter(d=>d.age>=45).slice(0,4).map(d=>d.age+'세('+d.fromYear+'~'+d.toYear+') '+pillarLabel(d.pillar)+' 대운 — '+DAEUN_LINE[groupOf(d.stemGod)]+' '+BAND(STAGES[d.stage])).join('\n'),'45세 이후 대운'):S('50세 이후의 대운',NO_SEX,'대운 미계산'),S('인생 후반을 위해 지금 준비할 것',LATER_PREP[f.tenGods.hourStemGod!=null?groupOf(f.tenGods.hourStemGod):f.tenGods.dominantGroup]+' '+LATER_BOND[groupOf(f.tenGods.dayBranchGod)],'시주 또는 가장 강한 기운 · 일지 '+GOD[f.tenGods.dayBranchGod]),advice('life','resource','건강과 수명은 명식으로 단정하지 않습니다. 정기 검진과 생활 습관이 어떤 명식보다 정확한 처방입니다.')],
 annual:f=>{const score=m=>(m.hits.some(h=>h.type==='harmony')?2:0)-(m.hits.some(h=>h.type==='clash')?2:0)+(['wealth','resource','output'].includes(groupOf(m.stemGod))?1:0);
  const ranked=[...f.monthly].sort((a,b)=>score(b)-score(a)||a.index-b.index);
  return [S('2027년 열두 달 풀이',f.monthly.map(m=>monthName(m)+' — '+fill(YEAR_LINE.life[groupOf(m.stemGod)],'이 달에는')+hitText(m.hits)).join('\n'),'2027 월운 壬寅~癸丑'),S('좋은 달 3개, 조심할 달 3개','좋은 달: '+ranked.slice(0,3).sort((a,b)=>a.index-b.index).map(m=>MONTH_NAMES[m.index]+'('+kstDate(m.startMs)+' 시작)').join(', ')+'. 이 달에는 약속과 계약, 새로운 시작을 앞당기십시오.\n조심할 달: '+ranked.slice(-3).sort((a,b)=>a.index-b.index).map(m=>MONTH_NAMES[m.index]+'('+kstDate(m.startMs)+' 시작)').join(', ')+'. 이 달에는 큰 결정을 한 템포 늦추고 말과 지출을 아끼십시오.','명식과의 합·충과 십성으로 매긴 순위'),luckSection(f,'2027년 행운의 색·숫자·방향'),advice('life',groupOf(f.annual[0].stemGod))]},
 decade:f=>[S('2027~2036 해마다의 풀이',f.annual.map(y=>yearName(y)+' — '+fill(YEAR_LINE.life[groupOf(y.stemGod)],'이 해에는')+hitText(y.hits)+(y.samjae?' 삼재('+SAMJAE_KO[y.samjae]+')입니다.':'')).join('\n'),'세운 10년'),f.daeun?S('대운이 바뀌는 순간',(f.daeun.find(d=>d.fromYear>=2027&&d.fromYear<=2036)?(()=>{const d=f.daeun.find(d=>d.fromYear>=2027&&d.fromYear<=2036);return d.fromYear+'년, '+pillarLabel(d.pillar)+' 대운으로 바뀝니다. '+DAEUN_LINE[groupOf(d.stemGod)]+' 대운이 바뀌는 해 전후로는 환경과 관계가 크게 재편되니 큰 결정은 충분히 숙고하십시오.';})():'앞으로 10년 안에는 대운이 바뀌지 않습니다. 지금 대운의 흐름이 그대로 이어지니, 이 대운이 주는 과제를 끝까지 완수하는 것이 핵심입니다.'),'대운 교체'):S('대운이 바뀌는 순간',NO_SEX,'대운 미계산'),advice('life',f.currentDaeun?groupOf(f.currentDaeun.stemGod):groupOf(f.annual[0].stemGod))],
 lifetime:f=>[daeunSection(f,'아홉 대운 전체 풀이','life'),f.daeun?S('인생의 정점과 쉬어 갈 구간','정점에 가까운 대운: '+(f.daeun.filter(d=>['건록','제왕','관대'].includes(STAGES[d.stage])).map(d=>d.age+'세 '+pillarLabel(d.pillar)).join(', ')||'고르게 분포')+'.\n쉬어 가며 다질 대운: '+(f.daeun.filter(d=>['병','사','묘','절'].includes(STAGES[d.stage])).map(d=>d.age+'세 '+pillarLabel(d.pillar)).join(', ')||'두드러지지 않음')+'. 쉬어 가는 대운은 실패의 시기가 아니라 다음 정점을 위해 뿌리를 내리는 시기입니다.','대운 12운성'):S('인생의 정점과 쉬어 갈 구간',NO_SEX,'대운 미계산'),advice('life',f.tenGods.dominantGroup)]
};

// 같은 컬렉션 안에서 앞 주제와 똑같은 문단이 나오면, 상호 참조 문장과 함께 이 주제 전용 팁으로 바꿉니다.
export const TOPIC_TIP={
 soulmate:'운명의 상대를 알아보는 가장 쉬운 방법은 "이 사람 앞에서 내가 나다운가"를 묻는 것입니다. 명식이 가리키는 상대는 당신을 바꾸려 하지 않고, 당신의 가장 좋은 모습을 꺼내 줍니다.',
 attraction:'매력은 꾸미는 것이 아니라 드러내는 것입니다. 명식이 말하는 당신의 매력 하나를 이번 주에 의식적으로 보여 주십시오.',
 marriage:'결혼을 생각하는 사람과 돈, 집, 가족 행사, 쉬는 방식에 대해 한 번 진지하게 이야기해 보십시오. 결혼운은 이 대화에서 시작됩니다.',
 breakups:'지난 이별 세 번을 떠올려 공통점을 하나만 적어 보십시오. 그 공통점이 명식이 말하는 패턴과 겹친다면, 다음 사랑에서는 그 지점만 바꾸면 됩니다.',
 reconnection:'재회를 결정하기 전에 한 달은 연락하지 않는 기간을 가져 보십시오. 그리움이 사라지지 않는다면 그때 진지하게 다가가도 늦지 않습니다.',
 'next-love':'이번 달에는 평소 가지 않던 모임이나 장소에 한 번 나가 보십시오. 다음 사랑은 늘 익숙한 동선 밖에서 시작됩니다.',
 partner:'연인과 "우리가 처음 서로를 좋아했던 이유"를 이야기해 보십시오. 명식이 말하는 끌림의 이유를 확인하는 순간 관계가 새로워집니다.',
 couple:'부부가 함께 1년 계획을 세우는 날을 정하십시오. 같은 방향을 보는 부부는 운의 파도도 함께 넘습니다.',
 crush:'마음을 전하기 전에 상대와 편하게 대화할 수 있는 사이인지 먼저 확인하십시오. 짝사랑의 첫 단계는 고백이 아니라 친해지는 것입니다.',
 friends:'오랜 친구에게 고마웠던 일을 하나 떠올려 오늘 안에 메시지로 전하십시오. 우정도 표현할 때 깊어집니다.',
 family:'가족과의 대화에서 "왜"보다 "어땠어"를 먼저 물어보십시오. 판단보다 관심이 먼저 닿을 때 마음이 열립니다.',
 'business-partner':'사업 파트너와 분기마다 "잘한 것, 아쉬운 것, 바꿀 것"을 정리하는 자리를 정례화하십시오. 쌓이는 불만이 동업의 가장 큰 적입니다.',
 'two-lives':'두 사람이 함께 이루고 싶은 일 하나를 정해 연말에 돌아보십시오. 함께 쌓은 기록이 두 인생을 하나의 이야기로 엮습니다.',
 'wealth-flow':'이번 달 수입과 지출을 한 장에 정리해 보십시오. 재물운은 돈의 흐름을 눈으로 확인하는 사람에게 먼저 움직입니다.',
 success:'5년 뒤 이루고 싶은 모습을 한 문장으로 적고, 그 문장을 매일 보는 곳에 두십시오. 전성기는 방향이 분명한 사람에게 옵니다.',
 entrepreneur:'창업 아이디어를 돈을 받고 팔아 보는 작은 실험을 해 보십시오. 첫 손님 한 명이 백 장의 계획서보다 많은 것을 알려 줍니다.',
 saving:'월급날 저축이 먼저 빠져나가는 자동이체를 오늘 설정하십시오. 습관은 의지보다 강합니다.',
 independence:'독립에 필요한 금액을 계산해 적고, 매달 얼마나 다가가는지 기록하십시오. 숫자가 보이면 길이 보입니다.',
 vocation:'지난 1년 동안 시간 가는 줄 몰랐던 일을 세 가지 적어 보십시오. 천직의 실마리는 늘 그 목록 안에 있습니다.',
 'job-change':'이직을 고민한다면 지금 자리에서 배울 것이 남았는지부터 적어 보십시오. 배울 것이 없다면 움직일 때입니다.',
 learning:'공부 계획을 25분 단위로 쪼개 하루 네 번만 지켜 보십시오. 작은 성공이 쌓이면 공부운이 따라옵니다.',
 talent:'남들이 당신에게 자주 부탁하는 일을 떠올려 보십시오. 숨은 재능은 남들이 먼저 알아보는 경우가 많습니다.',
 leadership:'이번 주에는 함께 일하는 사람 한 명에게 구체적인 칭찬을 건네십시오. 사람은 자신을 알아봐 주는 리더를 따릅니다.',
 personality:'하루를 마치며 "오늘 나다웠던 순간"을 한 줄 기록해 보십시오. 한 달이면 당신이라는 사람의 지도가 그려집니다.',
 purpose:'"사람들이 나를 어떻게 기억했으면 좋겠는가"를 한 문장으로 적어 보십시오. 그 문장이 당신의 목적입니다.',
 boundaries:'이번 주에 한 번은 부탁을 정중하게 거절해 보십시오. 거절해도 남는 관계가 진짜 당신의 사람입니다.',
 'turning-points':'지금 인생에서 끝내야 할 것 하나와 새로 시작할 것 하나를 적어 보십시오. 전환점은 정리에서 시작됩니다.',
 abroad:'떠나고 싶은 곳이 있다면 그곳에서 일주일을 살아 보는 계획부터 세우십시오. 짧은 체류가 큰 결정을 도와줍니다.',
 'later-life':'10년 뒤의 하루를 아침부터 저녁까지 상상해 적어 보십시오. 그 하루를 위해 지금 준비할 것이 보입니다.',
 annual:'2027년 달력에 좋은 달과 조심할 달을 표시해 두십시오. 운을 아는 사람은 같은 해를 두 배로 씁니다.',
 decade:'앞으로 10년 동안 이루고 싶은 세 가지를 적고, 해마다 하나씩 점검하십시오. 운의 흐름에 목표를 실으면 속도가 붙습니다.',
 lifetime:'인생에서 가장 빛났던 시기와 가장 힘들었던 시기를 떠올려 대운표와 맞춰 보십시오. 흐름을 이해하면 다음 대운을 준비할 수 있습니다.'
};
export const crossReference=title=>'이 내용은 앞의 「'+title+'」 편에서 이미 풀이했습니다. 같은 명식의 같은 자리를 보기 때문입니다. 여기서는 이 주제에 맞춰 한 가지를 더하겠습니다. ';
