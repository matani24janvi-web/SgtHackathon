import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Cheat: Configures Vite with React support and Tailwind CSS v4 plugin.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const proxy = { '/api': { target: env.VITE_BACKEND_URL || 'http://localhost:8081', changeOrigin: true } };
  return {
    plugins: [react(), tailwindcss()],
    server: {
      host: '0.0.0.0',
      allowedHosts: ['reputably-survey-legacy.ngrok-free.dev'],
      proxy,
    },
    preview: { proxy },
  };
});
