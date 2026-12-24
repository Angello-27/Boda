/* Ceremonia y recepción: datos de cada lugar, fotos del sitio y el botón «Cómo llegar» (Google Maps).
   Las fotos del carrusel se abren en grande y se pueden acercar (pellizcar o tocar dos veces). */
import { useState } from 'react';
import { comoLlegarUrl } from '../lib/boda';
import { useInvitacion } from '../lib/invitacion';
import { useIdioma } from '../lib/idioma';
import Icono, { Icono3D } from '../components/Iconos';
import Carrusel from '../components/Carrusel';
import Marco from '../components/Marco';
import Modal from '../components/Modal';
import Sello from '../components/Sello';
import ZoomFoto from '../components/ZoomFoto';
import MapaRuta from '../components/MapaRuta';

const url = src => '/' + src.replace(/^\//, '');

function FotosLugar({ ev }) {
  const fotos = (ev.fotos || []).filter(Boolean);
  const [actual, setActual] = useState(null);
  const { t } = useIdioma();
  const T = t.lugares;
  const nombre = ev.nombre || ev.titulo;
  const items = fotos.length
    ? fotos.map((f, i) => <Marco key={i} className="sin-borde" src={f} titulo={T.fotoDe(nombre)} alAbrir={() => setActual(i)} />)
    : [0, 1].map(i => <Marco key={i} titulo={T.fotoLugar} pista={`fotos/${ev.id || 'lugar'}-${i + 1}.jpg`} />);
  const total = fotos.length;
  const pasar = d => setActual(i => (i + d + total) % total);
  return (
    <>
      <Carrusel etiqueta={T.fotosDe(nombre)}>{items}</Carrusel>
      <Modal abierto={actual !== null} alCerrar={() => setActual(null)} titulo={nombre} className="visor-modal">
        {actual !== null && (
          <>
            <figure className="visor">
              <ZoomFoto className="foto-grande" src={url(fotos[actual])} alt={T.fotoDe(nombre)}
                alDeslizar={total > 1 ? pasar : undefined} alCerrar={() => setActual(null)} />
              <figcaption aria-hidden="true">{nombre}</figcaption>
            </figure>
            <p className="visor-pista">{total > 1 ? t.general.pistaVarias : t.general.pistaUna}</p>
            {fotos.length > 1 && (
              <div className="visor-ctrl">
                <button type="button" onClick={() => pasar(-1)} aria-label={t.general.fotoAnterior}>‹</button>
                <span>{t.general.deTotal(actual + 1, fotos.length)}</span>
                <button type="button" onClick={() => pasar(1)} aria-label={t.general.fotoSiguiente}>›</button>
              </div>
            )}
          </>
        )}
      </Modal>
    </>
  );
}

export default function Lugares() {
  const { C, t } = useIdioma();
  const { puede } = useInvitacion();   // sin enlace personal no se abren los mapas
  return (
    <section id="lugares" className="sec lugar">
      <div className="papel lugar-papel ancho rev">
        <Sello className="sello-suelto" />
        <h2>{t.lugares.titulo}</h2>
        <div className="eventos">
          {C.eventos.map((ev, i) => (
            <article className="evento rev" key={ev.id || ev.titulo}>
              <Icono3D nombre={ev.icono} className="ico ico-lugar" indice={i} />
              <small>{ev.titulo}</small>
              <time>{ev.hora}</time>
              <p>
                <b>{ev.nombre || ev.direccion}</b>
                {ev.nombre && ev.direccion && <span>{ev.direccion}</span>}
                <span className="ciu">{ev.ciudad}</span>
              </p>
              {puede && (
                <div className="acciones">
                  <a className="btn principal" href={comoLlegarUrl(ev)} target="_blank" rel="noopener">
                    <Icono nombre="auto" className="btn-ico" />{t.lugares.comoLlegar}
                  </a>
                </div>
              )}
              <FotosLugar ev={ev} />
            </article>
          ))}
        </div>
        <MapaRuta eventos={C.eventos} puede={puede} />
      </div>
    </section>
  );
}
