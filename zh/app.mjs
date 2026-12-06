import {categories,allPass,findCategory,questionCategory,chartKey,correctionAllowed,isSold} from '/v2/catalog.mjs';
import {TOPICS,topicTitle,collectionTitle,localize} from '/v2/content/zh/catalog.mjs';
import {freeReading} from '/v2/reading-engine.mjs';
import {freeLockedTitles,paidLockedTitles} from '/v2/free-extras.mjs';
import {ADS} from '/v2/ads-config.mjs';
import {elementBalance,lunarToSolar,luckDirection,startYearsFromTerms} from '/v2/saju-core.mjs';
const locale=document.documentElement.lang==='zh-Hant'?'zh-Hant':'zh-Hans', tr=s=>localize(s,locale);
const $=id=>document.getElementById(id), root=$('zh-app'), form=$('zh-form'), topic=$('zh-topic'), results=$('zh-results'), purchase=$('zh-purchase'), ordersBox=$('zh-orders'), paid=$('zh-paid'), status=$('zh-status');
const stems='甲乙丙丁戊己庚辛壬癸',branches='子丑寅卯辰巳午未申酉戌亥';
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n;};
const button=(label,fn,cls='premium-toggle')=>{const n=el('button',tr(label),cls);n.type='button';n.addEventListener('click',fn);return n;};
function field(parent,label,type,name,attrs={}){const l=el('label',null,'field'),n=el(type);n.name=name;for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));l.append(el('span',tr(label)),n);parent.append(l);return n;}
function option(n,value,label){const o=el('option',tr(label));o.value=value;n.append(o);}
let a=null,b=null,config=null,orders=[],gen=0,paidGen=0,busy=false;
const events=new Set();
// Optional, device-local checkout draft. Never stores a license key or payment details.
const CHECKOUT_DRAFT='milseo_checkout_draft_v1',CHECKOUT_TTL=30*60*1000;
function clearCheckoutDraft(){try{localStorage.removeItem(CHECKOUT_DRAFT)}catch{}}
function readCheckoutDraft(){try{const d=JSON.parse(localStorage.getItem(CHECKOUT_DRAFT)||'null');if(!d)return null;if(!['en','ja','zh-Hans','zh-Hant'].includes(d.locale)||!Number.isFinite(d.at)||Date.now()<d.at||Date.now()-d.at>=CHECKOUT_TTL||!d.fields||typeof d.fields!=='object'||typeof d.aKey!=='string'||!categories.some(c=>c.questions.some(q=>q.id===d.topic))){clearCheckoutDraft();return null}return d}catch{clearCheckoutDraft();return null}}
function writeCheckoutDraft(d){try{localStorage.setItem(CHECKOUT_DRAFT,JSON.stringify({...d,at:Date.now()}));return true}catch{return false}}
const CHECKOUT_HOME={en:'/en/',ja:'/ja/','zh-Hans':'/zh/','zh-Hant':'/zh-tw/'};

const CHECKOUT_FIELDS=['calendar','year','month','day','hour','minute','unknown','sex','zone','custom','fold'];
function checkoutOptions(card,product,link){const label=el('label',null,'field-help'),opt=el('input');opt.type='checkbox';label.append(opt,el('span',tr('在此设备保留本次出生资料30分钟（可选）。')));const notice=el('p',null,'price-note');card.append(label,link,notice,button('我已有授权码',()=>{$('zh-license').scrollIntoView({block:'start',behavior:'smooth'});$('zh-license-form').elements.key.focus()}));link.addEventListener('click',()=>{clearCheckoutDraft();if(opt.checked&&a){const fields={};for(const prefix of b?['a-','b-']:['a-'])for(const k of CHECKOUT_FIELDS){const f=form.elements[prefix+k];if(f)fields[prefix+k]=k==='unknown'?f.checked:f.value;}if(!writeCheckoutDraft({locale,topic:topic.value,product,fields,aKey:chartKey(a),bKey:b?chartKey(b):null}))notice.textContent=tr('此浏览器无法保存资料，请保留当前页面。');}track('buy_click',product);});}
function resumeCheckout(d){if(!d)return;if(d.locale!==locale){location.href=CHECKOUT_HOME[d.locale]+'?unlock=1';return}try{topic.value=d.topic;syncTopic();for(const prefix of questionCategory(d.topic)==='relationships'?['a-','b-']:['a-']){for(const k of CHECKOUT_FIELDS){const f=form.elements[prefix+k];if(!f||!Object.hasOwn(d.fields,prefix+k))continue;if(k==='unknown')f.checked=d.fields[prefix+k];else f.value=d.fields[prefix+k];}const v=k=>form.elements[prefix+k];v('custom').parentElement.hidden=v('zone').value!=='other';v('custom').required=v('zone').value==='other';v('hour').disabled=v('minute').disabled=v('unknown').checked;v('fold').parentElement.hidden=false;}const ca=readPerson('a-'),cb=questionCategory(topic.value)==='relationships'?readPerson('b-'):null;if(chartKey(ca)!==d.aKey||(cb?chartKey(cb):null)!==d.bKey)throw Error('chart');a=ca;b=cb;showFree();status.textContent=tr('已恢复之前的解读，请在下方输入 Gumroad 收据中的授权码。');$('zh-license').scrollIntoView({block:'start',behavior:'smooth'});}catch{clearCheckoutDraft();reset();status.textContent=tr('无法恢复之前的资料，请重新输入出生资料。');}}
function offerCheckoutResume(returned){const d=readCheckoutDraft();if(!d)return;if(returned&&d.locale===locale){resumeCheckout(d);return}const box=el('div',null,'zh-chapter');box.append(el('p',tr('继续之前的购买？')),button('恢复本次解读',()=>{box.remove();resumeCheckout(readCheckoutDraft());},'primary'),button('删除保存的资料',()=>{clearCheckoutDraft();box.remove();}));$('zh-license').prepend(box);}

