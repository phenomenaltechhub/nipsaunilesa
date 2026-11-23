# Cloudflare preparation and Phase 1 review — 23 November 2026

No deployment, push, merge, domain change, hosting purchase or live payment took place. The current public website remains outside this local change. Three independently built static artifacts are ready for owner review; **no online preview URL is available**. Cloudflare project creation, account/plan inspection, Git authorization, Access enforcement and remote TLS could not be tested: this environment has no Cloudflare account ID, credentials, CLI authorization or connected Cloudflare tool. Account/project names below are proposed, not reserved.

## Preserved repositories

| Application | Starting commit | Local Phase 1 branch | Preview output |
|---|---|---|---|
| Public website | `5611795` | `phase1/website-cloudflare` | `.cloudflare-preview/` from Next static `out/` |
| Independent Editorial | `f8a2e9e` | `phase1/editorial-cloudflare` | `.cloudflare-preview/` from `dist/` |
| PHARMAIDEIA | `a2dd2f0` | `phase1/registry-and-cloudflare` | `.cloudflare-preview/` from the PWA public-shell allowlist and worker entrypoint |

The website and PHARMAIDEIA are separate checked-out Git worktrees with different branches of `phenomenaltechhub/nipsaunilesa`. Their application trees and deployments remain independent. Editorial has its own Git repository and a non-GitHub origin; an approved GitHub/GitLab mirror or owner-run Direct Upload is an external prerequisite. Source and Git history are included separately in the handoff. The existing GitHub Pages workflow was preserved. Protected M7/M8 hashes are checked against the previous 124-file manifest; current results are in the test evidence.

| Proposed project | Build command | Planned eventual origin |
|---|---|---|
| `nipsa-website-phase1` | `npm run build:preview` | `https://nipsaunilesa.com.ng` |
| `nipsa-editorial-phase1` | `npm run build:preview` | `https://editorial.nipsaunilesa.com.ng` |
| `nipsa-pharmaideia-phase1` | `npm run build:preview` | `https://app.nipsaunilesa.com.ng` |

No custom domains are attached. All projects require Node 24 for preparation, with `npm ci` where a lockfile exists. Editorial uses only its buildless Node scripts. Existing dependency manifests/lockfiles remain authoritative; no new dependencies were installed. All preview output directories are `.cloudflare-preview`. `wrangler.jsonc` contains only the project name, output and compatibility date; it contains no backend, database, storage binding, secret or custom-domain route.

## Local build and review

```sh
npm ci
npm run build:preview
npm run test:preview
node scripts/preview-cloudflare.mjs
```

Editorial does not require `npm ci` because it has no runtime/package dependencies or lockfile. The local server prints a loopback URL and applies the preview headers/HTML routes for verification. It is not an Access/CDN emulator. Stop it with Ctrl+C. Generated output is ignored by Git; `.cloudflare-preview-manifest.json` records every exported file's length and SHA-256, source commit and whether tracked changes existed at build time.

The website remains `output: 'export'`; preview builds add a clear notice, noindex metadata/robots/response headers and disable the existing Google Analytics scripts. Canonical links continue to identify the **existing official public origin**, not the preview. Default production builds retain their existing metadata/analytics behavior. Source content, approved identities, static feeds and protected routes are preserved. Clean HTML routes use Pages' static handling; a genuine `404.html` prevents an automatic SPA fallback for missing API/private routes. The packages omit CNAME, source maps, databases, backend code, private directories and credentials. Tests read back and hash all packaged files.

PHARMAIDEIA exports the existing public PWA, never the full Next/Node repository. Approved logos, relative manifest identity/start URL/scope, source files and 46-asset offline policy are preserved. The worker entrypoint is also included. Preview-only copies add the notice style to the cached stylesheet and derive a cache revision from exported public bytes so an updated release uses the existing update/reload controls; protected source files are unchanged. Static stylesheet/image links in the preview copy use anonymous CORS mode so they satisfy the existing worker’s credential-safe request filter offline. A notice explains that the static preview has no account backend. No backend bridge or account credentials are embedded. Public-shell responses use `no-cache` so the existing worker can validate and cache them; Editorial/website responses use `private, no-store`. The public shell contains no student records. Cloudflare Access credential handling may prevent the existing credential-free worker precache on a remote restricted preview; **online installation/offline/update behavior must be tested after Access is configured**. Never relax Access to hide that result. Local offline reload is separately tested.

