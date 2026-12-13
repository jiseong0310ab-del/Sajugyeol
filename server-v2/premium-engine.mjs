// Paid collection assembly (server-only; excluded from public assets).
// A purchase unlocks one collection: every topic in it, for the submitted chart(s).
import {freeReading,factsFor} from '../v2/reading-engine.mjs';
import {fixJosa} from '../v2/content/ko/josa-fix.mjs';
import {koExcerptHook,koSpecificFirst} from './excerpt-hooks-ko.mjs';
import {partnerChapters} from './premium-partner-ko.mjs';
import {marriageChapters,crushChapters} from './premium-romance-ko.mjs';
import {friendChapters,familyChapters,businessChapters,twoLivesChapters} from './premium-social-ko.mjs';
import {annualChapters} from './premium-annual-ko.mjs';
import {decadeChapters,lifetimeChapters} from './premium-long-ko.mjs';
const KO_FUTURE_V3={annual:annualChapters,decade:decadeChapters,lifetime:lifetimeChapters};
const KO_RELATIONSHIPS_V3={partner:partnerChapters,couple:marriageChapters,crush:crushChapters,friends:friendChapters,family:familyChapters,'business-partner':businessChapters,'two-lives':twoLivesChapters};
import {findCategory,categories} from '../v2/catalog.mjs';
import * as KO from './content/ko/paid.mjs';
import * as EN from './content/en/paid.mjs';
import * as JA from './content/ja/paid.mjs';

import {HANS,HANT} from './content/zh/paid.mjs';
import {topicTitle,ZH_LOCALES} from '../v2/content/zh/catalog.mjs';
import {hasFreeExtras,paidLockedTitles} from '../v2/free-extras.mjs';
const PAID_LIBRARIES={ko:KO,en:EN,ja:JA,'zh-Hans':HANS,'zh-Hant':HANT};
export const supportsPaidLocale=locale=>Boolean(PAID_LIBRARIES[locale]);
const COLLECTION_OF=Object.fromEntries(categories.flatMap(c=>c.questions.map(q=>[q.id,c.id])));

// The free reading names the chapters that continue in the full reading (free.locked). The closing
// chapter carries that promised title, so every chapter named before purchase is one the buyer finds.
function paidSections(library,topic,fa,fb,locked){
 const list=[...(library.PAID[topic]?.(fa,fb)||[])];
 const last=locked?.at(-1);
 if(list.length&&last&&!list.some(s=>s.title===last))list[list.length-1]={...list[list.length-1],title:last};
 return list;
}

// Builds every topic of a collection. A paragraph that already appeared in an earlier topic is replaced
// by a cross-reference plus this topic's own tip, so a buyer never reads the same paragraph twice.
// Internal fields: paidFrom (index of the first paid section) and original (sections not cross-referenced).
function assemble({collection,a,b,locale,terms,partners=null}){
 const category=findCategory(collection),library=PAID_LIBRARIES[locale];
 if(!category||!library||!a)return null;
 if(collection==='relationships'&&!b)return null;
 const fa=factsFor(a,terms),fbDefault=b?factsFor(b,terms):null;
 const seen=new Map();
 const topics=category.questions.map(q=>{
  // Compatibility questions may each be about a different person (partners[topic]); the purchase partner is the default.
  const own=collection==='relationships'&&partners?.[q.id]?partners[q.id]:null,pb=own||b,fb=own?factsFor(own,terms):fbDefault;
  const free=freeReading({topic:q.id,a,b:pb,locale,terms});
  if(!free)return null;
  const title=ZH_LOCALES.includes(locale)?topicTitle(q.id,locale):(q.title[locale]||q.title.ko);
  const sections=[],original=new Set();let paidFrom=null;
  // Korean compatibility V3: preserve topic-specific partner and V2 for other topics/locales.
  const renderV3=locale==='ko'&&pb?KO_RELATIONSHIPS_V3[q.id]:null;
  const futureV3=locale==='ko'&&collection==='future'?KO_FUTURE_V3[q.id]:null;
  const premium=futureV3?futureV3(a,terms):renderV3?renderV3(a,pb,terms):paidSections(library,q.id,fa,fb,free.locked);
  const parts=[...free.sections.map(s=>[s,false]),...premium.map(s=>[s,true])];
  for(let [section,paid] of parts){
   if(locale==='ko'&&paid&&section.body){const fixed=fixJosa(section.body);if(fixed!==section.body)section={...section,body:fixed};}
   let body=section.body;
   const before=seen.get(body);
   if(before)body=library.crossReference(before.topic)+library.TOPIC_TIP[q.id];
   if(seen.has(body)){
    // The same cross-reference twice in one topic adds nothing, except for a chapter the free
    // reading promised: that one is always delivered, pointing to the exact earlier chapter.
    if(!(paid&&before&&free.locked?.includes(section.title)))continue;
    body=library.crossReference(before.topic+' · '+before.section)+library.TOPIC_TIP[q.id];
    if(seen.has(body))continue;
   }
   seen.set(body,{topic:title,section:section.title});
   if(paid&&paidFrom===null)paidFrom=sections.length;
   if(body===section.body)original.add(sections.length);
   sections.push(body===section.body?section:{...section,body});
  }
  const partner=own?{day:{s:own.day.s,b:own.day.b},birthYear:own.meta?.birthYear??null}:undefined;
  return {id:q.id,title,opening:free.opening,headline:free.headline,sections,...(partner?{partner}:{}),paidFrom:paidFrom??sections.length,original};
 }).filter(Boolean);
 return topics.length?{category,topics}:null;
}

