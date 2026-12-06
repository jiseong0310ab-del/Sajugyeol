// v2 payments and entitlements (server-only; never served as a static asset).
//
// Korea: PayApp checkout in KRW. One purchase opens one collection (or every collection with the
// complete pass) for the birth chart that was bought. Access lives in a signed HttpOnly cookie that
// lists order ids; every read re-checks the order in D1, so a refund or cancellation revokes access.
// A recovery code (shown once after payment) re-adds an order to a new browser or device.
//
// Secrets come from Cloudflare secrets only: PAYAPP_USERID, PAYAPP_LINKKEY, PAYAPP_LINKVAL,
// PAYAPP_REQUEST_KEY, ENTITLEMENT_SECRET (32+ characters; never rotate it after launch: rotating it
// signs every buyer out and changes the recovery codes shown to them).
// Gates: ENABLE_PAYMENTS="true" and LEGAL_READY="true" (seller notice published) before checkout opens.
import {categories,allPass,findCategory,chartKey,purchaseQuote,isSold,CORRECTION_HOURS} from '../v2/catalog.mjs';
import {validChart} from '../v2/saju-core.mjs';
import {paidCollection,supportsPaidLocale} from './premium-engine.mjs';

const COOKIE='milseo_ent';
const COOKIE_MAX_AGE=60*60*24*400;
const MAX_ORDERS=24;
const PAYAPP_API='https://api.payapp.kr/oapi/v2';
const PAYAPP_HOSTS=new Set(['payapp.kr','www.payapp.kr','m.payapp.kr']);
const CANCEL_STATES=new Set(['9','64','70','71','8','32']);
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const RECOVERY_ALPHABET='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const PRODUCTS=new Set([...categories.map(c=>c.id),allPass.id]);
const LOCALES=new Set(['ko','en','ja','zh-Hans','zh-Hant']);

const SCHEMA=[
 `CREATE TABLE IF NOT EXISTS v2_orders (
  order_id TEXT PRIMARY KEY,
  product TEXT NOT NULL,
  locale TEXT NOT NULL,
  currency TEXT NOT NULL,
  amount INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','paid','cancelled')),
  provider TEXT NOT NULL DEFAULT 'payapp',
  mul_no TEXT UNIQUE,
  claim_hash TEXT NOT NULL,
  recovery_hash TEXT NOT NULL UNIQUE,
  chart TEXT NOT NULL,
  last_event_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  paid_at TEXT
 )`,
 'CREATE INDEX IF NOT EXISTS idx_v2_orders_mul_no ON v2_orders(mul_no)'
];
const schemaReady=new WeakSet();
async function ensureSchema(db){
 if(schemaReady.has(db))return;
 for(const sql of SCHEMA)await db.prepare(sql).run();
 schemaReady.add(db);
}

const SECURITY={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY'};
function json(payload,status=200,extra={}){return new Response(JSON.stringify(payload),{status,headers:{'Content-Type':'application/json; charset=utf-8',...SECURITY,...extra}});}
function plain(text,status=200){return new Response(text,{status,headers:{'Content-Type':'text/plain; charset=utf-8',...SECURITY}});}
const fail=(code,status=400)=>json({error:code},status);

export const paymentsReady=env=>Boolean(env.DB&&env.PAYAPP_USERID&&env.PAYAPP_LINKKEY&&env.PAYAPP_LINKVAL&&env.PAYAPP_REQUEST_KEY&&entitlementSecret(env)&&env.ENABLE_PAYMENTS==='true'&&env.LEGAL_READY==='true');
const entitlementSecret=env=>typeof env.ENTITLEMENT_SECRET==='string'&&env.ENTITLEMENT_SECRET.length>=32?env.ENTITLEMENT_SECRET:null;
const entitlementReady=env=>Boolean(env.DB&&entitlementSecret(env));

function equalSecret(a,b){if(typeof a!=='string'||typeof b!=='string'||a.length!==b.length)return false;let d=0;for(let i=0;i<a.length;i++)d|=a.charCodeAt(i)^b.charCodeAt(i);return d===0;}
const hex=buf=>[...new Uint8Array(buf)].map(x=>x.toString(16).padStart(2,'0')).join('');
const sha256=async s=>hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)));
async function hmac(secret,message){
 const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);
 return hex(await crypto.subtle.sign('HMAC',key,new TextEncoder().encode(message)));
}
const randomHex=n=>hex(crypto.getRandomValues(new Uint8Array(n)));
const b64u=s=>btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const unb64u=s=>atob(s.replace(/-/g,'+').replace(/_/g,'/'));

