/* Pétalos de ciruelo que caen. "rafaga" = muchos de golpe (al abrir); si no, una lluvia suave y continua. */
import { useMemo } from 'react';

const TONOS = [['#f6c2cd', '#fdeef1'], ['#e88aa0', '#f8cdd6'], ['#c2405c', '#e88aa0'], ['#fff4f6', '#ffffff'], ['#c6a45c', '#ecd08a']];
const al = (a, b) => a + Math.random() * (b - a);

export default function Petalos({ cantidad = 34, rafaga = false }) {
  const lista = useMemo(() => Array.from({ length: cantidad }, (_, i) => {
    const [c1, c2] = TONOS[i % 9 === 0 ? 4 : Math.floor(Math.random() * 4)];
    return {
      left: al(-5, 100) + '%',
      '--c1': c1, '--c2': c2, '--t': al(10, 19) + 'px',
      '--d': (rafaga ? al(5.5, 9) : al(11, 18)) + 's',
      '--r': (rafaga ? al(0, 1.8) : al(0, 16)) + 's',
      '--g': al(1, 2.2) + 's', '--x1': al(-60, 60) + 'px', '--x2': al(-90, 90) + 'px'
    };
  }), [cantidad, rafaga]);
  return (
    <div className={`petalos ${rafaga ? 'rafaga' : 'lluvia'}`} aria-hidden="true">
      {lista.map((s, i) => <i key={i} className="petalo" style={s} />)}
    </div>
  );
}
