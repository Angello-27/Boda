/* /confirmar — página para confirmar la asistencia y obtener el pase QR (antes era una ventana sobre la invitación).
   Solo con el código personal del enlace (?i=K7P2Q). Tres pasos:
   1. Bienvenida: los datos de la boda y «Confirmo mi asistencia».
   2. Formulario: si asiste, cuántos de sus pases usará (los pases los fijan los novios en la hoja: aquí no se
      agregan acompañantes), de parte de quién es la invitación y a nombre de quién va el pase.
   3. Pase: el código QR firmado por la hoja, para descargar y mostrar en la entrada (lo lee /control). */
import { useEffect, useState } from 'react';
import { invitado, nombres, hayHoja, instante, p2, enviarRespuesta, navegar, rutaInterna, whatsappMotivo } from '../lib/boda';
import { useInvitacion, guardarInvitacion, consultarInvitacion } from '../lib/invitacion';
import { imagenPase, guardarImagen } from '../lib/pase';
import { useCancion } from '../components/Cancion';
import { useIdioma, SelectorIdioma, Rico } from '../lib/idioma';
import CodigoQR from '../components/CodigoQR';
import Sello from '../components/Sello';
import Icono from '../components/Iconos';
import './subir.css';
import './confirmar.css';

const LADOS = [['Novia', nombres.ella], ['Novio', nombres.el]];
const nombreLado = lado => (LADOS.find(l => l[0] === lado) || [])[1] || '';

function restante() {
  let s = Math.max(0, Math.floor((instante - Date.now()) / 1000));
  const d = Math.floor(s / 86400); s %= 86400;
  const h = Math.floor(s / 3600); s %= 3600;
  return [d, p2(h), p2(Math.floor(s / 60)), p2(s % 60)];
}
function Cuenta() {
  const [v, setV] = useState(restante);
  useEffect(() => { const i = setInterval(() => setV(restante()), 1000); return () => clearInterval(i); }, []);
  const { t } = useIdioma();
  const unidades = t.fecha.unidades(v[0]);
  return (
    <div className="cp-cuenta" role="timer" aria-live="off">
      {v.map((n, i) => <div key={i}><b>{n}</b><small>{unidades[i]}</small></div>)}
    </div>
  );
}

/* Paso 1: los datos de la boda. */
function Bienvenida({ datos, alConfirmar, alDeclinar }) {
  const { C, t, fecha, whatsappUrl } = useIdioma();
  const T = t.confirmar;
  const no = datos.estado === 'No';
  return (
    <div className="cp-dos">
      <div className="cp-col">
        <p className="cp-sup">{T.casamos}</p>
        <h1 className="cp-nombres">{nombres.el} <span>&amp;</span> {nombres.ella}</h1>
        <p className="cp-para"><Rico texto={T.para(datos.nombre)} /></p>
        <p className="cp-texto">{no ? T.noVienes : T.invita}</p>
      </div>
      <div className="cp-col">
      <dl className="cp-datos">
        <div className="ancho"><dt>{T.fecha}</dt><dd>{T.fechaLarga(fecha)}</dd></div>
        {C.eventos.map(ev => (
          <div key={ev.id || ev.titulo}>
            <dt>{ev.titulo}</dt>
            <dd><b>{ev.hora}</b>{ev.nombre || ev.direccion}</dd>
          </div>
        ))}
      </dl>
      <Cuenta />
      {datos.cerrado ? (
        <p className="rsvp-error" role="alert"><Rico texto={T.cerrado(fecha.limite, !!whatsappUrl)} href={whatsappUrl} /></p>
      ) : (
        <>
          <button type="button" className="btn principal cp-ancho" onClick={alConfirmar}>
            <Icono nombre="confirmar" className="btn-ico" />{T.confirmo}
          </button>
          {!no && <button type="button" className="btn enlace cp-secundario" onClick={alDeclinar}>{T.noPodre}</button>}
        </>
      )}
      </div>
    </div>
  );
}