async function readBody(request,maxBytes){
 const hint=request.headers.get('content-length');
 if(hint!==null&&Number(hint)>maxBytes)return null;
 if(!request.body)return '';
 const reader=request.body.getReader(),decoder=new TextDecoder();let bytes=0,text='';
 try{for(;;){const chunk=await reader.read();if(chunk.done)break;bytes+=chunk.value.byteLength;if(bytes>maxBytes){await reader.cancel();return null;}text+=decoder.decode(chunk.value,{stream:true});}return text+decoder.decode();}
 catch{return null}finally{try{reader.releaseLock()}catch{}}
}
async function readJson(request,maxBytes=8192){const text=await readBody(request,maxBytes);if(text==null)return null;try{const v=JSON.parse(text);return v&&typeof v==='object'?v:null;}catch{return null}}
const sameOrigin=(request,url)=>{const origin=request.headers.get('origin');return !origin||origin===url.origin;};
async function limited(env,scope,request){
 if(!env.CHECKOUT_LIMITER)return false;
 try{return !(await env.CHECKOUT_LIMITER.limit({key:scope+':'+(request.headers.get('cf-connecting-ip')||'unknown')})).success;}catch{return false}
}

// Only the pillars and the three calculation inputs are stored: no birth date, time, place or name.
export function cleanPerson(v){
 if(!v||typeof v!=='object')return null;
 const pick=p=>p&&typeof p==='object'?{s:p.s,b:p.b}:null;
 const chart={year:pick(v.year),month:pick(v.month),day:pick(v.day),hour:v.hour==null?null:pick(v.hour)};
 if(!validChart(chart))return null;
 const m=v.meta&&typeof v.meta==='object'?v.meta:{};
 const birthYear=Number.isInteger(m.birthYear)&&m.birthYear>=1890&&m.birthYear<=2100?m.birthYear:null;
 if(birthYear===null)return null;
 const sex=m.sex==='male'||m.sex==='female'?m.sex:null;
 const startYears=typeof m.startYears==='number'&&Number.isFinite(m.startYears)&&m.startYears>=0&&m.startYears<=12?Math.round(m.startYears*10)/10:null;
 return {...chart,meta:{sex,birthYear,startYears:sex?startYears:null}};
}

async function cookieOrders(request,env){
 const secret=entitlementSecret(env);if(!secret)return [];
 const raw=(request.headers.get('cookie')||'').split(/;\s*/).find(x=>x.startsWith(COOKIE+'='))?.slice(COOKIE.length+1)||'';
 const [body,sig]=raw.split('.');
 if(!body||!sig||!equalSecret(sig,await hmac(secret,'ent:'+body)))return [];
 try{const ids=JSON.parse(unb64u(body));return Array.isArray(ids)?[...new Set(ids.filter(x=>typeof x==='string'&&UUID.test(x)))].slice(-MAX_ORDERS):[];}catch{return []}
}
async function setCookie(env,ids,url){
 const body=b64u(JSON.stringify([...new Set(ids)].slice(-MAX_ORDERS)));
 return COOKIE+'='+body+'.'+await hmac(entitlementSecret(env),'ent:'+body)+'; Path=/api/v2; HttpOnly; SameSite=Lax; Max-Age='+COOKIE_MAX_AGE+(url.protocol==='https:'?'; Secure':'');
}
export async function recoveryCode(secret,orderId){
 const h=await hmac(secret,'recovery:'+orderId);let code='';
 for(let i=0;i<12;i++)code+=RECOVERY_ALPHABET[parseInt(h.slice(i*2,i*2+2),16)%32];
 return code.slice(0,4)+'-'+code.slice(4,8)+'-'+code.slice(8);
}
const normalizeCode=s=>String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
const recoveryHash=code=>sha256('recovery:'+normalizeCode(code));
const productTitle=id=>id===allPass.id?allPass.title.ko:findCategory(id)?.title.ko;
const priceTag=(product,amount)=>'MILSEO_'+product+'_'+amount;
const coversCollection=(product,collection)=>product===allPass.id||product===collection;

const ORDER_COLUMNS='order_id,product,status,amount,currency,paid_at,provider,chart';
const paidAtMs=v=>v?Date.parse(String(v).replace(' ','T')+'Z'):NaN;
// What the browser may know about a paid order: never the claim or recovery secrets.
function publicOrder(row){
 let chart=null;try{chart=JSON.parse(row.chart)}catch{}
 const who=p=>p?{day:{s:p.day.s,b:p.day.b},birthYear:p.meta?.birthYear??null}:null;
 const paid=paidAtMs(row.paid_at);
 return {orderId:row.order_id,product:row.product,collections:row.product===allPass.id?categories.map(c=>c.id):[row.product],
  amount:row.amount,currency:row.currency,aKey:chartKey(chart?.a),bKey:chartKey(chart?.b),a:who(chart?.a),b:who(chart?.b),
  birthYear:chart?.a?.meta?.birthYear??null,corrected:Boolean(chart?.corrected),
  partners:Object.fromEntries(Object.entries(chart?.partners||{}).map(([topic,p])=>[topic,{key:chartKey(p),...who(p)}])),
  correctable:row.status==='paid'&&!chart?.corrected&&Number.isFinite(paid)&&Date.now()-paid<CORRECTION_HOURS*3600000};
}

