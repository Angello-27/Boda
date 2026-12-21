/* Nuestra historia: fotos de los novios con marco de polaroid, cinta washi y pie escrito a mano.
   Las fotos se configuran en boda.json → fotos.historia; si una no tiene "src" se muestra su espacio
   reservado con la ruta sugerida. Al tocar una foto se abre en grande con flechas para pasar. */
import { useEffect, useState } from 'react';
import { useIdioma } from '../lib/idioma';
import Marco from '../components/Marco';
import Modal from '../components/Modal';
import { conAcentos } from '../components/Acentos';
import ZoomFoto from '../components/ZoomFoto';

const url = src => '/' + src.replace(/^\//, '');

export default function Historia() {
  const { C, t } = useIdioma();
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
      <h2 className="titulo rev">{t.historia.titulo}</h2>
      <div className="collage ancho">
        {lista.map((f, k) => (
          <figure key={k} className={`recuerdo r${k % 4} rev ${k % 2 ? 'd1' : ''}`}>
            {f.src ? (
              <button type="button" className="polaroid" onClick={() => setActual(conFoto.indexOf(f))}
                aria-label={t.historia.verGrande(f.pie || t.general.fotoNovios)}>
                <span className="ventana">
                  <img src={url(f.src)} alt={f.pie || t.general.fotoNovios} loading="lazy" decoding="async"
                    style={{ objectPosition: f.enfoque, transformOrigin: f.enfoque, scale: f.zoom ? String(f.zoom) : undefined }} />
                </span>
                {f.pie && <figcaption aria-hidden="true">{conAcentos(f.pie)}</figcaption>}
              </button>
            ) : (
              <Marco className="polaroid vacia" titulo={t.general.fotoNovios} pista={`public/fotos/historia-${k + 1}.webp`} />
            )}
            <i className="washi" aria-hidden="true" />
          </figure>
        ))}
      </div>

      <Modal abierto={!!foto} alCerrar={() => setActual(null)} titulo={foto?.pie || t.historia.titulo} className="visor-modal">
        {foto && (
          <>
          <figure className="visor">
            <ZoomFoto className="foto-grande" src={url(foto.src)} alt={foto.pie || t.general.fotoNovios} alDeslizar={total > 1 ? pasar : undefined} alCerrar={() => setActual(null)} />
            {foto.pie && <figcaption aria-hidden="true">{conAcentos(foto.pie)}</figcaption>}
          </figure>
            <p className="visor-pista">{total > 1 ? t.general.pistaVarias : t.general.pistaUna}</p>
            {total > 1 && (
              <div className="visor-ctrl">
                <button type="button" onClick={() => pasar(-1)} aria-label={t.general.fotoAnterior}>‹</button>
                <span>{t.general.deTotal(actual + 1, total)}</span>
                <button type="button" onClick={() => pasar(1)} aria-label={t.general.fotoSiguiente}>›</button>
              </div>
            )}
          </>
        )}
      </Modal>
    </section>
  );
}
