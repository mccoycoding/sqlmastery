/**
 * Point @monaco-editor/react at the locally-bundled monaco-editor package
 * instead of the default CDN. This makes the editor work offline, keeps the app
 * self-contained on Vercel (no third-party CDN dependency at runtime), and
 * bundles worker scripts through Vite.
 *
 * Imported once for its side effect before any editor mounts.
 */
import { loader } from '@monaco-editor/react';
import * as monaco from 'monaco-editor';
import editorWorker from 'monaco-editor/esm/vs/editor/editor.worker?worker';

// Route Monaco's web-worker requests to the Vite-bundled worker.
self.MonacoEnvironment = {
  getWorker() {
    return new editorWorker();
  },
};

loader.config({ monaco });
