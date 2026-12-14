# Exercise 3 — TASK_DECOMPOSITION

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
Exercise 3 — Governance, CI and career readiness (12 planned commits)
Exercise 3.1 — AGENTS.md standard & verification CI gates (p.15; p.27; p.33)
- [x] EX3.1-01 — docs(ex3): establish root AGENTS governance contract
  - Create/update AGENTS.md at root: actual setup, approved stack, code style, test commands, boundaries, PR/commit rules, prohibited legacy patterns, secrets, approval and loop limits. Establish initial minimal rules before EX0 if missing, then finalize here.
  - Accept: commands match package scripts; no fabricated paths or credentials; nearest-file precedence explained.
- [x] EX3.1-02 — docs(ex3): scope agent rules for monorepo packages
  - Where packages exist, add meaningful local AGENTS.md overrides for web/API/MCP with specific test commands and write restrictions; don't duplicate root rules or invent packages.
  - Accept: nearest applicable rules are discoverable and consistent; if single-package repo, document root-only scoping and mark verified-existing if no change needed.
- [x] EX3.1-03 — chore(ex3): standardize strict typecheck scripts
  - Root npm run typecheck runs tsc --noEmit for all relevant packages, fails on any error; avoid skipping server or MCP. Align workspaces/scripts with actual lockfile.
  - Accept: clean code passes; temporary type-error fixture demonstrates nonzero exit then removed.
- [x] EX3.1-04 — chore(ex3): configure ESLint quality and security rules
  - Configure modern ESLint TypeScript/React hooks rules, ignore generated files only, enforce forbidden imports and unsafe patterns where practical; fix real violations without suppressing rules globally.
  - Accept: npm run lint passes; intentional temporary violation fails; no blanket disable.
- [x] EX3.1-05 — test(ex3): configure Vitest workspace and unit scripts
  - Set deterministic test environment for web/API/MCP, npm run test executes non-watch suites. Reuse earlier tests, configure isolation/cleanup and meaningful failure reporting.
  - Accept: all intended suites discovered; assertion failure exits nonzero; no passWithNoTests workaround.
- [x] EX3.1-06 — test(ex3): add bug-first cross-layer regression coverage
  - Cover auth listener storms, delta duplicates, invalid response.ok/status, abort/timeout, Zod boundary, media size/MIME and agent approval/loop limits not already covered. Document actual regression intent.
  - Accept: distinct useful cases pass; negative cases prove rejected side effects; no duplicate tests solely for commit count.
- [x] EX3.1-07 — test(ex3): configure headless Playwright E2E runner
  - Configure baseURL, deterministic test server startup/teardown, fixtures and isolated test env; no production secrets; disable screenshots/video/trace capture if they create visual evidence artifacts. Define npm E2E command.
  - Accept: local browser suite starts/stops cleanly and propagates failures.
- [x] EX3.1-08 — test(ex3): cover core accessible feed and authentication flows
  - Exercise semantic dialogs, label associations, keyboard navigation, stable feed keys/delta behavior and visible errors using Playwright role locators; test auth with safe test fixture or emulator explicitly identified.
  - Accept: actual E2E assertions pass; no claims of real Google OAuth from mocked tests.
- [x] EX3.1-09 — test(ex3): cover direct media upload browser flow
  - E2E verify selecting valid file, sign JSON, signed native FormData POST directly to Cloudinary, post metadata and failure paths. This follows the student's approved provider change and supersedes original PUT wording. Use controlled storage fixtures; assert no post after failed transfer and no duplicate cards.
  - Accept: valid flow and negative flow pass; mock vs real integration clearly differentiated.
- [x] EX3.1-10 — ci(ex3): add GitHub Actions verification pipeline
  - .github/workflows/ci.yml on push/pull_request; checkout/setup-node, compatible Node (p.32 example 20, verify package requirements), npm ci, typecheck, lint, Vitest, Playwright install --with-deps, headless E2E. Least privilege; no secrets for untrusted forks; no continue-on-error for required gates.
  - Accept: workflow YAML valid and commands match repo; local equivalent passes. Actual hosted run/branch protection must be verified separately, not claimed if no permissions.
- [ ] EX3.1-11 — docs(ex3): finalize actual AI failure audit and verification instructions
  - Maintain required AI_FAILURE_AUDIT.md throughout execution, finalize actual entries with date/prompt/snippet/root cause/fix commit/test. Update setup/verification notes with real commands and blocked external checks. If no failures, explicitly state none observed; no evidence report.
  - Accept: accurate log, no invented defects or hashes, no secrets, required root files present.
Exercise 3.2 — Job-Winning Web Developer Skills in 2026 (p.16; pp.18,28)
- [ ] EX3.2-01 — docs(ex3): summarize exercise career and defense competencies
  - Create a short student-facing study note (not a portfolio or evidence report) covering the six slide competencies: strict typing/runtime schemas; React/Next/Vite and client/server boundaries; backend/security (PostgreSQL/OAuth/XSS/CSRF awareness); automated CI/CD/observability; AI verification discipline; MCP/accessibility. Tie to actual exercise files and explain what is awareness-only.
  - Add three 60-second defense prompts (upload boundary, bounded AI debugging, commit ownership) and four p.28 challenge topics (Multer, feed race, MCP schemas, missing response.ok/stale closure/Zod). Student practices independently; no fake interview result.
  - Accept: all six competencies covered, exact repo references verified, no extra framework migration or Sentry installation. Slide statistics if mentioned must be labelled as slide claims, not independently verified.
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

