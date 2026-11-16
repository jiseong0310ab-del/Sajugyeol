/* Separate paid product: its receipt and server record always identify the SAME two birth dates. */
(()=>{
 'use strict';
 const $=id=>document.getElementById(id);
 const STORE='sajugyeol_compatibility_purchases_v1';
 const idFor=['ay','am','ad','by','bm','bd','atime','btime'];
 const payDomains=new Set(['payapp.kr','www.payapp.kr','m.payapp.kr']);
 let selectedPair=null,subjectKey=null,resumeUrl=null,processing=false,previewSequence=0;
 let calculatedPairSnapshot=null,calcVersion=0,pairFocusReturn=null;
 const pairFormSignature=()=>JSON.stringify([...idFor.map(id=>$(id)?.value||''),$('relationship-type')?.value||'']);
 const currentPair=()=>Boolean(selectedPair&&subjectKey&&calculatedPairSnapshot&&calculatedPairSnapshot===pairFormSignature());
 function invalidateChangedPair(){
  if(!calculatedPairSnapshot||calculatedPairSnapshot===pairFormSignature())return;
  ++calcVersion;++previewSequence;calculatedPairSnapshot=null;selectedPair=null;subjectKey=null;resumeUrl=null;
  $('pair-offer').hidden=true;$('pair-paid').hidden=true;$('pair-evidence-preview').hidden=true;
  $('result').classList.remove('active');
  note('출생정보 또는 관계 유형이 변경됐습니다. 무료 궁합을 다시 계산한 뒤 구매해 주세요.');
 }
 $('form').addEventListener('input',invalidateChangedPair);
 $('form').addEventListener('change',invalidateChangedPair);
 const note=(message)=>{$('pair-payment-status').textContent=message;};
 function pairFromForm(){
  const birth=(prefix)=>{
   const raw=$(prefix+'time').value||'';
   const parts=raw?raw.split(':').map(Number):null;
   return {y:Number($(prefix+'y').value),m:Number($(prefix+'m').value),d:Number($(prefix+'d').value),h:parts?parts[0]:null,mi:parts?parts[1]:null};
  };
  const valid=({y,m,d})=>{
   if(!Number.isInteger(y)||y<1900||y>2027||!Number.isInteger(m)||!Number.isInteger(d))return false;
   const date=new Date(Date.UTC(y,m-1,d));
   return date.getUTCFullYear()===y&&date.getUTCMonth()+1===m&&date.getUTCDate()===d;
  };
  const a=birth('a'),b=birth('b');
  if(!valid(a)||!valid(b))throw Error('두 사람 모두 양력 생년월일을 정확히 입력해 주세요.');
  for(const x of [a,b])if(x.h!==null&&(!Number.isInteger(x.h)||x.h<0||x.h>23||!Number.isInteger(x.mi)||x.mi<0||x.mi>59))throw Error('태어난 시각은 00:00~23:59 사이로 입력해 주세요.');
  const relationshipType=$('relationship-type')?.value||'';
  return {a,b,...(relationshipType?{relationshipType}:{})};
 }
 async function fingerprint(pair){
  // Preserve receipts of existing purchases made before optional birth times were added.
  const typed=Boolean(pair.relationshipType);
  const legacy=!typed&&pair.a.h===null&&pair.b.h===null;
  const payload=legacy?{a:{y:pair.a.y,m:pair.a.m,d:pair.a.d},b:{y:pair.b.y,m:pair.b.m,d:pair.b.d}}:pair;
  const bytes=new TextEncoder().encode((typed?'sajugyeol-compatibility-v3|':legacy?'sajugyeol-compatibility-v1|':'sajugyeol-compatibility-v2|')+JSON.stringify(payload));
  const digest=await crypto.subtle.digest('SHA-256',bytes);
  return [...new Uint8Array(digest)].map(x=>x.toString(16).padStart(2,'0')).join('');
 }
 function receipts(){
  try{const v=JSON.parse(localStorage.getItem(STORE)||'{}');return v&&typeof v==='object'&&!Array.isArray(v)?v:{};}catch{return {};}
 }
 function rec(key=subjectKey){return key?receipts()[key]||null:null;}
 function write(key,values){
  if(!key)return;
  const all=receipts();all[key]={...all[key],...values,updatedAt:Date.now()};
  try{localStorage.setItem(STORE,JSON.stringify(all));}catch{note('기기 저장소가 차단되어 있습니다. 결제 완료 후 주소를 따로 보관해 주세요.');}
 }
 function checkoutIntentId(key){
  const name='sajugyeol_pair_intent_'+key;
  try{let id=sessionStorage.getItem(name);if(id)return id;id=crypto.randomUUID();sessionStorage.setItem(name,id);return id;}
  catch{return crypto.randomUUID();}
 }
 function safePaymentLink(raw){
  try{const url=new URL(raw);return url.protocol==='https:'&&payDomains.has(url.hostname)?url.href:null;}catch{return null;}
 }
 function renderPaid(report){
  if(report.kind!=='compatibility'||!Array.isArray(report.sections))throw Error('궁합 전용 보고서가 아닙니다.');
  $('pair-paid-title').textContent=report.title;
  $('pair-paid-description').textContent=report.subtitle+' · 결제 확인 후 재열람 가능합니다.';
  const toc=$('pair-paid-toc'),parts=$('pair-paid-chapters');toc.replaceChildren();parts.replaceChildren();
  report.sections.forEach((chapter,i)=>{
   const target='pair-chapter-'+(i+1);
   const link=document.createElement('a');link.href='#'+target;link.textContent=String(i+1).padStart(2,'0')+' · '+chapter.title.replace(/^\S+ 장 · /,'');toc.append(link);
   const section=document.createElement('section');section.id=target;section.className='pair-paid-chapter';
   const title=document.createElement('h3');title.textContent=chapter.title;
   const text=document.createElement('p');text.textContent=chapter.text;
   section.append(title,text);parts.append(section);
  });
  $('pair-paid').hidden=false;$('pair-offer').hidden=true;
  $('result').classList.add('active');
  $('pair-paid').scrollIntoView({behavior:'smooth',block:'start'});
 }
 async function lookUp(token,key,showPending=true){
  const response=await fetch('/api/report?token='+encodeURIComponent(token),{cache:'no-store'});
  let data={};try{data=await response.json()}catch{}
  if(response.ok){
   if(data.kind!=='compatibility')throw Error('이 구매내역은 궁합 전용이 아닙니다.');
   if(key&&data.subjectKey!==key)throw Error('결제한 두 사람과 지금 입력한 두 사람이 다릅니다.');
   if(!key){key=data.subjectKey;}
   if(key)write(key,{token,status:'paid',pair:data.pair});
   selectedPair=data.pair;subjectKey=key;
   $('relationship-type').value=selectedPair.relationshipType||'';
   if(selectedPair){
    for(const [prefix,person] of [['a',selectedPair.a],['b',selectedPair.b]]){
     $(prefix+'y').value=person.y;$(prefix+'m').value=person.m;$(prefix+'d').value=person.d;
     $(prefix+'time').value=person.h==null?'':String(person.h).padStart(2,'0')+':'+String(person.mi??0).padStart(2,'0');
    }
   }
   calculatedPairSnapshot=pairFormSignature();
   note('결제 확인이 완료되었습니다. 구매했던 두 사람의 명서를 열었습니다.');
   renderPaid(data);return true;
  }
  if(response.status===402){
   if(data.error==='취소된 주문입니다.'){
    if(key){write(key,{status:'cancelled'});try{sessionStorage.removeItem('sajugyeol_pair_intent_'+key);}catch{}}
    note('기존 주문이 취소되었습니다. 다시 구매할 수 있습니다.');return null;
   }
   else if(showPending)note('기존 결제 완료 알림을 기다리고 있습니다. 중복 결제하지 마세요.');
   return false;
  }
  throw Error(data.error||'구매 정보 조회에 실패했습니다.');
 }
 async function refreshExisting(key){
  const receipt=rec(key);
  if(!receipt||receipt.status==='cancelled')return false;
  try{return await lookUp(receipt.token,key);}catch(e){note('구매내역 조회 실패: '+e.message+' 새 주문 생성은 중단합니다.');return false;}
 }
 async function showFreeEvidence(pair){
  const sequence=++previewSequence;
  $('pair-evidence-preview').hidden=true;
  try{
   const response=await fetch('/api/compatibility-preview',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({pair}),cache:'no-store'});
   if(!response.ok)throw Error('미리보기 계산 실패');
   const data=await response.json();
   if(sequence!==previewSequence||!selectedPair||!Array.isArray(data.highlights))return;
   $('pair-evidence-pillars').textContent='첫 사람: '+data.first+'\n둘째 사람: '+data.second;
   const list=$('pair-evidence-highlights');list.replaceChildren();
   for(const line of data.highlights){const item=document.createElement('li');item.textContent=line;list.append(item);}
   $('pair-evidence-preview').hidden=false;
  }catch{if(sequence===previewSequence)$('pair-evidence-preview').hidden=true;}
 }
 $('form').addEventListener('submit',async()=>{
  try{
   const snapshot=pairFormSignature(),version=++calcVersion;
   selectedPair=pairFromForm();calculatedPairSnapshot=snapshot;subjectKey=null;
   const next=await fingerprint(selectedPair);
   if(version!==calcVersion||snapshot!==pairFormSignature()||!selectedPair)return;
   subjectKey=next;
   $('pair-offer').hidden=false;
   $('pair-paid').hidden=true;
   note('두 사람의 무료 궁합을 확인했습니다. 심층 인연서는 입력한 두 사람만을 위해 만들어집니다.');
   void showFreeEvidence(selectedPair);
   await refreshExisting(next);
  }catch(e){calculatedPairSnapshot=null;selectedPair=null;subjectKey=null;$('pair-offer').hidden=true;note(e.message);}
 });
 const modal=$('pair-checkout-modal'),btn=$('pair-submit');
 const close=()=>{
  if(processing)return;modal.hidden=true;document.body.style.overflow='';
  if(pairFocusReturn?.isConnected)pairFocusReturn.focus();
 };
 $('pair-close').addEventListener('click',close);
 modal.addEventListener('click',event=>{if(event.target===modal)close();});
 document.addEventListener('keydown',event=>{
  if(modal.hidden)return;
  if(event.key==='Escape'){event.preventDefault();close();return;}
  if(event.key!=='Tab')return;
  const focusable=[...modal.querySelectorAll('button:not([disabled]),input:not([disabled]),a[href]')].filter(el=>el.offsetParent!==null&&!el.hidden);
  if(!focusable.length)return;
  const first=focusable[0],last=focusable[focusable.length-1];
  if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
  else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
 });
 $('pair-buy').addEventListener('click',async()=>{
  if(!currentPair()){note('출생정보를 다시 계산한 뒤 구매해 주세요.');return;}
  const key=subjectKey;
  let existing=rec(key);
  if(existing&&existing.status!=='cancelled'){
   if(await refreshExisting(key))return;
   existing=rec(key); // The lookup can change pending -> cancelled; do not reuse its old checkout URL.
   if(existing.status==='paid'){note('이미 구매한 궁합의 확인이 필요합니다. 새 주문을 진행하지 않습니다. 판매자에게 문의해 주세요.');return;}
  }
  if(existing?.status==='cancelled'){
   try{sessionStorage.removeItem('sajugyeol_pair_intent_'+key);}catch{}
  }
  resumeUrl=existing?.status==='pending'?safePaymentLink(existing.url):null;
  if(!currentPair())return;
  pairFocusReturn=document.activeElement;
  modal.hidden=false;document.body.style.overflow='hidden';$('pair-close').focus();btn.disabled=true;btn.textContent='결제 가능 여부 확인 중…';
  $('pair-phone').hidden=Boolean(resumeUrl);$('pair-phone').required=!resumeUrl;
  modal.querySelector('label[for="pair-phone"]').hidden=Boolean(resumeUrl);
  $('pair-checkout-note').textContent=resumeUrl?'기존 주문이 있습니다. 새 결제를 만들지 않고 기존 주소로 이동합니다.':'페이앱 연결 상태를 확인하고 있습니다.';
  try{
   if(location.protocol!=='https:')throw Error('HTTPS에서만 결제할 수 있습니다.');
   const r=await fetch('/api/health',{cache:'no-store'});
   const health=await r.json();
   if(!currentPair())throw Error('출생정보가 변경됐습니다. 다시 계산해 주세요.');
   if(!r.ok||!health.paymentReady||health.price!==10000)throw Error('결제 시스템이 준비되지 않았습니다.');
   if(existing?.status==='pending'&&!resumeUrl)throw Error('진행 중인 주문의 결제 주소를 복구할 수 없습니다. 중복 청구 방지를 위해 새 결제를 막았습니다. 판매자에게 문의해 주세요.');
   btn.textContent=resumeUrl?'기존 결제 계속하기':'10,000원 결제창으로 이동';btn.disabled=false;
   if(!resumeUrl)$('pair-phone').focus();
  }catch(e){$('pair-checkout-note').textContent=e.message;btn.textContent='결제 불가 · 확인 필요';btn.disabled=true;}
 });
 $('pair-checkout-form').addEventListener('submit',async(event)=>{
  event.preventDefault();if(btn.disabled||processing)return;
  if(!currentPair()){$('pair-checkout-note').textContent='출생정보를 다시 계산한 뒤 결제해 주세요.';return;}
  if(resumeUrl){location.assign(resumeUrl);return;}
  const phone=$('pair-phone').value.replace(/\D/g,'');
  if(!/^01[016789]\d{7,8}$/.test(phone)){$('pair-checkout-note').textContent='한국 휴대전화번호 10~11자리를 입력해 주세요.';return;}
  const pair=selectedPair,key=subjectKey;
  processing=true;btn.disabled=true;btn.textContent='결제 페이지 준비 중…';
  try{
   const response=await fetch('/api/create-checkout',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({kind:'compatibility',pair,subjectKey:key,phone,requestId:checkoutIntentId(key)})});
   const data=await response.json();
   if(!response.ok&&data.retryAllowed){try{sessionStorage.removeItem('sajugyeol_pair_intent_'+key);}catch{}}
   if(!response.ok)throw Error(data.error||'주문을 생성할 수 없습니다.');
   const url=safePaymentLink(data.url);
   if(!url||!/^[a-f0-9]{64}$/.test(data.token||''))throw Error('결제 주소를 확인하지 못했습니다.');
   write(key,{token:data.token,orderId:data.orderId,url,status:'pending',pair});
   location.assign(url);
  }catch(e){$('pair-checkout-note').textContent=e.message;btn.textContent='결제 요청 다시 확인';btn.disabled=false;processing=false;}
 });
 $('relationship-type').addEventListener('change',invalidateChangedPair);
 $('pair-copy').addEventListener('click',async()=>{
  const title=$('pair-paid-title').textContent;
  const content=[title,...[...$('pair-paid-chapters').children].map(x=>x.innerText)].join('\n\n');
  try{await navigator.clipboard.writeText(content);$('pair-copy').textContent='복사 완료 ✓';}catch{alert('복사 기능을 이용할 수 없습니다.');}
 });
 const RETURN_TOKEN_KEY='sajugyeol_pair_return_token_v1';
 function clearPaymentReturn(){
  try{sessionStorage.removeItem(RETURN_TOKEN_KEY);}catch{}
  history.replaceState({},'',location.pathname);
 }
 async function restoreReturn(){
  const params=new URLSearchParams(location.search);
  let token=params.get('access_token');
  const returnMarker=params.get('purchase_check')==='1';
  if(token){
   if(!/^[a-f0-9]{64}$/.test(token)){clearPaymentReturn();note('올바르지 않은 구매 확인 주소입니다.');return;}
   try{sessionStorage.setItem(RETURN_TOKEN_KEY,JSON.stringify({token,createdAt:Date.now()}));}catch{}
   history.replaceState({},'',location.pathname+'?purchase_check=1');
  }else if(returnMarker){
   try{
    const pending=JSON.parse(sessionStorage.getItem(RETURN_TOKEN_KEY)||'null');
    if(pending&&Date.now()-pending.createdAt<30*60*1000&&/^[a-f0-9]{64}$/.test(pending.token||''))token=pending.token;
   }catch{}
  }
  if(!token){
   if(returnMarker){clearPaymentReturn();note('이 탭의 구매 확인 정보가 만료되었습니다. 같은 두 사람으로 다시 조회하거나 판매자에게 문의해 주세요.');}
   return;
  }
  $('result').classList.add('active');$('pair-offer').hidden=true;
  const key=Object.entries(receipts()).find(([,item])=>item.token===token)?.[0]||null;
  note('페이앱의 결제 완료 알림을 확인하고 있습니다. 중복 결제하지 마세요.');
  for(let attempt=0;attempt<12;attempt++){
   try{
    const result=await lookUp(token,key,attempt===0);
    if(result===true||result===null){clearPaymentReturn();return;}
   }
   catch(e){note('구매 조회 오류: '+e.message+' · 판매자 010-6396-1303으로 문의해 주세요.');return;}
   if(attempt<11)await new Promise(resolve=>setTimeout(resolve,2500));
  }
  note('아직 완료 통보가 오지 않았습니다. 같은 두 사람으로 다시 조회하거나 판매자에게 문의해 주세요. 새로운 결제는 만들지 마세요.');
 }
 void restoreReturn();
})();
