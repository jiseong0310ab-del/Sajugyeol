// Adsterra ad units. Leave a value empty and that ad is simply not shown (all empty = no ads anywhere).
// Copy the values from Adsterra → Websites → GET CODE:
//  smartlink      the Direct Link URL. Opened once in a new tab when a visitor opens the free detail chapters
//                 ("세부 풀이"), at most once every smartlinkEveryMinutes per page visit.
//  native.script  the src of the Native Banner code: https://plXXXXXXXX.<domain>/<key>/invoke.js
//                 Shown once in the free reading, between chapters 2 and 3.
//  banner.script  the src of a Banner code: https://www.<domain>/<key>/invoke.js, with that banner's size.
//                 Shown under the free detail chapters once they are open.
// Ads never appear on the home page, the birth form, the purchase panel or a paid reading, and never for a
// visitor who has bought on this device. Every ad runs inside /ads/frame.html, a sandboxed frame that cannot
// read the page (birth details, readings, recovery codes).
export const ADS={
 smartlink:'',
 smartlinkEveryMinutes:30,
 native:{script:'',height:300},
 banner:{script:'',width:320,height:50}
};
