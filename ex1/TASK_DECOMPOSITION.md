# Exercise 1 — TASK_DECOMPOSITION

Source: ../task.md. This file is created before implementation. Tasks remain unchecked until their acceptance checks actually pass. Missing external configuration is recorded as BLOCKED; no results or commit hashes are invented.

LAB 6 — TASK_DECOMPOSITION.md (Exercises only)
Source: Lab 6 Web.pdf, 46 PDF pages. Primary exercise specifications: pp.7–8, 10–11, 13–16. Supporting code contracts: pp.23–27; governance and verification: pp.3–6, 18, 28–29, 33–34. All page references are PDF page numbers.
Agent execution contract
- Inspect the existing repository, Git status/history, package manifests, lockfiles, existing Lab 5 features, environment configuration and nearest AGENTS.md before modifying anything. Preserve existing working functionality and user changes. Adapt suggested paths to the actual repository; do not rebuild the repo unnecessarily.
- Scope: Exercises 0.1–3.2 only. Use Sprint 1–3 contracts to verify overlapping exercise functionality, but do not implement separate sprint-only features, homework, bonus homework or S3T Pulse. Do not add Sentry, Man Dan FC tracker, PostgreSQL, offline queue or remote PR reviewer solely for this exercise plan.
- Execute tasks in order within each exercise; dependent tasks must wait for prerequisites. One meaningful atomic Git commit per checked task, with the proposed message (adjust only to reflect actual work). Inspect diff, run relevant checks, stage only related files, commit, record actual hash. No empty commits, fake history, backdating, or unrelated formatting. If a feature already exists, verify it and only commit genuine improvements; mark verified-existing rather than fabricate a commit. The planned count is a target, not a claim that commits already exist.
- Each numbered Exercise group (0–3) has more than 10 planned atomic commits. Sub-exercises are not artificially padded. Exercise 3.2 is knowledge/defense preparation, not a new app feature. The PDF does not prescribe a numerical per-exercise commit minimum; this is the user's planning preference.
- Establish a baseline with available scripts. Add regression tests alongside changes where practical; final dedicated test commits should add distinct coverage. Never mark a test passed unless actually run. On external blockers, record exact missing configuration and continue independent tasks. Do not claim real cloud, OAuth, MCP or CI success from mocks.
- Use React 19, strict TypeScript, Zod v4, Firebase modular v10+, Express 5, Mongoose 8, modern CSS, MCP v2 as specified. Verify installed package APIs and compatible releases from official docs/package metadata before implementation; slide snippets may be pseudocode or inconsistent. Never invent imports or silently downgrade. Pin working versions and document deviations; block incompatible requirements explicitly.
- Keep .env and credentials out of Git, logs and client bundles; only public Vite config uses VITE_*. Use placeholder .env.example. Never commit real secrets even for tests; use synthetic fixtures in temporary directories. If secrets already exist in history, report rotation/history remediation needed; do not rewrite history without permission.
- Maintain root AGENTS.md and AI_FAILURE_AUDIT.md (pp.6,18,29,33). Log actual AI failures as they happen: date, exact prompt/context, faulty snippet (redact secrets), root cause, verified fix, remediation commit hash and test result. If none encountered, state that honestly. Do not fabricate failures.
- No screenshots, screenshot evidence folders, evidence report, recordings or visual proof artifacts. Automated Playwright tests, MCP textual accessibility snapshots, test output and mandatory AI failure journal remain in scope. The student handles screenshot capture and live defense.
- Before committing, run the available relevant typecheck/lint/test scripts and git diff --check; once CI scripts exist use all applicable checks. Mark task complete only after implementation and acceptance checks; use BLOCKED with reason for missing external services.
Contract decisions and ambiguities
1. Exercise 2.2 p.14 specifies stopWhen: isStepCount(20); Sprint 3 p.27, audit p.29 and rubric p.33 specify 15. Implement a configurable hard ceiling of 20, exercise profile 20, default evaluated profile 15; test both. No unbounded execution. Validate actual SDK predicate spelling and approval API; preserve behavior and document mapping if SDK uses a different name.
2. Exercise 1.2 p.11 specifies presigned expiry <=300 seconds; p.25 uses 120 seconds. Choose 120. The one-hour Cloudinary sample p.30 belongs to homework and is not the exercise contract.
3. Exercise 0.2 requires native browser FormData where multipart is used; presigned R2/S3 PUT requires raw File/Blob, not FormData. Select R2/S3 as the default storage path unless existing repo already uses a compliant provider. No manually set multipart boundary.
4. Multer heading p.11 mentions v2.5; body and rubric specify >=2.3.0. Verify actual available patched release, prefer compatible >=2.3.0 (v2.5 if available); report unavailable version rather than fabricate. Multer is only for bounded small avatar proxy, never main media upload. Synchronous fileFilter checks metadata; inspect actual buffer magic bytes after bounded memory parsing and before persistence, since fileFilter alone cannot inspect unavailable bytes.
5. p.11/p.33 call for compound indexing, p.25 shows single-field createdAt index. Keep descending createdAt index and add a justified compound index (authorUid, createdAt) for author-filtered feed queries if needed; verify with query plan, not unsupported latency claims.
6. Exercise 2.1 p.13 mandates input/output schemas and p.17/p.28 structuredContent; p.26 sample omits outputSchema. Implement complete schemas and structured output. Use stdio plus local Streamable HTTP for Exercise 2.2 Gemini connection; validate origin and loopback binding.
7. Exercise 3.2 p.16 provides six career competencies, not a code deliverable. Prepare concise study notes for the student only, based on the slide; do not present slide statistics as independently verified or build career/portfolio features.
8. Supporting contracts use alternate names useSocialFeed / usePusherDelta, MediaUpload / ImageUpload. Reuse one implementation with consistent naming, not duplicated hooks or sockets.
Exercise 1 — Direct storage and backend security (14 planned commits)
Exercise 1.1 — Replacing legacy GridFS with presigned storage (p.10; pp.24–25)
- [x] EX1.1-01 — refactor(ex1): remove legacy media storage paths
  - Audit GridFS dependencies/imports, local-file media routes, dead Heroku endpoints and duplicate Mongo connections. Replace obsolete upload entry with a migration-safe direct-upload boundary; preserve existing metadata, do not delete stored data.
  - Accept: no forbidden active dependencies or endpoints; existing non-media routes work; legacy data limitations documented.
