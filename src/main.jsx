import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import C, { invitado } from './lib/boda';
import { TEXTOS } from './lib/textos';
import { pedirHanzi } from './lib/hanzi';
import App from './App';
import './styles/tema.css';
import './styles/base.css';
import './styles/portada.css';
import './styles/secciones.css';
import './styles/nav.css';
import './styles/modal.css';
import './styles/responsivo.css';

/* Fuente china: solo los caracteres que se usan: los textos en chino y boda.json (con sus traducciones).
   El nombre del invitado se pide cuando llega de la hoja (src/lib/invitacion.js). */
const todo = o => (typeof o === 'function' ? o.toString() : o && typeof o === 'object' ? Object.values(o).map(todo).join('') : String(o ?? ''));
pedirHanzi(todo(TEXTOS.zh) + JSON.stringify(C) + invitado.nombre + '梅花');

createRoot(document.getElementById('raiz')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
