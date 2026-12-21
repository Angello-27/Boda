import { useState } from 'react';
import C, { nombres } from '../lib/boda';
import Marco from '../components/Marco';
import Modal from '../components/Modal';
import ZoomFoto from '../components/ZoomFoto';

export default function Nosotros() {
  const fotos = C.fotos.novios.filter(Boolean);
  const [grande, setGrande] = useState(null);
  return (
    <section id="nosotros" className="sec nosotros">
      <h2 className="titulo rev">Nosotros</h2>
      <div className={`galeria n${Math.max(1, fotos.length)}`}>
        {(fotos.length ? fotos : ['']).map((f, i) => (
          <Marco key={i} src={f} titulo="Foto de los novios" pista={`fotos/novios-${i + 1}.jpg`}
            className={`rev ${i ? 'd' + i : ''}`} alAbrir={f ? () => setGrande(f) : undefined} />
        ))}
      </div>
      {C.ciruelo && (
        <div className="papel ciruelo-nota rev">
          <h3>La flor del ciruelo <span lang="zh-Hans">梅花</span></h3>
          <p>{C.ciruelo}</p>
        </div>
      )}
      <Modal abierto={!!grande} alCerrar={() => setGrande(null)} titulo="Nosotros" className="visor-modal">
        <figure className="visor">
          {grande && <ZoomFoto className="foto-grande" src={'/' + grande} alt="Foto de los novios" alCerrar={() => setGrande(null)} />}
          <figcaption aria-hidden="true">{nombres.pareja}</figcaption>
        </figure>
      </Modal>
    </section>
  );
}
