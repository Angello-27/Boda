/* Confirmar asistencia, siempre con el formulario de la invitación, que guarda en la hoja de Google:
   ¿asistirá?, cuántas personas y un mensaje.
   - Con enlace personal (?i=CÓDIGO): la hoja no acepta más personas que sus pases; si vuelve, ve lo que
     respondió y puede cambiarlo hasta la fecha límite.
   - Sin código: escribe su nombre; la respuesta va a la pestaña «Sin enlace» de la hoja.
   WhatsApp solo aparece como ayuda si algo falla. */
import { useEffect, useState } from 'react';
import { invitado, confirmacion, consultarInvitacion, enviarRespuesta, MAX_SIN_CODIGO } from '../lib/boda';
import { useIdioma, Rico } from '../lib/idioma';
import SobreAbierto from '../components/SobreAbierto';
import Modal from '../components/Modal';
import Icono from '../components/Iconos';
import { aviso } from '../components/Aviso';

function Formulario({ pases, previa, alGuardar, pedirNombre = false }) {
  const [nombre, setNombre] = useState(previa?.nombre || invitado.nombre || '');
  const [asiste, setAsiste] = useState(previa?.estado === 'Sí' ? true : previa?.estado === 'No' ? false : null);
  const [cuantos, setCuantos] = useState(previa?.asistiran || pases);
  const [mensaje, setMensaje] = useState(previa?.mensaje || '');
  const [estado, setEstado] = useState('listo');   // listo · enviando · error · cerrado
  const { t, fecha, whatsappUrl } = useIdioma();
  const T = t.confirmar;

  async function enviar(e) {
    e.preventDefault();
    if (asiste === null || (pedirNombre && !nombre.trim())) return;
    setEstado('enviando');
    try {
      const r = await enviarRespuesta({ asiste, pases: asiste ? cuantos : 0, mensaje, nombre: nombre.trim() });
      if (r.ok) { alGuardar(r); return; }
      if (r.error === 'cerrado') { setEstado('cerrado'); return; }
      if (r.error === 'pases' && r.pases) setCuantos(c => Math.min(c, r.pases));
      setEstado('error');
    } catch {
      setEstado('error');
    }
  }

  return (
    <form className="rsvp-form" onSubmit={enviar}>
      {pedirNombre && (
        <label className="campo">
          <span>{T.tuNombre}</span>
          <input type="text" required maxLength="80" autoComplete="name" value={nombre} onChange={e => setNombre(e.target.value)} />
        </label>
      )}
      <fieldset>
        <legend>{T.podras}</legend>
        <div className="opciones">
          <button type="button" className={asiste === true ? 'elegida' : ''} aria-pressed={asiste === true} onClick={() => setAsiste(true)}>
            <span aria-hidden="true">♥</span>{T.si}
          </button>
          <button type="button" className={asiste === false ? 'elegida' : ''} aria-pressed={asiste === false} onClick={() => setAsiste(false)}>
            <span aria-hidden="true">✕</span>{T.no}
          </button>
        </div>
      </fieldset>

      {asiste && pases > 1 && (
        <fieldset>
          <legend>{T.cuantas}</legend>
          {!pedirNombre && <p className="ayuda">{T.tuInvitacion(T.personas(pases))}</p>}
          <div className="cuantos">
            {Array.from({ length: pases }, (_, i) => i + 1).map(n => (
              <button type="button" key={n} className={cuantos === n ? 'elegida' : ''} aria-pressed={cuantos === n}
                aria-label={T.personas(n)} onClick={() => setCuantos(n)}>{n}</button>
            ))}
          </div>
        </fieldset>
      )}

      {asiste !== null && (
        <label className="campo">
          <span>{T.mensaje} <small>{T.opcional}</small></span>
          <textarea rows="3" maxLength="500" value={mensaje} onChange={e => setMensaje(e.target.value)} />
        </label>
      )}

      {estado === 'error' && (
        <p className="rsvp-error" role="alert"><Rico texto={T.error(!!whatsappUrl)} href={whatsappUrl} /></p>
      )}
      {estado === 'cerrado' && (
        <p className="rsvp-error" role="alert"><Rico texto={T.cerrado(fecha.limite, !!whatsappUrl)} href={whatsappUrl} /></p>
      )}

      <button type="submit" className="btn principal enviar" disabled={asiste === null || (pedirNombre && !nombre.trim()) || estado === 'enviando' || estado === 'cerrado'}>
        {estado === 'enviando' ? T.enviando : T.enviar}
      </button>
    </form>
  );
}

