/* Imagen del pase (PNG) para guardar en el teléfono: nombres, QR, invitación y pases, con los colores de la invitación. */
import { matrizQR } from '../components/CodigoQR';

const ANCHO = 1080, ALTO = 1800;

function ajustar(ctx, texto, peso, tam, familia, max) {
  do { ctx.font = `${peso} ${tam}px ${familia}`; tam -= 2; } while (ctx.measureText(texto).width > max && tam > 20);
}

/* datos: { pareja, encabezado, fecha, qr, codigo, filas: [[etiqueta, valor]…], pie: [líneas] } */
export async function imagenPase({ pareja, encabezado, fecha, qr, codigo, filas, pie }) {
  try { await document.fonts.ready; } catch { /* sin API de fuentes: se dibuja con la que haya */ }
  const estilo = getComputedStyle(document.documentElement);
  const v = n => estilo.getPropertyValue(n).trim();
  const titulo = v('--fuente-titulo') || 'serif';
  const texto = getComputedStyle(document.body).fontFamily || 'serif';
  const vino = v('--vino') || '#be132d', vinoOsc = v('--vino-osc') || '#8f0e22', oro = v('--oro') || '#c6a45c';
  const tinta = v('--tinta') || '#1d1715', suave = v('--tinta-suave') || '#4f4540';

  const lienzo = document.createElement('canvas');
  lienzo.width = ANCHO; lienzo.height = ALTO;
  const ctx = lienzo.getContext('2d');
  ctx.fillStyle = v('--papel') || '#fdfbf8';
  ctx.fillRect(0, 0, ANCHO, ALTO);
  ctx.strokeStyle = oro; ctx.lineWidth = 4; ctx.strokeRect(34, 34, ANCHO - 68, ALTO - 68);
  ctx.strokeStyle = vino; ctx.lineWidth = 1.5; ctx.strokeRect(48, 48, ANCHO - 96, ALTO - 96);
  ctx.fillStyle = vino; ctx.fillRect(34, 34, ANCHO - 68, 14);

  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  const cx = ANCHO / 2, max = ANCHO - 200;
  ctx.fillStyle = vinoOsc;
  ctx.font = `600 34px ${texto}`;
  try { ctx.letterSpacing = '8px'; } catch { /* navegador sin letterSpacing en canvas */ }
  ctx.fillText(encabezado.toUpperCase(), cx, 150);
  try { ctx.letterSpacing = '0px'; } catch { /* igual */ }
  ctx.fillStyle = vino;
  ajustar(ctx, pareja, 400, 130, titulo, max);
  ctx.fillText(pareja, cx, 300);
  ctx.fillStyle = suave;
  const dia = fecha.charAt(0).toUpperCase() + fecha.slice(1);
  ajustar(ctx, dia, 400, 40, texto, max);
  ctx.fillText(dia, cx, 372);

  // QR sobre blanco, con borde dorado
  const m = matrizQR(qr), n = m.length, lado = 600, modulo = Math.floor(lado / (n + 4));
  const real = modulo * (n + 4), x0 = Math.round(cx - real / 2), y0 = 430;
  ctx.fillStyle = '#fff'; ctx.fillRect(x0 - 14, y0 - 14, real + 28, real + 28);
  ctx.strokeStyle = oro; ctx.lineWidth = 3; ctx.strokeRect(x0 - 14, y0 - 14, real + 28, real + 28);
  ctx.fillStyle = tinta;
  m.forEach((fila, f) => fila.forEach((oscuro, c) => { if (oscuro) ctx.fillRect(x0 + (c + 2) * modulo, y0 + (f + 2) * modulo, modulo, modulo); }));
  let y = y0 + real + 78;
  ctx.fillStyle = tinta;
  ctx.font = '700 44px ui-monospace, Menlo, Consolas, monospace';
  ctx.fillText(codigo, cx, y);

  y += 50;
  ctx.fillStyle = oro; ctx.fillRect(cx - 160, y, 320, 2);
  y += 30;
  filas.forEach(([etiqueta, valor], i) => {
    y += 46;
    ctx.fillStyle = suave; ctx.font = `400 30px ${texto}`;
    ctx.fillText(etiqueta, cx, y);
    y += i === 0 ? 62 : 50;
    ctx.fillStyle = i === 0 ? vinoOsc : tinta;
    ajustar(ctx, valor, 600, i === 0 ? 60 : 44, texto, max);
    ctx.fillText(valor, cx, y);
    y += 8;
  });

  ctx.fillStyle = suave;
  pie.forEach((linea, i) => {
    ajustar(ctx, linea, 400, 30, texto, max);
    ctx.fillText(linea, cx, ALTO - 96 - (pie.length - 1 - i) * 42);
  });

  return new Promise(ok => lienzo.toBlob(ok, 'image/png'));
}

/* En el teléfono abre «Compartir / Guardar imagen»; en la computadora la descarga. */
export async function guardarImagen(blob, nombre) {
  const archivo = new File([blob], nombre, { type: 'image/png' });
  const tactil = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
  if (tactil && navigator.canShare?.({ files: [archivo] })) {
    try { await navigator.share({ files: [archivo] }); return; } catch (e) { if (e?.name === 'AbortError') return; }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = nombre;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
