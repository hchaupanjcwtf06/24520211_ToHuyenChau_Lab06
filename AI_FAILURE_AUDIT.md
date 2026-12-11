# AI failure audit

This journal contains actual failures observed while implementing Lab06. It does not copy failures from Lab 5 or fabricate mistakes to meet a quota. Dates use Asia/Saigon.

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