All previews deny framing, executable objects, camera/microphone/payment/geolocation and unsafe evaluation. Website headers retain only its existing font/map providers where needed. Inline scripts/styles required by the existing static Next/Editorial architectures remain allowed; this is not a claim of a nonce-based CSP. Editorial source imports retain their existing inert/sandboxed handling. Client-side Mode A data stays on the tester's browser/origin and does not become shared storage. Use fresh browser profiles with synthetic data, then export any wanted test work and clear site data at cleanup. Access logout does not erase IndexedDB or previously cached public shell files.

## Owner actions before any upload

1. Authenticate the intended Cloudflare account and inspect its actual plan, Access seat limits, build/storage limits and billing. Do not assume domain/subdomain ownership provides backend hosting.
2. Confirm project names are unused. Connect only the approved repository scope through Cloudflare's Git integration. Editorial's current non-GitHub origin requires an approved mirror or Direct Upload decision; do not paste its remote URL into a GitHub configuration.
3. Use `deploy/cloudflare-project.template.json` as the proposed Git project configuration. Resolve placeholders, choose the actual repo and verify the current API/dashboard schema. Disable automatic production deployments, use the reserved `preview-production-disabled` production branch and allow only the named Phase 1 preview branch. Do not select or merge `main`. No source branch was pushed in this task.
4. **Before uploading application bytes**, protect both `PROJECT.pages.dev` and `*.PROJECT.pages.dev`. Use the deny-by-default checklist in `deploy/cloudflare-access-checklist.json`; its empty allowlist intentionally permits nobody. Configure only owner-approved tester identities, short sessions and identity-provider MFA. Do not use Everyone, Bypass or a shared public password.
5. Cloudflare's standard preview Access switch covers preview hostnames, not automatically the bare project hostname. Follow its documented two-application procedure: configure the generated Access application for the bare hostname, then enable preview protection again and verify both applications. Add no production custom domain during this phase. See [Cloudflare's Access instructions](https://developers.cloudflare.com/pages/platform/known-issues/#enable-access-on-your-pagesdev-domain).
6. Confirm these controls before the first preview upload. If policy setup requires an initial deployment, use an empty denial-only placeholder, protect it, verify it, then upload the application. Do not leave an unprotected first application deployment available. Grant project deployment permissions only to the approved operator/CI.
7. After approval to push/upload, build each project from its own isolated branch. Read back its published manifest-equivalent assets and compare SHA-256. Record actual deployment/hash/branch aliases; the proposed names here are not accessible links.
8. In a fresh unauthenticated context, verify the root hostname, branch alias, deployment-hash hostname, direct JavaScript/assets, robots, static feeds and downloads all require Access or deny access. Test approved tester sign-in, wrong account, expiry, logout/revocation and forbidden API routes. Record actual response codes and redirects. Local tests cannot establish these controls.
9. Re-run mobile/light/dark/PWA/backend tests on those actual origins before sharing links. Remove tester policies and test accounts after review. Keep previous backups and the live GHP site intact.

The project API's branch controls are documented at [Cloudflare project creation](https://developers.cloudflare.com/api/resources/pages/subresources/projects/methods/create/); preview behavior is described in [Preview deployments](https://developers.cloudflare.com/pages/configuration/preview-deployments/). Files marked `template`/`checklist` are preparation aids, not evidence that provider resources exist. There is no automated deployment command in the package.

## Backend options and unresolved infrastructure

| Option | Fit for this implementation | Remaining requirements / costs |
|---|---|---|
| Existing authorized Node host | Closest fit: Node 24, `node:sqlite`, private durable disk, supervised long-running HTTP process, maintenance timers, same-origin authenticated UI and encrypted backups | Actual hosting package/runtime/process/disk/SSL/backup/egress capabilities and cost are unavailable. Obtain the provider's current limits before selecting/upgrading anything. |
| Separate approved Node test host | Can run the disposable backend with private keys and synthetic SQLite, behind a tester allowlist | Requires owner-approved persistent environment, TLS, exact-origin routing, private storage and key delivery. No public preview backend was provisioned. Reuse existing capacity first. |
| Cloudflare Pages static only | Suitable for the three prepared frontends; cannot by itself supply the existing persistent account service | No real backend login, registry delivery, database or publication is claimed on Pages. |
| Workers + D1 / Durable Objects + object storage | Possible separate migration project; not a drop-in change to this synchronous SQLite/transaction/filesystem/process architecture | D1 adapters, atomic claims/audit, backup encryption/restore, authentication, timers, uploads and realtime delivery need redesign and repeat security/performance tests. Check CPU/memory/request/storage/Access limits and actual plan pricing before approval. No migration implemented. |

As checked in current official documentation, Pages Free has 500 builds/month, one concurrent build and a 20-minute build timeout; assets are capped at 25 MiB and Free sites at 20,000 files ([limits](https://developers.cloudflare.com/pages/platform/limits/)). The generated packages fit the file-count/per-file limits. These facts do not verify the owner's plan, guarantee free backend compute or authorize a purchase. Workers implements a subset of Node APIs and some modules are stubs; its filesystem is not a persistent server disk ([Node compatibility](https://developers.cloudflare.com/workers/runtime-apis/nodejs/)). D1 introduces its own persistence/transaction/restore limits ([D1 limits](https://developers.cloudflare.com/d1/platform/limits/)). The current Node/SQLite backend remains separate and unchanged in runtime architecture.

The existing backend has host-only HttpOnly/SameSite=Strict cookies, exact Origin/CSRF validation, privileged MFA, account revocation, append-only authenticated audits, durable SQLite content references and encrypted backup tools. It does not trust sibling-subdomain privileges. It still refuses production activation and non-synthetic account data. The registry extension adds no relaxed CORS or frontend security simulation. A new remote test origin/reverse proxy requires separate reviewed configuration; do not point the static PWA at the public production origin or invent an online API URL.

## Production-domain migration plan — pending owner approval

Keep GHP serving `nipsaunilesa.com.ng` throughout preparation. First complete isolated preview/access/backend testing and obtain an approved hosting/DNS plan. Export existing DNS records, GHP settings, site artifacts and certificates/TTL information; verify the registrar/authoritative DNS account and origin capabilities without changing them. Prepare separate website/PHARMAIDEIA/Editorial origin/session/identity settings and rollback artifacts. Confirm PWA origin migration consequences: installs, service workers, sessions and browser-local Editorial files do not migrate automatically between origins; require explicit export/import or reinstall guidance.

Only after owner sign-off, schedule a controlled cutover, validate TLS and all approved paths/feeds/redirects, then change only the authorized DNS/hosting settings. Monitor availability, forms, search/share metadata, Access, PWA updates and cache behavior. Roll back the exact prior DNS/GHP configuration if acceptance gates fail; retain GHP and old backups during the agreed rollback window. This task performed none of those production changes.

## Verification classification

Implemented/local verification: static builds and byte manifests; noindex/isolation/404 checks; synthetic registry lifecycle and disposable accounts; existing backend/unit/security suites; browser/mobile/accessibility checks listed in the evidence.

Blocked externally: actual Cloudflare account/Git authorization/Access/remote deployments, hosting capability audit, online backend persistence/TLS/revocation, real mail/identity verification and physical-device testing. Awaiting owner decision: tester allowlist, hosting choice, Editorial Git mirror vs Direct Upload, production retention/appeals procedure and unresolved financial policy. Not implemented/activated: real registrations/payments, live Editorial Mode B publishing/shared storage, production DNS/cutover and deferred Campus Stage 2 directions/biometrics. Existing templates and honest Coming Soon states remain.