function ConHoja() {
  const [datos, setDatos] = useState(null);       // respuesta de la hoja: nombre, pases, estado, asistiran…
  const [abierto, setAbierto] = useState(false);
  const [gracias, setGracias] = useState(false);
  const { C, t, fecha, whatsappUrl } = useIdioma();
  const T = t.confirmar;

  useEffect(() => { consultarInvitacion().then(r => r.ok && setDatos(r)).catch(() => {}); }, []);

  const pases = datos?.pases || invitado.pases || 1;
  const respondio = datos?.estado === 'Sí' || datos?.estado === 'No';

  let texto;
  if (datos?.estado === 'Sí') texto = T.confirmaste(T.personas(datos.asistiran), pases > 1 ? T.pases(pases) : '');
  else if (datos?.estado === 'No') texto = T.noVienes;
  else texto = T.pendiente(pases > 1 ? T.pases(pases) : '', fecha.limite);

  const cerrado = datos?.cerrado;
  return (
    <>
      <div className="papel tarjeta">
        <h2>{T.titulo}</h2>
        <p><Rico texto={texto} /></p>
        {cerrado ? (
          whatsappUrl && <a className="btn principal" href={whatsappUrl} target="_blank" rel="noopener"><Icono nombre="whatsapp" className="btn-ico" />{T.escribenos}</a>
        ) : (
          <button type="button" className="btn principal" onClick={() => { setGracias(false); setAbierto(true); }}>
            <Icono nombre="confirmar" className="btn-ico" />{respondio ? T.cambiar : T.aqui}
          </button>
        )}
      </div>
      <Modal abierto={abierto} alCerrar={() => setAbierto(false)} titulo={T.titulo} adorno={C.tema.caracterSello} className="rsvp-modal">
        {gracias ? (
          <div className="rsvp-gracias">
            <p className="grande">{datos?.estado === 'Sí' ? T.teEsperamos : T.graciasAvisar}</p>
            <p>{datos?.estado === 'Sí' ? T.guardadaSi(T.personas(datos.asistiran)) : T.guardadaNo}</p>
            <p className="ayuda">{T.siCambia(fecha.limite)}</p>
            <button type="button" className="btn principal" onClick={() => setAbierto(false)}>{T.listo}</button>
          </div>
        ) : (
          <>
            {(datos?.nombre || invitado.nombre) && <p className="rsvp-para"><Rico texto={T.para(datos?.nombre || invitado.nombre)} /></p>}
            <Formulario pases={pases} previa={datos} alGuardar={r => { setDatos(r); setGracias(true); }} />
          </>
        )}
      </Modal>
    </>
  );
}

/* Enlace sin código: el invitado escribe su nombre. Lo que respondió se recuerda en este teléfono. */
const GUARDADO = 'boda-confirmacion';
function Abierta() {
  const [datos, setDatos] = useState(() => { try { return JSON.parse(localStorage.getItem(GUARDADO)); } catch { return null; } });
  const [abierto, setAbierto] = useState(false);
  const [gracias, setGracias] = useState(false);
  const { C, t, fecha } = useIdioma();
  const T = t.confirmar;
  const guardar = r => {
    setDatos(r); setGracias(true);
    try { localStorage.setItem(GUARDADO, JSON.stringify(r)); } catch { /* sin almacenamiento: no pasa nada */ }
  };
  let texto;
  if (datos?.estado === 'Sí') texto = T.confirmasteNombre(datos.nombre, T.personas(datos.asistiran));
  else if (datos?.estado === 'No') texto = T.noVienes;
  else texto = T.pendiente('', fecha.limite);
  return (
    <>
      <div className="papel tarjeta">
        <h2>{T.titulo}</h2>
        <p><Rico texto={texto} /></p>
        <button type="button" className="btn principal" onClick={() => { setGracias(false); setAbierto(true); }}>
          <Icono nombre="confirmar" className="btn-ico" />{datos ? T.cambiar : T.aqui}
        </button>
      </div>
      <Modal abierto={abierto} alCerrar={() => setAbierto(false)} titulo={T.titulo} adorno={C.tema.caracterSello} className="rsvp-modal">
        {gracias ? (
          <div className="rsvp-gracias">
            <p className="grande">{datos?.estado === 'Sí' ? T.teEsperamos : T.graciasAvisar}</p>
            <p>{datos?.estado === 'Sí' ? T.guardadaSi(T.personas(datos.asistiran)) : T.guardadaNo}</p>
            <button type="button" className="btn principal" onClick={() => setAbierto(false)}>{T.listo}</button>
          </div>
        ) : (
          <Formulario pedirNombre pases={MAX_SIN_CODIGO} previa={datos} alGuardar={guardar} />
        )}
      </Modal>
    </>
  );
}

/* Todavía no está conectada la hoja (confirmacion.scriptUrl vacío). */
function Pendiente() {
  const { t, fecha } = useIdioma();
  const T = t.confirmar;
  return (
    <div className="papel tarjeta">
      <h2>{T.titulo}</h2>
      <p>{T.pendiente('', fecha.limite)}</p>
      <button type="button" className="btn principal" onClick={() => aviso(T.pronto)}>
        <Icono nombre="confirmar" className="btn-ico" />{T.aqui}
      </button>
    </div>
  );
}

const PORTIPO = { hoja: ConHoja, abierta: Abierta, pendiente: Pendiente };

export default function Confirmar() {
  return (
    <section id="confirmar" className="sec rsvp">
      <div className="rsvp-in">
        <SobreAbierto>{(() => { const Tarjeta = PORTIPO[confirmacion.tipo]; return <Tarjeta />; })()}</SobreAbierto>
      </div>
    </section>
  );
}
