import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import vm from 'node:vm';
import {SITE} from '../scripts/seo-pages.mjs';
import {categories} from '../v2/catalog.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const html=read('zh/index.html');

test('Chinese entry links every question to its English free reading and says reports are not in Chinese yet',()=>{
 const links=[...html.matchAll(/href="\/en\/\?topic=([a-z-]+)"/g)].map(m=>m[1]);
 const ids=categories.flatMap(c=>c.questions.map(q=>q.id));
 assert.equal(ids.length,32);
 assert.deepEqual([...links].sort(),[...ids].sort(),'each of the 32 questions is linked exactly once');
 assert.match(html,/中文付费报告尚未上线/,'paid reports are disclosed as English only');
 assert.doesNotMatch(html,/\$\s*\d|¥\s*\d|\d+\s*元/,'no prices on the Chinese entry page');
 for(const p of ['index.html','en/index.html','ja/index.html'])assert.equal((read(p).match(/href="\/zh\/"/g)||[]).length,1,p+' links to /zh/ once');
});

test('Chinese entry has its own canonical address and a share card like the other homes',()=>{
 assert.match(html,new RegExp('<link rel="canonical" href="'+SITE+'/zh/">'));
 assert.match(html,new RegExp('<meta property="og:url" content="'+SITE+'/zh/">'));
 assert.match(html,new RegExp('<meta property="og:image" content="'+SITE+'/share/home.png">'));
 assert.match(html,/<meta name="twitter:card" content="summary_large_image">/);
 assert.doesNotMatch(html,/<script(?![^>]*\ssrc=)[^>]*>/,'no inline scripts (CSP)');
});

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
