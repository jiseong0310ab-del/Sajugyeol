// Free "detail" chapters (public). Every topic names three chapters that continue past the free reading
// (free.locked). Only two collections are sold (catalog SOLD: compatibility and the 2027 / life-cycle
// reading); every locked chapter of every other topic opens free here, after one optional ad. Topics of a
// sold collection keep all their locked chapters in the paid reading. Old purchases still open everything.
import {questionCategory,SOLD} from './catalog.mjs';
export const hasFreeExtras=topic=>{const c=questionCategory(topic);return Boolean(c)&&!SOLD.has(c);};
// Locked titles that open free, and the ones that stay in the paid reading.
export const freeLockedTitles=(topic,locked)=>hasFreeExtras(topic)?[...(locked||[])]:[];
export const paidLockedTitles=(topic,locked)=>hasFreeExtras(topic)?[]:[...(locked||[])];
