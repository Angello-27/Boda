import { useState } from 'react';
import C from '../lib/boda';
import Marco from '../components/Marco';
import Modal from '../components/Modal';
import { Flor } from '../components/Ciruelo';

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
        <img className="plato deco rev zoom d2" src="/assets/plato.png" alt="" />
      </div>
      {C.ciruelo && (
        <div className="papel ciruelo-nota rev">
          <Flor className="nota-flor" titulo="Flor del ciruelo" />
          <h3>La flor del ciruelo <span lang="zh-Hans">梅花</span></h3>
          <p>{C.ciruelo}</p>
        </div>
      )}
      <Modal abierto={!!grande} alCerrar={() => setGrande(null)} titulo="Nosotros" ancho>
        <img className="foto-grande" src={'/' + grande} alt="Foto de los novios" />
      </Modal>
    </section>
  );
}
