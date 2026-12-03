import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {buildPages,SITE} from '../scripts/seo-pages.mjs';
import {categories} from '../v2/catalog.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');

test('committed search pages are up to date with the generator',()=>{
 const pages=buildPages();
 assert.equal(pages.size,166);
 for(const [path,content] of pages){assert.ok(existsSync(new URL('../'+path,import.meta.url)),path+' missing: run node scripts/seo-pages.mjs');assert.equal(read(path),content,path+' is stale: run node scripts/seo-pages.mjs');}
});

test('every question has a page in each language with its own title, canonical and hreflang alternates',()=>{
 const titles=new Set();
 for(const [lang,prefix] of [['ko',''],['en','en/'],['ja','ja/']])for(const c of categories)for(const q of c.questions){
  const path=prefix+'q/'+q.id+'/index.html',html=read(path);
  assert.match(html,new RegExp('<html lang="'+lang+'">'));
  const title=html.match(/<title>([^<]+)<\/title>/)[1];assert.ok(title.includes(q.title[lang].replace(/&/g,'&amp;')),path);titles.add(title);
  assert.match(html,new RegExp('<link rel="canonical" href="'+SITE+'/'+prefix+'q/'+q.id+'/">'));
  for(const l of ['ko','en','ja','x-default'])assert.match(html,new RegExp('hreflang="'+l+'"'),path);
  assert.match(html,/"@type":"FAQPage"/);
  assert.match(html,new RegExp('href="/'+prefix+'\\?topic='+q.id+'"'),'call to action opens the question in the app');
  assert.match(html,/<meta name="description" content="[^"]{60,}">/);
  assert.doesNotMatch(html,/\$\s?\d|\d원|USD|price|가격|価格/i,path+' shows a price: prices appear only when the visitor opens the full reading in the app');
  if(lang!=='ko')assert.doesNotMatch(html.replace(/<div class="language">[\s\S]*?<\/div>/,'').replace(/hreflang="ko"[^>]*>[^<]*/g,''),/[가-힣]/,path+' leaks Korean (the language menu may name 한국어)');
 }
 assert.equal(titles.size,96,'titles are unique');
});

test('every question page opens with its own introduction in its own language',async()=>{
 const {INTRO}=await import('../scripts/seo-intros.mjs');
 const ids=categories.flatMap(c=>c.questions.map(q=>q.id));
 for(const [lang,prefix,min] of [['ko','',120],['en','en/',250],['ja','ja/',95]]){
  assert.deepEqual(Object.keys(INTRO[lang]).sort(),[...ids].sort(),lang+' intros cover exactly the 32 questions');
  assert.equal(new Set(Object.values(INTRO[lang])).size,32,lang+' intros are unique');
  for(const id of ids){
   const text=INTRO[lang][id],html=read(prefix+'q/'+id+'/index.html');
   assert.ok(text.length>=min,lang+' '+id+' intro too short: '+text.length);
   assert.ok(html.includes('<p class="seo-lead">'+text.replace(/&/g,'&amp;').replace(/"/g,'&quot;')+'</p>'),lang+' '+id+' intro not under the title');
   assert.doesNotMatch(text,/\$\s?\d|\d원|USD|price|가격|価格/i);
   if(lang!=='ko')assert.doesNotMatch(text,/[가-힣]/,lang+' '+id+' leaks Korean');
  }
 }
 const descriptions=new Set();for(const c of categories)for(const q of c.questions)for(const p of ['','en/','ja/'])descriptions.add(read(p+'q/'+q.id+'/index.html').match(/<meta name="description" content="([^"]+)">/)[1]);
 assert.equal(descriptions.size,96,'search snippets are unique');
});

test('language homes and the app read the language from the path; old v1 links land on them',()=>{
 for(const lang of ['en','ja']){const html=read(lang+'/index.html');assert.match(html,new RegExp('<html lang="'+lang+'">'));assert.match(html,new RegExp('<link rel="canonical" href="'+SITE+'/'+lang+'/">'));assert.match(html,new RegExp('<option value="'+lang+'"[^>]* selected>'));assert.match(html,/class="question-index"/);}
 const home=read('index.html');assert.match(home,/hreflang="en" href="[^"]+\/en\/"/);assert.equal((home.match(/href="\/q\//g)||[]).length,32,'the Korean home links every question page');
 const app=read('v2/app.mjs');assert.match(app,/const pathLang=/);assert.match(app,/get\('topic'\)/);
 assert.match(read('robots.txt'),/Sitemap: .*sitemap\.xml/);
 assert.match(read('.assetsignore'),/^scripts\/\*\*$/m);
});
