/* Rama de ciruelo fotográfica (rojo intenso, fondo transparente). Cuelga desde la esquina superior
   derecha; con las clases .espejo / .invertida se voltea. Es la pieza decorativa principal. */
export function RamaFoto({ className = '', style }) {
  return (
    <img className={`rama rama-foto ${className}`} src="/assets/rama-ciruelo.webp" width="548" height="778"
      alt="" aria-hidden="true" loading="lazy" decoding="async" style={style} />
  );
}
