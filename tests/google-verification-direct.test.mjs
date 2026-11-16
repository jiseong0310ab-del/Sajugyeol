import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const filename='google4c25c28936d41843.html';
const expected='google-site-verification: '+filename;

test('Google ownership file is returned directly at the exact .html path',async()=>{
 const source=readFileSync(new URL('../_worker.js',import.meta.url),'utf8');
 const config=readFileSync(new URL('../wrangler.jsonc',import.meta.url),'utf8');
 const uploaded=readFileSync(new URL('../'+filename,import.meta.url),'utf8');
 assert.equal(uploaded,expected,'The verification file must stay byte-for-byte unchanged.');
 assert.ok(config.includes('"/'+filename+'"'),'Cloudflare must run the Worker before static HTML redirects.');
 const mod=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
 const path='https://sajugyeol.dark-smoke-6a9b.workers.dev/'+filename;
 const response=await mod.default.fetch(new Request(path),{});
 assert.equal(response.status,200);
 assert.equal(response.headers.get('Location'),null);
 assert.match(response.headers.get('Content-Type')||'',/text\/html/);
 assert.equal(await response.text(),expected);
 const head=await mod.default.fetch(new Request(path,{method:'HEAD'}),{});
 assert.equal(head.status,200);
 assert.equal(await head.text(),'');
});
