# Exercise 0 — TASK_DECOMPOSITION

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
Exercise 0 — Core upgrade and feed hygiene (14 planned commits)
Exercise 0.1 — React 19 createRoot, TS Strict & Auth Hygiene (p.7; p.23)
- [x] EX0.1-01 — chore(ex0): upgrade React runtime and root entry
  - Inspect dependencies and entry point; align react/react-dom 19 and compatible types. Replace ReactDOM.render with createRoot from react-dom/client, guard missing root, render App under StrictMode. Update lockfile.
  - Accept: app mounts, missing-root failure is explicit, no removed mount API in runtime code, production build succeeds.
- [x] EX0.1-02 — chore(ex0): enable strict TypeScript compilation
  - Configure tsconfig strict mode and Vite TS entry; migrate affected JS/JSX to TS/TSX with typed events, props and environment declarations. Avoid any, ts-ignore and disabling strict flags to conceal errors.
  - Accept: tsc --noEmit passes for migrated app; no missing runtime imports; report baseline unrelated failures separately.
- [x] EX0.1-03 — feat(ex0): define typed credential and registration schemas
  - Define credential/registration interfaces and Zod schemas for the actual login/register fields. Infer types where appropriate; validate required fields, email and applicable password rules; never trim passwords or log them.
  - Accept: valid inputs parse, invalid inputs return field errors, invalid payload never reaches auth request.
- [x] EX0.1-04 — refactor(ex0): migrate Firebase to modular SDK
  - Reuse one Firebase app/auth instance via initializeApp/getAuth and modular sign-in/register/sign-out APIs used by existing UI. Read public Firebase configuration from Vite env; no v8 namespaces.
  - Accept: initialization is stable across imports; auth calls compile; no hardcoded credentials; missing config produces clear error without leaking values.
- [x] EX0.1-05 — fix(ex0): isolate auth subscription from form keystrokes
  - Subscribe once using onAuthStateChanged with stable dependencies, return unsubscribe; separate username/form state from auth state. Handle auth initialization, signed-in/out, and errors without duplicate listeners.
  - Accept: typing username repeatedly creates no new subscription, unmount cleans up, StrictMode leaves exactly one live subscription after settling.
- [x] EX0.1-06 — feat(ex0): implement accessible native auth dialogs
  - Replace obsolete center elements and unassociated inputs with semantic layout and native dialog; use useId plus label htmlFor; accessible name, focus handling, Escape/close behavior and keyboard navigation.
  - Accept: all fields labelled, dialog opens/closes by keyboard, focus restores, no obsolete center tag or clickable nonsemantic controls.
- [x] EX0.1-07 — refactor(ex0): submit validated auth forms semantically
  - Move login/register handlers to form onSubmit; submit buttons, loading guards, field errors and failure handling. Avoid duplicate requests; retain existing auth behavior.
  - Accept: Enter submits once, invalid fields block requests, failed requests show usable feedback and reset loading.
- [x] EX0.1-08 — test(ex0): cover strict auth and dialog regressions
  - Add tests for schema failures, subscription counts, cleanup, repeated typing, submit/error/keyboard flows. Add placeholder env example and ignore rules if absent (separate commit if substantial).
  - Accept: tests actually run; no real credentials or screenshot artifacts.
Exercise 0.2 — Native FormData, Stable Keys & Delta Feed Sync (p.8; p.23)
- [x] EX0.2-01 — fix(ex0): replace browser form-data dependency
  - Remove Node-only form-data imports from client, use native FormData for multipart operations and let browser set Content-Type boundary. Correct postDat typo with consistent typed variable; remove unused dependency only if no server consumer.
  - Accept: browser bundle builds, multipart body is valid, no ReferenceError or manual multipart boundary.
