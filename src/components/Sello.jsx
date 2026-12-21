/* Sello de cera dorado con las iniciales de los novios grabadas en relieve (Z & A).
   La base (sello-base.webp) es el sello sin monograma; las letras se dibujan encima con CSS,
   así sirve para cualquier pareja de la plantilla. */
import { nombres } from '../lib/boda';

export default function Sello({ className = '' }) {
  return (
    <span className={`sello ${className}`} aria-hidden="true">
      <img src="/assets/sello-base.webp" width="480" height="561" alt="" decoding="async" />
      <span className="sello-ini">
        <span>{nombres.el[0]}</span>
        <i>&amp;</i>
        <span>{nombres.ella[0]}</span>
      </span>
    </span>
  );
}
