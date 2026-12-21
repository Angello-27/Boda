/* Regalos: mensaje, código QR para transferir y, si hay, los datos de la cuenta. */
import C from '../lib/boda';
import { Flor } from '../components/Ciruelo';

export default function Regalos() {
  const r = C.regalos;
  if (!r?.mostrar) return null;
  const cuenta = (r.cuenta || []).filter(Boolean);
  const qr = r.qr ? '/' + r.qr.replace(/^\//, '') : '';
  return (
    <section id="regalos" className="sec regalo">
      <div className="dos">
        <div className="panel rev">
          <img src="/assets/i-regalo.png" alt="" />
          <p>¿Quieres ser parte de nuestra historia de amor?</p>
          <p>{r.mensaje}</p>
        </div>
        <div className="regalo-col">
          {qr && (
            <div className="papel qr rev zoom d1">
              <Flor className="qr-flor" />
              <h2>Código QR</h2>
              <p>Escanéalo desde la aplicación de tu banco</p>
              <div className="qr-marco"><img src={qr} alt="Código QR para enviar tu regalo" /></div>
              <a className="btn" href={qr} download="qr-regalo-boda.png">Descargar el código QR</a>
            </div>
          )}
          {cuenta.length > 0 && (
            <div className="papel cuenta rev der d1">
              <h2>Transferencia</h2>
              {cuenta.map((l, i) => <p key={i}>{l}</p>)}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