- [x] EX1.1-02 — feat(ex1): configure server-only object storage client
  - Configure R2/S3 client using server env endpoint, bucket, credentials, CDN base URL and region; placeholders only in env example. For existing Cloudinary use signed provider adapter. Configure exact permitted app origin for bucket CORS in setup notes.
  - Accept: missing env fails safely; client bundle has no signing secret; storage adapter is testable without cloud.
- [x] EX1.1-03 — feat(ex1): implement typed client signing request
  - Build MediaUpload service requesting POST /api/v2/media/sign with MIME and size JSON, Firebase Bearer token. Validate response uploadUrl/publicUrl, check response.ok and handle 400/401/500; no undefined token.
  - Accept: valid request shape; unauthenticated or malformed response blocks binary upload.
- [x] EX1.1-04 — feat(ex1): validate media file selection and accessibility
  - Label file input via useId, accept JPEG/PNG/WebP only; enforce positive size <=510241024 and MIME allowlist before signing. Provide errors and disabled state while uploading.
  - Accept: boundary size accepted, oversized/empty/unsupported files blocked, keyboard/label works.
- [x] EX1.1-05 — feat(ex1): upload binary directly to signed storage
  - Use raw File/Blob PUT with exact signed Content-Type for R2/S3, or native FormData for signed Cloudinary. Use XHR if real progress needed; accessible progress state, abort on cancellation, response status check, reset loading in finally.
  - Accept: binary goes directly to storage, never Express/Mongo; failures do not report success or persist a post; progress reflects actual transfer, not timers.
- [x] EX1.1-06 — feat(ex1): persist metadata only after successful upload
  - After storage success, authenticated JSON POST /api/v2/posts with caption and server-issued CDN pointer; derive identity server-side. Validate server response, merge canonical post by _id, coordinate with Pusher delta. Do not introduce bonus offline/idempotency machinery.
  - Accept: no binary in post payload; failed PUT never triggers POST; failed POST is surfaced; duplicate broadcast does not duplicate UI. Integration depends on EX1.2 backend tasks.
