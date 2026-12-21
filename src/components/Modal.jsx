/* Ventana dentro de la invitación (formulario, fotos en grande) para que el invitado no salga de la página.
   Se dibuja en <body> para no heredar estilos de donde se abre (p. ej. la tarjeta que sale del sobre). */
import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useIdioma } from '../lib/idioma';

/* adorno: carácter que va sobre el título (p. ej. 囍 en la confirmación). */
export default function Modal({ abierto, alCerrar, titulo, adorno, ancho, className = '', children }) {
  const ref = useRef(null);
  const { t } = useIdioma();
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (abierto && !d.open) d.showModal();
    if (!abierto && d.open) d.close();
  }, [abierto]);
  return createPortal(
    <dialog ref={ref} className={`modal ${ancho ? 'ancho' : ''} ${className}`} onClose={alCerrar}
      onClick={e => { if (e.target === ref.current) alCerrar(); }} aria-label={titulo}>
      <div className="modal-in">
        <header>
          {adorno && <span className="adorno" lang="zh-Hans" aria-hidden="true">{adorno}</span>}
          <h2>{titulo}</h2>
          <button className="cerrar" onClick={alCerrar} aria-label={t.general.cerrar}>✕ <span>{t.general.cerrar}</span></button>
        </header>
        <div className="modal-cuerpo">{abierto && children}</div>
      </div>
    </dialog>,
    document.body
  );
}
