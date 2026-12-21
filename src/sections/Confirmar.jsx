/* Confirmar asistencia, siempre con el formulario de la invitación, que guarda en la hoja de Google:
   ¿asistirá?, cuántas personas y un mensaje.
   - Con enlace personal (?i=CÓDIGO): la hoja no acepta más personas que sus pases; si vuelve, ve lo que
     respondió y puede cambiarlo hasta la fecha límite.
   - Sin código: escribe su nombre; la respuesta va a la pestaña «Sin enlace» de la hoja.
   WhatsApp solo aparece como ayuda si algo falla. */
import { useEffect, useState } from 'react';
import { fecha, invitado, confirmacion, whatsappUrl, consultarInvitacion, enviarRespuesta, MAX_SIN_CODIGO } from '../lib/boda';
import SobreAbierto from '../components/SobreAbierto';
import Modal from '../components/Modal';
import Icono from '../components/Iconos';
import { aviso } from '../components/Aviso';

const pasesTexto = n => (n === 1 ? '1 pase' : `${n} pases`);
const personasTexto = n => (n === 1 ? '1 persona' : `${n} personas`);

function Formulario({ pases, previa, alGuardar, pedirNombre = false }) {
  const [nombre, setNombre] = useState(previa?.nombre || invitado.nombre || '');
  const [asiste, setAsiste] = useState(previa?.estado === 'Sí' ? true : previa?.estado === 'No' ? false : null);
  const [cuantos, setCuantos] = useState(previa?.asistiran || pases);
  const [mensaje, setMensaje] = useState(previa?.mensaje || '');
  const [estado, setEstado] = useState('listo');   // listo · enviando · error · cerrado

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
          <span>Tu nombre y apellido</span>
          <input type="text" required maxLength="80" autoComplete="name" value={nombre} onChange={e => setNombre(e.target.value)} />
        </label>
      )}
      <fieldset>
        <legend>¿Podrás acompañarnos?</legend>
        <div className="opciones">
          <button type="button" className={asiste === true ? 'elegida' : ''} aria-pressed={asiste === true} onClick={() => setAsiste(true)}>
            <span aria-hidden="true">♥</span>Sí, asistiré
          </button>
          <button type="button" className={asiste === false ? 'elegida' : ''} aria-pressed={asiste === false} onClick={() => setAsiste(false)}>
            <span aria-hidden="true">✕</span>No podré ir
          </button>
        </div>
      </fieldset>

      {asiste && pases > 1 && (
        <fieldset>
          <legend>¿Cuántas personas vendrán?</legend>
          {!pedirNombre && <p className="ayuda">Tu invitación es para {personasTexto(pases)}.</p>}
          <div className="cuantos">
            {Array.from({ length: pases }, (_, i) => i + 1).map(n => (
              <button type="button" key={n} className={cuantos === n ? 'elegida' : ''} aria-pressed={cuantos === n}
                aria-label={personasTexto(n)} onClick={() => setCuantos(n)}>{n}</button>
            ))}
          </div>
        </fieldset>
      )}

      {asiste !== null && (
        <label className="campo">
          <span>Un mensaje para los novios <small>(opcional)</small></span>
          <textarea rows="3" maxLength="500" value={mensaje} onChange={e => setMensaje(e.target.value)} />
        </label>
      )}

      {estado === 'error' && (
        <p className="rsvp-error" role="alert">
          No pudimos guardar tu respuesta. Revisa tu conexión e inténtalo otra vez
          {whatsappUrl && <>, o <a href={whatsappUrl} target="_blank" rel="noopener">escríbenos por WhatsApp</a></>}.
        </p>
      )}
      {estado === 'cerrado' && (
        <p className="rsvp-error" role="alert">
          La confirmación cerró el {fecha.limite}.
          {whatsappUrl && <> Si necesitas algo, <a href={whatsappUrl} target="_blank" rel="noopener">escríbenos por WhatsApp</a>.</>}
        </p>
      )}

      <button type="submit" className="btn principal enviar" disabled={asiste === null || (pedirNombre && !nombre.trim()) || estado === 'enviando' || estado === 'cerrado'}>
        {estado === 'enviando' ? 'Enviando…' : 'Enviar mi respuesta'}
      </button>
    </form>
  );
}