async function checkout(request,env,url){
 if(!paymentsReady(env))return fail('payments_unavailable',503);
 if(!sameOrigin(request,url))return fail('forbidden_origin',403);
 if(await limited(env,'checkout',request))return fail('rate_limited',429);
 const data=await readJson(request);if(!data)return fail('bad_request');
 const product=String(data.product||'');
 // New purchases: only the collections still on sale (catalog SOLD) and the bundle.
 if(!PRODUCTS.has(product)||!isSold(product))return fail('unknown_product');
 const a=cleanPerson(data.a),b=data.b==null?null:cleanPerson(data.b);
 if(!a||(data.b!=null&&!b))return fail('chart_required');
 if(product==='relationships'&&!b)return fail('pair_required');
 const phone=String(data.phone||'').replace(/\D/g,'');
 if(!/^01[016789]\d{7,8}$/.test(phone))return fail('phone_invalid');
 const locale=LOCALES.has(data.locale)?data.locale:'ko';
 const requested=String(data.requestId||'').toLowerCase();
 const orderId=UUID.test(requested)?requested:crypto.randomUUID();
 // Price for this buyer and this chart: an already owned product is refused, and the complete pass
 // is charged as an upgrade minus what this browser already paid for the same chart.
 let owned=[];
 try{owned=(await paidOrders(request,env)).rows.map(publicOrder);}catch{return fail('storage_unavailable',503);}
 const topic=typeof data.topic==='string'?data.topic:null;
 const pq=purchaseQuote(product,owned,chartKey(a),b?chartKey(b):null,'KRW',topic);
 if(!pq)return fail('chart_required');
 if(pq.owned)return json({error:'already_owned',order:pq.order},409);
 const amount=pq.amount;
 const claim=randomHex(32),code=await recoveryCode(entitlementSecret(env),orderId);
 // A short-lived duplicate guard across tabs, even before an entitlement cookie exists.
 // Only a keyed fingerprint is stored, never the telephone number itself.
 const pendingKey=await hmac(entitlementSecret(env),JSON.stringify(['pending',phone,product,chartKey(a),product==='relationships'?chartKey(b):null]));
 try{
  await ensureSchema(env.DB);
  const existing=await env.DB.prepare('SELECT status FROM v2_orders WHERE order_id=?').bind(orderId).first();
  if(existing)return fail(existing.status==='cancelled'?'order_cancelled':'order_in_progress',409);
  const inserted=await env.DB.prepare("INSERT INTO v2_orders (order_id,product,locale,currency,amount,claim_hash,recovery_hash,chart) SELECT ?,?,?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM v2_orders WHERE provider='payapp' AND status IN ('pending','paid') AND created_at>=datetime('now','-15 minutes') AND json_extract(chart,'$.pendingKey')=?)")
   .bind(orderId,product,locale,'KRW',amount,await sha256('claim:'+claim),await recoveryHash(code),JSON.stringify({a,b:product==='relationships'||product===allPass.id?b:null,pendingKey,...(pq.credit?{upgrade:{credit:pq.credit,from:pq.creditOrders}}:{})}),pendingKey).run();
  if(inserted?.meta?.changes===0)return fail('order_in_progress',409);
 }catch(e){console.error('v2_checkout_storage',e?.message);return fail('storage_unavailable',503);}
 const abandon=async()=>{try{await env.DB.prepare("UPDATE v2_orders SET status='cancelled',updated_at=datetime('now') WHERE order_id=? AND status='pending' AND mul_no IS NULL").bind(orderId).run();}catch{}};
 const form=new URLSearchParams({cmd:'payrequest',userid:env.PAYAPP_USERID,goodname:'사주밀서 '+productTitle(product)+' 심층 감정서',price:String(amount),recvphone:phone,
  reqaddr:'0',feedbackurl:url.origin+'/api/v2/payapp-feedback',returnurl:url.origin+'/?order='+orderId+'&claim='+claim,
  var1:orderId,var2:priceTag(product,amount),smsuse:'n',checkretry:'y',openpaytype:'card,kakaopay,naverpay,tosspay,applepay,payco,smilepay,rbank'});
 let result;
 try{
  const r=await fetch(PAYAPP_API,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:form.toString()});
  if(!r.ok)throw Error('http_'+r.status);
  result=Object.fromEntries(new URLSearchParams(await r.text()));
 }catch(e){console.error('v2_payapp_unreachable',e?.message);await abandon();return fail('payapp_unavailable',502);}
 const mul=String(result.mul_no||'');let pay=null;try{pay=new URL(result.payurl)}catch{}
 if(result.state!=='1'||!/^\d+$/.test(mul)||!pay||!PAYAPP_HOSTS.has(pay.hostname)){
  // PayApp explains a refusal (wrong userid, unverified seller, blocked amount) in errorMessage.
  console.error('v2_payapp_rejected',JSON.stringify({state:result.state,errno:result.errno,message:result.errorMessage}));
  await abandon();return fail('payapp_rejected',502);
 }
 pay.protocol='https:';
 try{await env.DB.prepare("UPDATE v2_orders SET mul_no=?,updated_at=datetime('now') WHERE order_id=? AND status='pending'").bind(mul,orderId).run();}
 catch{return fail('storage_unavailable',503);}
 return json({url:pay.href,orderId,claim});
}

