/* SAJU MILSEO international premium manuscript reader.
 * Client-side presentation only: this module NEVER fetches manuscripts, stores keys,
 * unlocks content, or initiates payment. Callers: the owner review page (preview:true)
 * and global-checkout.js after the server verified a Gumroad license (purchased:true).
 */
(()=>{
'use strict';
const MESSAGES={
 en:{
  review:'PRIVATE MANUSCRIPT REVIEW',chapters:'Chapters',all:'Show all chapters',single:'Read one chapter',
  copy:'Copy manuscript',copied:'Copied',copyFailed:'Copy unavailable',
  print:'Print / Save PDF',answers:'Questions answered in this reading',
  complete:'Complete manuscript',known:'Recorded pillars',unavailable:'Not for sale · Owner preview only',
  purchasedTag:'YOUR SAJU MILSEO READING',purchasedMeta:'One-time purchase · license verified',
  disclaimer:'Traditional Korean Saju is symbolic cultural interpretation, not scientific diagnosis or a guarantee of life events.'
 },
 ja:{
  review:'非公開・原稿確認',chapters:'目次',all:'全章を表示',single:'一章ずつ読む',
  copy:'本文をコピー',copied:'コピーしました',copyFailed:'コピーできませんでした',
  print:'印刷・PDF保存',answers:'この鑑定文で考える問い',
  complete:'鑑定原稿の全文',known:'確認できた柱',unavailable:'販売前・管理者のみ閲覧可能',
  purchasedTag:'あなたの四柱密書 鑑定書',purchasedMeta:'一回購入 · ライセンス確認済み',
  disclaimer:'韓国式四柱（サジュ）は文化的・象徴的な読み解きです。科学的な診断や将来の出来事の保証ではありません。'
 }
};
const element=(tag,cls,content)=>{
 const node=document.createElement(tag);
 if(cls)node.className=cls;
 if(content!==undefined)node.textContent=String(content);
 return node;
};
function validate(data){
 const expected=data?.kind==='international-personal'?17:data?.kind==='international-compatibility'?16:0;
 if(!expected||!MESSAGES[data.locale]||(data.preview!==true&&data.purchased!==true)||
  !Array.isArray(data.sections)||data.sections.length!==expected||
  !data.sections.every(s=>typeof s?.title==='string'&&s.title.trim()&&
                            typeof s?.text==='string'&&s.text.trim()))throw Error('INVALID_MANUSCRIPT');
 if(data.quickAnswers!==undefined&&(!Array.isArray(data.quickAnswers)||
   !data.quickAnswers.every(q=>typeof q?.question==='string'&&typeof q?.answer==='string')))throw Error('INVALID_ANSWERS');
 return {locale:data.locale,expected};
}
function plainText(data){
 validate(data);
 return [
  data.title||'Saju Milseo',
  data.subtitle||'',
  ...(data.quickAnswers?.flatMap(q=>[q.question,q.answer])||[]),
  ...data.sections.flatMap(s=>[s.title,s.text]),
  data.disclaimer||''
 ].filter(Boolean).join('\n\n');
}
function render(data,target){
 const {locale,expected}=validate(data);
 if(!target||typeof target.replaceChildren!=='function')throw Error('INVALID_TARGET');
 const t=MESSAGES[locale];
 target.replaceChildren();
 target.setAttribute('lang',locale);
 target.classList.add('premium-reader');
 const cover=element('header','premium-cover');
 const purchased=data.purchased===true&&data.preview!==true;
 const eyebrow=element('p','premium-overline',purchased?t.purchasedTag:t.review);
 const name=element('h3','premium-cover-title',data.title||t.complete);
 const subtitle=element('p','premium-cover-subtitle',data.subtitle||'');
 const meta=element('div','premium-cover-meta');
 meta.append(element('span','',expected+' '+t.chapters));
 if(Number.isInteger(data.methodology?.knownPillars)){
  meta.append(element('span','',t.known+': '+data.methodology.knownPillars+'/4'));
 }
 meta.append(element('span','',purchased?t.purchasedMeta:t.unavailable));
 cover.append(eyebrow,name,subtitle,meta);
 target.append(cover);
 if(data.quickAnswers?.length){
  const qa=element('section','premium-answers');
  qa.append(element('h4','',t.answers));
  const items=element('div','premium-answer-grid');
  for(const q of data.quickAnswers){
   const item=element('div','premium-answer');
   item.append(element('h5','',q.question),element('p','',q.answer));
   items.append(item);
  }
  qa.append(items);target.append(qa);
 }
 const controls=element('div','premium-reader-controls');
 const toggle=element('button','premium-reader-action',t.all);toggle.type='button';
 toggle.setAttribute('aria-pressed','false');
 const copy=element('button','premium-reader-action',t.copy);copy.type='button';
 const print=element('button','premium-reader-action',t.print);print.type='button';
 controls.append(toggle,copy,print);target.append(controls);
 const layout=element('div','premium-reader-layout');
 const nav=element('nav','premium-reader-nav');
 nav.setAttribute('aria-label',t.chapters);
 nav.append(element('h4','premium-toc-heading',t.chapters));
 const toc=element('ol','premium-reader-toc');
 const main=element('div','premium-reader-chapters');
 const chapterButtons=[],chapterPanels=[];
 let showAll=false,selected=0;
 for(const [i,section] of data.sections.entries()){
  const li=element('li','');
  const button=element('button','premium-toc-button',section.title);
  button.type='button';
  button.setAttribute('aria-current',i===0?'true':'false');
  button.addEventListener('click',()=>{
   showAll=false;selected=i;sync();
   chapterPanels[i].scrollIntoView({block:'start',behavior:'smooth'});
  });
  chapterButtons.push(button);li.append(button);toc.append(li);
  const article=element('section','premium-chapter');
  article.setAttribute('aria-label',section.title);
  const index=element('span','premium-chapter-number',String(i+1).padStart(2,'0')+' / '+expected);
  const title=element('h4','premium-chapter-title',section.title);
  const prose=element('div','premium-chapter-prose');
  for(const text of section.text.split(/\n\s*\n/).filter(Boolean)){
   prose.append(element('p','',text));
  }
  article.append(index,title,prose);main.append(article);chapterPanels.push(article);
 }
 nav.append(toc);layout.append(nav,main);target.append(layout);
 const note=element('p','premium-reader-disclaimer',data.disclaimer||t.disclaimer);
 target.append(note);
 function sync(){
  toggle.textContent=showAll?t.single:t.all;
  toggle.setAttribute('aria-pressed',showAll?'true':'false');
  for(let i=0;i<chapterPanels.length;i++){
   chapterPanels[i].hidden=!showAll&&i!==selected;
   chapterButtons[i].setAttribute('aria-current',!showAll&&i===selected?'true':'false');
  }
 }
 toggle.addEventListener('click',()=>{
  showAll=!showAll;sync();
 });
 copy.addEventListener('click',async()=>{
  try{
   if(!navigator.clipboard?.writeText)throw Error('UNAVAILABLE');
   await navigator.clipboard.writeText(plainText(data));
   copy.textContent=t.copied;
  }catch{copy.textContent=t.copyFailed;}
 });
 print.addEventListener('click',()=>window.print());
 sync();
 return {select:i=>{
  if(!Number.isInteger(i)||i<0||i>=expected)throw Error('INVALID_CHAPTER');
  showAll=false;selected=i;sync();
 },showAll:()=>{showAll=true;sync();},clear:()=>target.replaceChildren()};
}
window.SajuPremiumReader={validate,plainText,render};
})();