function ConHoja() {
  const [datos, setDatos] = useState(null);       // respuesta de la hoja: nombre, pases, estado, asistiran…
  const [abierto, setAbierto] = useState(false);
  const [gracias, setGracias] = useState(false);

  useEffect(() => { consultarInvitacion().then(r => r.ok && setDatos(r)).catch(() => {}); }, []);

  const pases = datos?.pases || invitado.pases || 1;
  const respondio = datos?.estado === 'Sí' || datos?.estado === 'No';

  let texto;
  if (datos?.estado === 'Sí') texto = <>¡Gracias! Confirmaste <b>{personasTexto(datos.asistiran)}</b>{pases > 1 && <> de {pasesTexto(pases)}</>}.</>;
  else if (datos?.estado === 'No') texto = <>Nos avisaste que no podrás venir. ¡Te vamos a extrañar!</>;
  else texto = <>Agradecemos que confirmes {pases > 1 ? `tus ${pasesTexto(pases)}` : 'tu asistencia'} antes del {fecha.limite}</>;

  const cerrado = datos?.cerrado;
  return (
    <>
      <div className="papel tarjeta">
        <h2>Confirmar asistencia</h2>
        <p>{texto}</p>
        {cerrado ? (
          whatsappUrl && <a className="btn principal" href={whatsappUrl} target="_blank" rel="noopener"><Icono nombre="whatsapp" className="btn-ico" />Escríbenos</a>
        ) : (
          <button type="button" className="btn principal" onClick={() => { setGracias(false); setAbierto(true); }}>
            <Icono nombre="confirmar" className="btn-ico" />{respondio ? 'Cambiar mi respuesta' : 'Confirmar aquí'}
          </button>
        )}
      </div>
      <Modal abierto={abierto} alCerrar={() => setAbierto(false)} titulo="Confirmar asistencia" className="rsvp-modal">
        {gracias ? (
          <div className="rsvp-gracias">
            <p className="grande">{datos?.estado === 'Sí' ? '¡Te esperamos!' : '¡Gracias por avisarnos!'}</p>
            <p>{datos?.estado === 'Sí'
              ? <>Guardamos tu respuesta: {personasTexto(datos.asistiran)}.</>
              : <>Guardamos tu respuesta. Te llevaremos en el corazón ese día.</>}</p>
            <p className="ayuda">Si algo cambia, puedes volver a esta invitación hasta el {fecha.limite}.</p>
            <button type="button" className="btn principal" onClick={() => setAbierto(false)}>Listo</button>
          </div>
        ) : (
          <>
            {(datos?.nombre || invitado.nombre) && <p className="rsvp-para">Invitación para <b>{datos?.nombre || invitado.nombre}</b></p>}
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
  const guardar = r => {
    setDatos(r); setGracias(true);
    try { localStorage.setItem(GUARDADO, JSON.stringify(r)); } catch { /* sin almacenamiento: no pasa nada */ }
  };
  let texto;
  if (datos?.estado === 'Sí') texto = <>¡Gracias, {datos.nombre}! Confirmaste <b>{personasTexto(datos.asistiran)}</b>.</>;
  else if (datos?.estado === 'No') texto = <>Nos avisaste que no podrás venir. ¡Te vamos a extrañar!</>;
  else texto = <>Agradecemos que confirmes tu asistencia antes del {fecha.limite}</>;
  return (
    <>
      <div className="papel tarjeta">
        <h2>Confirmar asistencia</h2>
        <p>{texto}</p>
        <button type="button" className="btn principal" onClick={() => { setGracias(false); setAbierto(true); }}>
          <Icono nombre="confirmar" className="btn-ico" />{datos ? 'Cambiar mi respuesta' : 'Confirmar aquí'}
        </button>
      </div>
      <Modal abierto={abierto} alCerrar={() => setAbierto(false)} titulo="Confirmar asistencia" className="rsvp-modal">
        {gracias ? (
          <div className="rsvp-gracias">
            <p className="grande">{datos?.estado === 'Sí' ? '¡Te esperamos!' : '¡Gracias por avisarnos!'}</p>
            <p>{datos?.estado === 'Sí' ? <>Guardamos tu respuesta: {personasTexto(datos.asistiran)}.</> : <>Guardamos tu respuesta. Te llevaremos en el corazón ese día.</>}</p>
            <button type="button" className="btn principal" onClick={() => setAbierto(false)}>Listo</button>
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
  return (
    <div className="papel tarjeta">
      <h2>Confirmar asistencia</h2>
      <p>Agradecemos que confirmes tu asistencia antes del {fecha.limite}</p>
      <button type="button" className="btn principal" onClick={() => aviso('Muy pronto podrás confirmar aquí')}>
        <Icono nombre="confirmar" className="btn-ico" />Confirmar aquí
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
