# ex3 verification rules

Root rules apply. This workspace owns controlled browser tests and study notes, not another production app.

- Run `npm.cmd run typecheck -w ex3`, `npm.cmd run build -w ex3`, root `npm.cmd run lint` and `npm.cmd run test:e2e -w ex3` after E2E/fixture changes.
- Fixtures import the real App/upload modules but replace auth/realtime/provider requests explicitly. Never load .env or use real student accounts in tests. Distinguish these checks from real OAuth/Pusher/cloud verification.
- Prefer role/label locators and observable behavior. Keep screenshots, video and trace disabled. No evidence reports or attachments.
- The runner owns port 5175 and starts/stops its own server. Do not attach to a user's existing browser/session or reuse an unrelated development server.
