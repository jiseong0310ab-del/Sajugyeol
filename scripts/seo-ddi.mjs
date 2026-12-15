// Builds the Korean search pages for 띠 (zodiac-sign) searches, which the question pages do not cover:
//   /2027/            2027년 띠별 운세 (hub)       /2027/<slug>/     2027년 <띠> 운세 (12 pages)
//   /gunghap/         띠별 궁합 (hub)             /gunghap/<slug>/  <띠> 궁합 (12 pages)
//   sitemap-ddi.xml   (listed in robots.txt next to sitemap.xml)
// The pages are static and need no JavaScript; each one sends the visitor into the app's free reading.
// Copy lives in seo-ddi-content.mjs. No prices and no ads here: prices appear only inside the app.
// Run: node scripts/seo-ddi.mjs   (tests fail when the committed pages are out of date)
import {writeFileSync,mkdirSync} from 'node:fs';
import {dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {ICONS} from './seo-shared.mjs';
import {DDI,SAMHAP,YUKHAP,CHUNG,WONJIN,HYEONG,GUNG_INTRO} from './seo-ddi-content.mjs';

export const SITE='https://sajugyeol.dark-smoke-6a9b.workers.dev';
const ROOT=join(dirname(fileURLToPath(import.meta.url)),'..');
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const BRANCHES='子丑寅卯辰巳午未申酉戌亥';
const SHEEP=7; // 未, the 2027 year branch
const byIdx=i=>DDI[i];
const has=(pairs,a,b)=>pairs.some(([x,y])=>(x===a&&y===b)||(x===b&&y===a));
const samhapOf=i=>SAMHAP.find(g=>g.slice(0,3).includes(i));
// The month branches of the 정미년 by solar term; each month changes around the 4th–8th of the solar month.
const MONTH={2:'2월',3:'3월',4:'4월',5:'5월',6:'6월',7:'7월',8:'8월',9:'9월',10:'10월',11:'11월',0:'12월',1:'2028년 1월'};
const yearsOf=i=>{const out=[];for(let y=1948+i;y<=2026;y+=12)out.push(y);return out;};
const MONTH_ORDER=[2,3,4,5,6,7,8,9,10,11,0,1];

export const PATH={hub:'/2027/',sign:s=>'/2027/'+s+'/',gHub:'/gunghap/',gSign:s=>'/gunghap/'+s+'/'};
const FREE='/?topic=annual',PAIR='/?topic=partner';

const head=(title,desc,path,image,ld)=>`<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${SITE}${path}"><meta property="og:type" content="article"><meta property="og:locale" content="ko_KR"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${SITE}${path}"><meta property="og:site_name" content="Saju Milseo"><meta property="og:image" content="${SITE}/share/${image}.png"><meta property="og:image:type" content="image/png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${esc(title)}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${SITE}/share/${image}.png"><meta name="twitter:image:alt" content="${esc(title)}"><meta name="theme-color" content="#f6f2e9">${ICONS}<link rel="stylesheet" href="/v2/style.css">${ld.map(x=>`<script type="application/ld+json">${JSON.stringify(x)}</script>`).join('')}</head>`;
const header='<header class="site-header"><a class="brand" href="/"><span class="brand-mark" aria-hidden="true">命</span><span>四柱密書<small>SAJU MILSEO</small></span></a></header>';
const footer='<footer><p>전통 명리의 상징을 바탕으로 한 해석 콘텐츠입니다. 띠(연지)만으로 본 풀이는 사주의 일부이며, 미래의 사건이나 건강·투자 결과를 단정하지 않습니다.</p><p><a href="/2027/">2027년 띠별 운세</a> · <a href="/gunghap/">띠별 궁합</a> · <a href="/q/annual/">2027년 나의 운세</a> · <a href="/">사주밀서 홈</a></p></footer>';
const crumbs=items=>({'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:items.map(([name,path],i)=>({'@type':'ListItem',position:i+1,name,item:SITE+path}))});
const faqLd=faqs=>({'@context':'https://schema.org','@type':'FAQPage',mainEntity:faqs.map(([q,a])=>({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:a}}))});
const faqHtml=faqs=>`<section><h2>자주 묻는 질문</h2>${faqs.map(([q,a])=>`<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}</section>`;
const cta=(href,label,note)=>`<p><a class="primary" href="${href}">${esc(label)}  →</a></p>`+(note?`<p class="reading-note">${esc(note)}</p>`:'');
const CTA_NOTE='가입 없이 무료로 시작합니다. 생년월일시를 넣으면 띠가 아니라 일간(태어난 날의 기운)을 기준으로 2027년을 읽어 드립니다.';

// The 2027 relation of each 띠, in one short tag for lists.
function relTag(i){
 if(i===SHEEP)return '자기 띠의 해 · 날삼재';
 if(has(YUKHAP,i,SHEEP))return '육합';
 const g=samhapOf(i);if(g&&g.slice(0,3).includes(SHEEP))return '반합 · 날삼재';
 if(i===5)return '방합';
 if(has(CHUNG,i,SHEEP))return '충';
 if(has(HYEONG,i,SHEEP))return '형 · 파';
 if(has(WONJIN,i,SHEEP))return '원진';
 if(i===2)return '귀문';
 if(i===8||i===9)return '흙이 쇠를 기름';
 return '큰 합충 없음';
}

function signPage(d){
 const i=d.idx,title=`2027년 ${d.name} 운세 — 정미년 ${d.name} 신년운세`,path=PATH.sign(d.slug);
 const desc=`2027년 정미(丁未)년 ${d.name} 운세. ${d.head}. 해의 지지 未와 ${d.name}(${d.branch})의 관계, 일·돈·사람의 흐름, 손이 맞는 달과 조심할 달, 도사의 처방까지 정리했습니다.`;
 const partner=YUKHAP.find(p=>p.includes(i)),hapIdx=partner[0]===i?partner[1]:partner[0];
 const ch=CHUNG.find(p=>p.includes(i)),chIdx=ch[0]===i?ch[1]:ch[0];
 const g=samhapOf(i),triad=g.slice(0,3).filter(x=>x!==i);
 const good=[hapIdx,...triad].filter((x,k,a)=>a.indexOf(x)===k);
 const faqs=[
  [`2027년에 ${d.name}는 삼재인가요?`,[3,7,11].includes(i)?`네. ${d.name}는 해묘미(亥卯未) 삼합에 속해 2025년 을사년부터 삼재가 이어졌고, 2027년 정미년이 삼재가 나가는 날삼재입니다. 마지막 해인 만큼 새로 크게 벌이기보다 지난 두 해의 일을 정리하는 데 힘을 쓰시면 좋습니다.`:`아니요. 2027년 정미년의 삼재 띠는 돼지띠·토끼띠·양띠이고, 이들은 삼재가 나가는 날삼재입니다. ${d.name}는 2027년에 삼재에 들지 않습니다.`],
  [`${d.name}는 몇 년생인가요?`,`${yearsOf(i).join('년, ')}년생이 ${d.name}입니다. 다만 사주에서는 입춘을 기준으로 해가 바뀌므로, 1월 1일부터 2월 4일 무렵(입춘 전날)까지 태어난 분은 그 전해의 띠로 봅니다.`],
  ['같은 띠면 운세가 다 같나요?',`아닙니다. 띠는 태어난 해의 지지(연지) 하나만 본 것이라, 같은 ${d.name}라도 태어난 달·날·시에 따라 2027년이 전혀 다르게 흐릅니다. 사주에서 한 해의 운을 볼 때 가장 중요하게 보는 것은 태어난 날의 천간(일간)과 2027년 丁未가 만나는 관계입니다.`]
 ];
 const others=DDI.filter(x=>x.idx!==i).map(x=>`<li><a href="${PATH.sign(x.slug)}">2027년 ${esc(x.name)} 운세</a> — ${esc(x.head)}</li>`).join('');
 return head(title+' | 사주밀서',desc,path,'future',[faqLd(faqs),crumbs([['홈','/'],['2027년 띠별 운세',PATH.hub],[`2027년 ${d.name} 운세`,path]])])+`
<body class="seo-page">${header}<main>
<nav class="crumbs" aria-label="breadcrumb"><a href="/">홈</a> › <a href="${PATH.hub}">2027년 띠별 운세</a> › <span>${esc(d.name)}</span></nav>
<article class="seo-article">
<p class="eyebrow">2027 정미년 · ${esc(d.name)} (${esc(d.branch)} · ${esc(d.el)})</p>
<h1>2027년 ${esc(d.name)} 운세</h1>
<p class="seo-lead">${esc(d.head)}. ${esc(d.rel)}</p>
${cta(FREE,'띠 말고 내 사주로 2027년 보기 (무료)',CTA_NOTE)}
<section><h2>일과 돈</h2><p>${esc(d.work)}</p></section>
<section><h2>사람과 마음</h2><p>${esc(d.people)}</p></section>
<section><h2>2027년 ${esc(d.name)}에게 손이 맞는 달, 조심할 달</h2><p>띠(연지)만 놓고 보면, ${good.sort((a,b)=>MONTH_ORDER.indexOf(a)-MONTH_ORDER.indexOf(b)).map(x=>`${MONTH[x]}(${BRANCHES[x]}월)`).join(', ')}은 ${esc(d.name)}와 합을 이루는 달이라 사람과 손을 맞추기 좋습니다. ${MONTH[chIdx]}(${BRANCHES[chIdx]}월)은 ${esc(d.name)}와 충이 되는 달이라 큰 결정이나 이동은 한 번 더 살피는 편이 좋습니다. 절기 기준이라 각 달은 양력 4~8일 무렵에 바뀝니다.</p><p class="reading-note">내 명식 전체로 본 좋은 달과 조심할 달은 사람마다 다릅니다. 무료 풀이에서 2027년 열두 달의 흐름을 먼저 볼 수 있습니다.</p></section>
<section><h2>도사의 처방</h2><ul class="seo-list">${d.tips.map(t=>`<li>${esc(t)}</li>`).join('')}</ul><p>${esc(d.close)}</p></section>
<section><h2>${esc(d.name)}에 해당하는 해</h2><p>${yearsOf(i).map(y=>y+'년생').join(' · ')}</p><p class="reading-note">입춘(양력 2월 4일 무렵) 전에 태어났다면 그 전해의 띠입니다.</p></section>
${faqHtml(faqs)}
<section><h2>${esc(d.name)}의 궁합도 궁금하다면</h2><p><a href="${PATH.gSign(d.slug)}">${esc(d.name)} 궁합 — 잘 맞는 띠와 부딪히는 띠</a></p></section>
${cta(FREE,'내 생년월일로 2027년 무료 풀이 보기')}
<section><h2>다른 띠의 2027년</h2><ul class="seo-list">${others}</ul></section>
</article>
${footer}
</main></body></html>
`;
}

function hubPage(){
 const title='2027년 띠별 운세 — 정미년 12띠 신년운세 총정리',path=PATH.hub;
 const desc='2027년 정미(丁未)년 띠별 운세를 12띠 모두 정리했습니다. 해의 지지 未와 각 띠의 합·충·원진·삼재, 일·돈·사람의 흐름과 도사의 처방을 띠마다 한 페이지로 읽어 보세요.';
 const faqs=[
  ['2027년은 무슨 해인가요?','2027년은 정미(丁未)년입니다. 천간 丁은 촛불 같은 불, 지지 未는 한여름의 마른 흙이자 양을 뜻해 흔히 "붉은 양의 해"라고 부릅니다. 사주에서는 양력 2월 4일 무렵 입춘에 정미년이 시작됩니다.'],
  ['2027년 삼재 띠는 무엇인가요?','돼지띠, 토끼띠, 양띠입니다. 2025년 을사년에 들어온 삼재가 2027년에 나가는 날삼재(마지막 해)입니다. 2028년 무신년부터는 호랑이띠, 말띠, 개띠가 삼재에 듭니다.'],
  ['2027년에 가장 운이 좋은 띠는?','띠의 관계만 보면 해의 지지 未와 육합을 이루는 말띠, 삼합으로 묶이는 토끼띠와 돼지띠가 손이 맞기 쉬운 자리입니다. 다만 띠는 사주 여덟 글자 중 하나일 뿐이라, 실제 한 해의 흐름은 태어난 날의 기운(일간)과 2027년의 만남을 봐야 알 수 있습니다.']
 ];
 const list=DDI.map(d=>`<li><a href="${PATH.sign(d.slug)}"><strong>${esc(d.name)}</strong> (${esc(d.branch)})</a> — ${esc(relTag(d.idx))}: ${esc(d.head)}</li>`).join('');
 return head(title+' | 사주밀서',desc,path,'future',[faqLd(faqs),crumbs([['홈','/'],['2027년 띠별 운세',path]])])+`
<body class="seo-page">${header}<main>
<nav class="crumbs" aria-label="breadcrumb"><a href="/">홈</a> › <span>2027년 띠별 운세</span></nav>
<article class="seo-article">
<p class="eyebrow">2027 정미년 · 丁未</p>
<h1>2027년 띠별 운세</h1>
<p class="seo-lead">2027년 정미(丁未)년은 불(丁)이 마른 흙(未)을 데우는 해입니다. 해의 지지 未가 각 띠와 어떤 관계를 맺는지에 따라 손을 잡는 띠, 자리가 흔들리는 띠, 삼재를 마치는 띠가 갈립니다. 열두 띠의 2027년을 한 페이지씩 정리했습니다.</p>
${cta(FREE,'띠 말고 내 사주로 2027년 보기 (무료)',CTA_NOTE)}
<section><h2>12띠 한눈에 보기</h2><ul class="seo-list">${list}</ul></section>
<section><h2>띠 운세를 읽을 때 알아 둘 점</h2><p>띠는 태어난 해의 지지(연지) 하나입니다. 사주는 연·월·일·시 네 기둥의 여덟 글자로 이루어지고, 한 해의 운을 볼 때는 태어난 날의 천간(일간)이 2027년의 丁·未와 어떻게 만나는지가 가장 큰 기준이 됩니다. 그래서 같은 띠라도 사람마다 2027년이 다르게 흐릅니다. 이 페이지의 띠 운세는 큰 방향을 잡는 참고로 읽고, 내 명식으로 본 2027년은 무료 풀이에서 확인해 보십시오.</p></section>
${faqHtml(faqs)}
<section><h2>띠별 궁합</h2><p><a href="${PATH.gHub}">띠별 궁합표 — 12띠 잘 맞는 띠와 부딪히는 띠</a></p></section>
${cta(FREE,'내 생년월일로 2027년 무료 풀이 보기')}
</article>
${footer}
</main></body></html>
`;
}

// The five elements of the twelve branches and how two of them meet (相生·相剋), for pairs with no 합·충.
const EL='수토목목토화화토금금토수';
const EL_NAME={수:'물',목:'나무',화:'불',토:'흙',금:'쇠'};
const GEN={수:'목',목:'화',화:'토',토:'금',금:'수'},CTRL={수:'화',화:'금',금:'목',목:'토',토:'수'};
const batchim=w=>{const c=w.charCodeAt(w.length-1)-0xac00;return c>=0&&c%28!==0;};
const iGa=w=>w+(batchim(w)?'이':'가'),eulReul=w=>w+(batchim(w)?'을':'를');
function elementLine(a,b){
 const x=EL[a],y=EL[b],A=byIdx(a).name,B=byIdx(b).name,X=EL_NAME[x],Y=EL_NAME[y];
 if(x===y)return `둘 다 ${X}의 기운이라 결이 비슷해 편안한 사이입니다. 다만 서로 자극이 적어, 함께 새로운 일을 해 보는 노력이 관계를 살립니다.`;
 if(GEN[x]===y)return `${A}의 ${iGa(X)} ${B}의 ${eulReul(Y)} 길러 주는 사이라, ${A} 쪽이 챙겨 주는 역할을 맡기 쉽습니다. 받는 쪽이 고마움을 표현할수록 오래 갑니다.`;
 if(GEN[y]===x)return `${B}의 ${iGa(Y)} ${A}의 ${eulReul(X)} 길러 주는 사이라, ${A} 쪽이 도움을 받는 역할이 되기 쉽습니다. 받은 만큼 표현하면 균형이 맞습니다.`;
 if(CTRL[x]===y)return `${A}의 ${iGa(X)} ${B}의 ${eulReul(Y)} 다스리는 사이라, ${A} 쪽이 이끄는 모양이 되기 쉽습니다. 주도권을 번갈아 쥐는 연습이 필요합니다.`;
 return `${B}의 ${iGa(Y)} ${A}의 ${eulReul(X)} 다스리는 사이라, ${B} 쪽이 이끄는 모양이 되기 쉽습니다. ${A}가 원하는 것을 분명히 말할수록 편해집니다.`;
}

// Every relation between two branches, strongest first, with a plain sentence for each.
function pairRelations(a,b){
 const out=[];
 const g=samhapOf(a);
 if(a!==b&&g.slice(0,3).includes(b))out.push(['삼합',`${g[3]}의 기운으로 함께 묶이는 삼합(三合) 사이입니다. 같은 방향을 보고 일을 함께 키우기 좋은 짝으로 봅니다.`]);
 if(has(YUKHAP,a,b))out.push(['육합','서로 끌어당기는 육합(六合) 사이입니다. 마음이 자연스럽게 이어지고 정이 깊어지기 쉬운 짝입니다.']);
 if(has(CHUNG,a,b))out.push(['충','정면으로 마주 보는 충(冲) 사이입니다. 끌림이 강한 만큼 생활 방식과 속도가 부딪히기 쉬워, 서로의 다름을 인정하는 대화가 꼭 필요합니다.']);
 if(has(WONJIN,a,b))out.push(['원진','원진(怨嗔) 사이입니다. 크게 싸우지 않아도 말이 엇갈려 서운함이 쌓이기 쉬운 짝이라, 오해를 그때그때 푸는 습관이 관계를 지킵니다.']);
 if(has(HYEONG,a,b))out.push(['형','형(刑)의 관계입니다. 규칙과 책임을 두고 신경전이 생기기 쉬워, 역할을 분명히 나눌수록 편해집니다.']);
 return out;
}

function gungPage(d){
 const i=d.idx,title=`${d.name} 궁합 — 잘 맞는 띠와 부딪히는 띠`,path=PATH.gSign(d.slug);
 const g=samhapOf(i),triad=g.slice(0,3).filter(x=>x!==i);
 const hap=YUKHAP.find(p=>p.includes(i)),hapIdx=hap[0]===i?hap[1]:hap[0];
 const ch=CHUNG.find(p=>p.includes(i)),chIdx=ch[0]===i?ch[1]:ch[0];
 const wj=WONJIN.find(p=>p.includes(i)),wjIdx=wj[0]===i?wj[1]:wj[0];
 const best=[...triad,hapIdx].map(byIdx).map(x=>x.name);
 const desc=`${d.name}(${d.branch}) 궁합. ${best.join('·')}와 잘 맞고 ${byIdx(chIdx).name}·${byIdx(wjIdx).name}와는 부딪히기 쉽습니다. 12띠 모두와의 삼합·육합·충·원진과 오행으로 본 관계를 정리했습니다.`;
 const rows=DDI.map(x=>{const r=x.idx===i?[['같은 띠','같은 띠끼리는 서로를 잘 이해하지만, 장점과 약점이 겹쳐 한쪽으로 쏠리기 쉽습니다. 서로 다른 역할을 맡을수록 오래 갑니다.'+([4,6,9,11].includes(i)?' '+d.branch+(i===4?'은':'는')+' 스스로 부딪히는 자형(自刑)의 글자라, 같은 띠끼리는 고집이 맞서지 않도록 특히 마음을 쓰는 편이 좋습니다.':'')]]:pairRelations(i,x.idx);return {x,r};});
 const line=({x,r})=>`<li><a href="${PATH.gSign(x.slug)}"><strong>${esc(x.name)}</strong></a> — ${r.length?r.map(([k,v])=>`${esc(k)}: ${esc(v)}`).join(' '):'뚜렷한 합이나 충은 없는 사이입니다. '+esc(elementLine(i,x.idx))}</li>`;
 const good=rows.filter(({x,r})=>x.idx!==i&&r.some(([k])=>k==='삼합'||k==='육합'));
 const hard=rows.filter(({x,r})=>x.idx!==i&&!r.some(([k])=>k==='삼합'||k==='육합')&&r.length);
 const plain=rows.filter(({x,r})=>x.idx===i||!r.length);
 const faqs=[
  [`${d.name}와 가장 잘 맞는 띠는?`,`삼합으로 묶이는 ${triad.map(x=>byIdx(x).name).join('와 ')}, 육합을 이루는 ${byIdx(hapIdx).name}가 ${d.name}와 잘 맞는 띠로 꼽힙니다.`],
  [`${d.name}와 안 맞는 띠는?`,`정면으로 부딪히는 충(冲) 관계의 ${byIdx(chIdx).name}, 말이 엇갈리기 쉬운 원진(怨嗔) 관계의 ${byIdx(wjIdx).name}입니다. 다만 안 맞는 띠라도 일간과 일지가 서로를 채워 주면 오히려 잘 사는 부부가 많습니다.`],
  ['띠 궁합만 보고 판단해도 되나요?','띠 궁합은 두 사람의 태어난 해 지지만 비교한 것이라 큰 방향을 보는 참고에 그칩니다. 실제 궁합에서는 두 사람의 일간(나 자신)과 일지(배우자 자리), 서로 부족한 오행을 채워 주는지를 더 중요하게 봅니다.']
 ];
 return head(title+' | 사주밀서',desc,path,'relationships',[faqLd(faqs),crumbs([['홈','/'],['띠별 궁합',PATH.gHub],[`${d.name} 궁합`,path]])])+`
<body class="seo-page">${header}<main>
<nav class="crumbs" aria-label="breadcrumb"><a href="/">홈</a> › <a href="${PATH.gHub}">띠별 궁합</a> › <span>${esc(d.name)}</span></nav>
<article class="seo-article">
<p class="eyebrow">띠별 궁합 · ${esc(d.name)} (${esc(d.branch)} · ${esc(d.el)})</p>
<h1>${esc(d.name)} 궁합</h1>
<p class="seo-lead">${esc(GUNG_INTRO[d.slug])} 띠로 보면 ${esc(best.join(', '))}와 손이 잘 맞고, ${esc(byIdx(chIdx).name)}·${esc(byIdx(wjIdx).name)}와는 서로 맞춰 가는 노력이 필요한 사이입니다.</p>
${cta(PAIR,'두 사람 생년월일로 궁합 무료로 보기','가입 없이 무료로 시작합니다. 띠가 아니라 두 사람의 일간·일지·오행을 나란히 놓고 비교합니다.')}
<section><h2>${esc(d.name)}와 잘 맞는 띠</h2><ul class="seo-list">${good.map(line).join('')}</ul></section>
<section><h2>맞춰 가는 노력이 필요한 띠</h2><ul class="seo-list">${hard.map(line).join('')}</ul></section>
<section><h2>그 밖의 띠</h2><ul class="seo-list">${plain.map(line).join('')}</ul></section>
<section><h2>띠 궁합보다 중요한 것</h2><p>띠 궁합이 나빠도 잘 사는 부부가 많은 이유가 있습니다. 사주 궁합에서는 두 사람이 태어난 날의 천간(일간)이 서로를 어떻게 대하는지, 배우자 자리인 일지끼리 합이 되는지 충이 되는지, 한 사람에게 없는 오행을 다른 사람이 채워 주는지를 함께 봅니다. 띠는 그중 가장 바깥의 한 글자입니다.</p></section>
${faqHtml(faqs)}
<section><h2>${esc(d.name)}의 2027년</h2><p><a href="${PATH.sign(d.slug)}">2027년 ${esc(d.name)} 운세 — ${esc(d.head)}</a></p></section>
${cta(PAIR,'우리 둘 궁합 무료로 보기')}
<section><h2>다른 띠의 궁합</h2><ul class="seo-list">${DDI.filter(x=>x.idx!==i).map(x=>`<li><a href="${PATH.gSign(x.slug)}">${esc(x.name)} 궁합</a></li>`).join('')}</ul></section>
</article>
${footer}
</main></body></html>
`;
}

function gungHub(){
 const title='띠별 궁합표 — 12띠 잘 맞는 띠와 안 맞는 띠',path=PATH.gHub;
 const desc='12띠 띠별 궁합표. 삼합·육합으로 잘 맞는 띠, 충·원진으로 부딪히기 쉬운 띠를 띠마다 정리했습니다. 띠 궁합의 한계와 사주 궁합에서 더 중요하게 보는 것까지 함께 읽어 보세요.';
 const list=DDI.map(d=>{const g=samhapOf(d.idx),hap=YUKHAP.find(p=>p.includes(d.idx)),h=hap[0]===d.idx?hap[1]:hap[0],ch=CHUNG.find(p=>p.includes(d.idx)),c=ch[0]===d.idx?ch[1]:ch[0],wj=WONJIN.find(p=>p.includes(d.idx)),w=wj[0]===d.idx?wj[1]:wj[0];
  return `<li><a href="${PATH.gSign(d.slug)}"><strong>${esc(d.name)}</strong></a> — 잘 맞는 띠: ${[...g.slice(0,3).filter(x=>x!==d.idx),h].map(x=>byIdx(x).name).join(', ')} / 부딪히기 쉬운 띠: ${byIdx(c).name}(충), ${byIdx(w).name}(원진)</li>`;}).join('');
 const faqs=[
  ['삼합과 육합은 무엇인가요?','삼합은 세 띠가 하나의 오행으로 묶이는 관계(원숭이·쥐·용은 물, 돼지·토끼·양은 나무, 호랑이·말·개는 불, 뱀·닭·소는 쇠)이고, 육합은 두 띠가 짝을 이뤄 끌어당기는 관계입니다. 둘 다 궁합에서 잘 맞는 사이로 봅니다.'],
  ['충과 원진은 무엇인가요?','충은 열두 띠를 둥글게 놓았을 때 정반대에 있는 띠끼리의 관계로, 끌림도 갈등도 큰 사이입니다. 원진은 충 바로 옆자리로, 크게 싸우지 않아도 서운함이 쌓이기 쉬운 관계로 봅니다.'],
  ['띠 궁합이 나쁘면 헤어져야 하나요?','아닙니다. 띠는 사주 여덟 글자 중 한 글자일 뿐입니다. 두 사람의 일간과 일지, 오행의 보완이 더 큰 기준이라, 띠 궁합이 나빠도 사주 궁합이 좋은 경우가 많습니다.']
 ];
 return head(title+' | 사주밀서',desc,path,'relationships',[faqLd(faqs),crumbs([['홈','/'],['띠별 궁합',path]])])+`
<body class="seo-page">${header}<main>
<nav class="crumbs" aria-label="breadcrumb"><a href="/">홈</a> › <span>띠별 궁합</span></nav>
<article class="seo-article">
<p class="eyebrow">띠별 궁합 · 12띠</p>
<h1>띠별 궁합표</h1>
<p class="seo-lead">열두 띠를 둥글게 놓으면 서로 손을 잡는 자리와 마주 보는 자리가 보입니다. 삼합과 육합으로 잘 맞는 띠, 충과 원진으로 부딪히기 쉬운 띠를 띠마다 정리했습니다. 내 띠를 눌러 열두 띠 모두와의 관계를 읽어 보십시오.</p>
${cta(PAIR,'두 사람 생년월일로 궁합 무료로 보기','가입 없이 무료로 시작합니다. 띠가 아니라 두 사람의 일간·일지·오행을 나란히 놓고 비교합니다.')}
<section><h2>12띠 궁합 한눈에 보기</h2><ul class="seo-list">${list}</ul></section>
${faqHtml(faqs)}
<section><h2>2027년 띠별 운세</h2><p><a href="${PATH.hub}">2027년 띠별 운세 — 정미년 12띠 신년운세</a></p></section>
${cta(PAIR,'우리 둘 궁합 무료로 보기')}
</article>
${footer}
</main></body></html>
`;
}

const ALL_PATHS=()=>[PATH.hub,...DDI.map(d=>PATH.sign(d.slug)),PATH.gHub,...DDI.map(d=>PATH.gSign(d.slug))];
function sitemap(){
 return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+ALL_PATHS().map(p=>`<url><loc>${SITE}${p}</loc></url>`).join('\n')+'\n</urlset>\n';
}

// path (relative to the repository) → file content
export function buildDdiPages(){
 DDI.forEach((d,k)=>{d.idx=k;});
 const out=new Map([['2027/index.html',hubPage()],['gunghap/index.html',gungHub()],['sitemap-ddi.xml',sitemap()]]);
 for(const d of DDI){out.set(PATH.sign(d.slug).slice(1)+'index.html',signPage(d));out.set(PATH.gSign(d.slug).slice(1)+'index.html',gungPage(d));}
 return out;
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
 const pages=buildDdiPages();
 for(const [path,content] of pages){mkdirSync(dirname(join(ROOT,path)),{recursive:true});writeFileSync(join(ROOT,path),content);}
 console.log('wrote',pages.size,'files');
}
