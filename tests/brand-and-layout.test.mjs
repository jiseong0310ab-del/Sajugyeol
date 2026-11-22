import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';

const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
const pages=readdirSync(new URL('..',import.meta.url)).filter(f=>f.endsWith('.html')&&!f.startsWith('google'));

test('customer-facing pages use the 사주밀서 brand, not the retired 사주결 name',()=>{
 for(const page of pages){
  const html=read(page);
  assert.doesNotMatch(html,/사주결|四柱結/,page+' still shows the old brand');
  assert.doesNotMatch(html,/SAJUGYEOL(?![_A-Z0-9])/,page+' still shows the old English brand');
 }
 assert.match(read('index.html'),/<title>[^<]*사주밀서<\/title>/);
 assert.match(read('index.html'),/<strong>사주밀서 四柱密書<\/strong>/);
 assert.match(read('en.html'),/SAJU MILSEO 四柱密書/);
 assert.match(read('ja.html'),/四柱密書（Saju Milseo）は/);
});

test('Korean particles follow the vowel-final brand name (는/가/를, never 은/이/을)',()=>{
 for(const file of [...pages,'_worker.js','annual-2027.js','free-report.js']){
  assert.doesNotMatch(read(file),/사주밀서(은|이|을|과)(?![가-힣])/,file+' has a consonant-final particle after 사주밀서');
 }
});

test('the PayApp product names carry the new brand without repeating 밀서',()=>{
 const worker=read('_worker.js');
 assert.match(worker,/'사주밀서 두 사람의 심층 합혼서 16개 장':'사주밀서 프리미엄 종합 감정서 17개 장'/);
});

test('internal identifiers keep their original names so existing orders and receipts still resolve',()=>{
 const worker=read('_worker.js'),index=read('index.html'),compat=read('compatibility.js');
 assert.match(worker,/var2:'SAJUGYEOL_10000'/,'PayApp notification tag must not change');
 assert.match(worker,/X-Sajugyeol-Preview-Key/);
 assert.match(index,/PURCHASE_STORE='sajugyeol_purchases_v2'/);
 assert.match(index,/'sajugyeol-person-v1'/,'subjectKey prefix must stay or purchases stop matching');
 assert.match(compat,/STORE='sajugyeol_compatibility_purchases_v1'/);
 assert.equal(JSON.parse(read('wrangler.jsonc')).name,'sajugyeol','Worker name drives the live workers.dev URL');
});

test('EN/JA compatibility birth-date grid clears the floated legend instead of collapsing to zero width',()=>{
 assert.match(read('global-compatibility.css'),/\.pair-person \.global-grid\{clear:both\}/);
});
