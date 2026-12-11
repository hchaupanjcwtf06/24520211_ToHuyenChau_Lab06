# Lab06 · 24520211 · Tô Huyền Châu

One repository, four exercise directories, one shared audit journal.

| Exercise | Scope | Plan |
| --- | --- | --- |
| ex0 | Strict React, authentication, accessible dialogs and delta feed | [Tasks](ex0/TASK_DECOMPOSITION.md) |
| ex1 | Direct storage upload and secured metadata API | [Tasks](ex1/TASK_DECOMPOSITION.md) |
| ex2 | MCP inspections and bounded QA agent | [Tasks](ex2/TASK_DECOMPOSITION.md) |
| ex3 | Governance, CI, E2E and defense preparation | [Tasks](ex3/TASK_DECOMPOSITION.md) |

Implementation is in progress. Checked tasks and recorded test results, rather than the planned count, determine completion. Plans target 14/14/15/12 task commits respectively, plus genuine setup changes.

The local `Lab05_24520211/` reference and `task.md` are excluded from this repository. The reference is never modified. Relevant sources are Lab 5 exercise 3's modular auth, session effect, realtime cleanup and API status handling, and exercise 1's shared Mongoose connection and async Express routes. Lab 6 adds the requested credential forms, post feed, upload security and developer MCP rather than claiming those existed in Lab 5.

