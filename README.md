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

ex1 runs with `npm.cmd run dev -w ex1` on port 5174; typecheck/build use `-w ex1`. It reuses ex0's auth/feed rather than duplicating implementations. Reference audit found local Lab 5 reel media, not GridFS or dead Heroku endpoints. Those read-only files and databases are preserved. Lab06's new media boundary permits image signing JSON, direct object-store binary PUT and metadata JSON only; old local video URLs are not automatically valid signed media. The agreed maximum is 5 MiB (5,242,880 bytes) on both client and API.

Storage: copy ex1/.env.example to ignored ex1/.env. Supply a real R2/S3 bucket, server signing credentials, endpoint, region and public CDN base. Bucket CORS must allow the exact development origin `http://127.0.0.1:5174` (add `http://127.0.0.1:5173` only if using ex0), method PUT and Content-Type header; no wildcard origins. Use HTTPS app origins when hosted. Presigned expiry is 120 seconds and Content-Type is signed. Main binary uploads bypass Node; the server uses HEAD to check stored size/type before metadata persistence. The provider's HEAD metadata verifies those properties, not complete image decoding. Real provider verification is BLOCKED until storage is configured; local synthetic-key signing tests are not cloud integration.

Dependency blocker (2026-12-11): the exercise-mandated Mongoose 8.24.13 resolves a MongoDB driver reported vulnerable by npm audit ([driver advisory](https://github.com/advisories/GHSA-qmhq-mh7j-xr7c)). npm proposes Mongoose 9.13.4, a major version outside the exercise requirement. Student decision requested; no silent major upgrade or production-safety claim. Controlled API tests can run independently.

Cloud verification requires independently configured Firebase, Pusher, MongoDB and R2/S3; AI integrations require model credentials. No real-service success has been established. See [AI_FAILURE_AUDIT.md](AI_FAILURE_AUDIT.md) for actual AI failures and [AGENTS.md](AGENTS.md) for working rules.
