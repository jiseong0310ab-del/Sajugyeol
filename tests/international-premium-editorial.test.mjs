import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read=(name)=>readFileSync(new URL('../'+name,import.meta.url),'utf8');
const src=read('_worker.js');
const {compatChart,report,internationalPersonalReport,internationalCompatibilityReport,handler}=new Function(
 src.replace('export default {','const handler = {')+
 '\nreturn {compatChart,report,internationalPersonalReport,internationalCompatibilityReport,handler};'
)();
const chart=(y,m,d,h,mi)=>compatChart({y,m,d,h,mi});
const first=chart(2004,3,10,9,30);
const other=chart(2006,7,12,16,0);
const locales=['en','ja'];
const types=['couple','married','friend','family','colleague'];
const allText=(r)=>r.sections.map(s=>s.title+'\n'+s.text).join('\n');
const ownerKey='test-local-owner-preview-secret-abcdefghijklmnop';
const previewRequest=(payload,key=ownerKey,origin='https://sajugyeol.example')=>new Request('https://sajugyeol.example/api/admin-preview',{
 method:'POST',headers:{'content-type':'application/json','x-sajugyeol-preview-key':key,origin},body:JSON.stringify(payload)
});
const enabled={ENABLE_ADMIN_PREVIEW:'true',ADMIN_PREVIEW_KEY:ownerKey};
const disabled={ENABLE_ADMIN_PREVIEW:'false',ADMIN_PREVIEW_KEY:ownerKey};

test('personal full manuscript uses all 17 localized chapter headings and grounded facts',()=>{
 for(let n=0;n<60;n++){
  const y=1960+n,m=1+n%12,d=1+n%27,h=n%3===0?null:(n*5)%24,mi=h===null?null:(n*7)%60;
  const p=chart(y,m,d,h,mi);
  for(const locale of locales){
   const r=internationalPersonalReport(p,locale,{concern:['career','family','money','relationships','general'][n%5]});
   assert.equal(r.kind,'international-personal');
   assert.equal(r.locale,locale);
   assert.equal(r.sections.length,17);
   assert.equal(r.quickAnswers.length,7);
   assert.equal(r.methodology.knownPillars,h===null?3:4);
   assert.equal(r.methodology.internationalCheckoutReady,false);
   assert.ok(r.sections.every(s=>s.title.length>5&&s.text.length>100));
   assert.doesNotMatch(allText(r),/undefined|NaN|\{(?:day|year|month|root)[A-Za-z]*\}/);
   assert.match(allText(r),/丁未/);
   if(h===null)assert.match(r.sections[10].text,locale==='ja'?/時柱は推測しません/:/hour pillar is not guessed/);
  }
 }
});

test('compatibility produces 16 native-language chapters for five relationship types without repetitive scenes',()=>{
 for(let n=0;n<36;n++){
  const a=chart(1960+n,1+n%12,1+n%27,n%3===0?null:(n*3)%24,0);
  const b=chart(1980+n,1+(n*7)%12,1+(n*13)%27,n%4===0?null:(n*11)%24,10);
  for(const locale of locales)for(const relationshipType of types){
   const r=internationalCompatibilityReport({a,b,relationshipType},locale);
   const manuscript=allText(r);
   assert.equal(r.kind,'international-compatibility');
   assert.equal(r.locale,locale);
   assert.equal(r.sections.length,16);
   assert.equal(r.methodology.internationalCheckoutReady,false);
   assert.equal(r.methodology.relationshipType,relationshipType);
   assert.ok(r.sections.every(s=>s.title.length>5&&s.text.length>80));
   assert.doesNotMatch(manuscript,/undefined|NaN|\{(?:year|month|day|root)[A-Za-z]*\}/);
   const scene=locale==='en'?{
    couple:'In dating, a delayed reply',married:'In marriage, finances',
    friend:'In friendship, closeness',family:'In families, concern',colleague:'At work, responsibility'
   }[relationshipType]:{
    couple:'交際中は、返信が遅い',married:'夫婦では家計、休息',friend:'友人どうしでも',
    family:'家族の心配が干渉',colleague:'職場では担当業務'
   }[relationshipType];
   assert.equal(manuscript.split(scene).length-1,1,locale+' '+relationshipType+' repeated scenario');
   if(relationshipType==='colleague')assert.doesNotMatch(manuscript,/家事の分担|delayed reply can mean/);
   if(!a.hour||!b.hour)assert.match(r.sections[11].text,locale==='ja'?/時柱同士の比較は行いません/:/No hour-to-hour interpretation is invented/);
  }
 }
});

