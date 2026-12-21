/* Todo lo que se calcula a partir de src/config/boda.json: fechas en español,
   datos del invitado que llegan en el enlace y los enlaces externos. */
import C from '../config/boda.json';

export const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
export const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
export const p2 = n => String(n).padStart(2, '0');

const [Y, M, D] = C.fecha.match(/\d+/g).map(Number);
const lim = C.confirmacion.fechaLimite.match(/\d+/g).map(Number);
export const instante = new Date(`${C.fecha}:00${C.zonaHoraria}`);

export const fecha = {
  anio: Y, mes: MESES[M - 1], numMes: M, dia: D,
  diaSemana: DIAS[new Date(Y, M - 1, D).getDay()],
  corta: `${p2(D)}.${p2(M)}.${Y}`,
  limite: `${lim[2]} de ${MESES[lim[1] - 1]}`
};

export const nombres = {
  el: C.novios.el, ella: C.novios.ella,
  completoEl: `${C.novios.el} ${C.novios.apellidoEl}`.trim(),
  completoElla: `${C.novios.ella} ${C.novios.apellidoElla}`.trim(),
  pareja: `${C.novios.el} & ${C.novios.ella}`
};

/* Invitado: el enlace personal lleva ?n=Nombre&p=2 (lo genera la hoja de Google). */
const q = new URLSearchParams(location.search);
const pases = Math.max(0, Math.min(20, parseInt(q.get('p'), 10) || 0));
/* El código (?i=K7P2Q) identifica la invitación en la hoja; nombre y pases del enlace solo se usan para mostrar
   al instante (la hoja es la que manda al confirmar). */
const codigo = (q.get('i') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10);
export const invitado = { nombre: (q.get('n') || '').trim().slice(0, 60), pases, codigo };
export const abrirDirecto = q.has('abierta');
export const verFuentes = q.has('fuentes');

/* ---------- Enlaces ---------- */
export const mapaUrl = ev => ev.mapsUrl || 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(`${ev.nombre || ''} ${ev.direccion}, ${ev.ciudad}`);
export const comoLlegarUrl = ev => ev.lat
  ? `https://www.google.com/maps/dir/?api=1&destination=${ev.lat},${ev.lng}`
  : mapaUrl(ev);

const utc = d => d.toISOString().replace(/[-:]|\.\d{3}/g, '');
const lugarTexto = ev => `${ev.nombre ? ev.nombre + ', ' : ''}${ev.direccion}, ${ev.ciudad}`;
const fin = new Date(+instante + C.duracionHoras * 36e5);
const evento = {
  titulo: `Boda de ${nombres.pareja}`,
  lugar: lugarTexto(C.eventos[0]),
  detalles: C.eventos.map(e => `${e.titulo}: ${e.hora} — ${lugarTexto(e)}${e.mapsUrl ? '\n' + e.mapsUrl : ''}`).join('\n')
};
const googleCalendarUrl = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(evento.titulo) +
  `&dates=${utc(instante)}/${utc(fin)}` +
  '&location=' + encodeURIComponent(evento.lugar) + '&details=' + encodeURIComponent(evento.detalles);

/* «Añádelo a tu calendario»: en cada teléfono se abre su propia app con el evento ya escrito; solo hay que guardar.
   - iPhone/iPad: el archivo /boda.ics (lo genera el build, ver vite.config.js) → «Añadir al calendario».
   - Android: intent de «nuevo evento» del calendario del teléfono (Google Calendar, Samsung…);
     si no hay app de calendario, Chrome abre Google Calendar en la web.
   - PC: Google Calendar en la web. */
const ua = typeof navigator === 'object' ? navigator.userAgent : '';
const esIOS = /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && typeof document === 'object' && 'ontouchend' in document);
const esAndroid = /Android/i.test(ua);
const extra = (t, k, v) => `${t}.${k}=${encodeURIComponent(v)};`;
export const calendario = esIOS
  ? { url: '/boda.ics', nuevaPestana: false }
  : esAndroid
    ? {
      url: 'intent:#Intent;action=android.intent.action.INSERT;type=vnd.android.cursor.item/event;' +
        extra('S', 'title', evento.titulo) + extra('S', 'eventLocation', evento.lugar) + extra('S', 'description', evento.detalles) +
        `l.beginTime=${+instante};l.endTime=${+fin};` + extra('S', 'browser_fallback_url', googleCalendarUrl) + 'end',
      nuevaPestana: false
    }
    : { url: googleCalendarUrl, nuevaPestana: true };

/* WhatsApp: el número se muestra como está en boda.json y el enlace usa solo los dígitos. */
const numeroWa = (C.contacto.whatsapp || '').replace(/\D/g, '');
const wa = texto => `https://wa.me/${numeroWa}?text=${encodeURIComponent(texto)}`;
export const whatsappUrl = numeroWa ? wa(`¡Hola! Tengo una consulta sobre la boda de ${nombres.pareja}.`) : '';


/* Confirmación (siempre en el formulario de la invitación, que guarda en la hoja de Google):
   - 'hoja': enlace personal (?i=CÓDIGO) → la hoja conoce sus pases y su respuesta anterior;
   - 'abierta': enlace sin código → el invitado escribe su nombre (va a la pestaña «Sin enlace» de la hoja);
   - 'pendiente': todavía no hay hoja (confirmacion.scriptUrl vacío).
   WhatsApp queda solo para dudas (soporte), no para confirmar. */
const scriptUrl = (C.confirmacion.scriptUrl || '').trim();
export const MAX_SIN_CODIGO = Math.max(1, C.confirmacion.maxSinCodigo || 4);
export const confirmacion = { tipo: !scriptUrl ? 'pendiente' : codigo ? 'hoja' : 'abierta' };

/* Hoja de confirmaciones (Apps Script). GET consulta la invitación; POST guarda la respuesta.
   El POST va como text/plain para que el navegador no haga una consulta previa (CORS). */
async function pedir(opciones) {
  const r = await fetch(opciones ? scriptUrl : `${scriptUrl}?i=${codigo}`, opciones);
  if (!r.ok) throw new Error('red');
  return r.json();
}
export const consultarInvitacion = () => pedir();
export const enviarRespuesta = ({ asiste, pases, mensaje, nombre }) =>
  pedir({ method: 'POST', body: JSON.stringify(codigo ? { i: codigo, asiste, pases, mensaje } : { nombre, asiste, pases, mensaje }) });

export default C;
