// Paid collection assembly (server-only; excluded from public assets).
// A purchase unlocks one collection: every topic in it, for the submitted chart(s).
import {freeReading,factsFor} from '../v2/reading-engine.mjs';
import {findCategory} from '../v2/catalog.mjs';
import * as KO from './content/ko/paid.mjs';
import * as EN from './content/en/paid.mjs';
import * as JA from './content/ja/paid.mjs';

const PAID_LIBRARIES={ko:KO,en:EN,ja:JA};
export const supportsPaidLocale=locale=>Boolean(PAID_LIBRARIES[locale]);

// → {collection, locale, topics:[{id,title,opening,headline,sections:[{title,body,evidence}]}]} or null
export function paidCollection({collection,a,b=null,locale='ko',terms=null}){
 const category=findCategory(collection),library=PAID_LIBRARIES[locale];
 if(!category||!library||!a)return null;
 if(collection==='relationships'&&!b)return null;
 const fa=factsFor(a,terms),fb=b?factsFor(b,terms):null;
 // A paragraph that already appeared in an earlier topic of this collection is replaced by a
 // cross-reference plus this topic's own tip, so a buyer never reads the same paragraph twice.
 const seen=new Map();
 const topics=category.questions.map(q=>{
  const free=freeReading({topic:q.id,a,b,locale,terms});
  if(!free)return null;
  const title=q.title[locale]||q.title.ko;
  const sections=[];
  for(const section of [...free.sections,...(library.PAID[q.id]?.(fa,fb)||[])]){
   let body=section.body;
   if(seen.has(body))body=library.crossReference(seen.get(body))+library.TOPIC_TIP[q.id];
   if(seen.has(body))continue; // the same cross-reference twice in one topic adds nothing
   seen.set(body,title);
   sections.push(body===section.body?section:{...section,body});
  }
  return {id:q.id,title,opening:free.opening,headline:free.headline,sections};
 }).filter(Boolean);
 const first=freeReading({topic:category.questions[0].id,a,b,locale,terms});
 return topics.length?{collection,locale,portraits:first?.portraits||[],topics}:null;
}
