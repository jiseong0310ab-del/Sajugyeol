import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import worker from '../_worker.js';
import {categories,allPass,locales,findCategory,chartKey,purchaseQuote,correctionAllowed} from '../v2/catalog.mjs';
import {collectionPreview} from '../v2/collection-preview.mjs';
import {chartSnapshot,topicInsight,annualPreview} from '../v2/reading-insight.mjs';
import {DISCOVERY,searchTopics,suggestedTopics} from '../v2/discovery.mjs';
import {lunarToSolar,luckDirection,startYearsFromTerms} from '../v2/saju-core.mjs';
import {freeReading,supportsLocale} from '../v2/reading-engine.mjs';
import {freeLockedTitles,paidLockedTitles} from '../v2/free-extras.mjs';
import {ADS} from '../v2/ads-config.mjs';
import {paidCollection,paidExcerpt,freeExtras} from '../server-v2/premium-engine.mjs';

const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const win={};
new Function('window',read('global-calendar-data.js'))(win);
new Function('window','document',read('global-saju.js'))(win,undefined);
const TERMS=win.SAJU_GLOBAL_TERMS;
let seed=20261123;const rnd=n=>{seed=(seed*1103515245+12345)%2147483648;return seed%n;};
const charts=Array.from({length:8},(_,i)=>{
 const y=1950+rnd(60),c=win.SajuGlobal.calculate({y,m:1+rnd(12),d:1+rnd(28),h:i%4===0?12:rnd(24),mi:rnd(60),unknownHour:i%4===0,zone:'Asia/Seoul',longitude:null,fold:0,method:'clock'});
 c.meta={sex:[null,'male','female'][i%3],birthYear:y,startYears:i%3?1+rnd(9):null};return c;
});

test('every chapter the free reading promises exists in the paid reading (32 topics, 3 languages)',()=>{
 for(const locale of locales)for(const c of categories)for(let i=0;i<charts.length;i++){
  const a=charts[i],b=charts[(i+3)%charts.length],paid=paidCollection({collection:c.id,a,b,locale,terms:TERMS});
  for(const topic of paid.topics){
   const free=freeReading({topic:topic.id,a,b:c.id==='relationships'?b:null,locale,terms:TERMS}),titles=topic.sections.map(s=>s.title);
   for(const promised of free.locked)assert.ok(titles.includes(promised),locale+' '+topic.id+': '+promised);
  }
 }
});

test('the sealed excerpt is the real opening of a paid chapter, and short',()=>{
 const MAX={ko:220,en:400,ja:200};
 for(const locale of locales)for(const c of categories)for(const q of c.questions)for(let i=0;i<4;i++){
  const a=charts[i],b=charts[i+4],x=paidExcerpt({topic:q.id,a,b,locale,terms:TERMS});
  assert.ok(x&&x.lead,locale+' '+q.id);
  const paid=paidCollection({collection:c.id,a,b,locale,terms:TERMS}).topics.find(t=>t.id===q.id);
  const free=freeReading({topic:q.id,a,b:c.id==='relationships'?b:null,locale,terms:TERMS});
  const first=paid.sections.find(s=>s.title===x.title);
  assert.ok(first,locale+' '+q.id+' excerpt chapter is delivered');assert.ok(free.locked.includes(x.title)||!free.sections.some(s=>s.title===x.title),locale+' '+q.id+' excerpt is a paid chapter');
  assert.ok(first.body.includes(x.lead),locale+' '+q.id+' lead comes from the chapter');
  if(x.rest)assert.ok(first.body.replace(/\s+/g,' ').includes(x.rest.split(/(?<=[.!?。])\s*/)[0].trim()),locale+' '+q.id+' rest comes from the chapter');
  assert.ok((x.lead+x.rest).length<=MAX[locale],locale+' '+q.id+' '+(x.lead+x.rest).length);
  assert.ok(x.lead.length+x.rest.length<first.body.length,locale+' '+q.id+' never the whole chapter');
 }
 assert.equal(paidExcerpt({topic:'partner',a:charts[0],locale:'ko',terms:TERMS}),null);
 assert.equal(paidExcerpt({topic:'nope',a:charts[0],locale:'ko',terms:TERMS}),null);
});

test('key findings quote each chapter in plain words, never invent or advertise (32 topics, 3 languages)',()=>{
 const PROMO=/심층 감정서|full reading|詳細鑑定/i;let plain=0,total=0;
 for(const locale of locales)for(const c of categories)for(const q of c.questions)for(let i=0;i<charts.length;i+=2){
  const r=freeReading({topic:q.id,a:charts[i],b:c.id==='relationships'?charts[i+1]:null,locale,terms:TERMS});
  const UNCALC=/대운 미계산|Luck cycles not calculated|大運は未計算/;
  const expected=[...r.sections,r.teaser].filter(s=>s?.evidence&&!UNCALC.test(s.evidence)).length;
  assert.equal(r.findings.length,expected,locale+' '+q.id);
  assert.ok(r.findings.every(f=>!UNCALC.test(f.evidence)),locale+' '+q.id+' no "not calculated" rows');
  for(const f of r.findings){
   const source=f.teaser?r.teaser:r.sections.find(s=>s.title===f.title);total++;
   assert.equal(f.title,source.title);assert.equal(f.evidence,source.evidence);
   if(!f.plain)continue;plain++;
   // Verbatim, except that a leading connector ("So", "그래서") is dropped so the line stands alone.
   assert.ok(source.body.includes(f.plain)||source.body.includes(f.plain.charAt(0).toLowerCase()+f.plain.slice(1)),locale+' '+q.id+' quotes its own chapter: '+f.plain);
   assert.doesNotMatch(f.plain,PROMO,locale+' '+q.id);
   assert.ok((f.plain.match(/·/g)||[]).length<3,locale+' '+q.id+' not a list');
  }
 }
 assert.ok(plain/total>0.97,'plain lines for almost every row: '+plain+'/'+total);
});

