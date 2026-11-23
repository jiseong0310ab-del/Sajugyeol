import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {categories} from '../v2/catalog.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');const html=read('index.html'),app=read('v2/app.mjs'),css=read('v2/style.css');
test('initial homepage and collection entry have no price or checkout presentation',()=>{assert.doesNotMatch(html,/\$\d|all-pass|checkout/);const render=app.slice(app.indexOf('function render()'),app.indexOf('function clearOwner()'));const open=app.slice(app.indexOf('function open('),app.indexOf('function chartText'));assert.doesNotMatch(render,/money\(|\.price|allPass/);assert.doesNotMatch(open,/money\(|\.price|showPurchase\(/);assert.match(html,/id="purchase-panel" hidden/);});
test('the offer appears only after a successful free reading, with the sealed page and both prices',()=>{const purchase=app.slice(app.indexOf('function showPurchase()'),app.indexOf('function showHome()'));assert.match(purchase,/!c\|\|!lastChart\)return/);assert.match(purchase,/sealedPreview\(c\)/);assert.match(purchase,/money\(c\.price,c\.priceKrw\)/);assert.match(purchase,/money\(allPass\.price,allPass\.priceKrw\)/);assert.match(purchase,/if\(!mine\?\.owned&&!pair\?\.read&&!pair\?\.assign\)p\.append\(sealedPreview/);assert.match(app,/lastChart=\{a,b\};[^}]+showPurchase\(\)/);assert.match(app,/function clearPurchase\(\)\{[^}]+replaceChildren\(\)[^}]+hidden=true/);});
test('six distinct local vector illustrations and responsive accessible theme',()=>{for(const c of categories){const svg=read('v2/art/'+c.id+'.svg');assert.match(svg,/<svg/);assert.match(svg,/viewBox/);}assert.match(read('v2/art/hero.svg'),/<svg/);assert.match(css,/@media\(max-width:760px\)/);assert.match(css,/prefers-reduced-motion/);assert.match(css,/:focus-visible/);assert.match(css,/\[hidden\]\{display:none!important\}/);});
test('design details: Korean keeps words whole, prices line up, rare form fields stay out of the way',()=>{
 assert.match(css,/html\[lang=ko\] body\{word-break:keep-all/);
 assert.doesNotMatch(css,/html\[lang=ja\][^{]*\{[^}]*keep-all/,'Japanese has no spaces, so it must keep normal line breaking');
 assert.match(css,/\.option-badge\{position:absolute/);
 // The time-zone text box shows only for a custom zone; the repeated-hour choice only when the time occurred twice.
 assert.match(app,/zoneBox\.hidden=city\.value!=='custom'/);
 assert.match(app,/c\?\.civilAmbiguous&&\$\(pre\+'fold'\)/);
 for(const locale of ['ko','en','ja'])assert.match(app,new RegExp('"'+locale+'":\\{"foldNeeded":"'));
});
