/* /control — panel para la entrada de la boda (solo los novios y quienes reciban a los invitados).
   - Se entra con el enlace secreto del menú «Boda → Enlace del panel de control de pases» de la hoja de Google
     (…/control#k=LLAVE): sin contraseña, se reparte a quienes reciben a los invitados. La llave queda guardada en
     ese teléfono y se quita de la barra de direcciones.
   - Escanea el pase QR con la cámara: la hoja comprueba la firma y devuelve la invitación; se ve a nombre de
     quién está el pase, si confirmó, cuántos pases usará y cuántas personas ya ingresaron.
   - Registra el ingreso (columna «Ingresaron» y pestaña «Ingresos» de la hoja).
   - Lista con buscador para registrar a mano si alguien no trae el QR. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { nombres, hayHoja, control } from '../lib/boda';
import './control.css';

const GUARDADA = 'boda-control';
const ERRORES = {
  clave: 'Este enlace ya no es válido. Pide a los novios el enlace nuevo del panel.',
  'sin-clave': 'El panel aún no está activado: en la hoja abre Boda → Enlace del panel de control de pases.',
  qr: 'Este QR no es un pase válido de la boda.', cupo: 'No se puede: supera los pases de la invitación.',
  codigo: 'No se encontró la invitación.', red: 'Sin conexión con la hoja. Inténtalo otra vez.'
};
/* La llave llega en el enlace (#k=…): se guarda en este teléfono y se quita de la dirección para que no quede
   a la vista ni en el historial. Después basta abrir /control. */
function llaveInicial() {
  const k = (location.hash.match(/k=([A-Za-z0-9]+)/) || [])[1] || '';
  if (k) history.replaceState(history.state, '', location.pathname);
  try {
    if (k) localStorage.setItem(GUARDADA, k);
    return k || localStorage.getItem(GUARDADA) || '';
  } catch { return k; }
}
const LADO = { Novia: nombres.ella, Novio: nombres.el };
const sinTildes = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/* Cámara + lector de QR. Usa el detector del navegador si existe (Android/Chrome) y, si no, jsQR (iPhone). */
function Escaner({ alLeer, alCerrar }) {
  const video = useRef(null);
  const [error, setError] = useState('');
  useEffect(() => {
    let vivo = true, flujo, cuadro, detector, jsQR;
    const lienzo = document.createElement('canvas');
    const ctx = lienzo.getContext('2d', { willReadFrequently: true });
    async function leer() {
      if (!vivo) return;
      const v = video.current;
      if (v && v.readyState >= 2 && v.videoWidth) {
        try {
          let texto = '';
          if (detector) {
            const r = await detector.detect(v);
            texto = r[0]?.rawValue || '';
          } else {
            const k = Math.min(1, 720 / Math.max(v.videoWidth, v.videoHeight));
            lienzo.width = Math.round(v.videoWidth * k); lienzo.height = Math.round(v.videoHeight * k);
            ctx.drawImage(v, 0, 0, lienzo.width, lienzo.height);
            const img = ctx.getImageData(0, 0, lienzo.width, lienzo.height);
            texto = jsQR(img.data, img.width, img.height, { inversionAttempts: 'dontInvert' })?.data || '';
          }
          if (texto && vivo) { vivo = false; navigator.vibrate?.(80); alLeer(texto); return; }
        } catch { /* cuadro ilegible: se intenta con el siguiente */ }
      }
      cuadro = setTimeout(leer, 160);
    }
    (async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) throw new Error('sin-camara');
        flujo = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 } }, audio: false });
        if (!vivo) { flujo.getTracks().forEach(t => t.stop()); return; }
        video.current.srcObject = flujo;
        await video.current.play().catch(() => {});
        try {
          if ('BarcodeDetector' in window && (await window.BarcodeDetector.getSupportedFormats()).includes('qr_code')) {
            detector = new window.BarcodeDetector({ formats: ['qr_code'] });
          }
        } catch { /* sin detector propio */ }
        if (!detector) jsQR = (await import('jsqr')).default;
        leer();
      } catch (e) {
        setError(e?.name === 'NotAllowedError'
          ? 'El navegador no tiene permiso para usar la cámara. Actívalo en los ajustes del sitio y vuelve a intentar.'
          : 'No se pudo abrir la cámara en este dispositivo. Usa el buscador de la lista.');
      }
    })();
    return () => { vivo = false; clearTimeout(cuadro); flujo?.getTracks().forEach(t => t.stop()); };
  }, []);
  return (
    <div className="ct-escaner" role="dialog" aria-label="Escanear pase QR">
      <video ref={video} playsInline muted />
      {!error && <span className="ct-mira" aria-hidden="true" />}
      <p className={error ? 'ct-error' : ''}>{error || 'Apunta al código QR del pase'}</p>
      <button type="button" className="ct-btn" onClick={alCerrar}>Cerrar</button>
    </div>
  );
}