test('the sealed page does not claim to be the first chapter',()=>{
 const app=read('v2/app.mjs');
 assert.doesNotMatch(app,/심층 감정서 첫 장|the first chapter of your full reading|詳細鑑定の第一章/);
});

// ---- API ----
let DatabaseSync=null;
try{({DatabaseSync}=await import('node:sqlite'));}catch{}
function d1(){
 const db=new DatabaseSync(':memory:');
 const stmt=(sql,args=[])=>({bind:(...next)=>stmt(sql,next),async run(){db.prepare(sql).run(...args);return {success:true};},async first(){return db.prepare(sql).get(...args)??null;},async all(){return {results:db.prepare(sql).all(...args)};}});
 return {prepare:sql=>stmt(sql),raw:db};
}
const root='https://milseo.test';
const post=(path,body,headers={})=>new Request(root+path,{method:'POST',headers:{'Content-Type':'application/json',Origin:root,...headers},body:typeof body==='string'?body:JSON.stringify(body)});
const pillars=c=>({year:c.year,month:c.month,day:c.day,hour:c.hour||null,meta:c.meta});
const assets={fetch(){return new Response('asset')}};

test('excerpt API: same origin, known topic, valid chart; nothing stored',async()=>{
 const env={ASSETS:assets};
 const ok=await worker.fetch(post('/api/v2/excerpt',{topic:'soulmate',locale:'en',a:pillars(charts[1])}),env);
 assert.equal(ok.status,200);assert.equal(ok.headers.get('cache-control'),'no-store');
 const body=await ok.json();assert.ok(body.excerpt.lead.length>10);assert.ok(body.excerpt.title);
 assert.deepEqual(Object.keys(body),['excerpt']);
 assert.equal((await worker.fetch(post('/api/v2/excerpt',{topic:'soulmate',locale:'en',a:pillars(charts[1])},{Origin:'https://evil.test'}),env)).status,403);
 assert.equal((await worker.fetch(post('/api/v2/excerpt',{topic:'../x',locale:'en',a:pillars(charts[1])}),env)).status,400);
 assert.equal((await worker.fetch(post('/api/v2/excerpt',{topic:'soulmate',locale:'en',a:{year:{s:99,b:0}}}),env)).status,400);
 assert.equal((await worker.fetch(post('/api/v2/excerpt',{topic:'partner',locale:'ko',a:pillars(charts[1])}),env)).status,404);
 const pair=await worker.fetch(post('/api/v2/excerpt',{topic:'partner',locale:'ja',a:pillars(charts[1]),b:pillars(charts[2])}),env);
 assert.equal(pair.status,200);assert.match((await pair.json()).excerpt.lead,/[ぁ-んァ-ン一-龯]/);
 assert.equal((await worker.fetch(post('/api/v2/excerpt','x'.repeat(9000)),env)).status,400);
 const limited={ASSETS:assets,PREVIEW_LIMITER:{limit:async()=>({success:false})}};
 assert.equal((await worker.fetch(post('/api/v2/excerpt',{topic:'soulmate',locale:'en',a:pillars(charts[1])}),limited)).status,429);
});

test('event API counts anonymous daily totals only, and never fails the visitor',{skip:!DatabaseSync},async()=>{
 const db=d1(),env={DB:db,ASSETS:assets};
 for(const [event,collection] of [['free_view','love'],['free_view','love'],['offer_view','love'],['buy_click','all-access'],['gumroad_return','']]){
  const r=await worker.fetch(post('/api/v2/event',{event,locale:'en',collection},{'cf-connecting-ip':'203.0.113.9'}),env);
  assert.equal(r.status,204);
 }
 const rows=db.raw.prepare('SELECT * FROM v2_funnel ORDER BY event,collection').all();
 assert.deepEqual(rows.map(r=>[r.event,r.locale,r.collection,r.count]),[['buy_click','en','all-access',1],['free_view','en','love',2],['gumroad_return','en','-',1],['offer_view','en','love',1]]);
 assert.match(rows[0].day,/^\d{4}-\d{2}-\d{2}$/);
 // Only the four columns and the count: no IP address, cookie or birth data.
 assert.deepEqual(Object.keys(rows[0]).sort(),['collection','count','day','event','locale']);
 for(const bad of [{event:'paid',locale:'en'},{event:'free_view',locale:'fr'},{event:'free_view',locale:'en',collection:'<script>'}])
  assert.equal((await worker.fetch(post('/api/v2/event',bad),env)).status,400);
 assert.equal((await worker.fetch(post('/api/v2/event',{event:'free_view',locale:'en'},{Origin:'https://evil.test'}),env)).status,403);
 // Without storage, or over the limit, the visitor still gets an empty success.
 assert.equal((await worker.fetch(post('/api/v2/event',{event:'free_view',locale:'ko',collection:'love'}),{ASSETS:assets})).status,204);
 const limited={DB:db,ASSETS:assets,PREVIEW_LIMITER:{limit:async()=>({success:false})}};
 assert.equal((await worker.fetch(post('/api/v2/event',{event:'free_view',locale:'en',collection:'love'}),limited)).status,204);
 assert.equal(db.raw.prepare("SELECT count FROM v2_funnel WHERE event='free_view'").get().count,2);
});