function track(event,collection=''){const key=event+':'+collection,nav=navigator;if(events.has(key)||nav.globalPrivacyControl||nav.doNotTrack==='1')return;events.add(key);fetch('/api/v2/event',{method:'POST',credentials:'omit',keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify({event,locale,collection})}).catch(()=>{});}
async function api(path,body){try{const r=await fetch('/api/v2/'+path,body===undefined?{credentials:'same-origin'}:{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});return {ok:r.ok,status:r.status,data:await r.json()};}catch{return {ok:false,status:0,data:{}};}}
const ERR={bad_request:'请求有误，请检查输入。',chart_required:'请先完成出生资料与免费排盘。',pair_required:'请先输入第二人的出生资料。',license_invalid:'授权码无效，请核对购买邮件或收据。',license_refunded:'此购买已退款或失效。',license_recheck:'暂时无法重新核实授权，请稍后再试。',gumroad_unavailable:'暂时无法连接 Gumroad，请稍后再试。',payments_unavailable:'国际支付暂未开放。',already_owned:'该命盘已经购买，请在已购报告中打开。',license_used:'此授权已绑定购买，请检查原授权码。',rate_limited:'操作过于频繁，请稍后再试。',not_entitled:'此设备没有该报告的阅读权限。',correction_closed:'修改期限已经结束。',correction_person:'只能修改原购买者的出生资料。',correction_same:'资料未发生变化。',already_corrected:'该订单已使用一次修改机会。',partner_fixed:'该问题的对象已绑定，不能重复修改。',partner_same:'该对象已经是默认对象。'};
function msg(code){status.textContent=tr(ERR[code]||'暂时无法完成操作，请稍后再试。');}
function reset(){gen++;a=b=null;results.hidden=purchase.hidden=true;results.replaceChildren();purchase.replaceChildren();status.textContent='';}
function person(container,prefix,other=false){const f=el('fieldset');f.append(el('legend',tr(other?'对方的出生资料':'你的出生资料')));const cal=field(f,'生日历法','select',prefix+'calendar');for(const [v,t] of [['solar','公历'],['lunar','韩国阴历'],['leap','韩国阴历（闰月）']])option(cal,v,t);const g=el('div',null,'birth-grid');for(const [name,label,min,max] of [['year','年',1900,2027],['month','月',1,12],['day','日',1,31]])field(g,label,'input',prefix+name,{type:'number',inputmode:'numeric',min,max,required:''});f.append(g);const time=el('div',null,'time-grid'),h=field(time,'小时（24小时制）','input',prefix+'hour',{type:'number',min:0,max:23,value:12,required:''}),m=field(time,'分钟','input',prefix+'minute',{type:'number',min:0,max:59,value:0,required:''});f.append(time);const u=field(f,'不知道出生时刻','input',prefix+'unknown',{type:'checkbox'});u.addEventListener('change',()=>{h.disabled=m.disabled=u.checked;});
 const sex=field(f,'性别（仅用于传统配偶星与大运计算）','select',prefix+'sex');for(const [v,t] of [['','不选择'],['female','女性'],['male','男性']])option(sex,v,t);
 const zone=field(f,'出生地时区','select',prefix+'zone');for(const [v,t] of [['Asia/Shanghai','中国大陆（北京时间）'],['Asia/Taipei','台湾'],['Asia/Hong_Kong','香港'],['Asia/Macau','澳门'],['Asia/Singapore','新加坡'],['Asia/Kuala_Lumpur','马来西亚'],['Asia/Tokyo','日本'],['Asia/Seoul','韩国'],['other','其他时区']])option(zone,v,t);zone.value=locale==='zh-Hant'?'Asia/Taipei':'Asia/Shanghai';
 const custom=field(f,'其他时区（例如 America/New_York）','input',prefix+'custom',{autocomplete:'off'});custom.parentElement.hidden=true;zone.addEventListener('change',()=>{custom.parentElement.hidden=zone.value!=='other';custom.required=zone.value==='other';});
 const fold=field(f,'夏令时重复时刻','select',prefix+'fold');option(fold,'0','第一次');option(fold,'1','第二次');fold.parentElement.hidden=true;
 f.addEventListener('input',e=>{if(e.target!==fold){fold.parentElement.hidden=true;fold.value='0';}});container.append(f);}
