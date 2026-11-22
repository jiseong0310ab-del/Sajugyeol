import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const source=readFileSync(new URL('../_worker.js',import.meta.url),'utf8');
const headers=readFileSync(new URL('../_headers',import.meta.url),'utf8');
const {handler}=new Function(source.replace('export default {','const handler = {')+'\nreturn {handler};')();
const env={
 DB:{prepare(){throw Error('Large request must be rejected before querying database');}},
 PAYAPP_USERID:'seller',PAYAPP_LINKKEY:'link',PAYAPP_LINKVAL:'val',PAYAPP_REQUEST_KEY:'request',
 ENABLE_PAYMENTS:'true',LEGAL_READY:'true'
};
const post=(path,body)=>handler.fetch(new Request('https://sajugyeol.test'+path,{method:'POST',headers:{'content-type':path.includes('feedback')?'application/x-www-form-urlencoded':'application/json'},body}),env);

test('public assets restrict third-party scripts and embeds',()=>{
 assert.match(headers,/Content-Security-Policy:/);
 for(const clause of ["default-src 'self'","object-src 'none'","frame-ancestors 'none'","connect-src 'self'"])assert.ok(headers.includes(clause),clause);
 assert.doesNotMatch(headers,/unsafe-eval/);
});
