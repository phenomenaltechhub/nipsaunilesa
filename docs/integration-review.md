# Integrated ecosystem implementation and owner-review handoff

## Verified repositories and boundaries

| Application | Working directory | Starting commit / source | Isolated branch |
|---|---|---|---|
| Public website | `/workspace/nipsaunilesa` | `200c8a67b6cd4d20f907064948118976820f6209` | `integration/editorial-page-content` |
| Independent Editorial | `/workspace/nipsa-editorial` | `02999832982e8e715ee1bd1f6ad0b4ef11b4c7fc` | `editorial/integrated-page-management` |
| PHARMAIDEIA | `/workspace/pharmaideia` | `50342e3484d98c1684fbeb1f59391510270017c6`, recovered by ordinary fetch of `feature/pharmaideia-m9-integration` | `integration/pharmaideia-editorial` |

The public website and PHARMAIDEIA were found on different branches of the same remote repository, `phenomenaltechhub/nipsaunilesa`. They now have separate working trees. Their source was not merged. Editorial retains its separate repository. The owner Drive recovery summary identified the M9 source; it was not used as a substitute for source or test evidence. No `AGENTS.md` was present in the workspace roots or accessible project trees. All starting checkouts were clean. ASK PASTOR/DLCF was not changed.

Public hosting remains Next.js `output:export` and the pinned GitHub Pages workflow; only main pushes/manual dispatch deploy. No workflow was dispatched or changed to publish feature branches. Existing protected branding/assets and Student Ads financial policy remain unchanged.

PHARMAIDEIA M1–M4 shell/identity/offline tools, M5 accounts, M6 academics/planner, M7 CBT, M8 Community and M9 integration are retained in the recovered source. This review freshly ran the full backend/unit/security suite, PWA/type/build/export checks and selected actual M7/M8/M9/PWA browser workflows; it does not claim every historical milestone's device/launch gates are satisfied. All 124 protected M7/M8 hashes still match the existing preservation manifest. M7/M8 engines, migrations, icons, PWA shell and payment logic were not rebuilt.

## Requirement matrix

| Area | Classification | Implemented behavior / remaining condition |
|---|---|---|
| Full page-specific body | Implemented and verified | Validated sections, ordering/removal, layouts, themes, headings/text, cards, links/CTA/navigation, galleries/images, authorized assets, video/caption/transcript/provider fields, visibility and SEO. Thirteen explicit primary routes; global header/footer are outside the schema. |
| Existing-body conversion | Partially implemented | Actual rendered text is seeded as editable paragraphs; Executives has an exact structured roster. This is not a pixel-perfect reverse conversion of every legacy JSX layout. Existing website bodies remain the fallback until the owner explicitly approves a replacement. |
| Executives | Implemented and verified | Existing nine real profiles seeded without invented dates/contacts; reorder/edit, new administration draft, outgoing immutable history, preview/review/local schedule/archive/restore. Approved administration data also feeds existing home/profile routes. |
| Important Contacts | Implemented and verified | Optional contact sections, public visibility/consent, order, hours/location and real calendar review/expiry dates. Expired or unapproved visible records are excluded/rejected. |
| Website Tour | Implemented and verified | Separate `/website-tour`, navigation label Tour, title Website Tour, truthful Coming Soon fallback. Editor supports sections, screenshots, video/poster/captions/transcript/credit and verified links. No video or operational claim was fabricated. |
| Files/Inspector | Preserved and verified | Existing library/preview/detach/resize/provenance suites rerun. New page editor inserts only explicitly reviewed line excerpts, retaining private source revision/hash/lines. |
| Publication preparation | Implemented and verified | Checksummed approved page release; strict CLI imports JSON and explicit assets into a local review checkout, never TSX string replacement. History, future-schedule refusal, revision conflicts, source/media validation and isolated receiver build. Local approval is not a deployment. |
| Operational Editorial Mode B | Prepared; blocked | Server-only authorization adapter and closed-by-default subdomain configuration. There is no connected editorial session verifier/IdP, verified staff roster, MFA/recovery provider, protected shared store, publication GitHub App or approved operational host. No fake login or public registration was introduced. |
| Student app identity | Implemented and verified | Approved Book–Molecule SVG copied unchanged to the public portal, consistent navigation and honest unavailable status; original PWA brand/icons/manifest remain unchanged. |
| Public feed | Implemented and verified | Actual static output generates the existing M9 `pharmaideia-content.json` schema, stable canonical route IDs, content hash/version, actual clean source revision when available and actual GitHub Actions run sequence in CI. No unpublished page/source data enters the feed. |
| Durable PHARMAIDEIA references | Existing M9 implementation preserved and verified against new producer | SQLite catalogue/cache/history, conditional refresh, current/cached/unverified states, withdrawals and restart persistence already exist; actual newly generated website feed tested through that backend. No second catalogue or cross-app privileges added. |
| Planned origins | Prepared and locally verified | Exact app origin requires backend TLS and the fixed approved hostname. No forwarded-header/wildcard trust. Distinct host-only sessions; Editorial is separate. Proxy/manifest/config templates provided, not applied. |
| DNS/TLS/hosting | Blocked / unverified | Registrar/DNS owner access, actual hosting package/runtime/database/process/storage/SSL/limits/price are not available. Existing Pages is static and cannot run Node/SQLite. No extra paid host was selected or purchased. |
| Financial policy | Awaiting owner decision; unchanged | Maintenance vs departmental dues and Paystack discrepancy remain outside this assignment. No amounts, payment provider, verification or collection flow changed. |
| Production publishing, launch and physical devices | Not implemented/activated or not verified | Owner deployment permission, real provider/feed reachability, physical Android/installed-PWA/TalkBack and independent assessment remain gates. No facial recognition/biometrics introduced. |

