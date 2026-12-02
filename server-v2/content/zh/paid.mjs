// Server-only Chinese chapters. Uses the same chart facts and authorization as other languages.
import {TOPICS,localize} from '../../../v2/content/zh/catalog.mjs';
import {zhFacts as Z,lockedTitles,localizeReading} from '../../../v2/content/zh/free.mjs';
import {tenGod,branchPair} from '../../../v2/saju-core.mjs';
const s=(title,body,evidence)=>({title,body,evidence});
const FOCUS={
 soulmate:['day','wealth','power','output'],attraction:['day','output','peer'],marriage:['day','wealth','power'],breakups:['day','peer','power'],reconnection:['day','resource','output'],'next-love':['day','output','wealth'],
 partner:['day','output','resource'],couple:['day','wealth','power'],crush:['day','output','peer'],friends:['day','peer','resource'],family:['month','resource','power'],'business-partner':['month','wealth','peer'],'two-lives':['day','power','resource'],
 'wealth-flow':['month','wealth','output'],success:['month','power','wealth'],entrepreneur:['month','output','wealth'],saving:['month','wealth','peer'],independence:['month','wealth','resource'],vocation:['month','output','resource'],'job-change':['month','power','output'],learning:['month','resource','output'],talent:['month','output','resource'],leadership:['month','power','peer'],
 personality:['day','peer','resource'],purpose:['day','resource','output'],boundaries:['day','peer','power'],'turning-points':['year','power','output'],abroad:['year','output','resource'],'later-life':['hour','resource','wealth'],annual:['day','wealth','power'],decade:['year','output','resource'],lifetime:['hour','resource','power']
};
const PRACTICE={
 soulmate:'先观察对方是否能以行动兑现承诺；若价值观不合，不应因为某个流年而忽略现实差异。',
 attraction:'留意别人对你的回应是否来自真实兴趣，而不只是礼貌。将主动表达和尊重对方空间结合起来。',
 marriage:'婚姻不仅是一段感情，也是长期共同决策。对财务、家庭边界与照顾责任的共识比日期更重要。',
 breakups:'如果同样的争执再次出现，先暂停、描述事实、确认需求，再决定是否继续沟通。若关系不安全，优先保护自己。',
 reconnection:'将想念与复合条件分开。即使出现传统的合象，也不能替对方作决定或保证重新联系。',
 'next-love':'选择能够长期参与的社交场景，让关系自然发展；不必为了抓住所谓的好时机而勉强交往。',
 partner:'双方分别说明自己感到被尊重的方式，然后约定一个具体的沟通习惯。',
 couple:'安排一次关于家庭预算、个人空间及责任分配的对话，将约定写下来并定期调整。',
 crush:'用清楚但不施压的表达确认是否有相互兴趣。拒绝、沉默或不回应都应受到尊重。',
 friends:'维系友谊需要双方的时间与意愿；遇到失衡时先沟通，而非依据命盘切断关系。',
 family:'了解每个人实际需要的支持，不将父母的期待或孩子的表现视为命盘注定的责任。',
 'business-partner':'先以小项目验证合作，建立书面合同及财务记录。命盘不能代替商业尽调。',
 'two-lives':'允许两人处在不同的发展阶段，区分个人目标与共同承诺，并定期商量下一步。',
 'wealth-flow':'先保护基本生活和应急资金，再比较不同机会的成本与风险，不把财星视为盈利保证。',
 success:'建立可衡量的成果标准。记录哪些努力带来真实进展，而不只看外部评价。',
 entrepreneur:'先验证客户付费意愿与单位成本。传统象征不构成投资或经营收益预测。',
 saving:'设置固定储蓄与支出上限；当收入变化时先调整预算，而不是借钱追求所谓的财运。',
 independence:'将独立所需的现金流与住房、医疗及家庭责任放在同一计划中评估。',
 vocation:'用短期项目测试不同工作环境，比较实际能力、兴趣、收入与发展空间。',
 'job-change':'准备履历、岗位研究与生活储备；在获得真实机会之前不把流年当作离职指令。',
 learning:'用实际测验与复习记录发现弱点，不将考试成败归因于命盘。',
 talent:'将感兴趣的能力转化为可展示的作品或任务，用持续反馈决定下一步。',
 leadership:'给团队清楚的目标、责任及反馈渠道，避免把控制等同于领导力。',
 personality:'将命理描述作为自我观察的问题，而非固定标签。允许自己的行为随着环境改变。',
 purpose:'每月选择一项与个人价值一致的小行动，记录它是否真的带来意义。',
 boundaries:'当要求超出能力时，用明确的时间和资源限制回应，而不是因愧疚勉强承诺。',
 'turning-points':'先寻找可以低成本尝试的步骤，再判断是否需要承担不可逆的变化。',
 abroad:'核实签证、住房、工作权利与安全支持；命理不能提供法律或移民结论。',
 'later-life':'把长期财务、健康习惯、关系及兴趣一起规划，不把运势理解为寿命或疾病预测。',
 annual:'将十二个月的象征转为提醒清单，并按实际进展修正，不为等待所谓吉日而拖延重要行动。',
 decade:'为不同阶段设置可调整的目标，每年检视真实机会、资源和个人愿望。',
 lifetime:'关注每一阶段的自主选择与生活质量；大运并不规定你必须发生什么。'
};
// Paid-only topic-specific comparison using actual visible ten-god counts.
const DECISIONS={"soulmate":["自主与尊重","观察对方能否尊重你的独立决定和不同意见。"],"attraction":["表达与回应","比较真实表达与为了迎合而改变自己时得到的回应。"],"marriage":["长期承诺","把婚姻期待拆成家务、财务、责任与各自的空间。"],"breakups":["冲突模式","回顾争执中先表达、回避、承担或寻求支持的做法及其后果。"],"reconnection":["修复条件","分辨自己怀念的是信任、熟悉感还是共同目标，确认旧问题是否实际改变。"],"next-love":["相遇场景","选择愿意持续参与的活动，不把社交成功等同于找到伴侣。"],"partner":["双向需求","各自说明希望获得的支持及实际能够提供的支持。"],"couple":["共同生活","比较双方处理家务、金钱和家庭承诺的方式。"],"crush":["真实意愿","观察对方是否主动开启交流，能否自在地接受或拒绝邀请。"],"friends":["互惠与空间","观察彼此是否兑现约定，同时允许对方有独立生活。"],"family":["支持与自主","将照顾家人的责任和各自的选择权分开讨论。"],"business-partner":["合作分工","把决策、现金流、执行及责任的期待落实到书面约定。"],"two-lives":["共同目标","分别整理共同目标与个人目标，保留各自的发展空间。"],"wealth-flow":["收入结构","比较稳定收入、可重复交付的能力与必要开支。"],"success":["成长标准","区分能力积累、外部认可和收入，为每个阶段选择可检验的成果。"],"entrepreneur":["需求验证","区分提出想法和获得真实付款的能力，以小规模实验验证产品。"],"saving":["支出触发点","比较固定、突发、社交与情绪消费，找出最需要处理的缺口。"],"independence":["独立条件","计算稳定收入和必要开支的差额，整理搬家或转职前的准备。"],"vocation":["工作环境","比较独立执行、对外表达、管理与研究的真实体验。"],"job-change":["转换准备","将不满分为岗位本身、工作环境和技能缺口，用求职反馈验证。"],"learning":["学习方法","比较理解、记忆、应用与获取反馈的效果。"],"talent":["能力组合","回顾可以持续投入的任务，通过作品而非评价验证能力。"],"leadership":["团队权责","比较决定方向、协调资源、执行和支持成员的方式。"],"personality":["内外需求","记录不同情境下的感受，区分长期价值和短期适应。"],"purpose":["价值排序","区分个人认可的目标和外界期待，选一项值得投入的活动。"],"boundaries":["责任范围","区分主动选择的帮助和迫于压力承担的责任。"],"turning-points":["选择的可逆性","区分可以小规模尝试的行动和无法轻易撤回的决定。"],"abroad":["支持网络","比较语言、合法居留、生活资源与实际支持网络。"],"later-life":["长期稳定","把关系、财务和持续学习放入同一规划。"],"annual":["年度优先级","将流年天干、地支与十二节月的不同主题转化为检查事项。"],"decade":["长短周期","区分逐年变化与十年大运，按真实资源调整长期目标。"],"lifetime":["阶段选择","比较各阶段传统十神的主题，不将运势与必然事件混同。"]};
function decisionLens(id,f,b,targets){
 const counts=f.tenGods.groups,ranked=targets.slice().sort((a,b)=>counts[b]-counts[a]),first=ranked[0],last=ranked.at(-1);
 let contrast=counts[first]===counts[last]?'本题关注的十神计数相同（各'+counts[first]+'处），可分别观察'+ranked.map(k=>Z.GROUP_LENS[k]).join('、')+'。':'本题关注的十神中，'+Z.G[first]+'出现'+counts[first]+'处，而'+Z.G[last]+'出现'+counts[last]+'处。先观察'+Z.GROUP_LENS[first]+'，同时检视'+Z.GROUP_LENS[last]+'。这只是命盘可见符号的对照，不代表实际能力的强弱。';
 if(b&&Z.pairIds.has(id)){const other=b.tenGods.groups,k=ranked.slice().sort((x,y)=>Math.abs(counts[y]-other[y])-Math.abs(counts[x]-other[x]))[0];contrast+='双方'+Z.G[k]+'计数分别为'+counts[k]+'与'+other[k]+'，可围绕'+Z.GROUP_LENS[k]+'各举一个真实生活的例子。';}
 return DECISIONS[id][0]+'：'+contrast+DECISIONS[id][1];
}
function analysis(id,f,b){
 const [pos,...targets]=FOCUS[id],t=f.tenGods,chart=f._chart,p=chart[pos]||chart.day,stem=Z.STEM[f.dayMaster.stem],god=pos==='month'?t.monthBranchGod:pos==='hour'?(chart.hour?tenGod(f.dayMaster.stem,chart.hour.s):t.dayBranchGod):pos==='year'?tenGod(f.dayMaster.stem,chart.year.s):t.dayBranchGod,g=Z.group(god);
 const targetText=targets.map(x=>Z.G[x]).join('、');
 const relation=f.relations.find(r=>r.positions?.includes(chart[pos]?pos:'day'));
 const rel=relation?.type||'none';
 let text='本章以'+(chart[pos]?{year:'年柱',month:'月柱',day:'日柱',hour:'时柱'}[pos]:'日柱（出生时刻未知）')+Z.pillar(p)+'为观察位置。'+Z.GOD[god]+'的传统象征提醒我们：'+Z.GOD_LENS[god]+'。本题特别关注'+targetText+'；其中'+targets.map(k=>Z.G[k]+'出现'+t.groups[k]+'次').join('，')+'。这是显性十神的统计，不能直接判定吉凶或个人能力。';
 text+='\n\n'+(Z.REL_LENS[rel]||Z.REL_LENS.none)+'结合日主'+stem+'的意象，'+Z.STEM_LENS[f.dayMaster.stem]+'。'+PRACTICE[id];
 if(id==='soulmate'||id==='marriage'||id==='next-love'){const sp=f.spouse;text+='\n\n'+(sp?'传统配偶星在命盘中的显性位置有'+sp.visibleCount+'处。'+(sp.hiddenOnly?'相关象征主要出现在藏干中。':'可把配偶星和日支一起作为自我观察的线索。'):'未选择传统计算所需的性别，因此不判断配偶星。')+'配偶星不能告诉我们具体是谁或保证婚姻发生。';}
 if(b&&Z.pairIds.has(id)){const rev=tenGod(b.dayMaster.stem,f.dayMaster.stem),r=branchPair(chart.day.b,b._chart.day.b)||'none';text+='\n\n对方视角的十神为'+Z.GOD[rev]+'，与自己的视角并不一定相同。两人日支为'+Z.BRANCH[chart.day.b]+'与'+Z.BRANCH[b._chart.day.b]+'，传统关系为'+(Z.REL[r]||Z.REL.none)+'。'+(Z.REL_LENS[r]||Z.REL_LENS.none)+'从两边的观点讨论实际感受，才能知道是否需要调整。';}
 text+='\n\n'+decisionLens(id,f,b,targets);
 return {text,evidence:Z.pillar(p)+' · '+Z.GOD[god]+' · '+targetText,targets,g};
}
function flow(id,f,b,targets){
 const score=y=>(targets.includes(Z.group(y.stemGod))?2:0)+(targets.includes(Z.group(y.branchGod))?1:0)+(y.hits.some(h=>h.pos==='day')?1:0);
 const yrs=id==='decade'||id==='lifetime'||id==='two-lives'?f.annual:f.annual.slice().sort((a,b)=>score(b)-score(a)||a.year-b.year).slice(0,4).sort((a,b)=>a.year-b.year);
 const row=y=>Z.evidenceYear(y)+'：'+Z.YEAR_LENS[Z.group(y.stemGod)]+'。'+(y.hits.some(h=>h.type==='clash')?'本命与流年有冲的象征，可检查已有安排是否需要调整。':'');
 let body='以下阶段依据本题相关十神和本命地支的互动列出，目的是帮助规划与反思，不是事件发生概率。\n'+yrs.map(row).join('\n');
 if(id==='annual'||id==='next-love'||id==='attraction'||id==='saving'||id==='crush'){const ms=id==='annual'?f.monthly:f.monthly.slice().sort((a,b)=>score(b)-score(a)||a.index-b.index).slice(0,4).sort((a,b)=>a.index-b.index);body+='\n\n节月观察（按节气而非公历月初划分）：\n'+ms.map(m=>Z.pillar(m.pillar)+'月 · '+Z.G[Z.group(m.stemGod)]+'：'+Z.YEAR_LENS[Z.group(m.stemGod)]+'。').join('\n');}
 if(['marriage','success','lifetime','decade','later-life','two-lives'].includes(id)){body+='\n\n'+(f.daeun?'大运阶段（传统十年周期）：\n'+f.daeun.slice(0,8).map(d=>d.fromYear+'–'+d.toYear+' · '+Z.pillar(d.pillar)+' · '+Z.G[Z.group(d.stemGod)]+'：'+Z.YEAR_LENS[Z.group(d.stemGod)]+'。').join('\n'):'未提供传统起运所需资料，因此不推算大运。可先参考上面的流年主题。');}
 if(b&&Z.pairIds.has(id))body+='\n\n两人流年对照：\n'+f.annual.slice(0,5).map((y,i)=>y.year+'年：你的主题为'+Z.G[Z.group(y.stemGod)]+'，对方为'+Z.G[Z.group(b.annual[i].stemGod)]+'。'+(Z.group(y.stemGod)===Z.group(b.annual[i].stemGod)?'可以尝试讨论共同关注的事情。':'适合分别说明各自的需求。')).join('\n');
 return body;
}
function library(locale){
 const PAID=Object.fromEntries(Object.keys(TOPICS).map(id=>[id,(f,b)=>{
  if(Z.pairIds.has(id)&&!b)return [];
  const a=analysis(id,f,b),titles=lockedTitles(id),[title,lens,reflect,,exercise]=TOPICS[id];
  return localizeReading([s(titles[0],a.text,a.evidence),s(titles[1],flow(id,f,b,a.targets),'2027–2036 · 流年十神与合冲'),s(titles[2],'关于'+title+'，你可以先从一个具体情境开始：'+reflect+'。\n\n'+exercise+'\n\n'+PRACTICE[id]+'\n\n本命较多的十神组为'+Z.G[f.tenGods.dominantGroup]+'，可把'+Z.GROUP_LENS[f.tenGods.dominantGroup]+'作为记录行动结果的角度。一个月后重新检视计划是否改善了实际生活，而不是检验某个预言是否应验。','行动建议 · '+Z.G[a.g])],locale);
 }]));
 return {PAID,TOPIC_TIP:Object.fromEntries(Object.entries(TOPICS).map(([k,x])=>[k,localize(x[4],locale)])),crossReference:title=>localize('相关命理说明已在「'+title+'」中展开。针对本题，',locale)};
}
export const HANS=library('zh-Hans'),HANT=library('zh-Hant');
