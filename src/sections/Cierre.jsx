/* Cierre: lema, versículo completo y despedida. */
import C, { correoUrl } from '../lib/boda';
import Verso from '../components/Verso';
import Escrito from '../components/Acentos';

export default function Cierre() {
  return (
    <section id="cierre" className="sec cierre">
      {C.lema && <div className="lema"><Escrito as="div" className="panel rev">{C.lema}</Escrito></div>}
      <div className="dos">
        <div className="verso-fin"><Verso parte="todo" className="rev zoom" /></div>
        <div className="final">
          <div className="papel rev der">
            {C.soloAdultos && (
              <div className="adultos">
                <h3>Solo adultos</h3>
                <p>Queremos que esta noche sea para celebrar y bailar sin prisas. Por eso hemos decidido que esta celebración sea solo para adultos.</p>
                <p>Gracias por tu comprensión.</p>
              </div>
            )}
            {C.tema.caracterSello && <p className="xi" lang="zh-Hans" aria-hidden="true">{C.tema.caracterSello}</p>}
            <p className="te escribe">¡Te esperamos!</p>
            {correoUrl && (
              <p className="contacto">¿Tienes dudas? Escríbenos<br />
                <a href={correoUrl}>{C.contacto.correo}</a>
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
