import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const source=read('_worker.js');
const {compatChart,internationalPersonalReport,internationalCompatibilityReport}=new Function(
 source.replace('export default {','const handler = {')+
 '\nreturn {compatChart,internationalPersonalReport,internationalCompatibilityReport};'
)();
const p=compatChart({y:2004,m:3,d:10,h:9,mi:30});
const q=compatChart({y:2006,m:7,d:12,h:null,mi:null});
const pair={a:p,b:q,relationshipType:'friend'};
const lang=['en','ja'];
const win={};
new Function('window',read('global-calendar-data.js'))(win);
new Function('window','document',read('global-saju.js'))(win,undefined);
new Function('window',read('global-premium-teaser.js'))(win);
const readerWin={};
class Node{
 constructor(tag){this.tagName=tag;this.children=[];this.attrs={};this.hidden=false;this.listeners={};this.classList={add:()=>{}};this.textContent='';}
 append(...nodes){this.children.push(...nodes);}
 replaceChildren(...nodes){this.children=[...nodes];}
 setAttribute(k,v){this.attrs[k]=v;}
 addEventListener(type,fn){this.listeners[type]=fn;}
 scrollIntoView(){}
}
const document={createElement:tag=>new Node(tag)};
new Function('window','document',read('global-premium-reader.js'))(readerWin,document);
function descendants(node,predicate){
 const all=[];
 for(const child of node.children||[]){if(predicate(child))all.push(child);all.push(...descendants(child,predicate));}
 return all;
}
test('reader validates the actual server-generated private manuscripts in both locales',()=>{
 for(const locale of lang){
  const personal=internationalPersonalReport(p,locale,{concern:'career'});
  const relation=internationalCompatibilityReport(pair,locale);
  for(const [r,n] of [[personal,17],[relation,16]]){
   r.preview=true;
   assert.deepEqual(readerWin.SajuPremiumReader.validate(r),{locale,expected:n});
   const text=readerWin.SajuPremiumReader.plainText(r);
   assert.ok(text.includes(r.sections[0].text));
   assert.ok(text.includes(r.sections[n-1].text));
   assert.ok(!text.includes('undefined'));
  }
 }
});
test('reader rejects public/unverified or malformed report payloads and invalid locales',()=>{
 const report=internationalPersonalReport(p,'en',{concern:'career'});
 assert.throws(()=>readerWin.SajuPremiumReader.validate(report),/INVALID_MANUSCRIPT/);
 assert.throws(()=>readerWin.SajuPremiumReader.validate({...report,preview:true,sections:report.sections.slice(1)}),/INVALID_MANUSCRIPT/);
 assert.throws(()=>readerWin.SajuPremiumReader.validate({...report,preview:true,locale:'ko'}),/INVALID_MANUSCRIPT/);
 assert.throws(()=>readerWin.SajuPremiumReader.validate({...report,preview:true,sections:[...report.sections.slice(0,-1),{title:'X',text:''}]}),/INVALID_MANUSCRIPT/);
});
test('reader renders 17/16 accessible navigation choices, one chapter at a time and all-chapters mode',()=>{
 for(const locale of lang)for(const product of ['personal','compatibility']){
  const r=product==='personal'?internationalPersonalReport(p,locale,{concern:'money'}):internationalCompatibilityReport(pair,locale);
  r.preview=true;
  const root=new Node('div'),api=readerWin.SajuPremiumReader.render(r,root);
  const chapters=descendants(root,n=>n.className==='premium-chapter');
  const toc=descendants(root,n=>n.className==='premium-toc-button');
  assert.equal(chapters.length,product==='personal'?17:16);
  assert.equal(toc.length,chapters.length);
  assert.equal(chapters.filter(n=>!n.hidden).length,1);
  assert.equal(toc.filter(n=>n.attrs['aria-current']==='true').length,1);
  api.select(3);
  assert.equal(chapters.filter(n=>!n.hidden).length,1);
  assert.equal(toc[3].attrs['aria-current'],'true');
  api.showAll();
  assert.equal(chapters.filter(n=>!n.hidden).length,chapters.length);
  assert.throws(()=>api.select(99),/INVALID_CHAPTER/);
  api.clear();assert.equal(root.children.length,0);
 }
});
test('publicly advertised personal questions use only free-chart facts and no premium manuscript',()=>{
 const {calculate}=win.SajuGlobal;
 const a=calculate({y:2004,m:3,d:10,h:9,mi:30,zone:'Asia/Tokyo',longitude:139.691});
 const b=calculate({y:1999,m:8,d:11,h:12,mi:0,zone:'Asia/Tokyo',longitude:139.691});
 for(const locale of lang){
  const x=win.SajuPremiumTeaser.build(a,locale),y=win.SajuPremiumTeaser.build(b,locale);
  assert.equal(x.questions.length,7);
  assert.notEqual(x.questions[0].question,y.questions[0].question);
  assert.ok(x.questions.every(z=>z.heading.length&&z.question.length>20));
  assert.ok(x.locked.length>10);
 }
});
test('preview protects payment, birth data and print output scope',()=>{
 const html=read('global-owner-review.html'),script=read('global-owner-review.js'),
       reader=read('global-premium-reader.js'),teaser=read('global-premium-teaser.js');
 assert.match(html,/name="robots" content="noindex,nofollow,noarchive"/);
 assert.match(html,/global-premium-reader\.js/);
 assert.match(html,/global-premium-reader\.css/);
 assert.match(script,/X-Sajugyeol-Preview-Key/);
 assert.match(script,/SajuPremiumReader\.render/);
 assert.match(script,/generation\+\+/);
 assert.doesNotMatch(reader+teaser,/\bfetch\(|localStorage|sessionStorage|create-checkout|internationalPersonalReport\(/);
 assert.doesNotMatch(reader+teaser,/\.innerHTML\s*=/);
 for(const locale of lang){
  const page=read(locale+'.html');
  assert.match(page,/name="robots" content="noindex,nofollow"/);
  assert.match(page,/global-premium-teaser\.js/);
  // Public pages may show a purchased report only through the Gumroad-verified checkout module.
  assert.match(page,/global-premium-reader\.js/);
  assert.match(page,/global-checkout\.js/);
  assert.doesNotMatch(page,/api\/admin-preview|api\/create-checkout|X-Sajugyeol-Preview-Key/);
 }
 assert.match(read('global-premium-reader.css'),/\.premium-chapter\[hidden\],\.premium-chapter\{display:block!important/);
});