Exercise 1.2 — Express 5 Signing API & Multer security (p.11; p.25; p.33)
- [x] EX1.2-01 — refactor(ex1): modernize Express and Mongoose async pipeline
  - Align Express 5/Mongoose 8; use one shared connection, remove error-first callbacks and obsolete flags; centralized error middleware maps validation errors to 400, unexpected errors to sanitized 500. Use native async rejection propagation.
  - Accept: no legacy callbacks/flags, rejected route promises reach middleware, no unhandled rejection.
- [x] EX1.2-02 — feat(ex1): enforce Firebase Bearer authentication
  - Reuse or implement verifyFirebaseToken using Firebase Admin verifyIdToken; type req.user; derive identity from verified claims, never trust submitted authorUid. Protect signing and post writes.
  - Accept: missing/malformed/invalid tokens return 401 before side effects; valid token reaches route; admin secrets server-only.
- [x] EX1.2-03 — feat(ex1): define indexed Mongoose post schema
  - authorUid, username, caption, mediaUrl required, timestamps:true; descending createdAt index and relevant compound author/date index. GET /api/v2/posts sorted newest first, lean, limit 20 per p.25.
  - Accept: schema rejects missing required fields; timestamps/index definitions present; query returns at most 20 in correct order.
- [x] EX1.2-04 — feat(ex1): issue scoped short-lived media signatures
  - POST /api/v2/media/sign guarded by token; Zod strict MIME enum and positive integer size <=5MB; unique server-generated object key scoped to uid; bind ContentType, expiry 120s; response {uploadUrl, publicUrl}. Use server-side signature metadata/ownership and verify actual object existence/size/type before post persistence where provider supports it; never rely on declared size alone.
  - Accept: invalid MIME/size 400; unauthenticated 401; no arbitrary key/bucket override; no secret in response; signature expires within 300s.
- [x] EX1.2-05 — feat(ex1): secure post metadata creation endpoint
  - Authenticate POST /api/v2/posts, validate caption and CDN URL issued for current uid, reject arbitrary external URL or mismatched upload; persist only metadata, canonical identity and timestamps. Reuse existing change stream/Pusher publisher if available; emit canonical inserted event once, not duplicate direct+stream events.
  - Accept: valid post saved, unauthorized/invalid request writes nothing; feed response matches PostSchema. If realtime backend absent, implement minimal publisher required by EX0.2 integration, not a separate sprint.
- [x] EX1.2-06 — fix(ex1): enforce patched Multer and bounded avatar parsing
  - Verify patched Multer >=2.3.0 availability; use memoryStorage only for small avatar path, limits.fileSize <=5MB and bounded parts/files; synchronous fileFilter MIME allowlist, map size/type failures to clear HTTP errors. No main-media proxy route.
  - Accept: oversized multipart rejected, malformed input safely handled, no disk write or unbounded buffering, dependency lockfile reflects verified version.
- [x] EX1.2-07 — feat(ex1): validate actual image magic bytes
  - Check bounded avatar buffer for JPEG/PNG/WebP signatures and MIME agreement before storage; reject spoofed extension/header, truncated or unknown file. For direct media use provider metadata/verification without routing large binaries through Node.
  - Accept: valid image fixtures pass; disguised executable/text and mismatched bytes fail; rejected files never persist.
- [x] EX1.2-08 — test(ex1): cover signing upload and ingestion security
  - Test 401, invalid MIME, 5MB edge, expiry, scoped keys, forged CDN pointer, failed direct upload, metadata-only persistence, malformed multipart and magic bytes; run real storage integration only if credentials available. Verify production client bundle contains no server-only credential values.
  - Accept: automated tests pass; explicitly record real-provider tests as blocked if unavailable; no fabricated cloud URL or success.
