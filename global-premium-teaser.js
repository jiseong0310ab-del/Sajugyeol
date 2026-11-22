/* Public, chart-aware preview of what the international 17-chapter product covers.
 * Deliberately contains no protected premium paragraphs and makes no requests itself.
 * When global sales are enabled, global-checkout.js swaps the "not available" line
 * for the Gumroad buy panel (see attach() below).
 */
(()=>{
'use strict';
const WORDS={
 en:{
  tag:'PREVIEW · COMPLETE READING UNDER EDITORIAL REVIEW',
  title:'Beyond the free chart: seven questions for a 17-chapter reading',
  subtitle:'These questions are shaped by your visible Saju chart. The complete English report is not on sale yet.',
  locked:'International checkout is not available. No card details are collected here.',
  headings:[
   'Your Day Master in context',
   'The role others may expect',
   'The pattern behind private priorities',
   'Work and decision-making',
   'Trust and relationships',
   'The 2027 丁未 seasonal lens',
   'A practical choice for the next chapter'
  ],
  questions:[
   stem=>'What does a '+stem+' Day Master symbolize when read beside the other three pillars?',
   god=>'How might the traditional '+god+' label help you question an expectation at work or home?',
   god=>'What is worth asking when your day-branch root carries the '+god+' relationship?',
   stem=>'When the '+stem+' Day Master meets pressure, which decisions deserve a clearer boundary?',
   root=>'Which conversations might benefit from looking beyond the '+root+' symbolism to actual behavior?',
   annual=>'What does the traditional '+annual+' category suggest as a question for the 2027 丁未 year—not a forecast?',
   stem=>'What small, observable action could help you test a reflection about '+stem+' without taking it as a fact?'
  ]
 },
 ja:{
  tag:'有料版の内容紹介 · 現在は原稿確認中',
  title:'無料の命式から先へ。全17章で考える七つの問い',
  subtitle:'表示中の命式を手がかりにした問いです。日本語の有料鑑定書はまだ販売していません。',
  locked:'海外向けの決済は現在利用できません。カード情報の入力は求めません。',
  headings:[
   '日干と命式全体の関係',
   '周囲から期待される役割',
   '自分の内側に残る基準',
   '仕事と判断の仕方',
   '信頼と人間関係',
   '2027年丁未の節年',
   '次の一歩を選ぶために'
  ],
  questions:[
   stem=>'日干が「'+stem+'」の場合、ほかの柱と並べると何を考えるきっかけになるでしょうか。',
   god=>'月干の十星「'+god+'」を、職場や家庭での役割を問い直す手がかりにできますか。',
   god=>'日支の本気にあたる「'+god+'」を、自分の内側の基準と照らし合わせるとどうでしょうか。',
   stem=>'「'+stem+'」の日干を出発点に、責任を引き受ける範囲をどう言葉にしますか。',
   root=>'「'+root+'」の象徴よりも、実際の行動を確かめるには何を話し合えばよいでしょうか。',
   annual=>'2027年丁未の「'+annual+'」という分類を、未来の断定ではなく問いとしてどう使いますか。',
   stem=>'「'+stem+'」についての解釈を思い込みにせず、どんな小さな行動で確かめますか。'
  ]
 }
};
function build(chart,locale){
 const t=WORDS[locale],s=window.SajuGlobal?.LABELS?.[locale];
 if(!t||!s||!chart||!Number.isInteger(chart.day?.s)||chart.day.s<0||chart.day.s>9||
  !Number.isInteger(chart.monthGod)||chart.monthGod<0||chart.monthGod>9||
  !Number.isInteger(chart.branchGod)||chart.branchGod<0||chart.branchGod>9||
  !Number.isInteger(chart.yearGod2027)||chart.yearGod2027<0||chart.yearGod2027>9)
  throw Error('INVALID_FREE_CHART');
 const args=[s.stems[chart.day.s],s.gods[chart.monthGod],s.gods[chart.branchGod],
             s.stems[chart.day.s],s.gods[chart.branchGod],s.gods[chart.yearGod2027],s.stems[chart.day.s]];
 return {tag:t.tag,title:t.title,subtitle:t.subtitle,locked:t.locked,
  questions:t.headings.map((heading,i)=>({heading,question:t.questions[i](args[i])}))};
}
function render(chart,locale,target){
 const out=build(chart,locale);
 const wrap=document.createElement('section');wrap.className='global-paid-outline';
 const eyebrow=document.createElement('p');eyebrow.className='global-eyebrow';eyebrow.textContent=out.tag;
 const title=document.createElement('h3');title.textContent=out.title;
 const subtitle=document.createElement('p');subtitle.textContent=out.subtitle;
 const list=document.createElement('ol');list.className='global-paid-outline-list';
 for(const q of out.questions){
  const li=document.createElement('li');
  const strong=document.createElement('strong');strong.textContent=q.heading;
  const p=document.createElement('p');p.textContent=q.question;
  li.append(strong,p);list.append(li);
 }
 const locked=document.createElement('p');locked.className='global-paid-unavailable';locked.textContent=out.locked;
 wrap.append(eyebrow,title,subtitle,list,locked);
 target.append(wrap);
 if(window.SajuGlobalCheckout){
  const pick=c=>c?{s:c.s,b:c.b}:null;
  window.SajuGlobalCheckout.attach({locale,kind:'personal',container:wrap,replace:locked,subtitle,eyebrow,
   getRequest:()=>({product:'personal',pillars:{year:pick(chart.year),month:pick(chart.month),day:pick(chart.day),hour:pick(chart.hour)}})});
 }
 return wrap;
}
window.SajuPremiumTeaser={build,render};
})();