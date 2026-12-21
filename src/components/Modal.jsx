/* Ventana dentro de la invitación (formulario, fotos en grande) para que el invitado no salga de la página. */
import { useEffect, useRef } from 'react';

export default function Modal({ abierto, alCerrar, titulo, ancho, className = '', children }) {
  const ref = useRef(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (abierto && !d.open) d.showModal();
    if (!abierto && d.open) d.close();
  }, [abierto]);
  return (
    <dialog ref={ref} className={`modal ${ancho ? 'ancho' : ''} ${className}`} onClose={alCerrar}
      onClick={e => { if (e.target === ref.current) alCerrar(); }} aria-label={titulo}>
      <div className="modal-in">
        <header>
          <h2>{titulo}</h2>
          <button className="cerrar" onClick={alCerrar} aria-label="Cerrar">✕ <span>Cerrar</span></button>
        </header>
        <div className="modal-cuerpo">{abierto && children}</div>
      </div>
    </dialog>
  );
}
