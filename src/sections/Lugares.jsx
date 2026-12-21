/* Ceremonia y recepción: datos de cada lugar, fotos del sitio y un mapa interactivo dentro de la invitación. */
import { lazy, Suspense, useState } from 'react';
import C, { comoLlegarUrl, wazeUrl } from '../lib/boda';
import Icono from '../components/Iconos';
import Carrusel from '../components/Carrusel';
import Marco from '../components/Marco';
import { Flor, Rama } from '../components/Ciruelo';

// Leaflet pesa bastante: se descarga solo cuando el invitado llega a esta sección.
const Mapa = lazy(() => import('../components/Mapa'));

function FotosLugar({ ev }) {
  const fotos = (ev.fotos || []).filter(Boolean);
  const items = fotos.length
    ? fotos.map((f, i) => <Marco key={i} src={f} titulo={`Foto de ${ev.nombre || ev.titulo}`} />)
    : [0, 1].map(i => <Marco key={i} titulo="Foto del lugar" pista={`fotos/${ev.id || 'lugar'}-${i + 1}.jpg`} />);
  return <Carrusel etiqueta={`Fotos de ${ev.nombre || ev.titulo}`}>{items}</Carrusel>;
}

export default function Lugares() {
  const [foco, setFoco] = useState(null);
  const conMapa = C.eventos.some(e => e.lat && e.lng);

  const verEnMapa = ev => {
    setFoco([ev.lat, ev.lng]);
    const el = document.getElementById('mapa-lugares');
    if (el) {
      const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
      el.scrollIntoView({ behavior: quieto ? 'auto' : 'smooth', block: 'center' });
    }
  };

  return (
    <section id="lugares" className="sec lugar">
      <Rama className="deco rama-lugar rev izq d2" />
      <div className="dos lugar-dos">
        <div className="papel lugar-papel rev">
          <img className="sello-suelto deco" src="/assets/sello.png" alt="" />
          <h2>Ceremonia y recepción</h2>
          <div className="eventos">
            {C.eventos.map(ev => (
              <article className="evento rev" key={ev.id || ev.titulo}>
                <Icono nombre={ev.icono} dibujar />
                <small>{ev.titulo}</small>
                <time>{ev.hora}</time>
                <p>
                  <b>{ev.nombre || ev.direccion}</b>
                  {ev.nombre && ev.direccion && <span>{ev.direccion}</span>}
                  <span className="ciu">{ev.ciudad}</span>
                </p>
                <div className="acciones">
                  {ev.lat && ev.lng && (
                    <button type="button" className="btn principal" onClick={() => verEnMapa(ev)}>
                      <Icono nombre="mapa" className="btn-ico" />Ver en el mapa
                    </button>
                  )}
                  <a className="btn" href={comoLlegarUrl(ev)} target="_blank" rel="noopener">
                    <Icono nombre="auto" className="btn-ico" />Cómo llegar
                  </a>
                  <a className="btn" href={wazeUrl(ev)} target="_blank" rel="noopener">
                    <Icono nombre="lugares" className="btn-ico" />Waze
                  </a>
                </div>
                <FotosLugar ev={ev} />
              </article>
            ))}
          </div>
        </div>
        {conMapa && (
          <div className="mapa-col">
            <div className="mapa-marco rev" id="mapa-lugares">
              <p className="mapa-titulo"><Flor className="mapa-flor" />Los dos lugares en el mapa</p>
              <Suspense fallback={<div className="mapa mapa-cargando">Cargando el mapa…</div>}>
                <Mapa eventos={C.eventos} foco={foco} />
              </Suspense>
              <ol className="mapa-leyenda">
                {C.eventos.filter(e => e.lat && e.lng).map((e, i) => (
                  <li key={e.id || i}>
                    <button type="button" onClick={() => setFoco([e.lat, e.lng])}>
                      <span className="num">{i + 1}</span>{e.titulo}
                    </button>
                  </li>
                ))}
              </ol>
              {foco && <button type="button" className="btn enlace" onClick={() => setFoco(null)}>Ver los dos lugares</button>}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