Dependency / execution order
1. Baseline inspection; establish minimal AGENTS.md and audit journal if missing (can move EX3.1-01/11 setup forward, do not count twice).
2. EX0.1 -> EX0.2. Start EX1.1-01/02/03/04/05; execute EX1.2 backend tasks before full live integration of EX1.1-06. Keep frontend unit fixtures separate from actual cloud verification.
3. EX2.1 -> EX2.2; use actual local feed route for QA. Do not start model-dependent integration before transport and safety checks.
4. EX3.1 -> EX3.2. Earlier tests may establish minimal runner before final CI consolidation. Commit ordering may follow actual dependency order rather than numerical order, retaining IDs.
Traceability and final acceptance
PDF requirement	Task coverage
p.7 createRoot, strict TS, Zod, auth subscription, dialog, labels, submit, env	EX0.1-01–08
p.8 native FormData, postDat, stable key, semantic action, delta and cleanup	EX0.2-01–06
p.10 signed request/direct binary/metadata persistence	EX1.1-01–06, EX1.2-04–05
p.11 async backend/schema/index/expiry/Multer/bytes	EX1.2-01–08
p.13 MCP v2 schemas, stdio, HTTP Origin, error frames	EX2.1-01–08
p.14 ToolLoopAgent 20, approval, Gemini, Playwright/DevTools MCP, self-healing	EX2.2-01–07
p.15 root/nested AGENTS, typecheck, lint, Vitest, Playwright CI	EX3.1-01–10
p.16 six career competencies	EX3.2-01
pp.18,29 AI failure audit	All tasks + EX3.1-11
pp.23–27 supporting code contracts	EX0–3 integration and contract decisions
p.33 security penalties and relevant quality gates	All tasks; final secret/legacy scan and CI checks


Final review: verify actual new commits by Exercise group; check clean working tree except user-owned changes, run relevant full CI suite, scan active code/lockfiles/bundle for legacy dependencies and leaked secrets, test keyboard navigation and measure Lighthouse accessibility if possible (rubric >=95; do not claim full WCAG compliance from Lighthouse alone). Report pass/fail/blocked and actual commit IDs in final agent response; no evidence screenshots. Sentry and deployment are homework scope, not required implementation here.
Out of scope — notify student, do not execute
- Sprints 1–3 pp.9,12,17: separate integrated in-class deliverables; overlapping code contracts used only to satisfy Exercises.
- Homework 1–3 pp.19–21; matching pp.30–32 are labeled Homework 4–6 in the deck (numbering inconsistency; do not interpret as three extra exercises).
- Bonus Homework A1 p.36: useOptimistic/clientRequestId, idempotency, IndexedDB offline queue.
- Bonus Homework A2 p.37: PostgreSQL/Prisma RBAC and audit log with MongoDB; Redis optional.
- Bonus Homework A3 p.38: stateless Streamable HTTP MCP PR reviewer, preview CI and Gemini integration with human merge approval.
- Bonus Homework A4 p.39: enterprise HTTP headers, magic-byte hardening, INP batching and accessibility. Basic magic-byte validation remains required by EX1.2.
- Capstone Mini Project S3T Pulse pp.40–45: separate two-week integrated six-lab project. References p.46.
Planned commit count
Group	Sub-exercise counts	Total
EX0	0.1 = 8; 0.2 = 6	14
EX1	1.1 = 6; 1.2 = 8	14
EX2	2.1 = 8; 2.2 = 7	15
EX3	3.1 = 11; 3.2 = 1	12
Total	Eight sub-exercises	55
## Execution log

- Planning: extracted verbatim exercise tasks and shared contracts from task.md. No implementation completed.
- Baseline: initial workspace had only task.md. Student supplied Lab05_24520211 as a strictly read-only, Git-excluded reference. Read manifests and relevant auth/session/realtime/API/database sources; do not run writing commands in that directory. Planning commit: e2e5d27. Root governance and shared journal established before implementation (EX3.1-01/11 remain partial until final commands/results exist).
- Commit tracking: each completed task records its commit in a later progress update (a commit cannot contain its own hash). Git history is authoritative.

