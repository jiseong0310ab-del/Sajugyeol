/* Public EN/JA editorial reflections. No premium chapters, checkout or birth data transport.
 * The four notes and twelve seasonal prompts are generated locally from the calculated
 * chart. The Ding-Wei seasonal year runs roughly Feb 2027–Feb 2028, not Jan–Dec 2027.
 */
(()=>{
'use strict';
const STEMS=['甲','乙','丙','丁','戊','己','庚','辛','壬','癸'];
const BRANCHES=['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'];
const ROOTS=[9,5,0,1,4,2,3,5,6,7,4,8];
const MONTH_EN=['Feb 2027','Mar 2027','Apr 2027','May 2027','Jun 2027','Jul 2027','Aug 2027','Sep 2027','Oct 2027','Nov 2027','Dec 2027','Jan 2028'];
const MONTH_JA=['2027年2月','2027年3月','2027年4月','2027年5月','2027年6月','2027年7月','2027年8月','2027年9月','2027年10月','2027年11月','2027年12月','2028年1月'];
const NOTES={
 en:{
  intro:'Four original reflections drawn from your chart. These are cultural prompts, not observations of events that have happened to you.',
  titles:['I · A role people may see','II · The conversation left unfinished','III · What deserves your attention','IV · A letter to your future self'],
  relations:{harmony:'a traditional six-harmony',clash:'a traditional six-clash',same:'the same earthly branch',neutral:'neither a simple six-harmony nor six-clash'},
  scene:[
   'Picture a meeting where everyone expects an immediate answer. Which part of the decision needs a little more time?',
   'Imagine a friend asks for a favour you cannot easily give. What would a clear, kind boundary sound like?',
   'A plan looks elegant on paper but requires a small first action. What could you test before committing?',
   'Someone describes your intentions differently from how you experienced them. Which question could replace an assumption?'
  ],
  element:'In this limited count of visible stems and principal hidden stems, {strong} appears {high} times and {quiet} appears {low} times. That does not prove a strength, weakness or missing trait.',
  monthlyTitle:'The twelve seasonal months · 2027 丁未',
  monthlyIntro:'These are the traditional solar-term months, beginning near Ipchun in early February 2027 and ending near early February 2028. January 2027 belongs to the preceding seasonal year. Exact boundaries depend on the birthplace time zone; the labels below are approximate, not Gregorian-month forecasts.',
  monthScene:[
   'Make the first step of a project small enough to revise.',
   'Ask which relationship needs a clearer expectation rather than more guesses.',
   'Compare what you promised with what you realistically have time to deliver.',
   'Write down what makes an opportunity worth the trade-off.',
   'Choose one routine to protect when your schedule becomes crowded.',
   'Give a difficult conversation a concrete question rather than a verdict.',
   'Check whether a choice is yours or merely the loudest request in the room.',
   'Separate an exciting idea from evidence that it will work.',
   'Review a boundary before resentment has a chance to accumulate.',
   'Choose what to finish before choosing what to begin.',
   'Give an overlooked effort the credit and attention it needs.',
   'Look back at what you learned, not at what a symbol was supposed to predict.'
  ],
  monthRelation:{
   harmony:'Its branch makes a traditional six-harmony with your day branch.',
   clash:'Its branch makes a traditional six-clash with your day branch.',
   same:'Its branch matches your day branch.',
   neutral:'There is no simple six-harmony or six-clash with your day branch.'
  }
 },
 ja:{
  intro:'命式の組み合わせから書き下ろした四つの短い手紙です。過去に起きた出来事を言い当てるものではなく、伝統文化を手がかりに考えるための文章です。',
  titles:['一 · 人前で担う役割','二 · 言いそびれた言葉','三 · 何を大切にするか','四 · 未来の自分への手紙'],
  relations:{harmony:'六合',clash:'六冲',same:'同じ地支',neutral:'代表的な六合・六冲のいずれでもない組み合わせ'},
  scene:[
   '会議で今すぐ答えを求められる場面を想像してください。どこに考える時間が必要でしょうか。',
   '頼みを引き受けられないとき、相手を尊重しながら境界を伝えるにはどう言えばよいでしょうか。',
   '計画が整っていても、実際に試すまでは分からないことがあります。最初の小さな一歩は何でしょうか。',
   '自分の意図が相手に違って伝わったとき、思い込みを質問に変えると何が変わるでしょうか。'
  ],
  element:'天干と各地支の本気を数える簡易な方法では、{strong}が{high}回、{quiet}が{low}回現れます。能力の優劣や欠点を示す数値ではありません。',
  monthlyTitle:'二〇二七年・丁未の十二の節月',
  monthlyIntro:'立春のある2027年2月頃から2028年2月頃までの節月を扱います。2027年1月は前年の節年に属します。各月の始まりは暦と出生地の時差で異なるため、以下はおおよその表示であり、出来事の予言ではありません。',
  monthScene:[
   '最初の一歩は、後から修正できる小ささにしてみましょう。',
   '人間関係では、推測を重ねるより期待を言葉で確かめましょう。',
   '引き受けた約束と、使える時間を並べて見直しましょう。',
   '新しい機会を選ぶ条件と、引き換えにするものを書き出しましょう。',
   '忙しいときほど守りたい日々の習慣を一つ決めましょう。',
   '難しい会話には、決めつけより具体的な質問を用意しましょう。',
   'その決断が自分の望みか、周囲の強い声に押されたものか考えましょう。',
   '魅力的なアイデアと、確かめられた根拠を区別しましょう。',
   '不満が積もる前に、引き受ける範囲を確かめましょう。',
   '新しいことを始める前に、今ある一つを終わらせましょう。',
   '見過ごしていた努力に、自分なりの評価を与えましょう。',
   '記号が示した未来ではなく、実際に学んだことを振り返りましょう。'
  ],
  monthRelation:{
   harmony:'その地支は日支と六合の関係です。',
   clash:'その地支は日支と六冲の関係です。',
   same:'その地支は日支と同じです。',
   neutral:'日支との間に代表的な六合・六冲はありません。'
  }
 }
};
function build(chart,locale){
 if(!['en','ja'].includes(locale))throw Error('INVALID_LOCALE');
 if(!chart||!chart.day||!chart.month||!chart.year)throw Error('INVALID_CHART');
 const core=window.SajuGlobal,t=core&&core.LABELS&&core.LABELS[locale],msg=NOTES[locale];
 if(!t||typeof core.tenGod!=='function'||typeof core.relation!=='function')throw Error('MISSING_CALCULATOR');
 const valid=p=>p&&Number.isInteger(p.s)&&p.s>=0&&p.s<10&&Number.isInteger(p.b)&&p.b>=0&&p.b<12;
 if(!valid(chart.day)||!valid(chart.month)||!valid(chart.year)||(chart.hour&&!valid(chart.hour)))throw Error('INVALID_CHART');
 const h=chart.day.s,day=STEMS[h]+BRANCHES[chart.day.b],month=STEMS[chart.month.s]+BRANCHES[chart.month.b];
 const outer=t.gods[core.tenGod(h,chart.month.s)],root=t.gods[core.tenGod(h,ROOTS[chart.day.b])];
 const yr=t.gods[core.tenGod(h,3)],rel=core.relation(chart.month.b,chart.day.b);
 const yearRel=core.relation(chart.day.b,7),mode=locale==='ja';
 const available=[chart.year,chart.month,chart.day,chart.hour].filter(Boolean);
 const counts=[0,0,0,0,0];
 for(const p of available){counts[Math.floor(p.s/2)]++;counts[Math.floor(ROOTS[p.b]/2)]++;}
 const ranked=counts.map((n,i)=>({n,i})).sort((a,b)=>b.n-a.n||a.i-b.i);
 const high=ranked[0],low=ranked[ranked.length-1];
 const highest=t.elements[high.i*2],lowest=t.elements[low.i*2];
 const elementNote=msg.element.replace('{strong}',highest).replace('{high}',String(high.n)).replace('{quiet}',lowest).replace('{low}',String(low.n));
 const stories=mode?[
  {title:msg.titles[0],paragraphs:[`月柱${month}の天干は日干${STEMS[h]}から見ると「${outer}」。社会で求められる役割を考えるための一つの象徴です。`,`一方、日柱${day}の地支の本気は「${root}」。外に見せる態度と内側の基準が違うなら、何を言葉にしたいでしょうか。`]},
  {title:msg.titles[1],paragraphs:[`月支${BRANCHES[chart.month.b]}と日支${BRANCHES[chart.day.b]}は、伝統的な分類では「${msg.relations[rel]}」です。それだけで誰かとの相性や出来事を決めつけることはできません。`,msg.scene[chart.day.b%4]]},
  {title:msg.titles[2],paragraphs:[elementNote,`今の自分に足りないものを探すより、既に使っている力と休ませたい習慣を一つずつ挙げてみてください。出生時刻が不明な場合は時柱を数えていません。`]},
  {title:msg.titles[3],paragraphs:[`2027年の丁未の丁は、日干${STEMS[h]}から見ると「${yr}」。未と日支${BRANCHES[chart.day.b]}は「${msg.relations[yearRel]}」です。`,`これは幸運や不運を宣告するものではありません。2027年の終わりに「自分で決めてよかった」と思える選択を一つ想像してみましょう。`]}
 ]:[
  {title:msg.titles[0],paragraphs:[`The month pillar ${month} is read as ${outer} relative to your Day Master ${STEMS[h]}. In Saju, it is a lens for thinking about social expectations, not a finding about your actual career.`,`The principal hidden stem of the day branch in ${day} corresponds to ${root}. If a public role and a private priority disagree, which one deserves a clearer explanation?`]},
  {title:msg.titles[1],paragraphs:[`The month branch ${BRANCHES[chart.month.b]} and day branch ${BRANCHES[chart.day.b]} form ${msg.relations[rel]} in this traditional classification. A symbol alone cannot establish what another person thinks or whether a relationship will succeed.`,msg.scene[chart.day.b%4]]},
  {title:msg.titles[2],paragraphs:[elementNote,`Instead of treating a low count as a deficiency, name one habit that serves you and one you would like to change. An unknown birth hour is not counted or guessed.`]},
  {title:msg.titles[3],paragraphs:[`The 丁 stem of the 2027 丁未 year is read as ${yr} relative to your Day Master ${STEMS[h]}. Its 未 branch has ${msg.relations[yearRel]} with your day branch ${BRANCHES[chart.day.b]}.`,`This does not announce good or bad fortune. Imagine one decision that you would be glad to have made by the end of the year, and choose a small first step.`]}
 ];
 const months=Array.from({length:12},(_,i)=>{
  const stem=(8+i)%10,branch=(2+i)%12,relation=core.relation(chart.day.b,branch);
  const sign=STEMS[stem]+BRANCHES[branch],monthlyGod=t.gods[core.tenGod(h,stem)];
  return mode?{
   title:`${MONTH_JA[i]}頃 · ${sign}`,
   detail:`${sign}の天干は日干${STEMS[h]}から見て「${monthlyGod}」。${msg.monthRelation[relation]} ${msg.monthScene[i]}`
  }:{
   title:`Around ${MONTH_EN[i]} · ${sign}`,
   detail:`The stem of ${sign} corresponds to ${monthlyGod} relative to your Day Master ${STEMS[h]}. ${msg.monthRelation[relation]} ${msg.monthScene[i]}`
  };
 });
 return {intro:msg.intro,stories,monthlyTitle:msg.monthlyTitle,monthlyIntro:msg.monthlyIntro,months};
}
window.SajuGlobalEditorial={build};
})();
