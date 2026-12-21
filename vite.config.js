import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Los archivos que genera Vite van a /app (llevan hash); /assets son las imágenes de la invitación.
  build: { assetsDir: 'app' },
  server: { port: 4173 },
  preview: { port: 4173 }
});