function seoulStamp(stamp){
 if(!/^\d{14}$/.test(stamp))return null;
 const n=i=>Number(stamp.slice(i[0],i[1])),y=n([0,4]),m=n([4,6]),d=n([6,8]),h=n([8,10]),mi=n([10,12]),s=n([12,14]);
 const t=Date.UTC(y,m-1,d,h-9,mi,s),c=new Date(t+9*3600000);
 return c.getUTCFullYear()===y&&c.getUTCMonth()+1===m&&c.getUTCDate()===d&&c.getUTCHours()===h&&c.getUTCMinutes()===mi?t:null;
}
async function payappFeedback(request,env){
 if(!env.DB||!env.PAYAPP_USERID||!env.PAYAPP_LINKKEY||!env.PAYAPP_LINKVAL||!env.PAYAPP_REQUEST_KEY)return plain('FAIL',503);
 const text=await readBody(request,16384);if(text==null)return plain('FAIL',413);
 const p=new URLSearchParams(text);
 const uid=p.get('userid')||'',stamp=p.get('responsedate')||'',at=seoulStamp(stamp);
 if(!at||Math.abs(Date.now()-at)>20*60000)return plain('FAIL',403);
 const expectedHash=await sha256(uid+stamp+env.PAYAPP_REQUEST_KEY);
 if(!equalSecret(uid,env.PAYAPP_USERID)||!equalSecret(p.get('linkkey')||'',env.PAYAPP_LINKKEY)||!equalSecret(p.get('linkval')||'',env.PAYAPP_LINKVAL)||!equalSecret((p.get('hash')||'').toLowerCase(),expectedHash))return plain('FAIL',403);
 const orderId=p.get('var1')||'',mul=p.get('mul_no')||'',price=p.get('price')||'',state=p.get('pay_state')||'';
 if(!UUID.test(orderId)||!/^\d+$/.test(mul))return plain('FAIL',400);
 let row;
 try{await ensureSchema(env.DB);row=await env.DB.prepare('SELECT product,status,amount,mul_no,last_event_at FROM v2_orders WHERE order_id=?').bind(orderId).first();}
 catch{return plain('FAIL',503)}
 if(!row||String(row.amount)!==price||row.mul_no!==mul||p.get('var2')!==priceTag(row.product,row.amount))return plain('FAIL',400);
 const next=state==='4'?'paid':CANCEL_STATES.has(state)?'cancelled':null;
 // Same or older events are idempotent; a cancellation that shares a second with the approval wins,
 // and a late approval never re-opens a cancelled order.
 const sameSecondCancel=next==='cancelled'&&row.status!=='cancelled'&&stamp===row.last_event_at;
 if(!next||(row.last_event_at&&stamp<=row.last_event_at&&!sameSecondCancel)||(row.status==='cancelled'&&next==='paid'))return plain('SUCCESS');
 try{await env.DB.prepare("UPDATE v2_orders SET status=?,last_event_at=?,updated_at=datetime('now'),paid_at=CASE WHEN ?='paid' THEN datetime('now') ELSE paid_at END WHERE order_id=? AND mul_no=? AND (last_event_at IS NULL OR last_event_at < ? OR (?='cancelled' AND last_event_at = ? AND status <> 'cancelled'))")
  .bind(next,stamp,next,orderId,mul,stamp,next,stamp).run();}
 catch{return plain('FAIL',503)}
 return plain('SUCCESS');
}

async function claimOrder(request,env,url){
 if(!entitlementReady(env))return fail('payments_unavailable',503);
 if(!sameOrigin(request,url))return fail('forbidden_origin',403);
 const data=await readJson(request,1024);if(!data)return fail('bad_request');
 const orderId=String(data.orderId||'').toLowerCase(),claim=String(data.claim||'');
 if(!UUID.test(orderId)||!/^[0-9a-f]{64}$/.test(claim))return fail('order_not_found',404);
 let row;
 try{await ensureSchema(env.DB);row=await env.DB.prepare('SELECT '+ORDER_COLUMNS+',claim_hash FROM v2_orders WHERE order_id=?').bind(orderId).first();}
 catch{return fail('storage_unavailable',503)}
 if(!row||!equalSecret(await sha256('claim:'+claim),row.claim_hash))return fail('order_not_found',404);
 if(row.status!=='paid')return json({status:row.status});
 const ids=[...(await cookieOrders(request,env)).filter(x=>x!==orderId),orderId];
 return json({status:'paid',order:publicOrder(row),recoveryCode:await recoveryCode(entitlementSecret(env),orderId)},200,{'Set-Cookie':await setCookie(env,ids,url)});
}

