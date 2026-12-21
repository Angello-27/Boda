/* Carrusel deslizable (con el dedo o con las flechas). */
import { useRef, useState } from 'react';

export default function Carrusel({ children, etiqueta }) {
  const pista = useRef(null);
  const [i, setI] = useState(0);
  const n = children.length;
  const ir = k => {
    const el = pista.current; if (!el) return;
    const j = (k + n) % n;
    el.scrollTo({ left: el.children[j].offsetLeft - el.offsetLeft, behavior: 'smooth' });
  };
  const alDeslizar = () => {
    const el = pista.current; if (!el) return;
    setI(Math.round(el.scrollLeft / el.clientWidth));
  };
  return (
    <div className="carrusel" role="region" aria-label={etiqueta}>
      <div className="carrusel-pista" ref={pista} onScroll={alDeslizar}>
        {children.map((c, k) => <div className="carrusel-item" key={k}>{c}</div>)}
      </div>
      {n > 1 && (
        <div className="carrusel-ctrl">
          <button onClick={() => ir(i - 1)} aria-label="Foto anterior">‹</button>
          {children.map((_, k) => <button key={k} className={`punto ${k === i ? 'on' : ''}`} onClick={() => ir(k)} aria-label={`Foto ${k + 1}`} />)}
          <button onClick={() => ir(i + 1)} aria-label="Foto siguiente">›</button>
        </div>
      )}
    </div>
  );
}
