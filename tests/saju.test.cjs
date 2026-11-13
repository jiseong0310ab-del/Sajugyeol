const fs=require('node:fs'),assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8'),js=fs.readFileSync('advanced.js','utf8'),worker=fs.readFileSync('_worker.js','utf8');
for(const m of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g))if(m[1].trim())new Function(m[1]);
new Function(js);
assert(html.includes('17개 장')&&html.includes('focus-topic')&&html.includes('saju:calculated'));
assert(worker.includes('const PRICE_KRW = 10000;'));
const o=new Function(worker.replace('export default {','const gateway = {')+'; return {report,fortuneStage};')();
assert.equal(o.fortuneStage(0,11),'장생');assert.equal(o.fortuneStage(1,3),'건록');
let count=0;for(let s=0;s<10;s++)for(let b=0;b<12;b++){
const p={year:{s,b},month:{s:(s+3)%10,b:(b+3)%12},day:{s,b},hour:{s:(s+6)%10,b:(b+5)%12}};
for(const concern of ['general','family','money','career','relationships','later']){
const r=o.report(p,{sex:'male',year:1970+s,startYears:5.4,concern});
assert.equal(r.sections.length,17);assert(r.sections.some(x=>x.title.includes('特別章')));
assert(r.sections.some(x=>x.title.includes('12운성')));count++;
}}
const absence=o.report({year:{s:0,b:8},month:{s:3,b:3},day:{s:4,b:0},hour:null},{sex:'unspecified'});
assert.equal(absence.methodology.daeun,false);
for(const page of ['legal.html','terms.html','privacy.html','refund.html'])assert(fs.existsSync(page),page+' missing');
assert(html.includes('checkout-policy-ack')&&html.includes('required>'));
console.log('PASS: '+count+' reports, frontend syntax, 12-unseong, 10,000 KRW and legal disclosures.');