/* Ceremonia y recepción: datos de cada lugar, fotos del sitio y botones para llegar con Google Maps o Waze. */
import C, { comoLlegarUrl, wazeUrl } from '../lib/boda';
import Icono from '../components/Iconos';
import Carrusel from '../components/Carrusel';
import Marco from '../components/Marco';
import Sello from '../components/Sello';

function FotosLugar({ ev }) {
  const fotos = (ev.fotos || []).filter(Boolean);
  const items = fotos.length
    ? fotos.map((f, i) => <Marco key={i} src={f} titulo={`Foto de ${ev.nombre || ev.titulo}`} />)
    : [0, 1].map(i => <Marco key={i} titulo="Foto del lugar" pista={`fotos/${ev.id || 'lugar'}-${i + 1}.jpg`} />);
  return <Carrusel etiqueta={`Fotos de ${ev.nombre || ev.titulo}`}>{items}</Carrusel>;
}

export default function Lugares() {
  return (
    <section id="lugares" className="sec lugar">
      <div className="papel lugar-papel ancho rev">
        <Sello className="sello-suelto" />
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
                <a className="btn principal" href={comoLlegarUrl(ev)} target="_blank" rel="noopener">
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
    </section>
  );
}