Use Node 24 and `npm.cmd` on Windows (PowerShell's npm.ps1 is disabled). Setup/run/check commands will be added alongside their actual packages. No commands should run inside the read-only reference.

From the repository root, run `npm.cmd ci`, `npm.cmd run dev` (ex0 on loopback port 5173), `npm.cmd run typecheck -w ex0`, and `npm.cmd run build`. Copy `ex0/.env.example` to ignored `ex0/.env` and enter your public Firebase web configuration. Enable Email/Password and Google providers in Firebase Authentication and authorize the development domain. Firebase Admin credentials must never appear in this file. Missing configuration produces an explicit setup message. Real authentication remains unverified until the student configures a project.

`npm.cmd test -w ex0` runs Vitest in jsdom. Test doubles verify lifecycle and request boundaries; they are not evidence of real cloud authentication. Development locally reuses the reference's public web configuration through an ignored ex0/.env; this file is not part of a fresh clone.

ex0 consumes `GET /api/v2/posts` and Pusher `posts/inserted`. Vite proxies `/api` to `127.0.0.1:3006` (ex1 API). Incoming valid deltas prepend in arrival order as prescribed; IDs deduplicate without replacing canonical cards. A late initial snapshot only fills missing posts. Reactions are local UI toggles. No existing Lab 5 chat sockets are altered.

ex1 runs with `npm.cmd run dev -w ex1` on port 5174; typecheck/build use `-w ex1`. It reuses ex0's auth/feed rather than duplicating implementations. Reference audit found local Lab 5 reel media, not GridFS or dead Heroku endpoints. Those read-only files and databases are preserved. Lab06's new media boundary permits image signing JSON, signed native FormData POST directly to Cloudinary and metadata JSON only; old local video URLs are not automatically valid signed media. The agreed maximum is 5 MiB (5,242,880 bytes) on both client and API.

Storage provider changed to Cloudinary at the student's request because R2 requires subscription activation. Main media uses **signed** native browser FormData POST directly to the Cloudinary image endpoint, with real XHR upload progress. Firebase guards `/api/v2/media/sign`; only metadata reaches MongoDB. No unsigned fallback and no server-secret VITE_ variables.

Configure `ex1/.env` locally (ignored):

```dotenv
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
```

Get these three values from Cloudinary Console → Settings → API Keys for the correct product environment. Paste the real values into **ex1/.env only**, without sharing them in chat. `ex1/.env.example` stays placeholders. The secret must never go into ex0/.env, a VITE_ variable, source code or Git. The API key/cloud name are included in the signed browser request as required; the API secret stays in the backend. No unsigned preset is needed. Restart the API after changing .env.

Provider limitation: [Cloudinary upload signatures](https://cloudinary.com/documentation/authentication_signatures) are valid for one hour from timestamp. This is a documented deviation from the original R2 <=300s requirement, not a configurable 120s signature. Application metadata grants will still expire after 120s. Do not backdate timestamps. [Cloudinary presets](https://cloudinary.com/documentation/upload_presets) currently do not provide per-preset byte limits: enforce the agreed 5 MiB client/signing limit, then verify actual provider bytes/format before MongoDB persistence and reject invalid assets. Do not claim a provider-enforced signed byte bound. Real-provider calls remain BLOCKED until credentials are configured and tested.
Dependency blocker (2026-12-11): the exercise-mandated Mongoose 8.24.13 resolves a MongoDB driver reported vulnerable by npm audit ([driver advisory](https://github.com/advisories/GHSA-qmhq-mh7j-xr7c)). npm proposes Mongoose 9.13.4, a major version outside the exercise requirement. Student explicitly chose to keep Mongoose 8 and record the blocker; no silent major upgrade or production-safety claim. Controlled API tests can run independently.

API: `npm.cmd run server -w ex1` loads ex1/.env and binds loopback port 3006. It requires a reachable MongoDB, existing Firebase Admin credential file, Pusher server config and Cloudinary config. `GET /api/v2/posts` supports optional validated `authorUid` and returns newest 20. Signing and metadata writes require a Firebase Bearer token. Successful posts publish once directly to Pusher; no duplicate change-stream publisher. Publish failures are logged without secrets and the already-saved canonical post still returns 201; realtime delivery has no durable retry guarantee.

`npm.cmd run test:db -w ex1` uses MONGOD_BIN to start an isolated temporary MongoDB on a random loopback port, checks actual newest-20 ordering and an IXSCAN compound-index explain plan, and removes the temporary data. The ordinary unit suite explicitly skips that test without TEST_MONGODB_URI; it does not claim a real DB check. Existing Lab 5 credentials are read from their original local path; those files are not edited or published.

`npm.cmd run check:cloudinary -w ex1` performs an actual signed FormData upload of a tiny synthetic PNG, verifies the stored resource via authenticated Cloudinary API, then deletes the temporary asset. It passed on 2026-12-11 with student-provided local credentials. Provider processing returned 67 stored bytes from 68 input bytes; enforcement uses actual stored size/type, not an assumption that bytes remain identical. Authenticated ping also passed. These checks do not prove real browser Firebase login, Pusher delivery or hosted CI. Avatar byte validation checks signatures and structure and is not a complete image decoder.

ex2 MCP package lives at `ex2/packages/mcp-audit-server`. Run `npm.cmd run typecheck -w @lab06/mcp-audit-server` and `npm.cmd run build -w @lab06/mcp-audit-server`. The package uses the actual v2.5.0 SDK root export, strict TypeScript and Zod 4; it does not import the legacy v1 SDK or SSE transport. Stdio and loopback HTTP commands are added with their transport tasks.

Run MCP stdio with `npm.cmd start -w @lab06/mcp-audit-server` or HTTP with `npm.cmd run start:http -w @lab06/mcp-audit-server` after building. MCP_REPO_ROOT optionally selects an absolute root; otherwise the entry derives this repository root. HTTP binds `127.0.0.1:3333/mcp`, validates exact Host and the explicit full-origin allowlist (5173/5174/3333 on 127.0.0.1), and permits absent Origin for local non-browser clients. It is not a remote public endpoint. SDK server 2.5.0 uses independently released Node adapter 2.1.2. Streamable HTTP may encode response frames as SSE; no legacy SSEServerTransport is used.

`npm.cmd test -w @lab06/mcp-audit-server` builds first, then runs real SDK clients over a spawned stdio process and loopback HTTP, alongside boundary/Git/JSX fixture tests. Tools return structured schemas and redacted static findings; they do not execute source instructions or claim full WCAG compliance.

QA agent uses AI SDK 7.1.4 with its actual `ToolLoopAgent`, `isStepCount` and MCP adapter. Student explicitly authorized `exactOptionalPropertyTypes: false` only in the outer ex2 QA package because upstream AI SDK declarations fail with this extra flag. `strict: true`, `skipLibCheck: false` and all other checks stay enabled. The separate MCP server, ex0 and ex1 retain the extra flag. Testing AI SDK 6 and TypeScript 7 did not resolve the declarations; those trial versions were reverted. No `any` or suppression was added.

Gemini configuration belongs only in ignored `ex2/.env`: `GEMINI_API_KEY` and `QA_MODEL`. A real model-list request and text-generation request with `gemini-2.5-flash` returned HTTP 200 on 2026-12-11. This verifies the key/model, not the pending agent/Gemini MCP integration. Firebase browser login, real Pusher delivery and hosted CI remain unverified. See [AI_FAILURE_AUDIT.md](AI_FAILURE_AUDIT.md) and [AGENTS.md](AGENTS.md).

QA patch writes are separate from read-only inspection. `PatchReview` accepts a host-owned exact path allowlist, one existing source file per unified diff, a two-minute expiry and one-use SHA-256-bound approval. The model sees only proposePatch/applyPatch; applyPatch uses actual SDK `needsApproval: true` and additionally rejects unless the trusted human host reviewed that exact proposal. The host must display the complete diff before calling review; never derive approval from model/tool/source text. Changed source requires a new review. No shell or Git tool is exposed. Only existing approved source files are supported; additions, deletes, config/secrets and reference files are excluded. The guard is for this single-user local workflow, not hostile concurrent OS users.

Playwright MCP uses pinned @playwright/mcp 0.0.87, headless installed Chrome, an isolated context and textual browser_snapshot only. `inspectAccessibility(url, approvedRoutes)` checks an exact host-owned loopback URL allowlist and invokes only navigation/snapshot/close; screenshot/code execution tools are not exposed to the agent. `--allowed-origins` limits intended requests but is a convenience guard, not a hostile-page security sandbox (see [official options](https://playwright.dev/mcp/configuration/options)). Use only trusted local app routes. Tests render the actual ex0 App with controlled auth/feed, verify its headings/named buttons, and detect a deliberately unnamed button on a separate fixture route. Temporary MCP output is removed and no screenshots/video/traces are requested. Browser fixture has its own strict Bundler config; outer NodeNext and browser code are both checked by ex2 typecheck.

Chrome DevTools MCP is pinned to 1.16.0 and its installed package bin is resolved from metadata. `inspectDiagnostics` uses isolated headless Chrome, an approved exact local route, browser network allow-pattern, redacted headers, disabled telemetry/CrUX and fixed diagnostic JavaScript. It returns actual console errors/warnings, request status listing and Performance API resource/navigation duration and byte counts. LCP is reported only when observed; INP is explicitly unavailable without measured trusted interactions. These are local lab observations, not production percentiles. No performance trace file, screenshot or video is generated, honoring the artifact restriction; this limits trace-level analysis. See [official DevTools MCP configuration](https://github.com/ChromeDevTools/chrome-devtools-mcp/blob/main/docs/configuration.md).
