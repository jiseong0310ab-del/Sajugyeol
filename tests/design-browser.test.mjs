// D08 real Chromium regression, with local-only static assets and mock commerce/ad endpoints.
// The test measures actual browser layout, not third-party ad fill or live transactions.
import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {spawn,execFileSync} from 'node:child_process';
import {readFileSync,existsSync,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {paidCollection,paidExcerpt,freeExtras} from '../server-v2/premium-engine.mjs';
import {chartKey,categories} from '../v2/catalog.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const read=p=>readFileSync(resolve(root,p));
const baseline=JSON.parse(read('tests/fixtures/design-baseline.json'));
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const win={};new Function('window',read('global-calendar-data.js').toString())(win);
new Function('window','document',read('global-saju.js').toString())(win,undefined);
const terms=win.SAJU_GLOBAL_TERMS;
const a=win.SajuGlobal.calculate({y:1988,m:11,d:3,h:7,mi:20,unknownHour:false,zone:'Asia/Seoul',longitude:null,fold:0,method:'clock'});
a.meta={sex:'male',birthYear:1988,startYears:5};
const order={orderId:'11111111-1111-4111-8111-111111111111',product:'future',collections:['future'],amount:9900,currency:'KRW',aKey:chartKey(a),bKey:null,a:{day:a.day,birthYear:1988},b:null,correctable:false,status:'paid'};
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.ico':'image/x-icon','.json':'application/json'};
function chrome(){
 for(const n of [process.env.CHROME_PATH,'google-chrome','google-chrome-stable','chromium','chromium-browser'].filter(Boolean)){
  if(n.startsWith('/')&&existsSync(n))return n;
  try{return execFileSync('which',[n],{encoding:'utf8'}).trim()}catch{}
 }
}
async function until(fn,label,ms=15000){
 const end=Date.now()+ms;let last;
 while(Date.now()<end){try{last=await fn();if(last)return last}catch(e){last=e.message}await wait(70)}
 throw Error(label+' timed out: '+JSON.stringify(last));
}
class CDP{
 constructor(ws){this.ws=ws;this.id=0;this.pending=new Map();this.events=[];ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){const p=this.pending.get(m.id);if(p){this.pending.delete(m.id);m.error?p.reject(Error(JSON.stringify(m.error))):p.resolve(m.result)}}else if(m.method==='Runtime.exceptionThrown')this.events.push(m.params.exceptionDetails.text)}}
 call(method,params={}){return new Promise((resolve,reject)=>{const id=++this.id;this.pending.set(id,{resolve,reject});this.ws.send(JSON.stringify({id,method,params}));})}
 async eval(expression){const r=await this.call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value}
 close(){this.ws.close()}
}
test('D08 Chromium: baseline vs refinement layout, ads, free offer and paid reader in five locales',{timeout:240000},async t=>{
 const binary=chrome();if(!binary){if(process.env.CI)assert.fail('CI Chromium/Chrome is required');t.skip('No local Chrome binary');return}
 let original=false,owned=false,serial=0;
 const calls=[];
 const server=createServer(async(req,res)=>{
  try{
   const u=new URL(req.url,'http://localhost'),p=u.pathname;
   res.setHeader('Cache-Control','no-store');
   // Restrict external traffic entirely. Synthetic frame does not execute any provider code.
   res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; frame-src 'self'; object-src 'none'");
   if(p.startsWith('/api/v2/')){
    const chunks=[];for await(const c of req)chunks.push(c);
    const body=chunks.length?JSON.parse(Buffer.concat(chunks)):null;calls.push({p,body});
    let value,status=200;
    if(p.endsWith('/config'))value={payments:{krw:true,usd:true},access:true,license:true,chinesePayments:true,gumroad:{future:'https://example.test/future',relationships:'https://example.test/relationships','all-access':'https://example.test/all'}};
    else if(p.endsWith('/entitlements'))value={orders:owned?[order]:[]};
    else if(p.endsWith('/excerpt')){const e=paidExcerpt({...body,terms});value=e?{excerpt:e}:{error:'unavailable'};status=e?200:404}
    else if(p.endsWith('/more')){const e=freeExtras({...body,terms});value=e?{topic:body.topic,sections:e}:{error:'unavailable'};status=e?200:404}
    else if(p.endsWith('/reading'))value={...paidCollection({collection:body.collection,a,locale:body.locale,terms}),order,hourKnown:{a:true,b:null}};
    else if(p.endsWith('/event')){res.writeHead(204);res.end();return}
    else {status=400;value={error:'test_only'}}
    res.writeHead(status,{'Content-Type':'application/json'});res.end(JSON.stringify(value));return;
   }
   if(p==='/ads/frame.html'){res.writeHead(200,{'Content-Type':mime['.html']});res.end('<!doctype html><html><body style="margin:0;background:#eee">Local geometry fixture</body></html>');return;}
   const path=resolve(root,'.'+(p.endsWith('/')?p+'index.html':p));
   if(!path.startsWith(root.endsWith(sep)?root:root+sep)){res.writeHead(403);res.end();return}
   let bytes=readFileSync(path);
   if(original){const entry=baseline.styles.find(s=>resolve(root,s.path)===path);if(entry)bytes=bytes.subarray(0,entry.size);}
   res.writeHead(200,{'Content-Type':mime[extname(path)]||'application/octet-stream'});res.end(bytes);
  }catch(e){res.writeHead(404);res.end('not found')}
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const origin='http://127.0.0.1:'+server.address().port,dir=mkdtempSync(join(tmpdir(),'milseo-chrome-'));
 const proc=spawn(binary,['--headless=new','--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--disable-background-networking','--disable-extensions','--no-first-run','--remote-debugging-port=0','--user-data-dir='+dir,'about:blank'],{stdio:'ignore'});
 let c;
 try{
  const port=await until(()=>{const f=join(dir,'DevToolsActivePort');return existsSync(f)&&readFileSync(f,'utf8').split('\n')[0]},'Chrome port');
  const page=await until(async()=>{const x=await fetch('http://127.0.0.1:'+port+'/json/list');return (await x.json()).find(x=>x.type==='page')},'Chrome page');
  const ws=new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});c=new CDP(ws);
  await c.call('Runtime.enable');await c.call('Page.enable');
  // Deny all external ad/provider navigation even if a button would normally open it.
  await c.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.open=()=>null;'});
  const visible=s=>c.eval('(()=>{const x=document.querySelector('+JSON.stringify(s)+');return !!x&&x.getClientRects().length>0&&getComputedStyle(x).display!=="none"})()');
  const click=s=>c.eval('document.querySelector('+JSON.stringify(s)+').click()');
  const measure=()=>c.eval('({vw:innerWidth,scroll:document.documentElement.scrollWidth,ads:[...document.querySelectorAll(".ad-slot")].map(a=>{const f=a.querySelector("iframe"),r=f.getBoundingClientRect();return {kind:a.className,x:Math.round(r.x*100)/100,w:Math.round(r.width*100)/100,h:Math.round(r.height*100)/100,visible:r.width>0&&r.height>0}})})');
  async function navigate(locale,w,own=false){
   owned=own;const path={ko:'/',en:'/en/',ja:'/ja/','zh-Hans':'/zh/','zh-Hant':'/zh-tw/'}[locale],url=origin+path+'?audit='+ ++serial;
   await c.call('Emulation.setDeviceMetricsOverride',{width:w,height:844,deviceScaleFactor:1,mobile:false});
   await c.call('Page.navigate',{url});
   const zh=locale.startsWith('zh');
   await until(()=>c.eval('location.href==='+JSON.stringify(url)+'&&document.readyState==="complete"&&!!document.querySelector('+JSON.stringify(zh?'[name="a-year"]':'#category-grid .category')+')'),'loaded '+locale);
   await wait(150);
  }
  async function submit(locale,collection){
   const zh=locale.startsWith('zh');
   if(zh)await c.eval('(()=>{const x=document.querySelector("#zh-topic");x.value='+JSON.stringify(categories.find(x=>x.id===collection).questions[0].id)+';x.dispatchEvent(new Event("change",{bubbles:true}));})()');
   else await click('#category-grid .category:nth-child('+(categories.findIndex(x=>x.id===collection)+1)+')');
   await until(()=>visible(zh?'#zh-form':'#reading-form'),'birth form');
   const fields={year:'1988',month:'11',day:'3',hour:'7',minute:'20',sex:'male',zone:'Asia/Seoul',fold:'0'};
   await c.eval('(()=>{const zh='+zh+',v='+JSON.stringify(fields)+';if(!zh){const city=document.querySelector("#a-city");city.value="Asia/Seoul";city.dispatchEvent(new Event("change",{bubbles:true}));}for(const [k,value] of Object.entries(v)){const x=document.querySelector(zh?"[name=a-"+k+"]":"#a-"+k);if(x)x.value=value;}document.querySelector(zh?"#zh-form":"#reading-form").requestSubmit();})()');
   await until(()=>visible(zh?'#zh-results':'#result'),'free result '+locale);
   await until(()=>visible(zh?'#zh-purchase':'#purchase-panel'),'offer '+locale);
  }
  for(const [locale,w] of [['ko',320],['ko',375],['ko',390],['ko',430],['ko',1280],['en',390],['ja',390],['zh-Hans',390],['zh-Hant',390]]){
   const zh=locale.startsWith('zh'),snap=[];
   for(const base of [true,false]){
    original=base;await navigate(locale,w);
    const home=await measure();
    await submit(locale,'love');await until(()=>visible('.ad-native iframe'),'native '+locale);
    await click('.extra-open');await until(()=>visible('.ad-banner iframe'),'banner '+locale);
    const free=await measure();
    assert.equal(free.ads.length,2,locale);assert.ok(free.ads.every(x=>x.visible));
    assert.deepEqual(free.ads.map(x=>x.h),[300,50],locale);
    assert.equal(await c.eval('document.querySelectorAll('+JSON.stringify((zh?'#zh-purchase':'#purchase-panel')+' .ad-slot')+').length'),0);
    snap.push({home,free});
   }
   assert.deepEqual(snap[1].free.ads,snap[0].free.ads,locale+' '+w+' horizontal geometry and size');
   for(const k of ['home','free'])assert.ok(snap[1][k].scroll<=Math.max(w,snap[0][k].scroll)+1,locale+' '+w+' '+k+' horizontal overflow');
   console.log('D08 BROWSER GEOMETRY',locale,w,JSON.stringify(snap));
  }
  original=false;
  for(const locale of ['ko','en','ja','zh-Hans','zh-Hant']){
   const zh=locale.startsWith('zh');await navigate(locale,390);await submit(locale,'future');
   const purchase=zh?'#zh-purchase':'#purchase-panel';
   await until(()=>visible(purchase+' .sealed-page'),'sealed '+locale);
   assert.ok(await c.eval('document.querySelector('+JSON.stringify(purchase)+').innerText.includes('+JSON.stringify(locale==='ko'?'9,900':'24.99')+')'),locale+' price');
   assert.equal(await c.eval('document.querySelectorAll('+JSON.stringify(purchase+' .ad-slot')+').length'),0);
   const blur=await c.eval('(()=>{const e=document.querySelector('+JSON.stringify(purchase+' .sealed-blur')+');return e?getComputedStyle(e).filter:null})()');
   if(blur)assert.equal(blur,'blur(4.5px)');
   if(locale==='ko'){await click('#purchase-panel .buy-button');await until(()=>visible('#purchase-panel .pay-form input[type=tel]'),'PayApp form');}
   await navigate(locale,390,true);
   if(zh){await until(()=>visible('#zh-orders button'),'owned Chinese order');await click('#zh-orders button')}
   else{await click('#category-grid .category:nth-child(6)');await until(()=>visible('#owned-banner button'),'owned order');await click('#owned-banner button')}
   const paid=zh?'#zh-paid':'#paid-reading';
   await until(()=>visible(paid+(zh?' .zh-body':' .paid-topic .reading-body')),'paid '+locale);
   assert.equal(await c.eval('document.querySelectorAll('+JSON.stringify(paid+' .ad-slot')+').length'),0);
   assert.equal(await c.eval('getComputedStyle(document.querySelector('+JSON.stringify(paid+(zh?' .zh-body':' .paid-topic .reading-body'))+')).whiteSpace'),'pre-line');
   if(!zh){assert.equal(await visible('#purchase-panel'),false);assert.equal(await visible('#result'),false);await click('#paid-reading .toc-link');}
   await c.call('Emulation.setEmulatedMedia',{media:'print'});
   assert.ok(await c.eval('document.querySelector('+JSON.stringify(paid)+').getClientRects().length>0'));
   await c.call('Emulation.setEmulatedMedia',{media:'screen'});
   console.log('D08 BROWSER PAID',locale,'price, preview, owned report and print media rendered; mock responses only');
  }
  assert.equal(calls.filter(x=>x.p.endsWith('/checkout')).length,0,'no checkout submitted');
  assert.equal(calls.filter(x=>x.p.endsWith('/reading')).length,5,'five mock purchased reports');
 }finally{
  c?.close();proc.kill();await new Promise(r=>server.close(r));await wait(100);try{rmSync(dir,{recursive:true,force:true})}catch{}
 }
});
