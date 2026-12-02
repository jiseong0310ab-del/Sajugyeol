import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';

const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
const exists=file=>existsSync(new URL('../'+file,import.meta.url));
const source=read('_worker.js');
const {handler}=new Function(source.replace('export default {','const handler = {')+'\nreturn {handler};')();
const root='https://sajumilseo.test';

test('v1 customer endpoints are gone and health no longer reports v1 payment readiness',async()=>{
 const db={prepare(){throw Error('v1 endpoints must not touch D1');}};
 for(const [method,path] of [['POST','/api/create-checkout'],['POST','/api/payapp-feedback'],['GET','/api/report?token='+'a'.repeat(64)],['POST','/api/compatibility-preview']]){
  const r=await handler.fetch(new Request(root+path,{method,body:method==='POST'?'{}':undefined}),{DB:db});
  assert.equal(r.status,404,path);
 }
 assert.deepEqual(await (await handler.fetch(new Request(root+'/api/health'),{})).json(),{ok:true,version:2});
 assert.equal(handler.scheduled,undefined,'no purge job: v1 order data is kept');
});

test('v1 content generators stay in the Worker as source material, reachable only through owner preview',async()=>{
 for(const name of ['function report(','function fullCompatibilityReport(','function buildSajuStories(','function internationalPersonalReport(','function internationalCompatibilityReport('])
  assert.ok(source.includes(name),name);
 const key='k'.repeat(40),pillars={year:{s:6,b:6},month:{s:7,b:5},day:{s:0,b:2},hour:null};
 const ask=env=>handler.fetch(new Request(root+'/api/admin-preview',{method:'POST',headers:{'Content-Type':'application/json','X-Sajugyeol-Preview-Key':key},body:JSON.stringify({pillars})}),env);
 assert.equal((await ask({})).status,404,'owner preview stays off by default');
 const r=await ask({ENABLE_ADMIN_PREVIEW:'true',ADMIN_PREVIEW_KEY:key});
 assert.equal(r.status,200);assert.equal((await r.json()).sections.length,17);
});

test('v1 pages and scripts are deleted; shared calculation and data files remain',()=>{
 for(const file of ['compatibility.html','2027-fortune.html','guide.html','en.html','ja.html','en-compatibility.html','ja-compatibility.html',
  'global-owner-review.html','compatibility.js','annual-2027.js','free-report.js','global-ui.css','checkout-modal.css'])assert.equal(exists(file),false,file);
 for(const file of ['index.html','global-saju.js','global-calendar-data.js','lunar-calendar-data.js','schema.sql','google4c25c28936d41843.html','v2/app.mjs','v2/saju-core.mjs'])assert.equal(exists(file),true,file);
 assert.match(read('schema.sql'),/CREATE TABLE IF NOT EXISTS orders/,'D1 orders schema is kept');
});

test('every retired v1 address redirects permanently to the v2 home',()=>{
 const rules=Object.fromEntries(read('_redirects').split('\n').filter(l=>l.trim()&&!l.startsWith('#')).map(l=>{const [from,to,code]=l.trim().split(/\s+/);return [from,[to,code]];}));
 for(const page of ['compatibility','2027-fortune','2027-newyear','guide','global-owner-review'])for(const path of ['/'+page+'.html','/'+page])assert.deepEqual(rules[path],['/','301'],path);
 for(const [page,to] of [['en','/en/'],['en-compatibility','/en/q/partner/'],['ja','/ja/'],['ja-compatibility','/ja/q/partner/']])for(const path of ['/'+page+'.html','/'+page])assert.deepEqual(rules[path],[to,'301'],path);
 for(const path of ['/v2','/v2/','/v2/index.html'])assert.deepEqual(rules[path],['/','301'],path);
 const locs=read('sitemap.xml').match(/<loc>[^<]*<\/loc>/g);
 assert.equal(locs.length,100,'3 language homes, 32 question pages in each language, and the Chinese entry page');
 assert.equal(locs.filter(l=>/\/zh\/<\/loc>$/.test(l)).length,1,'the Chinese entry page is listed once');
});