// → {collection, locale, portraits, topics:[{id,title,opening,headline,sections:[{title,body,evidence}],partner?}]} or null
export function paidCollection({collection,a,b=null,locale='ko',terms=null,partners=null}){
 const built=assemble({collection,a,b,locale,terms,partners});
 if(!built)return null;
 const first=freeReading({topic:built.category.questions[0].id,a,b,locale,terms});
 return {collection,locale,portraits:first?.portraits||[],topics:built.topics.map(({paidFrom,original,...t})=>t)};
}

// The opening lines of one paid chapter of a topic, exactly as the buyer will read it: normally the first
// paid chapter that is not a cross-reference, or the next one when that chapter is too short to keep part
// of it sealed. The only paid text that leaves the server before purchase, shown with everything after
// its first sentence blurred.
const EXCERPT_LENGTH={ko:110,en:200,ja:100,'zh-Hans':100,'zh-Hant':100};
export function paidExcerpt({topic,a,b=null,locale='ko',terms=null}){
 const collection=COLLECTION_OF[topic];
 // Topics that are free in full have nothing sealed.
 if(!collection||hasFreeExtras(topic))return null;
 const built=assemble({collection,a,b:collection==='relationships'?b:null,locale,terms});
 const t=built?.topics.find(x=>x.id===topic);
 if(!t)return null;
 const split=body=>body.split('\n')[0].split((locale==='ja'||ZH_LOCALES.includes(locale))?/(?<=。)/:/(?<=[.!?])\s+/).map(x=>x.trim()).filter(Boolean);
 // Only chapters that stay paid: a chapter that opens free (free-extras.mjs) is never shown as sealed.
 // (Chinese pages have no free detail chapters yet, so there a paid chapter may also be one of those.)
 const opens=new Set(freeExtras({topic,a,b,locale,terms})?.map(s=>s.title)||[]);
 const paid=t.sections.map((s,i)=>({s,i})).filter(({s,i})=>i>=t.paidFrom&&s.body&&!opens.has(s.title));
 const own=paid.filter(({i})=>t.original.has(i)).map(x=>x.s),all=t.sections.filter((s,i)=>i>=t.paidFrom&&t.original.has(i)&&s.body);
 const chapters=own.length?own:paid.length?paid.map(x=>x.s):all;
 // Korean: show a line only this chart produces (a month, a year, a luck period), when the chapter has one.
 if(locale==='ko'){const hook=koExcerptHook(topic,chapters);if(hook)return {topic,...hook};}
 // Prefer the first chapter long enough to show its opening and still keep part of it sealed.
 const first=chapters.find(s=>s.body.includes('\n')||split(s.body).length>=3)||chapters[0];
 if(!first)return null;
 const sentences=locale==='ko'?koSpecificFirst(split(first.body)):split(first.body);
 if(!sentences.length)return null;
 // Never the whole chapter: a one-line chapter keeps at least its last sentence sealed, and a
 // one-sentence chapter shows only its first half.
 const most=Math.min(3,first.body.includes('\n')?sentences.length:sentences.length-1);
 if(most<1){const cut=Math.max(12,Math.floor(sentences[0].length*0.55));return {topic,title:first.title,lead:sentences[0].slice(0,cut).trimEnd()+'…',rest:''};}
 const picked=[];
 for(const x of sentences.slice(0,most)){picked.push(x);if(picked.join(' ').length>=EXCERPT_LENGTH[locale])break;}
 return {topic,title:first.title,lead:picked[0],rest:picked.slice(1).join((locale==='ja'||ZH_LOCALES.includes(locale))?'':' ')};
}

// The chapters of one topic that open free after the free reading (see v2/free-extras.mjs): every paid
// chapter of a topic whose collection is no longer sold; nothing for a sold collection. Built for this topic
// alone, without the collection's cross-references, so each chapter reads on its own.
// → [{title,body,evidence}] (possibly empty) or null for an unknown topic, language or chart.
export function freeExtras({topic,a,b=null,locale='ko',terms=null}){
 const collection=COLLECTION_OF[topic],library=PAID_LIBRARIES[locale];
 if(!collection||!library||!a)return null;
 if(!hasFreeExtras(topic))return [];
 const pb=collection==='relationships'?b:null;
 const free=freeReading({topic,a,b:pb,locale,terms});
 if(!free)return null;
 const fa=factsFor(a,terms),fb=pb?factsFor(pb,terms):null;
 const keep=new Set(paidLockedTitles(topic,free.locked,locale)),already=new Set(free.sections.map(s=>s.body));
 return paidSections(library,topic,fa,fb,free.locked).filter(s=>s.body&&!keep.has(s.title)&&!already.has(s.body)).map(({title,body,evidence})=>({title,body:locale==='ko'?fixJosa(body):body,evidence}));
}
