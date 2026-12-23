/* Todo lo que se calcula a partir de src/config/boda.json: fechas en cada idioma,
   datos del invitado que llegan en el enlace y los enlaces externos. */
import C from '../config/boda.json';

export const p2 = n => String(n).padStart(2, '0');

/* ---------- Idiomas ----------
   La invitación se muestra en español o en chino simplificado; el invitado elige en la portada.
   Lo que viene de boda.json se traduce con boda.json → "traducciones" → "zh": solo se escribe lo que cambia
   (los arreglos se completan por posición). */
export const IDIOMAS = ['es', 'zh'];
const MESES = {
  es: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'],
  zh: ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月']
};
const DIAS = {
  es: ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'],
  zh: ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六']
};

const [Y, M, D] = C.fecha.match(/\d+/g).map(Number);
const lim = C.confirmacion.fechaLimite.match(/\d+/g).map(Number);
export const instante = new Date(`${C.fecha}:00${C.zonaHoraria}`);

export const fechaEn = idioma => {
  const zh = idioma === 'zh';
  return {
    anio: Y, mes: MESES[idioma][M - 1], numMes: M, dia: D,
    diaSemana: DIAS[idioma][new Date(Y, M - 1, D).getDay()],
    corta: `${p2(D)}.${p2(M)}.${Y}`,
    mesAnio: zh ? `${Y}年${M}月` : `${MESES.es[M - 1]} ${Y}`,
    limite: zh ? `${lim[1]}月${lim[2]}日` : `${lim[2]} de ${MESES.es[lim[1] - 1]}`
  };
};
export const fecha = fechaEn('es');   // para la página de muestra de fuentes (?fuentes)

/* Une la traducción sobre la configuración base: objetos campo por campo y arreglos por posición. */
function unir(base, extra) {
  if (extra === undefined || extra === null) return base;
  if (Array.isArray(base) && Array.isArray(extra)) return base.map((b, i) => unir(b, extra[i]));
  if (base && typeof base === 'object' && typeof extra === 'object' && !Array.isArray(extra)) {
    const r = { ...base };
    Object.keys(extra).forEach(k => { r[k] = unir(base[k], extra[k]); });
    return r;
  }
  return extra;
}
const porIdioma = {};
export const datosEn = idioma => (porIdioma[idioma] ||= idioma === 'es' ? C : unir(C, C.traducciones?.[idioma]));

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
/* Idioma al abrir: el que eligió antes en este teléfono, si no el del enlace (?l=zh, lo pone la hoja) y si no el del teléfono. */
const GUARDADO_IDIOMA = 'boda-idioma';
export function idiomaInicial() {
  let guardado = null;
  try { guardado = localStorage.getItem(GUARDADO_IDIOMA); } catch { /* sin almacenamiento */ }
  const pedido = (q.get('l') || '').toLowerCase().slice(0, 2);
  const telefono = typeof navigator === 'object' && /^zh/i.test(navigator.language || '') ? 'zh' : 'es';
  return [guardado, pedido, telefono].find(l => IDIOMAS.includes(l)) || 'es';
}
export function guardarIdioma(idioma) {
  try { localStorage.setItem(GUARDADO_IDIOMA, idioma); } catch { /* sin almacenamiento */ }
}
export const verFuentes = q.has('fuentes');
/* /subir: página para que los invitados suban sus fotos y videos (ver src/pages/SubirFotos.jsx).
   Se abre dentro de la misma app (sin recargar) para que la canción siga sonando. */
export const esSubir = () => location.pathname.replace(/\/+$/, '') === '/subir';
export function navegar(url) {
  history.pushState({ interno: true }, '', url);
  dispatchEvent(new PopStateEvent('popstate', { state: { interno: true } }));
}

/* ---------- Enlaces ---------- */
export const mapaUrl = ev => ev.mapsUrl || 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(`${ev.nombre || ''} ${ev.direccion}, ${ev.ciudad}`);
/* «Cómo llegar»: ruta hacia el lugar tal como está en Google Maps (por su placeId). Con solo las coordenadas,
   Maps elegía la dirección o el negocio más cercano al punto y mostraba otro sitio. */
const destino = ev => encodeURIComponent(`${ev.nombre ? ev.nombre + ', ' : ''}${ev.ciudad}`);
export const comoLlegarUrl = ev => ev.placeId
  ? `https://www.google.com/maps/dir/?api=1&destination=${destino(ev)}&destination_place_id=${ev.placeId}`
  : mapaUrl(ev);
