import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';

const source=readFileSync(new URL('../_worker.js',import.meta.url),'utf8');
const {handler}=new Function(source.replace('export default {','const handler = {')+'\nreturn {handler};')();
const root='https://sajugyeol.test';
const readyEnv={PAYAPP_USERID:'seller',PAYAPP_LINKKEY:'link-key',PAYAPP_LINKVAL:'link-value',PAYAPP_REQUEST_KEY:'request-key',ENABLE_PAYMENTS:'true',LEGAL_READY:'true'};

function checkoutRequest(ip){
 return new Request(root+'/api/create-checkout',{method:'POST',headers:{'Content-Type':'application/json','Origin':root,'CF-Connecting-IP':ip},
  body:JSON.stringify({kind:'compatibility',pair:{a:{y:2004,m:3,d:10},b:{y:2006,m:7,d:12}},subjectKey:'a'.repeat(64),phone:'01012341234',requestId:'12345678-1234-4234-9234-123456789012'})});
}

test('owner preview rejects oversized bodies from the stream, not after buffering',async()=>{
 const env={ENABLE_ADMIN_PREVIEW:'true',ADMIN_PREVIEW_KEY:'k'.repeat(40)};
 const response=await handler.fetch(new Request(root+'/api/admin-preview',{method:'POST',
  headers:{'Content-Type':'application/json','X-Sajugyeol-Preview-Key':'k'.repeat(40)},body:'x'.repeat(5000)}),env);
 assert.equal(response.status,413);
});

test('wrangler keeps the per-IP limiter for the upcoming v2 checkout and has no v1 purge cron',()=>{
 const config=JSON.parse(readFileSync(new URL('../wrangler.jsonc',import.meta.url),'utf8'));
 const limiter=config.ratelimits.find(x=>x.name==='CHECKOUT_LIMITER');
 assert.ok(limiter&&[10,60].includes(limiter.simple.period)&&/^\d+$/.test(limiter.namespace_id));
 assert.deepEqual(config.triggers,{crons:[]},'v1 orders are kept, not purged; the empty list removes the old deployed cron');
});