/* Paso 2: la respuesta. */
function Formulario({ datos, asisteInicial, alGuardar, alVolver }) {
  const { t, fecha, whatsappUrl } = useIdioma();
  const T = t.confirmar;
  const { pases } = datos;
  const [asiste, setAsiste] = useState(asisteInicial);
  const [cuantos, setCuantos] = useState(datos.asistiran || pases);
  const [lado, setLado] = useState(datos.lado || '');
  const [titular, setTitular] = useState(datos.titular || '');
  const [estado, setEstado] = useState('listo');   // listo · enviando · error · cerrado · ingreso

  const completo = asiste === false || (asiste === true && titular.trim().length >= 3 && !!lado);
  async function enviar(e) {
    e.preventDefault();
    if (!completo) return;
    setEstado('enviando');
    try {
      const r = await enviarRespuesta(invitado.codigo, { asiste, pases: asiste ? cuantos : 0, titular: titular.trim(), lado });
      if (r.ok) { alGuardar(r); return; }
      if (r.error === 'pases' && r.pases) setCuantos(c => Math.min(c, r.pases));
      setEstado(['cerrado', 'ingreso'].includes(r.error) ? r.error : 'error');
    } catch {
      setEstado('error');
    }
  }

  return (
    <form className="rsvp-form cp-form" onSubmit={enviar}>
      <div>
        <h1 className="cp-titulo">{T.titulo}</h1>
        <p className="cp-para"><Rico texto={T.para(datos.nombre)} /></p>
        <p className="ayuda cp-valida"><Rico texto={T.valida(T.personas(pases))} /></p>
      </div>

      <div className={`cp-dos arriba ${asiste ? '' : 'una'}`}>
      <div className="cp-col">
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
          <div className="cuantos">
            {Array.from({ length: pases }, (_, i) => i + 1).map(n => (
              <button type="button" key={n} className={cuantos === n ? 'elegida' : ''} aria-pressed={cuantos === n}
                aria-label={T.pases(n)} onClick={() => setCuantos(n)}>{n}</button>
            ))}
          </div>
          <p className="ayuda cp-nota" role="status">{cuantos === pases ? T.usaTodos : T.sobran(pases - cuantos)}</p>
        </fieldset>
      )}

      </div>
      {asiste && (
      <div className="cp-col">
        {/* Siempre lo indica el invitado; si la hoja ya lo tenía, viene marcado y lo puede corregir */}
        <fieldset>
          <legend>{T.lado}</legend>
          <div className="opciones cp-lados">
            {LADOS.map(([valor, nombre]) => (
              <button type="button" key={valor} className={lado === valor ? 'elegida' : ''} aria-pressed={lado === valor}
                onClick={() => setLado(valor)}>{nombre}</button>
            ))}
          </div>
        </fieldset>
        <label className="campo">
          <span>{T.titular}</span>
          <input type="text" required minLength="3" maxLength="80" autoComplete="name" placeholder={T.titularEj}
            value={titular} onChange={e => setTitular(e.target.value)} />
          <small>{T.titularAyuda}</small>
        </label>
      </div>
      )}
      </div>

      {estado === 'error' && <p className="rsvp-error" role="alert"><Rico texto={T.error(!!whatsappUrl)} href={whatsappUrl} /></p>}
      {estado === 'cerrado' && <p className="rsvp-error" role="alert"><Rico texto={T.cerrado(fecha.limite, !!whatsappUrl)} href={whatsappUrl} /></p>}
      {estado === 'ingreso' && <p className="rsvp-error" role="alert">{T.yaIngreso}</p>}

      <div className="cp-botones">
        <button type="submit" className="btn principal enviar" disabled={!completo || ['enviando', 'cerrado', 'ingreso'].includes(estado)}>
          {estado === 'enviando' ? T.enviando : asiste === false ? T.enviar : T.generar}
        </button>
        <button type="button" className="btn enlace cp-secundario" onClick={alVolver}>{T.atras}</button>
      </div>
    </form>
  );
}

