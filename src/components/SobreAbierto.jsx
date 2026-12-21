/* Sobre abierto del que salen los novios. La foto trae un sello antiguo (un ave): nuestro sello
   con las iniciales va encima y lo tapa por completo. */
import C, { nombres } from '../lib/boda';
import Sello from './Sello';

export default function SobreAbierto({ className = '' }) {
  return (
    <div className={`sobre-ab rev zoom ${className}`}>
      <img src="/assets/sobre_abierto.png" alt="" />
      <div className="forro" />
      {C.fotos.sobre && <img className="sale" src={'/' + C.fotos.sobre} alt={`${nombres.el} y ${nombres.ella}`} />}
      <img className="frente" src="/assets/sobre_frente.png" alt="" />
      <Sello className="sello-tapa" />
    </div>
  );
}