// ---- App: key findings, sealed page, direct offer, counters, Gumroad return ----
class Node{
 constructor(tag){this.tagName=tag;this.children=[];this.attrs={};this.listeners={};this.dataset={};this.hidden=false;this.value='';this.textContent='';this.className='';}
 append(...nodes){this.children.push(...nodes)}
 remove(){this.removed=true;this.hidden=true}
 replaceChildren(...nodes){this.children=[...nodes]}
 setAttribute(k,v){this.attrs[k]=String(v);if(['value','type','id'].includes(k))this[k]=String(v)}
 addEventListener(k,fn){this.listeners[k]=fn}
 querySelector(sel){const cls=sel.startsWith('.')?sel.slice(1):null;const walk=n=>{for(const x of n.children){if(cls?String(x.className).split(' ').includes(cls):x.tagName===sel)return x;const y=walk(x);if(y)return y}return null};return walk(this)}
 get childElementCount(){return this.children.length}
 scrollIntoView(){} focus(){this.focused=true}
 click(){this.listeners.click?.({target:this})}
}
const visible=n=>n.hidden?'':[n.textContent,...n.children.map(visible)].join(' ');
const all=(n,pred,out=[])=>{if(pred(n))out.push(n);for(const x of n.children)all(x,pred,out);return out;};
function boot(locale,{search='?lang='+locale,pathname='/',config=null,orders=[],reading=null,partner=null}={}){
 const root=new Node('body'),nodes=new Map;for(const m of read('index.html').matchAll(/\bid="([^"]+)"/g)){const n=new Node('static');n.id=m[1];nodes.set(m[1],n);root.append(n)}
 for(const id of ['detail','result','purchase-panel','owner-panel','other-collections','edit-birth','pay-status'])nodes.get(id).hidden=true;
 const find=(n,id)=>n.id===id?n:n.children.map(x=>find(x,id)).find(Boolean);
 const document={body:root,documentElement:{},getElementById:id=>nodes.get(id)||find(root,id),createElement:t=>new Node(t),createTextNode:s=>{let n=new Node('text');n.textContent=s;return n}};
 const window={scrollTo(){}};new Function('window',read('global-calendar-data.js'))(window);new Function('window','document',read('global-saju.js'))(window,undefined);
 const calls=[];
 const fetch=async(path,init={})=>{
  const body=init.body?JSON.parse(init.body):null;calls.push({path,body,init});
  if(path==='/api/v2/config')return new Response(JSON.stringify(config||{payments:{krw:false,usd:false},access:false,license:false,gumroad:null}));
  if(path==='/api/v2/entitlements')return new Response(JSON.stringify({orders}));
  if(path==='/api/v2/reading'&&reading)return new Response(JSON.stringify(reading(body)));
  if(path==='/api/v2/partner'&&partner)return new Response(JSON.stringify(partner(body)));
  if(path==='/api/v2/excerpt'){const x=paidExcerpt({...body,terms:TERMS});return new Response(JSON.stringify(x?{excerpt:x}:{error:'unavailable'}),{status:x?200:404});}
  if(path==='/api/v2/more'){const x=freeExtras({...body,terms:TERMS});return new Response(JSON.stringify(x?{topic:body.topic,sections:x}:{error:'unavailable'}),{status:x?200:404});}
  if(path==='/api/v2/event')return new Response(null,{status:204});
  return new Response('{}',{status:404});
 };
 const history={replaceState(_,__,url){context.location.replaced=url}};
 const context={document,window,location:{search,pathname},history,fetch,Response,URLSearchParams,Intl,setTimeout:fn=>fn(),categories,allPass,locales,findCategory,chartKey,purchaseQuote,correctionAllowed,collectionPreview,chartSnapshot,topicInsight,annualPreview,DISCOVERY,searchTopics,suggestedTopics,lunarToSolar,luckDirection,startYearsFromTerms,freeReading,supportsLocale,freeLockedTitles,paidLockedTitles,ADS};
 vm.runInNewContext(read('v2/app.mjs').replace(/^import .*;\s*$/gm,''),context);
 const submit=(collection=0,topic=0)=>{
  nodes.get('category-grid').children[collection].click();
  for(const [id,v] of Object.entries({year:'1988',month:'11',day:'3',hour:'7',minute:'20',zone:'Asia/Seoul',fold:'0'}))document.getElementById('a-'+id).value=v;
  nodes.get('questions').children[topic].click();nodes.get('reading-form').listeners.submit({preventDefault(){}});
 };
 return {nodes,calls,submit,context};
}
const settle=()=>new Promise(r=>setImmediate(r));

