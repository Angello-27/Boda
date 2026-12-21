/* Foto que se puede acercar: pellizcar con dos dedos, tocar dos veces (o doble clic) y arrastrar para moverla.
   En PC también con la rueda del ratón. No acerca la página entera, solo la foto.
   Sin acercar, deslizar con el dedo a los lados pasa a la foto siguiente o anterior (alDeslizar) y
   deslizar hacia abajo cierra (alCerrar), así no hace falta usar las flechas. */
import { useEffect, useRef } from 'react';

const MAX = 4, DOBLE = 2.5;
const limitar = (v, a, b) => Math.min(b, Math.max(a, v));

const PASO = 60;   // px que hay que deslizar para pasar de foto o cerrar

export default function ZoomFoto({ src, alt = '', className = '', alDeslizar, alCerrar }) {
  const ref = useRef(null);
  const st = useRef({ s: 1, x: 0, y: 0, dedos: new Map(), ini: null, movio: false, ultimoToque: 0 });

  const aplicar = (animar = false) => {
    const el = ref.current, z = st.current;
    if (!el) return;
    el.style.transition = animar ? 'transform .25s ease' : 'none';
    el.style.transform = `translate(${z.x}px, ${z.y}px) scale(${z.s})`;
    el.style.opacity = z.s === 1 ? String(1 - Math.min(.5, Math.hypot(z.x, z.y) / 600)) : '1';
    el.style.cursor = z.s > 1 ? 'grab' : 'zoom-in';
  };
  // Que la foto no se salga del todo: el desplazamiento máximo es lo que sobra al agrandarla.
  const encuadrar = () => {
    const el = ref.current, z = st.current;
    if (z.s <= 1.02) { z.s = 1; z.x = 0; z.y = 0; return; }
    const mx = el.offsetWidth * (z.s - 1) / 2, my = el.offsetHeight * (z.s - 1) / 2;
    z.x = limitar(z.x, -mx, mx); z.y = limitar(z.y, -my, my);
  };
  // Acercar a escala s manteniendo quieto el punto (px, py) de la pantalla.
  const acercarEn = (s, px, py) => {
    const el = ref.current, z = st.current, r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const k = s / z.s;
    z.x = z.x + (px - cx) * (1 - k);
    z.y = z.y + (py - cy) * (1 - k);
    z.s = s;
  };

  useEffect(() => {
    const z = st.current;
    z.s = 1; z.x = 0; z.y = 0; z.dedos.clear(); aplicar();
  }, [src]);

  useEffect(() => {
    const el = ref.current;
    const rueda = e => {
      e.preventDefault();
      acercarEn(limitar(st.current.s * (e.deltaY < 0 ? 1.15 : 1 / 1.15), 1, MAX), e.clientX, e.clientY);
      encuadrar(); aplicar();
    };
    el.addEventListener('wheel', rueda, { passive: false });
    return () => el.removeEventListener('wheel', rueda);
  }, []);

  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

  function abajo(e) {
    const z = st.current;
    ref.current.setPointerCapture(e.pointerId);
    z.dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
    z.movio = false;
    const [a, b] = [...z.dedos.values()];
    z.ini = b
      ? { d: dist(a, b), s: z.s, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 }
      : { px: a.x, py: a.y, x: z.x, y: z.y };
  }

  function mover(e) {
    const z = st.current;
    if (!z.dedos.has(e.pointerId)) return;
    z.dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const [a, b] = [...z.dedos.values()];
    if (b && z.ini?.d) {
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      acercarEn(limitar(z.ini.s * dist(a, b) / z.ini.d, 1, MAX), mx, my);
      z.x += mx - z.ini.mx; z.y += my - z.ini.my;
      z.ini.mx = mx; z.ini.my = my;
      z.movio = true;
      aplicar();
    } else if (!b && z.ini && 'px' in z.ini) {
      const dx = a.x - z.ini.px, dy = a.y - z.ini.py;
      if (Math.abs(dx) + Math.abs(dy) > 6) z.movio = true;
      if (z.s > 1) { z.x = z.ini.x + dx; z.y = z.ini.y + dy; aplicar(); }
      else if (z.movio && (alDeslizar || alCerrar)) {
        // La foto sigue al dedo: de lado si se desliza a los lados, hacia abajo si se baja.
        const lado = Math.abs(dx) > Math.abs(dy);
        z.x = lado && alDeslizar ? dx : 0; z.y = !lado && alCerrar ? Math.max(0, dy) : 0;
        aplicar();
      }
    }
  }

  function arriba(e) {
    const z = st.current;
    const punto = z.dedos.get(e.pointerId);
    z.dedos.delete(e.pointerId);
    const [quedan] = [...z.dedos.values()];
    if (quedan) { z.ini = { px: quedan.x, py: quedan.y, x: z.x, y: z.y }; return; }
    const ini = z.ini;
    z.ini = null;
    if (z.s === 1 && z.movio && punto && ini && 'px' in ini) {
      const dx = punto.x - ini.px, dy = punto.y - ini.py;
      z.x = 0; z.y = 0;
      if (alDeslizar && Math.abs(dx) > PASO && Math.abs(dx) > Math.abs(dy)) { aplicar(); alDeslizar(dx < 0 ? 1 : -1); return; }
      if (alCerrar && dy > PASO * 1.5 && dy > Math.abs(dx)) { aplicar(); alCerrar(); return; }
      aplicar(true);
      return;
    }
    if (!z.movio && punto) {
      const ahora = Date.now();
      if (ahora - z.ultimoToque < 320) {
        if (z.s > 1) { z.s = 1; z.x = 0; z.y = 0; } else acercarEn(DOBLE, punto.x, punto.y);
        z.ultimoToque = 0;
        encuadrar(); aplicar(true);
        return;
      }
      z.ultimoToque = ahora;
    }
    encuadrar(); aplicar(true);
  }

  return (
    <div className="zoom-foto">
      <img ref={ref} className={className} src={src} alt={alt} draggable="false"
        onPointerDown={abajo} onPointerMove={mover} onPointerUp={arriba} onPointerCancel={arriba} />
    </div>
  );
}
