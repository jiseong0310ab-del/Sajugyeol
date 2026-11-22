// Saju Milseo: explainable 12-unseong / branch relations (traditional classification)
(()=>{'use strict';
const S=['갑','을','병','정','무','기','경','신','임','계'],B=['자','축','인','묘','진','사','오','미','신','유','술','해'],U=['장생','목욕','관대','건록','제왕','쇠','병','사','묘','절','태','양'],START=[11,6,2,9,2,9,5,0,8,3];
const PAIRS={육합:[[0,1],[2,11],[3,10],[4,9],[5,8],[6,7]],육충:[[0,6],[1,7],[2,8],[3,9],[4,10],[5,11]]};
const SAM=[[[8,0,4],'수'],[[11,3,7],'목'],[[2,6,10],'화'],[[5,9,1],'금']],BANG=[[[2,3,4],'목'],[[5,6,7],'화'],[[8,9,10],'금'],[[11,0,1],'수']];
const DESC=['새 흐름','변화를 익히는 단계','역할 확장','자리를 잡는 단계','기운이 무르익는 단계','속도 점검','재정비','매듭짓기','축적','전환','구상','준비'];
const mod=(a,m)=>(a%m+m)%m;
const unseong=(s,b)=>U[mod(s%2===0?b-START[s]:START[s]-b,12)];
function analyze(p){
if(!p||!p.day||!p.month)return null;
const a=[['연지',p.year],['월지',p.month],['일지',p.day],['시지',p.hour]].filter(x=>x[1]).map(([nm,v])=>({nm,b:v.b,stage:unseong(p.day.s,v.b)})),seen=new Set(a.map(x=>x.b)),rel=[];
for(const [type,pairs] of Object.entries(PAIRS))for(const [x,y] of pairs){for(const A of a.filter(v=>v.b===x))for(const C of a.filter(v=>v.b===y))rel.push({type,name:B[x]+B[y],desc:A.nm+'과 '+C.nm});}
for(const [list,element] of SAM){const present=list.filter(b=>seen.has(b));if(present.length===3)rel.push({type:'삼합',name:list.map(b=>B[b]).join(''),desc:element+'의 세 글자 모두 확인'});else if(present.length===2&&seen.has(list[1]))rel.push({type:'반합',name:present.map(b=>B[b]).join(''),desc:element+' 계열의 부분 조합'});}
for(const [list,element] of BANG)if(list.every(b=>seen.has(b)))rel.push({type:'방합',name:list.map(b=>B[b]).join(''),desc:element+'의 계절 조합'});
const current=new Date().getFullYear(),G=(stem)=>{const dist=mod(Math.floor(stem/2)-Math.floor(p.day.s/2),5),same=stem%2===p.day.s%2;return (same?['비견','식신','편재','편관','편인']:['겁재','상관','정재','정관','정인'])[dist];};
const years=Array.from({length:3},(_,i)=>{const y=current+i,stem=mod(y-4,10),branch=mod(y-4,12);
const hits=a.filter(x=>PAIRS.육충.some(q=>q.includes(x.b)&&q.includes(branch))).map(x=>x.nm+'와 충');
return {year:y,name:S[stem]+B[branch],god:G(stem),note:hits.length?hits.join(' · '):'대표 충 표식 없음'};});
return {stem:S[p.day.s],season:['겨울','겨울','봄','봄','봄','여름','여름','여름','가을','가을','가을','겨울'][p.month.b],stages:a,relations:rel,years};
}
const node=(tag,cls,txt)=>{const e=document.createElement(tag);e.className=cls||'';e.textContent=txt||'';return e;};
window.addEventListener('saju:calculated',event=>{
const p=analyze(event.detail?.pillars);if(!p)return;
const stage=document.getElementById('advanced-stage-list'),relation=document.getElementById('advanced-relation-list'),intro=document.getElementById('advanced-season');if(!stage||!relation||!intro)return;
intro.textContent='일간 '+p.stem+' · 월지 '+p.season+' · 음간 역행·화토동궁 기준';
stage.replaceChildren();relation.replaceChildren();
for(const x of p.stages){const n=node('div','fortune-stage');n.append(node('span','fortune-pillar',x.nm+' '+B[x.b]),node('strong','fortune-label',x.stage),node('small','fortune-desc',DESC[U.indexOf(x.stage)]));stage.append(n);}
for(const x of p.relations.slice(0,6)){const n=node('div','fortune-relation');n.append(node('b','',x.type+' · '+x.name),node('span','',x.desc));relation.append(n);}
if(!p.relations.length)relation.append(node('p','fortune-muted','대표 육합·육충·삼합·방합 조합이 확인되지 않았습니다. 없는 것이 나쁜 의미는 아닙니다.'));
if(p.relations.length>6)relation.append(node('p','fortune-muted','나머지 '+(p.relations.length-6)+'개 관계는 심층 감정서에서 확인합니다.'));
const annual=document.getElementById('advanced-annual');if(annual){annual.replaceChildren();for(const y of p.years){const n=node('div','fortune-relation');n.append(node('b','',y.year+'년 · '+y.name),node('span','',y.god+' · '+y.note));annual.append(n);}}
document.getElementById('advanced-free').classList.add('on');
});
window.SajuAdvanced={analyze,unseong};
})();