- EX1.1-01: Audited Lab5: no GridFS/Heroku paths existed to remove; local video/reel metadata is preserved read-only. New ex1 workspace reuses Lab06 auth/feed and defines metadata/signing boundary with agreed 5 MiB size. No binary proxy or duplicate Mongo connection introduced. Typecheck, shared auth/feed tests and production build passed. No legacy data deleted. Previous commit: 9750a7b. Current task commit is recorded in Git history and the next progress entry.

- EX1.1-02: AWS modular S3/R2 adapter uses server-only validated config, signed Content-Type, 120s expiry, HEAD and bounded-avatar storage methods; no signing imports in client. Strict typecheck, real local AWS signature tests with synthetic keys and production build passed. Exact-origin CORS setup documented. Real bucket/CORS/PUT verification BLOCKED pending student storage configuration. Previous commit: b9a8fb2. Current task commit is recorded in Git history and the next progress entry.

- EX1.1-03: Strict MIME/size JSON signing client obtains Firebase token, rejects missing auth and validates HTTPS upload/public response URLs. Shared status parser handles 400/401/500 before binary requests. Typecheck, all ex1 tests and production build passed, including request shape and malformed response cases. No real provider call claimed. Previous commit: ea6bc83. Current task commit is recorded in Git history and the next progress entry.

- EX1.1-04: Reusable useId-labelled FilePicker enforces JPEG/PNG/WebP and positive size up to exactly 5,242,880 bytes, exposes errors and disabled state, clears invalid selection before signing. Typecheck, all ex1 tests and build passed; boundary/zero/oversize/unsupported/label checks included. Limit follows explicit student clarification. Previous commit: 79b6f81. Current task commit is recorded in Git history and the next progress entry.

- EX1.1-05: Raw File XHR PUT uses signed Content-Type, actual progress events, HTTP failure handling and AbortSignal; accessible upload form has labelled file/caption/progress and cancellation/finally reset. Typecheck, all ex1 tests and build passed including raw body/progress/500/abort. Full pipeline waits for backend tasks before EX1.1-06. Cloud PUT remains unverified pending configuration. Previous commit: 7556081. Current task commit is recorded in Git history and the next progress entry.

- EX1.2-01: Express 5.3.0 and Mongoose 8.24.13 shared connection, bounded JSON and centralized sanitized errors implemented using Lab5 patterns. Async rejection/validation/malformed JSON tests, strict typecheck and production build passed. No obsolete flags/callbacks. SECURITY BLOCKER: npm audit reports vulnerable transitive MongoDB driver; awaiting student decision on mandated Mongoose 8 versus patched 9.13.4. No live database connection attempted. Previous commit: 2cf6b85. Current task commit is recorded in Git history and the next progress entry.

- EX1.2-02: Typed req.user derives canonical uid/name from verified claims; missing/malformed/invalid tokens return 401 before side effects. Named Admin app validates project/credential file and verifyIdToken(token,true). Upgraded Admin to audit-recommended 14.6.0; requirement has no Admin major constraint. Strict typecheck, all ex1 tests and build passed; token tests use verifier fixtures, not real login. Previous commit: ee947fe. Current task commit is recorded in Git history and the next progress entry.

## Student amendment — 2026-12-11 (takes precedence over original R2 defaults)

- Student selected Cloudinary Signed Direct Upload because R2 requires subscription activation. Replace the R2/S3 adapter and raw PUT client with Cloudinary signed POST using native browser FormData. Never use unsigned uploads.
- Keep Firebase Bearer authentication, POST /api/v2/media/sign, JPEG/PNG/WebP, agreed 5 MiB limit (5,242,880 bytes), real upload progress, metadata-only MongoDB and backend-only API Secret.
- Replace storage env placeholders with CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET in ex1/.env.example; real values belong only in ignored ex1/.env. No secret values in chat, Git or client bundles.
- Official Cloudinary signatures are valid for one hour from timestamp, unlike the original <=300s R2 requirement. Record this provider limitation honestly; enforce a separate 120s application metadata grant and never call it a 120s Cloudinary signature. Do not invent an expiry parameter or backdate timestamps.
- Do not claim a signed byte limit unsupported by the provider. Validate selection/signing size and verify actual provider bytes/format before metadata persistence; reject oversized/mismatched resources. Cloudinary preset documentation currently states no per-preset file-size limit.
- Keep Mongoose 8 as explicitly chosen by student. npm audit transitive MongoDB driver critical vulnerability remains a documented blocker for production; no silent Mongoose 9 upgrade.
- Earlier R2 implementation commits are real completed work superseded by this change; preserve history and update tests. Cloudinary migration is a meaningful additional commit, not counted as a fabricated planned task.
- EX1.2-03: Required metadata-only schema, timestamps, descending createdAt and compound author/date indexes; canonical GET newest 20 uses lean. Typecheck, unit tests, isolated real MongoDB query/order/20-limit and IXSCAN compound query-plan test, and build passed. Test DB runs on an ephemeral loopback port/temp directory and is removed; Lab5 data untouched. Mongoose8 security blocker retained by student choice. Cloudinary migration commit 1811d9e. Previous commit: 1811d9e. Current task commit is recorded in Git history and the next progress entry.

