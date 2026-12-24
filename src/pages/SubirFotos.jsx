/* /subir — página para que los invitados suban sus fotos y videos.
   - Solo con el código personal de la invitación (?i=K7P2Q, el mismo del enlace de WhatsApp); sin él se pide escribirlo.
   - Los archivos van a una carpeta privada del Drive de los novios (Apps Script): nadie ve lo que suben los demás.
   - Las fotos se achican en el teléfono antes de subir (2400 px, JPG); los videos van tal cual, hasta MAX_MB.
   - Fechas: el Apps Script decide desde y hasta cuándo se reciben (FOTOS_DESDE / FOTOS_HASTA). */
import { useEffect, useRef, useState } from 'react';
import { invitado, nombres, hayHoja, consultarCodigo, subirArchivo, diaTexto, navegar } from '../lib/boda';
import { useCancion } from '../components/Cancion';
import { useIdioma, SelectorIdioma } from '../lib/idioma';
import Sello from '../components/Sello';
import Icono from '../components/Iconos';
import './subir.css';

const MAX_MB = 30;          // igual que MAX_MB en Codigo.gs (Apps Script no acepta envíos mucho más grandes)
const LADO = 2400;          // lado mayor de las fotos al achicarlas
/* Cada archivo sube por su cuenta, en su propio envío, apenas se elige: no hay turnos de 2 o 3.
   TOPE es solo un seguro: Google atiende unas 30 ejecuciones del script a la vez entre TODOS los invitados y el
   teléfono tiene que tener en memoria cada archivo mientras lo envía; con cientos de envíos juntos, fallarían.
   Si Google rechaza un envío por estar ocupado, se reintenta solo (REINTENTOS veces, esperando un poco más cada vez). */
const TOPE = 12;
const REINTENTOS = [2000, 5000, 10000, 20000];
const espera = ms => new Promise(ok => setTimeout(ok, ms));

