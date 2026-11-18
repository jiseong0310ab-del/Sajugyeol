/* International premium editorial manual QA — never caches owner credential or birth data. */
(()=>{
'use strict';
const $=id=>document.getElementById(id),form=$('review-form');
if(!form||!window.SajuGlobal)return;
const cities=window.SajuGlobal.CITIES,calc=window.SajuGlobal.calculate;
let generation=0;
const invalidate=()=>{
 generation++;
 $('review-report').hidden=true;
 $('review-chapters').replaceChildren();
};
const toggle=()=>{
 const pair=$('review-product').value==='compatibility';
 $('review-relation-row').hidden=!pair;$('review-concern-row').hidden=pair;
 $('review-person-b').hidden=!pair;
 for(const el of $('review-person-b').querySelectorAll('input,select'))el.disabled=!pair;
 if(pair&&$('r-b-unknown').checked){$('r-b-hour').disabled=true;$('r-b-minute').disabled=true;}
 invalidate();
};
$('review-product').addEventListener('change',toggle);toggle();
for(const person of ['a','b']){
 const select=$('r-'+person+'-city');
 for(const [name] of cities){const opt=document.createElement('option');opt.value=name;opt.textContent=name;select.append(opt);}
 select.value='Seoul';
 const clock=()=>{
  const disabled=$('r-'+person+'-unknown').checked;
  $('r-'+person+'-hour').disabled=disabled;$('r-'+person+'-minute').disabled=disabled;
 };
 $('r-'+person+'-unknown').addEventListener('change',clock);clock();
}
const readPerson=person=>{
 const city=cities.find(x=>x[0]===$('r-'+person+'-city').value);
 if(!city)throw Error('출생 도시를 선택해 주세요.');
 const obj=calc({
  y:Number($('r-'+person+'-year').value),m:Number($('r-'+person+'-month').value),
  d:Number($('r-'+person+'-day').value),h:Number($('r-'+person+'-hour').value),
  mi:Number($('r-'+person+'-minute').value),zone:city[1],longitude:city[2],
  unknownHour:$('r-'+person+'-unknown').checked,method:$('review-method').value
 });
 return {year:obj.year,month:obj.month,day:obj.day,hour:obj.hour};
};
const status=$('review-status'),report=$('review-report'),chapters=$('review-chapters'),button=$('review-submit');
const errorMessage=code=>({
 INVALID_DATE:'날짜가 올바르지 않아.',INVALID_TIME:'출생 시간을 다시 확인해 줘.',
 NONEXISTENT_LOCAL_TIME:'존재하지 않는 현지 시각이야. 출생기록을 다시 확인해 줘.',
 INVALID_TIMEZONE:'시간대 입력이 잘못됐어.',UNSUPPORTED_YEAR:'지원하지 않는 출생연도야.'
}[code]||code||'검수 원고를 생성할 수 없어.');
form.addEventListener('input',invalidate);
form.addEventListener('change',invalidate);
form.addEventListener('submit',async event=>{
 event.preventDefault();invalidate();
 const currentGeneration=generation;
 const key=$('review-key').value;$('review-key').value='';
 status.textContent='';
 if(key.length<32){status.textContent='32자 이상 관리자 인증키를 입력해 줘.';return;}
 const original=button.textContent;
 button.disabled=true;button.textContent='원고 계산·인증 확인 중…';
 try{
  if(location.protocol!=='https:')throw Error('관리자 검수는 HTTPS에서만 가능해.');
  const personal=readPerson('a'),isPair=$('review-product').value==='compatibility';
  const payload=isPair?
    {locale:$('review-locale').value,product:'compatibility',pair:{a:personal,b:readPerson('b'),relationshipType:$('review-relationship').value}}:
    {locale:$('review-locale').value,product:'personal',pillars:personal,concern:$('review-concern').value};
  const response=await fetch('/api/admin-preview',{method:'POST',
    headers:{'content-type':'application/json','X-Sajugyeol-Preview-Key':key},
    body:JSON.stringify(payload),cache:'no-store'});
  const result=await response.json().catch(()=>({}));
  if(currentGeneration!==generation)return; // Never show an outdated report after birth-form edits.
  if(!response.ok)throw Error(result.error||'관리자 접근이 거부됐어. Cloudflare 키/활성화 설정을 확인해 줘.');
  if(result.preview!==true||!Array.isArray(result.sections)||!result.sections.length)throw Error('잘못된 검수 응답이야.');
  for(const section of result.sections){
   if(typeof section.title!=='string'||typeof section.text!=='string')throw Error('잘못된 검수 원고가 도착했어.');
  }
  if(!window.SajuPremiumReader)throw Error('보고서 뷰어를 불러오지 못했어.');
  $('review-report-title').textContent=result.title||'Global report';
  $('review-report-subtitle').textContent=result.subtitle||'';
  window.SajuPremiumReader.render(result,chapters);
  report.hidden=false;status.textContent=result.sections.length+'장 원고를 모바일 독서 화면으로 열었어.';
  report.scrollIntoView({behavior:'smooth',block:'start'});
 }catch(err){if(currentGeneration===generation)status.textContent=errorMessage(err.message);}
 finally{button.disabled=false;button.textContent=original;}
});
})();