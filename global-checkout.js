/* SAJU MILSEO international paid unlock for the EN/JA pages (Gumroad license keys).
 * Network: only GET /api/global-config and POST /api/global-unlock. The license key is
 * never stored by this page; every unlock is verified by the server against Gumroad.
 * All text is inserted with textContent. When global sales are off, nothing changes.
 */
(()=>{
'use strict';
if(typeof document==='undefined')return;
const SUPPORT_EMAIL='sajugyeol1@gmail.com';
const T={
 en:{
  tag:price=>'FULL READING · $'+price+' ONE-TIME',
  subtitle:'The complete 17-chapter English report is written from this exact chart. One-time purchase, no subscription.',
  subtitlePair:'The complete 16-chapter relationship report is written from these two charts. One-time purchase, no subscription.',
  panelTitle:'Open your full reading',
  price:price=>'$'+price+' USD · one-time · instant access',
  steps:['Buy on Gumroad (secure checkout: cards, PayPal, Apple Pay and Google Pay).',
         'Gumroad e-mails you a license key right away.',
         'Paste the key below. Your report opens for the chart shown on this page.'],
  buy:price=>'Buy on Gumroad · $'+price,
  keyLabel:'License key from your Gumroad receipt',placeholder:'XXXXXXXX-XXXXXXXX-XXXXXXXX-XXXXXXXX',
  unlock:'Open my report',working:'Verifying your key…',
  keyMissing:'Please paste the license key from your Gumroad receipt.',
  bind:'One key opens one report (personal or compatibility) and stays linked to the chart it first opens, so use it with the chart you want read. Keep the e-mail: the same key reopens your report on any device.',
  refund:'Something wrong with your report? E-mail '+SUPPORT_EMAIL+' within 14 days for a fix or a full refund.',
  privacy:'Gumroad processes the payment and your e-mail. We store only your chart symbols (not your birth date), the report options and a one-way hash of your key so you can reopen the report.',
  other:'This key is already linked to another chart, so we opened the report it belongs to.',
  opened:n=>n+' chapters are open below.',
  network:'Connection problem. Please try again.',reader:'The report viewer could not load. Please refresh the page.',
  reopenTitle:'Already purchased? Reopen your report',
  reopenText:'Paste the license key from your Gumroad receipt. No need to re-enter your birth details.'
 },
 ja:{
  tag:price=>'全文鑑定書 · $'+price+'（一回払い）',
  subtitle:'全17章の日本語鑑定書は、この命式そのものから書かれます。一回払い・定期購読なし。',
  subtitlePair:'全16章の相性鑑定書は、この二人の命式から書かれます。一回払い・定期購読なし。',
  panelTitle:'全文鑑定書を開く',
  price:price=>price+'米ドル（一回払い） · 購入後すぐに閲覧',
  steps:['Gumroadで購入します（カード・PayPal・Apple Pay・Google Pay に対応した安全な決済）。',
         'Gumroadからライセンスキーがメールで届きます。',
         'キーを下に貼り付けると、このページに表示中の命式の鑑定書が開きます。'],
  buy:price=>'Gumroadで購入 · $'+price,
  keyLabel:'Gumroadの領収メールにあるライセンスキー',placeholder:'XXXXXXXX-XXXXXXXX-XXXXXXXX-XXXXXXXX',
  unlock:'鑑定書を開く',working:'キーを確認しています…',
  keyMissing:'Gumroadの領収メールにあるライセンスキーを貼り付けてください。',
  bind:'一つのキーで一つの鑑定書（個人または相性）が開き、最初に開いた命式に紐づきます。読みたい命式で入力してください。メールは保管してください。同じキーでどの端末からでも再表示できます。',
  refund:'鑑定書に問題がある場合は、14日以内に '+SUPPORT_EMAIL+' までご連絡ください。修正または全額返金で対応します。',
  privacy:'決済とメールアドレスはGumroadが扱います。当サイトが保存するのは命式の記号（生年月日ではありません）、鑑定の設定、キーの一方向ハッシュのみで、再表示のために使います。',
  other:'このキーは別の命式に紐づいているため、その鑑定書を開きました。',
  opened:n=>'全'+n+'章を下に表示しました。',
  network:'通信に問題があります。もう一度お試しください。',reader:'鑑定書ビューアを読み込めませんでした。ページを再読み込みしてください。',
  reopenTitle:'購入済みの方：鑑定書をもう一度開く',
  reopenText:'Gumroadの領収メールにあるライセンスキーを貼り付けてください。出生情報の再入力は不要です。'
 }
};
const pageLocale=()=>document.documentElement.lang==='ja'?'ja':'en';
const el=(tag,cls,text)=>{
 const node=document.createElement(tag);
 if(cls)node.className=cls;
 if(text!==undefined)node.textContent=String(text);
 return node;
};
const safeBuyUrl=raw=>{
 try{const u=new URL(raw);return u.protocol==='https:'&&(u.hostname==='gumroad.com'||u.hostname.endsWith('.gumroad.com'))?u.href:null;}
 catch{return null;}
};
let configPromise=null;
function config(){
 if(!configPromise){
  configPromise=fetch('/api/global-config',{cache:'no-store'})
   .then(r=>r.ok?r.json():null)
   .then(c=>c&&c.enabled===true&&safeBuyUrl(c.buyUrl)&&Number.isFinite(c.priceUsd)?c:{enabled:false})
   .catch(()=>({enabled:false}));
 }
 return configPromise;
}
async function unlock(locale,licenseKey,request){
 const response=await fetch('/api/global-unlock?lang='+locale,{method:'POST',cache:'no-store',
  headers:{'content-type':'application/json'},body:JSON.stringify({...(request||{}),locale,licenseKey})});
 const data=await response.json().catch(()=>({}));
 if(!response.ok)throw Error(typeof data.error==='string'?data.error:T[locale].network);
 return data;
}
function keyForm(locale,getRequest,reportTarget){
 const t=T[locale];
 const form=el('form','global-key-form');form.noValidate=true;
 const label=el('label','global-field');
 const input=el('input','global-control global-key-input');
 input.type='text';input.autocomplete='off';input.spellcheck=false;input.maxLength=64;
 input.placeholder=t.placeholder;input.setAttribute('autocapitalize','characters');
 label.append(el('span',null,t.keyLabel),input);
 const button=el('button','global-submit global-key-submit',t.unlock);button.type='submit';
 const status=el('p','global-alert');status.setAttribute('role','status');status.setAttribute('aria-live','polite');
 form.append(label,button,status);
 let busy=false;
 form.addEventListener('submit',async event=>{
  event.preventDefault();
  if(busy)return;
  const key=input.value.trim();
  if(!/^[A-Za-z0-9-]{8,64}$/.test(key)){status.textContent=t.keyMissing;return;}
  busy=true;button.disabled=true;button.textContent=t.working;status.textContent='';
  try{
   const data=await unlock(locale,key,getRequest?getRequest():null);
   if(!window.SajuPremiumReader)throw Error(t.reader);
   window.SajuPremiumReader.render(data,reportTarget);
   reportTarget.hidden=false;
   document.body.classList.add('has-purchased-report');
   status.textContent=(getRequest&&data.matchesThisChart===false?t.other+' ':'')+t.opened(data.sections.length);
   reportTarget.scrollIntoView({behavior:'smooth',block:'start'});
  }catch(err){status.textContent=err?.message||t.network;}
  finally{busy=false;button.disabled=false;button.textContent=t.unlock;}
 });
 return form;
}
function buyPanel(locale,cfg,getRequest){
 const t=T[locale];
 const panel=el('div','global-buy-panel');
 panel.append(el('h4',null,t.panelTitle),el('p','global-buy-price',t.price(cfg.priceUsd)));
 const steps=el('ol','global-buy-steps');
 for(const step of t.steps)steps.append(el('li',null,step));
 const buy=el('a','global-buy-button',t.buy(cfg.priceUsd));
 buy.href=safeBuyUrl(cfg.buyUrl);buy.target='_blank';buy.rel='noopener';
 const report=el('div','global-purchased-report');report.hidden=true;
 panel.append(steps,buy,keyForm(locale,getRequest,report),
  el('p','global-help',t.bind),el('p','global-help',t.refund),el('p','global-help',t.privacy),report);
 return panel;
}
/* Called by the teaser (personal) and the compatibility page after a free chart is shown. */
async function attach({locale,kind,container,replace,subtitle,eyebrow,getRequest}){
 if(!container||!T[locale]||typeof getRequest!=='function')return null;
 const cfg=await config();
 if(!cfg.enabled||!container.isConnected)return null; // chart changed or sales off: leave the page as is
 const t=T[locale];
 if(eyebrow)eyebrow.textContent=t.tag(cfg.priceUsd);
 if(subtitle)subtitle.textContent=kind==='compatibility'?t.subtitlePair:t.subtitle;
 if(replace)replace.remove();
 const panel=buyPanel(locale,cfg,getRequest);
 container.append(panel);
 return panel;
}
function initPage(){
 config().then(cfg=>{
  for(const node of document.querySelectorAll('[data-global-sale]'))node.hidden=(node.dataset.globalSale==='on')!==cfg.enabled;
  const reopen=document.getElementById('global-reopen');
  if(!cfg.enabled||!reopen||reopen.dataset.ready)return;
  reopen.dataset.ready='1';
  const locale=pageLocale(),t=T[locale];
  const report=el('div','global-purchased-report');report.hidden=true;
  reopen.append(el('h2',null,t.reopenTitle),el('p',null,t.reopenText),keyForm(locale,null,report),report);
 });
}
window.SajuGlobalCheckout={attach,config,unlock,TEXT:T};
initPage();
})();
