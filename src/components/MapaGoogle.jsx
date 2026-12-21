/* Mapa de Google con la iglesia, el salón y una línea punteada entre ambos.
   Si Google no carga (clave inválida, sin facturación, dominio no autorizado…)
   avisa con `onFallo` para que Mapa.jsx muestre el mapa de respaldo (Leaflet). */
import { useEffect, useMemo, useState } from 'react';
import {
  APIProvider, Map, AdvancedMarker, Marker, InfoWindow, Polyline,
  useMap, useApiLoadingStatus, APILoadingStatus
} from '@vis.gl/react-google-maps';
import '../styles/mapa.css';

const CLAVE = import.meta.env.VITE_GOOGLE_MAPS_KEY;
/* Con un Map ID propio se usan marcadores avanzados y el estilo se define en Google Cloud.
   Sin él se usan marcadores clásicos y el estilo sobrio de abajo. */
const MAP_ID = import.meta.env.VITE_GOOGLE_MAPS_MAP_ID;
const CIRUELO = '#b8475f';
const ESPERA_MAXIMA = 15000;

/* Paleta crema / vino, sin negocios ni ruido (solo se aplica sin Map ID). */
const ESTILO = [
  { elementType: 'geometry', stylers: [{ color: '#f5eee6' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#6b4a4a' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#fbf7f2' }] },
  { featureType: 'poi', stylers: [{ visibility: 'off' }] },
  { featureType: 'poi.park', elementType: 'geometry', stylers: [{ visibility: 'on' }, { color: '#e3e8d4' }] },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#ffffff' }] },
  { featureType: 'road.arterial', elementType: 'geometry', stylers: [{ color: '#fbf3ea' }] },
  { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#efd9d2' }] },
  { featureType: 'road.highway', elementType: 'geometry.stroke', stylers: [{ color: '#dcb9ae' }] },
  { featureType: 'road', elementType: 'labels.icon', stylers: [{ visibility: 'off' }] },
  { featureType: 'administrative', elementType: 'geometry.stroke', stylers: [{ color: '#d8c3b8' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#d6e2e6' }] }
];

/* Gota con el número, en SVG, para el marcador clásico. */
const iconoGota = () => ({
  url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="40" height="52" viewBox="0 0 40 52">
      <path d="M20 2C10 2 3 9.5 3 19c0 12 17 30 17 30s17-18 17-30C37 9.5 30 2 20 2z"
        fill="${CIRUELO}" stroke="#fff" stroke-width="3"/></svg>`),
  scaledSize: new google.maps.Size(40, 52),
  anchor: new google.maps.Point(20, 50),
  labelOrigin: new google.maps.Point(20, 20)
});

/* Encuadra los dos lugares, o vuela al lugar elegido cuando cambia `foco`. */
function Encuadre({ puntos, foco }) {
  const map = useMap();
  useEffect(() => {
    if (!map) return;
    if (foco) {
      map.panTo({ lat: foco[0], lng: foco[1] });
      const l = google.maps.event.addListenerOnce(map, 'idle', () => map.setZoom(16));
      return () => l.remove();
    }
    const b = new google.maps.LatLngBounds();
    puntos.forEach(p => b.extend(p));
    map.fitBounds(b, 50);
  }, [map, foco, puntos]);
  return null;
}

/* Marcador clásico; se arma dentro del mapa, cuando el objeto `google` ya existe. */
function MarcadorClasico({ numero, ...props }) {
  const icon = useMemo(iconoGota, []);
  return <Marker {...props} icon={icon}
    label={{ text: String(numero), color: '#fff', fontWeight: '700', fontSize: '17px' }} />;
}

/* Si la clave falla o el mapa no termina de cargar a tiempo, pasa al respaldo. */
function Vigia({ listo, onFallo }) {
  const estado = useApiLoadingStatus();
  /* Google llama a window.gm_authFailure si la clave es inválida, no tiene facturación,
     la API no está activada o el dominio no está autorizado. */
  useEffect(() => {
    const previo = window.gm_authFailure;
    window.gm_authFailure = () => { previo?.(); onFallo(); };
    return () => { window.gm_authFailure = previo; };
  }, [onFallo]);
  useEffect(() => {
    if (estado === APILoadingStatus.AUTH_FAILURE || estado === APILoadingStatus.FAILED) onFallo();
  }, [estado, onFallo]);
  useEffect(() => {
    if (listo) return;
    const t = setTimeout(onFallo, ESPERA_MAXIMA);
    return () => clearTimeout(t);
  }, [listo, onFallo]);
  return null;
}

export default function MapaGoogle({ eventos, foco, onFallo }) {
  const conPunto = useMemo(() => eventos.filter(e => e.lat && e.lng), [eventos]);
  const puntos = useMemo(() => conPunto.map(e => ({ lat: e.lat, lng: e.lng })), [conPunto]);
  const [abierto, setAbierto] = useState(null);
  const [listo, setListo] = useState(false);

  /* Al tocar "Ver en el mapa" se abre también la ficha de ese lugar. */
  useEffect(() => {
    if (!foco) return;
    const i = conPunto.findIndex(e => e.lat === foco[0] && e.lng === foco[1]);
    if (i >= 0) setAbierto(i);
  }, [foco, conPunto]);

  if (!puntos.length) return null;
  const ev = abierto != null ? conPunto[abierto] : null;

  return (
    <APIProvider apiKey={CLAVE} language="es" region="BO" onError={onFallo}>
      <Vigia listo={listo} onFallo={onFallo} />
      <Map
        className="mapa mapa-google"
        defaultCenter={puntos[0]}
        defaultZoom={13}
        mapId={MAP_ID || undefined}
        styles={MAP_ID ? undefined : ESTILO}
        gestureHandling="cooperative"
        disableDefaultUI
        zoomControl
        fullscreenControl
        clickableIcons={false}
        onTilesLoaded={() => setListo(true)}
        onClick={() => setAbierto(null)}
      >
        {puntos.length > 1 && (
          <Polyline
            path={puntos}
            strokeOpacity={0}
            icons={[{
              icon: { path: 'M 0,-1 0,1', strokeOpacity: 1, strokeColor: CIRUELO, strokeWeight: 3, scale: 3 },
              offset: '0', repeat: '14px'
            }]}
          />
        )}

        {conPunto.map((e, i) => MAP_ID ? (
          <AdvancedMarker key={e.id || i} position={puntos[i]} title={e.nombre} onClick={() => setAbierto(i)}>
            <span className="gpin"><b>{i + 1}</b></span>
          </AdvancedMarker>
        ) : (
          <MarcadorClasico key={e.id || i} numero={i + 1} position={puntos[i]} title={e.nombre}
            onClick={() => setAbierto(i)} />
        ))}

        {ev && (
          <InfoWindow position={puntos[abierto]} pixelOffset={[0, -46]} headerDisabled onCloseClick={() => setAbierto(null)}>
            <div className="gmapa-ficha">
              <button type="button" className="gmapa-cerrar" aria-label="Cerrar" onClick={() => setAbierto(null)}>×</button>
              <b>{ev.titulo}</b>
              <span>{ev.nombre}</span>
              <span>{ev.hora}</span>
              <a href={ev.mapsUrl || `https://www.google.com/maps/search/?api=1&query=${ev.lat},${ev.lng}`}
                target="_blank" rel="noopener noreferrer">Abrir en Google Maps</a>
            </div>
          </InfoWindow>
        )}

        <Encuadre puntos={puntos} foco={foco} />
      </Map>
    </APIProvider>
  );
}
