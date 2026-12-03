// Shared by scripts/seo-pages.mjs (ko/en/ja) and scripts/seo-zh.mjs (zh-Hans/zh-Hant):
// one language menu, one set of hreflang alternates and one set of site icons on every page.
export const ALL_LANGS=['ko','en','ja','zh-Hans','zh-Hant'];
export const LANG_NAME={ko:'한국어',en:'English',ja:'日本語','zh-Hans':'简体中文','zh-Hant':'繁體中文'};

// The same page in every language: the home when id is empty, otherwise the question page.
export const langPaths=id=>id
 ?{ko:'/q/'+id+'/',en:'/en/q/'+id+'/',ja:'/ja/q/'+id+'/','zh-Hans':'/zh/q/'+id+'/','zh-Hant':'/zh-tw/q/'+id+'/'}
 :{ko:'/',en:'/en/',ja:'/ja/','zh-Hans':'/zh/','zh-Hant':'/zh-tw/'};

// Every language version lists all five (and x-default = English), so search engines see one cluster.
export const alternateLinks=(SITE,paths)=>ALL_LANGS.map(l=>`<link rel="alternate" hreflang="${l}" href="${SITE}${paths[l]}">`).join('')+`<link rel="alternate" hreflang="x-default" href="${SITE}${paths.en}">`;

export const ICONS='<link rel="icon" href="/favicon.ico" sizes="32x32"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png">';

// Same look as the app's language select; /v2/lang-switch.js opens the chosen version of this page.
export const LANG_SCRIPT='<script defer src="/v2/lang-switch.js"></script>';
export const languageMenu=(current,paths)=>`<div class="language"><label class="sr" for="lang-select">Language</label><select id="lang-select" data-lang-switch>${ALL_LANGS.map(l=>`<option value="${l}" lang="${l}" data-href="${paths[l]}"${l===current?' selected':''}>${LANG_NAME[l]}</option>`).join('')}</select></div>`;