person($('zh-a'),'a-');person($('zh-b'),'b-',true);
for(const c of categories){const og=el('optgroup');og.label=collectionTitle(c.id,locale);for(const q of c.questions)option(og,q.id,TOPICS[q.id][0]);topic.append(og);}
function syncTopic(){const isPair=questionCategory(topic.value)==='relationships';$('zh-b').hidden=!isPair;for(const n of $('zh-b').querySelectorAll('input,select'))n.disabled=!isPair;const h=form.elements['b-hour'],m=form.elements['b-minute'];if(isPair&&form.elements['b-unknown'].checked)h.disabled=m.disabled=true;reset();}
const initial=new URLSearchParams(location.search).get('topic');if(Object.hasOwn(TOPICS,initial||''))topic.value=initial;
topic.addEventListener('change',syncTopic);syncTopic();form.addEventListener('input',reset);
function readPerson(prefix){const e=form.elements,v=k=>e[prefix+k],n=k=>Number(v(k).value);let y=n('year'),m=n('month'),d=n('day');const cal=v('calendar').value;if(cal!=='solar'){({y,m,d}=lunarToSolar(window.SAJU_LUNAR_MONTHS||[],y,m,d,cal==='leap'));}const unknown=v('unknown').checked,zone=v('zone').value==='other'?v('custom').value.trim():v('zone').value;
 const chart=window.SajuGlobal.calculate({y,m,d,h:n('hour'),mi:n('minute'),unknownHour:unknown,zone,longitude:null,fold:n('fold'),method:'clock'});
 if(chart.civilAmbiguous&&!unknown&&v('fold').parentElement.hidden){v('fold').parentElement.hidden=false;throw Error('DST');}
 const sex=v('sex').value||null,dir=luckDirection(chart.year.s,sex);
 return {...chart,meta:{sex,birthYear:y,startYears:dir?startYearsFromTerms(chart.instant,window.SAJU_GLOBAL_TERMS,dir):null}};
}
const payload=c=>c?{year:c.year,month:c.month,day:c.day,hour:c.hour||null,meta:c.meta}:null;
function chartCard(c,label){const card=el('section',null,'zh-chapter');card.append(el('h3',tr(label)));const p=el('div',null,'zh-pillars');for(const [k,t] of [['year','年柱'],['month','月柱'],['day','日柱'],['hour','时柱']]){const tile=el('div');tile.append(el('span',tr(t)),el('strong',c[k]?stems[c[k].s]+branches[c[k].b]:tr('未知')));p.append(tile);}const counts=elementBalance(c).counts,els=el('div',null,'zh-elements');counts.forEach((n,i)=>{const tile=el('div');tile.append(el('span','木火土金水'[i]),el('strong',String(n)));els.append(tile);});card.append(p,el('h4',tr('五行分布')),els,el('p',tr('五行计数不是命盘强弱或吉凶评分。'),'reading-note'));if(c.nearBoundary)card.append(el('p',tr('出生时间接近节气或日期交界，不同流派可能采用不同计算方式。'),'reading-note'));return card;}
function chapter(s){const n=el('article',null,'zh-chapter');n.append(el('h3',s.title),el('p',s.body,'zh-body'));if(s.evidence)n.append(el('p',tr('命理依据：')+s.evidence,'reading-note'));return n;}
function showFree(){const id=topic.value,r=freeReading({topic:id,a,b,locale,terms:window.SAJU_GLOBAL_TERMS||null});if(!r){msg('chart_required');return;}
 results.replaceChildren(el('h2',topicTitle(id,locale)),el('p',r.opening),chartCard(a,'你的命盘'));if(b)results.append(chartCard(b,'对方的命盘'));for(const p of r.portraits)results.append(chapter(p));results.append(el('h3',r.headline));for(const [i,s] of [...r.sections,r.teaser].entries()){results.append(chapter(s));if(i===1){const ad=adSlot('native');if(ad)results.append(ad);}}const extra=extrasCard(r);if(extra)results.append(extra);results.append(button('保存或打印免费解读',()=>window.print()));results.hidden=false;track('free_view',r.collection);showPurchase(r);results.scrollIntoView({block:'start',behavior:'smooth'});}
