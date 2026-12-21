/* Compartir fotos: carpeta de Google Drive para que los invitados suban lo que tomen ese día. */
import C from '../lib/boda';
import Icono from '../components/Iconos';
import { aviso } from '../components/Aviso';
import { Rama } from '../components/Ciruelo';

export default function Fotos() {
  const url = C.drive?.url;
  return (
    <section id="fotos" className="sec subir">
      <div className="papel rev">
        <img className="sello-suelto deco" src="/assets/sello.png" alt="" />
        <Icono nombre="fotos" className="ico ico-grande" dibujar />
        <h2>Comparte tus fotos</h2>
        <p>Queremos ver la boda a través de tus ojos. Sube aquí las fotos y los videos que tomes ese día.</p>
        {url
          ? <a className="btn principal" href={url} target="_blank" rel="noopener">Subir fotos</a>
          : <button type="button" className="btn principal" onClick={() => aviso('Pronto habilitaremos la carpeta para subir fotos')}>Subir fotos</button>}
      </div>
      <Rama className="deco rama-fotos rev der d2" />
    </section>
  );
}