async function achicar(archivo) {
  if (!archivo.type.startsWith('image/') || archivo.type === 'image/gif') return archivo;
  try {
    const bmp = await createImageBitmap(archivo, { imageOrientation: 'from-image' });
    const k = Math.min(1, LADO / Math.max(bmp.width, bmp.height));
    const lienzo = document.createElement('canvas');
    lienzo.width = Math.round(bmp.width * k); lienzo.height = Math.round(bmp.height * k);
    lienzo.getContext('2d').drawImage(bmp, 0, 0, lienzo.width, lienzo.height);
    bmp.close?.();
    const blob = await new Promise(ok => lienzo.toBlob(ok, 'image/jpeg', .86));
    if (!blob || blob.size >= archivo.size) return archivo;
    return new File([blob], archivo.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' });
  } catch {
    return archivo;   // formato que el navegador no sabe dibujar: va el original
  }
}

const base64 = blob => new Promise((ok, mal) => {
  const r = new FileReader();
  r.onload = () => ok(String(r.result).split(',')[1] || '');
  r.onerror = mal;
  r.readAsDataURL(blob);
});

let siguienteId = 0;

function Cola({ items, T, alReintentar, alQuitar }) {
  return (
    <ul className="cola">
      {items.map(it => (
        <li key={it.id} className={`item ${it.estado}`}>
          {it.vista ? <img src={it.vista} alt="" /> : <span className="vista-video"><Icono nombre="fotos" className="ico" /></span>}
          <div className="item-txt">
            <span className="item-nombre">{it.archivo.name}</span>
            <small>{it.estado === 'error' ? it.error : T[it.estado]}</small>
            {it.estado === 'subiendo' && <i className="barra-ind" aria-hidden="true" />}
          </div>
          {it.estado === 'listo' && <span className="ok" aria-hidden="true">✓</span>}
          {it.estado === 'error' && (
            <span className="item-acc">
              {it.reintentable && <button type="button" onClick={() => alReintentar(it.id)}>{T.reintentar}</button>}
              <button type="button" onClick={() => alQuitar(it.id)} aria-label={T.quitar}>✕</button>
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}

export default function SubirFotos() {
  const { t, idioma } = useIdioma();
  const T = t.subir;
  const [codigo, setCodigo] = useState(invitado.codigo);
  const [escrito, setEscrito] = useState('');
  const [info, setInfo] = useState(null);           // respuesta de la hoja: nombre, fotos {abierta, desde, hasta}
  const [estado, setEstado] = useState(hayHoja ? (invitado.codigo ? 'cargando' : 'codigo') : 'sinHoja');
  const [items, setItems] = useState([]);
  const [subidas, setSubidas] = useState(0);
  const activos = useRef(0);
  const [encima, setEncima] = useState(false);   // hay archivos arrastrándose sobre la zona

  const cancion = useCancion();
  useEffect(() => {
    const antes = document.title;
    document.title = `${T.titulo} · ${nombres.pareja}`;
    return () => { document.title = antes; };
  }, [T]);

  // Validar el código con la hoja.
  useEffect(() => {
    if (!codigo || !hayHoja) return;
    setEstado('cargando');
    consultarCodigo(codigo)
      .then(r => {
        if (!r.ok) { setEstado(invitado.codigo === codigo ? 'noExiste' : 'codigoMal'); return; }
        setInfo(r);
        setSubidas(r.fotos?.subidas || 0);
        // Si la hoja no habla de fotos, el Apps Script publicado es una versión anterior: no se ofrece subir
        // (antes la página decía «Subido» y no llegaba nada al Drive).
        const f = r.fotos;
        setEstado(!f ? 'sinHoja' : f.abierta ? 'lista' : f.antes ? 'antes' : 'cerrada');
        const u = new URL(location.href); u.searchParams.set('i', codigo); history.replaceState(history.state, '', u);
      })
      .catch(() => setEstado('red'));
  }, [codigo]);

  // No cerrar la página a medio subir.
  const pendientes = items.filter(it => it.estado === 'espera' || it.estado === 'subiendo').length;
  useEffect(() => {
    if (!pendientes) return;
    const aviso = e => { e.preventDefault(); e.returnValue = ''; };
    addEventListener('beforeunload', aviso);
    return () => removeEventListener('beforeunload', aviso);
  }, [pendientes > 0]);

  const cambiar = (id, cambios) => setItems(lista => lista.map(it => (it.id === id ? { ...it, ...cambios } : it)));

  async function subir(it) {
    activos.current++;
    cambiar(it.id, { estado: 'subiendo' });
    try {
      const listo = await achicar(it.archivo);
      if (listo.size > MAX_MB * 1048576) {
        cambiar(it.id, { estado: 'error', error: T.errores.tamano(MAX_MB), reintentable: false });
        return;
      }
      const envio = { i: codigo, nombre: listo.name, tipo: listo.type || it.archivo.type, datos: await base64(listo) };
      let r;
      for (let intento = 0; ; intento++) {
        try { r = await subirArchivo(envio); break; } catch (e) {
          // Sin respuesta (red) o Google ocupado: se vuelve a intentar solo antes de molestar al invitado.
          if (intento >= REINTENTOS.length) throw e;
          await espera(REINTENTOS[intento] + Math.random() * 1500);
        }
      }
      // Solo cuenta como subido si la hoja confirma el archivo (devuelve cuántos lleva la invitación).
      if (r.ok && typeof r.subidas === 'number') { cambiar(it.id, { estado: 'listo' }); setSubidas(r.subidas); return; }
      const mensaje = { tamano: T.errores.tamano(r.max || MAX_MB), tipo: T.errores.tipo, limite: T.errores.limite,
        'fotos-cerrado': T.errores.cerrado, codigo: T.errores.codigo }[r.error] || T.errores.red;
      cambiar(it.id, { estado: 'error', error: mensaje, reintentable: !['tamano', 'tipo', 'limite', 'fotos-cerrado', 'codigo'].includes(r.error) });
    } catch {
      cambiar(it.id, { estado: 'error', error: T.errores.red, reintentable: true });
    } finally {
      activos.current--;
      setItems(lista => [...lista]);   // vuelve a mirar la cola
    }
  }

  // Todos los archivos en espera arrancan de inmediato, cada uno en su envío (hasta TOPE al mismo tiempo).
  useEffect(() => {
    const libres = TOPE - activos.current;
    items.filter(it => it.estado === 'espera').slice(0, Math.max(0, libres)).forEach(subir);
  }, [items]);

  function agregar(archivos) {
    const nuevos = [...archivos].map(archivo => {
      const valido = /^(image|video)\//.test(archivo.type);
      return {
        id: ++siguienteId, archivo,
        vista: archivo.type.startsWith('image/') ? URL.createObjectURL(archivo) : '',
        estado: valido ? 'espera' : 'error', error: valido ? '' : T.errores.tipo, reintentable: false
      };
    });
    if (nuevos.length) setItems(lista => [...nuevos.reverse(), ...lista]);
  }
  function elegir(e) { agregar(e.target.files); e.target.value = ''; }
  // En la computadora también se pueden arrastrar los archivos a la zona.
  function soltar(e) { e.preventDefault(); setEncima(false); agregar(e.dataTransfer?.files || []); }

  const total = items.filter(it => it.estado !== 'error').length;
  const hechos = items.filter(it => it.estado === 'listo').length;
  const volver = `/?${new URLSearchParams({ ...(invitado.codigo ? { i: invitado.codigo } : {}), l: idioma })}`;

  let cuerpo;
  if (estado === 'cargando') cuerpo = <p className="estado">{T.cargando}</p>;
  else if (estado === 'sinHoja') cuerpo = <p className="estado">{T.sinHoja}</p>;
  else if (estado === 'antes') cuerpo = <p className="estado">{T.desde(diaTexto(info.fotos.desde, idioma))}</p>;
  else if (estado === 'cerrada') cuerpo = <p className="estado">{T.cerrada}</p>;
  else if (estado === 'red') cuerpo = <p className="estado error">{T.errores.red}</p>;
  else if (['codigo', 'codigoMal', 'noExiste'].includes(estado)) {
    cuerpo = (
      <form className="pedir-codigo" onSubmit={e => { e.preventDefault(); const c = escrito.toUpperCase().replace(/[^A-Z0-9]/g, ''); if (c) setCodigo(c); }}>
        {estado !== 'codigo' && <p className="estado error" role="alert">{T.noExiste}</p>}
        <label>
          <span>{T.codigo}</span>
          <input value={escrito} onChange={e => setEscrito(e.target.value)} maxLength="10" autoCapitalize="characters"
            autoComplete="off" spellCheck="false" placeholder="K7P2Q" />
        </label>
        <small>{T.codigoAyuda}</small>
        <button type="submit" className="btn principal" disabled={!escrito.trim()}>{T.continuar}</button>
      </form>
    );
  } else {
    cuerpo = (
      <>
        {info?.nombre && <p className="hola">{T.hola(info.nombre)}</p>}
        <p className="intro">{T.intro}</p>
        <label className={`zona ${encima ? 'encima' : ''}`} onDragOver={e => { e.preventDefault(); setEncima(true); }}
          onDragLeave={() => setEncima(false)} onDrop={soltar}>
          <input type="file" accept="image/*,video/*" multiple onChange={elegir} />
          <Icono nombre="fotos" className="ico" />
          <b>{T.elegir}</b>
          <span className="zona-arrastra">{T.arrastra}</span>
          <small>{T.limite(MAX_MB)}</small>
        </label>
        {pendientes > 0 && <p className="progreso" role="status">{T.pendientes(hechos, total)}</p>}
        {pendientes === 0 && subidas > 0 && <p className="progreso hecho" role="status">{T.subidas(subidas)}</p>}
        <Cola items={items} T={T}
          alReintentar={id => cambiar(id, { estado: 'espera', error: '' })}
          alQuitar={id => setItems(lista => lista.filter(it => it.id !== id))} />
      </>
    );
  }

  return (
    <div className={`subir-pag fotos-pag ${items.length ? 'con-cola' : ''}`}>
      {cancion.hay && (
        <button type="button" className={`musica-flotante ${cancion.sonando ? 'on' : ''}`} onClick={cancion.alternar}
          aria-label={cancion.sonando ? t.inicio.pausar : t.inicio.reproducir} aria-pressed={cancion.sonando}>
          <span aria-hidden="true">♪</span><i aria-hidden="true">{cancion.sonando ? '❚❚' : '▶'}</i>
        </button>
      )}
      <div className="subir-in">
        <SelectorIdioma />
        <p className="pareja">{nombres.pareja}</p>
        <div className="papel subir-tarjeta">
          <Sello className="sello-suelto" />
          <h1>{T.titulo}</h1>
          {cuerpo}
        </div>
        <a className="btn enlace volver" href={volver}
          onClick={e => { e.preventDefault(); if (history.state?.interno) history.back(); else navegar(volver); }}>{T.volver}</a>
      </div>
    </div>
  );
}
