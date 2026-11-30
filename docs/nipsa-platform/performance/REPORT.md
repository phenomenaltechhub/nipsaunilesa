# PHARMAIDEIA capacity and recovery review

30 November 2026. The controlled student backend served 2,000 distinct authenticated sessions from a database containing 5,006 synthetic accounts. It handled waves of 500 requests and a synchronized spike of 1,000 Community checks. All 500 assessment results and 32 verified dues receipts in the first run survived an encrypted backup and restore. Cold password verification and single-process CBT latency are the main constraints observed. Production capacity remains unverified.

## Workload and measured results

The table gives end-to-end HTTP latency in milliseconds. Each wave used real access checks and database operations. The driver ran in the same Node 24.19.0 process as the loopback service on Linux x86-64, with a four-CPU quota and 32 GiB container memory limit. Peak combined process memory was 478 MiB. Incoming concurrency counts include requests waiting for the Node event loop. The numbers include client overhead and exclude internet and TLS latency.

| Workload in the first run | Requests | Peak in flight | Requests/s | Median | p95 | p99 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Mixed authenticated reads across 2,000 sessions | 2,000 | 500 | 962 | 388 | 571 | 656 |
| Synchronized Community change checks | 1,000 | 1,000 | 686 | 495 | 1,384 | 1,413 |
| Assigned CBT entry, save, replay, heartbeat, submit and repeat | 3,500 | 500 | 729 | 541 | 1,180 | 1,182 |
| Duplicate payment initiations, webhooks and receipt read | 129 | 64 | 883 | 46 | 88 | 88 |
| Mixed reads for 180 seconds, 500 sessions on a ten-second cadence | 9,500 | 500 | 52.6 | 278 | 455 | 479 |

The first CBT run used one reviewed synthetic question per student. The harness checked every decrypted score and the count of committed answer writes. Each second final submission received the expected conflict. Payment initialization and signed webhook delivery were each repeated for every order. Assertions covered the number of provider initializations, ledger rows, paid audit entries, webhook records and dues receipts. The restore check reopened a fresh database, checked SQLite integrity, foreign keys and audit continuity, and compared counts and the final audit hash. Only aggregate output is retained. [First run](benchmark.json)

The second run used 20 approved synthetic questions per attempt. All 500 submissions scored 40/40 after saving and retrying 10,000 answer selections. The CBT phase made 3,500 requests in 5.99 seconds, with p95 of 1,733 ms and p99 of 2,172 ms. The synchronized 1,000-poll spike had p95 of 617 ms. The five-minute sustained phase served 15,500 requests at p95 of 542 ms. Peak combined RSS reached 621 MiB across the run, including fixture setup and backup. The restored database again contained exactly 500 results and 32 dues receipts. Each student submitted all selections in one autosave batch, so this run does not measure twenty separately timed saves. [Twenty-question run](benchmark-20q.json)

A separate burst used real password hashes and 12 independent synthetic accounts. Two logins completed on the first wave. Ten received a retryable busy response, and all ten succeeded on paced retry. The burst took 411 ms and all 12 completed in 4,336 ms. Overload created zero failed-password entries. The larger workload seeded authenticated sessions through the session service. It measures returning students. The distinct session count provides a workload proxy for 2,000 daily active users. [Login run](login-benchmark.json)

## Engineering changes

