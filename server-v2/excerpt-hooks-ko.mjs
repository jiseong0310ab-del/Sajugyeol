// 한국어 봉인 미리보기: 결제 전에 보여 줄 한 줄을, 이 사람의 명식에서만 나오는 구체적인 내용으로 고릅니다.
// 모든 문장은 실제 유료 장의 본문에서 그대로 가져오므로, 미리보기는 늘 결제 후 받는 글의 일부입니다.
const firstSentence=line=>{const m=line.match(/^.*?[.!?](?=\s|$)/);return m?m[0]:line;};
const RISING=/^(\S+ 대운)\((\d{4})~(\d{4})년\): (장생|관대|건록|제왕) — /;
// 한 달의 줄에서 날짜와 첫 번째 근거까지만 (본문의 앞부분 그대로).
const shortLine=l=>{const d=l.indexOf(' — ');if(d<0)return l;const k=l.indexOf(' · ',d);return k<0?l:l.slice(0,k);};
const pick=(chapters,title)=>chapters.find(s=>s.title===title&&s.body);
function months(lines,header){
 const i=lines.indexOf(header);if(i<0)return [];
 const out=[];for(const l of lines.slice(i+1)){if(!l.trim())break;if(/^\S+월\(..\) · \d{4}-\d\d-\d\d경/.test(l))out.push(l);}return out;
}
const HOOKS={
 // 신년운: 나에게 맞는 달 하나를 날짜까지 보여 주고, 나머지 달은 봉인합니다.
 annual(chapters){
  const s=pick(chapters,'좋은 달 3개, 조심할 달 3개');if(!s)return null;
  const lines=s.body.split('\n'),good=months(lines,'조율을 살필 달'),bad=months(lines,'점검을 살필 달');
  if(!good.length)return null;
  const best=good.find(l=>!l.includes('함께 있음'))||good[0],next=good.find(l=>l!==best)||bad[0]||'';
  return {title:s.title,lead:shortLine(best),rest:next?shortLine(next):''};
 },
 // 10년운: 대운이 바뀌는 해를 보여 줍니다.
 decade(chapters){
  const s=pick(chapters,'대운이 바뀌는 순간');if(!s)return null;
  const [head,next='']=s.body.split('\n');
  if(!/^\d{4}년 · /.test(head))return null;
  return {title:s.title,lead:head,rest:firstSentence(next)};
 },
 // 평생운: 지금이거나 앞으로 올, 기운이 차오르는 대운을 보여 줍니다.
 lifetime(chapters){
  const s=pick(chapters,'인생의 정점과 쉬어 갈 구간');if(!s)return null;
  const line=s.body.split('\n').find(l=>{const m=l.match(RISING);return m&&+m[3]>=2027;});
  if(!line)return null;
  const lead=firstSentence(line);
  return {title:s.title,lead,rest:line.slice(lead.length).trim()};
 },
 // 짝사랑: 마음을 전하기 좋은 첫 달을 날짜까지 보여 줍니다.
 crush(chapters){
  const s=pick(chapters,'2027년 마음을 전하기 좋은 달');if(!s)return null;
  const lines=s.body.split('\n'),i=lines.findIndex(l=>/월\([^)]{2}\) · \d{4}-\d\d-\d\d경$/.test(l));
  if(i<0)return null;
  return {title:s.title,lead:lines[i],rest:firstSentence(lines[i+1]||'')};
 }
};
export function koExcerptHook(topic,chapters){
 const hook=HOOKS[topic];if(!hook)return null;
 const x=hook(chapters);
 if(!x||!x.lead||(x.lead+x.rest).length>220)return null;
 return x;
}
// 명식에서만 나오는 표시(간지 한자, 십성, 연도)가 있는 문장인지.
const MARKER=/[甲乙丙丁戊己庚辛壬癸子丑寅卯辰巳午未申酉戌亥]|\d{4}년|비견|겁재|식신|상관|편재|정재|편관|정관|편인|정인|비겁|식상|재성|관성|인성|일간|일주|월주|연주/;
const CONNECTOR=/^(다만|그리고|또한|한편|그래서|하지만|그러나)\s+/;
// 첫머리가 누구에게나 맞는 일반론이면, 명식 표시가 처음 나오는 문장부터 보여 줍니다.
export function koSpecificFirst(sentences){
 const k=sentences.findIndex(x=>MARKER.test(x));
 if(k<=0||sentences.length-k<2)return sentences;
 return sentences.slice(k).map((x,i)=>i?x:x.replace(CONNECTOR,''));
}
