import { McpServer } from '@modelcontextprotocol/server';

export function createAuditServer() {
  return new McpServer({ name: 'lab06-audit', version: '1.0.0' });
}
