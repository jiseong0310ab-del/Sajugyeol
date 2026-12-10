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
 const phase=css.split('/* DESIGN REFINEMENT D01:')[1];
 assert.ok(phase,'D01 stylesheet layer');
 assert.match(phase,/#home \.hero/);
 assert.match(phase,/\.zh-home \.hero/);
 assert.match(phase,/@media\(max-width:350px\)/);
 assert.doesNotMatch(phase,/#purchase-panel|#result|#paid-reading|\.pay-form|\.buy-button|\.price-option/);
});
