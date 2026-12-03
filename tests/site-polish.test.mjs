import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {buildPages,SITE} from '../scripts/seo-pages.mjs';
import {ALL_LANGS,langPaths} from '../scripts/seo-shared.mjs';
import {categories} from '../v2/catalog.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const ids=['',...categories.flatMap(c=>c.questions.map(q=>q.id))];
// Every public page: [language, path on the site, file in the repository]
const pages=ids.flatMap(id=>ALL_LANGS.map(l=>{const path=langPaths(id)[l];return [l,id,path,path.slice(1)+'index.html'];}));

test('one language menu with the same five languages on every page, opening the same page in each language',()=>{
 assert.equal(pages.length,165);
 for(const [lang,id,path,file] of pages){
  const html=read(file),menu=html.match(/<div class="language">([\s\S]*?)<\/div>/);
  assert.ok(menu,file+' has the language menu');
  assert.equal(html.match(/<div class="language">/g).length,1,file);
  assert.doesNotMatch(html,/<nav class="language"/,file+' still has the old link list');
  assert.doesNotMatch(menu[1],/<a /,file+' has a stray link next to the menu');
  const opts=[...menu[1].matchAll(/<option value="([^"]+)"[^>]*data-href="([^"]+)"[^>]*>/g)].map(m=>[m[1],m[2]]);
  assert.deepEqual(opts.map(o=>o[0]),ALL_LANGS,file);
  const own=menu[1].match(/<option value="([^"]+)"[^>]* selected>/);
  if(lang==='ko'&&id==='')assert.ok(!own||own[1]==='ko',file);else assert.equal(own?.[1],lang,file+' marks its own language');
  if(id)for(const [l,href] of opts)assert.equal(href,langPaths(id)[l],file+' → '+l+' opens the same question');
  else for(const [l,href] of opts)assert.equal(href,langPaths('')[l],file);
  const app=lang==='ko'||lang==='en'||lang==='ja'?id==='':false;
  if(!app)assert.match(html,/<script defer src="\/v2\/lang-switch\.js"><\/script>/,file+' loads the menu script');
 }
 const js=read('v2/lang-switch.js');assert.match(js,/data-lang-switch/);assert.match(js,/pageshow/);
 const app=read('v2/app.mjs');assert.match(app,/if\(!LANG_HOME\[e\.target\.value\]\)\{const href=e\.target\.selectedOptions\[0\]\?\.dataset\.href/,'Chinese options leave the ko/en/ja app');
});

test('all five languages of a page point at each other (hreflang) and the sitemap lists the whole cluster',()=>{
 const byUrl=new Map(pages.map(([l,id,path,file])=>[SITE+path,{l,file}]));
 for(const [lang,id,path,file] of pages){
  const html=read(file),alts=Object.fromEntries([...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">/g)].map(m=>[m[1],m[2]]));
  assert.deepEqual(Object.keys(alts).sort(),[...ALL_LANGS,'x-default'].sort(),file);
  assert.equal(alts[lang],SITE+path,file+' lists itself');
  for(const l of ALL_LANGS){const other=byUrl.get(alts[l]);assert.ok(other,alts[l]);assert.match(read(other.file),new RegExp('hreflang="'+lang+'" href="'+SITE+path+'"'),other.file+' points back to '+file);}
 }
 const sm=read('sitemap.xml'),urls=sm.match(/<url>[\s\S]*?<\/url>/g);
 assert.equal(urls.length,165);
 for(const u of urls)assert.equal((u.match(/<xhtml:link /g)||[]).length,6,u.slice(0,120));
});

test('site icon for browser tabs, bookmarks and search results on every page',()=>{
 for(const f of ['favicon.ico','favicon.svg','apple-touch-icon.png'])assert.ok(existsSync(new URL('../'+f,import.meta.url)),f);
 const ico=readFileSync(new URL('../favicon.ico',import.meta.url));
 assert.equal(ico.readUInt16LE(2),1);const n=ico.readUInt16LE(4),sizes=[];for(let i=0;i<n;i++)sizes.push(ico[6+16*i]||256);
 assert.deepEqual(sizes.sort((a,b)=>a-b),[16,32,48]);
 assert.match(read('favicon.svg'),/^<svg [^>]*viewBox="0 0 64 64"/);
 for(const [,,,file] of pages){const html=read(file);for(const tag of ['<link rel="icon" href="/favicon.ico" sizes="32x32">','<link rel="icon" href="/favicon.svg" type="image/svg+xml">','<link rel="apple-touch-icon" href="/apple-touch-icon.png">'])assert.ok(html.includes(tag),file+' '+tag);}
 assert.doesNotMatch(read('.assetsignore'),/favicon|apple-touch/);
});

test('small display fixes stay fixed',()=>{
 const css=read('v2/style.css');
 assert.match(css,/\[tabindex="-1"\]:focus\{outline:none\}/,'no red box around the title the app focuses');
 assert.match(css,/\.seo-list\.locked-chapters\{list-style:none;/,'no bullet next to 密 on question pages');
 assert.match(css,/\.hero #intro,\.hero \.hero-intro\{font-size:15px;line-height:1\.75;color:#d4e0d7/,'Chinese hero intro is light on the dark hero');
 assert.match(css,/\.hero-art:after\{content:"";position:absolute;inset:0;background:linear-gradient\(90deg,#213c38/,'desktop hero art fades into the panel');
 for(const p of ['zh/index.html','zh-tw/index.html']){const html=read(p);assert.match(html,/<p class="hero-intro">/);assert.match(html,/<main class="zh-main zh-home">/);assert.doesNotMatch(html,/审核期间|審核期間|实际开放状态|實際開放狀態/,p+' pre-launch wording');}
 const zh=read('zh/app.mjs');
 assert.match(zh,/el\('p',y\.rest,'sealed-blur'\);rest\.setAttribute\('aria-hidden','true'\)/,'the rest of the sealed chapter is blurred');
 assert.doesNotMatch(zh,/zh-blur/);
 assert.match(zh,/'price-option all-option':'price-option'/);
 assert.match(zh,/'seo-list locked-chapters'/);
 const zcss=read('zh/style.css');assert.doesNotMatch(zcss,/\.language\{flex-wrap:wrap/);assert.match(zcss,/\.zh-collection li\{margin:0;padding:6px 0;break-inside:avoid\}/);
 // Japanese headline breaks between phrases (never inside でしょう) in the page and in the app.
 assert.match(read('ja/index.html'),/<h1 id="headline">あなたの四柱には、<br>どんな物語が<br>あるのでしょう。<\/h1>/);
 assert.match(read('v2/app.mjs'),/"headline":"あなたの四柱には、\\nどんな物語が\\nあるのでしょう。"/);
});

test('birthplace list reads in Korean and Japanese',()=>{
 const g=read('global-saju.js'),names=[...g.slice(g.indexOf('CITIES=['),g.indexOf('];',g.indexOf('CITIES=['))).matchAll(/\['([^']+)','[^']+',/g)].map(m=>m[1]);
 assert.equal(names.length,26);
 const app=read('v2/app.mjs'),map=JSON.parse(app.match(/const CITY_NAMES=(\{.*?\}\});/)[1]);
 for(const l of ['ko','ja'])for(const n of names)assert.ok(map[l][n],l+' '+n);
 assert.match(app,/CITY_NAMES\[lang\]\?\.\[name\]\|\|name\+' · '/);
});

test('generator output still matches the committed pages',()=>{const out=buildPages();for(const [path,body] of out)assert.equal(read(path),body,path);});
