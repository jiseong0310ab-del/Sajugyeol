import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import vm from 'node:vm';import {categories,allPass,locales,findCategory,chartKey,purchaseQuote,correctionAllowed} from '../v2/catalog.mjs';import {collectionPreview} from '../v2/collection-preview.mjs';
import {chartSnapshot,topicInsight,annualPreview} from '../v2/reading-insight.mjs';
import {DISCOVERY,searchTopics,suggestedTopics} from '../v2/discovery.mjs';
import {lunarToSolar,luckDirection,startYearsFromTerms} from '../v2/saju-core.mjs';
import {freeReading,supportsLocale} from '../v2/reading-engine.mjs';
import {freeLockedTitles,paidLockedTitles} from '../v2/free-extras.mjs';
import {isSold,soldCategories} from '../v2/catalog.mjs';
import {ADS} from '../v2/ads-config.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
class Node{
 constructor(tag){this.tagName=tag;this.children=[];this.attrs={};this.listeners={};this.dataset={};this.hidden=false;this.value='';this.textContent='';}
 append(...nodes){this.children.push(...nodes)}
 replaceChildren(...nodes){this.children=[...nodes]}
 setAttribute(k,v){this.attrs[k]=String(v);if(['value','type','id'].includes(k))this[k]=String(v)}
 addEventListener(k,fn){this.listeners[k]=fn}
 querySelector(tag){return this.children.find(x=>x.tagName===tag)}
 get childElementCount(){return this.children.length}
 scrollIntoView(){} focus(){}
 click(){this.listeners.click?.({target:this})}
}
const visible=n=>n.hidden?'':[n.textContent,...n.children.map(visible)].join(' ');
test('functional free-first flow in all locales: offer after the reading, cleared on input change',()=>{
 for(const locale of locales){
 const root=new Node('body'),nodes=new Map;for(const m of read('index.html').matchAll(/\bid="([^"]+)"/g)){const n=new Node('static');n.id=m[1];nodes.set(m[1],n);root.append(n)}
 for(const id of ['detail','result','purchase-panel','owner-panel','other-collections','edit-birth'])nodes.get(id).hidden=true;
 const find=(n,id)=>n.id===id?n:n.children.map(x=>find(x,id)).find(Boolean);
 const document={body:root,documentElement:{},getElementById:id=>nodes.get(id)||find(root,id),createElement:t=>new Node(t),createTextNode:s=>{let n=new Node('text');n.textContent=s;return n}};
 const window={scrollTo(){}};new Function('window',read('global-calendar-data.js'))(window);new Function('window','document',read('global-saju.js'))(window,undefined);
 const script=read('v2/app.mjs').replace(/^import .*;\s*$/gm,'');
 const context={document,window,location:{search:'?lang='+locale},URLSearchParams,Intl,categories,allPass,locales,findCategory,chartKey,purchaseQuote,correctionAllowed,collectionPreview,chartSnapshot,topicInsight,annualPreview,DISCOVERY,searchTopics,suggestedTopics,lunarToSolar,luckDirection,startYearsFromTerms,freeReading,supportsLocale,freeLockedTitles,paidLockedTitles,ADS,isSold,soldCategories};
 vm.runInNewContext(script,context);
 const grid=nodes.get('category-grid'),panel=nodes.get('purchase-panel');assert.equal(grid.children.length,6);const price=locale==='ko'?/9,900원/:/\$24\.99/,all=locale==='ko'?/19,900원/:/\$39\.99/;assert.doesNotMatch(visible(grid),/\$\s*\d|원/);grid.children[5].click();assert.equal(panel.hidden,true);assert.equal(panel.children.length,0);
 for(const [id,v] of Object.entries({year:'1999',month:'5',day:'24',hour:'12',minute:'0',zone:'Asia/Seoul',fold:'0'}))document.getElementById('a-'+id).value=v;
 nodes.get('questions').children[2].click();nodes.get('reading-form').listeners.submit({preventDefault(){}});assert.equal(nodes.get('result').hidden,false);assert.equal(panel.hidden,false);assert.equal(nodes.get('form-stage').hidden,true);assert.match(visible(nodes.get('result')),new RegExp(categories[5].questions[2].title[locale]));{const text=visible(nodes.get('result')),marks={ko:/심층 감정서에서 이어지는 이야기/,en:/Continued in the full reading/,ja:/詳細鑑定で続く物語/},keys={ko:/핵심 발견/,en:/Key findings/,ja:/核心の発見/};assert.match(visible(panel),marks[locale]);assert.match(text,keys[locale]);assert.ok(text.length>(locale==='en'?3000:1200),locale+' free reading is a full multi-section reading: '+text.length);}
 // The offer follows the free reading directly: the sealed page, the collection price and the complete pass.
 assert.match(visible(panel),price);assert.match(visible(panel),all);{const seal={ko:/봉인된 밀서/,en:/Sealed page/,ja:/封印された密書/};assert.match(visible(panel),seal[locale]);}
 const other=nodes.get('other-list').children[2];other.click();assert.equal(nodes.get('result').hidden,false);assert.equal(nodes.get('form-stage').hidden,true);assert.match(visible(nodes.get('result')),new RegExp(categories[2].questions[0].title[locale]));
 // A collection that is no longer sold is free in full: its panel points to the two paid readings.
 assert.match(visible(panel),{ko:/2027 신년 밀서[\s\S]*궁합 밀서/,en:/2027 reading[\s\S]*Compatibility reading/,ja:/2027年鑑定[\s\S]*相性鑑定/}[locale]);assert.match(visible(panel),price);assert.doesNotMatch(visible(panel),{ko:/봉인된 밀서/,en:/Sealed page/,ja:/封印された密書/}[locale]);
 nodes.get('edit-birth').click();assert.equal(nodes.get('form-stage').hidden,false);assert.equal(nodes.get('result').hidden,true);assert.equal(panel.hidden,true);assert.equal(panel.children.length,0);
 }
});