- [x] EX0.2-02 — feat(ex0): define strict post runtime contract
  - Define PostSchema with _id, authorUid, username, caption, mediaUrl URL, createdAt ISO datetime; infer Post type, validate initial API collection and unknown event payloads.
  - Accept: valid payload accepted, invalid URL/date/missing fields rejected gracefully, no unsafe casts.
- [x] EX0.2-03 — fix(ex0): stabilize post rendering and semantic actions
  - Apply key={post._id} at map site, remove console.log JSX branches, replace clickable post__option divs with native buttons, accessible names and aria-pressed for toggles.
  - Accept: zero missing-key warnings, keyboard actions work, accessible names and toggle states reflect reality.
- [x] EX0.2-04 — feat(ex0): merge realtime feed deltas without refetch
  - Implement useSocialFeed/usePusherDelta with typed initial posts, subscribe posts/inserted, parse raw event using PostSchema.safeParse, functional setPosts(prev => duplicate ? prev : [doc,...prev]). Avoid full GET /posts on event; coordinate initial fetch with deltas so late response cannot overwrite new posts.
  - Accept: new event prepends once, duplicate _id does not rerender unnecessarily or duplicate cards, invalid event ignored, no event-driven refetch.
- [x] EX0.2-05 — fix(ex0): clean up Pusher feed subscriptions
  - Use env public key/cluster, stable effect dependencies, channel.unbind_all(), unsubscribe('posts'), disconnect on unmount; cancel stale fetch via AbortController if applicable. Preserve other Lab 5 sockets separately.
  - Accept: repeated mounts/unmounts and StrictMode leave no leaked feed sockets/listeners; receiving events never reconnects.
- [x] EX0.2-06 — test(ex0): verify feed deduplication and browser request failures
  - Add regression tests for repeated/out-of-order delta, malformed data, late initial fetch, teardown, multipart construction, response.ok/401/500 and cancellation. Use realistic fetch mocks including status and ok.
  - Accept: unit tests pass, no console warnings in tested feed flows.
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

- EX0.1-01: React/react-dom 19.3.1, createRoot, explicit missing-root error and StrictMode implemented. npm install and production build passed. Lab 5 already used createRoot; Lab 6 adds guard and StrictMode. Browser mount/guard regression assertions follow in EX0.1-08. No baseline package scripts existed. Governance commit: 62d27ce.
- Student clarification: use 5 MiB (5,242,880 bytes), not the malformed 510241024 figure. External services will be configured with the student when needed.

- EX0.1-02: Migrated all runtime JSX to TSX; strict plus unchecked-index and exact-optional checks enabled without skipLibCheck or suppressions. Typecheck and production build passed. Updated Vite to registry-verified 8.4.2; npm install and production audit report zero vulnerabilities. React 19 compatible types pinned. No lint/test scripts exist yet. Previous commit: 4f0ab49. Current task commit is recorded in Git history and the next progress entry.

- EX0.1-03: Zod 4.6.7 strict credential/registration schemas and field-error mapping implemented. Four Node assertions passed for valid credentials, password whitespace preservation, invalid fields and registration. Typecheck/build passed. Requests will use this guard in EX0.1-07. EX0.1-02 remediation hash: d6a5b68. Previous commit: d6a5b68. Current task commit is recorded in Git history and the next progress entry.

- EX0.1-04: Firebase 13.5.0 modular AuthService reuses one named app, supports credentials and preserved Google auth, guards token access. Zod validates missing configuration without echoing values; typecheck/build passed after fixing strict narrowing. Public reference config lives only in ignored ex0/.env. Real login has not run. Mock factory tests follow in EX0.1-08. Previous commit: caba537. Current task commit is recorded in Git history and the next progress entry.

- EX0.1-05: Stable auth service instantiated outside render; useSession subscribes only on auth identity, cleans up and ignores stale callbacks. StrictMode typing regression passed with one live subscription and zero after unmount. Vitest runner established early for useful regression verification. Strict typecheck includes tests. Typecheck, 1 test and production build passed. Previous commit: 3949248. Current task commit is recorded in Git history and the next progress entry.

