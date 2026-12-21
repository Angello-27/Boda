import { useRef, useState } from 'react';
import C, { nombres, calendarioUrl } from '../lib/boda';
import SobreAbierto from '../components/SobreAbierto';
import Verso from '../components/Verso';
import { RamaFoto } from '../components/Ciruelo';

function Reproductor() {
  const audio = useRef(null);
  const [sonando, setSonando] = useState(false);
  const [avance, setAvance] = useState(0);
  if (!C.musica.src) return null;
  return (
    <div className="papel reproductor rev">
      <p>{C.musica.titulo}</p>
      <div className="barra"><i style={{ width: avance + '%' }} /></div>
      <button className="play" onClick={() => (audio.current.paused ? audio.current.play() : audio.current.pause())}
        aria-label={sonando ? 'Pausar canción' : 'Reproducir canción'}>{sonando ? '❚❚' : '▶'}</button>
      <audio ref={audio} id="cancion" src={'/' + C.musica.src} preload="none" loop
        onPlay={() => setSonando(true)} onPause={() => setSonando(false)}
        onTimeUpdate={e => setAvance(e.target.currentTime / (e.target.duration || 1) * 100)} />
    </div>
  );
}

export default function Inicio() {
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
            <span className="bend">Con la bendición de Dios y nuestros padres<br />nosotros:</span>
            <p className="novios">
              <span className="escribe">{nombres.completoEl}</span><small>&amp;</small><span className="escribe">{nombres.completoElla}</span>
            </p>
            <p className="honor">Tenemos el honor de invitarte a nuestra boda.</p>
          </div>
          <Verso parte="parte1" className="rev izq d2" />
          <a className="placa rev zoom d3" href={calendarioUrl} target="_blank" rel="noopener">
            <img src="/assets/placa.png" alt="" /><span>Añádelo<br />a tu<br />calendario</span>
          </a>
        </div>
      </div>
    </section>
  );
}
