/* Menú fijo. Móvil y iPad: barra superior con las secciones principales y "Menú" con todas.
   PC: barra superior con todas. Resalta la sección que se está leyendo. */
import { useEffect, useState } from 'react';
import Icono from './Iconos';
import Modal from './Modal';
import { useIdioma } from '../lib/idioma';

export function irA(id) {
  const el = document.getElementById(id);
  if (!el) return;
  const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
  el.scrollIntoView({ behavior: quieto ? 'auto' : 'smooth', block: 'start' });
  history.replaceState(null, '', '#' + id);
}

export default function Navegacion({ secciones }) {
  const [activa, setActiva] = useState(secciones[0]?.id);
  const [menu, setMenu] = useState(false);
  const { t } = useIdioma();

  useEffect(() => {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setActiva(e.target.id); }),
      { rootMargin: '-40% 0px -55% 0px' });
    secciones.forEach(s => { const el = document.getElementById(s.id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, [secciones]);

  const conMenu = secciones.filter(s => s.etiqueta);
  const principales = conMenu.filter(s => s.principal);
  const boton = (s, cerrar) => (
    <button key={s.id} className={activa === s.id ? 'activa' : ''} aria-current={activa === s.id ? 'true' : undefined}
      onClick={() => { if (cerrar) setMenu(false); irA(s.id); }}>
      <Icono nombre={s.id} className="nav-ico" /><span>{t.nav[s.id]}</span>
    </button>
  );
  const enMenu = !principales.some(s => s.id === activa) && conMenu.some(s => s.id === activa);

  return (
    <>
      <nav className="nav-sup" aria-label={t.nav.secciones}>{conMenu.map(s => boton(s))}</nav>
      <nav className="nav-inf" aria-label={t.nav.secciones}>
        {principales.map(s => boton(s))}
        <button className={enMenu ? 'activa' : ''} onClick={() => setMenu(true)} aria-haspopup="dialog">
          <Icono nombre="menu" className="nav-ico" /><span>{t.nav.menu}</span>
        </button>
      </nav>
      <Modal abierto={menu} alCerrar={() => setMenu(false)} titulo={t.nav.irA} className="hoja">
        <div className="menu-lista">{conMenu.map(s => boton(s, true))}</div>
      </Modal>
    </>
  );
}
