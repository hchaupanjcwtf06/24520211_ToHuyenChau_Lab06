# AI failure audit

This journal contains actual failures observed while implementing Lab06. It does not copy failures from Lab 5 or fabricate mistakes to meet a quota. Dates use Asia/Saigon.

## 2026-12-11 — AI SDK declaration compatibility

- Context: EX2.2-01 initially inherited `exactOptionalPropertyTypes: true` with AI SDK 7.1.4. Library declarations failed with TS2344/TS2416; trying SDK 6 and TypeScript 7 did not resolve them. TypeScript 7 also lacks the compiler API used by the JSX inspection tool. Those trials were reverted to SDK 7 and TypeScript 5.9.3.
- Resolution: student explicitly approved disabling only this additional flag in outer ex2. Retain `strict: true`, `skipLibCheck: false`, and every other check; separate MCP/web/API configurations retain the additional flag. Added the actual missing `@types/json-schema` declarations rather than using an untyped ambient module. No suppression or `any` introduced.
- A documentation patch initially used an invalid audit context and was rejected without applying it; reapplied using the existing heading/text.
- Checks/remediation: recorded in EX2.2-01 execution log; hash follows in the next task entry.

## 2026-12-11 — Baseline

No implementation failures observed yet. No cloud, OAuth, model or hosted CI verification has run.

Environment observations: the first task.md read used PowerShell's default decoding and displayed mojibake; rereading with `-Encoding UTF8` returned the original text correctly. Running `npm` selected the blocked npm.ps1; subsequent commands use npm.cmd. Neither observation changed source files or required a remediation code commit.

For each actual implementation failure, record date, exact prompt/context, faulty snippet with secrets redacted, root cause, verified correction, remediation commit hash and actual test result. A remediation hash is recorded after that commit exists.

## 2026-12-11 — Outdated initial build-tool selection

- Prompt/context: user requested “theo sát yêu cầu đề” and task.md requires verified compatible releases. EX0.1-01 initially selected `"vite": "7.3.1"` before the latest package metadata request completed.
- Faulty snippet: `"devDependencies": { "vite": "7.3.1" }`.
- Root cause: used an older known release instead of waiting for current metadata. npm install reported two vulnerabilities (one low, one high); no specific advisory attribution is claimed here.
- Correction: use registry-verified Vite 8.4.2 under installed Node 24.22.0, with TypeScript 5.9.3 and compatible React 19 types. npm install reports zero vulnerabilities; production-only npm audit also reports zero.
- Remediation commit: d6a5b68. EX0.1-02 typecheck and production build passed.

## 2026-12-11 — Firebase configuration narrowing

- Prompt/context: task.md EX0.1-04 under strict TypeScript with exactOptionalPropertyTypes enabled.
- Faulty snippet: `if (Object.values(config).some(value => !value?.trim())) throw ...; initializeApp(config, 'lab06')`.
- Root cause: runtime array validation does not narrow each optional config property from `string | undefined` to string. Typecheck failed with TS2769 before any commit or live request.
- Fix: Zod safeParse validates and infers all required config strings; only parsed.data reaches initializeApp. Invalid configuration raises a sanitized message without echoing values. Strict flags remain enabled.
- Remediation commit: 3949248; typecheck and production build passed before committing.

## 2026-12-11 — Registration result structural narrowing

- Prompt/context: EX0.1-07 routes a validated form to login or register without unsafe casts.
- Faulty snippet: `'username' in result.data ? auth.register(result.data) : auth.login(result.data)`.
- Root cause: TypeScript reduced the structurally overlapping schema result to credentials; an `in` check alone leaves the extra property unknown. TS2345 blocked the commit.
- Fix: explicitly check `typeof data.username === 'string'` and construct the typed registration object. No strict flags disabled or any casts added.
- Remediation commit/test: 8644979; strict typecheck, five Vitest tests and production build passed.

## 2026-12-11 — Patch operation format

- Prompt/context: student requested replacing R2 with Cloudinary signed direct upload.
- Faulty operation: one apply_patch request contained both `Delete File: ex1/server/storage.ts` and `Add File: ex1/server/storage.ts` for the same path.
- Root cause: the patch tool rejects duplicate target operations. The whole patch was rejected before changing files.
- Fix: overwrite the replacement file explicitly and use Update File operations for existing files; continue with typecheck and provider tests. No reference files affected.
- Remediation commit/results: 1811d9e; strict typecheck, 13 ex1 tests and production build passed.