## Use the implementations

Editorial: Node 24+ and Python; no new application dependencies. `npm run dev`, open `http://127.0.0.1:4173/#pages`. Full page backups are separate from the pre-existing content, Files and Campus backups. Page data uses additive `workspace/pageWorkspace` and `workspace/pageRecovery` keys in the existing IndexedDB database; no existing keys/stores are overwritten. 100 current page records, 3,000 snapshots, 4,000 local audit events, 24 MiB budget. Images are explicit candidates, up to 2 MiB each/20 stored assets, validated with signatures/decode; rights/alt/credit/licence are required before approval. Browser quota, eviction and private mode limits remain real. Export backups privately.

Use Website pages or the dedicated Executives/Contacts/Tour shortcuts. Known content remains in old public source and snapshots. Save, submit, start review and approve locally. Saving edits resets approval. Contributor preview cannot approve. Schedules are labelled UTC and cannot create live jobs. Restore creates a new draft revision and retains history. Preview iframes are generated only from escaped structured data, sandboxed without scripts, forms or same-origin privileges, at actual 1024/768/390 pixel viewports. They are not an imported HTML execution surface. Native screen-reader/iframe review remains necessary.

A new administration starts from a saved record, preserves the outgoing roster in history and starts with an empty new roster. Enter actual new identities/tenure and obtain public consent. No former administration is permanently deleted by default.

Public website: `npm ci` if dependencies are absent, then `npm test`, `npm run lint`, `npm run build`, `npm run check:export`, `npm run preview:static`. Open the local static preview on port 4174. Existing bodies/styles/navigation remain except the authorized Tour and PHARMAIDEIA entry updates and confirmed Navigator hook/lint corrections. The default page overlay is empty; no test page/roster is loaded into public content.

To prepare a reviewed export in the website checkout:

```sh
node scripts/import-editorial-pages.mjs /path/nipsa-approved-pages.json
node scripts/import-editorial-pages.mjs /path/nipsa-approved-pages.json --apply
npm run build
npm run check:export
```

The first command validates without applying data. Application updates only local structured content and explicit approved image candidates; it snapshots prior public bodies under `content/history/`. Empty release removes overlays, restoring the original bodies. Existing public media paths must exist and stay under the asset root. New assets are decoded/checked before use and use immutable random public names. Original Files library blobs, internal reference IDs, selected source attribution records and private review notes are excluded from releases. Explicitly inserted excerpt text is public candidate content and must be reviewed. On a filesystem failure the old JSON remains authoritative; inspect/discard partial new assets before retry. Nothing is pushed, merged or deployed.

## Publication and consumption contracts

`page-core.mjs` is copied identically into the two independent projects, with a TypeScript declaration for the website. It validates supported primary routes/templates, bounded text/arrays, HTTPS/internal links, fixed palette/layout values, raster media paths, explicit asset hashes, public permissions and a fixed privacy-enhanced YouTube embed provider. All normal text is escaped by both previews and React. Headers, footer, scripts, arbitrary CSS/HTML/iframe attributes and private fields are outside the contract.

