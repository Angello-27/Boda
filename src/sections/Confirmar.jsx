/* Confirmar asistencia: la tarjeta que sale del sobre dice en qué está la respuesta y lleva a la página
   /confirmar (src/pages/ConfirmarPase.jsx), donde se confirma y se obtiene el pase QR.
   - Con enlace personal (?i=CÓDIGO): la hoja conoce sus pases y su respuesta.
   - Sin código (o con uno que la hoja no reconoce): solo lectura, no se puede confirmar. */
import { hayHoja, navegar, rutaInterna } from '../lib/boda';
import { useInvitacion } from '../lib/invitacion';
import { useIdioma, Rico } from '../lib/idioma';
import SobreAbierto from '../components/SobreAbierto';
import Icono from '../components/Iconos';
import { aviso } from '../components/Aviso';

function Tarjeta() {
  const { datos, puede, pases } = useInvitacion();
  const { t, fecha, idioma, whatsappUrl } = useIdioma();
  const T = t.confirmar;

  if (!hayHoja) {   // todavía no está conectada la hoja (confirmacion.scriptUrl vacío)
    return (
      <div className="papel tarjeta">
        <h2>{T.titulo}</h2>
        <p>{T.pendiente('', fecha.limite)}</p>
        <button type="button" className="btn principal" onClick={() => aviso(T.pronto)}>
          <Icono nombre="confirmar" className="btn-ico" />{T.aqui}
        </button>
      </div>
    );
  }
  if (!puede) {
    return (
      <div className="papel tarjeta">
        <h2>{T.titulo}</h2>
        <p>{T.soloLectura}</p>
      </div>
    );
  }

  const si = datos.estado === 'Sí', no = datos.estado === 'No';
  let texto;
  if (si) texto = T.confirmaste(T.personas(datos.asistiran), pases > 1 ? T.pases(pases) : '');
  else if (no) texto = T.noVienes;
  else texto = T.pendiente(pases > 1 ? T.pases(pases) : '', fecha.limite);

  const destino = rutaInterna('confirmar', idioma);
  const cerrado = datos.cerrado && !si;   // con la confirmación cerrada, quien dijo que sí aún puede ver su pase
  return (
    <div className="papel tarjeta">
      <h2>{T.titulo}</h2>
      <p><Rico texto={texto} /></p>
      {cerrado ? (
        whatsappUrl && <a className="btn principal" href={whatsappUrl} target="_blank" rel="noopener"><Icono nombre="whatsapp" className="btn-ico" />{T.escribenos}</a>
      ) : (
        <a className="btn principal" href={destino} onClick={e => { e.preventDefault(); navegar(destino); }}>
          <Icono nombre="confirmar" className="btn-ico" />{si ? T.verPase : no ? T.cambiar : T.aqui}
        </a>
      )}
    </div>
  );
}

export default function Confirmar() {
  return (
    <section id="confirmar" className="sec rsvp">
      <div className="rsvp-in">
        <SobreAbierto><Tarjeta /></SobreAbierto>
      </div>
    </section>
  );
}
