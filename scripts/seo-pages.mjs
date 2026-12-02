// Builds the static, crawlable pages for search engines:
//   /en/ and /ja/ (language homes made from index.html), /q/<topic>/, /en/q/<topic>/, /ja/q/<topic>/
//   (32 question pages per language), the shared footer link list, hreflang alternates and sitemap.xml.
// The free readings themselves stay in the app; these pages describe each question in its own language
// and send the visitor into the app with the question already selected (?topic=<id>).
// Run: node scripts/seo-pages.mjs   (tests fail when the committed pages are out of date)
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {categories} from '../v2/catalog.mjs';
import {freeReading} from '../v2/reading-engine.mjs';
import {INTRO} from './seo-intros.mjs';
import {chinesePages} from './seo-zh.mjs';
function chineseSitemap(categories,SITE){const lang=['zh-Hans','zh-Hant'],roots=['/zh/','/zh-tw/'];return ['',...categories.flatMap(c=>c.questions.map(q=>'q/'+q.id+'/'))].flatMap(t=>roots.map((p,i)=>`<url><loc>${SITE}${p}${t}</loc>${roots.map((r,j)=>`<xhtml:link rel="alternate" hreflang="${lang[j]}" href="${SITE}${r}${t}"/>`).join('')}</url>`)).join('\n');}

export const SITE='https://sajugyeol.dark-smoke-6a9b.workers.dev';
const ROOT=join(dirname(fileURLToPath(import.meta.url)),'..');
const LANGS=['ko','en','ja'];
const HOME={ko:'/',en:'/en/',ja:'/ja/'};
const qPath=(lang,id)=>(lang==='ko'?'':'/'+lang)+'/q/'+id+'/';
// Search snippet: the question's own introduction, cut at a sentence end within the limit.
const clip=(text,max)=>{if(text.length<=max)return text;const cut=text.slice(0,max),end=Math.max(cut.lastIndexOf('. '),cut.lastIndexOf('。'),cut.lastIndexOf('다. '));if(end>max*0.5)return cut.slice(0,end+1).trim();const soft=Math.max(cut.lastIndexOf(' '),cut.lastIndexOf('、'));return cut.slice(0,soft>max*0.6?soft:max).trim()+'…';};
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');

// A fixed sample chart: only the chapter titles of the free reading are used, never its text.
const SAMPLE_A={year:{s:6,b:6},month:{s:4,b:2},day:{s:2,b:6},hour:{s:0,b:6},meta:{sex:'female',birthYear:1990,startYears:5}};
const SAMPLE_B={year:{s:4,b:4},month:{s:8,b:2},day:{s:7,b:11},hour:{s:2,b:2},meta:{sex:'male',birthYear:1988,startYears:3}};

