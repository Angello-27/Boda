import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import C, { invitado } from './lib/boda';
import { TEXTOS } from './lib/textos';
import App from './App';
import './styles/tema.css';
import './styles/base.css';
import './styles/portada.css';
import './styles/secciones.css';
import './styles/nav.css';
import './styles/modal.css';
import './styles/responsivo.css';

/* Fuente china: se pide a Google Fonts solo con los caracteres que se usan: los textos en chino,
   boda.json (con sus traducciones) y el nombre del invitado del enlace. Pesa unos pocos KB. */
const todo = o => (typeof o === 'function' ? o.toString() : o && typeof o === 'object' ? Object.values(o).map(todo).join('') : String(o ?? ''));
const hanzi = [...new Set([...todo(TEXTOS.zh) + JSON.stringify(C) + invitado.nombre + '梅花']
  .filter(c => /\p{Script=Han}|[，。！？：；（）《》、…·]/u.test(c)))].join('');
if (hanzi) {
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = `https://fonts.googleapis.com/css2?family=Noto+Serif+SC:wght@400;500;700&display=swap&text=${encodeURIComponent(hanzi)}`;
  document.head.append(link);
}

createRoot(document.getElementById('raiz')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