The existing M9 reference schema is used directly, rather than replacing it with the earlier proposed Editorial Ed25519 envelope. `version` is SHA-256 of normalized `items`; IDs equal canonical path/query; `sourceRevision` is included only for a clean Git build; CI uses the actual `GITHUB_RUN_NUMBER` as monotonic publication sequence. Never substitute a local page revision for that global sequence. A rollback must be a new reviewed source/deployment with a higher sequence. Root feed generation only examines allowlisted routes in actual built HTML, and campus records remain candidate/unverified unless evidence exists. Legacy `?record=` Navigator references now select the same records as share hashes.

M9 reads a fixed HTTPS origin with omitted credentials, no redirects, streaming bounds/timeouts, backoff and ETag rules. Its transaction includes cache, withdrawal records and audit; failed writes do not mutate last-good in-memory metadata. Reboot/offline states remain cached, not current; removed references remain non-clickable and are not resurrected from the bundled catalogue. Tests exercise actual generated metadata through this path. Live public hosting/ETags/refresh were not tested. The present M9 feed relies on trusted HTTPS/static publication plus content hashes, not a configured Ed25519 publisher. Signing/key provisioning and producer/consumer migration require a separate reviewed protocol change; no signing key or publishing credential is in a frontend.

## Domain and operational readiness

Root: `https://nipsaunilesa.com.ng`; student: `https://app.nipsaunilesa.com.ng`; independent admin: `https://editorial.nipsaunilesa.com.ng`. No extra domain purchase is needed for subdomains, but their runtime may need hosting capacity. Existing hosting package capabilities, costs, CA renewal, DNS targets and persistent-volume/resource limits must be verified with the owner before recommending expenditure. Free alternatives include retaining Pages for public static assets and using an already-owned compatible Node/SQLite host if its limits/security/backup support are adequate; availability/cost has not been verified.

`deploy/*.example` is preparation only. Editorial returns 503 by default until a separate operational service is approved. Its server-only policy requires a genuine verifier, exact audience/origin, secure transport, object scopes, CSRF, reviewer separation and fresh privileged MFA/operation authorization. This does not itself implement sessions, IdP enrollment, revocation storage, rate limiting, recovery, protected remote files, tamper-proof audit or durable publication/outbox jobs. Those remain explicit Mode B blockers. Never serve `mode-b/`, source repositories, backups or student databases as static content.

PHARMAIDEIA already has real controlled backend account/role/MFA/CSRF/audit tests; the optional app origin requires backend TLS and exact host. Its cookies remain host-only, HttpOnly, SameSite Strict and Secure under TLS; no parent-domain cookie or broad CORS grant was added. Existing relative PWA `id/start_url/scope` is correct when mounted at the planned origin root; the preparation manifest is byte-equivalent in identity. Do not silently change an installed identity or migrate personal local storage across origins. Account data remains behind student authorization; Editorial principals cannot access it, and student admins gain no publishing rights.

## Owner approval checklist

- Verify hosting package, DNS control, certificates, Node 24/SQLite persistence, CPU/RAM/process/storage limits, offsite backups and recovery objectives. Approve any recurring cost explicitly.
- Approve staff identities, separate editorial identity/MFA/recovery and invitation-only enrollment, storage/data region, retention and auditing; prove server permissions before real unpublished content.
- Configure a least-privilege publishing GitHub App or trusted CI job, reviewed immutable artifacts, required branch checks, schedule/outbox/idempotency and deployment reconciliation before recording Published. Keep credentials server-side.
- Review every changed body, public consent/contact, image/video rights, transcript/captions, expiry and administration transition. Obtain verified content/campus facts; do not publish synthetic examples.
- Verify PWA root-origin install/update behavior and cookie isolation on the actual HTTPS hosts. Run physical Android/iOS/file-picker/keyboard/screen-reader and unreliable-network tests.
- Resolve the separate dues/provider decision before any financial changes; do not activate real collection or biometric features here.
- Obtain explicit approval before DNS changes, merge, deployment, publication or public launch. None is inferred from this implementation or a local Approved status.

Exact final commits, changed paths, actual test logs and source packages are supplied in the external review handoff. No production launch readiness is claimed.

Final dependency audits report zero advisories in both Next.js projects. The public website was patched from Next 16.4.3 to 16.4.6, with the matching ESLint configuration and compatible lockfile remediation after eight moderate advisories were confirmed. All website checks were rerun; PHARMAIDEIA dependencies were unchanged. Final test counts are in TEST_RESULTS.json and the external handoff logs.
