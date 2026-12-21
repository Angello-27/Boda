/* Foto con borde blanco. Sin ruta muestra un espacio reservado. */
import { useIdioma } from '../lib/idioma';

export default function Marco({ src, titulo = 'Foto', pista = '', alAbrir, className = '', style }) {
  const { t } = useIdioma();
  if (!src) {
    return (
      <div className={`foto ${className}`} style={style}>
        <div className="marco vacio"><span><b>{titulo}</b>{t.general.espacioReservado}{pista && <><br />{pista}</>}</span></div>
      </div>
    );
  }
  const url = '/' + src.replace(/^\//, '');
  const Etiqueta = alAbrir ? 'button' : 'div';
  return (
    <Etiqueta className={`foto ${alAbrir ? 'tocable' : ''} ${className}`} style={style} onClick={alAbrir}
      aria-label={alAbrir ? t.general.verGrande(titulo) : undefined}>
      <div className="marco" style={{ backgroundImage: `url('${encodeURI(url)}')` }}><i /></div>
    </Etiqueta>
  );
}
