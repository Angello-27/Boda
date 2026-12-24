/* Código QR dibujado en el navegador (SVG), sin pedir nada a otro servicio. */
import qrcode from 'qrcode-generator';

/* Texto → matriz de módulos (true = oscuro). Corrección de errores media: se lee bien aunque la pantalla brille. */
export function matrizQR(texto) {
  const q = qrcode(0, 'M');
  q.addData(String(texto));
  q.make();
  const n = q.getModuleCount();
  return Array.from({ length: n }, (_, f) => Array.from({ length: n }, (_, c) => q.isDark(f, c)));
}

export default function CodigoQR({ texto, className = '', titulo }) {
  const m = matrizQR(texto), n = m.length, margen = 2;
  let d = '';
  m.forEach((fila, f) => fila.forEach((oscuro, c) => { if (oscuro) d += `M${c + margen} ${f + margen}h1v1h-1z`; }));
  return (
    <svg className={className} viewBox={`0 0 ${n + margen * 2} ${n + margen * 2}`} role="img" aria-label={titulo} shapeRendering="crispEdges">
      <rect width="100%" height="100%" fill="#fff" />
      <path d={d} fill="#1d1715" />
    </svg>
  );
}
