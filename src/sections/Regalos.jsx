/* Regalos: mensaje, código QR para transferir y, si hay, los datos de la cuenta. */
import { useIdioma } from '../lib/idioma';

export default function Regalos() {
  const { C, t } = useIdioma();
  const T = t.regalos;
  const r = C.regalos;
  if (!r?.mostrar) return null;
  const cuenta = (r.cuenta || []).filter(Boolean);
  const qr = r.qr ? '/' + r.qr.replace(/^\//, '') : '';
  return (
    <section id="regalos" className="sec regalo">
      <div className="dos">
        <div className="panel rev">
          <img src="/assets/i-regalo.png" alt="" />
          <p>{r.mensaje}</p>
        </div>
        <div className="regalo-col">
          {qr && (
            <div className="papel qr rev zoom d1">
              <h2>{T.qr}</h2>
              <p>{T.escanea}</p>
              <div className="qr-marco"><img src={qr} alt={T.qrAlt} /></div>
              <a className="btn" href={qr} download="qr-regalo-boda.png">{T.descargar}</a>
            </div>
          )}
          {cuenta.length > 0 && (
            <div className="papel cuenta rev der d1">
              <h2>{T.transferencia}</h2>
              {cuenta.map((l, i) => <p key={i}>{l}</p>)}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