/* Ficha de una invitación: quién es, qué confirmó y el registro de ingreso. */
function Ficha({ inv, porQr, ocupado, error, alIngresar, alCerrar }) {
  const quedan = inv.pases - inv.ingresaron;
  const porConfirmar = Math.max(0, inv.asistiran - inv.ingresaron);
  const [n, setN] = useState(Math.max(1, Math.min(quedan, porConfirmar || 1)));
  useEffect(() => { setN(Math.max(1, Math.min(quedan, porConfirmar || 1))); }, [inv.ingresaron, inv.codigo]);
  const si = inv.estado === 'Sí';
  const completo = si && inv.ingresaron >= inv.asistiran;
  let tono = 'ok', titulo = 'Pase válido';
  if (quedan <= 0) { tono = 'mal'; titulo = 'Pases agotados'; }
  else if (completo) { tono = 'aviso'; titulo = 'Ya ingresaron todos los confirmados'; }
  else if (inv.estado === 'No') { tono = 'aviso'; titulo = 'Avisó que NO asistiría'; }
  else if (!si) { tono = 'aviso'; titulo = 'No confirmó su asistencia'; }
  else if (inv.ingresaron > 0) { tono = 'aviso'; titulo = 'Pase ya usado en parte'; }
  else if (!porQr) titulo = 'Confirmó su asistencia';

  return (
    <div className="ct-capa" role="dialog" aria-label={inv.nombre}>
      <div className={`ct-ficha ${tono}`}>
        <p className="ct-veredicto">{titulo}</p>
        <p className="ct-etq">Pase a nombre de</p>
        <p className="ct-titular">{inv.titular || '— sin titular —'}</p>
        <dl>
          {inv.titular !== inv.nombre && <div><dt>Invitación</dt><dd>{inv.nombre}</dd></div>}
          <div><dt>De parte de</dt><dd>{LADO[inv.lado] ? `${LADO[inv.lado]} (${inv.lado.toLowerCase()})` : '—'}</dd></div>
          <div><dt>Confirmó</dt><dd>{si ? `${inv.asistiran} de ${inv.pases} pases` : inv.estado === 'No' ? 'No asistirá' : 'Sin respuesta'}</dd></div>
          {si && <div><dt>Usa todos los pases</dt><dd>{inv.asistiran >= inv.pases ? 'Sí' : `No, deja ${inv.pases - inv.asistiran} libre${inv.pases - inv.asistiran === 1 ? '' : 's'}`}</dd></div>}
          <div><dt>Ya ingresaron</dt><dd><b>{inv.ingresaron}</b> de {si ? inv.asistiran : inv.pases}</dd></div>
          <div><dt>Código</dt><dd className="ct-mono">{inv.codigo}</dd></div>
        </dl>
        {error && <p className="ct-error" role="alert">{error}</p>}
        {quedan > 0 && (
          <div className="ct-ingreso">
            <span>Ingresan ahora</span>
            <div className="ct-paso">
              <button type="button" onClick={() => setN(v => Math.max(1, v - 1))} disabled={n <= 1} aria-label="Una persona menos">−</button>
              <b aria-live="polite">{n}</b>
              <button type="button" onClick={() => setN(v => Math.min(quedan, v + 1))} disabled={n >= quedan} aria-label="Una persona más">+</button>
            </div>
            {si && n > porConfirmar && <p className="ct-nota">Atención: son más personas de las que confirmó.</p>}
            <button type="button" className="ct-btn principal" disabled={ocupado} onClick={() => alIngresar(n)}>
              {ocupado ? 'Guardando…' : `Registrar ingreso de ${n}`}
            </button>
          </div>
        )}
        <div className="ct-pie">
          {inv.ingresaron > 0 && <button type="button" className="ct-btn" disabled={ocupado} onClick={() => alIngresar(-1)}>Deshacer 1 ingreso</button>}
          <button type="button" className="ct-btn" onClick={alCerrar}>Cerrar</button>
        </div>
      </div>
    </div>
  );
}

