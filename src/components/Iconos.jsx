/* Iconos de línea. Los de eventos se "dibujan" al aparecer (pathLength=1). */
const D = {
  iglesia: ['0 0 64 64', 'M32 3v10M27.5 7.5h9M32 13 17 29v29h30V29L32 13ZM17 36l-7 6v16M47 36l7 6v16M6 58h52M27 58V47a5 5 0 0 1 10 0v11M29 28h6M32 25v7'],
  copas: ['0 0 64 64', 'M13 15l12-3 4 13a6.5 6.5 0 0 1-12.5 3.4L13 15ZM22.7 31l4.7 18M21.5 50.5l12-3M51 15l-12-3-4 13a6.5 6.5 0 0 0 12.5 3.4L51 15ZM41.3 31l-4.7 18M42.5 50.5l-12-3M14.5 21l12.5-3.2M49.5 21L37 17.8M32 3v5M25 5.5l2.5 4M39 5.5l-2.5 4M32 38c-1.6-2.4-5-1.2-4 1.4.8 2 4 4 4 4s3.2-2 4-4c1-2.6-2.4-3.8-4-1.4Z'],
  /* horario del día */
  arco: ['0 0 64 64', 'M14 58V30a18 18 0 0 1 36 0v28M20 58V31a12 12 0 0 1 24 0v27M8 58h48M26 12.5a3 3 0 1 0 6 0 3 3 0 1 0-6 0M32 12.5a3 3 0 1 0 6 0 3 3 0 1 0-6 0M15.5 22a3 3 0 1 0 5 3M48.5 22a3 3 0 1 1-5 3M32 50c-1.8-2.7-5.6-1.3-4.5 1.6.9 2.2 4.5 4.4 4.5 4.4s3.6-2.2 4.5-4.4c1.1-2.9-2.7-4.3-4.5-1.6Z'],
  brindis: ['0 0 64 64', 'M26 60h10a3 3 0 0 0 3-3V34c0-4-4-6.5-4-11.5V15h-8v7.5c0 5-4 7.5-4 11.5v23a3 3 0 0 0 3 3ZM27 15h8M23 41h16M23 50h16M40 5.5l6.5 2.6-2.4 5.6-6.5-2.6ZM48 16l5-1.5M46 20l5.5 1.5M50 7l4-3.5M30 4.5l1 4M24 8l2.5 3'],
  cena: ['0 0 64 64', 'M32 47a14 14 0 1 0 0-28 14 14 0 0 0 0 28ZM32 40a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM7 12v10a3.5 3.5 0 0 0 7 0V12M10.5 12v42M55 54V12c-4.5 3-6.5 11-5.5 21H55'],
  fiesta: ['0 0 64 64', 'M24 46V16l26-6v30M24 23l26-6M24 46a5.5 4.5 0 1 1-11 0 5.5 4.5 0 0 1 11 0ZM50 40a5.5 4.5 0 1 1-11 0 5.5 4.5 0 0 1 11 0ZM10 10v7M6.5 13.5h7M56 49v7M52.5 52.5h7M8 30l2 2M12 30l-2 2'],
  cafe: ['0 0 64 64', 'M12 26h34v14a14 14 0 0 1-14 14h-6a14 14 0 0 1-14-14V26ZM46 30h4a6 6 0 0 1 0 12h-5M8 58h42M22 8c-2 3 2 5 0 9M30 6c-2 3 2 6 0 10M38 8c-2 3 2 5 0 9'],
  ropa: ['0 0 92 64', 'M17 4v8M27 4v8M17 12c-1 5-4 7-4 11l5 4-10 33h28L26 27l5-4c0-4-3-6-4-11M17 12h10M13 27h18M56 6l-8 5v49h36V11l-8-5M56 6l10 18 10-18M66 24v36M48 32h10M74 32h10M62 6h8'],
  /* navegación */
  inicio: ['0 0 24 24', 'M3 11.5 12 4l9 7.5M5.5 9.5V20h13V9.5M10 20v-5.5h4V20'],
  nosotros: ['0 0 24 24', 'M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.4a4.2 4.2 0 0 1 7.5 2.4C19.5 15.4 12 20 12 20Z'],
  historia: ['0 0 24 24', 'M12 6.5C10.2 5 7.4 4.5 3.5 4.8v13.4c3.9-.3 6.7.2 8.5 1.8 1.8-1.6 4.6-2.1 8.5-1.8V4.8c-3.9-.3-6.7.2-8.5 1.7ZM12 6.5V20'],
  fecha: ['0 0 24 24', 'M4 6.5h16V20H4zM4 10.5h16M8 3.5v5M16 3.5v5M10 15l1.6 1.6L15 13'],
  lugares: ['0 0 24 24', 'M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11ZM12 12.3a2.4 2.4 0 1 0 0-4.8 2.4 2.4 0 0 0 0 4.8Z'],
  itinerario: ['0 0 24 24', 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5.2l3.4 2'],
  vestimenta: ['0 0 24 24', 'M12 6.5a2 2 0 1 1 2-2M12 6.5v2M12 8.5 3 15.5c-.8.6-.4 1.5.5 1.5h17c.9 0 1.3-.9.5-1.5L12 8.5Z'],
  regalos: ['0 0 24 24', 'M4 9.5h16v3H4zM5.5 12.5V20h13v-7.5M12 9.5V20M12 9.5S10.8 5 8.3 5.2c-2.3.2-2 3.6.6 4.3M12 9.5s1.2-4.5 3.7-4.3c2.3.2 2 3.6-.6 4.3'],
  fotos: ['0 0 24 24', 'M3.5 8h4l1.6-2.5h5.8L16.5 8h4v11h-17zM12 16.6a3.4 3.4 0 1 0 0-6.8 3.4 3.4 0 0 0 0 6.8Z'],
  confirmar: ['0 0 24 24', 'M3.5 6h17v12h-17zM3.5 6.5l8.5 6.5 8.5-6.5M8.5 17.5'],
  whatsapp: ['0 0 24 24', 'M4.2 19.8l1.1-4A8.3 8.3 0 1 1 8.4 19l-4.2.8ZM9.2 7.8c-.6 0-1.2.6-1.1 1.5.3 2.9 3.6 6.1 6.5 6.4.9.1 1.5-.5 1.5-1.1l-.1-.6-2-.9-.9 1c-1.3-.5-2.4-1.6-2.9-2.9l1-.9-.9-2-.6-.1Z'],
  menu: ['0 0 24 24', 'M4 7h16M4 12h16M4 17h16'],
  auto: ['0 0 24 24', 'M5 16.5V12l2-5h10l2 5v4.5M5 16.5h14M5 16.5v2M19 16.5v2M5 12h14M8 14.3h.01M16 14.3h.01']
};

export default function Icono({ nombre, className = 'ico', dibujar = false }) {
  const [vb, d] = D[nombre] || D.inicio;
  return (
    <svg className={className} viewBox={vb} aria-hidden="true">
      <path d={d} pathLength={dibujar ? 1 : undefined} />
    </svg>
  );
}

/* Icono como figura 3D: varias copias del trazo apiladas en profundidad le dan grosor, y el conjunto
   gira de un costado al otro (45° a cada lado). */
const CAPAS = [6, 5, 4, 3, 2, 1];
export function Icono3D({ nombre, className = 'ico', indice = 0 }) {
  return (
    <span className="ico3d" style={{ '--i': indice }} aria-hidden="true">
      <span className="giro">
        {CAPAS.map(z => <Icono key={z} nombre={nombre} className={`${className} capa`} dibujar />)}
        <Icono nombre={nombre} className={`${className} cara`} dibujar />
      </span>
    </span>
  );
}
