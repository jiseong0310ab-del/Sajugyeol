import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const source=name=>readFileSync(resolve(root,name),'utf8');
const home=source('index.html');
const css=source('conversion-v2.css');
const pair=source('compatibility.html');

test('first-screen promise feels narrative but makes no guaranteed outcome claim',()=>{
 assert.match(home,/당신의 팔자에는/);
 assert.match(home,/아직 펼치지 않은 장/);
 assert.match(home,/내 팔자의 첫 장 펼치기 · 무료/);
 assert.doesNotMatch(home,/운명을 바꿔(?:드립니다|줍니다)|반드시 성공|무조건 적중/);
});

test('a low-pressure invitation leads from free reading to a real first chapter',()=>{
 assert.match(home,/<section id="free-life-first"[^>]*><\/section>\s*<aside class="sealed-invitation"/);
 assert.match(home,/무료 정밀 풀이도 아래에서 계속됩니다/);
 assert.match(home,/<a href="#premium" class="sealed-invitation-link">/);
 assert.match(css,/\.results\.on>\.sealed-invitation\{order:4\}/);
 assert.match(css,/\.results\.on>#free-deep-report\{order:5\}/);
});

test('the paid actual excerpt comes before detailed product inventory',()=>{
 assert.match(css,/#premium>\.personal-premium-preview\{order:6/);
 assert.match(css,/#premium>\.paid-benefit-map\{order:8/);
 assert.match(home,/href="#premium-checkout"/);
 assert.match(home,/id="premium-checkout"/);
 assert.match(home,/마지막 장까지 펼치기/);
 assert.match(home,/네 통의 결말과 17개 장 살펴보기 · 10,000원/);
 assert.match(home,/'teaser-headline'\)\.textContent=STEMS\[s\]/);
 assert.doesNotMatch(home,/그 뒤에 숨은 이야기는\?/);
});

test('both offers disclose exact scope, fee and uncertainty',()=>{
 assert.match(home,/17개 장/);
 assert.match(pair,/16개 장/);
 assert.match(pair,/마지막 장까지 펼치기/);
 for(const page of [home,pair]){
  assert.match(page,/10,000원/);
  assert.match(page,/1회 결제/);
  assert.match(page,/미래 사건|관계의 미래/);
 }
});

test('production HTML is complete and executable, including the final inline script',()=>{
 assert.equal((home.match(/<script\b/g)||[]).length,(home.match(/<\/script>/g)||[]).length,'each script tag must close; a truncated deploy breaks all free readings');
 assert.ok(home.trimEnd().endsWith('</html>'),'HTML must include the end of the document');
 assert.match(home,/initOptions\(\);[\s\S]*?\}\)\(\);\s*<\/script>/,'main reading code must close its IIFE before the script tag');
 assert.match(home,/<script src="\/free-report\.js" defer><\/script><\/body><\/html>/,'free-report script must remain part of the document');
});

test('free reading shows a chart-specific teaser before inviting payment',()=>{
 assert.match(home,/id="invitation-personal-snippet"/);
 assert.match(home,/story\.lead\.split\('\\n\\n'\)\[0\]/);
 assert.match(home,/무료 정밀 풀이도 아래에서 계속됩니다/);
 assert.match(home,/id="personal-premium-line1"/);
 assert.match(home,/id="personal-premium-line2"/);
 assert.match(home,/돈과 인연, 2027년의 흐름까지/);
});
