// D05: run the actual ad factory / frequency gate in isolation for both frontends.
// No third-party ad requests, payment or real impressions are made by this test.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
function fixture(path,{owner=false,purchased=false,diagnose=false,enabled=true}={}){
 const source=read(path);
 const chinese=path.startsWith('zh/');
 const begin=source.indexOf('function adSlot(kind)'),end=source.indexOf('function extrasCard(',begin);
 assert.ok(begin>=0&&end>begin,path);
 const gate=source.split('\n').find(l=>l.startsWith('const adsOn='));
 const sanitizer=source.split('\n').find(l=>l.startsWith('const adSrc='));
 assert.ok(gate&&sanitizer,path);
 let now=3600000;
 const context={
  ownerMode:owner,owned:purchased?[{}]:[],orders:purchased?[{}]:[],
  ADS:enabled?{smartlink:'https://example.test/go',smartlinkEveryMinutes:30,native:{script:'//example.test/native/invoke.js',height:300},banner:{script:'https://example.test/banner/invoke.js',width:320,height:50}}:{},
  EXTRA:{ko:{ad:'광고'}},lang:'ko',tr:t=>t,
  URLSearchParams,location:{search:diagnose?'?ads=diagnose':''},
  Date:{now:()=>now},window:{open(){}},
  el:(tag,text,cls)=>({tag,text,cls,attrs:{},children:[],setAttribute(k,v){this.attrs[k]=v},append(...xs){this.children.push(...xs)}})
 };
 vm.createContext(context);
 vm.runInContext(gate+'\n'+sanitizer+'\n'+source.slice(begin,end),context);
 return {context,slot:kind=>vm.runInContext('adSlot('+JSON.stringify(kind)+')',context),due:()=>vm.runInContext('smartlinkDue()',context),mark:()=>vm.runInContext('smartlinkAt=Date.now()',context),advance:n=>{now+=n}};
}
test('both ad factories retain native and banner dimensions, frame isolation, diagnostic and privacy attributes',()=>{
 for(const path of ['v2/app.mjs','zh/app.mjs']){
  const f=fixture(path);
  for(const kind of ['native','banner']){
   const box=f.slot(kind),frame=box.children[1];
   assert.equal(box.cls,'ad-slot ad-'+kind);
   assert.equal(frame.tag,'iframe');
   assert.equal(frame.width,kind==='native'?'100%':'320');
   assert.equal(frame.height,kind==='native'?'300':'50');
   assert.equal(frame.attrs.loading,'lazy');
   assert.equal(frame.attrs.referrerpolicy,'strict-origin-when-cross-origin');
   assert.equal(frame.attrs.sandbox,'allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox');
   const q=new URLSearchParams(frame.src.split('#')[1]);
   assert.deepEqual([...q.keys()],kind==='native'?['kind','src']:['kind','src','w','h']);
   assert.equal(q.get('kind'),kind);
   if(kind==='banner'){assert.equal(q.get('w'),'320');assert.equal(q.get('h'),'50');}
   assert.equal(new URLSearchParams(fixture(path,{diagnose:true}).slot(kind).children[1].src.split('#')[1]).get('diag'),'1');
  }
 }
});
test('no ad codes, purchased-device exclusion, operator exclusion where supported and unchanged smartlink cap',()=>{
 for(const path of ['v2/app.mjs','zh/app.mjs']){
  for(const opt of [{enabled:false},{purchased:true}]){
   const f=fixture(path,opt);
   assert.equal(f.slot('native'),null);assert.equal(f.slot('banner'),null);assert.equal(f.due(),'');
  }
  const f=fixture(path);assert.equal(f.due(),'https://example.test/go');f.mark();
  assert.equal(f.due(),'');f.advance(29*60000);assert.equal(f.due(),'');f.advance(60000);
  assert.equal(f.due(),'https://example.test/go');
 }
 const owner=fixture('v2/app.mjs',{owner:true});assert.equal(owner.slot('native'),null);assert.equal(owner.due(),'');
});
test('existing ad placement order stays between free chapters two and three, and after extra chapters',()=>{
 const a=read('v2/app.mjs'),b=read('zh/app.mjs');
 assert.match(a,/question\.append\(part\);if\(i===1&&rich\.sections\.length>2\)\{const ad=adSlot\('native'\);if\(ad\)question\.append\(ad\)/);
 assert.match(b,/results\.append\(chapter\(s\)\);if\(i===1\)\{const ad=adSlot\('native'\);if\(ad\)results\.append\(ad\)/);
 assert.match(a,/box\.replaceChildren\(el\('p',u\.eyebrow,'eyebrow'\),\.\.\.parts\);\s*const ad=adSlot\('banner'\);if\(ad\)box\.append\(ad\)/);
 assert.match(b,/box\.replaceChildren\(el\('p',tr\('免费详细解读'\),'eyebrow'\),\.\.\.out\.data\.sections\.map\(chapter\)\);\s*const ad=adSlot\('banner'\);if\(ad\)box\.append\(ad\)/);
});
test('free typography does not alter advertising wrappers, checkout surfaces or print CSS',()=>{
 for(const [path,root] of [['v2/style.css','#result'],['zh/style.css','#zh-results']]){
  const phase=read(path).split('/* DESIGN REFINEMENT D04:')[1]?.split(/\/\* DESIGN REFINEMENT D\d\d:/)[0];
  assert.ok(phase,path);
  assert.doesNotMatch(phase,/#purchase-panel|#zh-purchase|#paid-reading|#zh-paid|\.price-option|\.pay-form|\.buy-button|\.ad-slot|\biframe\b|@media print/);
  const rules=phase.replace(/^[\s\S]*?\*\//,'').match(/[^{}]+\{[^{}]*\}/g)||[];
  assert.ok(rules.length>=10,path);
  for(const rule of rules){
   const selectors=rule.slice(0,rule.indexOf('{')).trim().split(',');
   for(const sel of selectors)assert.ok(sel.trim().startsWith(root+' ')||sel.trim().startsWith(root+'>'),path+' '+sel);
   assert.ok(!selectors.some(s=>s.trim()===root||s.trim()===root+' .featured-reading'||s.trim()===root+' .free-extras'),path+' container geometry');
   assert.doesNotMatch(rule.slice(rule.indexOf('{')),/(?:^|[;{])\s*(?:overflow(?:-x|-y)?|display|visibility|position|width|max-width|min-width|height|max-height|min-height|transform|order|z-index)\s*:/,path+' sensitive property');
  }
 }
});

test('ad geometry guard matches property names, not typography or border suffixes',()=>{
 const forbidden=/(?:^|[;{])\s*(?:overflow(?:-x|-y)?|display|visibility|position|width|max-width|min-width|height|max-height|min-height|transform|order|z-index)\s*:/;
 assert.doesNotMatch('{line-height:1.9;border-width:1px;border-top-color:#aaa}',forbidden);
 for(const property of ['height','min-height','width','max-width','overflow','overflow-x','display','visibility','position','transform','order','z-index'])assert.match('{color:#aaa; '+property+':0}',forbidden,property);
});