- EX3.1-01: Finalized root governance with actual workspace setup/check commands, typed/runtime/semantic conventions, prohibited legacy patterns, API/storage boundaries, approved QA-only compiler exception, dependency blocker, exact patch approval and review ownership. Verified all referenced package check scripts exist and diff check passed. Initial minimal governance was established before EX0; this is its substantive finalization, counted once. Previous commit: a9b56d3. Current task commit is recorded in Git history and the next progress entry.

- EX3.1-02: Added nearest-file web, upload/API, QA-host and MCP rules using real package paths and check commands. Rules refine shared export lifecycle, browser/server boundary, real service checks, human-only review, strict exception scope and protocol/inspection constraints. Reviewed consistency with parent rules; diff check passed. Documentation-only task; no fabricated runtime test claim. Previous commit: bd88d58. Current task commit is recorded in Git history and the next progress entry.

- EX3.1-03: Root typecheck runs every workspace with no if-present bypass: web, upload/API, QA Node/browser and MCP. Full clean run passed. Temporary ex0 number-to-string error produced actual TS2322 and root exit 2; fixture removed with patch tool before staging. Actual command documented; no strict flags relaxed beyond previously authorized QA exception. Previous commit: 17a01b2. Current task commit is recorded in Git history and the next progress entry.

- EX3.1-04: Pinned compatible ESLint 10/TypeScript/hooks flat config checks active TS/JS, zero warnings, eval restrictions, legacy imports and browser/server boundaries; read-only reference/generated paths excluded. Fixed type-only imports and finally error masking without disabling rules. Clean lint/full root typecheck, QA/MCP suites, sequential ex1 tests, isolated real DB test and ex1 build passed. Temporary eval fixture failed lint exit 1 then removed. Parallel resource timeout and successful rerun documented in audit. Previous commit: 75121ff. Current task commit is recorded in Git history and the next progress entry.

- EX3.1-05: Root unit command explicitly discovers all four real unit/API/QA/MCP suites sequentially. Each config bounds workers to 2, isolates files, clears/restores mocks; web jsdom and Node environments preserved. Clean aggregate passed 63 tests with 1 explicitly skipped opt-in DB test. Root typecheck/lint passed. Intentional assertion fixture failed root test exit 1 while other suites ran; probe removed before staging. No passWithNoTests or hidden failure. Previous commit: 48ed3e4. Current task commit is recorded in Git history and the next progress entry.

- EX3.1-06: Two new bug-first races failed on original code: grant expiry during provider lookup returned 201, and cancelled-during-JSON response inserted into feed. Fixed post-await grant/expiry and cancellation checks. Regressions now reject DB/publish for expired grant and prevent stale UI insertion; client cancellation cannot roll back completed server writes. Lint, ex1 strict typecheck, 25 tests (1 explicit opt-in DB skip) and production build passed. Actual failures/fixes logged in root audit. Previous commit: 30ef9bb. Current task commit is recorded in Git history and the next progress entry.

- EX3.1-07: Added actual ex3 Playwright 1.66 workspace, strict fixture config/build, automatic exclusive loopback server, isolated real App fixture with controlled auth/feed/media adapters, one worker/no retries and screenshots/video/trace off. Root E2E command exists. Lint, strict ex3 typecheck/build and headless installed-Chrome smoke passed. Temporary assertion proved E2E exit 1 and was removed; clean smoke reran successfully. Chromium installation still downloading headless shell; no claim it was used for this check. Vite option correction audited. Previous commit: 3ba0eea. Current task commit is recorded in Git history and the next progress entry.

- EX3.1-08: Real browser role/label tests cover native dialog Escape/focus, invalid-field associations, keyboard Enter/Tab login, auth failure, registration/logout, no listener churn, stable card state, duplicate/invalid deltas, late GET race and failed HTTP status. All 5 E2E tests passed with installed Chrome and downloaded default headless Chromium. Strict ex3 typecheck/build and root lint passed. Official Lighthouse CLI via bounded typed host/Zod stdout scored 100 accessibility for controlled signed-out route, no report/image/trace assets. Library declaration incompatibility and limited score scope documented. Previous commit: da4b0e2. Current task commit is recorded in Git history and the next progress entry.

- EX3.1-09: Amended original PUT test wording to user-approved signed Cloudinary native FormData POST before implementation. Actual Chromium E2E inspects binary multipart/signature/boundary, sign Bearer JSON, progress, metadata-only Bearer POST, canonical duplicate suppression, invalid MIME/>5MiB rejection, provider failure and true in-flight upload cancellation with zero metadata writes. All 8 E2E tests, ex3 strict typecheck/build and root lint passed. Provider/auth fixtures explicitly distinguished from prior real Cloudinary verification. Previous commit: e371db6. Current task commit is recorded in Git history and the next progress entry.

- EX3.1-10: Added push/PR Ubuntu/Node24 pipeline with read-only permissions, verified pinned official action SHAs, locked install/browser prerequisites, mandatory typecheck/lint/build/unit/E2E/accessibility gates, timeout and no secret/artifact/continue-on-error bypass. YAML parsed successfully. Full local equivalent after clean npm ci passed: all-workspace typecheck/lint/build, 65 tests plus 1 explicit optional DB skip, 8 Chromium E2E, Lighthouse 100. Hosted status and branch protection not yet claimed; inspect real run after this push. Previous commit: e2f5fe7. Current task commit is recorded in Git history and the next progress entry.

- 2026-12-14 CI follow-up: run 48750384502 (985a2ec) passed all gates before standalone Lighthouse Chrome startup failed. Scope the sandbox compatibility flag to GitHub Actions on Linux for the local fixture only; preserve threshold 95 and all gates. Local ex3 typecheck/build, root lint, 8 Chromium E2E and Lighthouse 100 passed. Hosted rerun is pending push; remediation hash follows in progress. Root audit records the observed failure and diagnosis limits.
