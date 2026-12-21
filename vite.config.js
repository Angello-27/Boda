import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Dirección pública del sitio para la vista previa al compartir (og:image necesita la URL completa).
// Netlify la define en el build (URL); en local se puede pasar con SITIO=https://… npm run build.
const sitio = (process.env.SITIO || process.env.URL || '').replace(/\/$/, '');

/* /boda.ics y /boda-zh.ics: el evento de la boda para «Añádelo a tu calendario» en iPhone/iPad (se abre en
   Calendario con el evento listo para guardar). Se arma con los mismos datos de src/config/boda.json; en chino,
   con sus traducciones (boda.json → traducciones.zh, unidas igual que en src/lib/boda.js). */
const unir = (base, extra) => {
  if (extra == null) return base;
  if (Array.isArray(base) && Array.isArray(extra)) return base.map((b, i) => unir(b, extra[i]));
  if (base && typeof base === 'object' && typeof extra === 'object' && !Array.isArray(extra)) {
    const r = { ...base };
    Object.keys(extra).forEach(k => { r[k] = unir(base[k], extra[k]); });
    return r;
  }
  return extra;
};
function calendarioIcs(idioma = 'es') {
  const base = JSON.parse(readFileSync(new URL('./src/config/boda.json', import.meta.url), 'utf8'));
  const C = idioma === 'es' ? base : unir(base, base.traducciones?.[idioma]);
  const zh = idioma === 'zh';
  const inicio = new Date(`${C.fecha}:00${C.zonaHoraria}`);
  const fin = new Date(+inicio + C.duracionHoras * 36e5);
  const utc = d => d.toISOString().replace(/[-:]|\.\d{3}/g, '');
  const lugar = ev => `${ev.nombre ? ev.nombre + ', ' : ''}${ev.direccion}, ${ev.ciudad}`;
  const esc = t => String(t).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
  // Líneas de 75 bytes como máximo (RFC 5545), sin partir un carácter acentuado.
  const doblar = linea => {
    const partes = [];
    let actual = '';
    for (const ch of linea) {
      const limite = partes.length ? 74 : 75;
      if (Buffer.byteLength(actual + ch) > limite) { partes.push(actual); actual = ''; }
      actual += ch;
    }
    partes.push(actual);
    return partes.join('\r\n ');
  };
  const pareja = `${C.novios.el} & ${C.novios.ella}`;
  const detalles = C.eventos.map(e => `${e.titulo}: ${e.hora} — ${lugar(e)}${e.mapsUrl ? '\n' + e.mapsUrl : ''}`).join('\n');
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Invitacion de boda//ES', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:boda-${utc(inicio)}@invitacion`,
    `DTSTAMP:${utc(new Date())}`,
    `DTSTART:${utc(inicio)}`,
    `DTEND:${utc(fin)}`,
    `SUMMARY:${esc(zh ? `${pareja} 的婚礼` : `Boda de ${pareja}`)}`,
    `LOCATION:${esc(lugar(C.eventos[0]))}`,
    `DESCRIPTION:${esc(detalles)}`,
    ...(sitio ? [`URL:${sitio}/`] : []),
    'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc(zh ? `明天是${pareja}的婚礼` : `Mañana es la boda de ${pareja}`)}`, 'TRIGGER:-P1D', 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR', ''
  ].map(doblar).join('\r\n');
}

const archivoCalendario = {
  name: 'calendario-ics',
  generateBundle() {
    this.emitFile({ type: 'asset', fileName: 'boda.ics', source: calendarioIcs('es') });
    this.emitFile({ type: 'asset', fileName: 'boda-zh.ics', source: calendarioIcs('zh') });
  },
  configureServer(server) {
    const servir = idioma => (_, res) => { res.setHeader('Content-Type', 'text/calendar; charset=utf-8'); res.end(calendarioIcs(idioma)); };
    server.middlewares.use('/boda-zh.ics', servir('zh'));
    server.middlewares.use('/boda.ics', servir('es'));
  }
};

export default defineConfig({
  plugins: [react(), { name: 'direccion-del-sitio', transformIndexHtml: html => html.replaceAll('%SITIO%', sitio) }, archivoCalendario],
  // Los archivos que genera Vite van a /app (llevan hash); /assets son las imágenes de la invitación.
  build: { assetsDir: 'app' },
  server: { port: 4173 },
  preview: { port: 4173 }
});
