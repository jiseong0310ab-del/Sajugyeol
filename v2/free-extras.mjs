// Free "detail" chapters (public). Every topic names three chapters that continue past the free reading
// (free.locked). Chapters about WHEN (years, months, luck cycles) stay in the paid reading; the others
// open for free after one optional ad. The positions below index free.locked, which has the same order in
// every language. The paid reading still contains every chapter, so buyers lose nothing.
export const FREE_LOCKED={
 soulmate:[0,2],attraction:[0,2],marriage:[0,2],breakups:[0,2],reconnection:[2],'next-love':[2],
 partner:[0,2],couple:[0,2],crush:[0,2],friends:[0,2],family:[1,2],'business-partner':[1,2],'two-lives':[],
 'wealth-flow':[1,2],success:[2],entrepreneur:[1,2],saving:[2],independence:[2],
 vocation:[0,2],'job-change':[2],learning:[2],talent:[0,2],leadership:[2],
 personality:[1,2],purpose:[1,2],boundaries:[0,2],'turning-points':[2],abroad:[1,2],'later-life':[1,2],
 annual:[],decade:[],lifetime:[]
};
const positions=topic=>FREE_LOCKED[topic]||[];
export const hasFreeExtras=topic=>positions(topic).length>0;
// Chinese readings name their chapters by kind (… 深入分析 / 流年与阶段 / 行动建议), in an order of their own:
// there the timing chapter is the one named 流年 (annual flow).
const ZH_TIMING=/流年|十年/;
const opensFree=(topic,locked,locale)=>{
 if(!hasFreeExtras(topic))return ()=>false;
 if(String(locale||'').startsWith('zh'))return x=>!ZH_TIMING.test(x);
 return (x,i)=>positions(topic).includes(i);
};
// Locked titles that open free, and the ones that stay in the paid reading.
export const freeLockedTitles=(topic,locked,locale='ko')=>{const f=opensFree(topic,locked,locale);return (locked||[]).filter((x,i)=>f(x,i));};
export const paidLockedTitles=(topic,locked,locale='ko')=>{const f=opensFree(topic,locked,locale);return (locked||[]).filter((x,i)=>!f(x,i));};
