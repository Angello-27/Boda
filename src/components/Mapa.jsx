/* Mapa interactivo (OpenStreetMap, sin clave) con la iglesia, el salón y una línea entre ambos. */
import { useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const pin = n => L.divIcon({
  className: 'pin',
  html: `<span class="pin-in"><b>${n}</b></span>`,
  iconSize: [40, 48], iconAnchor: [20, 46], popupAnchor: [0, -42]
});

function Encuadre({ puntos, foco }) {
  const map = useMap();
  useEffect(() => {
    if (foco) map.flyTo(foco, 16, { duration: 1.2 });
    else map.fitBounds(puntos, { padding: [40, 40] });
  }, [foco, map, puntos]);
  return null;
}

export default function Mapa({ eventos, foco }) {
  const conPunto = useMemo(() => eventos.filter(e => e.lat && e.lng), [eventos]);
  const puntos = useMemo(() => conPunto.map(e => [e.lat, e.lng]), [conPunto]);
  if (!puntos.length) return null;
  return (
    <MapContainer className="mapa" center={puntos[0]} zoom={13} scrollWheelZoom={false} dragging={!L.Browser.mobile} tap={false}>
      <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      {puntos.length > 1 && <Polyline positions={puntos} pathOptions={{ color: '#b8475f', weight: 3, dashArray: '6 8' }} />}
      {conPunto.map((e, i) => (
        <Marker key={e.id || i} position={[e.lat, e.lng]} icon={pin(i + 1)}>
          <Popup><b>{e.titulo}</b><br />{e.nombre}<br />{e.hora}</Popup>
        </Marker>
      ))}
      <Encuadre puntos={puntos} foco={foco} />
    </MapContainer>
  );
}