async function recover(request,env,url){
 if(!entitlementReady(env))return fail('payments_unavailable',503);
 if(!sameOrigin(request,url))return fail('forbidden_origin',403);
 if(await limited(env,'recover',request))return fail('rate_limited',429);
 const data=await readJson(request,1024);if(!data)return fail('bad_request');
 const code=normalizeCode(data.code);
 if(code.length!==12||[...code].some(ch=>!RECOVERY_ALPHABET.includes(ch)))return fail('code_invalid');
 let row;
 try{await ensureSchema(env.DB);row=await env.DB.prepare('SELECT '+ORDER_COLUMNS+' FROM v2_orders WHERE recovery_hash=?').bind(await recoveryHash(code)).first();}
 catch{return fail('storage_unavailable',503)}
 if(!row||row.status!=='paid')return fail('code_invalid',404);
 const ids=[...(await cookieOrders(request,env)).filter(x=>x!==row.order_id),row.order_id];
 return json({status:'paid',order:publicOrder(row)},200,{'Set-Cookie':await setCookie(env,ids,url)});
}

// Valid paid orders from the cookie. Revoked or unknown ids are dropped from the cookie on the way out.
async function paidOrders(request,env){
 const ids=entitlementSecret(env)?await cookieOrders(request,env):[];
 if(!ids.length)return {ids,rows:[]};
 await ensureSchema(env.DB);
 const {results=[]}=await env.DB.prepare('SELECT '+ORDER_COLUMNS+' FROM v2_orders WHERE order_id IN ('+ids.map(()=>'?').join(',')+')').bind(...ids).all();
 const rows=ids.map(id=>results.find(r=>r.order_id===id)).filter(r=>r&&r.status==='paid');
 return {ids,rows};
}
async function entitlements(request,env,url){
 if(!entitlementReady(env))return json({orders:[]});
 let found;try{found=await paidOrders(request,env);}catch{return fail('storage_unavailable',503)}
 const keep=found.rows.map(r=>r.order_id);
 const extra=keep.length!==found.ids.length?{'Set-Cookie':await setCookie(env,keep,url)}:{};
 return json({orders:found.rows.map(publicOrder)},200,extra);
}

async function reading(request,env,url,terms){
 if(!entitlementReady(env))return fail('payments_unavailable',503);
 if(!sameOrigin(request,url))return fail('forbidden_origin',403);
 const data=await readJson(request);if(!data)return fail('bad_request');
 const orderId=String(data.orderId||'').toLowerCase(),collection=String(data.collection||'');
 if(!findCategory(collection))return fail('unknown_product');
 let row;
 try{row=(await paidOrders(request,env)).rows.find(r=>r.order_id===orderId);}catch{return fail('storage_unavailable',503)}
 if(!row||!coversCollection(row.product,collection))return fail('not_entitled',403);
 let chart;try{chart=JSON.parse(row.chart)}catch{return fail('storage_unavailable',503)}
 if(row.provider==='gumroad'){const st=await gumroadStatus(env,row,chart);if(st==='revoked')return fail('license_refunded',403);if(st==='recheck')return fail('license_recheck',403);}
 if(collection==='relationships'&&!chart.b){
  // The complete pass is bought on one chart; the partner for the compatibility collection is
  // attached once, the first time that collection is opened, and stays fixed afterwards.
  const b=row.product===allPass.id?cleanPerson(data.b):null;
  if(!b)return fail('pair_required',409);
  try{
   const r=await env.DB.prepare("UPDATE v2_orders SET chart=json_set(chart,'$.b',json(?)),updated_at=datetime('now') WHERE order_id=? AND json_extract(chart,'$.b') IS NULL").bind(JSON.stringify(b),orderId).run();
   const fresh=await env.DB.prepare('SELECT chart FROM v2_orders WHERE order_id=?').bind(orderId).first();
   chart=JSON.parse(fresh.chart);
   if(!chart.b||r?.success===false)throw Error('bind');
  }catch{return fail('storage_unavailable',503)}
 }
 const locale=supportsPaidLocale(data.locale)?data.locale:'ko';
 const out=paidCollection({collection,a:chart.a,b:collection==='relationships'?chart.b:null,partners:collection==='relationships'?chart.partners||null:null,locale,terms});
 if(!out)return fail('reading_unavailable',500);
 return json({...out,order:publicOrder({...row,chart:JSON.stringify(chart)}),hourKnown:{a:Boolean(chart.a.hour),b:chart.b?Boolean(chart.b.hour):null}});
}

