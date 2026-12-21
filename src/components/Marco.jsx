/* Foto con borde blanco. Sin ruta muestra un espacio reservado. */
export default function Marco({ src, titulo = 'Foto', pista = '', alAbrir, className = '', style }) {
  if (!src) {
    return (
      <div className={`foto ${className}`} style={style}>
        <div className="marco vacio"><span><b>{titulo}</b>espacio reservado{pista && <><br />{pista}</>}</span></div>
      </div>
    );
  }
  const url = '/' + src.replace(/^\//, '');
  const Etiqueta = alAbrir ? 'button' : 'div';
  return (
    <Etiqueta className={`foto ${alAbrir ? 'tocable' : ''} ${className}`} style={style} onClick={alAbrir}
      aria-label={alAbrir ? `Ver ${titulo.toLowerCase()} en grande` : undefined}>
      <div className="marco" style={{ backgroundImage: `url('${encodeURI(url)}')` }}><i /></div>
    </Etiqueta>
  );
}