/* Recorrido en auto de un lugar al otro (botón bajo el mapa). */
export const recorridoUrl = (a, b) => 'https://www.google.com/maps/dir/?api=1&travelmode=driving' +
  (a.placeId ? `&origin=${destino(a)}&origin_place_id=${a.placeId}` : `&origin=${a.lat},${a.lng}`) +
  (b.placeId ? `&destination=${destino(b)}&destination_place_id=${b.placeId}` : `&destination=${b.lat},${b.lng}`);

const utc = d => d.toISOString().replace(/[-:]|\.\d{3}/g, '');
const lugarTexto = ev => `${ev.nombre ? ev.nombre + ', ' : ''}${ev.direccion}, ${ev.ciudad}`;
const fin = new Date(+instante + C.duracionHoras * 36e5);

/* «Añádelo a tu calendario»: en cada teléfono se abre su propia app con el evento ya escrito; solo hay que guardar.
   - iPhone/iPad: el archivo /boda.ics o /boda-zh.ics (lo genera el build, ver vite.config.js) → «Añadir al calendario».
   - Android: se abre la app Google Calendar en «nuevo evento» (enlace calendar.google.com/calendar/event dirigido
     a la app). El intent genérico de «insertar evento» no sirve desde una página: Chrome solo abre apps que aceptan
     enlaces web, lo descartaba y mandaba siempre al navegador. Si el teléfono no tiene la app, abre Google Calendar web.
   - PC: Google Calendar en la web. */
const ua = typeof navigator === 'object' ? navigator.userAgent : '';
const esIOS = /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && typeof document === 'object' && 'ontouchend' in document);
const esAndroid = /Android/i.test(ua);
const extra = (t, k, v) => `${t}.${k}=${encodeURIComponent(v)};`;
export const tituloEvento = idioma => (idioma === 'zh' ? `${nombres.pareja} 的婚礼` : `Boda de ${nombres.pareja}`);

export function calendarioEn(idioma) {
  const datos = datosEn(idioma);
  const evento = {
    titulo: tituloEvento(idioma),
    lugar: lugarTexto(datos.eventos[0]),
    detalles: datos.eventos.map(e => `${e.titulo}: ${e.hora} — ${lugarTexto(e)}${e.mapsUrl ? '\n' + e.mapsUrl : ''}`).join('\n')
  };
  const consulta = '?action=TEMPLATE&text=' + encodeURIComponent(evento.titulo) +
    `&dates=${utc(instante)}/${utc(fin)}` +
    '&location=' + encodeURIComponent(evento.lugar) + '&details=' + encodeURIComponent(evento.detalles);
  const web = 'https://calendar.google.com/calendar/render' + consulta;
  if (esIOS) return { url: idioma === 'es' ? '/boda.ics' : `/boda-${idioma}.ics`, nuevaPestana: false };
  if (esAndroid) return {
    url: `intent://calendar.google.com/calendar/event${consulta}#Intent;scheme=https;package=com.google.android.calendar;` +
      extra('S', 'browser_fallback_url', web) + 'end',
    nuevaPestana: false
  };
  return { url: web, nuevaPestana: true };
}

/* WhatsApp: el número se muestra como está en boda.json y el enlace usa solo los dígitos. */
const numeroWa = (C.contacto.whatsapp || '').replace(/\D/g, '');
const wa = texto => `https://wa.me/${numeroWa}?text=${encodeURIComponent(texto)}`;
export const whatsappEn = idioma => !numeroWa ? '' : wa(idioma === 'zh'
  ? `你好！我想咨询一下${nombres.pareja}婚礼的事。`
  : `¡Hola! Tengo una consulta sobre la boda de ${nombres.pareja}.`);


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
export const hayHoja = !!scriptUrl;

/* Fotos de los invitados: van a una carpeta privada del Drive de los novios, a través del mismo Apps Script.
   Solo con el código personal de la invitación; nadie ve lo que suben los demás. */
export const consultarCodigo = cod => fetch(`${scriptUrl}?i=${encodeURIComponent(cod)}`).then(r => r.json());
export const subirArchivo = ({ i, nombre, tipo, datos }) =>
  fetch(scriptUrl, { method: 'POST', body: JSON.stringify({ accion: 'subir', i, nombre, tipo, datos }) })
    .then(r => { if (!r.ok) throw new Error('red'); return r.json(); });

/* «2027-01-16» → «16 de enero» / «1月16日». */
export function diaTexto(iso, idioma) {
  const [, m, d] = String(iso).match(/\d+/g).map(Number);
  return idioma === 'zh' ? `${m}月${d}日` : `${d} de ${MESES.es[m - 1]}`;
}
export const enviarRespuesta = ({ asiste, pases, mensaje, nombre }) =>
  pedir({ method: 'POST', body: JSON.stringify(codigo ? { i: codigo, asiste, pases, mensaje } : { nombre, asiste, pases, mensaje }) });

export default C;
