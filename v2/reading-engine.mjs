// Free reading assembly (public). Paid sections are assembled server-side in server-v2/premium-engine.mjs.
import {chartFacts} from './saju-core.mjs';
import * as KO from './content/ko/free.mjs';
import * as EN from './content/en/free.mjs';
import * as JA from './content/ja/free.mjs';
import {categories} from './catalog.mjs';
const COLLECTION_OF=Object.fromEntries(categories.flatMap(c=>c.questions.map(q=>[q.id,c.id])));

const LIBRARIES={ko:KO,en:EN,ja:JA};
export const supportsLocale=locale=>Boolean(LIBRARIES[locale]);

// chartFacts + a hidden reference to the pillars (non-enumerable, so facts stay JSON-clean).
export function factsFor(chart,terms=null){
 const facts=chartFacts(chart,{sex:chart?.meta?.sex??null,birthYear:chart?.meta?.birthYear,startYears:chart?.meta?.startYears??null,terms});
 Object.defineProperty(facts,'_chart',{value:{year:chart.year,month:chart.month,day:chart.day,hour:chart.hour||null},enumerable:false});
 return facts;
}

// → {locale, topic, collection, opening, portraits:[{title,body,evidence}] (day-pillar story; partner second), headline, sections:[{title,body,evidence}], teaser:{title,body,evidence}, locked:[title]} or null
export function freeReading({topic,a,b=null,locale='ko',terms=null}){
 const build=LIBRARIES[locale]?.FREE?.[topic];
 if(!build||!a)return null;
 const fa=factsFor(a,terms),out=build(fa,b?factsFor(b,terms):null);
 if(!out)return null;
 const collection=COLLECTION_OF[topic];
 const lib=LIBRARIES[locale],portraits=[lib.portrait?.(a.day,false),b?lib.portrait?.(b.day,true):null].filter(Boolean);
 return {locale,topic,collection,opening:lib.opening(fa,collection),portraits,...out};
}
