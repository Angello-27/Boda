/* Horario del día: línea que se dibuja y pasos que aparecen uno a uno. */
import C from '../lib/boda';
import Verso from '../components/Verso';
import { Flor } from '../components/Ciruelo';

export default function Itinerario() {
  return (
    <section id="itinerario" className="sec itin">
      <div className="dos">
        <div className="panel rev der">
          <Flor className="panel-flor" tono="blanca" />
          <h2>Horario del día</h2>
          <ol className="linea">
            {C.itinerario.map((p, i) => (
              <li className="paso" key={i} style={{ '--i': i }}>
                <img src={`/assets/i-${encodeURIComponent(p.icono)}.png`} alt="" />
                <span className="pt" aria-hidden="true" />
                <div><small>{p.hora}</small><span className="tit">{p.titulo}</span></div>
              </li>
            ))}
          </ol>
        </div>
        <Verso parte="parte2" className="rev izq d1" />
      </div>
    </section>
  );
}
