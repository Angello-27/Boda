/* Ceremonia y recepción: datos de cada lugar, fotos del sitio y el botón «Cómo llegar» (Google Maps).
   Las fotos del carrusel se abren en grande y se pueden acercar (pellizcar o tocar dos veces). */
import { useState } from 'react';
import C, { comoLlegarUrl } from '../lib/boda';
import Icono, { Icono3D } from '../components/Iconos';
import Carrusel from '../components/Carrusel';
import Marco from '../components/Marco';
import Modal from '../components/Modal';
import Sello from '../components/Sello';
import ZoomFoto from '../components/ZoomFoto';

const url = src => '/' + src.replace(/^\//, '');

function FotosLugar({ ev }) {
  const fotos = (ev.fotos || []).filter(Boolean);
  const [actual, setActual] = useState(null);
  const nombre = ev.nombre || ev.titulo;
  const items = fotos.length
    ? fotos.map((f, i) => <Marco key={i} className="sin-borde" src={f} titulo={`Foto de ${nombre}`} alAbrir={() => setActual(i)} />)
    : [0, 1].map(i => <Marco key={i} titulo="Foto del lugar" pista={`fotos/${ev.id || 'lugar'}-${i + 1}.jpg`} />);
  const total = fotos.length;
  const pasar = d => setActual(i => (i + d + total) % total);
  return (
    <>
      <Carrusel etiqueta={`Fotos de ${nombre}`}>{items}</Carrusel>
      <Modal abierto={actual !== null} alCerrar={() => setActual(null)} titulo={nombre} className="visor-modal">
        {actual !== null && (
          <>
            <figure className="visor">
              <ZoomFoto className="foto-grande" src={url(fotos[actual])} alt={`Foto de ${nombre}`}
                alDeslizar={total > 1 ? pasar : undefined} alCerrar={() => setActual(null)} />
              <figcaption aria-hidden="true">{nombre}</figcaption>
            </figure>
            <p className="visor-pista">{total > 1 ? 'Desliza para ver más · pellizca para acercar' : 'Pellizca o toca dos veces para acercar'}</p>
            {fotos.length > 1 && (
              <div className="visor-ctrl">
                <button type="button" onClick={() => pasar(-1)} aria-label="Foto anterior">‹</button>
                <span>{actual + 1} de {fotos.length}</span>
                <button type="button" onClick={() => pasar(1)} aria-label="Foto siguiente">›</button>
              </div>
            )}
          </>
        )}
      </Modal>
    </>
  );
}

export default function Lugares() {
  return (
    <section id="lugares" className="sec lugar">
      <div className="papel lugar-papel ancho rev">
        <Sello className="sello-suelto" />
        <h2>Ceremonia y recepción</h2>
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
              <div className="acciones">
                <a className="btn principal" href={comoLlegarUrl(ev)} target="_blank" rel="noopener">
                  <Icono nombre="auto" className="btn-ico" />Cómo llegar
                </a>
              </div>
              <FotosLugar ev={ev} />
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