test('unknown or malformed international manuscripts fail closed',()=>{
 assert.throws(()=>internationalPersonalReport(first,'ko'),/Unsupported international locale/);
 assert.throws(()=>internationalPersonalReport({day:{s:50,b:0}},'en'),/Invalid international chart/);
 assert.throws(()=>internationalCompatibilityReport({a:first,b:other,relationshipType:'stranger'},'ja'),/Invalid international compatibility pair/);
});

test('owner preview feature flag is mandatory and existing Korean preview stays intact',async()=>{
 const requestBody={locale:'en',product:'personal',pillars:first};
 const r=await handler.fetch(previewRequest(requestBody),disabled);
 assert.equal(r.status,404);
 const enabledReq=previewRequest({pillars:first});
 const result=await handler.fetch(enabledReq,enabled);
 assert.equal(result.status,200);
 const output=await result.json();
 assert.equal(output.preview,true);
 assert.equal(output.sections.length,17);
 assert.equal(output.quickAnswers.length,7);
 assert.ok(!output.locale);
});

test('wrong owner secret and cross-origin previews are denied',async()=>{
 const body={locale:'ja',product:'personal',pillars:first};
 assert.equal((await handler.fetch(previewRequest(body,'not-the-secret'),enabled)).status,403);
 assert.equal((await handler.fetch(previewRequest(body,ownerKey,'https://other.example'),enabled)).status,403);
});

test('authenticated previews support EN/JA personal and all relationship reports',async()=>{
 for(const locale of locales){
  const personal=await handler.fetch(previewRequest({locale,product:'personal',pillars:first,concern:'money'}),enabled);
  assert.equal(personal.status,200,locale+' personal status');
  const p=await personal.json();
  assert.equal(p.sections.length,17);assert.equal(p.preview,true);assert.equal(p.locale,locale);
  for(const type of types){
   const response=await handler.fetch(previewRequest({locale,product:'compatibility',pair:{a:first,b:other,relationshipType:type}}),enabled);
   assert.equal(response.status,200,locale+' '+type+' preview status');
   const c=await response.json();
   assert.equal(c.sections.length,16);assert.equal(c.preview,true);
   assert.equal(c.methodology.relationshipType,type);
  }
 }
});

test('admin preview rejects invalid locale, product or malformed pair',async()=>{
 for(const body of [
  {locale:'ko',product:'personal',pillars:first},
  {locale:'en',product:'refunded',pillars:first},
  {locale:'ja',product:'compatibility',pair:{a:first,b:other,relationshipType:'unknown'}},
  {locale:'ja',product:'personal',pillars:{hour:null}},
 ]){
  const response=await handler.fetch(previewRequest(body),enabled);
  assert.equal(response.status,400);
 }
});

test('all international manuscripts remain server-side until international payment exists',()=>{
 const globalClient=read('global-saju.js'),en=read('en.html'),ja=read('ja.html');
 for(const page of [en,ja]){
  assert.match(page,/name="robots" content="noindex,nofollow"/);
  assert.doesNotMatch(page,/api\/create-checkout|api\/admin-preview/);
 }
 assert.doesNotMatch(globalClient,/internationalPersonalReport|internationalCompatibilityReport/);
 assert.doesNotMatch(src,/path==='\/api\/international-report'/);
 assert.match(read('.assetsignore'),/GLOBAL_LAUNCH_PLAN\.md/);
 assert.match(src,/privateStaticPaths=new Set\([^\n]*GLOBAL_LAUNCH_PLAN\.md/);
 assert.match(src,/ENABLE_ADMIN_PREVIEW!=='true'/);
});

test('owner review page remains noindex, does not persist credentials, and renders safe text',()=>{
 const html=read('global-owner-review.html'),js=read('global-owner-review.js');
 assert.match(html,/name="robots" content="noindex,nofollow,noarchive"/);
 assert.match(html,/id="review-key"[^>]*type="password"/);
 assert.match(html,/id="review-concern"/);
 assert.match(html,/id="review-product"/);
 assert.match(html,/id="review-relationship"/);
 assert.match(html,/id="review-person-b"[^>]*hidden/);
 assert.match(html,/global-calendar-data\.js/);
 assert.match(html,/global-saju\.js/);
 assert.match(html,/global-owner-review\.js/);
 assert.match(js,/el\.disabled=!pair/);
 assert.match(js,/\$\('review-key'\)\.value=''/);
 assert.match(js,/X-Sajugyeol-Preview-Key/);
 assert.match(js,/section\.text|section\.title/);
 assert.match(js,/\.textContent=/);
 assert.doesNotMatch(js,/\.innerHTML\s*=/);
 assert.doesNotMatch(js,/(?:localStorage|sessionStorage)\.(?:getItem|setItem)/);
 assert.doesNotMatch(html,/api\/create-checkout|PAYAPP_REQUEST_KEY/);
});