- EX0.1-06: Native controlled dialog, useId labels, semantic account navigation, Escape handling, close button and focus restoration implemented with responsive CSS. Typecheck, 3 unit tests and production build passed. jsdom dialog methods are explicitly polyfilled; actual browser keyboard/focus assertions belong to ex3. Form submission intentionally remains disabled until EX0.1-07. Previous commit: 3409259. Current task commit is recorded in Git history and the next progress entry.

- EX0.1-07: Native FormData/onSubmit validate before auth, preserve passwords, associate field errors, guard duplicates synchronously and expose pending/failure states; Google sign-in and logout retained. Fixed TypeScript narrowing before commit. Typecheck, 5 tests including Enter/double-submit/failure and production build passed. No real credentials submitted. Previous commit: 6f3ba57. Current task commit is recorded in Git history and the next progress entry.

- EX0.1-08: Added distinct Firebase factory reuse/missing-config/token/registration tests, schema identity rejection and whitespace checks, and explicit missing-root regression. Existing listener/dialog/submit tests retained. Strict typecheck, 11 Vitest tests and production build passed. Firebase calls mocked; no cloud/OAuth success claimed. Placeholder env and ignore rules established earlier, not counted twice. Previous commit: 8644979. Current task commit is recorded in Git history and the next progress entry.

- EX0.2-01: Audited reference/new manifests: no Node form-data dependency or postDat typo existed. Added typed postData native multipart boundary with authenticated, abortable status-checked requests; shared JSON response parser for upcoming feed. Typecheck, 12 tests and build passed; multipart test confirms no manual Content-Type. Native auth FormData remains in use. Previous commit: 80611ef. Current task commit is recorded in Git history and the next progress entry.

- EX0.2-02: Strict PostSchema validates all six fields, HTTP(S) URLs and ISO datetimes; initial API list and unknown deltas use safe runtime validation. Typecheck, 13 tests and production build passed, including malformed URLs/dates/missing identity rejection. Real feed API is implemented in ex1; current request failures will be surfaced by the hook. Previous commit: d59fa9a. Current task commit is recorded in Git history and the next progress entry.

- EX0.2-03: PostList keys cards by canonical _id; native labelled buttons expose aria-pressed; no console JSX or clickable divs. Reorder regression preserves local toggle state with zero console warnings. Typecheck, 14 tests and production build passed. Local reactions explicitly described as page-local; no fake persisted reaction API. Previous commit: b14de39. Current task commit is recorded in Git history and the next progress entry.

- EX0.2-04: useSocialFeed validates unknown deltas, prepends via functional state and returns identical array for duplicate IDs; late initial snapshots merge with existing deltas. App renders hook status/errors/cards. Typecheck, 15 tests and build passed. Controlled late-GET/event test proves one GET and no lost or duplicate post. Production Pusher adapter follows EX0.2-05. Previous commit: ed808ea. Current task commit is recorded in Git history and the next progress entry.

- EX0.2-05: Pusher-js adapter uses public env, TLS posts/inserted subscription, unbind_all/unsubscribe/disconnect; hook aborts initial GET and ignores stale callbacks. Stable services instantiated outside render. Vite proxies API to loopback port 3006. Typecheck, 16 tests and build passed; StrictMode verifies one live socket, zero after unmount and no event reconnect. Real provider broadcast not yet verified. Previous commit: eccdca5. Current task commit is recorded in Git history and the next progress entry.

- EX0.2-06: Distinct regressions cover 401/500 successful-looking bodies, malformed JSON/schema, missing token before side effects, AbortSignal propagation, repeated/out-of-order arrival, post-unmount event and initial GET failure. All Vitest tests, strict typecheck and production build passed. All 14 planned ex0 tasks have separate implementation commits; real cloud integrations remain separately unverified. Previous commit: 4a1e8ff. Current task commit is recorded in Git history and the next progress entry.
