/* Compartir fotos: carpeta de Google Drive para que los invitados suban lo que tomen ese día. */
import C from '../lib/boda';
import { useIdioma } from '../lib/idioma';
import Icono from '../components/Iconos';
import { aviso } from '../components/Aviso';
import Sello from '../components/Sello';

export default function Fotos() {
  const { t } = useIdioma();
  const T = t.fotos;
  const url = C.drive?.url;
  return (
    <section id="fotos" className="sec subir">
      <div className="papel rev">
        <Sello className="sello-suelto" />
        <Icono nombre="fotos" className="ico ico-grande" dibujar />
        <h2>{T.titulo}</h2>
        <p>{T.texto}</p>
        {url
          ? <a className="btn principal" href={url} target="_blank" rel="noopener">{T.subir}</a>
          : <button type="button" className="btn principal" onClick={() => aviso(T.pronto)}>{T.subir}</button>}
      </div>
    </section>
  );
}
