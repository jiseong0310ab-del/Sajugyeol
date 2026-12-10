// Korean particles for generated noun phrases. Non-Hangul endings use a neutral fallback.
export function josa(text,pair){
 const last=String(text).trim().at(-1)||'',n=last.charCodeAt(0)-0xac00;
 const choices={'을를':['을','를'],'이가':['이','가'],'은는':['은','는'],'과와':['과','와'],'으로로':['으로','로']};
 const [a,b]=choices[pair]||['',''];
 const tail=n>=0&&n<=11171?n%28:0;
 return text+(tail&&!(pair==='으로로'&&tail===8)?a:b);
}
