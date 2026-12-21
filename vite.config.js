import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Dirección pública del sitio para la vista previa al compartir (og:image necesita la URL completa).
// Netlify la define en el build (URL); en local se puede pasar con SITIO=https://… npm run build.
const sitio = (process.env.SITIO || process.env.URL || '').replace(/\/$/, '');

export default defineConfig({
  plugins: [react(), { name: 'direccion-del-sitio', transformIndexHtml: html => html.replaceAll('%SITIO%', sitio) }],
  // Los archivos que genera Vite van a /app (llevan hash); /assets son las imágenes de la invitación.
  build: { assetsDir: 'app' },
  server: { port: 4173 },
  preview: { port: 4173 }
});
