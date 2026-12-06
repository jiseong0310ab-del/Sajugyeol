import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import vm from 'node:vm';
import {SITE} from '../scripts/seo-pages.mjs';
import {categories,SOLD} from '../v2/catalog.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const html=read('zh/index.html');

import {freeReading,supportsLocale} from '../v2/reading-engine.mjs';
import {paidCollection,paidExcerpt,supportsPaidLocale} from '../server-v2/premium-engine.mjs';
import {chinesePages} from '../scripts/seo-zh.mjs';
const sample={year:{s:6,b:6},month:{s:4,b:2},day:{s:2,b:6},hour:{s:0,b:6},meta:{sex:'female',birthYear:1990,startYears:5}},partner={year:{s:4,b:4},month:{s:8,b:2},day:{s:7,b:11},hour:null,meta:{sex:null,birthYear:1988,startYears:null}};
test('both Chinese homes and 64 topic pages are generated, local and shareable',()=>{const pages=chinesePages(SITE);assert.equal(pages.size,66);for(const [path,body] of pages){assert.equal(read(path),body,path);assert.match(body,/hreflang="zh-Hans"/);assert.match(body,/hreflang="zh-Hant"/);assert.match(body,/property="og:image" content="https:[^"]+\/share\/[a-z]+\.png"/);assert.doesNotMatch(body,/href="\/en\/\?topic=/);}for(const [locale,prefix] of [['zh-Hans','zh/'],['zh-Hant','zh-tw/']]){assert.match(read(prefix+'index.html'),/id="zh-form"/);assert.match(read(prefix+'index.html'),/src="\/zh\/app.mjs"/);for(const c of categories)for(const q of c.questions){const page=read(prefix+'q/'+q.id+'/index.html');assert.ok(page.includes('lang="'+locale+'"'));assert.ok(page.includes('href="/'+prefix+'?topic='+q.id+'#zh-app"'));}}});
for(const locale of ['zh-Hans','zh-Hant'])test(locale+' free and server-only paid chapters cover all 32 topics',()=>{assert.ok(supportsLocale(locale)&&supportsPaidLocale(locale));let count=0;for(const c of categories){const b=c.id==='relationships'?partner:null;const full=paidCollection({collection:c.id,a:sample,b,locale});assert.equal(full?.locale,locale);assert.equal(full?.topics.length,c.questions.length);for(const q of c.questions){const free=freeReading({topic:q.id,a:sample,b,locale});assert.ok(free,q.id);assert.equal(free.sections.length,3);assert.equal(free.locked.length,3);const paid=full.topics.find(x=>x.id===q.id);assert.ok(paid);for(const s of [...free.sections,free.teaser,...paid.sections]){assert.ok(s.title&&s.body.length>10);assert.doesNotMatch(s.body,/undefined|NaN|[가-힣]/);}for(const title of free.locked)assert.ok(paid.sections.some(x=>x.title===title),q.id+' '+title);if(SOLD.has(c.id))assert.ok(paidExcerpt({topic:q.id,a:sample,b,locale})?.lead,q.id);else assert.equal(paidExcerpt({topic:q.id,a:sample,b,locale}),null,q.id+' is free in full');count++;}}assert.equal(count,32);assert.equal(freeReading({topic:'partner',a:sample,locale}),null);});
test('Chinese new purchases are gated independently from existing international purchases',()=>{assert.match(read('zh/app.mjs'),/config\?\.chinesePayments/);assert.match(read('server-v2/payments.mjs'),/ENABLE_CHINESE_PAYMENTS/);assert.equal(JSON.parse(read('wrangler.jsonc')).previews.vars.ENABLE_CHINESE_PAYMENTS,'false');});

// Runs zh/chart.mjs against a minimal page so the free chart is checked end to end.
function element(extra={}){return Object.assign({hidden:false,textContent:'',value:'',checked:false,disabled:false,required:false,children:[],listeners:{},
 replaceChildren(...c){this.children=c},append(...c){this.children.push(...c)},addEventListener(t,f){this.listeners[t]=f}},extra);}

