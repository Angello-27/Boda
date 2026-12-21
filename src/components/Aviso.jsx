/* Mensajes cortos en pantalla: aviso('texto') desde cualquier parte. */
import { useEffect, useState } from 'react';

export const aviso = texto => dispatchEvent(new CustomEvent('aviso', { detail: texto }));

export default function Aviso() {
  const [texto, setTexto] = useState('');
  const [on, setOn] = useState(false);
  useEffect(() => {
    let t;
    const mostrar = e => { setTexto(e.detail); setOn(true); clearTimeout(t); t = setTimeout(() => setOn(false), 2600); };
    addEventListener('aviso', mostrar);
    return () => { removeEventListener('aviso', mostrar); clearTimeout(t); };
  }, []);
  return <div className={`aviso ${on ? 'on' : ''}`} role="status">{texto}</div>;
}
