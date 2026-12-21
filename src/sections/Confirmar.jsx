/* Confirmar asistencia: el formulario de Google se abre dentro de la invitación. */
import { useState } from 'react';
import { fecha, invitado, confirmacion } from '../lib/boda';
import SobreAbierto from '../components/SobreAbierto';
import Modal from '../components/Modal';
import Icono from '../components/Iconos';
import { aviso } from '../components/Aviso';

export default function Confirmar() {
  const [abierto, setAbierto] = useState(false);
  const { pases } = invitado;
  const que = pases ? (pases === 1 ? 'tu pase' : `tus ${pases} pases`) : 'tu asistencia';

  let boton;
  if (confirmacion.tipo === 'formulario') {
    boton = <button type="button" className="btn principal" onClick={() => setAbierto(true)}><Icono nombre="confirmar" className="btn-ico" />Confirmar aquí</button>;
  } else if (confirmacion.tipo === 'whatsapp') {
    boton = <a className="btn principal" href={confirmacion.url} target="_blank" rel="noopener"><Icono nombre="whatsapp" className="btn-ico" />Confirmar por WhatsApp</a>;
  } else if (confirmacion.tipo === 'correo') {
    boton = <a className="btn principal" href={confirmacion.url}><Icono nombre="confirmar" className="btn-ico" />Confirmar por correo</a>;
  } else {
    boton = <button type="button" className="btn principal" onClick={() => aviso('Pronto habilitaremos la confirmación')}>Confirmar aquí</button>;
  }

  return (
    <section id="confirmar" className="sec rsvp">
      <div className="rsvp-in">
        <SobreAbierto>
          <div className="papel tarjeta">
            <h2>Confirmar asistencia</h2>
            <p>Agradecemos que confirmes {que} antes del {fecha.limite}</p>
            {boton}
          </div>
        </SobreAbierto>
      </div>
      {confirmacion.tipo === 'formulario' && (
        <Modal abierto={abierto} alCerrar={() => setAbierto(false)} titulo="Confirmar asistencia" ancho>
          <iframe className="formulario" src={confirmacion.embebido} title="Formulario para confirmar asistencia" loading="lazy">Cargando…</iframe>
          <a className="enlace-sec" href={confirmacion.url} target="_blank" rel="noopener">Abrir el formulario en otra pestaña</a>
        </Modal>
      )}
    </section>
  );
}
