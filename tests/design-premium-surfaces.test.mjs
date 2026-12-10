import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const layer=(css,n)=>css.split('/* DESIGN REFINEMENT '+n+':')[1]?.split(/\/\* DESIGN REFINEMENT D\d\d:/)[0];
const rules=p=>(p.replace(/^[\s\S]*?\*\//,'').match(/[^{}]+\{[^{}]*\}/g)||[]);
test('purchase and paid layers target existing surfaces only, without overriding visibility or preview blur',()=>{
 for(const path of ['v2/style.css','zh/style.css']){
  const chinese=path.startsWith('zh/');
  const css=read(path),d06=layer(css,'D06'),d07=layer(css,'D07');
  assert.ok(d06&&d07,path);
  const roots=chinese?['#zh-purchase','#zh-license-form']:['#purchase-panel','#result .sealed-jump','#owned-banner','#pay-status .recovery-code'];
  for(const [phase,allowed] of [[d06,roots],[d07,[chinese?'#zh-paid':'#paid-reading']]]){
   assert.doesNotMatch(phase,/\.sealed-blur|\[hidden\]|\.ad-slot|\biframe\b/);
   for(const rule of rules(phase)){
    const selectors=rule.slice(0,rule.indexOf('{')).trim().split(',');
    for(const s of selectors)assert.ok(allowed.some(x=>s.trim()===x||s.trim().startsWith(x+' ')||s.trim().startsWith(x+'>')),path+' '+s);
    assert.doesNotMatch(rule.slice(rule.indexOf('{')),/(?:^|[;{])\s*(?:display|visibility|opacity|filter|pointer-events|user-select|position|z-index|order|width|max-width|min-width|grid-template-columns)\s*:/,path+' protected control properties');
   }
  }
  assert.match(d07,/white-space:pre-line/);
  assert.match(d07,/@media print/);
  assert.doesNotMatch(d06,/@media print/);
 }
});
test('the original sealed preview blur and paid-mode suppression remain intact',()=>{
 const css=read('v2/style.css'),app=read('v2/app.mjs'),zh=read('zh/app.mjs');
 assert.match(css,/\.sealed-blur\{filter:blur\(4\.5px\);user-select:none;-webkit-user-select:none;pointer-events:none\}/);
 assert.match(css,/#detail\[data-reading="paid"\] #purchase-panel/);
 assert.match(css,/#detail\[data-reading="paid"\] #result/);
 assert.match(app,/function renderPaid\(box,data,c\)/);
 assert.match(app,/toc\.id='paid-toc'/);
 assert.match(app,/api\('\/api\/v2\/checkout'/);
 assert.match(app,/api\('\/api\/v2\/recover'/);
 assert.match(app,/api\('\/api\/v2\/license'/);
 assert.match(zh,/api\('license'/);
 assert.match(zh,/api\('reading'/);
});