// One correction within 24 hours of payment: the buyer typed the birth details wrong.
// Same product, same person (birth year within one year), only once; the paid reading follows the new chart.
async function correct(request,env,url){
 if(!entitlementReady(env))return fail('payments_unavailable',503);
 if(!sameOrigin(request,url))return fail('forbidden_origin',403);
 const data=await readJson(request);if(!data)return fail('bad_request');
 const orderId=String(data.orderId||'').toLowerCase();
 let row;
 try{row=(await paidOrders(request,env)).rows.find(r=>r.order_id===orderId);}catch{return fail('storage_unavailable',503)}
 if(!row)return fail('not_entitled',403);
 const order=publicOrder(row);
 if(!order.correctable)return fail(order.corrected?'already_corrected':'correction_closed',409);
 let chart;try{chart=JSON.parse(row.chart)}catch{return fail('storage_unavailable',503)}
 const a=cleanPerson(data.a),b=chart.b?cleanPerson(data.b??chart.b):null;
 if(!a||(chart.b&&!b))return fail('chart_required');
 const near=(x,y)=>Math.abs(x.meta.birthYear-y.meta.birthYear)<=1;
 if(!near(a,chart.a)||(chart.b&&!near(b,chart.b)))return fail('correction_person',409);
 if(chartKey(a)===chartKey(chart.a)&&(!chart.b||chartKey(b)===chartKey(chart.b)))return fail('correction_same',409);
 const next={...chart,a,b:chart.b?b:null,corrected:true,correctedFrom:{a:chartKey(chart.a),b:chart.b?chartKey(chart.b):null}};
 try{
  const r=await env.DB.prepare("UPDATE v2_orders SET chart=?,updated_at=datetime('now') WHERE order_id=? AND status='paid' AND json_extract(chart,'$.corrected') IS NULL AND chart=?").bind(JSON.stringify(next),orderId,row.chart).run();
  if(r?.meta?.changes===0)return fail('already_corrected',409);
 }catch{return fail('storage_unavailable',503)}
 return json({status:'corrected',order:publicOrder({...row,chart:JSON.stringify(next)})});
}