test('free reading opens with key findings that link to each chapter, and the sealed page shows the visitor\'s own first lines',async()=>{
 for(const locale of locales){
  const {nodes,calls,submit}=boot(locale);await settle();
  submit(0,0);await settle();await settle();
  const result=nodes.get('result'),panel=nodes.get('purchase-panel');
  const card=all(result,n=>n.className==='key-findings')[0];assert.ok(card,locale);
  const rows=all(card,n=>n.className==='key-row');assert.ok(rows.length>=3,locale);
  for(const row of rows.slice(0,3)){assert.ok(row.children[1].textContent.length>2);}
  // The card leads with the reading's own conclusion; it is not repeated as a separate headline.
  const conclusion=all(card,n=>n.className==='key-conclusion')[0];assert.ok(conclusion&&conclusion.textContent.length>8,locale);
  assert.equal(all(result,n=>n.className==='reading-headline').length,0,locale);
  assert.ok(all(card,n=>n.className==='key-plain').length>=3,locale+' plain lines');
  // One list of questions only (the clickable chips in the offer), and a counter padded on both sides.
  assert.equal(all(result,n=>n.className==='more-topics').length,0,locale);
  assert.match(visible(result),/01 \/ 06/);
  const chapters=all(result,n=>n.className==='reading-chapter');assert.deepEqual(chapters.map(c=>c.id),[...chapters.slice(0,-1).map((_,i)=>'free-ch-'+(i+1)),'free-ch-year']);
  // One preview of the paid reading only: the sealed page in the offer. The free year chapter is not faded or labelled as a preview.
  assert.equal(all(result,n=>/reading-teaser|teaser-body/.test(n.className)).length,0,locale);
  assert.equal(all(result,n=>n.className==='sealed-jump').length,1,locale);
  assert.equal(all(panel,n=>n.className==='sealed-page').length,1,locale);
  // The per-chapter reference moved into the card; no duplicate collapsible evidence in the free chapters.
  assert.equal(all(result,n=>n.className==='reading-chapter').flatMap(c=>all(c,n=>n.className==='evidence')).length,0);
  // The excerpt request carries pillars only, never the birth date or time.
  const req=calls.find(c=>c.path==='/api/v2/excerpt');assert.ok(req,locale);
  assert.deepEqual(Object.keys(req.body.a).sort(),['day','hour','meta','month','year']);assert.equal(req.body.topic,categories[0].questions[0].id);
  const lead=all(panel,n=>n.className==='sealed-lead')[0],blur=all(panel,n=>n.className==='sealed-blur')[0];
  assert.ok(lead&&lead.textContent.length>10,locale+' lead shown');
  if(blur)assert.equal(blur.attrs['aria-hidden'],'true');
  // Both prices are visible without any extra click, and the complete pass names its scope.
  const text=visible(panel);assert.match(text,locale==='ko'?/9,900원/:/\$19\.99/);assert.match(text,locale==='ko'?/29,900원/:/\$59\.99/);
  assert.match(text,/32/);
  // Counters: one free view for this collection, with no chart data in the event.
  const events=calls.filter(c=>c.path==='/api/v2/event').map(c=>c.body);
  assert.deepEqual(events,[{event:'free_view',locale,collection:'love'}]);
  assert.equal(calls.find(c=>c.path==='/api/v2/event').init.credentials,'omit');
 }
});

test('buy clicks are counted once; Gumroad return explains the steps and focuses the key box',async()=>{
 const config={payments:{krw:false,usd:true},access:true,license:true,gumroad:{love:'https://seller.gumroad.com/l/love','all-access':'https://seller.gumroad.com/l/all'}};
 const {nodes,calls,submit,context}=boot('en',{search:'?unlock=1',pathname:'/en/',config});
 context.window.open=()=>{};
 await settle();
 assert.equal(context.location.replaced,'/en/');
 assert.equal(nodes.get('pay-status').hidden,false);assert.match(visible(nodes.get('pay-status')),/license key from your Gumroad receipt/);
 assert.deepEqual(calls.filter(c=>c.path==='/api/v2/event').map(c=>c.body.event),['gumroad_return']);
 submit(0,1);await settle();await settle();
 const panel=nodes.get('purchase-panel');
 const input=all(panel,n=>n.tagName==='input'&&n.attrs.placeholder?.startsWith('XXXX'))[0];assert.ok(input,'license box shown');assert.equal(input.focused,true);
 const buy=all(panel,n=>n.tagName==='button'&&/Buy on Gumroad/.test(n.textContent));assert.equal(buy.length,2);
 buy[0].click();buy[0].click();
 assert.deepEqual(calls.filter(c=>c.path==='/api/v2/event'&&c.body.event==='buy_click').map(c=>c.body.collection),['love']);
});

test('questions under the offer open that question\'s free reading',async()=>{
 const {nodes,submit}=boot('ko');await settle();
 submit(0,0);await settle();
 const panel=nodes.get('purchase-panel'),result=nodes.get('result');
 const chips=all(panel,n=>n.className==='offer-q');assert.equal(chips.length,categories[0].questions.length);
 chips[2].click();await settle();
 assert.match(visible(result),new RegExp(categories[0].questions[2].title.ko));
 const current=all(nodes.get('purchase-panel'),n=>n.className==='current')[0];assert.match(visible(current),new RegExp(categories[0].questions[2].title.ko));
});