form.addEventListener('submit',e=>{e.preventDefault();reset();try{const ca=readPerson('a-'),cb=questionCategory(topic.value)==='relationships'?readPerson('b-'):null;a=ca;b=cb;showFree();}catch(err){a=b=null;status.textContent=tr(err.message==='DST'?'出生时刻出现两次，请选择第一次或第二次后重试。':'无法计算，请检查出生日期、时刻、历法与时区。');}});
const money=n=>new Intl.NumberFormat(locale,{style:'currency',currency:'USD',currencyDisplay:'code'}).format(n/100);
function matching(order,id){if(!order.collections.includes(id)||!a||order.aKey!==chartKey(a))return false;if(id!=='relationships')return true;if(!b)return false;const assigned=order.partners?.[topic.value];return assigned?assigned.key===chartKey(b):!order.bKey||order.bKey===chartKey(b);}
function showPurchase(r){const stamp=++gen,id=r.collection,c=findCategory(id);if(!isSold(id)){showSoldOffers();return;}purchase.replaceChildren(el('h2',tr('深度报告中继续展开')),el('p',tr('一次购买即可阅读该主题系列的所有问题，无订阅费、无逐章付费。')));const list=el('ul',null,'seo-list locked-chapters');for(const t of paidLockedTitles(r.topic,r.locked,locale))list.append(el('li',t));purchase.append(list);purchase.hidden=false;track('offer_view',id);
 const sealed=el('div',null,'sealed-page');sealed.hidden=true;purchase.append(sealed);api('excerpt',{topic:r.topic,a:payload(a),b:payload(b),locale}).then(x=>{if(stamp!==gen||!x.ok||!x.data.excerpt)return;const y=x.data.excerpt;sealed.replaceChildren(el('p',tr('你的报告 · 封存预览'),'sealed-label'),el('h4',y.title),el('p',y.lead));if(y.rest){const rest=el('p',y.rest,'sealed-blur');rest.setAttribute('aria-hidden','true');sealed.append(rest);}sealed.hidden=false;});
 const mine=orders.find(o=>matching(o,id));if(mine){purchase.append(button('阅读已购买的报告',()=>openPaid(mine,id),'primary'));return;}
 const same=orders.find(o=>o.collections.includes(id)&&o.aKey===chartKey(a));if(same&&id==='relationships'&&b&&!same.partners?.[topic.value]){purchase.append(button('为本题绑定另一位对象',()=>assign(same,id),'primary'));return;}
 if(config?.chinesePayments){const grid=el('div',null,'price-grid');for(const product of [c,allPass]){const url=config.gumroad?.[product.id];if(!url)continue;const card=el('div',null,product===allPass?'price-option all-option':'price-option'),link=el('a',tr('前往 Gumroad 购买'),'primary buy-button');link.href=url;link.target='_blank';link.rel='noopener noreferrer';card.append(el('h4',collectionTitle(product.id,locale)),el('strong',money(product.price)),el('p',tr('通过 Gumroad 以美元一次性付款。付款页面会在新标签页打开，请保留当前页面，并复制收据中的授权码回来解锁。最终金额以结账页面为准。')));checkoutOptions(card,product.id,link);grid.append(card);}if(grid.childElementCount)purchase.append(grid);}
 else purchase.append(el('p',tr('中文报告正在进行上线审核，暂不接受新的订单。已购用户仍可尝试恢复授权。')));
}
async function refresh(){const [c,o]=await Promise.all([api('config'),api('entitlements')]);config=c.ok?c.data:null;orders=o.ok&&Array.isArray(o.data.orders)?o.data.orders:[];renderOrders();$('zh-license-form').hidden=!config?.license;if(a&&!results.hidden){const r=freeReading({topic:topic.value,a,b,locale,terms:window.SAJU_GLOBAL_TERMS||null});if(r)showPurchase(r);}}
function orderLabel(o){return o.a?.day?tr('出生年 ')+o.a.birthYear+' · '+stems[o.a.day.s]+branches[o.a.day.b]+tr('日柱'):tr('已购报告');}
function renderOrders(){ordersBox.replaceChildren(el('h2',tr('我的已购报告')));if(!orders.length){ordersBox.append(el('p',tr('此设备尚无已购报告。可以使用 Gumroad 授权码恢复。')));return;}
 for(const o of orders){const box=el('section',null,'zh-chapter');box.append(el('p',orderLabel(o)));for(const id of o.collections)box.append(button(collectionTitle(id,locale),()=>openPaid(o,id)));if(o.correctable)box.append(button('修改出生资料（24小时内仅一次）',()=>correct(o)));ordersBox.append(box);}}
