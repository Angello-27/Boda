/* Flor del ciruelo (梅花): cinco pétalos redondeados, centro rojo y estambres dorados. */
import { useId } from 'react';

const PETALO = 'M0,-5 C-15,-11 -21,-35 -8,-43 C-3,-46 3,-46 8,-43 C21,-35 15,-11 0,-5Z';

function FlorForma({ id, tono = 'rosa' }) {
  const [borde, centro] = tono === 'blanca' ? ['#fff7f8', '#f4c9d3'] : tono === 'oro' ? ['#f3dfa6', '#c6a45c'] : ['#fbe3e8', '#e07f97'];
  return (
    <>
      <defs>
        <radialGradient id={id} cx="0" cy="0" r="46" gradientUnits="userSpaceOnUse">
          <stop offset=".15" stopColor={centro} />
          <stop offset="1" stopColor={borde} />
        </radialGradient>
      </defs>
      {[0, 72, 144, 216, 288].map(r => (
        <path key={r} d={PETALO} transform={`rotate(${r})`} fill={`url(#${id})`} stroke="rgba(150,50,70,.25)" strokeWidth=".8" />
      ))}
      <circle r="7" fill="#b8324f" />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i * 30 + 8) * Math.PI / 180, l = i % 2 ? 15 : 19;
        return (
          <g key={i}>
            <line x1="0" y1="0" x2={Math.cos(a) * l} y2={Math.sin(a) * l} stroke="#c6a45c" strokeWidth="1" />
            <circle cx={Math.cos(a) * l} cy={Math.sin(a) * l} r="2" fill="#e9c46a" />
          </g>
        );
      })}
    </>
  );
}

export function Flor({ className = '', tono, style, titulo }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg className={`flor ${className}`} viewBox="-50 -50 100 100" style={style} role={titulo ? 'img' : undefined} aria-label={titulo} aria-hidden={titulo ? undefined : true}>
      <FlorForma id={`g${id}`} tono={tono} />
    </svg>
  );
}

/* Rama con flores y botones. Se dibuja de izquierda (tronco) a derecha (punta). */
const FLORES = [
  [150, 58, .36, 10], [172, 101, .3, 40], [262, 112, .32, -20], [80, 104, .29, 15],
  [302, 30, .26, 5], [222, 70, .22, 60], [112, 132, .2, 25], [36, 150, .22, -35]
];
const BOTONES = [[128, 88], [240, 58], [58, 132], [286, 46], [196, 120], [316, 22]];

export function Rama({ className = '', style }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg className={`rama ${className}`} viewBox="0 0 330 200" style={style} aria-hidden="true">
      <defs>
        <radialGradient id={`b${id}`} cx=".35" cy=".35" r=".7">
          <stop offset="0" stopColor="#f6c2cd" /><stop offset="1" stopColor="#c2405c" />
        </radialGradient>
      </defs>
      <g fill="none" stroke="#4b2b28" strokeLinecap="round">
        <path d="M-10 196 C60 164 110 124 172 101 S262 62 318 24" strokeWidth="7" />
        <path d="M112 130 C122 104 138 84 150 58" strokeWidth="3.4" />
        <path d="M206 84 C220 100 238 110 262 112" strokeWidth="3" />
        <path d="M62 166 C72 146 68 126 80 104" strokeWidth="3" />
        <path d="M150 58 C156 46 160 36 172 28" strokeWidth="2" />
        <path d="M30 186 C30 172 34 160 36 150" strokeWidth="2.4" />
      </g>
      {BOTONES.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="4.6" fill={`url(#b${id})`} />)}
      {FLORES.map(([x, y, s, r], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
          <FlorForma id={`f${id}${i}`} tono={i % 4 === 3 ? 'blanca' : 'rosa'} />
        </g>
      ))}
    </svg>
  );
}

/* Rama de ciruelo fotográfica (rojo intenso, fondo transparente). Cuelga desde la esquina superior
   derecha; con las clases .espejo / .invertida se voltea. Es la pieza decorativa principal. */
export function RamaFoto({ className = '', style }) {
  return (
    <img className={`rama rama-foto ${className}`} src="/assets/rama-ciruelo.webp" width="548" height="778"
      alt="" aria-hidden="true" loading="lazy" decoding="async" style={style} />
  );
}