test('an open paid reading replaces the questions and birth form until it is closed',async()=>{
 const a=charts[1],order={orderId:'11111111-1111-4111-8111-111111111111',product:'love',collections:['love'],amount:19900,currency:'KRW',aKey:chartKey(a),bKey:null,a:{day:a.day,birthYear:a.meta.birthYear},b:null,birthYear:a.meta.birthYear,corrected:false,correctable:false};
 const reading=body=>({...paidCollection({collection:body.collection,a,locale:body.locale,terms:TERMS}),order,hourKnown:{a:true,b:null}});
 const {nodes}=boot('ko',{orders:[order],reading});await settle();await settle();
 nodes.get('category-grid').children[0].click();
 const detail=nodes.get('detail'),box=nodes.get('paid-reading');
 const read=all(nodes.get('owned-banner'),n=>n.tagName==='button')[0];assert.ok(read,'owned banner offers the reading');
 read.click();await settle();await settle();
 assert.equal(detail.dataset.reading,'paid');assert.equal(box.hidden,false);
 assert.ok(all(box,n=>n.className==='paid-topic').length===categories[0].questions.length);
 const close=all(box,n=>n.className==='paid-close');assert.equal(close.length,2);
 // The stylesheet hides the questions, the form, the free reading and the offer in reading mode.
 const css=read_css();for(const id of ['topic-picker','form-stage','result','purchase-panel','owned-banner'])assert.match(css,new RegExp('#detail\\[data-reading="paid"\\] #'+id));
 close[1].click();
 assert.equal(detail.dataset.reading,'');assert.equal(box.hidden,true);assert.equal(box.children.length,0);
});

test('after purchase, the free reading links straight to the owned reading instead of a sealed page',async()=>{
 const win2={};new Function('window',read('global-calendar-data.js'))(win2);new Function('window','document',read('global-saju.js'))(win2,undefined);
 const a=win2.SajuGlobal.calculate({y:1988,m:11,d:3,h:7,mi:20,unknownHour:false,zone:'Asia/Seoul',longitude:null,fold:0,method:'clock'});a.meta={sex:null,birthYear:1988,startYears:null};
 const order={orderId:'22222222-2222-4222-8222-222222222222',product:'love',collections:['love'],aKey:chartKey(a),bKey:null,a:{day:a.day,birthYear:1988},b:null,birthYear:1988};
 const reading=body=>({...paidCollection({collection:body.collection,a,locale:body.locale,terms:TERMS}),order,hourKnown:{a:true,b:null}});
 const {nodes,calls,submit}=boot('ko',{orders:[order],reading});await settle();await settle();
 submit(0,0);await settle();
 const jump=all(nodes.get('result'),n=>n.id==='sealed-jump')[0];assert.ok(jump);
 assert.match(jump.textContent,/전체 감정서 읽기/);assert.doesNotMatch(jump.textContent,/봉인/);
 assert.equal(all(nodes.get('purchase-panel'),n=>n.className==='sealed-page').length,0,'no sealed page for an owned reading');
 jump.click();await settle();await settle();
 assert.ok(calls.some(c=>c.path==='/api/v2/reading'&&c.body.orderId===order.orderId));
 assert.equal(nodes.get('detail').dataset.reading,'paid');
});
const read_css=()=>read('v2/style.css');