- EX1.2-04: Authenticated strict signing endpoint creates server-only random uid-scoped public IDs and real Cloudinary signatures; no arbitrary key override. Bounded single-process ownership grants expire at 120s, reject reuse and verify actual provider bytes/type with invalid-asset cleanup before persistence. Typecheck, unit/API tests and build passed. Native Cloudinary signature remains one hour as documented provider deviation; never claimed <=300s. Real provider test pending credentials. Previous commit: 28f8e7d. Current task commit is recorded in Git history and the next progress entry.

- EX1.2-05: POST derives canonical verified identity, accepts strict caption/issued Cloudinary URL only, reserves ownership grant and checks provider metadata before save; rejects forged URLs/identity and grant reuse. Publishes canonical event once via Pusher, returns saved post despite delivery error. Startup composes real providers and shared DB on loopback. Added author-filtered read query for compound index. Typecheck, unit/API tests, isolated DB tests and build passed. Cloud/OAuth/publish integration still separately unverified. Previous commit: 400bd11. Current task commit is recorded in Git history and the next progress entry.

- EX1.2-06: Verified installed Multer 2.5.0; avatar-only memory parser limits 5 MiB, one file/part, zero fields, synchronous MIME allowlist, bounded error responses and auth before parsing. Typecheck, tests for oversize/unsupported/malformed/401 without persistence, and build passed. Main media has no Express binary route. Production avatar route is installed only with byte validation in EX1.2-07. Previous commit: 573c479. Current task commit is recorded in Git history and the next progress entry.

- EX1.2-07: Bounded PNG chunk/IHDR/IDAT/IEND, JPEG frame/scan/end and WebP RIFF/chunk checks require agreement with declared MIME before avatar storage. Spoofed text/truncation/mismatch tests reject without persistence; real PNG passes actual Multer route. Typecheck, tests and build passed. These are structural byte checks, not a full image decoder; Cloudinary also processes accepted images. Authenticated Cloudinary ping passed with local credentials; real signed upload test follows. Previous commit: d0bdfed. Current task commit is recorded in Git history and the next progress entry.

- EX1.1-06: Full signed Cloudinary upload pipeline validates selection, signs with Firebase token, uploads native FormData directly, then posts only caption/issued URL with fresh token and merges canonical Post through existing deduplication. Shared App adds authenticated composer slot, no duplicate feed/socket. ex0/ex1 typechecks and tests plus ex1 build passed; failed upload never creates metadata and failed POST never reports success. Real signed upload verification follows EX1.2-08. Previous commit: cbf38ef. Current task commit is recorded in Git history and the next progress entry.

- EX1.2-08: All ex1 unit/API tests, real isolated MongoDB ordering/index-plan test, strict typecheck, build and actual local Cloudinary secret scan of bundle passed. Added JPEG/WebP fixtures and bug-first malformed-JPEG range regression; fixed controlled 400. Real signed Cloudinary FormData upload, resource bytes/type lookup and cleanup passed after correcting a byte-preservation assumption. Mongoose8 critical transitive-driver blocker retained by explicit student choice; real OAuth/Pusher delivery still not claimed. All 14 planned task commits plus meaningful Cloudinary migration exist. Previous commit: 823f176. Current task commit is recorded in Git history and the next progress entry.
