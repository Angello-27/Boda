/* Banderas para el selector de idioma: Bolivia (español) y China (中文). SVG en línea, sin archivos aparte.
   China: proporciones oficiales sobre una cuadrícula de 30 × 20; las cuatro estrellas pequeñas apuntan
   al centro de la grande. */
const ESTRELLA = '0,-1 .2245,-.309 .9511,-.309 .3633,.118 .5878,.809 0,.382 -.5878,.809 -.3633,.118 -.9511,-.309 -.2245,-.309';

function Bolivia() {
  return (
    <svg viewBox="0 0 30 20" aria-hidden="true">
      <rect width="30" height="20" fill="#007934" />
      <rect width="30" height="13.34" fill="#f9e300" />
      <rect width="30" height="6.67" fill="#d52b1e" />
    </svg>
  );
}

function China() {
  const chicas = [[10, 2, 239.04], [12, 4, 261.87], [12, 7, -74.05], [10, 9, -51.34]];
  return (
    <svg viewBox="0 0 30 20" aria-hidden="true">
      <rect width="30" height="20" fill="#ee1c25" />
      <g fill="#ffff00">
        <polygon points={ESTRELLA} transform="translate(5 5) scale(3)" />
        {chicas.map(([x, y, g]) => <polygon key={x + '-' + y} points={ESTRELLA} transform={`translate(${x} ${y}) rotate(${g})`} />)}
      </g>
    </svg>
  );
}

const BANDERAS = { es: Bolivia, zh: China };

export default function Bandera({ idioma }) {
  const B = BANDERAS[idioma];
  return B ? <span className="bandera"><B /></span> : null;
}
