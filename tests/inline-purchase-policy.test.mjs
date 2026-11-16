import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';

const index=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const pair=readFileSync(new URL('../compatibility.html',import.meta.url),'utf8');
const guide=readFileSync(new URL('../guide.html',import.meta.url),'utf8');

test('standalone legal page is removed without leaving broken links',()=>{
 assert.equal(existsSync(new URL('../legal.html',import.meta.url)),false);
 for(const [page,source] of [['index',index],['compatibility',pair],['guide',guide]]){
  assert.doesNotMatch(source,/href=['"]\/?legal\.html['"]/i,page);
 }
 assert.match(index,/id="purchase-policy"/);
 assert.match(pair,/href="\/#purchase-policy"/);
 assert.match(guide,/href="\/#purchase-policy"/);
});

test('purchase policy remains accessible and covers both paid products',()=>{
 for(const phrase of ['10,000원','17개 장','16개 장','취소 및 환불','중복 결제','개인정보','페이앱','고객 문의처','sajugyeol1@gmail.com']){
  assert.ok(index.includes(phrase),'Missing purchase disclosure: '+phrase);
 }
 assert.match(index,/<details class="policy-details">/);
 assert.match(index,/id="checkout-terms"/);
 assert.match(index,/href="\/#purchase-policy" target="_blank"/);
});