const FILTROS = [
  ['todos', 'Todos', () => true],
  ['si', 'Confirmados', i => i.estado === 'Sí'],
  ['falta', 'Por ingresar', i => i.estado === 'Sí' && i.ingresaron < i.asistiran],
  ['dentro', 'Ingresaron', i => i.ingresaron > 0],
  ['pend', 'Sin responder', i => i.estado !== 'Sí' && i.estado !== 'No'],
  ['no', 'No asisten', i => i.estado === 'No']
];

export default function Control() {
  const [clave, setClave] = useState(llaveInicial);
  const [lista, setLista] = useState(null);
  const [estado, setEstado] = useState(clave ? 'cargando' : 'clave');   // clave (sin enlace válido) · cargando · panel
  const [error, setError] = useState('');
  const [escaner, setEscaner] = useState(false);
  const [ficha, setFicha] = useState(null);        // { inv, porQr }
  const [errorFicha, setErrorFicha] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const [busca, setBusca] = useState('');
  const [filtro, setFiltro] = useState('todos');

  useEffect(() => { document.title = `Control de pases · ${nombres.pareja}`; document.documentElement.lang = 'es'; }, []);

  const mensaje = r => ERRORES[r?.error] || ERRORES.red;
  async function cargar(k = clave) {
    setError('');
    try {
      const r = await control(k, 'lista');
      if (!r.ok) {
        if (['clave', 'sin-clave'].includes(r.error)) { try { localStorage.removeItem(GUARDADA); } catch { /* nada */ } setClave(''); setEstado('clave'); }
        setError(mensaje(r));
        return;
      }
      try { localStorage.setItem(GUARDADA, k); } catch { /* nada */ }
      setClave(k); setLista(r.invitaciones); setEstado('panel');
    } catch {
      setError(ERRORES.red);
      setEstado(e => (e === 'cargando' ? 'clave' : e));
    }
  }
  useEffect(() => { if (clave && hayHoja) cargar(); }, []);
  // Si el enlace con la llave se abre con el panel ya abierto en esta pestaña, se vuelve a empezar con esa llave.
  useEffect(() => {
    const ver = () => { if (/k=[A-Za-z0-9]+/.test(location.hash)) location.reload(); };
    addEventListener('hashchange', ver);
    return () => removeEventListener('hashchange', ver);
  }, []);

  const reemplazar = inv => setLista(l => (l || []).map(x => (x.codigo === inv.codigo ? inv : x)));

  async function alLeer(qr) {
    setEscaner(false); setErrorFicha(''); setError('');
    try {
      const r = await control(clave, 'escanear', { qr });
      if (!r.ok) { setError(mensaje(r)); return; }
      reemplazar(r.invitacion);
      setFicha({ inv: r.invitacion, porQr: true });
    } catch {
      setError(ERRORES.red);
    }
  }

  async function ingresar(cantidad) {
    setOcupado(true); setErrorFicha('');
    try {
      const r = await control(clave, 'ingreso', { i: ficha.inv.codigo, cantidad });
      if (r.invitacion) { reemplazar(r.invitacion); setFicha(f => ({ ...f, inv: r.invitacion })); }
      if (!r.ok) setErrorFicha(mensaje(r));
    } catch {
      setErrorFicha(ERRORES.red);
    } finally {
      setOcupado(false);
    }
  }

  const totales = useMemo(() => {
    const l = lista || [], suma = f => l.reduce((t, i) => t + f(i), 0);
    return {
      invitados: suma(i => i.pases),
      confirmados: suma(i => (i.estado === 'Sí' ? i.asistiran : 0)),
      dentro: suma(i => i.ingresaron),
      pendientes: l.filter(i => i.estado !== 'Sí' && i.estado !== 'No').length
    };
  }, [lista]);

  const visibles = useMemo(() => {
    const q = sinTildes(busca.trim()), pasa = FILTROS.find(f => f[0] === filtro)[2];
    return (lista || []).filter(i => pasa(i) && (!q || sinTildes(`${i.nombre} ${i.titular} ${i.codigo}`).includes(q)));
  }, [lista, busca, filtro]);

  if (!hayHoja) return <main className="ct"><p className="ct-error">Falta conectar la hoja de Google (confirmacion.scriptUrl en boda.json).</p></main>;

  if (estado !== 'panel') {
    return (
      <main className="ct ct-entrada">
        <h1>Control de pases</h1>
        <p className="ct-sub">{nombres.pareja}</p>
        {estado === 'cargando' ? <p>Cargando…</p>
          : !error && <p className="ct-aviso">Para entrar, abre el enlace del panel que te enviaron los novios.</p>}
        {error && <p className="ct-error" role="alert">{error}</p>}
      </main>
    );
  }

  return (
    <main className="ct">
      <header className="ct-cab">
        <div><h1>Control de pases</h1><p className="ct-sub">{nombres.pareja}</p></div>
        <button type="button" className="ct-btn" onClick={() => cargar()}>Actualizar</button>
      </header>

      <ul className="ct-totales">
        <li><b>{totales.dentro}</b><span>Ingresaron</span></li>
        <li><b>{totales.confirmados}</b><span>Confirmados</span></li>
        <li><b>{totales.invitados}</b><span>Pases en total</span></li>
        <li><b>{totales.pendientes}</b><span>Sin responder</span></li>
      </ul>

      <button type="button" className="ct-btn principal ct-escanear" onClick={() => { setError(''); setEscaner(true); }}>Escanear pase QR</button>
      {error && <p className="ct-error" role="alert">{error}</p>}

      <input className="ct-buscar" type="search" placeholder="Buscar por invitación, titular o código" value={busca} onChange={e => setBusca(e.target.value)} aria-label="Buscar invitación" />
      <div className="ct-filtros" role="group" aria-label="Filtrar">
        {FILTROS.map(([id, nombre]) => (
          <button type="button" key={id} className={filtro === id ? 'on' : ''} aria-pressed={filtro === id} onClick={() => setFiltro(id)}>{nombre}</button>
        ))}
      </div>

      <p className="ct-cuenta" role="status">{visibles.length} de {(lista || []).length} invitaciones</p>
      <ul className="ct-lista">
        {/* En la computadora la lista se ve como tabla, con una columna por dato */}
        <li className="ct-encabezado" aria-hidden="true">
          <span>Invitación</span><span>Pase a nombre de</span><span>De parte de</span><span>Confirmó</span><span>Ingresaron</span><span>Código</span>
        </li>
        {visibles.map(i => (
          <li key={i.codigo}>
            <button type="button" onClick={() => { setErrorFicha(''); setFicha({ inv: i, porQr: false }); }}>
              <span className="ct-nom"><b>{i.nombre}</b><small>{i.titular && i.titular !== i.nombre ? `Pase: ${i.titular} · ` : ''}{i.codigo}</small></span>
              <span className="ct-col">{i.titular || '—'}</span>
              <span className="ct-col">{LADO[i.lado] || '—'}</span>
              <span className={`ct-col ${i.estado === 'Sí' ? 'si' : i.estado === 'No' ? 'no' : 'pend'}`}>
                {i.estado === 'Sí' ? `${i.asistiran} de ${i.pases} pases` : i.estado === 'No' ? 'No asistirá' : `Sin responder (${i.pases})`}
              </span>
              <span className="ct-col">{i.estado === 'Sí' ? `${i.ingresaron} de ${i.asistiran}` : i.ingresaron || '—'}</span>
              <span className="ct-col ct-mono">{i.codigo}</span>
              <span className={`ct-est ${i.estado === 'Sí' ? 'si' : i.estado === 'No' ? 'no' : 'pend'}`}>
                {i.estado === 'Sí' ? `${i.ingresaron}/${i.asistiran}` : i.estado === 'No' ? 'No' : 'Pend.'}
                <small>{i.estado === 'Sí' ? `de ${i.pases} pases` : `${i.pases} pases`}</small>
              </span>
            </button>
          </li>
        ))}
        {!visibles.length && <li className="ct-vacio">No hay invitaciones con ese criterio.</li>}
      </ul>

      <button type="button" className="ct-btn ct-salir" onClick={() => { try { localStorage.removeItem(GUARDADA); } catch { /* nada */ } setClave(''); setLista(null); setEstado('clave'); }}>Quitar el acceso de este teléfono</button>

      {escaner && <Escaner alLeer={alLeer} alCerrar={() => setEscaner(false)} />}
      {ficha && <Ficha inv={ficha.inv} porQr={ficha.porQr} ocupado={ocupado} error={errorFicha} alIngresar={ingresar} alCerrar={() => setFicha(null)} />}
    </main>
  );
}
