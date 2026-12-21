/* Página de comparación tipográfica (se abre con ?fuentes).
   Muestra el mismo contenido de la invitación con cada fuente de texto
   disponible, para elegir el valor de tema.fuenteTexto en src/config/boda.json. */
import { useEffect, useState } from 'react';
import C, { fecha, nombres, instante } from '../lib/boda.js';
import './fuentes.css';

const GOOGLE_FONTS = 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=EB+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=Lora:ital,wght@0,400;0,500;0,600;1,400&display=swap';

const OPCIONES = [
  { valor: 'cormorant', nombre: 'Cormorant Garamond', familia: "'Cormorant Garamond', serif", nota: 'Elegante y fina; luce mejor en tamaños grandes.' },
  { valor: 'ebgaramond', nombre: 'EB Garamond', familia: "'EB Garamond', serif", nota: 'Clásica de libro; muy cómoda para leer párrafos.' },
  { valor: 'lora', nombre: 'Lora', familia: "'Lora', serif", nota: 'Más robusta y legible en pantallas pequeñas.' }
];

function diasRestantes() {
  return Math.max(0, Math.ceil((+instante - Date.now()) / 864e5));
}

export default function Fuentes() {
  const [dias, setDias] = useState(diasRestantes);

  useEffect(() => {
    if (document.querySelector('link[data-fuentes-muestra]')) return;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = GOOGLE_FONTS;
    link.dataset.fuentesMuestra = '';
    document.head.appendChild(link);
  }, []);

  useEffect(() => {
    const t = setInterval(() => setDias(diasRestantes()), 60e3);
    return () => clearInterval(t);
  }, []);

  const ceremonia = C.eventos[0];
  const actual = C.tema?.fuenteTexto;

  return (
    <main className="fz">
      <header className="fz-cabecera">
        <h1 className="fz-titulo">Elige la fuente del texto</h1>
        <p>
          Los títulos siempre usan <strong>Oliver Blush</strong>. Compara cómo se ve el resto del contenido con cada fuente
          y escribe el valor elegido en <code>tema.fuenteTexto</code> dentro de <code>src/config/boda.json</code>.
        </p>
      </header>

      <div className="fz-rejilla">
        {OPCIONES.map(op => (
          <article key={op.valor} className={'fz-tarjeta' + (op.valor === actual ? ' fz-actual' : '')} style={{ fontFamily: op.familia }}>
            <div className="fz-etiqueta">
              <span>{op.nombre}</span>
              <code>"fuenteTexto": "{op.valor}"</code>
              {op.valor === actual && <em className="fz-en-uso">En uso</em>}
            </div>

            <h2 className="fz-novios">{nombres.el} <span>&amp;</span> {nombres.ella}</h2>
            <p className="fz-invita">Tenemos el honor de invitarte a nuestra boda.</p>

            <h3 className="fz-sub">La flor del ciruelo</h3>
            <p>{C.ciruelo}</p>

            <h3 className="fz-sub">Ceremonia</h3>
            <p>
              {fecha.diaSemana} {fecha.dia} de {fecha.mes} de {fecha.anio}, {ceremonia.hora}<br />
              <strong>{ceremonia.nombre}</strong><br />
              {ceremonia.direccion}, {ceremonia.ciudad}
            </p>

            <h3 className="fz-sub">Vestimenta</h3>
            <p><strong>{C.vestimenta.detalle}.</strong> <i>{C.vestimenta.nota}</i></p>

            <div className="fz-cuenta">
              <span className="fz-numero">{dias}</span>
              <span className="fz-unidad">días · 0123456789</span>
            </div>

            <p className="fz-nota">{op.nota}</p>
          </article>
        ))}
      </div>
    </main>
  );
}
