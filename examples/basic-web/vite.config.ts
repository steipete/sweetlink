import path from 'node:path';
import { defineConfig, type ViteDevServer } from 'vite';
import { handleHandshake, handleStatus } from './server/api.js';

function installApi({ middlewares }: Pick<ViteDevServer, 'middlewares'>) {
  middlewares.use('/api/sweetlink/handshake', (req, res, next) => {
    if (req.method !== 'POST') return next();
    void handleHandshake(res).catch(next);
  });
  middlewares.use('/api/sweetlink/status', (req, res, next) => {
    if (req.method !== 'GET') return next();
    void handleStatus(res).catch(next);
  });
}

export default defineConfig({
  server: {
    port: 4000,
    strictPort: true,
  },
  preview: {
    port: 4000,
  },
  build: {
    outDir: 'dist/client',
    emptyOutDir: true,
  },
  resolve: {
    alias: [
      {
        find: 'sweetlink/runtime/browser',
        replacement: path.resolve(import.meta.dirname, '../../src/runtime/browser/index.ts'),
      },
    ],
  },
  plugins: [{
    name: 'sweetlink-handshake',
    configureServer: installApi,
    configurePreviewServer: installApi,
  }],
});
