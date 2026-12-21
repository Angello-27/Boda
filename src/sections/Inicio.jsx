import { useRef, useState } from 'react';
import { nombres } from '../lib/boda';
import { useIdioma } from '../lib/idioma';
import SobreAbierto from '../components/SobreAbierto';
import { RamaFoto } from '../components/Ciruelo';

function Reproductor() {
  const audio = useRef(null);
  const [sonando, setSonando] = useState(false);
  const [avance, setAvance] = useState(0);
  const { C, t } = useIdioma();
  if (!C.musica.src) return null;
  return (
    <div className="papel reproductor rev">
      <p>{C.musica.titulo}</p>
      <div className="barra"><i style={{ width: avance + '%' }} /></div>
      <button className="play" onClick={() => (audio.current.paused ? audio.current.play() : audio.current.pause())}
        aria-label={sonando ? t.inicio.pausar : t.inicio.reproducir}>{sonando ? '❚❚' : '▶'}</button>
      <audio ref={audio} id="cancion" src={'/' + C.musica.src} preload="none" loop
        onPlay={() => setSonando(true)} onPause={() => setSonando(false)}
        onTimeUpdate={e => setAvance(e.target.currentTime / (e.target.duration || 1) * 100)} />
    </div>
  );
}

export default function Inicio() {
  const { C, t, calendario } = useIdioma();
  const T = t.inicio;
  return (
    <section id="inicio" className="sec inicio">
      <div className="dos">
        <div className="heroe">
          <h1 className="nombres rev escribe">
            <span>{nombres.el}</span><span className="y">&amp;</span><span>{nombres.ella}</span>
          </h1>
          <SobreAbierto />
          <Reproductor />
        </div>
        <div className="invita">
          <RamaFoto className="deco rama-invita rev der d2" />
          <div className="papel rev izq">
            <p className="cita">“{C.frase.texto}”<br />— {C.frase.autor}</p>
            <span className="bend">{T.bendicion[0]}<br />{T.bendicion[1]}</span>
            <p className="novios">
              <span className="escribe">{nombres.completoEl}</span><small>&amp;</small><span className="escribe">{nombres.completoElla}</span>
            </p>
            <p className="honor">{T.honor}</p>
          </div>
          <a className="placa rev zoom d3" href={calendario.url} {...(calendario.nuevaPestana ? { target: '_blank', rel: 'noopener' } : {})}>
            <img src="/assets/placa.png" alt="" /><span>{T.calendario[0]}<br />{T.calendario[1]}<br />{T.calendario[2]}</span>
          </a>
        </div>
      </div>
    </section>
  );
}