test('Chinese free chart calculates pillars and five elements, and handles unknown hour, repeated DST time and bad input',async()=>{
 const saved={window:globalThis.window,document:globalThis.document,SajuGlobal:globalThis.SajuGlobal};
 try{
  globalThis.window=globalThis;delete globalThis.document;
  for(const f of ['global-calendar-data.js','global-saju.js'])vm.runInThisContext(read(f));
  const fields={year:element(),month:element(),day:element(),hour:element({value:'12'}),minute:element({value:'0'}),unknown:element(),zone:element({value:'Asia/Shanghai'}),customZone:element(),fold:element({value:'0'})};
  const ids={'zh-chart':element({elements:fields}),'zh-result':element({hidden:true}),'zh-error':element(),'zh-zone-custom':element({hidden:true}),'zh-fold':element({hidden:true}),'zh-pillars':element(),'zh-elements':element(),'zh-note':element()};
  globalThis.document={getElementById:id=>ids[id]||null,createElement:()=>element()};
  const core=pathToFileURL(new URL('../v2/saju-core.mjs',import.meta.url).pathname).href;
  const file=join(mkdtempSync(join(tmpdir(),'zh-chart-')),'chart.mjs');
  writeFileSync(file,read('zh/chart.mjs').replace("'/v2/saju-core.mjs'",JSON.stringify(core)));
  await import(pathToFileURL(file).href);
  const form=ids['zh-chart'];
  const set=v=>{for(const [k,x] of Object.entries(v)){if(k==='unknown')fields[k].checked=x;else fields[k].value=String(x);form.listeners.input({target:fields[k]});}};
  const submit=()=>form.listeners.submit({preventDefault(){}});
  const tiles=id=>ids[id].children.map(b=>b.children[0].textContent+b.children[1].textContent).join(' ');

  set({year:1990,month:5,day:15,hour:12,minute:0,zone:'Asia/Shanghai'});submit();
  assert.equal(ids['zh-result'].hidden,false);
  assert.equal(tiles('zh-pillars'),'年柱庚午 月柱辛巳 日柱庚辰 时柱壬午');
  assert.equal(tiles('zh-elements'),'木0 火3 土1 金3 水1');
  assert.match(ids['zh-note'].textContent,/日主：庚/);

  set({unknown:true});submit();
  assert.equal(tiles('zh-pillars'),'年柱庚午 月柱辛巳 日柱庚辰 时柱未知');
  assert.equal(ids['zh-elements'].children.reduce((s,b)=>s+Number(b.children[1].textContent),0),6,'six characters without the hour pillar');

  set({unknown:false,zone:'other',customZone:'America/New_York',year:2021,month:11,day:7,hour:1,minute:30});
  assert.equal(ids['zh-zone-custom'].hidden,false);assert.equal(fields.customZone.required,true);
  submit();
  assert.equal(ids['zh-result'].hidden,true);assert.equal(ids['zh-fold'].hidden,false,'repeated local time asks which one');
  fields.fold.value='1';form.listeners.input({target:fields.fold});submit();
  assert.equal(ids['zh-result'].hidden,false);

  set({zone:'Asia/Seoul',year:2001,month:2,day:30});submit();
  assert.equal(ids['zh-result'].hidden,true);assert.match(ids['zh-error'].textContent,/无法计算/);
  set({zone:'other',customZone:'Mars/Base',day:3});submit();
  assert.equal(ids['zh-result'].hidden,true);assert.match(ids['zh-error'].textContent,/无法计算/);
 }finally{
  for(const [k,v] of Object.entries(saved)){if(v===undefined)delete globalThis[k];else globalThis[k]=v;}
 }
});

import {localize} from '../v2/content/zh/catalog.mjs';
test('Traditional editorial vocabulary preserves stems and Taiwan wording',()=>{assert.equal(localize('从命盘了解对方是否愿意兑现承诺。','zh-Hant'),'從命盤了解對方是否願意兌現承諾。');assert.equal(localize('丑月 · 天干 · 日柱 · 关系 · 软件 · 台湾','zh-Hant'),'丑月 · 天干 · 日柱 · 關係 · 軟體 · 台灣');});
