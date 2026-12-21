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
export const invitado = { nombre: (q.get('n') || '').trim().slice(0, 60), pases };
export const abrirDirecto = q.has('abierta');
export const verFuentes = q.has('fuentes');

/* ---------- Enlaces ---------- */
export const mapaUrl = ev => ev.mapsUrl || 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(`${ev.nombre || ''} ${ev.direccion}, ${ev.ciudad}`);
export const comoLlegarUrl = ev => ev.lat
  ? `https://www.google.com/maps/dir/?api=1&destination=${ev.lat},${ev.lng}`
  : mapaUrl(ev);

const utc = d => d.toISOString().replace(/[-:]|\.\d{3}/g, '');
const lugarTexto = ev => `${ev.nombre ? ev.nombre + ', ' : ''}${ev.direccion}, ${ev.ciudad}`;
export const calendarioUrl = (() => {
  const [ev1] = C.eventos;
  const detalles = C.eventos.map(e => `${e.titulo}: ${e.hora} — ${lugarTexto(e)}${e.mapsUrl ? '\n' + e.mapsUrl : ''}`).join('\n');
  return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(`Boda de ${nombres.pareja}`) +
    `&dates=${utc(instante)}/${utc(new Date(+instante + C.duracionHoras * 36e5))}` +
    '&location=' + encodeURIComponent(lugarTexto(ev1)) + '&details=' + encodeURIComponent(detalles);
})();

/* WhatsApp: el número se muestra como está en boda.json y el enlace usa solo los dígitos. */
const numeroWa = (C.contacto.whatsapp || '').replace(/\D/g, '');
const wa = texto => `https://wa.me/${numeroWa}?text=${encodeURIComponent(texto)}`;
export const whatsappUrl = numeroWa ? wa(`¡Hola! Tengo una consulta sobre la boda de ${nombres.pareja}.`) : '';

const mailto = (asunto, cuerpo) => `mailto:${C.contacto.correo}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(cuerpo)}`;
export const correoUrl = C.contacto.correo ? mailto(`Boda ${nombres.pareja}`, '¡Hola! ') : '';

/* Confirmación: Google Forms prellenado con el nombre y los pases del invitado.
   Si todavía no hay formulario, se confirma por WhatsApp (o, sin número, por correo) con el mensaje ya redactado. */
export const confirmacion = (() => {
  const { formularioUrl, campoNombre, campoPases } = C.confirmacion;
  if (formularioUrl) {
    const u = new URL(formularioUrl);
    if (campoNombre && invitado.nombre) u.searchParams.set(campoNombre, invitado.nombre);
    if (campoPases && invitado.pases) u.searchParams.set(campoPases, invitado.pases);
    const embebido = new URL(u); embebido.searchParams.set('embedded', 'true');
    return { tipo: 'formulario', url: u.toString(), embebido: embebido.toString() };
  }
  if (numeroWa) {
    return {
      tipo: 'whatsapp',
      url: wa(`¡Hola ${nombres.pareja}! Confirmo mi asistencia a su boda.` +
        (invitado.nombre ? `\nNombre: ${invitado.nombre}` : '') +
        (invitado.pases ? `\nPases: ${invitado.pases}` : ''))
    };
  }
  if (C.contacto.correo) {
    return {
      tipo: 'correo',
      url: mailto(`Confirmo asistencia — Boda ${nombres.pareja}`,
        `¡Hola ${nombres.pareja}!\n\nConfirmo mi asistencia a su boda.\n\n` +
        `Nombre: ${invitado.nombre}\nNúmero de pases: ${invitado.pases || ''}\n\n¡Nos vemos!`)
    };
  }
  return { tipo: 'ninguno', url: '' };
})();

export default C;
