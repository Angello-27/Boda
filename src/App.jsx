/* La invitación completa en una sola página: portada con el sobre, secciones y menú fijo. */
import { lazy, Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { abrirDirecto, verFuentes, pagina, nombres } from './lib/boda';
import Cancion from './components/Cancion';
import { ProveedorIdioma, useIdioma } from './lib/idioma';
import Portada from './components/Portada';
import Navegacion, { irA } from './components/Navegacion';
import FraseChina from './components/FraseChina';
import Aviso from './components/Aviso';
import Petalos from './components/Petalos';
import { RamaFoto } from './components/Ciruelo';
import { seccionesActivas } from './sections';

const Fuentes = lazy(() => import('./pages/Fuentes'));
const SubirFotos = lazy(() => import('./pages/SubirFotos'));
const ConfirmarPase = lazy(() => import('./pages/ConfirmarPase'));
const Control = lazy(() => import('./pages/Control'));
const quieto = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion:reduce)').matches;

/* Fondo fijo: la rama de ciruelo a tinta china y la rama roja con pétalos se alternan al avanzar,
   sobre crema y con un velo claro para que el texto se lea bien. */
function Fondo() {
  const [k, setK] = useState(0);
  useEffect(() => {
    const ver = () => setK(Math.floor(scrollY / (innerHeight * 1.5)) % 2);
    addEventListener('scroll', ver, { passive: true }); ver();
    return () => removeEventListener('scroll', ver);
  }, []);
  return (
    <div className="fondo" aria-hidden="true">
      <i className={`f1 ${k === 0 ? 'on' : ''}`} />
      <i className={`f2 ${k === 1 ? 'on' : ''}`} />
    </div>
  );
}

/* Aparición al hacer scroll: a todo .rev se le agrega .vis cuando entra en pantalla.
   También vigila lo que se agregue después (secciones que cargan tarde). */
function useAparicion(activo) {
  useEffect(() => {
    if (!activo) return;
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('vis'); io.unobserve(e.target); }
    }), { threshold: .12 });
    const observar = raiz => {
      if (raiz.nodeType !== 1) return;
      if (raiz.matches('.rev:not(.vis)')) io.observe(raiz);
      raiz.querySelectorAll('.rev:not(.vis)').forEach(el => io.observe(el));
    };
    observar(document.body);
    const mo = new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(observar)));
    mo.observe(document.body, { childList: true, subtree: true });
    return () => { io.disconnect(); mo.disconnect(); };
  }, [activo]);
}

/* Parallax suave de las piezas decorativas (.deco). */
function useParallax(activo) {
  useEffect(() => {
    if (!activo || quieto) return;
    const piezas = [...document.querySelectorAll('main .deco')].map((el, i) => ({ el, f: [.06, -.05, .09][i % 3], y: 0 }));
    let pend = false;
    const mover = () => {
      pend = false;
      const mitad = innerHeight / 2;
      piezas.forEach(pz => {
        const r = pz.el.getBoundingClientRect(), centro = r.top - pz.y + r.height / 2;
        if (centro < -300 || centro > innerHeight + 300) return;
        pz.y = (centro - mitad) * pz.f;
        pz.el.style.translate = `0 ${pz.y.toFixed(1)}px`;
      });
    };
    const alScroll = () => { if (!pend) { pend = true; requestAnimationFrame(mover); } };
    addEventListener('scroll', alScroll, { passive: true });
    return () => removeEventListener('scroll', alScroll);
  }, [activo]);
}

function Invitacion() {
  const [abierta, setAbierta] = useState(abrirDirecto);
  const [portada, setPortada] = useState(!abrirDirecto);
  const [lluvia, setLluvia] = useState(false);
  const { C } = useIdioma();
  const secciones = useMemo(seccionesActivas, []);
  const primeraVez = useRef(true);

  useEffect(() => { document.title = nombres.pareja; }, []);

  // Mientras el sobre está cerrado la página no se desplaza.
  useLayoutEffect(() => {
    document.body.classList.toggle('cerrado', !abierta);
  }, [abierta]);

  useEffect(() => {
    if (!abierta) return;
    const destino = decodeURIComponent(location.hash.slice(1));
    if (destino && document.getElementById(destino)) {
      requestAnimationFrame(() => irA(destino));
    } else if (primeraVez.current) {
      scrollTo(0, 0);
    }
    primeraVez.current = false;
  }, [abierta]);

  useAparicion(abierta);
  useParallax(abierta);

  function alAbrir() {
    setAbierta(true);
    if (!quieto) {
      setLluvia(true);
      setTimeout(() => setLluvia(false), 11500);
    }
    // La portada se desvanece y luego se retira.
    setTimeout(() => setPortada(false), quieto ? 0 : 1100);
  }

  // Frase china cada dos secciones, sin repetir ninguna.
  const totalFrases = (C.frasesChinas || []).length;
  let k = 0;

  return (
    <>
      <Fondo />
      <div className="ramas-esquinas" aria-hidden="true">
        <RamaFoto className="esq esq-sup" />
      </div>
      {portada && (
        <div className={`portada-capa ${abierta ? 'fuera' : ''}`}>
          <Portada alAbrir={alAbrir} quieto={quieto} />
        </div>
      )}
      {lluvia && <Petalos cantidad={26} rafaga />}
      {abierta && <Navegacion secciones={secciones} />}
      <main className="lienzo" aria-hidden={!abierta} inert={!abierta ? true : undefined}>
        {secciones.map(({ id, Componente }, i) => {
          const conFrase = (i + 1) % 2 === 0 && i < secciones.length - 1 && k < totalFrases;
          return (
            <div className="bloque" key={id}>
              <Componente />
              {conFrase && <FraseChina indice={k++} />}
            </div>
          );
        })}
      </main>
      <Aviso />
    </>
  );
}

export default function App() {
  if (verFuentes) {
    return <Suspense fallback={null}><Fuentes /></Suspense>;
  }
  // /control: panel de la entrada (solo para los novios); no carga la invitación ni la canción.
  if (pagina() === 'control') {
    return <Suspense fallback={null}><Control /></Suspense>;
  }
  return <ProveedorIdioma><Rutas /></ProveedorIdioma>;
}

/* Invitación, /subir y /confirmar en la misma app: esas páginas son una capa encima de la invitación, que queda
   montada debajo (se vuelve al mismo lugar y la canción no se corta). Si se entra directo a una de ellas, la
   invitación se monta recién al volver. */
const CAPAS = { subir: SubirFotos, confirmar: ConfirmarPase };
function Rutas() {
  const [capa, setCapa] = useState(pagina);
  const [conInvitacion, setConInvitacion] = useState(() => !pagina());
  useEffect(() => {
    const ver = () => { const p = pagina(); setCapa(p); if (!p) setConInvitacion(true); };
    addEventListener('popstate', ver);
    return () => removeEventListener('popstate', ver);
  }, []);
  useLayoutEffect(() => { document.body.classList.toggle('en-subir', !!capa); }, [capa]);
  const Capa = CAPAS[capa];
  return (
    <>
      <Cancion />
      {conInvitacion && <Invitacion />}
      {Capa && <Suspense fallback={null}><Capa /></Suspense>}
    </>
  );
}
