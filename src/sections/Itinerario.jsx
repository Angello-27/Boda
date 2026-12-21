/* Horario del día: línea que se dibuja y pasos que aparecen uno a uno.
   Los iconos son de línea (nítidos en cualquier pantalla), se dibujan al aparecer y luego giran
   suavemente en 3D, cada uno a su ritmo. */
import C from '../lib/boda';
import Icono from '../components/Iconos';

export default function Itinerario() {
  return (
    <section id="itinerario" className="sec itin">
      <div className="panel rev der">
        <h2>Horario del día</h2>
        <ol className="linea">
          {C.itinerario.map((p, i) => (
            <li className="paso" key={i} style={{ '--i': i }}>
              <span className="ico3d" aria-hidden="true"><Icono nombre={p.icono} className="ico ico-paso" dibujar /></span>
              <span className="pt" aria-hidden="true" />
              <div><small>{p.hora}</small><span className="tit">{p.titulo}</span></div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