/* Paso 3: el pase con su QR. */
function Pase({ datos, alCambiar }) {
  const { C, t, fecha } = useIdioma();
  const T = t.confirmar;
  const [creando, setCreando] = useState(false);
  const lado = nombreLado(datos.lado);

  async function descargar() {
    setCreando(true);
    try {
      const ev = C.eventos[0];
      const blob = await imagenPase({
        pareja: nombres.pareja, encabezado: T.paseImagen, fecha: T.fechaLarga(fecha), qr: datos.qr, codigo: invitado.codigo,
        filas: [[T.fTitular, datos.titular], [T.fInvitacion, datos.nombre], [T.fCupo, T.personas(datos.asistiran)]],
        pie: [`${ev.titulo} · ${ev.hora}`, ev.nombre || ev.direccion]
      });
      if (blob) await guardarImagen(blob, `pase-boda-${invitado.codigo}.png`);
    } finally {
      setCreando(false);
    }
  }

  return (
    <>
      <p className="cp-sup">{T.confirmada}</p>
      <h1 className="cp-nombres cp-espera">{T.teEsperamos}</h1>
      {/* Primero los datos de la confirmación; el QR va al final (en pantallas anchas, a la derecha) */}
      <div className="cp-dos">
      <div className="cp-col">
      <dl className="cp-ficha">
        <div><dt>{T.fInvitacion}</dt><dd>{datos.nombre}</dd></div>
        <div><dt>{T.fTitular}</dt><dd><b>{datos.titular}</b></dd></div>
        {lado && <div><dt>{T.fLado}</dt><dd>{lado}</dd></div>}
        <div><dt>{T.fCupo}</dt><dd>{T.cupo(datos.asistiran, datos.pases)}</dd></div>
        <div><dt>{T.fEstado}</dt><dd className={datos.ingresaron ? 'entro' : 'espera'}>{datos.ingresaron ? T.ingresaron(datos.ingresaron) : T.porIngresar}</dd></div>
      </dl>
      {!datos.cerrado && !datos.ingresaron && (
        <button type="button" className="btn cp-ancho cp-cambiar" onClick={alCambiar}>{T.cambiar}</button>
      )}
      </div>
      <div className="cp-col">
      <h2 className="cp-qr-titulo">{T.tuPase}</h2>
      <figure className="cp-qr">
        <CodigoQR texto={datos.qr} titulo={T.qrAlt} />
        <figcaption>{invitado.codigo}</figcaption>
      </figure>
      <p className="cp-ayuda">{T.paseAyuda}</p>
      <button type="button" className="btn principal cp-ancho" onClick={descargar} disabled={creando}>
        <Icono nombre="descargar" className="btn-ico" />{T.descargar}
      </button>
      </div>
      </div>
    </>
  );
}