- Related migration typecheck caught `allowed_formats: params.allowed_formats` widening to string while the signed browser contract requires literal `jpg,png,webp` (TS2322). Fixed by declaring that immutable parameter as a literal with `as const`; no unsafe cast or relaxed strict flag. Verify with the migration checks below.

## 2026-12-11 — Truncated JPEG segment header

- Prompt/context: EX1.2-08 security regression review of EX1.2-07 byte validation.
- Faulty snippet: after skipping FF fill bytes, `buffer.readUInt16BE(offset)` ran without checking that two bytes remained.
- Root cause: a 20-byte malformed JPEG ending in a scan marker advanced offset to 20, throwing RangeError instead of the intended HTTP 400.
- Bug-first result: `vitest run tests/image-bytes.test.ts` failed 1 of 3 tests; expected HttpError, received ERR_OUT_OF_RANGE.
- Fix: reject the marker when `offset + 2 > buffer.length` before reading its length. Maintain the regression test; no malformed content is persisted.
- Remediation hash/results: 0972566; full ex1 unit/API checks, isolated real MongoDB tests, strict typecheck, production build and local-secret bundle scan passed.

## 2026-12-11 — Overstrict live Cloudinary fixture byte assertion

- Prompt/context: student configured Cloudinary; EX1.2-08 ran a real signed multipart upload and provider resource lookup.
- Faulty snippet: `asset.bytes !== bytes.length` treated any provider processing as failure.
- Observed result: the 68-byte input was returned as a 67-byte PNG; the live check failed and cleanup succeeded. No real upload success was claimed from that failed run.
- Fix: verify public ID, positive actual provider size <=5 MiB and PNG format, then compare the authenticated resource lookup's bytes to the upload response's bytes. This verifies the actual stored asset rather than assuming byte-preserving processing.
- Rerun: real signed upload, authenticated resource verification and temporary asset cleanup all passed. Remediation hash: 0972566.

## 2026-12-11 — MCP adapter release number assumption

- Context: EX2.1-07 selected the official Node HTTP adapter for server SDK 2.5.0.
- Faulty command: `npm install @modelcontextprotocol/node@2.5.0`.
- Root cause: assumed all independently published SDK packages share the server release number; npm returned ETARGET and no matching version.
- Fix: query adapter metadata and install its actual compatible published release, pinned by npm; validate typecheck and actual local HTTP frames. No fictional version or legacy transport substituted.
- Remediation hash/checks: 806a8e9; strict typecheck, five MCP tests and build passed.

- The compatible adapter also exposed a strict typing mismatch: passing Node IncomingMessage directly failed TS2379 because Node declares `method: string | undefined` while the adapter's optional property excludes explicit undefined. A small structural request view supplies guarded string method/url and the original headers/async iterator, preserving strict flags. Adapter request buffering is explicitly capped at 32 KiB.

- Initial raw HTTP test incorrectly called response.json() on an SDK Streamable HTTP response encoded as SSE (`Unexpected token e, event: message`). Corrected the test to inspect the actual frame text; full SDK-client decoding is covered next. Streamable HTTP may carry SSE frames; this does not use the prohibited legacy SSEServerTransport. Removed unnecessary responseMode override and its SDK warning.

## 2026-12-11 — Patch API and test contract corrections

- Context: EX2.2-03 initially called diff 9 parsePatch with an obsolete second strict option; TS2554 rejected it. Inspected the installed declarations and used its supported one-argument API with explicit one-file/header/hunk checks.
- Initial approval tests passed the complete proposal into a strict {id,digest} input. Two tests failed on extra keys before reaching the intended guard. Corrected the fixture calls to the exact public contract, retaining strict schemas.
- During code review removed a redundant descriptor write before testing; positioned writing is required after readFile advances the file offset.
- Remediation and actual rerun results are recorded in EX2.2-03 execution log; commit hash follows in the next task entry.

## 2026-12-11 — Browser fixture module resolution

- EX2.2-04 initially included Vite browser JSX under the QA NodeNext configuration, causing TS2835 extension diagnostics. Browser and Node modules need different resolution modes. Added a strict Bundler fixture configuration and made the package typecheck run both configurations; no source is silently excluded from checking. Typecheck and actual headless Playwright MCP tests passed (8 QA tests total).

## 2026-12-11 — DevTools entry point and metric availability

- EX2.2-05 tried an outdated build/src entry path and received MODULE_NOT_FOUND. Read the actual installed package bin and use that metadata at runtime instead of assuming layout. Verified actual tool schemas including required pageId.
- Initial live headless test assumed LCP always exists; actual PerformanceObserver returned no LCP entry while navigation/resource timings and byte counts were present. That assertion failed. Added explicit unavailable status and retained checks for actual diagnostic console error, network request and byte fields. INP likewise remains unavailable without qualifying interactions; no metric invented.
- Remediation hash and rerun results follow in decomposition/task history.

