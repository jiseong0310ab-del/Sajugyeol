import {TEN_GOD_GROUPS,tenGod,branchPair} from '../../saju-core.mjs';
import {TOPICS,COLLECTIONS,localize,topicTitle} from './catalog.mjs';
const STEM='甲乙丙丁戊己庚辛壬癸',BRANCH='子丑寅卯辰巳午未申酉戌亥';
const GOD=['比肩','劫财','食神','伤官','偏财','正财','七杀','正官','偏印','正印'];
const G={peer:'比劫',output:'食伤',wealth:'财星',power:'官杀',resource:'印星'};
const E={wood:'木',fire:'火',earth:'土',metal:'金',water:'水'};
const STEM_IMG=['挺立的大树','柔韧的藤蔓','照亮四方的太阳','温暖的灯火','沉稳的高山','孕育万物的田园','坚硬的铁石','细致的珠玉','奔流的大河','滋养草木的雨露'];
const STEM_LENS=['重视方向与原则，遇到阻碍时容易坚持原先的路线','善于适应环境，却可能为了迁就而忘记自己的需要','愿意主动表达与带动气氛，也需要给热情留下恢复的时间','注重细微感受与持续投入，适合在安静中建立信任','倾向维持稳定并承担责任，改变之前需要明确的理由','善于照顾日常细节，需要留意是否承担了过多事务','重视效率与清楚的规则，面对差异时可以多给彼此一点余地','在意质量与分寸，追求细致时也要允许不完美','擅长连接信息与探索可能性，需要将想法落实为行动','善于观察与倾听，有时需要主动表达自己的立场'];
const BRANCH_LENS=['在安静时整理想法','从稳定的日常获得力量','面对新挑战时寻找突破','在交流中留意细微变化','在多种责任之间寻找平衡','先观察再做判断','通过行动与表达建立联系','珍惜共同生活的细节','从新的经验中学习','重视清楚的标准','维护信任与长期承诺','从独处与想象中恢复'];
const GOD_LENS=['在关系和工作中保留自主决定的空间','留意竞争与共享资源之间的平衡','通过持续的创造与日常行动表达自己','用敏锐的观察发现规则中的问题','对不同的机会保持开放，同时设定边界','重视实际成果与能够兑现的承诺','面对挑战时明确优先事项与责任范围','通过规则和长期承诺建立信任','允许自己从不同角度学习和思考','在获得支持与独立实践之间取得平衡'];
const GROUP_LENS={peer:'自主选择、同伴协作和公平分配',output:'创造表达、实践与成果展示',wealth:'资源规划、现实责任和机会选择',power:'承诺、规则和压力管理',resource:'学习、支持网络和恢复精力'};
const YEAR_LENS={peer:'为自己的选择负责，并把竞争转化为合作',output:'将想法做成能够被检验的成果',wealth:'安排资源与预算，先验证机会再投入',power:'整理责任与规则，给重要承诺明确的界限',resource:'将学习和外部支持转化为实际行动'};
const REL={harmony:'合',clash:'冲',punishment:'刑',resentment:'怨嗔',same:'同支',none:'无明显合冲'};
const REL_LENS={harmony:'传统上象征连接与协作，但仍需通过真实相处验证是否舒适。',clash:'传统上象征节奏或需求的差异，不等于关系必然失败。',punishment:'传统上提醒留意重复摩擦，适合先建立沟通规则。',resentment:'传统上提示关注长期积累的小分歧，不代表对方的真实想法。',same:'相同地支可以作为比较习惯的线索，不能推断两个人必然相似。',none:'没有明显的合冲标记不代表吉凶，需要结合实际相处理解。'};
const s=(title,body,evidence)=>({title,body,evidence});
const pillar=p=>p?STEM[p.s]+BRANCH[p.b]:'未知';
const group=g=>TEN_GOD_GROUPS[g];
const evidenceYear=y=>y.year+' '+pillar(y.pillar)+' · '+G[group(y.stemGod)]+' · '+G[group(y.branchGod)];
const relation=f=>['clash','punishment','resentment','harmony'].find(x=>f.relations.some(r=>r.type===x&&r.positions?.includes('day')))||'none';
const pairIds=new Set(['partner','couple','crush','friends','family','business-partner','two-lives']);
export const zhFacts={STEM,BRANCH,GOD,G,E,STEM_IMG,STEM_LENS,BRANCH_LENS,GOD_LENS,GROUP_LENS,YEAR_LENS,REL,REL_LENS,pillar,group,evidenceYear,relation,pairIds};
export const lockedTitles=id=>[TOPICS[id][3]+'：深入分析',TOPICS[id][0]+'：流年与阶段',TOPICS[id][0]+'：行动建议'];
const topicGod=(id,f)=>pairIds.has(id)?f.tenGods.dayBranchGod:['soulmate','marriage','breakups','reconnection','next-love','boundaries'].includes(id)?f.tenGods.dayBranchGod:['career','wealth-flow','success','entrepreneur','saving','independence','vocation','job-change','learning','talent','leadership'].includes(id)?f.tenGods.monthBranchGod:['annual','decade','lifetime','turning-points'].includes(id)?f.annual[0].stemGod:f.tenGods.monthStemGod;
function convert(v,locale){if(typeof v==='string')return localize(v,locale);if(Array.isArray(v))return v.map(x=>convert(x,locale));if(v&&typeof v==='object')return Object.fromEntries(Object.entries(v).map(([k,x])=>[k,convert(x,locale)]));return v;}
export const localizeReading=convert;
export function chineseLibrary(locale){
 function portrait(day){return convert(s(pillar(day)+'日柱 · '+STEM_IMG[day.s],STEM_IMG[day.s]+'是这个日干的传统意象。'+STEM_LENS[day.s]+'。日支'+BRANCH[day.b]+'则让我们从另一个角度观察生活习惯：'+BRANCH_LENS[day.b]+'。把这两种象征放在一起，可以思考何时顺应自己的节奏，何时尝试新的做法。它不是对人格的定论。','日柱 '+pillar(day)),locale);}
 function opening(f,collection){return localize('你的日主是'+STEM[f.dayMaster.stem]+E[f.dayMaster.element]+'，像'+STEM_IMG[f.dayMaster.stem]+'。本篇以'+COLLECTIONS[collection]+'为主题，结合命盘中的十神、五行与流年进行象征性解读。',locale);}
 const FREE=Object.fromEntries(Object.keys(TOPICS).map(id=>[id,(f,b)=>{
 const [title,lens,action]=TOPICS[id],g=topicGod(id,f),grp=group(g),y=f.annual[0],rel=relation(f),pair=pairIds.has(id);
 if(pair&&!b)return null;
 const core=pair?tenGod(f.dayMaster.stem,b.dayMaster.stem):g;
 const aDay=pillar(f._chart.day),bDay=b?pillar(b._chart.day):'';
 const pairRel=pair?(branchPair(f._chart.day.b,b._chart.day.b)||(f._chart.day.b===b._chart.day.b?'same':'none')):rel;
 const counts=f.elements.counts.map((n,i)=>'木火土金水'[i]+n).join(' · ');
 const missing=f.elements.missing.map(x=>E[x]).join('、');
 const anchor=pair?'从你的日主看对方日主，十神关系为'+GOD[core]+'。'+GOD_LENS[core]+'。这提供一种观察互动的角度，而不是替对方表达真实想法。':id==='annual'?'2027年丁未流年与本命的十神关系是'+GOD[y.stemGod]+'、'+GOD[y.branchGod]+'。'+YEAR_LENS[group(y.stemGod)]+'，可以作为年度反思主题。':'这个问题从命盘中的'+GOD[g]+'出发，值得观察的是：'+GOD_LENS[g]+'。';
 const sec2=pair?'你的日柱为'+aDay+'，对方为'+bDay+'。两人的日支关系：'+(REL[pairRel]||'无明显合冲')+'。'+(REL_LENS[pairRel]||REL_LENS.none):'你的日主意象是'+STEM_IMG[f.dayMaster.stem]+'。'+STEM_LENS[f.dayMaster.stem]+'。结合五行分布'+(missing?'，命盘计数中未出现'+missing:'，五类元素均有出现')+'，可以观察自己的生活方式，而不是将数量当作命运的强弱。';
 const sec3=pair?'两人显性十神中，较多的组别分别为'+G[f.tenGods.dominantGroup]+'与'+G[b.tenGods.dominantGroup]+'。这让我们有机会比较'+GROUP_LENS[f.tenGods.dominantGroup]+'与'+GROUP_LENS[b.tenGods.dominantGroup]+'。'+action+'。':(REL_LENS[rel]||REL_LENS.none)+action+'。';
 return convert({headline:title+' · '+(pair?GOD[core]:GOD[g])+'的观察线索',sections:[
 s('第一章 · '+lens,anchor+'在现实中，先区分象征线索与能够亲自验证的事实。',pair?aDay+' / '+bDay+' · '+GOD[core]:id==='annual'?evidenceYear(y):'日主 '+STEM[f.dayMaster.stem]+' · '+GOD[g]),
 s('第二章 · '+(pair?'两人的相处节奏':'你的命盘结构'),sec2,pair?'日支 '+BRANCH[f._chart.day.b]+' / '+BRANCH[b._chart.day.b]+' · '+(REL[pairRel]||REL.none):counts),
 s('第三章 · '+title+'的现实线索',sec3,pair?G[f.tenGods.dominantGroup]+' / '+G[b.tenGods.dominantGroup]:'日支 '+BRANCH[f._chart.day.b]+' · '+(REL[rel]||REL.none))],
 teaser:s('2027年丁未 · 流年预览',YEAR_LENS[group(y.stemGod)]+'。'+action+'。流年不是事件或结果的保证。',evidenceYear(y)),locked:lockedTitles(id)},locale);
 }]));
 return {FREE,opening,portrait};
}
export const HANS=chineseLibrary('zh-Hans'),HANT=chineseLibrary('zh-Hant');
