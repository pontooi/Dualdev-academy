import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages base path: https://Pontooi.github.io/Dualdev-academy/
// O base deve ser o nome do repositório para GitHub Pages funcionar
export default defineConfig({
  plugins: [react()],
  server: { host: true, port: 5173 },
  preview: { host: true, port: 4173 },
  base: '/Dualdev-academy/',
});