const T={
 ko:{lang:'ko',brand:'사주밀서',brandSub:'四柱密書',titleTail:'무료 사주풀이 | 사주밀서',home:'홈',free:'무료로 읽을 수 있는 이야기',dayPillar:'나의 일주 이야기 (60갑자 일주론)',preview:'2027년 정미년 미리보기',paid:'심층 감정서에서 이어지는 장',included:c=>'무료 풀이를 먼저 읽어 보신 뒤, 원하실 때 「'+c.title.ko+'」 분야 심층 감정서로 이어서 읽을 수 있습니다. 한 번 열면 이 분야의 모든 질문이 함께 열리고, 정기결제나 장별 추가 결제는 없습니다.',method:'명식으로 읽는 방법',related:'이 분야의 다른 질문',cta:'내 출생정보로 무료 풀이 보기',ctaNote:'가입 없이 무료로 시작합니다. 출생정보는 브라우저에서 계산됩니다.',faq:'자주 묻는 질문',allQuestions:'질문별 사주풀이',other:'다른 언어',disclaimer:'전통 명리의 상징을 바탕으로 한 해석 콘텐츠입니다. 미래의 사건이나 건강·투자 결과를 단정하지 않습니다.',
  desc:(q,c,sec,locked)=>`${q} | ${c} — 생년월일시로 읽는 무료 사주풀이: ${sec.join(', ')}. 심층 감정서: ${locked.join(', ')}.`,
  homeTitle:'사주밀서 · 나의 이야기를 읽다',
  faqs:c=>[['태어난 시간을 몰라도 되나요?','네. 시간을 모르면 연주·월주·일주 세 기둥으로 풀이하고, 시주가 필요한 부분은 풀이 안에서 따로 알려 드립니다.'],['무료로 어디까지 볼 수 있나요?','60갑자 일주 이야기와 이 질문의 세 개 장, 2027년 미리보기를 무료로 읽을 수 있습니다. 더 깊은 장은 「'+c.title.ko+'」 분야 심층 감정서에 담겨 있고, 한 번 열면 이 분야의 모든 질문이 함께 열립니다.'],['음력 생일로도 볼 수 있나요?','네. 음력과 윤달을 선택하면 양력으로 바꿔 절기 기준으로 명식을 계산합니다.']],
  LEAD:{love:'사랑과 운명 분야는 배우자 자리(일지)와 배우자 별, 도화·홍염 같은 인연의 신살, 그리고 해마다 바뀌는 세운으로 당신의 사랑을 읽습니다. 어떤 사람에게 끌리고, 어떤 사람과 오래가며, 인연의 문이 언제 열리는지를 명식의 근거와 함께 풀어 드립니다.',relationships:'관계와 궁합 분야는 두 사람의 명식을 나란히 놓고 일간과 일지, 월지와 띠의 합·충·형, 서로를 채우는 오행을 비교합니다. 연인, 부부, 친구, 가족, 사업 파트너처럼 관계의 종류마다 보는 자리가 다릅니다.',wealth:'재물 분야는 명식 속 재성과 식상, 비겁의 균형으로 돈이 들어오고 새는 구조를 읽고, 2027~2036년 세운에서 재물이 움직이는 해를 짚어 드립니다.',career:'일과 적성 분야는 사회에서 쓰는 힘의 뿌리인 월령(월지)의 십성과 일간의 기질, 문창·화개·역마 같은 신살로 천직과 일하는 방식을 읽습니다.',self:'나 자신 분야는 일간과 태어난 계절, 오행의 쏠림과 지장간에 숨은 기운으로 당신이라는 사람의 결을 읽습니다. 삶의 목적과 관계의 선, 인생의 전환점까지 이어집니다.',future:'미래의 흐름 분야는 2027년 정미년의 세운과 열두 달의 월운, 10년의 세운, 열 해마다 바뀌는 대운으로 앞으로의 시간을 펼쳐 보입니다.'},
  METHOD:{love:'태어난 연·월·일·시를 절기 기준으로 네 기둥(사주)으로 바꾼 뒤, 일간을 기준으로 십성을 매기고 배우자 자리의 기운, 신살, 12운성, 2027년 세운과의 합·충을 함께 봅니다. 성별을 선택하면 전통적인 배우자 별(남성은 재성, 여성은 관성)과 대운까지 읽습니다.',relationships:'두 사람의 출생정보로 각자의 명식을 계산하고, 내 일간에서 본 상대의 십성과 상대에게서 본 나의 십성, 두 일지·월지·연지의 관계, 오행의 보완을 비교합니다.',wealth:'일간을 기준으로 재성·식상·비겁이 명식에 몇 개 드러나 있는지, 지장간에 숨어 있는지를 세고, 재성 자리의 충과 기운의 쏠림을 함께 봅니다.',career:'월지의 십성, 일간 오행, 신살과 12운성, 2027년 세운의 십성을 함께 읽어 맞는 일과 환경, 움직일 때와 버틸 때를 가립니다.',self:'일간과 월지, 오행의 개수와 넘치거나 빈 기운, 자기를 돕는 기운과 바깥으로 쓰는 기운의 비율을 함께 봅니다.',future:'입춘 기준의 연 간지와 절기 기준의 월 간지를 명식과 맞대어 합·충·형을 살피고, 대운의 방향과 시작 나이를 계산합니다.'}},
 en:{lang:'en',brand:'Saju Milseo',brandSub:'四柱密書',titleTail:'Free Korean Saju reading | Saju Milseo',home:'Home',free:'What you can read for free',dayPillar:'Your day-pillar story (the 60 day pillars)',preview:'A preview of 2027, the year of 丁未',paid:'Continued in the full reading',included:c=>'Read the free reading first; whenever you wish, continue with the full "'+c.title.en+'" collection. Opening it once unlocks every question in the collection, with no subscription and no per-chapter fees.',method:'How your chart is read',related:'More questions in this collection',cta:'Get my free reading',ctaNote:'Free, no account. Your birth details are calculated in your browser.',faq:'Questions',allQuestions:'Readings by question',other:'Other languages',disclaimer:'Readings are based on traditional Korean Saju symbolism. They do not predict events, health or investment results.',
  desc:(q,c,sec,locked)=>`${q} — a free Korean Saju (Four Pillars) reading from your birth date: ${sec.join(', ')}. Full reading: ${locked.join(', ')}.`,
  homeTitle:'Saju Milseo · Korean Four Pillars readings',
  faqs:c=>[['Do I need my birth time?','No. Without a birth time the reading uses the year, month and day pillars, and tells you where the hour pillar would add detail.'],['What is free?','Your day-pillar story, the three chapters for this question and a 2027 preview are free. The deeper chapters are in the full "'+c.title.en+'" collection, and opening it once unlocks every question in it.'],['Do I need to know Korean or the lunar calendar?','No. Enter your Gregorian birth date, time and birthplace time zone; the four pillars are calculated from the solar terms. A Korean lunar date can be entered too.']],
  LEAD:{love:'The Love & destiny collection reads your love life through your spouse palace (day branch), your spouse star, love markers such as Peach Blossom and Red Glow, and the yearly cycles. It explains who draws you, who lasts with you and when the door to love opens, with the chart evidence for each point.',relationships:'The Relationships collection lays two charts side by side and compares the Day Masters, the day and month branches, the zodiac signs and the elements that complete each other. Lovers, couples, friends, family and business partners are each read from different seats.',wealth:'The Wealth collection reads how money comes in and leaks out from the balance of Wealth, Output and Peer stars in your chart, and marks the years between 2027 and 2036 when money moves.',career:'The Career collection reads your calling and way of working from the ten god in your month branch — the root of the strength you use in society — your Day Master, and markers such as the Literary Star, Canopy Star and Traveling Horse.',self:'The Self collection reads the grain of who you are from your Day Master, your birth season, the leaning of your elements and the energies hidden in the branch stems, continuing into purpose, boundaries and turning points.',future:'The Future collection lays out the time ahead through the 2027 yearly cycle, its twelve monthly cycles, the next ten years and the ten-year luck cycles.'},
  METHOD:{love:'Your birth date and time become four pillars using the solar terms. The ten gods are set from your Day Master, and the spouse palace, markers, life stages and the 2027 cycle\'s harmonies and clashes are read together. Selecting your sex adds the traditional spouse star (Wealth for men, Power for women) and the ten-year luck cycles.',relationships:'Each person\'s chart is calculated from their birth details. The reading compares the ten god each of you sees in the other, the relations between both day, month and year branches, and how your elements complete each other.',wealth:'From your Day Master, the reading counts how many Wealth, Output and Peer stars show in your chart or hide in the branch stems, and checks clashes on the wealth seats and the overall leaning of your energy.',career:'The ten god of your month branch, your Day Master element, markers, life stages and the 2027 cycle are read together to show the work and environment that suit you, and when to move or hold on.',self:'The reading weighs your Day Master and month branch, the count of each element, overflowing and missing elements, and the balance between supporting and outgoing energy.',future:'The year pillars (from the start of spring) and month pillars (from the solar terms) are matched against your chart for harmonies, clashes and friction, and the direction and starting age of your luck cycles are calculated.'}},
 ja:{lang:'ja',brand:'四柱密書',brandSub:'SAJU MILSEO',titleTail:'無料の四柱推命鑑定 | 四柱密書',home:'ホーム',free:'無料で読める内容',dayPillar:'あなたの日柱の物語（六十干支）',preview:'2027年 丁未の年のプレビュー',paid:'詳細鑑定で続く章',included:c=>'まず無料鑑定を読み、続きが気になったときに「'+c.title.ja+'」分野の詳細鑑定へ進めます。一度開けばこの分野のすべての問いが一緒に開き、定期購入や章ごとの追加課金はありません。',method:'命式の読み方',related:'この分野のほかの問い',cta:'自分の出生情報で無料鑑定を見る',ctaNote:'登録不要・無料。出生情報はブラウザ内で計算されます。',faq:'よくある質問',allQuestions:'問い別の鑑定',other:'他の言語',disclaimer:'韓国の伝統的な四柱推命の象徴に基づく鑑定です。未来の出来事や健康・投資の結果を断定するものではありません。',
  desc:(q,c,sec,locked)=>`${q} — 生年月日時から読む無料の四柱推命鑑定：${sec.join('、')}。詳細鑑定：${locked.join('、')}。`,
  homeTitle:'四柱密書 · 韓国式四柱推命で自分の物語を読む',
  faqs:c=>[['出生時刻がわからなくても大丈夫ですか？','はい。時刻がわからない場合は年柱・月柱・日柱の三つの柱で鑑定し、時柱が必要な部分は鑑定の中でお知らせします。'],['無料でどこまで読めますか？','日柱の物語と、この問いの三つの章、2027年のプレビューを無料で読めます。さらに深い章は「'+c.title.ja+'」分野の詳細鑑定に収められていて、一度開けばこの分野のすべての問いが開きます。'],['旧暦の誕生日でも鑑定できますか？','はい。韓国の旧暦と閏月を選ぶと新暦に換算し、節入りを基準に命式を計算します。']],
  LEAD:{love:'恋愛と運命の分野では、配偶者の座（日支）と配偶者の星、桃花や紅艶のような縁の神殺、年ごとに変わる年運から、あなたの恋を読み解きます。どんな人に惹かれ、誰と長く続き、縁の扉がいつ開くのかを、命式の根拠とともにお伝えします。',relationships:'人間関係と相性の分野では、二人の命式を並べて日干と日支、月支と干支の合・沖・刑、互いを補う五行を比べます。恋人、夫婦、友人、家族、仕事のパートナーのように、関係の種類ごとに見る座が異なります。',wealth:'お金の分野では、命式の財星・食傷・比劫のバランスから、お金が入りやすく漏れやすい構造を読み解き、2027〜2036年の年運でお金が動く年をお伝えします。',career:'仕事と適性の分野では、社会で使う力の根である月支の通変星、日干の気質、文昌・華蓋・駅馬のような神殺から、天職と働き方を読み解きます。',self:'自分自身の分野では、日干と生まれた季節、五行の偏り、蔵干に隠れた気から、あなたという人の質を読み解き、人生の目的や人間関係の線、転機へとつなげます。',future:'未来の流れの分野では、2027年 丁未の年運と十二か月の月運、これからの十年、十年ごとに変わる大運で、この先の時間を広げてお見せします。'},
  METHOD:{love:'生年月日時を節入り基準で四つの柱に変換し、日干を基準に通変星を定め、配偶者の座の気、神殺、十二運星、2027年の年運との合・沖を合わせて見ます。性別を選ぶと伝統的な配偶者の星（男性は財星、女性は官星）と大運まで読み解きます。',relationships:'二人の出生情報からそれぞれの命式を計算し、自分の日干から見た相手の通変星と相手から見た自分の通変星、二人の日支・月支・年支の関係、五行の補い合いを比べます。',wealth:'日干を基準に財星・食傷・比劫が命式にいくつ表れているか、蔵干に隠れているかを数え、財星の座の沖と気の偏りを合わせて見ます。',career:'月支の通変星、日干の五行、神殺と十二運星、2027年の年運の通変星を合わせて読み、合う仕事と環境、動く時と踏みとどまる時を見極めます。',self:'日干と月支、五行の数とあふれる気・足りない気、自分を支える気と外へ使う気の比率を合わせて見ます。',future:'立春を基準にした年の干支と節入りを基準にした月の干支を命式と照らし合わせて合・沖・刑を確かめ、大運の向きと開始年齢を計算します。'}}
};

