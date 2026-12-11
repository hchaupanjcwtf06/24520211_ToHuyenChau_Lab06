# AI failure audit

This journal contains actual failures observed while implementing Lab06. It does not copy failures from Lab 5 or fabricate mistakes to meet a quota. Dates use Asia/Saigon.

## 2026-12-11 — Baseline

No implementation failures observed yet. No cloud, OAuth, model or hosted CI verification has run.

Environment observations: the first task.md read used PowerShell's default decoding and displayed mojibake; rereading with `-Encoding UTF8` returned the original text correctly. Running `npm` selected the blocked npm.ps1; subsequent commands use npm.cmd. Neither observation changed source files or required a remediation code commit.

For each actual implementation failure, record date, exact prompt/context, faulty snippet with secrets redacted, root cause, verified correction, remediation commit hash and actual test result. A remediation hash is recorded after that commit exists.
