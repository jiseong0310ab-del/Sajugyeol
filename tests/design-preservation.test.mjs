import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
const root=new URL('../',import.meta.url);
const read=p=>readFileSync(new URL(p,root));
const baseline=JSON.parse(read('tests/fixtures/design-baseline.json'));
function gitBlob(bytes){
 return createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
}
test('design refinement preserves every protected baseline file byte-for-byte',()=>{
 for(const {path,sha} of baseline.protectedFiles)assert.equal(gitBlob(read(path)),sha,path);
});
test('existing CSS stays intact; scoped refinement is append-only',()=>{
 for(const {path,sha,size} of baseline.styles){
  const bytes=read(path);
  assert.ok(bytes.length>=size,path+' cannot truncate original CSS');
  assert.equal(gitBlob(bytes.subarray(0,size)),sha,path+' original bytes');
  const additions=bytes.subarray(size).toString('utf8');
  // Keep ad-specific selectors and critical visibility / blur rules out of refinement.
  assert.doesNotMatch(additions,/\.ad-(?:slot|label|native|banner)|\biframe\b|\.sealed-blur\b|\[hidden\]/,path+' protected rules');
 }
});
test('new runtime files require explicit scope review',()=>{
 const existing=new Set([...baseline.protectedFiles.map(x=>x.path),...baseline.styles.map(x=>x.path),...baseline.art]);
 const tracked=execFileSync('git',['ls-files','-z'],{cwd:root,encoding:'utf8'}).split('\0').filter(Boolean);
 for(const path of tracked)assert.ok(existing.has(path)||path.startsWith('docs/design-refinement/')||path.startsWith('tests/'),path+' is outside design scope');
});
test('D01 homepage retains its existing DOM and keeps its styles scoped',()=>{
 const css=read('v2/style.css').toString('utf8');
 const phase=css.split('/* DESIGN REFINEMENT D01:')[1]?.split('/* DESIGN REFINEMENT D02:')[0];
 assert.ok(phase,'D01 stylesheet layer');
 assert.match(phase,/#home \.hero/);
 assert.match(phase,/\.zh-home \.hero/);
 assert.match(phase,/@media\(max-width:350px\)/);
 assert.doesNotMatch(phase,/#purchase-panel|#result|#paid-reading|\.pay-form|\.buy-button|\.price-option/);
});

test('D02 and D03 are scoped to birth forms and existing chart components',()=>{
 for(const path of ['v2/style.css','zh/style.css']){
  const css=read(path).toString('utf8');
  const d02=css.split('/* DESIGN REFINEMENT D02:')[1]?.split('/* DESIGN REFINEMENT D03:')[0];
  const d03=css.split('/* DESIGN REFINEMENT D03:')[1]?.split(/\/\* DESIGN REFINEMENT D\d\d:/)[0];
  assert.ok(d02&&d03,path);
  for(const phase of [d02,d03])assert.doesNotMatch(phase,/#purchase-panel|#zh-purchase|#paid-reading|#zh-paid|\.pay-form|\.buy-button|\.price-option|\.ad-slot|\biframe\b/);
  assert.match(d02,/font-size:16px/);
  assert.match(d02,/min-height:46px/);
  assert.match(d03,/repeat\(4,minmax\(0,1fr\)\)|\.pillar-grid/);
  assert.doesNotMatch(d03,/\b(?:display:none|visibility:hidden|position:fixed)\b/);
 }
 const app=read('v2/app.mjs').toString('utf8'),zh=read('zh/app.mjs').toString('utf8');
 assert.match(app,/100\*e\.count\/snap\.total/);
 assert.match(zh,/\['year','年柱'\],\['month','月柱'\],\['day','日柱'\],\['hour','时柱'\]/);
});