const alternates=paths=>LANGS.map(l=>`<link rel="alternate" hreflang="${l}" href="${SITE}${paths[l]}">`).join('')+`<link rel="alternate" hreflang="x-default" href="${SITE}${paths.en}">`;
// Public share cards use static PNG images (1200 × 630) so social crawlers need no JavaScript.
const shareTags=(category,alt)=>`<meta property="og:site_name" content="Saju Milseo"><meta property="og:image" content="${SITE}/share/${category}.png"><meta property="og:image:type" content="image/png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${alt}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${SITE}/share/${category}.png"><meta name="twitter:image:alt" content="${alt}">`;
function homeShare(html){
 const title=html.match(/<title>([^<]*)<\/title>/)[1],desc=html.match(/<meta name="description" content="([^"]*)">/)[1],url=html.match(/<link rel="canonical" href="([^"]*)">/)[1];
 return html.replace(/<!--share:meta-->[\s\S]*?<!--\/share:meta-->/,'').replace('<meta name="theme-color"',`<!--share:meta--><meta property="og:type" content="website"><meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:url" content="${url}">${shareTags('home',title)}<!--/share:meta--><meta name="theme-color"`);
}
const head=(lang,title,desc,path,paths,extra='',category='home')=>`<!doctype html>
<html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${SITE}${path}">${alternates(paths)}<meta property="og:type" content="article"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${SITE}${path}">${shareTags(category,esc(title))}<meta name="theme-color" content="#f6f2e9"><link rel="stylesheet" href="/v2/style.css">${extra}</head>`;
const brandHeader=(lang)=>`<header class="site-header"><a class="brand" href="${HOME[lang]}"><span class="brand-mark" aria-hidden="true">命</span><span>${lang==='ko'?'四柱密書':esc(T[lang].brand)}<small>${lang==='ko'?'SAJU MILSEO':esc(T[lang].brandSub)}</small></span></a><nav class="language" aria-label="Language">${LANGS.map(l=>`<a href="${HOME[l]}" hreflang="${l}"${l===lang?' aria-current="page"':''}>${({ko:'한국어',en:'English',ja:'日本語'})[l]}</a>`).join(' · ')}</nav></header>`;

