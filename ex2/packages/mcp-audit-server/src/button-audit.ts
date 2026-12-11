import ts from 'typescript';
import type { Workspace } from './workspace.js';
import type { Finding } from './findings.js';

export async function auditButtons(workspace: Workspace, requestedPath?: string) {
  const files = requestedPath ? [requestedPath] : (await workspace.files()).filter(path => /\.[jt]sx$/.test(path));
  const findings: Finding[] = []; let scannedFiles = 0;
  for (const path of files) {
    let source: string;
    try { source = await workspace.read(path); } catch (error) { if (requestedPath) throw error; else continue; }
    const file = ts.createSourceFile(path, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX); scannedFiles++;
    function visit(node: ts.Node) {
      if (findings.length >= 500) return;
      if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
        const tag = node.tagName.getText(file);
        const attributes = new Map(node.attributes.properties.filter(ts.isJsxAttribute).map(attribute => [attribute.name.getText(file), attribute]));
        const line = file.getLineAndCharacterOfPosition(node.getStart(file)).line + 1;
        if (tag === 'div' && attributes.has('onClick')) findings.push({ path, line, category: 'clickable_div' });
        if (tag === 'button') {
          const children = ts.isJsxOpeningElement(node) && ts.isJsxElement(node.parent) ? node.parent.children : [];
          const visible = children.some(child => ts.isJsxText(child) ? !!child.text.trim() : ts.isJsxExpression(child) && !!child.expression);
          const labelled = ['aria-label', 'aria-labelledby'].some(name => {
            const value = attributes.get(name)?.initializer;
            return value && (!ts.isStringLiteral(value) || !!value.text.trim());
          });
          if (!visible && !labelled) findings.push({ path, line, category: 'button_name' });
          if (attributes.has('data-toggle') && !attributes.has('aria-pressed') && !attributes.has('aria-expanded')) findings.push({ path, line, category: 'toggle_state' });
        }
      }
      ts.forEachChild(node, visit);
    }
    visit(file);
  }
  return { findings: findings.slice(0, 500), scannedFiles,
    limitations: ['Static JSX heuristics, not a WCAG compliance result. Dynamic names, spread props and CSS visibility need live inspection.'] };
}
