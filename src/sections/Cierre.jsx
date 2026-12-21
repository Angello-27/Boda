/* Cierre: lema y despedida. */
import { useIdioma } from '../lib/idioma';
import Icono from '../components/Iconos';

export default function Cierre() {
  const { C, t, whatsappUrl } = useIdioma();
  const T = t.cierre;
  return (
    <section id="cierre" className="sec cierre">
      {C.lema && <div className="lema"><p className="panel rev">{C.lema}</p></div>}
      <div className="final">
        <div className="papel rev der">
          {C.soloAdultos && (
            <div className="adultos">
              <h3>{T.soloAdultos}</h3>
              {T.adultos.map((p, i) => <p key={i}>{p}</p>)}
            </div>
          )}
          {C.tema.caracterSello && <p className="xi" lang="zh-Hans" aria-hidden="true">{C.tema.caracterSello}</p>}
          <p className="te escribe">{T.teEsperamos}</p>
          {whatsappUrl && (
            <p className="contacto">{T.dudas}<br />
              <a className="btn" href={whatsappUrl} target="_blank" rel="noopener">
                <Icono nombre="whatsapp" className="btn-ico" />{C.contacto.whatsapp}
              </a>
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