test('compatibility bought once: a new person can be given to one question, then that question reads with them',async()=>{
 const W={};new Function('window',read('global-calendar-data.js'))(W);new Function('window','document',read('global-saju.js'))(W,undefined);
 const calc=(y,m,d,h,mi)=>{const c=W.SajuGlobal.calculate({y,m,d,h,mi,unknownHour:false,zone:'Asia/Seoul',longitude:null,fold:0,method:'clock'});c.meta={sex:null,birthYear:y,startYears:null};return c};
 const a=calc(1988,11,3,7,20),mother=calc(1962,4,9,6,10),lover=calc(1990,10,2,21,10);
 const base={orderId:'33333333-3333-4333-8333-333333333333',product:'relationships',collections:['relationships'],aKey:chartKey(a),bKey:chartKey(lover),a:{day:a.day,birthYear:1988},b:{day:lover.day,birthYear:1990},birthYear:1988,partners:{}};
 const fill=(nodes,document,prefix,[y,m,d,h,mi])=>{for(const [k,v] of Object.entries({year:y,month:m,day:d,hour:h,minute:mi,zone:'Asia/Seoul',fold:'0'}))document.getElementById(prefix+k).value=String(v);};
 // 1. Not yet given: the offer lets the buyer give "parent and child" to the mother.
 let assigned=null;
 const reading=body=>({...paidCollection({collection:'relationships',a,b:lover,partners:assigned?{family:mother}:null,locale:body.locale,terms:TERMS}),order:base,hourKnown:{a:true,b:true}});
 const run=boot('ko',{orders:[base],reading,partner:body=>{assigned=body;return {order:{...base,partners:{family:{key:chartKey(mother),day:mother.day,birthYear:1962}}}};}});
 await settle();await settle();
 const doc=run.context.document;
 run.nodes.get('category-grid').children[1].click();
 fill(run.nodes,doc,'a-',[1988,11,3,7,20]);fill(run.nodes,doc,'b-',[1962,4,9,6,10]);
 const family=categories[1].questions.findIndex(q=>q.id==='family');
 run.nodes.get('questions').children[family].click();run.nodes.get('reading-form').listeners.submit({preventDefault(){}});await settle();
 const panel=run.nodes.get('purchase-panel');
 assert.match(visible(panel),/이미 궁합 감정서를 갖고 계십니다/);
 assert.equal(all(panel,n=>n.className==='sealed-page').length,0);
 assert.match(all(run.nodes.get('result'),n=>n.id==='sealed-jump')[0].textContent,/상대를 이 분으로 정하면/);
 const give=all(panel,n=>n.tagName==='button'&&/이 분으로 정하고 읽기/.test(n.textContent))[0];assert.ok(give);
 assert.equal(all(panel,n=>n.className?.includes('buy-button')).length,0,'no paid offer while assignment is available');
 give.click();await settle();await settle();await settle();
 assert.equal(assigned.topic,'family');assert.equal(assigned.orderId,base.orderId);
 assert.deepEqual(Object.keys(assigned.b).sort(),['day','hour','meta','month','year']);
 assert.equal(run.nodes.get('detail').dataset.reading,'paid');
 const label=all(run.nodes.get('paid-reading'),n=>n.className==='paid-partner');assert.equal(label.length,1,'only the family question names its own person');
 // 2. Already given to the mother: the free reading links straight to that question.
 const done={...base,partners:{family:{key:chartKey(mother),day:mother.day,birthYear:1962}}};
 const again=boot('ko',{orders:[done],reading});await settle();await settle();
 again.nodes.get('category-grid').children[1].click();
 fill(again.nodes,again.context.document,'a-',[1988,11,3,7,20]);fill(again.nodes,again.context.document,'b-',[1962,4,9,6,10]);
 again.nodes.get('questions').children[family].click();again.nodes.get('reading-form').listeners.submit({preventDefault(){}});await settle();
 const jump=all(again.nodes.get('result'),n=>n.id==='sealed-jump')[0];assert.match(jump.textContent,/감정서 읽기/);
 // 3. Given to someone else: says so, and the person can still be bought separately.
 const other={...base,partners:{family:{key:'someone-else',day:{s:0,b:0},birthYear:1970}}};
 const third=boot('ko',{orders:[other],reading});await settle();await settle();
 third.nodes.get('category-grid').children[1].click();
 fill(third.nodes,third.context.document,'a-',[1988,11,3,7,20]);fill(third.nodes,third.context.document,'b-',[1962,4,9,6,10]);
 third.nodes.get('questions').children[family].click();third.nodes.get('reading-form').listeners.submit({preventDefault(){}});await settle();
 assert.match(visible(third.nodes.get('purchase-panel')),/이미 甲子일주 · 1970년생/);
 assert.match(visible(third.nodes.get('purchase-panel')),/12,900원/);
 assert.equal(all(third.nodes.get('purchase-panel'),n=>n.className==='sealed-page').length,1,'the sealed page stays for a person who still needs buying');
 // Even the original default partner must not silently open a question fixed to another person.
 const fourth=boot('ko',{orders:[done],reading});await settle();await settle();
 fourth.nodes.get('category-grid').children[1].click();
 fill(fourth.nodes,fourth.context.document,'a-',[1988,11,3,7,20]);fill(fourth.nodes,fourth.context.document,'b-',[1990,10,2,21,10]);
 fourth.nodes.get('questions').children[family].click();fourth.nodes.get('reading-form').listeners.submit({preventDefault(){}});await settle();
 assert.equal(all(fourth.nodes.get('purchase-panel'),n=>n.className==='sealed-page').length,1);
 assert.match(visible(fourth.nodes.get('purchase-panel')),/12,900원/);
});

