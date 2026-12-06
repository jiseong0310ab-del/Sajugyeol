// Sealed preview and anonymous daily counts (server-only; never served as a static asset).
//
// /api/v2/more returns the free detail chapters of one topic (see below).
// /api/v2/excerpt returns the first lines of a paid chapter (normally the topic's first) for the chart the visitor just
// entered, so the purchase panel can show their own sealed page instead of a generic sample. Nothing
// is stored. /api/v2/event adds one to an anonymous daily counter (date, event, language, collection):
// no cookie, no IP address, no birth data. Payment code lives in payments.mjs and is not touched here.
import {categories} from '../v2/catalog.mjs';
import {paidExcerpt,freeExtras} from './premium-engine.mjs';
import {cleanPerson} from './payments.mjs';

const LOCALES=new Set(['ko','en','ja','zh-Hans','zh-Hant']);
const TOPICS=new Set(categories.flatMap(c=>c.questions.map(q=>q.id)));
const COLLECTIONS=new Set([...categories.map(c=>c.id),'all-access']);
export const FUNNEL_EVENTS=new Set(['free_view','extra_open','offer_view','buy_click','gumroad_return']);

const SECURITY={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY'};
const json=(payload,status=200)=>new Response(JSON.stringify(payload),{status,headers:{'Content-Type':'application/json; charset=utf-8',...SECURITY}});
const empty=()=>new Response(null,{status:204,headers:SECURITY});
const fail=(code,status=400)=>json({error:code},status);
const sameOrigin=(request,url)=>{const origin=request.headers.get('origin');return !origin||origin===url.origin;};

async function readJson(request,maxBytes){
 const hint=request.headers.get('content-length');
 if(hint!==null&&Number(hint)>maxBytes)return null;
 if(!request.body)return null;
 // Stop reading as soon as the body passes the limit, whatever Content-Length claims.
 const reader=request.body.getReader(),decoder=new TextDecoder();let bytes=0,text='';
 try{for(;;){const chunk=await reader.read();if(chunk.done)break;bytes+=chunk.value.byteLength;if(bytes>maxBytes){await reader.cancel();return null;}text+=decoder.decode(chunk.value,{stream:true});}text+=decoder.decode();}
 catch{return null}finally{try{reader.releaseLock()}catch{}}
 try{const v=JSON.parse(text);return v&&typeof v==='object'?v:null;}catch{return null}
}
async function limited(env,scope,request){
 if(!env.PREVIEW_LIMITER)return false;
 try{return !(await env.PREVIEW_LIMITER.limit({key:scope+':'+(request.headers.get('cf-connecting-ip')||'unknown')})).success;}catch{return false}
}

async function excerpt(request,env,url,terms){
 if(!sameOrigin(request,url))return fail('forbidden_origin',403);
 if(await limited(env,'excerpt',request))return fail('rate_limited',429);
 const data=await readJson(request,8192);if(!data)return fail('bad_request');
 const topic=String(data.topic||''),locale=LOCALES.has(data.locale)?data.locale:'ko';
 if(!TOPICS.has(topic))return fail('unknown_topic');
 const a=cleanPerson(data.a),b=data.b==null?null:cleanPerson(data.b);
 if(!a||(data.b!=null&&!b))return fail('chart_required');
 const out=paidExcerpt({topic,a,b,locale,terms});
 return out?json({excerpt:out}):fail('unavailable',404);
}

// /api/v2/more returns the topic's free detail chapters (v2/free-extras.mjs) for the chart just entered.
// They are free for everyone; the ad shown before them is the visitor's browser's business, not a gate here.
async function more(request,env,url,terms){
 if(!sameOrigin(request,url))return fail('forbidden_origin',403);
 if(await limited(env,'more',request))return fail('rate_limited',429);
 const data=await readJson(request,8192);if(!data)return fail('bad_request');
 const topic=String(data.topic||''),locale=LOCALES.has(data.locale)?data.locale:'ko';
 if(!TOPICS.has(topic))return fail('unknown_topic');
 const a=cleanPerson(data.a),b=data.b==null?null:cleanPerson(data.b);
 if(!a||(data.b!=null&&!b))return fail('chart_required');
 const sections=freeExtras({topic,a,b,locale,terms});
 return sections?json({topic,sections}):fail('unavailable',404);
}

// Korean date, since the owner reads the counts in Korea.
const koreanDay=(now=Date.now())=>new Date(now+9*3600*1000).toISOString().slice(0,10);
const FUNNEL_SCHEMA=`CREATE TABLE IF NOT EXISTS v2_funnel (
 day TEXT NOT NULL,
 event TEXT NOT NULL,
 locale TEXT NOT NULL,
 collection TEXT NOT NULL,
 count INTEGER NOT NULL DEFAULT 0,
 PRIMARY KEY (day,event,locale,collection)
)`;
const funnelReady=new WeakSet();

async function recordEvent(request,env,url){
 if(!sameOrigin(request,url))return fail('forbidden_origin',403);
 const data=await readJson(request,512);if(!data)return fail('bad_request');
 const event=String(data.event||''),locale=String(data.locale||''),collection=String(data.collection||'');
 if(!FUNNEL_EVENTS.has(event)||!LOCALES.has(locale)||!(collection===''||COLLECTIONS.has(collection)))return fail('bad_request');
 // Counting is best effort: without storage, or over the rate limit, the visitor sees no difference.
 if(!env.DB||await limited(env,'event',request))return empty();
 try{
  if(!funnelReady.has(env.DB)){await env.DB.prepare(FUNNEL_SCHEMA).run();funnelReady.add(env.DB);}
  await env.DB.prepare('INSERT INTO v2_funnel (day,event,locale,collection,count) VALUES (?,?,?,?,1) ON CONFLICT(day,event,locale,collection) DO UPDATE SET count=count+1')
   .bind(koreanDay(),event,locale,collection||'-').run();
 }catch(e){console.error('v2_funnel',e?.message);}
 return empty();
}

export async function handlePreview(request,env,{terms=null}={}){
 const url=new URL(request.url),path=url.pathname,method=request.method;
 try{
  if(path==='/api/v2/excerpt'&&method==='POST')return await excerpt(request,env,url,terms);
  if(path==='/api/v2/event'&&method==='POST')return await recordEvent(request,env,url);
  if(path==='/api/v2/more'&&method==='POST')return await more(request,env,url,terms);
  return fail('not_found',404);
 }catch(e){console.error('v2_preview_error',path,e?.message);return fail('server_error',500);}
}
