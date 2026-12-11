import { defineConfig, globalIgnores } from 'eslint/config';
import js from '@eslint/js';
import ts from 'typescript-eslint';
import hooks from 'eslint-plugin-react-hooks';
import globals from 'globals';

export default defineConfig([
  globalIgnores(['Lab05_24520211/**', '**/node_modules/**', '**/dist/**', '**/coverage/**', '**/test-results/**', '**/playwright-report/**']),
  { files: ['**/*.{js,mjs,ts,tsx}'], extends: [js.configs.recommended],
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
    rules: { 'no-eval': 'error', 'no-implied-eval': 'error', 'no-new-func': 'error' } },
  { files: ['**/*.{ts,tsx}'], extends: [ts.configs.recommended],
    rules: { '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      '@typescript-eslint/consistent-type-imports': 'error' } },
  { files: ['ex*/src/**/*.{ts,tsx}'], plugins: { 'react-hooks': hooks },
    rules: { 'react-hooks/rules-of-hooks': 'error', 'react-hooks/exhaustive-deps': 'error',
      'no-restricted-imports': ['error', { paths: ['axios', 'jquery'], patterns: ['firebase/compat/*', '@modelcontextprotocol/sdk/*'] }],
      'no-restricted-syntax': ['error', { selector: "CallExpression[callee.object.name='ReactDOM'][callee.property.name='render']", message: 'Use React 19 createRoot.' }] } },
  { files: ['ex0/src/**/*.{ts,tsx}', 'ex1/src/**/*.{ts,tsx}'],
    rules: { 'no-restricted-imports': ['error', { paths: ['axios', 'jquery', 'firebase-admin', 'cloudinary', '@google/genai'],
      patterns: ['**/server/**', 'firebase/compat/*', '@modelcontextprotocol/*'] }] } },
  { files: ['ex2/packages/mcp-audit-server/src/stdio.ts'], rules: { 'no-console': ['error', { allow: ['error', 'warn'] }] } },
]);
