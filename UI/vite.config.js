import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Cheat: Configures Vite with React support and Tailwind CSS v4 plugin.
export default defineConfig({
  plugins: [react(), tailwindcss()],
});
