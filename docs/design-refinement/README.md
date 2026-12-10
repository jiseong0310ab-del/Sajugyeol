# 사주밀서 — DESIGN REFINEMENT
Base: 7a6b141471859b4ef1fde02be13114cb89dc7c96
Branch: design/premium-refinement
## Non-negotiable
Preserve the existing content, public/free scope, ad network/formats/placements/conditions, checkout/restore/entitlements/prices, SEO and five languages. The user reported the first real purchase; do not sacrifice the existing purchase path for aesthetics. No production merge before approval.
## Scope
D00 baseline and guards (5%); D01 brand/home (15%); D02 selection/form (10%); D03 chart (15%); D04 free report (15%); D05 ad protection (5%); D06 sealed offer (10%); D07 paid report (15%); D08 mobile/locales/integration (10%).
Append-only scoped CSS; existing source and static HTML locked by blob hashes, including all existing tests. Existing SVG art may be changed only as explicitly reviewed design work. No new runtime files without scope review. No global theme overrides affecting hidden, iframe, checkout or paid boundaries.
## Visual direction
A quiet modern Korean Four Pillars editorial library: restrained ivory, ink and vermilion, serif headings, small corner radius, thin rules, no new claims, no new content, no new purchases. Native/system fonts; no external resources. Preserve exact existing grid ordering, image assets and content.
## Release gates
All baseline tests and new guards pass; browser checks on 320/375/390/430/desktop and five locales, ad geometry/placement with actual provider loading, checkout and recovery in test mode, existing user reading, print, keyboard focus and contrast. Do not charge or expose secrets. Explicit approval for production. If browser access unavailable, mark unverified rather than passing it.
