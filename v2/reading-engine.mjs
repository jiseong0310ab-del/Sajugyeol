// Free reading assembly (public). Paid sections are assembled server-side in server-v2/premium-engine.mjs.
import {chartFacts} from './saju-core.mjs';
import * as KO from './content/ko/free.mjs';
import {fixJosaDeep} from './content/ko/josa-fix.mjs';
import * as EN from './content/en/free.mjs';
import * as JA from './content/ja/free.mjs';
import {HANS,HANT} from './content/zh/free.mjs';
import {categories} from './catalog.mjs';
const COLLECTION_OF=Object.fromEntries(categories.flatMap(c=>c.questions.map(q=>[q.id,c.id])));

const LIBRARIES={ko:KO,en:EN,ja:JA,'zh-Hans':HANS,'zh-Hant':HANT};
export const supportsLocale=locale=>Boolean(LIBRARIES[locale]);

// chartFacts + a hidden reference to the pillars (non-enumerable, so facts stay JSON-clean).
export function factsFor(chart,terms=null){
 const facts=chartFacts(chart,{sex:chart?.meta?.sex??null,birthYear:chart?.meta?.birthYear,startYears:chart?.meta?.startYears??null,terms});
 Object.defineProperty(facts,'_chart',{value:{year:chart.year,month:chart.month,day:chart.day,hour:chart.hour||null},enumerable:false});
 return facts;
}

// Key findings: for each chapter, its chart reference plus one plain-language line taken from that
// chapter's own text (the first sentence that does not just repeat the reference). Nothing is invented.
const sentencesOf=(body,locale)=>String(body||'').split('\n')[0].split((locale==='ja'||locale.startsWith('zh-'))?/(?<=。)/:/(?<=[.!?])\s+/).map(x=>x.trim()).filter(Boolean);
const listLike=s=>(s.match(/·/g)||[]).length>=3;
// Sentences that point to the paid reading are not findings.
const PROMO=/심층 감정서|full reading|詳細鑑定/i;
// A line read on its own must not open with a connector ("So …") or lean on a pronoun ("It …") whose
// subject is in the previous sentence.
const CONNECTOR={ko:/^(그래서|그러니|따라서|그러므로|그렇기에|그리고|또한|다만|하지만|그러나)\s*,?\s*/,en:/^(So|Thus|That is why|And|Also|But|However|Still)\s*,?\s+/,ja:/^(だから|そのため|ですから|そして|また|ただし|しかし|でも)、?/};
const DANGLING={ko:x=>/^(그것|이것|그는|그녀)/.test(x),en:x=>/^(It|Its|They|Their|Them|This|These)\b|\bwith (it|this)\b/.test(x)||(/\b(it|its|they|their|them)\b/i.test(x)&&!/\byou/i.test(x)),ja:x=>/^(それ|これ|その人)/.test(x)};
const standalone=(x,locale)=>{const c=CONNECTOR[locale];if(!c||!c.test(x))return x;const rest=x.replace(c,'');return locale==='en'?rest.charAt(0).toUpperCase()+rest.slice(1):rest;};
export function plainLine(section,locale,{year=false}={}){
 const tokens=String(section?.evidence||'').split(/[\s·:：,、/()（）—-]+/).filter(t=>t&&!/^\d+$/.test(t)&&(t.length>=2||/[\u4e00-\u9fff]/.test(t)));
 const list=sentencesOf(section?.body,locale).slice(0,5).filter(x=>!listLike(x)&&!PROMO.test(x)).map(x=>standalone(x,locale));
 const clear=x=>!DANGLING[locale]?.(x),fresh=x=>!tokens.some(t=>x.includes(t));
 if(year){const y=list.find(x=>/20\d\d/.test(x)&&clear(x));if(y)return y;}
 return list.find(x=>fresh(x)&&clear(x))||list.find(clear)||list.find(fresh)||list[0]||'';
}
function findingsOf(out,locale){
 const rows=out.sections.map(s=>({title:s.title,plain:plainLine(s,locale),evidence:s.evidence}));
 if(out.teaser?.evidence)rows.push({title:out.teaser.title,plain:plainLine(out.teaser,locale,{year:true}),evidence:out.teaser.evidence,teaser:true});
 // A chapter that only says the ten-year cycles were not calculated (no sex given) is not a finding.
 return rows.filter(r=>r.evidence&&!/대운 미계산|Luck cycles not calculated|大運は未計算/.test(r.evidence));
}

// → {locale, topic, collection, opening, portraits:[{title,body,evidence}] (day-pillar story; partner second), headline, sections:[{title,body,evidence}], teaser:{title,body,evidence}, locked:[title], findings:[{title,plain,evidence,teaser?}]} or null
export function freeReading({topic,a,b=null,locale='ko',terms=null}){
 const build=LIBRARIES[locale]?.FREE?.[topic];
 if(!build||!a)return null;
 const fa=factsFor(a,terms),out=build(fa,b?factsFor(b,terms):null);
 if(!out)return null;
 const collection=COLLECTION_OF[topic];
 const lib=LIBRARIES[locale],portraits=[lib.portrait?.(a.day,false),b?lib.portrait?.(b.day,true):null].filter(Boolean);
 const result={locale,topic,collection,opening:lib.opening(fa,collection),portraits,...out,findings:findingsOf(out,locale)};
 // Korean templates attach fixed particles to some terms; correct them to the noun's final consonant.
 return locale==='ko'?fixJosaDeep(result):result;
}
