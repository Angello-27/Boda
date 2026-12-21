/* La canción de fondo. El <audio> vive en la raíz de la app (App.jsx) y nunca se desmonta: así sigue sonando
   al pasar de la invitación a /subir y al volver. Empieza con el toque que abre el sobre (Portada.jsx). */
import { useEffect, useState } from 'react';
import C from '../lib/boda';

export const audio = () => document.getElementById('cancion');

export default function Cancion() {
  if (!C.musica?.src) return null;
  return <audio id="cancion" src={'/' + C.musica.src.replace(/^\//, '')} preload="none" loop />;
}

/* Estado de la canción para los controles (reproductor de Inicio, botón de /subir). */
export function useCancion() {
  const [sonando, setSonando] = useState(false);
  const [avance, setAvance] = useState(0);
  useEffect(() => {
    const a = audio();
    if (!a) return;
    const estado = () => setSonando(!a.paused);
    const tiempo = () => setAvance(a.currentTime / (a.duration || 1) * 100);
    estado(); tiempo();
    a.addEventListener('play', estado); a.addEventListener('pause', estado); a.addEventListener('timeupdate', tiempo);
    return () => { a.removeEventListener('play', estado); a.removeEventListener('pause', estado); a.removeEventListener('timeupdate', tiempo); };
  }, []);
  const alternar = () => { const a = audio(); if (a) a.paused ? a.play().catch(() => {}) : a.pause(); };
  return { hay: !!C.musica?.src, sonando, avance, alternar };
}
