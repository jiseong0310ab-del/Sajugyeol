// Adsterra ad units. Leave a value empty and that ad is simply not shown (all empty = no ads anywhere).
// Copy the values from Adsterra → Websites → GET CODE:
//  smartlink      the Direct Link URL. Opened once in a new tab when a visitor opens the free detail chapters
//                 ("세부 풀이"), at most once every smartlinkEveryMinutes per page visit.
//  native.script  the src of the Native Banner code: https://<domain>/<n>/<key> (or …/<key>/invoke.js)
//                 Shown once in the free reading, between chapters 2 and 3.
//  banner.script  the src of a Banner code: https://<domain>/<n>/<key> (or …/<key>/invoke.js), with its size.
//                 Shown under the free detail chapters once they are open.
// Ads never appear on the home page, the birth form, the purchase panel or a paid reading, and never for a
// visitor who has bought on this device. Every ad runs inside /ads/frame.html, a sandboxed frame that cannot
// read the page (birth details, readings, recovery codes).
export const ADS={
 smartlink:'https://araplhn.org/4/36724a6b1cc7082c93f593a9ce268e75',
 smartlinkEveryMinutes:30,
 native:{script:'https://bauval.org/21/fb34054616d93f7edc5e6cd8d15fcbfe',height:300},
 banner:{script:'https://bauval.org/22/19659337628ae222da1ef4fce8012505',width:320,height:50}
};
