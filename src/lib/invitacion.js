/* La invitación del enlace (?i=CÓDIGO), tal como está en la hoja de Google: nombre, pases, respuesta y pase QR.
   - La hoja es la única fuente: nada de esto se lee de la dirección.
   - Se recuerda en este teléfono para mostrarla al instante la próxima vez (y se vuelve a consultar igual).
   - `puede`: hay un código que la hoja reconoce. Sin eso la invitación es de solo lectura: no se puede
     confirmar, agendar, abrir mapas ni subir fotos. */
import { useSyncExternalStore } from 'react';
import { invitado, hayHoja, consultarCodigo } from './boda';
import { pedirHanzi } from './hanzi';

const GUARDADO = 'boda-invitacion';
const { codigo } = invitado;
const consultar = hayHoja && !!codigo;

function recordada() {
  try {
    const g = JSON.parse(localStorage.getItem(GUARDADO));
    return g && g.codigo === codigo ? g.datos : null;
  } catch { return null; }
}

/* estado: 'cargando' · 'lista' · 'noExiste' (la hoja no conoce el código) · 'red' (no se pudo consultar) */
let actual = { datos: consultar ? recordada() : null, estado: consultar ? 'cargando' : 'lista' };
const oyentes = new Set();
function poner(cambios) {
  actual = { ...actual, ...cambios };
  if (actual.datos) pedirHanzi(`${actual.datos.nombre}${actual.datos.titular || ''}`);
  oyentes.forEach(f => f());
}

export function guardarInvitacion(datos) {
  poner({ datos, estado: 'lista' });
  try { localStorage.setItem(GUARDADO, JSON.stringify({ codigo, datos })); } catch { /* sin almacenamiento */ }
}

export function consultarInvitacion(intento = 0) {
  if (!consultar) return;
  consultarCodigo(codigo)
    .then(r => {
      if (r.ok) { guardarInvitacion(r); return; }
      try { localStorage.removeItem(GUARDADO); } catch { /* sin almacenamiento */ }
      poner({ datos: null, estado: 'noExiste' });
    })
    .catch(() => {
      if (intento < 2) setTimeout(() => consultarInvitacion(intento + 1), 1500 * (intento + 1));
      else poner({ estado: 'red' });
    });
}
if (actual.datos) pedirHanzi(`${actual.datos.nombre}${actual.datos.titular || ''}`);
consultarInvitacion();

const suscribir = f => { oyentes.add(f); return () => oyentes.delete(f); };

export function useInvitacion() {
  const { datos, estado } = useSyncExternalStore(suscribir, () => actual);
  return {
    codigo, datos, estado,
    // Sin hoja conectada (pruebas) se muestra lo que venga en la dirección y todo queda habilitado.
    puede: hayHoja ? !!datos : true,
    nombre: datos?.nombre || invitado.nombre,
    pases: datos?.pases || invitado.pases
  };
}