export default function ConfirmarPase() {
  const { t, idioma, fecha } = useIdioma();
  const T = t.confirmar;
  const { codigo, datos, estado } = useInvitacion();
  const [vista, setVista] = useState('');          // '' = según la respuesta · 'form' · 'gracias'
  const [asisteInicial, setAsisteInicial] = useState(null);
  const [escrito, setEscrito] = useState('');
  const cancion = useCancion();

  useEffect(() => {
    const antes = document.title;
    document.title = `${T.titulo} · ${nombres.pareja}`;
    return () => { document.title = antes; };
  }, [T]);

  const abrirForm = asiste => { setAsisteInicial(asiste); setVista('form'); document.querySelector('.confirmar-pag')?.scrollTo(0, 0); };
  const volver = `/?${new URLSearchParams({ ...(codigo ? { i: codigo } : {}), l: idioma })}`;

  let cuerpo;
  if (!hayHoja) cuerpo = <p className="estado">{T.pronto}</p>;
  else if (!codigo || estado === 'noExiste') {
    // Sin código (o con uno que la hoja no conoce) no se confirma: se pide el del enlace personal.
    cuerpo = (
      <form className="pedir-codigo" onSubmit={e => {
        e.preventDefault();
        const c = escrito.toUpperCase().replace(/[^A-Z0-9]/g, '');
        if (c) location.assign(rutaInterna('confirmar', idioma, c));
      }}>
        <h1 className="cp-titulo">{T.titulo}</h1>
        {estado === 'noExiste' && <p className="estado error" role="alert">{t.subir.noExiste}</p>}
        <label>
          <span>{t.subir.codigo}</span>
          <input value={escrito} onChange={e => setEscrito(e.target.value)} maxLength="10" autoCapitalize="characters"
            autoComplete="off" spellCheck="false" placeholder="K7P2Q" />
        </label>
        <small>{t.subir.codigoAyuda}</small>
        <button type="submit" className="btn principal" disabled={!escrito.trim()}>{t.subir.continuar}</button>
      </form>
    );
  } else if (!datos) {
    cuerpo = estado === 'red'
      ? <><p className="estado error" role="alert">{T.red}</p><button type="button" className="btn principal" onClick={() => location.reload()}>{T.reintentar}</button></>
      : <p className="estado">{T.cargando}</p>;
  } else if (vista === 'form' && !datos.cerrado) {
    cuerpo = (
      <Formulario datos={datos} asisteInicial={asisteInicial} alVolver={() => setVista('')}
        alGuardar={r => { guardarInvitacion(r); setVista(r.estado === 'No' ? 'gracias' : ''); document.querySelector('.confirmar-pag')?.scrollTo(0, 0); }} />
    );
  } else if (vista === 'gracias') {
    cuerpo = (
      <div className="rsvp-gracias">
        <p className="grande">{T.graciasAvisar}</p>
        <p>{T.guardadaNo}</p>
        <p className="ayuda">{T.siCambia(fecha.limite)}</p>
        {/* Opcional: contar el motivo por WhatsApp (el mensaje queda escrito en el chat, sin enviar) */}
        {whatsappMotivo(idioma, datos.nombre) && (
          <>
            <p className="cp-motivo">{T.motivo}</p>
            <a className="btn" href={whatsappMotivo(idioma, datos.nombre)} target="_blank" rel="noopener">
              <Icono nombre="whatsapp" className="btn-ico" />{T.motivoBoton}
            </a>
          </>
        )}
      </div>
    );
  } else if (datos.estado === 'Sí' && datos.qr) {
    cuerpo = <Pase datos={datos} alCambiar={() => abrirForm(true)} />;
  } else {
    cuerpo = <Bienvenida datos={datos} alConfirmar={() => abrirForm(true)} alDeclinar={() => abrirForm(false)} />;
  }

  // Al entrar, se vuelve a preguntar a la hoja (por si los novios cambiaron algo o ya se registró el ingreso).
  useEffect(() => { if (datos) consultarInvitacion(); }, []);

  return (
    <div className="subir-pag confirmar-pag">
      {cancion.hay && (
        <button type="button" className={`musica-flotante ${cancion.sonando ? 'on' : ''}`} onClick={cancion.alternar}
          aria-label={cancion.sonando ? t.inicio.pausar : t.inicio.reproducir} aria-pressed={cancion.sonando}>
          <span aria-hidden="true">♪</span><i aria-hidden="true">{cancion.sonando ? '❚❚' : '▶'}</i>
        </button>
      )}
      <div className="subir-in">
        <SelectorIdioma />
        <div className="papel subir-tarjeta">
          <Sello className="sello-suelto" />
          {cuerpo}
        </div>
        <a className="btn enlace volver" href={volver}
          onClick={e => { e.preventDefault(); if (history.state?.interno) history.back(); else navegar(volver); }}>{t.subir.volver}</a>
      </div>
    </div>
  );
}