| Area | Bottleneck or failure | Implemented behavior |
| --- | --- | --- |
| Database and sessions | Recompiling frequent queries, scanning rate rows per request and sharing anonymous budgets across a campus network | Reuse statements on one private WAL connection. Read current accounts, roles and sessions on each protected operation. Apply both member quotas in one transaction. Index assignment, session, notice and maintenance lookups. Delete expired rate rows in bounded batches. |
| Authentication | Password bursts competed for memory and charged the compute budget even when no hashing slot was available | Check the two-job scrypt limit before consuming the 60/minute compute budget. Anonymous, partial and invalid sessions retain the 300/minute peer and 1,000/minute global budgets. Verified active members have 180/minute per account and 12,000/minute collectively. Endpoint-specific limits, MFA, revocation and progressive password restrictions still apply. |
| CBT | Each student request could settle other students' attempts. Repeated decryptions and full response bodies consumed CPU and bandwidth | Scope foreground maintenance to the student. Keep a bounded background sweep. Batch question lookup for autosaves. Accept an optional compact acknowledgement and a conditional heartbeat after authorization. Replaying an older accepted write after further changes returns the current full state. Results and audit updates commit together. |
| Payments and registration | Retries could create multiple order references. A stale status or a partial webhook commit could produce inconsistent outcomes | Reserve a per-actor purchase UUID durably before calling the provider. Coalesce concurrent verification of one reference. Verify amount, currency, reference, provider ID and test domain. Commit state, audit and event receipt together. Delay acknowledgement when success is ahead of provider verification. Derive one dues receipt per verified dues order from the original ledger. Preserve financial holds and the independent account approval step. |
| Community and notices | Per-message queries and duplicate delivery writes added work to common reads | Group reactions for one keyset page and reuse sender lookups only within that request. A notice feed writes a receipt only for a new revision. Existing scope, preference and correction checks still govern delivery. |
| Mobile delivery | Synchronized polling and repeated full exam payloads used bandwidth. Static requests buffered complete files | Spread poll times, pause while hidden or offline, and back off after failures. Skip unchanged CBT content and avoid rebuilding the question controls on heartbeat. Stream files with backpressure and support media range requests. Protected JSON and UI stay private. Unsaved answers stay in memory. |
| Monitoring and recovery | Request failures alone gave limited visibility into saturation | Emit minute aggregates for completed, throttled, aborted, slow and unavailable responses, in-flight requests, event-loop p99 and RSS. Aggregate events omit URLs, bodies, tokens and student identifiers. Check the audit chain with a streaming iterator. Recheck migration state under the write lock at startup. |

### API and operational details

- A payment client should create one UUID for each intended purchase and reuse it until the outcome is known. An uncertain initialization returns its existing reference on retry. Reconcile that reference before starting another purchase. Existing callers that omit a UUID can reopen their current unsettled package. A stable UUID is necessary to distinguish a delayed retry after settlement from a new purchase.
- The paginated `GET /api/v1/admin/payments/dues-receipts` requires an authenticated administrator with recent MFA. Use the returned `nextCursor` as `after`. Pages contain up to 100 receipt records, keyed by order ID. Re-read the ledger when reconciling holds. Its UUID ordering supports paging through existing records. Incremental change consumers need a separate versioned change contract. A receipt conveys financial status. Account activation still requires verified identity and approval.
- `PATCH /api/v1/cbt/attempts/:id/answers` accepts `compact: true` with the existing revision and write UUID. Reuse that UUID with the same edits when an acknowledgement is lost. `GET /api/v1/cbt/attempts/:id?knownRevision=n` can return the authenticated current status, server time, deadline and revision alone. The full response remains available to existing clients. Closing the browser before a save is acknowledged can lose local edits.
- The in-process five-second sweep handles overdue attempts and scheduled notices. A foreground request still enforces its own server deadline. Observe the `HTTP_INTERVAL` and `MAINTENANCE_UNAVAILABLE` events and exercise restart catch-up before running a scheduled assessment. The HTTP counters reset on process restart. Production aggregation and alerts require a private collector.

## Architecture, hosting and integration

Keep the existing private Node/SQLite service in controlled development. A pool of additional synchronous SQLite writers on one disk would still contend for the same write lock. The observed CBT burst had 1,137 ms p99 event-loop delay across the co-located driver and server. Password admission allows only two scrypt jobs at a time. Both constraints matter for classes signing in and submitting together. Benchmark the actual host before choosing to stagger entry, isolate hashing/scoring workers, or adopt a managed transactional database.

