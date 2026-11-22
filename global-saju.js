/* SAJU MILSEO: international, browser-side Four Pillars preview.
 * UTC solar terms shared with the Korean calculator. Birth-place historical IANA
 * rules, longitude and approximate equation-of-time correction are explicit.
 * Convention: apparent solar day starts at midnight. Schools vary; at 23:00
 * and seasonal boundaries verification against a professional calendar matters.
 * Do not attach global paid checkout to this preview before international
 * merchant approval, receipt recovery and localized full paid reports exist.
 */
(()=>{
'use strict';
const TERMS=window.SAJU_GLOBAL_TERMS;
const STEMS=['甲','乙','丙','丁','戊','己','庚','辛','壬','癸'];
const BRANCHES=['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'];
const ROOTS=[9,5,0,1,4,2,3,5,6,7,4,8];
const mod=(n,m)=>((n%m)+m)%m;
const CITIES=[
 ['Seoul','Asia/Seoul',126.978],['Tokyo','Asia/Tokyo',139.691],['Osaka','Asia/Tokyo',135.502],
 ['Taipei','Asia/Taipei',121.565],['Hong Kong','Asia/Hong_Kong',114.169],['Shanghai','Asia/Shanghai',121.474],
 ['Singapore','Asia/Singapore',103.819],['Bangkok','Asia/Bangkok',100.501],['Hanoi','Asia/Ho_Chi_Minh',105.834],
 ['Manila','Asia/Manila',120.985],['Jakarta','Asia/Jakarta',106.845],['New Delhi','Asia/Kolkata',77.209],
 ['Dubai','Asia/Dubai',55.270],['London','Europe/London',-0.128],['Paris','Europe/Paris',2.352],
 ['Berlin','Europe/Berlin',13.405],['New York','America/New_York',-74.006],
 ['Los Angeles','America/Los_Angeles',-118.244],['Chicago','America/Chicago',-87.630],
 ['Toronto','America/Toronto',-79.383],['Mexico City','America/Mexico_City',-99.133],
 ['São Paulo','America/Sao_Paulo',-46.633],['Sydney','Australia/Sydney',151.209],
 ['Melbourne','Australia/Melbourne',144.963],['Auckland','Pacific/Auckland',174.763],
 ['Johannesburg','Africa/Johannesburg',28.047]
];
const LABELS={
 en:{
  missing:'Choose a birthplace or enter its time zone and longitude.',invalid:'Enter a valid Gregorian birth date between 1900 and 2027.',time:'Enter a valid birth hour (0–23) and minute (0–59).',
  timezone:'Use a valid IANA time zone (for example, America/Denver).',longitude:'Longitude must be between −180 and +180 degrees.',
  nonexistent:'This local clock time did not exist because of a historic clock change. Check the birth record.',ambiguous:'Your local birth time occurred twice due to a daylight-saving clock change. Choose the first or second occurrence below.',
  ready:'Your Korean Saju chart',note:'Year and month use UTC solar-term timestamps and historic birthplace time zone rules. Day and hour follow the selected convention.',
  methodLabel:'Day and hour calculation',clockMode:'Korean site method — recorded local date, DST-adjusted time',solarMode:'Apparent solar time — longitude and equation of time',
  clockNote:'Korean birth charts match the existing Korean Saju Milseo clock-time convention. Other time zones use estimated historical DST corrections.',
  solarNote:'This approximate solar-time convention may produce a different day/hour pillar from the Korean clock-time method.',
  balance:'Five-element overview',balanceNote:'Counts use the visible Heavenly Stem and the principal hidden Stem in each recorded pillar. They are not a score, diagnosis, or prediction.',monthNote:'The month pillar is associated with social roles and your environment. Compare its outward stem and the principal hidden stem rather than assuming they mean the same thing.',
  hourUnknown:'Unknown',year:'Year pillar',month:'Month pillar',day:'Day pillar',hour:'Hour pillar',dayMaster:'Your Day Master',
  strength:'A strength to explore',caution:'A pattern to question',social:'The role others may see',root:'A different inner lens',
  life:'A practical reading',work:'Work and decisions',relationships:'People and expectations',annual:'2027 at a glance',action:'Try this in the next seven days',
  teaser:'The next chapter',teaserCopy:'Your complete paid Korean Saju story is being localized. No international payment is taken on this preview.',
  preview:'International preview · payments disabled',share:'Share this experience',copied:'Link copied',shareTitle:'My Korean Saju chart',
  boundary:'The result is close to a solar-term or solar-day boundary. Verify the birth time and local calculation convention before relying on this pillar.',
  unknown:'With no birth time, the hour pillar is intentionally omitted. The year/month use local noon for reference.',
  warning:'Traditional cultural symbolism, not scientific personality testing or guaranteed predictions of money, health or relationships.',
  overlap:'Time repeated due to daylight saving: selected the',first:'first',second:'second',instance:'occurrence.',
  2027:'The 2027 丁未 cycle is traditionally read from the February seasonal boundary, not January 1.',
  pair:'Check whether this describes a conversation you have actually experienced, rather than treating it as proof about another person.',
  stems:['Yang Wood','Yin Wood','Yang Fire','Yin Fire','Yang Earth','Yin Earth','Yang Metal','Yin Metal','Yang Water','Yin Water'],
  elements:['Wood','Wood','Fire','Fire','Earth','Earth','Metal','Metal','Water','Water'],
  zodiac:['Rat','Ox','Tiger','Rabbit','Dragon','Snake','Horse','Goat','Monkey','Rooster','Dog','Pig'],
  gods:['Peer','Rival','Expression','Challenge','Opportunity wealth','Steady wealth','Pressure','Responsibility','Insight','Support'],
  themes:[
   'Independence and collaboration share the same space. Make your own view explicit before asking others to agree.',
   'Competition and shared resources need boundaries. Agree on contributions before comparing results.',
   'Expression works best when it becomes a repeatable craft. Finish one small task and observe its effect.',
   'Questioning conventions is useful when it leads to a clearer alternative. Test your ideas with a real example.',
   'New opportunities are exciting, but a clear limit can protect what you already have.',
   'Careful budgets and consistent commitments can be more revealing than a dramatic promise.',
   'Pressure can motivate action, but not every demand deserves the same response. Identify who owns each decision.',
   'Responsibility and trust build slowly. Make the expectations of a role visible to both sides.',
   'A different perspective can reveal an overlooked path. Separate an interesting interpretation from verified facts.',
   'Study, care and reliable support are valuable resources. Ask which lessons are ready for practical use.'
  ],
  masters:[
   ['A tall tree grows through patient commitment. You may be drawn to projects that need time to take root.','Holding the original plan too tightly can make adaptation feel like failure.','Write down one condition that would justify changing a long-term plan.'],
   ['A vine finds a route around obstacles. You may notice subtle changes before others do.','Adapting to everyone else can make your own priorities harder to see.','Name one decision you will make without seeking universal approval.'],
   ['The sun is an image of clarity and visible energy. Expressing a direction may come naturally.','Strong enthusiasm does not always mean that everyone shares your pace.','Ask one person what support they need before offering a solution.'],
   ['A candle represents attentive light. Quiet concentration can turn a small observation into something useful.','Too much time spent reading a room can delay a direct conversation.','Say one important expectation simply, without hints.'],
   ['A mountain offers a steady point of reference. Reliability can be a powerful form of leadership.','Stability becomes a burden when every change feels like a threat.','Choose one routine that can be revised without losing your values.'],
   ['Cultivated earth supports growth through detail and care. You may value patient preparation.','Taking responsibility for every outcome can leave little space for others.','Let someone else own a small decision from beginning to end.'],
   ['A blade suggests decisiveness and structure. Clear standards can turn uncertainty into action.','A strict standard applied too quickly may hide important context.','Before saying no, ask one question that could change your mind.'],
   ['A jewel is shaped through precision and refinement. Sensitivity to quality may be an asset.','Perfection can become an excuse to postpone sharing the work.','Publish one unfinished but useful version and gather feedback.'],
   ['A great river connects distant places. You may enjoy exploring possibilities and new information.','Too many routes can dilute the energy needed to finish one.','Choose a single direction for the next seven days.'],
   ['Rain nourishes what is not immediately visible. Subtle observation can deepen understanding.','Quiet assumptions are not the same as knowing someone’s intentions.','Turn one private assumption into a respectful question.']
  ]
 },
 ja:{
  missing:'出生地を選ぶか、タイムゾーンと経度を入力してください。',invalid:'1900〜2027年の有効な西暦生年月日を入力してください。',time:'出生時刻を0〜23時、0〜59分で入力してください。',
  timezone:'有効なIANAタイムゾーンを入力してください（例：Asia/Tokyo）。',longitude:'経度は−180〜+180度の範囲で入力してください。',
  nonexistent:'その時刻は当時の時刻制度の変更により存在しません。出生記録を確認してください。',ambiguous:'夏時間の切り替えにより同じ時刻が二度ありました。下の選択欄で前半・後半を指定してください。',
  ready:'韓国式・四柱の命式',note:'年柱・月柱はUTCの節入りと出生地の過去の時間帯から求めます。日柱・時柱は選択した計算方式を使用します。',
  methodLabel:'日柱・時柱の計算方式',clockMode:'韓国版と同じ方式・現地の日付と夏時間補正',solarMode:'真太陽時の近似補正・経度と均時差',
  clockNote:'韓国での出生には韓国語版と同じ時計時刻の方式を適用します。海外の歴史的な夏時間補正は近似です。',
  solarNote:'真太陽時の近似補正では、韓国版と日柱・時柱が異なることがあります。',
  balance:'五行の構成',balanceNote:'各柱の天干と地支の本気を数えたものです。点数や吉凶、科学的な診断ではありません。',monthNote:'月柱は社会的な役割や周囲の環境の象徴です。月干と月支の本気の違いを実際の経験と照らしてみましょう。',
  hourUnknown:'時刻不明',year:'年柱',month:'月柱',day:'日柱',hour:'時柱',dayMaster:'あなたの日干',
  strength:'活かせる長所',caution:'見直したい習慣',social:'周囲に見せる役割',root:'内面のもう一つの視点',
  life:'日々に活かす解釈',work:'仕事と選択',relationships:'人との期待',annual:'2027年の読み方',action:'今週の小さな実験',
  teaser:'続きの物語',teaserCopy:'韓国式・四柱の有料鑑定文を日本語向けに制作中です。このプレビューでは海外向け決済を行いません。',
  preview:'海外向けプレビュー・決済なし',share:'この体験を共有',copied:'リンクをコピーしました',shareTitle:'私の韓国式・四柱',
  boundary:'節入りや日付の境界付近です。出生時刻と採用する計算法を再確認してください。',
  unknown:'出生時刻が不明なため、時柱は表示しません。年柱・月柱は現地の正午を参考値として使用します。',
  warning:'伝統文化をもとにした象徴的な読み解きです。性格の科学的診断や金銭・健康・対人関係の結果を保証するものではありません。',
  overlap:'夏時間の重複時刻：',first:'前半',second:'後半',instance:'を使用しました。',
  2027:'2027年の丁未年は原則として1月1日ではなく2月の立春付近から読みます。',
  pair:'相手の本心を命式で決めつけず、実際の会話と照らし合わせてください。',
  stems:['甲・陽木','乙・陰木','丙・陽火','丁・陰火','戊・陽土','己・陰土','庚・陽金','辛・陰金','壬・陽水','癸・陰水'],
  elements:['木','木','火','火','土','土','金','金','水','水'],
  zodiac:['子・ねずみ','丑・うし','寅・とら','卯・うさぎ','辰・たつ','巳・へび','午・うま','未・ひつじ','申・さる','酉・とり','戌・いぬ','亥・いのしし'],
  gods:['比肩','劫財','食神','傷官','偏財','正財','偏官','正官','偏印','印綬'],
  themes:[
   '自分の意思と協力の両立がテーマです。相手に合わせる前に、まず自分の基準を言葉にしてみましょう。',
   '競争や共有する資源には境界が必要です。成果を比べる前に、役割と負担を決めておきましょう。',
   '表現力は継続できる仕事として形にすると活きます。小さな作業を一つ完成させてみましょう。',
   '慣習への疑問は、より良い提案につなげることで力になります。具体例で考えを試してみましょう。',
   '新しいチャンスに向き合うときほど、守るべき予算や時間の限度を明確にしましょう。',
   '無理なく続く予算管理や約束こそ、日々の信頼につながる視点です。',
   'プレッシャーは行動のきっかけになりますが、すべての要求に応える必要はありません。',
   '役割と信頼は時間をかけて育ちます。期待されていることを相手と確認しましょう。',
   '新しい見方は発見につながります。興味深い解釈と確認済みの事実を区別してみましょう。',
   '学びと支え合いは大切な資源です。得た知識をどの行動に使えるか考えてみましょう。'
  ],
  masters:[
   ['大きな木は時間をかけて根を張ります。長期的な目標を育てる粘り強さを象徴します。','最初の計画を守ることが目的になると、変化への対応が難しくなります。','長期計画を見直す条件を一つ書き出しましょう。'],
   ['草花や蔓は環境に合わせて伸びます。小さな変化に気づく柔軟さを象徴します。','周囲に合わせすぎると、自分の希望が後回しになることがあります。','誰の承認も求めず決めることを一つ作りましょう。'],
   ['太陽は明るく方向を照らす象徴です。率直に思いを伝える力と結びつきます。','自分の熱意が相手にも同じ速さで伝わるとは限りません。','助言の前に相手が求める助けを尋ねましょう。'],
   ['灯火は小さなものを丁寧に照らします。繊細な気づきと集中力の象徴です。','相手の反応を読みすぎると、大切な話を先延ばしにしがちです。','期待することを遠回しにせず一つ伝えましょう。'],
   ['山は揺るがない基準を思わせます。信頼を積み重ねる姿勢の象徴です。','安定を大事にするほど、必要な変化も不安に見えることがあります。','一つの習慣を柔軟に変えてみましょう。'],
   ['畑の土は手間をかけて実りを育てます。準備と支え合いを象徴します。','すべてを自分で背負うと、周りが育つ機会を奪うこともあります。','小さな判断を一つ相手に任せてみましょう。'],
   ['鋼は明確な基準と決断力の象徴です。迷いを形にする力を思わせます。','基準を急いで当てはめると、背景を見落とすことがあります。','断る前に判断を変えうる質問を一つしましょう。'],
   ['宝石は磨くことで輝きます。丁寧さと質への感覚を象徴します。','完璧さを求めると、作品を見せる時期が遅れます。','完成前でも役立つものを一つ公開してみましょう。'],
   ['大河は広い世界を結びます。探究心と選択肢の多さを象徴します。','道を増やしすぎると、一つを終える力が薄れます。','今週取り組む方向を一つに絞りましょう。'],
   ['雨は目立たない場所にも届きます。静かな観察力と理解の象徴です。','推測と相手の本心は同じではありません。','心の中で決めつけていたことを質問に変えましょう。']
  ]
 }
};
const assertNumber=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
function getZoneParts(instant,zone){
 const fmt=new Intl.DateTimeFormat('en-GB',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
 const obj={};for(const v of fmt.formatToParts(new Date(instant)))if(v.type!=='literal')obj[v.type]=Number(v.value);
 return {y:obj.year,m:obj.month,d:obj.day,h:obj.hour,mi:obj.minute,s:obj.second};
}
function clockMillis(t){return Date.UTC(t.y,t.m-1,t.d,t.h,t.mi,t.s||0);}
function resolveCivil(birth){
 const {y,m,d,h,mi,zone,fold=0}=birth;
 let samples=[],wall=Date.UTC(y,m-1,d,h,mi),found=[];
 for(const delta of [-48,-24,-12,0,12,24,48]){
  const sample=wall+delta*3600000,parts=getZoneParts(sample,zone);
  const off=clockMillis(parts)-sample;
  if(!samples.includes(off))samples.push(off);
 }
 for(const off of samples){
  const utc=wall-off,t=getZoneParts(utc,zone);
  if(t.y===y&&t.m===m&&t.d===d&&t.h===h&&t.mi===mi&&!found.includes(utc))found.push(utc);
 }
 found.sort((a,b)=>a-b);
 if(!found.length)throw Error('NONEXISTENT_LOCAL_TIME');
 return {instant:found[Math.min(fold,found.length-1)],ambiguous:found.length>1,occurrences:found.length,fold};
}
function approximateEquationOfTime(instant){
 const d=new Date(instant),start=Date.UTC(d.getUTCFullYear(),0,1);
 const day=(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate())-start)/86400000+1;
 const gamma=2*Math.PI/365*(day-1+(d.getUTCHours()-12)/24);
 return 229.18*(0.000075+0.001868*Math.cos(gamma)-0.032077*Math.sin(gamma)-0.014615*Math.cos(2*gamma)-0.040849*Math.sin(2*gamma));
}
function tenGod(me,other){const difference=mod(Math.floor(other/2)-Math.floor(me/2),5),same=me%2===other%2;return (same?[0,2,4,6,8]:[1,3,5,7,9])[difference];}
const relation=(a,b)=>{
 const harmonies=[[0,1],[2,11],[3,10],[4,9],[5,8],[6,7]],clashes=[[0,6],[1,7],[2,8],[3,9],[4,10],[5,11]];
 const has=(list)=>list.some(([u,v])=>(a===u&&b===v)||(a===v&&b===u));
 return has(harmonies)?'harmony':has(clashes)?'clash':a===b?'same':'neutral';
};
function calculate(birth){
 const {y,m,d,h,mi,zone,longitude,fold=0,unknownHour=false,method='clock'}=birth;
 if(method!=='clock'&&method!=='solar')throw Error('INVALID_METHOD');
 const birthday=new Date(Date.UTC(y,m-1,d));
 if(!assertNumber(y,1900,2027)||!assertNumber(m,1,12)||!assertNumber(d,1,31)||
  birthday.getUTCFullYear()!==y||birthday.getUTCMonth()!==m-1||birthday.getUTCDate()!==d)throw Error('INVALID_DATE');
 if(!unknownHour&&(!assertNumber(h,0,23)||!assertNumber(mi,0,59)))throw Error('INVALID_TIME');
 // Clock-time interpretation does not need a longitude. Solar-time correction does.
 const hasLongitude=Number.isFinite(longitude);
 if((method==='solar'&&!hasLongitude)||(hasLongitude&&(longitude<-180||longitude>180)))throw Error('INVALID_LONGITUDE');
 try{new Intl.DateTimeFormat('en',{timeZone:zone});}catch{throw Error('INVALID_TIMEZONE');}
 if(!TERMS||!TERMS[String(y)]||!TERMS[String(y-1)])throw Error('UNSUPPORTED_YEAR');
 const civil=resolveCivil({y,m,d,h:unknownHour?12:h,mi:unknownHour?0:mi,zone,fold});
 const instant=civil.instant,term=TERMS[String(y)][1]*1000;
 const solarYear=instant<term?y-1:y,ys=mod(solarYear-4,10),yb=mod(solarYear-4,12);
 let nearest=null;
 for(const year of [y-1,y]){
  for(let k=1;k<=12;k++){
   const stamp=TERMS[String(year)]?.[k-1]*1000;
   if(Number.isFinite(stamp)&&stamp<=instant&&(!nearest||stamp>nearest.ms))nearest={ms:stamp,index:k,year};
  }
 }
 if(!nearest)throw Error('UNSUPPORTED_YEAR');
 const seq=mod(nearest.index-2,12),month={s:mod((ys%5)*2+2+seq,10),b:mod(seq+2,12)};
 const correction=hasLongitude?longitude*4+approximateEquationOfTime(instant):null;
 const apparent=correction===null?null:new Date(instant+correction*60000);
 let refDate=apparent||new Date(instant),minute=apparent?apparent.getUTCHours()*60+apparent.getUTCMinutes():720,dstMinutes=0;
 if(method==='clock'){
  // Preserves the existing Korean Saju Milseo clock-time convention in Asia/Seoul.
  // Outside Korea, standard-time difference is estimated from January/July.
  refDate=new Date(Date.UTC(y,m-1,d));
  if(zone==='Asia/Seoul'&&Array.isArray(window.SAJU_GLOBAL_KOREA_TZ)){
   const records=window.SAJU_GLOBAL_KOREA_TZ;let lo=0,hi=records.length-1;
   while(lo<hi){const mid=Math.ceil((lo+hi)/2);if(records[mid][0]*1000<=instant)lo=mid;else hi=mid-1;}
   dstMinutes=records[lo][2]/60;
  }else{
   const offset=at=>clockMillis(getZoneParts(at,zone))-at;
   const jan=Date.UTC(y,0,15,12),jul=Date.UTC(y,6,15,12);
   dstMinutes=Math.max(0,Math.round((offset(instant)-Math.min(offset(jan),offset(jul)))/60000));
  }
  minute=unknownHour?720:mod(h*60+mi-dstMinutes,1440);
 }
 const dn=Math.round((Date.UTC(refDate.getUTCFullYear(),refDate.getUTCMonth(),refDate.getUTCDate())-Date.UTC(2000,0,1))/86400000);
 const day={s:mod(4+dn,10),b:mod(6+dn,12)};
 const hb=mod(Math.floor((minute+60)/120),12);
 const hour=unknownHour?null:{s:mod(day.s%5*2+hb,10),b:hb};
 const distance=Math.abs(instant-nearest.ms);
 const next=TERMS[String(y)]?.filter(x=>x*1000>instant).map(x=>x*1000).sort((a,b)=>a-b)[0];
 const boundary=Math.min(distance,next===undefined?Infinity:next-instant)<36*3600000 ||
  minute<90||minute>22*60+30;
 return {year:{s:ys,b:yb},month,day,hour,zone,longitude,instant,apparent:apparent?apparent.toISOString():null,
  civilAmbiguous:civil.ambiguous,fold,method,dstMinutes,correctionMinutes:correction,nearBoundary:boundary,unknownHour,
  monthGod:tenGod(day.s,month.s),branchGod:tenGod(day.s,ROOTS[day.b]),
  yearGod2027:tenGod(day.s,3),yearRootGod2027:tenGod(day.s,ROOTS[7]),yearRelation2027:relation(day.b,7)};
}
function localText(locale){return LABELS[locale]||LABELS.en;}
function paragraphSection(container,title,paragraphs){
 const section=document.createElement('section');section.className='global-reading-section';
 const h=document.createElement('h3');h.textContent=title;section.append(h);
 for(const text of paragraphs){const p=document.createElement('p');p.textContent=text;section.append(p);}
 container.append(section);
}
function renderReading(out,locale){
 const t=localText(locale),r=document.getElementById('global-results');
 const cards=document.getElementById('global-pillars'),reading=document.getElementById('global-reading'),notes=document.getElementById('global-notes');
 cards.replaceChildren();reading.replaceChildren();notes.replaceChildren();
 for(const [key,p] of [['year',out.year],['month',out.month],['day',out.day],['hour',out.hour]]){
  const card=document.createElement('div');card.className='global-pillar'+(key==='day'?' global-pillar-day':'');
  const caption=document.createElement('span');caption.textContent=t[key];
  const hanja=document.createElement('strong');hanja.textContent=p?STEMS[p.s]+BRANCHES[p.b]:'—';
  const detail=document.createElement('small');detail.textContent=p?t.stems[p.s]+' · '+t.zodiac[p.b]:t.hourUnknown;
  card.append(caption,hanja,detail);cards.append(card);
 }
 const master=t.masters[out.day.s],outer=t.gods[out.monthGod],inner=t.gods[out.branchGod];
 paragraphSection(reading,t.dayMaster+' · '+t.stems[out.day.s],[master[0]]);
 paragraphSection(reading,t.strength+' / '+t.caution,[master[1],t.life+': '+t.elements[out.day.s]+' · '+t.stems[out.day.s]]);
 const editorial=window.SajuGlobalEditorial?.build(out,locale);
 if(editorial){
  const intro=document.createElement('p');intro.className='global-editorial-kicker';intro.textContent=editorial.intro;reading.append(intro);
  for(const story of editorial.stories){
   paragraphSection(reading,story.title,story.paragraphs);
   reading.lastElementChild.classList.add('global-story-section');
  }
 }
 paragraphSection(reading,t.social+' · '+outer,[t.themes[out.monthGod],t.monthNote]);
 const stems=[out.year,out.month,out.day,out.hour].filter(Boolean);
 const counts=[0,0,0,0,0];
 for(const p of stems){counts[Math.floor(p.s/2)]++;counts[Math.floor(ROOTS[p.b]/2)]++;}
 const balance=counts.map((count,i)=>t.elements[i*2]+': '+count).join(' · ');
 paragraphSection(reading,t.balance,[balance,t.balanceNote]);
 paragraphSection(reading,t.work+' / '+t.relationships,[t.themes[out.monthGod],t.themes[out.branchGod],t.pair]);
 paragraphSection(reading,t.root+' · '+inner,[t.themes[out.branchGod]]);
 paragraphSection(reading,t.annual+' · 丁未 / 2027',[t['2027'],t.gods[out.yearGod2027]+' / '+t.gods[out.yearRootGod2027]+' · '+(
  out.yearRelation2027==='harmony'?(locale==='ja'?'日支とは六合の関係です。ただし実際の出来事は保証しません。':'A traditional six-harmony relation touches the day branch; it does not guarantee events.'):
  out.yearRelation2027==='clash'?(locale==='ja'?'日支とは六冲の関係です。特定の争いや出来事の予告ではありません。':'A traditional six-clash touches the day branch; it does not predict conflict.'):
  (locale==='ja'?'日支との間に代表的な六合・六冲は確認されません。':'No major six-harmony or six-clash with the day branch.'))]);
 if(editorial){
  const panel=document.createElement('section');panel.className='global-monthly-section';
  const title=document.createElement('h3');title.textContent=editorial.monthlyTitle;panel.append(title);
  const caption=document.createElement('p');caption.textContent=editorial.monthlyIntro;caption.className='global-monthly-intro';panel.append(caption);
  const grid=document.createElement('div');grid.className='global-monthly-grid';
  for(const [i,month] of editorial.months.entries()){
   const item=document.createElement('details');item.className='global-month';
   if(i===0)item.open=true;
   const summary=document.createElement('summary');summary.textContent=month.title;
   const body=document.createElement('p');body.textContent=month.detail;
   item.append(summary,body);grid.append(item);
  }
  panel.append(grid);reading.append(panel);
 }
 paragraphSection(reading,t.action,[master[2],t.warning]);
 // Public-facing product outline includes chart-linked questions, never paid answers.
 if(window.SajuPremiumTeaser)window.SajuPremiumTeaser.render(out,locale,reading);
 const addNote=(content)=>{const p=document.createElement('p');p.textContent=content;notes.append(p);};
 addNote(t.note);
 addNote(out.method==='solar'?t.solarNote:t.clockNote);
 if(out.unknownHour)addNote(t.unknown);
 if(out.civilAmbiguous)addNote(t.overlap+(out.fold===0?t.first:t.second)+t.instance);
 if(out.nearBoundary)addNote(t.boundary);
 r.hidden=false;r.scrollIntoView({behavior:'smooth',block:'start'});
}
function init(){
 const form=document.getElementById('global-form');if(!form)return;
 const locale=document.documentElement.lang==='ja'?'ja':'en',t=localText(locale);
 const $=id=>document.getElementById(id),city=$('birth-city'),custom=$('global-other-place'),error=$('global-error');
 for(const [name,zone,longitude] of CITIES){const option=document.createElement('option');option.value=name;option.textContent=name+' · '+zone;option.dataset.zone=zone;option.dataset.longitude=longitude;city.append(option);}
 const zones=$('global-zone-options');
 if(zones){
  const supported=typeof Intl.supportedValuesOf==='function'?Intl.supportedValuesOf('timeZone'):CITIES.map(entry=>entry[1]);
  for(const zone of new Set(supported)){
   const option=document.createElement('option');option.value=zone;zones.append(option);
  }
 }
 const onCity=()=>{
  const other=city.value==='other',needsLongitude=other&&$('chart-method').value==='solar';
  custom.hidden=!other;
  $('birth-zone').required=other;
  $('birth-longitude').required=needsLongitude;
  $('global-longitude-group').hidden=!needsLongitude;
 };
 city.addEventListener('change',onCity);$('chart-method').addEventListener('change',onCity);onCity();
 const onTime=()=>{const absent=$('time-unknown').checked;$('birth-hour').disabled=absent;$('birth-minute').disabled=absent;};
 $('time-unknown').addEventListener('change',onTime);onTime();
 // Editing birth details must not leave a previously calculated chart visible.
 form.addEventListener('input',()=>{$('global-results').hidden=true;});
 form.addEventListener('change',event=>{
  $('global-results').hidden=true;
  if(event.target!==$('dst-fold'))$('dst-choice').hidden=true;
 });
 form.addEventListener('submit',event=>{
  event.preventDefault();error.textContent='';
  try{
   let zone,longitude;
   if(city.value==='other'){
    zone=$('birth-zone').value.trim();
    const useSolar=$('chart-method').value==='solar';
    const raw=$('birth-longitude').value.trim();
    if(useSolar&&!raw)throw Error('INVALID_LONGITUDE');
    longitude=useSolar?Number(raw):null;
   }else{
    const entry=CITIES.find(x=>x[0]===city.value);
    if(!entry)throw Error('MISSING_CITY');
    zone=entry[1];longitude=entry[2];
   }
   const fold=Number($('dst-fold').value||0);
   const out=calculate({y:Number($('birth-year').value),m:Number($('birth-month').value),
    d:Number($('birth-day').value),h:Number($('birth-hour').value),mi:Number($('birth-minute').value),
    unknownHour:$('time-unknown').checked,zone,longitude,fold,method:$('chart-method').value});
   $('dst-choice').hidden=!out.civilAmbiguous;
   renderReading(out,locale);
  }catch(err){
   const map={MISSING_CITY:'missing',INVALID_DATE:'invalid',INVALID_TIME:'time',INVALID_TIMEZONE:'timezone',
    INVALID_LONGITUDE:'longitude',NONEXISTENT_LOCAL_TIME:'nonexistent',UNSUPPORTED_YEAR:'invalid'};
   error.textContent=t[map[err.message]||'invalid'];
   $('global-results').hidden=true;
  }
 });
 const share=$('global-share');share?.addEventListener('click',async()=>{
  const url=location.origin+location.pathname;
  try{
   if(navigator.share)await navigator.share({title:t.shareTitle,url});
   else if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(url);share.textContent=t.copied;}
   else{const tmp=document.createElement('textarea');tmp.value=url;document.body.append(tmp);tmp.select();document.execCommand('copy');tmp.remove();share.textContent=t.copied;}
  }catch{}
 });
}
window.SajuGlobal={calculate,resolveCivil,approximateEquationOfTime,tenGod,relation,CITIES,LABELS};
if(typeof document!=='undefined')init();
})();