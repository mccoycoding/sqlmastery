import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { copyFileSync, existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

/**
 * Copies sql.js's WASM binaries into the served root so the browser can fetch
 * them at runtime. Done as a plugin (not a manual copy) so the files never
 * drift out of sync with the installed sql.js version. sql.js requests the
 * `-browser` variant in browsers; we ship both to be safe.
 */
function sqlJsWasm(): Plugin {
  const files = ['sql-wasm-browser.wasm', 'sql-wasm.wasm'];
  const from = (f: string) => resolve('node_modules/sql.js/dist', f);
  return {
    name: 'copy-sqljs-wasm',
    configureServer(server) {
      // Dev: serve straight from node_modules via a middleware.
      server.middlewares.use((req, res, next) => {
        const f = files.find((x) => req.url === `/${x}`);
        if (f && existsSync(from(f))) {
          res.setHeader('Content-Type', 'application/wasm');
          res.end(readFileSync(from(f)));
          return;
        }
        next();
      });
    },
    // Build: emit the wasm into dist root.
    closeBundle() {
      for (const f of files) {
        if (existsSync(from(f))) copyFileSync(from(f), resolve('dist', f));
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), sqlJsWasm()],
  // sql.js is a CommonJS module. It MUST be pre-bundled (esbuild converts
  // CJS→ESM) so `import initSqlJs from 'sql.js'` resolves a default export in
  // dev. Excluding it here breaks the dev server with "does not provide an
  // export named 'default'". The WASM binary is handled separately by the
  // sqlJsWasm() plugin, so no exclusion is needed.
  optimizeDeps: { include: ['sql.js'] },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('monaco-editor') || id.includes('@monaco-editor')) {
            return 'monaco';
          }
        },
      },
    },
  },
});