test('the home page and collection entry still show no price; search pages stay price-free',()=>{
 const html=read('index.html');assert.doesNotMatch(html,/\$\d|원<|all-pass|checkout/);
 const app=read('v2/app.mjs');const open=app.slice(app.indexOf('function open('),app.indexOf('function chartText'));assert.doesNotMatch(open,/money\(|showPurchase\(/);
});

// ---- Free detail chapters ("세부 풀이") and ads ----
const TIMING={ko:/20\d\d|대운|시기|연표|(^|\s)(해|달)(\s|$|\))/,en:/20\d\d|luck cycle|\byears?\b|\bmonths?\b|decade|timeline/i,ja:/20\d\d|大運|時期|年表|年(\s|$|）)|月/};
test('free detail chapters: every non-timing chapter opens free, timing chapters stay paid and sealed (32 topics, 3 languages)',()=>{
 for(const locale of locales)for(const c of categories)for(const q of c.questions)for(let i=0;i<charts.length;i+=2){
  const a=charts[i],b=charts[(i+3)%charts.length],pb=c.id==='relationships'?b:null,where=locale+' '+q.id;
  const free=freeReading({topic:q.id,a,b:pb,locale,terms:TERMS}),extras=freeExtras({topic:q.id,a,b:pb,locale,terms:TERMS});
  const opens=freeLockedTitles(q.id,free.locked,locale),stays=paidLockedTitles(q.id,free.locked,locale),titles=extras.map(s=>s.title);
  assert.equal(opens.length+stays.length,free.locked.length,where);
  for(const t of opens){assert.ok(titles.includes(t),where+' opens '+t);assert.doesNotMatch(t,TIMING[locale],where+' timing chapter opened free: '+t);}
  for(const t of stays)assert.ok(!titles.includes(t),where+' stays paid '+t);
  for(const s of extras){assert.ok(s.body.length>20,where);assert.ok(!free.sections.some(f=>f.body===s.body),where+' not a repeat of a free chapter');}
  if(['two-lives','annual','decade','lifetime'].includes(q.id))assert.equal(extras.length,0,where);else assert.ok(stays.length>=1&&extras.length>=1,where);
  // The sealed page always shows a chapter that is still paid, and the paid reading still has every chapter.
  const x=paidExcerpt({topic:q.id,a,b:pb,locale,terms:TERMS});assert.ok(x&&!titles.includes(x.title),where+' sealed page is paid: '+x?.title);
  const paid=paidCollection({collection:c.id,a,b:pb,locale,terms:TERMS}).topics.find(t=>t.id===q.id).sections.map(s=>s.title);
  for(const t of titles)assert.ok(paid.includes(t),where+' buyers still read '+t);
 }
});

test('detail chapters API: same origin, known topic, valid chart; free chapters only',async()=>{
 const env={ASSETS:assets};
 const ok=await worker.fetch(post('/api/v2/more',{topic:'soulmate',locale:'ko',a:pillars(charts[1])}),env);
 assert.equal(ok.status,200);assert.equal(ok.headers.get('cache-control'),'no-store');
 const body=await ok.json();assert.deepEqual(Object.keys(body).sort(),['sections','topic']);
 assert.ok(body.sections.length>=2);for(const s of body.sections)assert.deepEqual(Object.keys(s).sort(),['body','evidence','title']);
 assert.ok(!body.sections.some(s=>/20\d\d/.test(s.title)),'no timing chapter');
 assert.deepEqual((await (await worker.fetch(post('/api/v2/more',{topic:'annual',locale:'ko',a:pillars(charts[1])}),env)).json()).sections,[]);
 assert.equal((await worker.fetch(post('/api/v2/more',{topic:'soulmate',locale:'ko',a:pillars(charts[1])},{Origin:'https://evil.test'}),env)).status,403);
 assert.equal((await worker.fetch(post('/api/v2/more',{topic:'../x',locale:'ko',a:pillars(charts[1])}),env)).status,400);
 assert.equal((await worker.fetch(post('/api/v2/more',{topic:'partner',locale:'ko',a:pillars(charts[1])}),env)).status,404);
 assert.equal((await worker.fetch(post('/api/v2/more',{topic:'soulmate',locale:'ko',a:pillars(charts[1])}),{ASSETS:assets,PREVIEW_LIMITER:{limit:async()=>({success:false})}})).status,429);
});

test('detail chapters open in the free reading; ads only when configured, never in the offer or for buyers',async()=>{
 const saved=JSON.parse(JSON.stringify(ADS));
 try{
  Object.assign(ADS,{smartlink:'',native:{script:'',height:300},banner:{script:'',width:320,height:50}});
  for(const locale of locales){
   // No ad codes: the chapters open with no ad at all.
   let {nodes,calls,submit,context}=boot(locale);await settle();const opened=[];context.window.open=(...x)=>opened.push(x);
   submit(0,0);await settle();await settle();
   let result=nodes.get('result'),card=all(result,n=>n.className==='free-extras')[0];assert.ok(card,locale);
   assert.equal(all(result,n=>/ad-slot/.test(n.className)).length,0,locale+' no ads without codes');
   all(card,n=>/extra-open/.test(n.className))[0].click();await settle();await settle();
   assert.equal(opened.length,0);const req=calls.find(c=>c.path==='/api/v2/more');assert.ok(req,locale);
   assert.deepEqual(Object.keys(req.body).sort(),['a','b','locale','topic']);assert.ok(!('hour' in (req.body.a.meta||{})));
   assert.ok(all(card,n=>/extra-chapter/.test(n.className)).length>=2,locale+' chapters shown');
   // The sealed page lists only chapters that stay paid.
   const panel=nodes.get('purchase-panel');
   for(const t of all(card,n=>n.tagName==='h5').map(n=>n.textContent))assert.ok(!all(panel,n=>n.className==='sealed-chapters').flatMap(o=>o.children.map(li=>li.textContent)).includes(t),locale+' '+t);
  }
  // With ad codes: one native slot in the reading, the Direct Link once per click window, a banner under the chapters.
  Object.assign(ADS,{smartlink:'https://ads.example/go?key=1',smartlinkEveryMinutes:30,native:{script:'//pl1.ads.example/abc123/invoke.js',height:300},banner:{script:'https://ads.example/22/def456',width:320,height:50}});
  let {nodes,submit,context}=boot('ko');await settle();const opened=[];context.window.open=(...x)=>opened.push(x);
  submit(0,0);await settle();await settle();
  const result=nodes.get('result'),frames=all(result,n=>n.tagName==='iframe');
  assert.equal(frames.length,1,'one native slot');
  const f=frames[0];assert.match(f.src,/^\/ads\/frame\.html#/);assert.match(decodeURIComponent(f.src),/kind=native&src=https:\/\/pl1\.ads\.example\/abc123\/invoke\.js/);
  assert.equal(f.attrs.sandbox,'allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox','the ad tag gets a real origin, as when pasted into a page');
  assert.doesNotMatch(f.src,/diag/,'no diagnostics on ordinary visits');
  assert.doesNotMatch(f.src,/19\d\d|20\d\d|Asia/,'no birth data in the frame address');
  assert.equal(all(nodes.get('purchase-panel'),n=>n.tagName==='iframe').length,0,'no ads in the offer');
  const card=all(result,n=>n.className==='free-extras')[0],button=all(card,n=>/extra-open/.test(n.className))[0];
  assert.match(button.textContent,/광고 1회/);button.click();await settle();await settle();
  assert.deepEqual(opened,[['https://ads.example/go?key=1','_blank','noopener']]);
  assert.equal(all(card,n=>n.tagName==='iframe').length,1,'banner under the chapters');
  // A buyer on this device sees no ads.
  const owner=boot('ko',{orders:[{orderId:'o1',product:'love',collections:['love'],aKey:'x',status:'paid'}]});await settle();owner.context.window.open=(...x)=>opened.push(x);
  owner.submit(0,0);await settle();await settle();
  assert.equal(all(owner.nodes.get('result'),n=>n.tagName==='iframe').length,0,'no ads for buyers');
 }finally{for(const k of Object.keys(ADS))delete ADS[k];Object.assign(ADS,saved);}
});

test('ad frame: own headers, never framed by other sites, only the ad address in its URL',()=>{
 const headers=read('_headers'),frame=read('ads/frame.html');
 const block=headers.slice(headers.indexOf('/ads/*'));
 for(const line of ['! Content-Security-Policy','! X-Frame-Options','! Referrer-Policy',"Content-Security-Policy: frame-ancestors 'self'",'X-Robots-Tag: noindex'])assert.ok(block.includes(line),line);
 assert.match(frame,/<meta name="referrer" content="origin">/,'the ad network sees the site origin');
 assert.ok(headers.slice(0,headers.indexOf('/ads/*')).includes("frame-ancestors 'none'"),'site pages still refuse framing');
 assert.match(frame,/location\.hash/);assert.doesNotMatch(frame,/parent\.|top\./);
 // Storage is only probed (read, never written) in the owner's ?ads=diagnose report.
 assert.doesNotMatch(frame.slice(0,frame.indexOf('if(diag)setTimeout')),/localStorage|document\.cookie/);assert.doesNotMatch(frame,/localStorage\.setItem|document\.cookie\s*=/);
 assert.doesNotMatch(read('.assetsignore'),/^ads/m);
});

test('ad frame writes the tag like a pasted code, with the right unit key, in both Adsterra code shapes',()=>{
 const frame=read('ads/frame.html'),script=frame.slice(frame.indexOf('<script>')+8,frame.lastIndexOf('</script>'));
 const run=hash=>{const written=[];const window={};const document={write:h=>written.push(h),body:{querySelectorAll:()=>[],appendChild(){}},createElement:()=>({style:{}})};
  vm.runInNewContext(script,{location:{hash},URLSearchParams,document,window,Math,Number,setTimeout:()=>{},addEventListener:()=>{}});return {html:written.join(''),window};};
 const native=run('#'+new URLSearchParams({kind:'native',src:'https://bauval.org/21/fb34054616d93f7edc5e6cd8d15fcbfe'}));
 assert.match(native.html,/^<div id="container-fb34054616d93f7edc5e6cd8d15fcbfe"><\/div><script async [^>]*src="https:\/\/bauval\.org\/21\/fb34054616d93f7edc5e6cd8d15fcbfe"><\/script>$/);
 assert.match(run('#'+new URLSearchParams({kind:'native',src:'https://pl1.example.com/abc123/invoke.js'})).html,/container-abc123/);
 const banner=run('#'+new URLSearchParams({kind:'banner',src:'https://bauval.org/22/19659337628ae222da1ef4fce8012505',w:'320',h:'50'}));
 assert.deepEqual(JSON.parse(JSON.stringify(banner.window.atOptions)),{key:'19659337628ae222da1ef4fce8012505',format:'iframe',height:50,width:320,params:{}});
 assert.match(banner.html,/^<script data-cfasync="false" src="https:\/\/bauval\.org\/22\/19659337628ae222da1ef4fce8012505"><\/script>$/,'parser-inserted, not async');
 assert.match(run('#'+new URLSearchParams({kind:'banner',src:'https://bauval.org/22/abc',diag:'1'})).html,/onload=/);
 for(const bad of ['javascript:alert(1)','https://x.org/a"onerror="x','https://x.org/<b>'])assert.equal(run('#'+new URLSearchParams({kind:'native',src:bad})).html,'',bad);
 // The configured codes are well-formed.
 for(const x of [ADS.native.script,ADS.banner.script])assert.match(x,/^https:\/\/[A-Za-z0-9.-]+\/[A-Za-z0-9_.\/-]+$/);
 assert.match(ADS.smartlink,/^https:\/\/\S+$/);
});
