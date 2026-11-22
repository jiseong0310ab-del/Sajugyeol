/* Local-only EN/JA compatibility first chapter. Paid manuscripts remain server-only. */
(()=>{
'use strict';
const core=window.SajuGlobal;
if(!core||typeof document==='undefined')return;
const $=id=>document.getElementById(id),lang=document.documentElement.lang==='ja'?'ja':'en';
const ROOTS=[9,5,0,1,4,2,3,5,6,7,4,8];
const STEMS=['甲','乙','丙','丁','戊','己','庚','辛','壬','癸'];
const BRANCHES=['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'];
const UI={
 en:{
  first:'First person',second:'Second person',year:'Year',month:'Month',day:'Day',hour:'Hour',minute:'Minute',
  birthcity:'City of birth',choose:'Select a city',other:'Other city — custom time zone and longitude',
  timezone:'IANA time zone',longitude:'Longitude (east positive)',
  unknown:'I do not know the birth hour',fold:'For repeated DST times',
  earlier:'First occurrence',later:'Second occurrence',
  date:'Birth date · Gregorian',time:'Birth time · local clock',city:'Birthplace',
  relationship:'Choose the relationship',mode:'Calculation method',
  clock:'Korean-style local clock convention',solar:'Approximate apparent solar time',
  calculate:'Read our Saju compatibility →',invalid:'Enter valid birth dates, times and birthplaces for both people.',
  timezoneError:'Check the time zone and longitude for the chosen birthplace.',
  relationError:'Select the relationship between the two people.',
  gap:'One of the local birth times did not exist due to a historic clock change. Check the birth record.',
  result:'Your two Four Pillars',firstTitle:'First person',secondTitle:'Second person',
  born:'Day Master',view:'Two ways of viewing each other',boundary:'Day-branch relationship',
  everyday:'Month-branch relationship',elements:'Five-element view',
  question:'A useful question for your relationship',preview:'What the full compatibility report explores',
  premium:'The localized 16-chapter paid report is in editorial review. International payment is not available yet.',
  evidence:'Year / month / day / hour pillars are compared only where birth information exists. Missing hours are not guessed.',
  note:'A traditional East Asian Four Pillars metaphor presented through Korean Saju. Not a scientific compatibility score or evidence of someone else’s thoughts.',
  dayText:'The first person is read as {one}; the second as {two}. This comparison does not decide who is right or wrong.',
  gods:'From the first Day Master, the other person is symbolically {ab}. The reverse reading is {ba}. Different reference points can yield different categories.',
  branch:{
   harmony:'A Six Harmony pairing is present. Consider where you genuinely cooperate, without assuming a guaranteed close bond.',
   clash:'A Six Clash pairing is present. Discuss differences in pace or priorities; this is not a prediction of conflict.',
   same:'The same Earthly Branch appears in both day positions. Similar habits may help or create friction depending on real choices.',
   neutral:'No major Six Harmony or Six Clash is present. An absent symbol does not establish good or bad compatibility.'
  },
  monthText:'The two month branches are {left} and {right}. Their traditional relation is {relation}. The month positions are often read as social or everyday responsibilities rather than proof of someone’s real schedule.',
  elementsText:'Visible stems and principal hidden stems: first person {left}; second person {right}. These counts are descriptive symbols, not a relationship rating.',
  known:'Birth hour available',missing:'Birth hour unknown — omitted',
  relationNames:{couple:'Dating / romance',married:'Marriage',friend:'Friendship',family:'Family',colleague:'Colleagues'},
  questions:{
   couple:'Have you talked about the kind of contact, commitment and personal space that feels respectful to both partners?',
   married:'Which household, money or rest-time expectation has never been stated clearly to both spouses?',
   friend:'What frequency of contact feels comfortable without turning time apart into an accusation?',
   family:'What kind of help is welcome, and which choices should remain with the person making them?',
   colleague:'Who owns each decision, deadline and handoff in the work you share?'
  },
  examples:{
   couple:'A late reply can mean an ordinary busy day. Ask rather than assuming the other person has changed their feelings.',
   married:'A fair distribution of chores and finances should be discussed, not assigned from a symbolic birth chart.',
   friend:'Meeting less often does not automatically mean caring less. Expectations can be updated as lives change.',
   family:'Advice given with good intentions can still feel intrusive. Check whether advice was requested.',
   colleague:'Fast execution and careful review are both useful when the team agrees on responsibilities.'
  },
  chapters:['Two charts, two perspectives','The directional Ten Gods','First impressions and later habits','Unspoken expectations','When disagreement begins','Listening and interpretation','Daily rhythms','Family and social backgrounds','Elements without a score','The roles we assume','Work and shared responsibility','What birth hours add','An observable signal','When relationships change','Three practical agreements','An open-ended conclusion'],
  share:'Share this Korean Saju experience',copied:'Page link copied'
 },
 ja:{
  first:'一人目',second:'二人目',year:'年',month:'月',day:'日',hour:'時',minute:'分',
  birthcity:'出生した都市',choose:'出生地を選択',other:'その他・時間帯と経度を入力',
  timezone:'IANAタイムゾーン',longitude:'経度（東経をプラス）',
  unknown:'出生時刻が分からない',fold:'夏時間で同じ時刻が重なる場合',
  earlier:'前半の時刻',later:'後半の時刻',
  date:'生年月日・西暦',time:'生まれた時刻・現地の時計',city:'出生地',
  relationship:'関係の種類',mode:'命式の計算方式',
  clock:'韓国版と同じ時計時刻の方式',solar:'真太陽時の近似補正',
  calculate:'二人の韓国式・相性を無料で読む →',invalid:'二人の生年月日・出生時刻・出生地を確認してください。',
  timezoneError:'出生地の時間帯と経度を確認してください。',
  relationError:'二人の関係の種類を選択してください。',
  gap:'時刻の切り替えで存在しない出生時刻が含まれています。記録を確かめてください。',
  result:'二人の四柱命式',firstTitle:'一人目',secondTitle:'二人目',
  born:'日干',view:'お互いから見る二つの視点',boundary:'日支の関係',
  everyday:'月支の関係',elements:'五行の比較',
  question:'この関係で話し合いたいこと',preview:'有料・相性鑑定書で読む内容',
  premium:'16章の日本語有料相性鑑定書は現在編集中です。海外向け決済はまだ利用できません。',
  evidence:'年柱・月柱・日柱・時柱は出生情報がある範囲だけ比較します。不明な時柱は推測しません。',
  note:'東アジアの四柱推命とつながる韓国式サジュの象徴的な読み物です。科学的な相性点数や、相手の本心の証明ではありません。',
  dayText:'一人目の日干は{one}、二人目は{two}です。この違いから、どちらが正しいかを決めることはできません。',
  gods:'一人目から相手を見る十星は{ab}、反対方向では{ba}と読みます。基準が変わると名称が変わるのは自然です。',
  branch:{
   harmony:'六合の組み合わせです。実際に協力できる場面を振り返りましょう。親密さを保証するものではありません。',
   clash:'六冲の組み合わせです。予定や優先順位の違いを話すきっかけにできます。争いの予告ではありません。',
   same:'同じ日支が重なります。似た習慣が心地よくも、衝突の原因にもなることがあります。',
   neutral:'代表的な六合・六冲はありません。組み合わせがないことだけで相性の良し悪しを判断できません。'
  },
  monthText:'月支は一人目が{left}、二人目が{right}です。伝統的な分類は{relation}です。月柱は社会的な役割や日常の象徴であり、実際の予定を知るものではありません。',
  elementsText:'天干と地支の本気による五行の数は、一人目が{left}、二人目が{right}です。関係の優劣を示す点数ではありません。',
  known:'出生時刻あり',missing:'出生時刻不明・時柱を省略',
  relationNames:{couple:'恋人・交際中',married:'夫婦',friend:'友人',family:'家族',colleague:'職場・同僚'},
  questions:{
   couple:'二人にとって心地よい連絡頻度、将来への期待、個人の時間について話し合いましたか。',
   married:'家計、家事、休息について、まだ言葉にしていない当たり前はありますか。',
   friend:'会わない時間を拒絶と決めつけずに、無理のない距離を話せますか。',
   family:'相手が本当に望む助けと、本人が決めたいことを区別できますか。',
   colleague:'共同の仕事について、決定者・期限・引き継ぎを明確にしていますか。'
  },
  examples:{
   couple:'返信が遅くても、すぐに気持ちが変わったと決めつける必要はありません。直接確認しましょう。',
   married:'家計や家事の分担は、命式ではなく二人の実際の合意によって決めることです。',
   friend:'会う回数が減っても、必ずしも友情が薄れたという意味ではありません。',
   family:'心配からの助言でも、相手には干渉と聞こえる場合があります。求められたか確かめましょう。',
   colleague:'速さと丁寧な確認の両方が役立ちます。担当範囲を先に決めましょう。'
  },
  chapters:['二つの命式と視点','相互に異なる十星','第一印象の後に見えること','言葉にしない期待','すれ違いの始まり','話の聞き方と解釈','日常のリズム','家族と社会の背景','点数ではない五行','互いに求める役割','協力と分担','出生時刻の違いと限界','実際に確かめたいサイン','関係が変わるとき','三つの小さな約束','異なる二人で選ぶ未来'],
  share:'韓国式・相性の体験を共有',copied:'ページのURLをコピーしました'
 }
};
const t=UI[lang],ctx=core.LABELS[lang];
const interpolate=(text,facts)=>text.replace(/\{([a-z]+)\}/g,(a,k)=>String(facts[k]??a));
const pillar=p=>p?STEMS[p.s]+BRANCHES[p.b]:'—';
const elementCounts=chart=>{
 const counts=[0,0,0,0,0];
 for(const p of [chart.year,chart.month,chart.day,chart.hour].filter(Boolean)){
  counts[Math.floor(p.s/2)]++;counts[Math.floor(ROOTS[p.b]/2)]++;
 }
 return counts.map((n,i)=>ctx.elements[i*2]+': '+n).join(' · ');
};
const create=(tag,className,content)=>{
 const el=document.createElement(tag);
 if(className)el.className=className;
 if(content!==undefined)el.textContent=content;
 return el;
};
const section=(root,title,paragraphs)=>{
 const block=create('section','global-reading-section');
 block.append(create('h3',null,title));
 for(const p of paragraphs)block.append(create('p',null,p));
 root.append(block);
};
const required=(number,min,max)=>Number.isInteger(number)&&number>=min&&number<=max;
function formData(prefix){
 const city=$(prefix+'-city').value;
 const option=core.CITIES.find(x=>x[0]===city);
 let zone,longitude;
 if(city==='other'){
  zone=$(prefix+'-zone').value.trim();
  longitude=Number($(prefix+'-longitude').value);
  if(!$(prefix+'-longitude').value.trim())throw Error('INVALID_LONGITUDE');
 }else{
  if(!option)throw Error('MISSING_CITY');
  zone=option[1];longitude=option[2];
 }
 const unknownHour=$(prefix+'-unknown').checked;
 if(!unknownHour&&(!$(prefix+'-hour').value.trim()||!$(prefix+'-minute').value.trim()))throw Error('INVALID_TIME');
 const birth={y:Number($(prefix+'-year').value),m:Number($(prefix+'-month').value),d:Number($(prefix+'-day').value),
  h:unknownHour?null:Number($(prefix+'-hour').value),mi:unknownHour?null:Number($(prefix+'-minute').value),
  unknownHour,fold:Number($(prefix+'-fold').value)||0,zone,longitude,
  method:$('pair-method').value};
 if(!required(birth.y,1900,2027)||!required(birth.m,1,12)||!required(birth.d,1,31))throw Error('INVALID_DATE');
 return core.calculate(birth);
}
function render(a,b){
 const type=$('pair-relation').value;
 if(!t.relationNames[type])throw Error('INVALID_RELATIONSHIP');
 const out=$('pair-result'),charts=$('pair-charts'),reading=$('pair-reading'),notes=$('pair-notes');
 charts.replaceChildren();reading.replaceChildren();notes.replaceChildren();
 for(const [label,chart] of [[t.firstTitle,a],[t.secondTitle,b]]){
  const group=create('div','pair-chart');
  group.append(create('h3',null,label+' · '+t.born+' '+ctx.stems[chart.day.s]));
  const cards=create('div','global-pillars');
  for(const [name,p] of [['year',chart.year],['month',chart.month],['day',chart.day],['hour',chart.hour]]){
   const block=create('div','global-pillar'+(name==='day'?' global-pillar-day':''));
   block.append(create('span',null,ctx[name]),create('strong',null,pillar(p)),
    create('small',null,p?ctx.stems[p.s]:ctx.hourUnknown));
   cards.append(block);
  }
  group.append(cards);charts.append(group);
 }
 const ab=t.dayText,first=ctx.stems[a.day.s],second=ctx.stems[b.day.s];
 section(reading,t.view,[
  interpolate(ab,{one:first,two:second}),
  interpolate(t.gods,{ab:ctx.gods[core.tenGod(a.day.s,b.day.s)],ba:ctx.gods[core.tenGod(b.day.s,a.day.s)]})
 ]);
 const relation=core.relation(a.day.b,b.day.b);
 section(reading,t.boundary,[
  BRANCHES[a.day.b]+' / '+BRANCHES[b.day.b]+' · '+t.branch[relation]
 ]);
 section(reading,t.everyday,[
  interpolate(t.monthText,{left:BRANCHES[a.month.b],right:BRANCHES[b.month.b],relation:t.branch[core.relation(a.month.b,b.month.b)]})
 ]);
 section(reading,t.elements,[interpolate(t.elementsText,{left:elementCounts(a),right:elementCounts(b)})]);
 section(reading,t.question,[t.questions[type],t.examples[type]]);
 notes.append(create('p',null,t.evidence),create('p',null,t.note));
 for(const chart of [a,b]){
  if(chart.unknownHour)notes.append(create('p',null,t.missing));
  if(chart.nearBoundary)notes.append(create('p',null,ctx.boundary));
  if(chart.civilAmbiguous)notes.append(create('p',null,ctx.overlap+(chart.fold===0?ctx.first:ctx.second)+ctx.instance));
 }
 const toc=$('pair-premium-toc');toc.replaceChildren();
 for(let i=0;i<t.chapters.length;i++)toc.append(create('li',null,String(i+1).padStart(2,'0')+' · '+t.chapters[i]));
 const checkout=$('pair-checkout');
 if(checkout){
  checkout.replaceChildren(); // a recalculated pair must never reuse the previous pair's buy panel
  const pick=c=>c?{s:c.s,b:c.b}:null,chart=c=>({year:pick(c.year),month:pick(c.month),day:pick(c.day),hour:pick(c.hour)});
  window.SajuGlobalCheckout?.attach({locale:lang,kind:'compatibility',container:checkout,
   getRequest:()=>({product:'compatibility',pair:{a:chart(a),b:chart(b),relationshipType:type}})});
 }
 out.hidden=false;out.scrollIntoView({behavior:'smooth',block:'start'});
}
function initializePerson(prefix){
 const city=$(prefix+'-city');
 for(const [name,zone] of core.CITIES){
  const option=document.createElement('option');option.value=name;option.textContent=name+' · '+zone;city.append(option);
 }
 city.value='';
 const updateCity=()=>{$(prefix+'-other').hidden=city.value!=='other';};
 city.addEventListener('change',updateCity);updateCity();
 const timeUnknown=$(prefix+'-unknown');
 const updateTime=()=>{
  const unknown=timeUnknown.checked;
  $(prefix+'-hour').disabled=unknown;$(prefix+'-minute').disabled=unknown;
 };
 timeUnknown.addEventListener('change',updateTime);updateTime();
}
function init(){
 const form=$('pair-form');if(!form)return;
 initializePerson('pa');initializePerson('pb');
 form.addEventListener('input',()=>{$('pair-result').hidden=true;});
 form.addEventListener('change',()=>{$('pair-result').hidden=true;});
 form.addEventListener('submit',event=>{
  event.preventDefault();$('pair-error').textContent='';
  try{render(formData('pa'),formData('pb'));}
  catch(err){$('pair-result').hidden=true;
   $('pair-error').textContent=err.message==='INVALID_RELATIONSHIP'?t.relationError:
    err.message==='NONEXISTENT_LOCAL_TIME'?t.gap:
    err.message==='INVALID_TIMEZONE'||err.message==='INVALID_LONGITUDE'||err.message==='MISSING_CITY'?t.timezoneError:t.invalid;}
 });
 const share=$('pair-share');
 share?.addEventListener('click',async()=>{
  const url=location.origin+location.pathname;
  try{
   if(navigator.share)await navigator.share({title:t.result,url});
   else if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(url);share.textContent=t.copied;}
   else{const input=create('textarea');input.value=url;document.body.append(input);input.select();document.execCommand('copy');input.remove();share.textContent=t.copied;}
  }catch{}
 });
}
window.SajuGlobalCompatibility={UI,elementCounts};
init();
})();