function readingFacts(topic,collection,lang){
 const r=freeReading({topic,a:SAMPLE_A,b:collection==='relationships'?SAMPLE_B:null,locale:lang});
 if(!r)throw Error('no free reading for '+lang+' '+topic);
 return {sections:r.sections.map(s=>s.title),teaser:r.teaser.title,locked:r.locked};
}

function questionPage(lang,c,q){
 const t=T[lang],title=q.title[lang],ctitle=c.title[lang],f=readingFacts(q.id,c.id,lang);
 const paths=Object.fromEntries(LANGS.map(l=>[l,qPath(l,q.id)]));
 const intro=INTRO[lang][q.id];
 if(!intro)throw Error('missing intro for '+lang+' '+q.id);
 const desc=clip(intro,lang==='en'?160:120);
 const faqs=t.faqs(c);
 const ld={'@context':'https://schema.org','@type':'FAQPage',mainEntity:faqs.map(([qq,a])=>({'@type':'Question',name:qq,acceptedAnswer:{'@type':'Answer',text:a}}))};
 const crumbs={'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:t.home,item:SITE+HOME[lang]},{'@type':'ListItem',position:2,name:ctitle,item:SITE+HOME[lang]+'?topic='+c.questions[0].id},{'@type':'ListItem',position:3,name:title,item:SITE+paths[lang]}]};
 const app=HOME[lang]+'?topic='+q.id;
 const related=c.questions.filter(x=>x.id!==q.id).map(x=>`<li><a href="${qPath(lang,x.id)}">${esc(x.title[lang])}</a></li>`).join('');
 return head(lang,title+' — '+t.titleTail,desc,paths[lang],paths,`<script type="application/ld+json">${JSON.stringify(ld)}</script><script type="application/ld+json">${JSON.stringify(crumbs)}</script>`,c.id)+`
<body class="seo-page">${brandHeader(lang)}<main>
<nav class="crumbs" aria-label="breadcrumb"><a href="${HOME[lang]}">${esc(t.home)}</a> › <span>${esc(ctitle)}</span></nav>
<article class="seo-article">
<p class="eyebrow">${esc(ctitle)}</p>
<h1>${esc(title)}</h1>
<p class="seo-lead">${esc(intro)}</p>
<p>${esc(t.LEAD[c.id])}</p>
<p><a class="primary" href="${app}">${esc(t.cta)}  →</a></p><p class="reading-note">${esc(t.ctaNote)}</p>
<section><h2>${esc(t.free)}</h2><ul class="seo-list"><li>${esc(t.dayPillar)}</li>${f.sections.map(s=>`<li>${esc(s)}</li>`).join('')}<li>${esc(f.teaser)}</li></ul></section>
<section><h2>${esc(t.paid)}</h2><ul class="seo-list locked-chapters">${f.locked.map(s=>`<li>${esc(s)}</li>`).join('')}</ul><p class="reading-note">${esc(t.included(c))}</p></section>
<section><h2>${esc(t.method)}</h2><p>${esc(t.METHOD[c.id])}</p></section>
<section><h2>${esc(t.faq)}</h2>${faqs.map(([qq,a])=>`<h3>${esc(qq)}</h3><p>${esc(a)}</p>`).join('')}</section>
<section><h2>${esc(t.related)}</h2><ul class="seo-list">${related}</ul></section>
<p><a class="primary" href="${app}">${esc(t.cta)}  →</a></p>
</article>
<footer><p>${esc(t.disclaimer)}</p><p>${esc(t.other)}: ${LANGS.filter(l=>l!==lang).map(l=>`<a href="${paths[l]}" hreflang="${l}">${esc(q.title[l])}</a>`).join(' · ')}</p></footer>
</main></body></html>
`;
}

// The footer link list inside the app pages (index.html and its /en/, /ja/ copies).
const questionNav=lang=>`<!--seo:nav--><nav class="question-index" aria-labelledby="question-index-${lang}"><h2 id="question-index-${lang}">${esc(T[lang].allQuestions)}</h2>${categories.map(c=>`<div><h3>${esc(c.title[lang])}</h3><ul>${c.questions.map(q=>`<li><a href="${qPath(lang,q.id)}">${esc(q.title[lang])}</a></li>`).join('')}</ul></div>`).join('')}</nav><!--/seo:nav-->`;

function homePage(template,lang){
 const t=T[lang],homes=HOME;
 let html=template
  .replace(/<!--seo:alternates-->[\s\S]*?<!--\/seo:alternates-->/,'<!--seo:alternates-->'+alternates(homes)+'<!--/seo:alternates-->')
  .replace(/<!--seo:nav-->[\s\S]*?<!--\/seo:nav-->/,questionNav(lang));
 if(lang==='ko')return homeShare(html);
 const desc={en:'Saju Milseo: free Korean Saju (Four Pillars) readings from your birth date — love and destiny, compatibility, wealth, career, self and the years ahead, with your day-pillar story. In Korean, English and Japanese.',ja:'四柱密書：生年月日時から読む無料の韓国式四柱推命。恋愛と運命、相性、お金、仕事、自分自身、これからの流れを、日柱の物語とともに。韓国語・英語・日本語。'}[lang];
 const h1={en:'What story is written<br>in your four pillars?',ja:'あなたの四柱には、<br>どんな物語があるのでしょう。'}[lang];
 return homeShare(html
  .replace('<html lang="ko">','<html lang="'+lang+'">')
  .replace(/<title>[^<]*<\/title>/,'<title>'+esc(t.homeTitle)+'</title>')
  .replace(/<meta name="description" content="[^"]*">/,'<meta name="description" content="'+esc(desc)+'">')
  .replace(/<link rel="canonical" href="[^"]*">/,'<link rel="canonical" href="'+SITE+homes[lang]+'">')
  .replace(/<h1 id="headline">[\s\S]*?<\/h1>/,'<h1 id="headline">'+h1+'</h1>')
  .replace(new RegExp('<option value="'+lang+'">'),'<option value="'+lang+'" selected>'));
}

function sitemap(){
 const urls=[HOME,...categories.flatMap(c=>c.questions.map(q=>Object.fromEntries(LANGS.map(l=>[l,qPath(l,q.id)]))))];
 return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'+
  urls.flatMap(paths=>LANGS.map(l=>`<url><loc>${SITE}${paths[l]}</loc>${LANGS.map(x=>`<xhtml:link rel="alternate" hreflang="${x}" href="${SITE}${paths[x]}"/>`).join('')}<xhtml:link rel="alternate" hreflang="x-default" href="${SITE}${paths.en}"/></url>`)).join('\n')+'\n'+chineseSitemap(categories,SITE)+'\n</urlset>\n';
}

// path (relative to the repository) → file content
export function buildPages(){
 const template=readFileSync(join(ROOT,'index.html'),'utf8');
 if(!template.includes('<!--seo:nav-->')||!template.includes('<!--seo:alternates-->'))throw Error('index.html is missing the seo markers');
 const out=new Map([['index.html',homePage(template,'ko')],['en/index.html',homePage(template,'en')],['ja/index.html',homePage(template,'ja')],['sitemap.xml',sitemap()]]);
 for(const lang of LANGS)for(const c of categories)for(const q of c.questions)out.set(qPath(lang,q.id).slice(1)+'index.html',questionPage(lang,c,q));
 for(const [path,html] of chinesePages(SITE))out.set(path,html);
 return out;
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
 const pages=buildPages();
 for(const [path,content] of pages){mkdirSync(dirname(join(ROOT,path)),{recursive:true});writeFileSync(join(ROOT,path),content);}
 console.log('wrote',pages.size,'files');
}
