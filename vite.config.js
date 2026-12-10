import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const host = env.TAURI_DEV_HOST || process.env.TAURI_DEV_HOST;

  // In development the frontend runs separately from the API (usually inside
  // Docker). Proxying keeps the same relative "/api/v1" URL used in production.
  const apiTarget = env.VITE_DEV_API_TARGET || 'http://localhost:3000';

  return {
    plugins: [react()],
    clearScreen: false,
    server: {
      port: 1420,
      strictPort: true,
      host: host || false,
      proxy: {
        '/api': {
          target: apiTarget,
          changeOrigin: true,
        },
      },
      hmr: host
        ? {
            protocol: 'ws',
            host,
            port: 1421,
          }
        : undefined,
      watch: {
        ignored: ['**/src-tauri/**'],
      },
    },
  };
});
