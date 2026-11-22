# SAJU MILSEO 2.0 — one-time collection model
Status: private development branch; no production checkout or entitlement claim. Preview /v2/ is noindex. Existing site, Worker, D1 and orders remain untouched.

## Commercial contract
- Six paid collections, 32 topics, no separate question, chapter, annual refresh or relationship-mode charges. Love, wealth, career and self $14.99 each; relationships and future $19.99 each; complete collection $49.99. USD proposed launch price; KRW/JPY finalized with approved merchants.
- One purchase per collection for a verified customer, not each birth-chart query. Compatibility covers different relationship types and counterpart charts without per-person fees; reasonable anti-automation limits must not become surprise charges. Profile corrections, locale switching, PDF and rereading included. All-access upgrade credits prior eligible payments (never pay more in total than all-access list price, previously purchased separately at a higher total is not retroactively a refund). Do not route an owner to a second checkout.
- Catalog is public, but server must independently derive the quote and actual entitlements. The checkoutDecision helper is a contract, not authentication.
- All 32 topics have separate chart-derived free previews in ko/en/ja. Pair topics use both charts (day/month branches, directional ten-god and elemental relationships); individual topics use day-root/month-stem groups, wealth counts and annual symbols. Ten-year display is annual cycles, not a computed personal Daewoon. These are initial short free drafts, NOT finished paid manuscripts. Birth inputs are kept in memory during navigation, never persisted by v2. Complete all before selling. No guaranteed relationships, marriage dates, personal finance or investment outcomes.

## Implementation sequence
1. Preview catalog, category-first navigation, package quotes, 3 locales, shared existing browser chart; pair preview. Keep existing main unchanged.
2. Extract authoritative calculation into shared server/browser module; validate timezone/DST and boundary, handle unknown hour and Korean lunar date; build 32 independent free/paid reading sections, 6 collections. Each section requires specific rule-derived evidence and real-language editorial review.
3. Add verified owner identity/recovery (email magic link or approved account mechanism). Add new product orders with immutable price/currency/provider, idempotency key and verified event, entitlement grants per owner and collection. Multiple orders must not grant twice: use DB uniqueness and atomic transactions/leases for open checkout, verify paid status on every read; handle refunds without revoking other valid grants. All-access grants six categories; upgrade price computed from verified mutually applicable paid grants in actual currency, using server quote and atomic reservation. Never trust browser entitlements or subject hashes for authorization.
4. Keep legacy orders and token lookup unchanged; map existing paid personal/compatibility report content to equivalent new entitlements only after testing and documenting fair migration; never force repurchase of old contents. Retain legacy recovery.
5. Connect approved domestic and global merchant (sales/settlement/refunds/legal privacy and local consumer requirements), currency-specific tax display, test grants/recovery, idempotency and cancellation. Keep payments off until verified. No birth data in URL/analytics; sensitive details minimized.
6. Mobile QA Korean/English/Japanese, accessibility, real payment and refund tests, final SEO URLs and redirects; only then merge and deploy as homepage.

## Acceptance gates
- Every question belongs to exactly one collection; no question ID can be quoted or checked out.
- Existing owner can access all questions in a purchased collection even after re-login or language switch; paid collection never offers extra paid chapters, relationship types, annual editions or PDFs.
- Upgrade shows net price, already-spent credit, and included six collections before checkout.
- Pending/forged/failed payment cannot grant access. Refunded order cannot unlock; other grants stay valid. Old buyers can still read their original reports.
- All 32 topic analyses truly differ in content; no padding, fake specificity or hidden fees; real device/browser QA at 320–430px and desktop.

## Love editorial milestone
- Server-only love collection draft: six chapters, core interpretation, behavioral signals, practical exercise and chart evidence per chapter; five-year symbolic annual timeline for marriage and next relationship. Three locales. The module is excluded from public static assets. It is not connected to a customer or admin route yet and is not an access-control implementation. Other five collections still need paid drafts; all drafts need editorial and browser QA before sale.

## All collection drafts
32/32 editorial drafts in three languages; non-love chapters contain free chart anchor, unique scenario, second chart comparison, limitations and practical exercise. Annual solar-month and ten annual-year tables are explicit (not personal Daewoon). These are short editorial foundations, not final $15–20 commercial quality. Payment and identity remain disabled; production preview is free only.

## Production free-preview rollout
- Main homepage receives a clearly labeled 2.0 free preview link, with /v2/ noindex and no actual v2 checkout. Legacy report and checkout remain unchanged. Owner route uses existing ENABLE_ADMIN_PREVIEW and ADMIN_PREVIEW_KEY via /api/admin-preview, with admin_preview=1 on /v2/; no data is persisted. Production publication of the beta does not authorize merchant activation or replacement of legacy flows. Verify Cloudflare deployment separately.