async function openPaid(order,collection){const stamp=++paidGen;paid.hidden=false;paid.replaceChildren(el('p',tr('正在打开报告…')));const out=await api('reading',{orderId:order.orderId,collection,locale,...(b&&order.aKey===chartKey(a)?{b:payload(b)}:{})});if(stamp!==paidGen)return;if(!out.ok||!Array.isArray(out.data.topics)||out.data.locale!==locale){paid.replaceChildren(el('p',tr(ERR[out.data.error]||'报告暂时无法打开。')));return;}
 const r=out.data;paid.replaceChildren(button('关闭报告',()=>{paidGen++;paid.hidden=true;paid.replaceChildren();}),el('h2',collectionTitle(collection,locale)),el('p',orderLabel(order)));for(const p of r.portraits||[])paid.append(chapter(p));for(const t of r.topics){const section=el('section',null,'zh-chapter');section.append(el('h2',t.title),el('p',t.opening),el('h3',t.headline));for(const ch of t.sections)section.append(chapter(ch));paid.append(section);}paid.append(button('保存或打印完整报告',()=>window.print()));paid.scrollIntoView({block:'start',behavior:'smooth'});}
async function assign(order,id){if(!b||order.aKey!==chartKey(a)){msg('chart_required');return;}if(!window.confirm(tr('此操作会将当前问题绑定为这个对象，之后不能再次修改。确认继续？')))return;const x=await api('partner',{orderId:order.orderId,topic:topic.value,b:payload(b),locale});if(!x.ok){msg(x.data.error);return;}await refresh();openPaid(x.data.order,id);}
async function correct(order){if(!a||!correctionAllowed(order,a)){msg('correction_person');return;}if(!window.confirm(tr('确认使用当前输入资料修改此订单？24小时内只能修改一次。')))return;const x=await api('correct',{orderId:order.orderId,a:payload(a),b:payload(b),locale});if(!x.ok){msg(x.data.error);return;}await refresh();status.textContent=tr('出生资料已修改。');}
$('zh-license-form').addEventListener('submit',async e=>{e.preventDefault();if(busy)return;busy=true;const key=e.currentTarget.elements.key;const submit=e.currentTarget.querySelector('button');submit.disabled=true;status.textContent=tr('正在核实购买…');const out=await api('license',{key:key.value,product:questionCategory(topic.value),topic:topic.value,locale,a:payload(a),b:payload(b)});busy=false;submit.disabled=false;if(!out.ok||!out.data.order){msg(out.data.error);return;}key.value='';clearCheckoutDraft();const order=out.data.order;await refresh();status.textContent=tr('授权已验证。')+(a&&order.aKey!==chartKey(a)?tr('此授权绑定的是此前购买的命盘：')+orderLabel(order):'');openPaid(order,order.collections.includes(questionCategory(topic.value))?questionCategory(topic.value):order.collections[0]);});
{const returned=new URLSearchParams(location.search).get('unlock')==='1';if(returned){track('gumroad_return');$('zh-license').scrollIntoView();}const note=el('p',tr('购买恢复资料仅在你选择保存时留在当前设备，30分钟内可用；验证成功、手动删除或过期后再次访问时清除。不保存支付信息或授权码。'),'reading-note');$('zh-license').append(note);if(returned||!initial)offerCheckoutResume(returned);}
// ---- Free detail chapters and ads (Adsterra; see /v2/ads-config.mjs and /v2/app.mjs) ----
// Every chapter that is not about timing opens free; a Direct Link ad may open once in a new tab first.
// Ads never show in the purchase panel or a paid report, or for a visitor with a purchase on this device.
const adsOn=()=>!orders.length;
const adSrc=x=>{const v=String(x||'').trim().replace(/^\/\//,'https://');return /^https:\/\/[A-Za-z0-9.-]+\/[A-Za-z0-9_.\/-]+$/.test(v)?v:'';};
function adSlot(kind){
 if(!adsOn())return null;const conf=ADS[kind]||{},src=adSrc(conf.script);if(!src)return null;
 const box=el('aside',null,'ad-slot ad-'+kind),f=el('iframe'),q=new URLSearchParams({kind,src});
 if(kind==='banner'){q.set('w',String(conf.width||320));q.set('h',String(conf.height||50));}
 if(new URLSearchParams(location.search).get('ads')==='diagnose')q.set('diag','1');
 f.src='/ads/frame.html#'+q;f.title=tr('广告');
 f.setAttribute('sandbox','allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox');
 f.setAttribute('referrerpolicy','strict-origin-when-cross-origin');f.setAttribute('loading','lazy');
 f.width=kind==='banner'?String(conf.width||320):'100%';f.height=String(kind==='banner'?(conf.height||50):(conf.height||300));
 box.append(el('span',tr('广告'),'ad-label'),f);return box;
}
let smartlinkAt=0;
function smartlinkDue(){const url=String(ADS.smartlink||'').trim();if(!adsOn()||!/^https:\/\/\S+$/.test(url))return '';return Date.now()-smartlinkAt>=Math.max(0,Number(ADS.smartlinkEveryMinutes)||0)*60000?url:'';}
function extrasCard(r){
 const titles=freeLockedTitles(r.topic,r.locked,locale);if(!titles.length)return null;
 const box=el('section',null,'free-extras'),ol=el('ol',null,'extra-chapters');for(const t of titles)ol.append(el('li',t));
 const due=smartlinkDue(),open=el('button',tr(due?'展开详细解读 · 看一次广告':'展开详细解读'),'primary extra-open');open.type='button';
 const note=el('p',null,'field-help');note.setAttribute('role','status');
 box.append(el('p',tr('免费详细解读'),'eyebrow'),el('h5',tr('接下来，是老师单独说给你听的话')),ol,open);
 if(due)box.append(el('p',tr('点击后会在新标签页打开一次广告，解读直接在本页展开。'),'field-help'));
 box.append(el('p',tr('这个问题的所有章节都免费开放。'),'reading-note'),note);
 open.addEventListener('click',async()=>{
  const url=smartlinkDue();if(url){smartlinkAt=Date.now();try{window.open(url,'_blank','noopener')}catch{}}
  if(!a)return;open.disabled=true;note.textContent=tr('正在展开…');
  const out=await api('more',{topic:r.topic,locale,a:payload(a),b:payload(b)});
  if(!out.ok||!Array.isArray(out.data.sections)||!out.data.sections.length){open.disabled=false;note.textContent=tr('暂时无法打开，请稍后再试。');return;}
  track('extra_open',r.collection);
  box.replaceChildren(el('p',tr('免费详细解读'),'eyebrow'),...out.data.sections.map(chapter));
  const ad=adSlot('banner');if(ad)box.append(ad);
 });
 return box;
}

// Only two readings are sold (catalog SOLD); every other topic is free in full and points to them.
function showSoldOffers(){
 purchase.replaceChildren(el('h2',tr('这个问题已全部免费开放')),el('p',tr('付费的只有两份：2027年流年密书，以及两个人的合盘。')));
 const grid=el('div',null,'price-grid');
 for(const [id,title,desc,next] of [['future','2027年流年密书','2027年逐月流年 · 十年与一生的大运','annual'],['relationships','合盘密书','两人命盘合看 · 需要对方的出生资料','partner']]){
  const c=findCategory(id),card=el('div',null,'price-option');
  card.append(el('h4',tr(title)),el('p',tr(desc)),el('strong',money(c.price),'option-price'));
  card.append(button('查看',()=>{topic.value=next;syncTopic();if(next==='annual'&&a){b=null;showFree();}else form.scrollIntoView({block:'start',behavior:'smooth'});},'primary'));
  grid.append(card);
 }
 purchase.append(grid);purchase.hidden=false;
}

refresh();