## 2026-12-11 — Lint exposed cleanup error masking

- Context: EX3.1-04 introduced real ESLint recommended/TypeScript/hooks/security checks. First run found 10 errors: two type-only imports and eight guards throwing from finally blocks.
- Faulty pattern: `finally { if (!safePath) throw ...; await rm(...) }` can replace the original test error.
- Fix: validate the immutable mkdtemp path before entering try, preserve that checked target for finally cleanup, and convert type-only imports. No rule disabled. MongoDB runner keeps absolute temp-prefix validation before any deletion. Actual checks/results are in the task log.
- An earlier lint invocation ran before dependency installation finished and correctly failed because the executable was not ready; reran after install. Negative eval fixture was rejected with no-eval/exit 1, then deleted before staging.

- While validating lint fixes, running multiple TypeScript builds and all package test workers simultaneously caused the existing Express async-route test to exceed its 5s timeout. Sequential ex1 rerun passed all 23 tests (one real-DB test explicitly skipped), and isolated test:db then passed. No timeout was hidden or assertion removed. EX3.1-05 will bound test concurrency for reproducible resource use. Full root typecheck, lint, QA/MCP suites and ex1 build passed after the fixes.

## 2026-12-11 — Grant verification and cancelled-response races

- Context: EX3.1-06 added distinct bug-first cross-layer tests around asynchronous provider verification and client response parsing.
- Faulty snippets: reserve checked expiry only before `await storage.inspect`; upload pipeline inserted the parsed post without rechecking cancellation after the awaited body.
- Actual failing results: expired-during-inspection metadata request returned 201 instead of 400; cancelled-during-JSON pipeline resolved and inserted instead of rejecting. Both tests failed before the fix.
- Fix: revalidate the same live grant and its expiry after provider inspection, before repository/publish; recheck AbortSignal after token retrieval and before feed insertion. Already completed server writes cannot be undone by a client abort; the latter guard prevents stale UI insertion only.
- Rerun: lint, ex1 strict typecheck, all 25 unit/API tests (1 optional DB skip) and production build passed. Remediation hash is recorded in the next task entry/Git history.

## 2026-12-11 — Vite fixture environment option

- EX3.1-07 copied programmatic InlineConfig envFile:false into defineConfig(UserConfig); TypeScript correctly rejected the unsupported property with TS2769. Read installed Vite declarations and used supported envDir:false, which prevents fixture .env loading. Strict typecheck, fixture production build and real headless smoke passed. Intentional temporary E2E assertion failed exit 1 and was removed before commit; clean smoke rerun passed. No image/video/trace captured.

## 2026-12-11 — Lighthouse library declaration incompatibility

- EX3.1-08 initially imported the Lighthouse Node API. Its declarations failed strict checking: TimelineFrame.mainFrameId includes undefined against LegacyTimelineFrame, plus missing LH namespace references.
- Fix: use Lighthouse's verified official CLI (`--output=json --output-path=stdout --no-save-assets --disable-full-page-screenshot`) through bounded execFile, validate stdout with Zod, retain all ex3 strict flags and library checks. No cast, suppression, extra compiler exception or report file.
- Actual check returned accessibility 100/100 and no failed audit IDs for the controlled signed-out route; this is not full WCAG compliance. Build/typecheck/lint and E2E results follow the task entry.

## 2026-12-14 - Hosted Lighthouse Chrome startup

- Context: user reported failed GitHub Actions run 48750384502 at commit 985a2ec. All preceding verification gates passed; Lighthouse failed with `waiting for dynamic debugging port in chrome-err.log`.
- Faulty configuration: standalone chrome-launcher received only `chromeFlags: ['--headless']`; unlike the E2E browser, this downloaded Chromium still required Linux sandbox support. Ubuntu 24.04 user-namespace restrictions are the suspected startup cause; the screenshot does not include Chromium stderr.
- Fix: add `--no-sandbox` only when platform is Linux and GITHUB_ACTIONS=true, for the isolated local fixture audit. Keep the 95 accessibility threshold and every CI gate.
- Verified locally: ex3 typecheck/build, root lint, 8 Chromium E2E and Lighthouse accessibility 100 with no failed audits; git diff checks run before commit. Hosted Linux confirmation follows the fix push; no hosted success claimed yet. Remediation hash is reported after commit.
