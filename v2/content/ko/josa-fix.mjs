// 생성된 한국어 문장의 조사 교정 (공개 자산).
// 템플릿이 명리 용어 뒤에 조사를 고정으로 붙이면 "겁재이", "파을", "상대은"처럼 받침과 어긋난 조사가 생깁니다.
// 여기서는 아래 목록의 낱말 바로 뒤에 붙은 조사만, 받침에 맞게 바꿉니다. 맞는 조사는 건드리지 않습니다.
const NOUNS=[
 // 십성과 그 무리
 '비견','겁재','식신','상관','편재','정재','편관','정관','편인','정인','비겁','식상','재성','관성','인성',
 // 합·충·형·파·해와 그 이름
 '천간합','천간충','육합','삼합','반합','방합','원진','자형','합','충','형','파','해',
 // 문장 틀이 자주 붙이는 일반 명사
 '상대','범위','경계','자유','태도','구조','계획','배려','권리'
];
const PAIRS=[['이라는','라는'],['을','를'],['이','가'],['은','는'],['과','와']];
const jong=w=>{const n=w.charCodeAt(w.length-1)-0xac00;return n>=0&&n<11172?n%28:0;};
const RE=new RegExp('(?<![가-힣])('+NOUNS.sort((a,b)=>b.length-a.length).join('|')+')(이라는|라는|을|를|이|가|은|는|과|와)(?=[\\s,.!?)"”·]|$)','g');
export function fixJosa(text){
 if(typeof text!=='string'||!text)return text;
 return text.replace(RE,(all,noun,particle)=>{
  const pair=PAIRS.find(p=>p.includes(particle));
  return noun+(jong(noun)?pair[0]:pair[1]);
 });
}
// 객체·배열 안의 모든 문자열을 교정합니다(원본은 바꾸지 않습니다).
export function fixJosaDeep(value){
 if(typeof value==='string')return fixJosa(value);
 if(Array.isArray(value))return value.map(fixJosaDeep);
 if(value&&typeof value==='object'){const out={};for(const [k,v] of Object.entries(value))out[k]=fixJosaDeep(v);return out;}
 return value;
}