// ── International purchases through Gumroad license keys ──
// Gumroad is the merchant of record (card payment, overseas tax, receipt). The buyer pastes the license
// key from the receipt; we verify it with Gumroad, bind it to the chart entered at that moment and add
// the order to the signed cookie. The same key reopens it on any device. We keep the sale id, a hash of
// the key and the key sealed with AES-GCM (to re-check refunds later), never the buyer's e-mail.
// Settings: ENABLE_GLOBAL_PAYMENTS="true" and GUMROAD_PRODUCTS (JSON: product id → {id, url}).
const GUMROAD_VERIFY='https://api.gumroad.com/v2/licenses/verify';
const RECHECK_MS=12*3600000;
// Product map used to verify keys. It stays readable after new sales are closed (ENABLE_GLOBAL_PAYMENTS
// off), so existing buyers keep their access and refunds are still checked; do not delete it while buyers exist.
export function gumroadProducts(env){
 if(!entitlementReady(env))return null;
 let map;try{map=JSON.parse(env.GUMROAD_PRODUCTS||'')}catch{return null}
 const out={};
 for(const id of PRODUCTS){
  const item=map?.[id];if(!item||typeof item!=='object')continue;
  let u;try{u=new URL(String(item.url))}catch{continue}
  if(u.protocol!=='https:'||!(u.hostname==='gumroad.com'||u.hostname.endsWith('.gumroad.com')))continue;
  if(typeof item.id!=='string'||!/^[A-Za-z0-9_=-]{4,80}$/.test(item.id))continue;
  out[id]={id:item.id,url:u.href};
 }
 return Object.keys(out).length?out:null;
}
// New international sales are open only with ENABLE_GLOBAL_PAYMENTS="true".
export const globalConfig=env=>env.ENABLE_GLOBAL_PAYMENTS==='true'?gumroadProducts(env):null;
async function verifyLicense(productId,key){
 let r;
 try{r=await fetch(GUMROAD_VERIFY,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({product_id:productId,license_key:key,increment_uses_count:'false'}).toString()});}
 catch{return {unreachable:true}}
 if(r.status>=500||r.status===429)return {unreachable:true};
 let data=null;try{data=await r.json()}catch{}
 const p=data?.purchase;
 if(!r.ok||!data?.success||!p)return {ok:false};
 const revoked=Boolean(p.refunded||p.chargebacked||(p.disputed&&!p.dispute_won));
 return {ok:!revoked,revoked,saleId:String(p.sale_id||p.id||''),price:Number.isInteger(p.price)?p.price:null};
}
const bytesToB64=b=>btoa(String.fromCharCode(...b));
const b64ToBytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function sealingKey(env){return crypto.subtle.importKey('raw',await crypto.subtle.digest('SHA-256',new TextEncoder().encode('gumroad-seal:'+entitlementSecret(env))),'AES-GCM',false,['encrypt','decrypt']);}
async function seal(env,text){const iv=crypto.getRandomValues(new Uint8Array(12));const ct=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},await sealingKey(env),new TextEncoder().encode(text)));return bytesToB64(iv)+'.'+bytesToB64(ct);}
async function unseal(env,sealed){try{const [iv,ct]=String(sealed).split('.').map(b64ToBytes);return new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv},await sealingKey(env),ct));}catch{return null}}
const licenseHash=key=>sha256('gumroad-license:'+normalizeCode(key));
// Refunds and chargebacks close access: a Gumroad order is re-checked with Gumroad at most every 12 hours.
// Short Gumroad outages do not lock buyers out, but after 7 days without a successful check (Gumroad
// unreachable, or the sealed key unreadable) the buyer is asked to enter the license key again, which
// verifies it afresh and re-seals it.
const GRACE_MS=7*24*3600000;
async function gumroadStatus(env,row,chart){
 const g=chart.gumroad;if(!g)return 'ok';
 const last=Number(g.checked)||0;
 if(Date.now()-last<RECHECK_MS)return 'ok';
 const product=gumroadProducts(env)?.[row.product],key=product?await unseal(env,g.key):null;
 const verdict=key?await verifyLicense(product.id,key):{unreachable:true};
 if(verdict.unreachable){
  if(Date.now()-last<=GRACE_MS)return 'ok';
  console.error('v2_gumroad_recheck_overdue',JSON.stringify({order:row.order_id,days:Math.floor((Date.now()-last)/86400000),key:Boolean(key),product:Boolean(product)}));
  return 'recheck';
 }
 try{
  if(!verdict.ok){await env.DB.prepare("UPDATE v2_orders SET status='cancelled',updated_at=datetime('now') WHERE order_id=?").bind(row.order_id).run();return 'revoked';}
  await env.DB.prepare("UPDATE v2_orders SET chart=json_set(chart,'$.gumroad.checked',?),updated_at=datetime('now') WHERE order_id=?").bind(Date.now(),row.order_id).run();
 }catch{}
 return 'ok';
}
// Compatibility: one purchase covers seven questions, and each may be about a different person. The partner
// given at purchase is the default; each question can be given its own partner once, and is then fixed.
const PAIR_TOPICS=new Set(findCategory('relationships').questions.map(q=>q.id));
async function assignPartner(request,env,url){
 if(!entitlementReady(env))return fail('payments_unavailable',503);
 if(!sameOrigin(request,url))return fail('forbidden_origin',403);
 const data=await readJson(request);if(!data)return fail('bad_request');
 const orderId=String(data.orderId||'').toLowerCase(),topic=String(data.topic||'');
 if(!PAIR_TOPICS.has(topic))return fail('unknown_topic');
 const b=cleanPerson(data.b);if(!b)return fail('chart_required');
 let row;
 try{row=(await paidOrders(request,env)).rows.find(r=>r.order_id===orderId);}catch{return fail('storage_unavailable',503)}
 if(!row||!coversCollection(row.product,'relationships'))return fail('not_entitled',403);
 let chart;try{chart=JSON.parse(row.chart)}catch{return fail('storage_unavailable',503)}
 if(row.provider==='gumroad'){const st=await gumroadStatus(env,row,chart);if(st==='revoked')return fail('license_refunded',403);if(st==='recheck')return fail('license_recheck',403);}
 // Re-read: the license check above may have touched the row.
 let current;
 try{current=(await env.DB.prepare('SELECT chart FROM v2_orders WHERE order_id=?').bind(orderId).first())?.chart;chart=JSON.parse(current);}catch{return fail('storage_unavailable',503)}
 if(chart.partners?.[topic])return fail('partner_fixed',409);
 if(chart.b&&chartKey(chart.b)===chartKey(b))return fail('partner_same',409);
 // A complete pass opened before any partner was set: this person becomes the default for every question.
 const next=chart.b?{...chart,partners:{...(chart.partners||{}),[topic]:b}}:{...chart,b};
 try{
  const r=await env.DB.prepare("UPDATE v2_orders SET chart=?,updated_at=datetime('now') WHERE order_id=? AND status='paid' AND chart=?").bind(JSON.stringify(next),orderId,current).run();
  if(r?.meta?.changes===0)return fail('partner_conflict',409);
 }catch{return fail('storage_unavailable',503)}
 return json({order:publicOrder({...row,chart:JSON.stringify(next)})});
}
async function licenseUnlock(request,env,url){
 // Reopening an existing purchase only needs the product map; binding a new key needs sales to be open.
 const cfg=gumroadProducts(env);if(!cfg)return fail('payments_unavailable',503);
 if(!sameOrigin(request,url))return fail('forbidden_origin',403);
 if(await limited(env,'license',request))return fail('rate_limited',429);
 const data=await readJson(request);if(!data)return fail('bad_request');
 // Gumroad license keys are upper-case hex groups; accept them pasted in any case.
 const key=String(data.key||'').trim().toUpperCase();
 if(!/^[A-Z0-9-]{8,64}$/.test(key))return fail('license_invalid');
 const hash=await licenseHash(key);
 let row;
 try{await ensureSchema(env.DB);row=await env.DB.prepare('SELECT '+ORDER_COLUMNS+' FROM v2_orders WHERE recovery_hash=?').bind(hash).first();}catch{return fail('storage_unavailable',503)}
 // Which Gumroad product is this key for? A known key keeps its product; otherwise try the hint first.
 const hint=PRODUCTS.has(String(data.product))?String(data.product):null;
 const order=row?[row.product]:[hint,...Object.keys(cfg)].filter((id,i,all)=>id&&cfg[id]&&all.indexOf(id)===i);
 let product=null,verdict=null;
 for(const id of order){const v=await verifyLicense(cfg[id].id,key);if(v.unreachable)return fail('gumroad_unavailable',502);if(v.ok||v.revoked){product=id;verdict=v;break;}}
 if(!product)return fail('license_invalid',404);
 if(verdict.revoked||row?.status==='cancelled'){
  if(row&&row.status!=='cancelled'){try{await env.DB.prepare("UPDATE v2_orders SET status='cancelled',updated_at=datetime('now') WHERE order_id=?").bind(row.order_id).run();}catch{}}
  return fail('license_refunded',403);
 }
 const ids=await cookieOrders(request,env);
 if(row){
  // Already bound to a chart: this key reopens it on this device and counts as a fresh check.
  try{
   const updated=await env.DB.prepare("UPDATE v2_orders SET chart=json_set(chart,'$.gumroad.checked',?,'$.gumroad.key',?),updated_at=datetime('now') WHERE order_id=? AND status='paid'").bind(Date.now(),await seal(env,key),row.order_id).run();
   if(updated?.success===false||updated?.meta?.changes===0)return fail('storage_unavailable',503);
  }catch{return fail('storage_unavailable',503)}
  return json({status:'paid',order:publicOrder(row)},200,{'Set-Cookie':await setCookie(env,[...ids.filter(x=>x!==row.order_id),row.order_id],url)});
 }
 if(!globalConfig(env))return fail('payments_unavailable',503);
 if(['zh-Hans','zh-Hant'].includes(data.locale)&&env.ENABLE_CHINESE_PAYMENTS!=='true')return fail('payments_unavailable',503);
 const a=cleanPerson(data.a),b=data.b==null?null:cleanPerson(data.b);
 if(!a||(data.b!=null&&!b))return fail('chart_required');
 if(product==='relationships'&&!b)return fail('pair_required');
 let owned=[];try{owned=(await paidOrders(request,env)).rows.map(publicOrder);}catch{return fail('storage_unavailable',503)}
 if(purchaseQuote(product,owned,chartKey(a),b?chartKey(b):null,'USD',data.topic)?.owned)return fail('already_owned',409);
 const orderId=crypto.randomUUID(),locale=LOCALES.has(data.locale)?data.locale:'en';
 const chart={a,b:product==='relationships'||product===allPass.id?b:null,gumroad:{sale:verdict.saleId,key:await seal(env,key),checked:Date.now()}};
 const amount=verdict.price??(product===allPass.id?allPass.price:findCategory(product).price);
 try{
  await env.DB.prepare("INSERT INTO v2_orders (order_id,product,locale,currency,amount,status,provider,mul_no,claim_hash,recovery_hash,chart,last_event_at,paid_at) VALUES (?,?,?,?,?,'paid','gumroad',?,?,?,?,?,datetime('now'))")
   .bind(orderId,product,locale,'USD',amount,'gumroad:'+verdict.saleId,await sha256('claim:'+randomHex(32)),hash,JSON.stringify(chart),new Date().toISOString()).run();
 }catch(e){
  // A unique sale id that already exists means this sale was bound before under another key spelling.
  if(/UNIQUE/i.test(String(e?.message)))return fail('license_used',409);
  console.error('v2_license_storage',e?.message);return fail('storage_unavailable',503);
 }
 const fresh={order_id:orderId,product,status:'paid',amount,currency:'USD',paid_at:new Date().toISOString().slice(0,19).replace('T',' '),provider:'gumroad',chart:JSON.stringify(chart)};
 return json({status:'paid',order:publicOrder(fresh)},200,{'Set-Cookie':await setCookie(env,[...ids,orderId],url)});
}

