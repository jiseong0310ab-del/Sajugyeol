import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const read=(path)=>readFileSync(resolve(root,path),'utf8');
const workerSource=read('_worker.js');
const {handler}=new Function(workerSource.replace('export default {','const handler = {')+'\nreturn {handler};')();

test('static assets block referrer leaks, embedding and content sniffing',()=>{
 const headers=read('_headers');
 assert.match(headers,/\/\*\s*\n/);
 assert.match(headers,/Referrer-Policy:\s*no-referrer/i);
 assert.match(headers,/X-Frame-Options:\s*DENY/i);
 assert.match(headers,/X-Content-Type-Options:\s*nosniff/i);
 assert.match(headers,/Permissions-Policy:/);
});

test('API responses independently protect tokens and disable caches',async()=>{
 const result=await handler.fetch(new Request('https://sajugyeol.test/api/unknown-route'),{});
 assert.equal(result.status,404);
 assert.equal(result.headers.get('cache-control'),'no-store');
 assert.equal(result.headers.get('referrer-policy'),'no-referrer');
 assert.equal(result.headers.get('x-frame-options'),'DENY');
 assert.equal(result.headers.get('x-content-type-options'),'nosniff');
});

test('both purchase returns remove URL bearer tokens and only resume a marked session',()=>{
 const personal=read('index.html');
 const pair=read('compatibility.js');
 for(const [page,source] of [['personal',personal],['pair',pair]]){
  assert.match(source,/sessionStorage\.setItem\(RETURN_TOKEN_KEY/ ,page);
  assert.match(source,/sessionStorage\.getItem\(RETURN_TOKEN_KEY/ ,page);
  assert.match(source,/purchase_check=1/,page);
  assert.match(source,/params\.get\('purchase_check'\)===\s*'1'/,page);
  assert.match(source,/Date\.now\(\)-pending\.createdAt\s*<\s*30\*60\*1000/,page);
  assert.match(source,/clearPaymentReturn\(\)/,page);
  assert.match(source,/history\.replaceState/,page);
 }
});

test('preview and normal deployment must not automatically enable payments',()=>{
 const settings=JSON.parse(read('wrangler.jsonc'));
 assert.equal(settings.previews.vars.ENABLE_PAYMENTS,'false');
 assert.equal(settings.previews.vars.LEGAL_READY,'false');
 assert.match(workerSource,/ENABLE_PAYMENTS/);
 assert.match(workerSource,/LEGAL_READY/);
});
