/* Código de vestimenta. Los tonos que no se recomiendan (vestimenta.evitar) van en círculos dentro del
   cuadro terracota: sobre el papel blanco el blanco, el marfil y el crema no se distinguirían. */
import C from '../lib/boda';
import Icono from '../components/Iconos';
import { RamaFoto } from '../components/Ciruelo';

export default function Vestimenta() {
  const v = C.vestimenta;
  return (
    <section id="vestimenta" className="sec vest">
      <RamaFoto className="deco rama-vest rev der d2" />
      <div className="dos">
        <div className="panel rev izq">
          <Icono nombre="ropa" dibujar />
          <h2>{v.tipo}</h2>
          <p className="det">{v.detalle}</p>
          {v.evitar?.length > 0 && (
            <div className="evitar">
              <p>Tonos que no recomendamos</p>
              <ul>
                {v.evitar.map(t => (
                  <li key={t.nombre}><i style={{ background: t.color }} aria-hidden="true" /><span>{t.nombre}</span></li>
                ))}
              </ul>
            </div>
          )}
          {v.ideasUrl && (
            <>
              <p>Te dejamos algunas ideas aquí:</p>
              <a className="btn claro" href={v.ideasUrl} target="_blank" rel="noopener">Ver ideas</a>
            </>
          )}
        </div>
        <div className="fila">
          <div className="placa rev zoom d1"><img src="/assets/placa.png" alt="" /><span>Código<br />de<br />vestimenta</span></div>
          {v.nota && <div className="papel rev der d2"><p>{v.nota}</p></div>}
        </div>
      </div>
    </section>
  );
}
