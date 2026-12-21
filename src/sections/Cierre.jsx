/* Cierre: el versículo del amor (1 Corintios 13:4-7) con un ramo de peonías a un costado, y la despedida.
   Los números de los versículos van en el texto («4 El amor es…») y se muestran pequeños, en dorado. */
import { useIdioma } from '../lib/idioma';
import Icono from '../components/Iconos';

export default function Cierre() {
  const { C, t, whatsappUrl } = useIdioma();
  const T = t.cierre;
  return (
    <section id="cierre" className="sec cierre">
      {C.versiculo && (
        <div className="lema"><div className="con-flores">
          <blockquote className="panel rev verso">
            <p>{C.versiculo.texto.split(/(\d+)\s*/).map((p, i) => (i % 2 ? <sup key={i}>{p}</sup> : p))}</p>
            <cite>{C.versiculo.cita}</cite>
          </blockquote>
          {/* Después del cuadro y con z-index: el ramo va por encima del borde, no detrás */}
          <img className="flores rev izq" src="/assets/flores-peonias.webp" alt="" aria-hidden="true" loading="lazy" decoding="async" />
        </div></div>
      )}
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
