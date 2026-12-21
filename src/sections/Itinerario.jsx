/* Horario del día: línea que se dibuja y pasos que aparecen uno a uno.
   Los iconos son de línea (nítidos en cualquier pantalla), se dibujan al aparecer y luego giran
   suavemente en 3D, cada uno a su ritmo. */
import { useIdioma } from '../lib/idioma';
import { Icono3D } from '../components/Iconos';

export default function Itinerario() {
  const { C, t } = useIdioma();
  return (
    <section id="itinerario" className="sec itin">
      <div className="panel rev der">
        <h2>{t.itinerario.titulo}</h2>
        <ol className="linea">
          {C.itinerario.map((p, i) => (
            <li className="paso" key={i} style={{ '--i': i }}>
              <Icono3D nombre={p.icono} className="ico ico-paso" indice={i} />
              <span className="pt" aria-hidden="true" />
              <div><small>{p.hora}</small><span className="tit">{p.titulo}</span></div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
