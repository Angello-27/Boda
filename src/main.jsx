import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import C from './lib/boda';
import App from './App';
import './styles/tema.css';
import './styles/base.css';
import './styles/portada.css';
import './styles/secciones.css';
import './styles/nav.css';
import './styles/modal.css';
import './styles/responsivo.css';

/* Fuente china: se pide a Google Fonts solo con los caracteres que se usan (pesa unos pocos KB). */
const hanzi = [...new Set([
  ...(C.frasesChinas || []).map(f => f.hanzi).join(''),
  ...(C.tema?.caracterSello || ''),
  ...'梅花'
].filter(c => /\p{Script=Han}/u.test(c)))].join('');
if (hanzi) {
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = `https://fonts.googleapis.com/css2?family=Noto+Serif+SC:wght@500;700&display=swap&text=${encodeURIComponent(hanzi)}`;
  document.head.append(link);
}

createRoot(document.getElementById('raiz')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