export async function handleV2(request,env,{terms=null}={}){
 const url=new URL(request.url),path=url.pathname,method=request.method;
 try{
  if(path==='/api/v2/config'&&method==='GET'){const g=globalConfig(env);return json({payments:{krw:paymentsReady(env),usd:Boolean(g)},chinesePayments:Boolean(g)&&env.ENABLE_CHINESE_PAYMENTS==='true',access:entitlementReady(env),license:Boolean(gumroadProducts(env)),gumroad:g?Object.fromEntries(Object.entries(g).map(([k,v])=>[k,v.url])):null});}
  if(path==='/api/v2/license'&&method==='POST')return await licenseUnlock(request,env,url);
  if(path==='/api/v2/checkout'&&method==='POST')return await checkout(request,env,url);
  if(path==='/api/v2/payapp-feedback'&&method==='POST')return await payappFeedback(request,env);
  if(path==='/api/v2/claim'&&method==='POST')return await claimOrder(request,env,url);
  if(path==='/api/v2/recover'&&method==='POST')return await recover(request,env,url);
  if(path==='/api/v2/entitlements'&&method==='GET')return await entitlements(request,env,url);
  if(path==='/api/v2/reading'&&method==='POST')return await reading(request,env,url,terms);
  if(path==='/api/v2/correct'&&method==='POST')return await correct(request,env,url);
  if(path==='/api/v2/partner'&&method==='POST')return await assignPartner(request,env,url);
  return fail('not_found',404);
 }catch(e){console.error('v2_api_error',path,e?.message);return fail('server_error',500);}
}
