import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {buildDdiPages,SITE,PATH} from '../scripts/seo-ddi.mjs';
import {DDI} from '../scripts/seo-ddi-content.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');

test('committed 띠 pages are up to date with the generator',()=>{
 const pages=buildDdiPages();
 assert.equal(pages.size,27);
 for(const [path,content] of pages){assert.ok(existsSync(new URL('../'+path,import.meta.url)),path+' missing: run node scripts/seo-ddi.mjs');assert.equal(read(path),content,path+' is stale: run node scripts/seo-ddi.mjs');}
});

test('every 띠 page has its own title, description and canonical, sends visitors to the free reading and shows no price',()=>{
 const titles=new Set(),descs=new Set();
 const paths=[PATH.hub,PATH.gHub,...DDI.flatMap(d=>[PATH.sign(d.slug),PATH.gSign(d.slug)])];
 for(const p of paths){
  const html=read(p.slice(1)+'index.html');
  assert.match(html,/<html lang="ko">/);
  titles.add(html.match(/<title>([^<]+)<\/title>/)[1]);
  const desc=html.match(/<meta name="description" content="([^"]{60,})">/);assert.ok(desc,p+' description');descs.add(desc[1]);
  assert.ok(html.includes('<link rel="canonical" href="'+SITE+p+'">'),p+' canonical');
  assert.match(html,/"@type":"FAQPage"/);
  assert.match(html,/href="\/\?topic=(annual|partner)"/,p+' links into the app');
  assert.doesNotMatch(html,/noindex/);
  assert.doesNotMatch(html,/\$\s?\d|\d원|USD|price|가격/i,p+' shows a price');
  assert.doesNotMatch(html,/ads\/frame|adsterra/i,p+' has no ads');
 }
 assert.equal(titles.size,paths.length,'titles are unique');
 assert.equal(descs.size,paths.length,'descriptions are unique');
 const sitemap=read('sitemap-ddi.xml');for(const p of paths)assert.ok(sitemap.includes('<loc>'+SITE+p+'</loc>'),p+' in sitemap');
 assert.match(read('robots.txt'),/^Sitemap: .*\/sitemap-ddi\.xml$/m);
});

test('2027 relations: 삼재 is 돼지·토끼·양, 말 is 육합, 소 is 충',()=>{
 const hub=read('2027/index.html');
 assert.match(hub,/돼지띠, 토끼띠, 양띠/);
 for(const s of ['pig','rabbit','sheep'])assert.match(read('2027/'+s+'/index.html'),/날삼재/);
 for(const s of ['rat','ox','tiger','dragon','snake','horse','monkey','rooster','dog'])assert.match(read('2027/'+s+'/index.html'),/2027년에 삼재에 들지 않습니다/);
 assert.match(read('2027/horse/index.html'),/육합/);
 assert.match(read('2027/ox/index.html'),/충\(冲\)/);
});
