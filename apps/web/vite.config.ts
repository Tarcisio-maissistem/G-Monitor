import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // GM_API (opcional): aponta o painel local para outro servidor — ex.: provar um visual novo
    // com os dados reais antes de publicar. Sem a variavel, segue no backend local (6060).
    proxy: {
      '/api': { target: process.env.GM_API ?? 'http://localhost:6060', changeOrigin: true, secure: true },
      '/downloads': { target: process.env.GM_API ?? 'http://localhost:6060', changeOrigin: true, secure: true },
      '/ws': { target: 'ws://localhost:6060', ws: true },
    },
  },
  build: {
    target: 'es2022',
    sourcemap: true,
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom'],
          query: ['@tanstack/react-query'],
          charts: ['recharts'],
        },
      },
    },
  },
});
