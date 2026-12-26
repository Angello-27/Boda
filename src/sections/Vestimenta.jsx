/* Código de vestimenta. Los tonos que no se recomiendan (vestimenta.evitar) van en círculos dentro del
   cuadro terracota: sobre el papel blanco el blanco, el marfil y el crema no se distinguirían. */
import { Fragment } from 'react';
import { useIdioma } from '../lib/idioma';
import Icono from '../components/Iconos';
import { RamaFoto } from '../components/Ciruelo';

export default function Vestimenta() {
  const { C, t } = useIdioma();
  const T = t.vestimenta;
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
              <p>{T.evitar}</p>
              <ul>
                {v.evitar.map(t => (
                  <li key={t.nombre}><i style={{ background: t.color }} aria-hidden="true" /><span>{t.nombre}</span></li>
                ))}
              </ul>
            </div>
          )}
          {v.ideasUrl && (
            <>
              <p>{T.ideas}</p>
              <a className="btn claro" href={v.ideasUrl} target="_blank" rel="noopener">{T.verIdeas}</a>
            </>
          )}
        </div>
        <div className="fila">
          <div className="placa rev zoom d1"><img src="/assets/placa.png" alt="" /><span>{T.placa.map((l, i) => <Fragment key={i}>{i > 0 && <br />}{l}</Fragment>)}</span></div>
          {v.nota && <div className="papel rev der d2"><p>{v.nota}</p></div>}
        </div>
      </div>
    </section>
  );
}
