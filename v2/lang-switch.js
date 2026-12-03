// Language menu on the pages without the app (question pages and the Chinese pages):
// choosing a language opens the same page in that language.
document.addEventListener('change',e=>{
 const s=e.target;
 if(!(s instanceof HTMLSelectElement)||!s.hasAttribute('data-lang-switch'))return;
 const o=s.selectedOptions[0];
 if(o&&o.dataset.href&&!o.defaultSelected)location.href=o.dataset.href;
});
// Coming back with the browser's back button shows this page's own language again.
addEventListener('pageshow',()=>{
 for(const s of document.querySelectorAll('select[data-lang-switch]')){const o=s.querySelector('option[selected]');if(o)s.value=o.value;}
});
