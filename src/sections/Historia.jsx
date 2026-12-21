/* Nuestra historia: fotos de los novios con marco de polaroid, cinta washi y pie escrito a mano.
   Las fotos se configuran en boda.json → fotos.historia; si una no tiene "src" se muestra su espacio
   reservado con la ruta sugerida. Al tocar una foto se abre en grande con flechas para pasar. */
import { useEffect, useState } from 'react';
import C from '../lib/boda';
import Marco from '../components/Marco';
import Modal from '../components/Modal';
import { conAcentos } from '../components/Acentos';
import ZoomFoto from '../components/ZoomFoto';

const url = src => '/' + src.replace(/^\//, '');

export default function Historia() {
  const lista = C.fotos.historia || [];
  const conFoto = lista.filter(f => f.src);
  const [actual, setActual] = useState(null);   // índice dentro de conFoto
  const total = conFoto.length;
  const pasar = d => setActual(i => (i + d + total) % total);

  useEffect(() => {
    if (actual === null) return;
    const tecla = e => {
      if (e.key === 'ArrowRight') pasar(1);
      if (e.key === 'ArrowLeft') pasar(-1);
    };
    addEventListener('keydown', tecla);
    return () => removeEventListener('keydown', tecla);
  }, [actual, total]);

  if (!lista.length) return null;
  const foto = actual !== null ? conFoto[actual] : null;

  return (
    <section id="historia" className="sec historia">
      <h2 className="titulo rev">Nuestra historia</h2>
      <div className="collage ancho">
        {lista.map((f, k) => (
          <figure key={k} className={`recuerdo r${k % 4} rev ${k % 2 ? 'd1' : ''}`}>
            {f.src ? (
              <button type="button" className="polaroid" onClick={() => setActual(conFoto.indexOf(f))}
                aria-label={`Ver en grande: ${f.pie || 'foto de los novios'}`}>
                <span className="ventana">
                  <img src={url(f.src)} alt={f.pie || 'Foto de los novios'} loading="lazy" decoding="async"
                    style={{ objectPosition: f.enfoque, transformOrigin: f.enfoque, scale: f.zoom ? String(f.zoom) : undefined }} />
                </span>
                {f.pie && <figcaption aria-hidden="true">{conAcentos(f.pie)}</figcaption>}
              </button>
            ) : (
              <Marco className="polaroid vacia" titulo="Foto de los novios" pista={`public/fotos/historia-${k + 1}.webp`} />
            )}
            <i className="washi" aria-hidden="true" />
          </figure>
        ))}
      </div>

      <Modal abierto={!!foto} alCerrar={() => setActual(null)} titulo={foto?.pie || 'Nuestra historia'} className="visor-modal">
        {foto && (
          <>
          <figure className="visor">
            <ZoomFoto className="foto-grande" src={url(foto.src)} alt={foto.pie || 'Foto de los novios'} alDeslizar={total > 1 ? pasar : undefined} alCerrar={() => setActual(null)} />
            {foto.pie && <figcaption aria-hidden="true">{conAcentos(foto.pie)}</figcaption>}
          </figure>
            <p className="visor-pista">{total > 1 ? 'Desliza para ver más · pellizca para acercar' : 'Pellizca o toca dos veces para acercar'}</p>
            {total > 1 && (
              <div className="visor-ctrl">
                <button type="button" onClick={() => pasar(-1)} aria-label="Foto anterior">‹</button>
                <span>{actual + 1} de {total}</span>
                <button type="button" onClick={() => pasar(1)} aria-label="Foto siguiente">›</button>
              </div>
            )}
          </>
        )}
      </Modal>
    </section>
  );
}
