/* Compartir fotos: lleva a /subir, la página donde cada invitado sube sus fotos y videos con su código
   personal. Van a una carpeta privada del Drive de los novios: nadie ve lo que suben los demás. */
import { hayHoja, navegar, rutaInterna } from '../lib/boda';
import { useInvitacion } from '../lib/invitacion';
import { useIdioma } from '../lib/idioma';
import Icono from '../components/Iconos';
import { aviso } from '../components/Aviso';
import Sello from '../components/Sello';

export default function Fotos() {
  const { t, idioma } = useIdioma();
  const T = t.fotos;
  const { puede } = useInvitacion();   // sin enlace personal no se suben fotos
  const destino = rutaInterna('subir', idioma);
  return (
    <section id="fotos" className="sec subir">
      <div className="papel rev">
        <Sello className="sello-suelto" />
        <Icono nombre="fotos" className="ico ico-grande" dibujar />
        <h2>{T.titulo}</h2>
        <p>{T.texto}</p>
        {!puede ? null : hayHoja
          ? <a className="btn principal" href={destino} onClick={e => { e.preventDefault(); navegar(destino); }}>{T.subir}</a>
          : <button type="button" className="btn principal" onClick={() => aviso(T.pronto)}>{T.subir}</button>}
      </div>
    </section>
  );
}
