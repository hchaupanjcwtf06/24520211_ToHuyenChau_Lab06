# MCP server rules

Root and ex2 rules apply. This package is separately strict, including exactOptionalPropertyTypes.

- Run `npm.cmd run typecheck -w @lab06/mcp-audit-server`, `npm.cmd test -w @lab06/mcp-audit-server` and `npm.cmd run build -w @lab06/mcp-audit-server` from root.
- Use actual v2 registerTool input/output schemas and structuredContent. Expected errors must be sanitized, recoverable isError results.
- Stdio stdout carries JSON-RPC only; diagnostics use stderr. Preserve shutdown/EOF cleanup.
- HTTP stays loopback with exact Host/Origin policy. Do not add public tunnels, wildcard origins or the legacy SSE transport.
- All filesystem inspection goes through Workspace containment/bounds/redaction. No mutation tool, shell execution, credential reads or Lab5 access. Git metadata inspection is bounded execFile with fixed arguments, not shell.
