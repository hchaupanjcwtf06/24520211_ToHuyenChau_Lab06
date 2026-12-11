import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
export default defineConfig({ root: fileURLToPath(new URL('./tests/browser/', import.meta.url)), envDir: false,
  server: { host: '127.0.0.1', port: 5175, strictPort: true, fs: { allow: [fileURLToPath(new URL('../', import.meta.url))] } },
  build: { outDir: fileURLToPath(new URL('./dist/', import.meta.url)), emptyOutDir: true } });
