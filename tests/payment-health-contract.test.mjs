import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const workerSource=readFileSync(new URL('../_worker.js',import.meta.url),'utf8');
const personalSource=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const compatibilitySource=readFileSync(new URL('../compatibility.js',import.meta.url),'utf8');
const {handler}=new Function(workerSource.replace('export default {','const handler = {')+'\nreturn {handler};')();

const readyEnv={
  PAYAPP_USERID:'test-seller',
  PAYAPP_LINKKEY:'test-link-key',
  PAYAPP_LINKVAL:'test-link-value',
  PAYAPP_REQUEST_KEY:'test-request-key',
  ENABLE_PAYMENTS:'true',
  LEGAL_READY:'true',
  DB:{
    prepare(sql){
      assert.match(sql,/SELECT order_id FROM orders LIMIT 0/);
      return {all:async()=>({results:[]})};
    }
  }
};

const health=async(env)=>{
  const response=await handler.fetch(new Request('https://sajugyeol.test/api/health'),env);
  assert.equal(response.status,200);
  return response.json();
};

test('health returns one public paymentReady signal that includes D1 and both release gates',async()=>{
  assert.deepEqual(await health(readyEnv),{ok:true,paymentReady:true,price:10000});
  assert.equal((await health({...readyEnv,ENABLE_PAYMENTS:'false'})).paymentReady,false);
  assert.equal((await health({...readyEnv,LEGAL_READY:'false'})).paymentReady,false);
  assert.equal((await health({...readyEnv,DB:undefined})).paymentReady,false);
  assert.equal((await health({...readyEnv,DB:{prepare:()=>({all:async()=>{throw Error('DB unavailable')}})}})).paymentReady,false);
});

test('personal and compatibility checkouts consume paymentReady without requiring removed health fields',()=>{
  assert.match(personalSource,/if\(!data\.paymentReady\)/);
  assert.match(compatibilitySource,/!health\.paymentReady/);
  assert.doesNotMatch(personalSource,/data\.storageReady/);
  assert.doesNotMatch(compatibilitySource,/health\.storageReady/);
});
