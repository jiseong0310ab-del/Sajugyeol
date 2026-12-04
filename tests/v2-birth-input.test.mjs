import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
const app=read('v2/app.mjs'),page=read('index.html');

test('v2 birth form offers Korean lunar (incl. leap month) and an optional sex field in all locales',()=>{
 assert.match(page,/<script defer src="\/lunar-calendar-data\.js"><\/script>/);
 assert.match(app,/import \{lunarToSolar,luckDirection,startYearsFromTerms\} from '\.\/saju-core\.mjs'/);
 assert.match(app,/\[\['solar',t\.solar\],\['lunar',t\.lunar\],\['leap',t\.lunarLeap\]\]/);
 assert.match(app,/\[\['',t\.sexNone\],\['female',t\.female\],\['male',t\.male\]\]/,'sex defaults to "prefer not to say"');
 for(const key of ['calendar','solar','lunar','lunarLeap','sex','sexHelp','female','male','sexNone','lunarError','converted']){
  assert.equal((app.match(new RegExp('"'+key+'":"[^"]+"','g'))||[]).length,3,key+' in ko/en/ja');
 }
});

test('lunar dates are converted before the chart is calculated, and bad dates get their own message',()=>{
 assert.match(app,/lunarToSolar\(window\.SAJU_LUNAR_MONTHS\|\|\[\],y,m,d,calendar==='leap'\)/);
 assert.match(app,/window\.SajuGlobal\.calculate\(\{y,m,d,/);
 assert.match(app,/startsWith\('LUNAR_'\)\?t\.lunarError:t\.error/);
});

test('sex only feeds the traditional luck direction; birth inputs stay in memory unless checkout recovery is explicitly selected',()=>{
 assert.match(app,/sex=sexValue==='female'\|\|sexValue==='male'\?sexValue:null/);
 assert.match(app,/startYears:dir\?startYearsFromTerms\(chart\.instant,window\.SAJU_GLOBAL_TERMS,dir\):null/);
 const memory=app.slice(app.indexOf('function remember()'),app.indexOf('function person('));
 assert.equal((memory.match(/\['calendar','year','month','day','hour','minute','unknown','sex','zone','fold'\]/g)||[]).length,2,'remember and restore keep the new fields');
 assert.doesNotMatch(app,/sessionStorage|document\.cookie/);
 // Domestic payment claim storage is unchanged. Overseas recovery is a separate opt-in draft.
 assert.deepEqual([...new Set(app.match(/keep\('[^']+'/g))],["keep('milseo_pending'"]);
 assert.match(app,/keep\('milseo_pending',\{orderId:res\.data\.orderId,claim:res\.data\.claim,collection:selected,at:Date\.now\(\)\}\)/);
 assert.equal((app.match(/localStorage\./g)||[]).length,6,'only claim and optional checkout draft storage helpers touch localStorage');
 const checkout=app.slice(app.indexOf('function checkoutOptions('),app.indexOf('function resumeCheckout('));
 assert.match(checkout,/opt\.type='checkbox'/);assert.doesNotMatch(checkout,/opt\.checked\s*=|opt\.defaultChecked\s*=/);
 assert.match(checkout,/if\(opt\.checked&&lastChart\)\{remember\(\)/);
 assert.match(checkout,/writeCheckoutDraft\(\{locale:lang,topic:selectedTopic,product,fields,aKey:/);
 assert.match(app,/CHECKOUT_TTL=30\*60\*1000/);
 assert.match(app,/input\.value='';unlockIntent=false;clearCheckoutDraft\(\)/);
});

test('Japanese headings may wrap on phones',()=>{
 assert.match(read('v2/style.css'),/html\[lang=ja\] \*\{word-break:normal;line-break:strict\}/);
});
