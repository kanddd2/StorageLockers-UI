import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  const { VITE_API_URL } = loadEnv(mode, process.cwd(), 'VITE_');
  const apiUrl = new URL(VITE_API_URL);
  return {
    preview: { host: 'localhost', port: 5173, strictPort: true },
    server: {
      port: 5173,
      proxy: {
        '/api': {
          target: apiUrl.origin,
          changeOrigin: true,
          rewrite: path => apiUrl.pathname.replace(/\/$/, '') + path.slice('/api'.length),
        },
      },
    },
  };
});
