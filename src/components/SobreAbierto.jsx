/* Sobre abierto en arco (terracota, recortado de la carta real). Del sobre sale lo que se le pase
   como contenido (la tarjeta de Confirmar); si no se pasa nada, salen los novios recortados (fotos.sobre).
   Capas: sobre completo con el jardín en el arco · lo que sale · bolsillo delantero · sello. */
import C, { nombres } from '../lib/boda';
import { useIdioma } from '../lib/idioma';
import Sello from './Sello';

export default function SobreAbierto({ className = '', children }) {
  const { idioma } = useIdioma();
  return (
    <div className={`sobre-ab rev zoom ${children ? 'con-tarjeta' : ''} ${className}`}>
      <img src="/assets/sobre_abierto.webp" alt="" />
      {children
        ? <div className="sale-tarjeta">{children}</div>
        : C.fotos.sobre && <img className="sale" src={'/' + C.fotos.sobre} alt={`${nombres.el} ${idioma === 'zh' ? '与' : 'y'} ${nombres.ella}`} />}
      <img className="frente" src="/assets/sobre_frente.webp" alt="" />
      <Sello className="sello-tapa" />
    </div>
  );
}
