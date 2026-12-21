/* Sobre abierto del que salen los novios. */
import C, { nombres } from '../lib/boda';

export default function SobreAbierto({ className = '' }) {
  return (
    <div className={`sobre-ab rev zoom ${className}`}>
      <img src="/assets/sobre_abierto.png" alt="" />
      <div className="forro" />
      {C.fotos.sobre && <img className="sale" src={'/' + C.fotos.sobre} alt={`${nombres.el} y ${nombres.ella}`} />}
      <img className="frente" src="/assets/sobre_frente.png" alt="" />
    </div>
  );
}