GitHub Pages serves the public static site. It cannot host this persistent service. Smartweb plan compatibility, pricing, storage durability, CPU throttling, file-descriptor limits and network quotas remain unverified. A candidate needs a supervised Node 24.19+ process, a private persistent volume with reliable SQLite locking and fsync, HTTPS with a trusted origin, private keys, retention and off-host encrypted backups. Verify provider sandbox connectivity, signed retries, approved mail delivery and protected file scanning separately. The existing backup currently reads the complete snapshot into memory for encryption. Measure backup memory, pause time and restore time with the expected retained database size. [Hosting decision and evidence](../m7/ARCHITECTURE_DECISION.md)

This change is based on student branch `aacd56bebb83377b9b715dee2d299b2f13909710`. Downstream M8/M9 uses migrations 006–010. Migration 011 applied in both SQL orders against the schema at `50342e3484d98c1684fbeb1f59391510270017c6`. Both retained eight capacity indexes, the receipt view and valid foreign keys. That check covered schema compatibility only. During the later code integration, reconcile shared HTTP routing, account/session bootstrap, Community projections and notifications with downstream references, moderation, membership, edit policy and trial controls. Repeat the downstream branch's full functional suite before promotion. The Editorial workstream can retain its own publishing permissions and integration contract. Do not import its users, content or credentials into this workload. [Platform integration contracts](../INTEGRATION_CONTRACTS.md)

## Reproduction

Run from the repository root with Node 24.19+ and the locked dependencies. The capacity drivers create private temporary databases and bind their own loopback service. Every assessment, account, provider response and signature is synthetic. No target URL, institutional data or provider credential is required.

```sh
npm ci
npm test
npm run lint
npx --no-install tsc --noEmit
npm run check:pwa
npm run check:secrets
npm audit
npm run build
npm run check:export
node backend/testing/login-capacity.mjs
node backend/testing/capacity.mjs 180 1
node backend/testing/capacity.mjs 300 20
PHARMAIDEIA_REVIEW_DIR=/tmp/pharmaideia-browser-review npm run test:m7:workflows
```

Run benchmarks independently of builds and browser suites. The first argument controls endurance seconds (10–3,600) and the second controls synthetic question count (1–25). Per-phase percentiles use all response times, including expected duplicate-submission conflicts. The harness fails on unexpected responses, mismatched scores, extra writes, missing transactions or a failed restore. Browser workflows require the project's Playwright-capable environment and Chromium at `/usr/bin/chromium`.

## Regression evidence

The final test suite passed 198/198 with zero skips, including simultaneous activation confirmations for one eligible account. Exactly one confirmation consumed the proofs. The account remained pending administrator approval. The credential heuristic scanned 457 tracked and new text files with no matches. The locked dependency installation, ESLint, TypeScript, production build and export checker completed successfully. The export contained 35 HTML documents, 72 referenced local assets and 65 valid JSON-LD blocks. The dependency audit returned zero advisories for this branch's lockfile. The PWA checker verified 46 public shell assets totaling 199,959 bytes, including 79,967 bytes of JavaScript. Authenticated modules are delivered separately.

Chromium exercised mobile CBT entry, answer saving, submission, administrator review and result release. It also verified resource publication, cross-client Community messages and notices, and clearing the private workspace when offline. Across six 390 px and 1440 px workflow captures, axe reported zero violations and the overflow assertions passed. One Community message contrast check was inconclusive because axe could not determine the background behind overlapping elements. Physical Android hardware, assistive technology and mobile-carrier performance remain untested.

## Production acceptance still required

1. Repeat the waves from a separate load-generator machine over trusted TLS to the candidate host. Measure server and client CPU, memory, disk-write latency, event-loop delay, limits and recovery independently. Agree acceptable p95/p99 interaction times and an error budget before sign-off.
2. Run a full assessment period and a multi-hour mixed read/write soak using representative exam/notification/chat sizes. Include simultaneous deadline expiry, a mass cold-login period, realistic autosave spacing, and a supervised restart while writes are active. Verify counts, final scores and replay handling after recovery.
3. Verify low-memory Android devices and lossy mobile connections, especially submit/reconnect behavior and camera-independent accessibility. Check live provider sandbox retries, off-host restoration, financial retention, access controls and alert delivery with approved operators. Keep public activation and payment processing gated.
