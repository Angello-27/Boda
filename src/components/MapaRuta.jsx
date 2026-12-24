/* Recorrido de la ceremonia a la recepción en un mapa de Google (Maps JavaScript API).
   - La ruta en auto se calculó una vez (OSRM / OpenStreetMap) y está en boda.json → mapa.ruta (polilínea
     codificada); el mapa solo la dibuja, así basta con la Maps JavaScript API y no se paga por calcular rutas.
   - El script de Google se descarga cuando el invitado se acerca a esta parte de la página.
   - Si no hay clave o Google la rechaza, el mapa se oculta y quedan los datos y el botón para abrir la ruta. */
import { useEffect, useRef, useState } from 'react';
import { useIdioma } from '../lib/idioma';
import { recorridoUrl } from '../lib/boda';

const quieto = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion:reduce)').matches;

/* Mapa en los tonos de la invitación: crema, calles blancas y sin comercios ni paradas. */
const ESTILO = [
  { elementType: 'geometry', stylers: [{ color: '#f6efe6' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#6d6159' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#fbf7f3' }] },
  { featureType: 'poi', stylers: [{ visibility: 'off' }] },
  { featureType: 'poi.park', elementType: 'geometry', stylers: [{ visibility: 'on' }, { color: '#e4ead3' }] },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#ffffff' }] },
  { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#f2dcc8' }] },
  { featureType: 'road', elementType: 'labels.icon', stylers: [{ visibility: 'off' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#d5e3e6' }] }
];

/* Polilínea codificada de Google/OSRM → [{lat, lng}] */
function decodificar(txt) {
  const puntos = [];
  let i = 0, lat = 0, lng = 0;
  while (i < txt.length) {
    for (const eje of [0, 1]) {
      let b, giro = 0, valor = 0;
      do { b = txt.charCodeAt(i++) - 63; valor |= (b & 31) << giro; giro += 5; } while (b >= 32);
      const d = valor & 1 ? ~(valor >> 1) : valor >> 1;
      if (eje === 0) lat += d; else lng += d;
    }
    puntos.push({ lat: lat / 1e5, lng: lng / 1e5 });
  }
  return puntos;
}

let carga;
function cargarGoogle(clave, idioma) {
  if (window.google?.maps?.Map) return Promise.resolve(window.google.maps);
  carga ||= new Promise((ok, mal) => {
    window.__mapaListo = () => ok(window.google.maps);
    // Google llama a esta función si la clave no sirve (no habilitada, restringida a otra dirección…).
    window.gm_authFailure = () => dispatchEvent(new Event('mapa-fallo'));
    const s = document.createElement('script');
    s.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(clave)}&callback=__mapaListo&loading=async` +
      `&language=${idioma === 'zh' ? 'zh-CN' : 'es'}&region=BO`;
    s.async = true;
    s.onerror = () => mal(new Error('red'));
    document.head.append(s);
  });
  return carga;
}

/* Marcador: gota roja con el número del lugar. */
const pin = n => 'data:image/svg+xml,' + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 50"><path d="M20 49C20 49 3 30 3 19a17 17 0 0 1 34 0c0 11-17 30-17 30Z" fill="#be132d" stroke="#fff" stroke-width="2.5"/><circle cx="20" cy="19" r="10" fill="#fff"/><text x="20" y="24.5" text-anchor="middle" font-family="Georgia,serif" font-size="15" font-weight="700" fill="#be132d">${n}</text></svg>`);

export default function MapaRuta({ eventos, puede = true }) {
  const { C, t, idioma } = useIdioma();
  const T = t.lugares;
  const m = C.mapa || {};
  const [a, b] = eventos.filter(e => e.lat && e.lng);
  const caja = useRef(null);
  const [estado, setEstado] = useState(m.googleKey ? 'espera' : 'sin');   // espera · cargando · listo · sin

  useEffect(() => {
    if (!m.googleKey || !a || !b) return;   // una sola vez al montar
    const el = caja.current;
    let mapa, cancelado = false;
    const fallo = () => setEstado('sin');
    addEventListener('mapa-fallo', fallo);

    const io = new IntersectionObserver(async ([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      setEstado('cargando');
      try {
        const g = await cargarGoogle(m.googleKey, idioma);
        if (cancelado) return;
        mapa = new g.Map(el, {
          center: { lat: a.lat, lng: a.lng }, zoom: 13, styles: ESTILO,
          disableDefaultUI: true, zoomControl: true, gestureHandling: 'cooperative', clickableIcons: false
        });
        const camino = m.ruta ? decodificar(m.ruta) : [{ lat: a.lat, lng: a.lng }, { lat: b.lat, lng: b.lng }];
        const limites = new g.LatLngBounds();
        camino.forEach(p => limites.extend(p));
        mapa.fitBounds(limites, 36);

        // Ruta: borde blanco y trazo rojo encima; se dibuja de la iglesia al salón.
        const borde = new g.Polyline({ map: mapa, path: [], strokeColor: '#ffffff', strokeOpacity: 1, strokeWeight: 9 });
        const linea = new g.Polyline({ map: mapa, path: [], strokeColor: '#be132d', strokeOpacity: 1, strokeWeight: 5 });
        const pintar = n => { const tramo = camino.slice(0, n); borde.setPath(tramo); linea.setPath(tramo); };
        if (quieto) pintar(camino.length);
        else {
          const inicio = performance.now(), dura = 2200;
          const paso = ahora => {
            if (cancelado) return;
            const k = Math.min(1, (ahora - inicio) / dura);
            pintar(Math.max(2, Math.round(camino.length * (1 - (1 - k) ** 3))));
            if (k < 1) requestAnimationFrame(paso);
          };
          requestAnimationFrame(paso);
        }

        [a, b].forEach((ev, i) => {
          const marca = new g.Marker({
            map: mapa, position: { lat: ev.lat, lng: ev.lng }, title: `${ev.titulo} · ${ev.nombre || ''}`,
            icon: { url: pin(i + 1), scaledSize: new g.Size(36, 45), anchor: new g.Point(18, 44) }, zIndex: 10 - i
          });
          const info = new g.InfoWindow({ content: `<b>${ev.titulo}</b><br>${ev.nombre || ev.direccion}<br>${ev.hora}` });
          marca.addListener('click', () => info.open({ map: mapa, anchor: marca }));
        });
        setEstado('listo');
      } catch {
        setEstado('sin');
      }
    }, { rootMargin: '300px' });
    io.observe(el);
    return () => { cancelado = true; io.disconnect(); removeEventListener('mapa-fallo', fallo); };
  }, []);

  if (!a || !b) return null;
  const abrir = recorridoUrl(a, b);

  return (
    <div className="ruta rev">
      <h3>{T.ruta}</h3>
      {m.km && <p className="ruta-info">{T.rutaInfo(m.km, m.minutos)}</p>}
      {estado !== 'sin' && (
        <div className="ruta-mapa" style={puede ? undefined : { pointerEvents: 'none' }} inert={puede ? undefined : true}>
          {/* Google se adueña de este div: React no le pone hijos */}
          <div className="ruta-lienzo" ref={caja} role="region" aria-label={T.ruta} />
          {estado !== 'listo' && <span className="ruta-cargando">{T.cargandoMapa}</span>}
        </div>
      )}
      <ol className="ruta-leyenda">
        {[a, b].map((ev, i) => (
          <li key={i}><span className="num">{i + 1}</span><span><b>{ev.titulo}</b> · {ev.nombre || ev.direccion}</span></li>
        ))}
      </ol>
      {puede && <a className="btn" href={abrir} target="_blank" rel="noopener">{T.abrirRuta}</a>}
    </div>
  );
}
