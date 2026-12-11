# Lab06 working rules

Read the nearest AGENTS.md before editing. More local rules refine these rules; they cannot relax secret handling or the user's read-only reference boundary.

- `Lab05_24520211/` is a read-only reference. Never edit it, install dependencies there, run commands that write there, or stage its contents. `task.md` is a read-only specification excluded from Git.
- Exercise implementation belongs in `ex0/`, `ex1/`, `ex2/`, and `ex3/`. Each directory already has its own TASK_DECOMPOSITION.md. Keep one root README.md and AI_FAILURE_AUDIT.md.
- Use React 19, strict TypeScript, Zod 4, modular Firebase, Express 5 and Mongoose 8. Verify actual package APIs before adopting them. Record unavailable requirements as blockers.
- Preserve applicable Lab 5 patterns; document source provenance and necessary adaptations. Do not copy credentials, generated media, node_modules, old audits or Git metadata.
- Use `npm.cmd` on this Windows host. Node v24.22.0 is installed. Package checks will be documented when scripts exist; do not claim unrun checks.
- Before each task commit, run applicable available typecheck, lint, tests and `git diff --check`. Update that exercise's decomposition, inspect and stage only related files, commit one meaningful task, then push. Record real commit hashes in subsequent progress updates. Never manufacture commits or results.
- Keep secrets server-side and out of Git/logs/bundles. Only public Vite configuration uses VITE_. Use placeholder examples. No screenshots, video, traces or evidence reports.
- Tests must distinguish controlled fixtures from real Firebase, cloud, model and hosted CI verification. Missing service configuration is BLOCKED, not success.
- QA-agent patch tools require approval bound to the exact patch. Default 15 steps; exercise profile 20; hard maximum 20 and timeout. No autonomous shell/Git tool.
- Scope is Exercises 0–3; homework, separate sprint features, Sentry, PostgreSQL, offline queue and S3T Pulse are excluded.
