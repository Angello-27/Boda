/* Portada: sobre cerrado con sello. Al tocarlo se abre, sale una foto de los novios, caen pétalos
   y aparece la invitación. La solapa tiene dos caras: el frente y el interior (la misma foto, volteada y más oscura). */
import { useState } from 'react';
import C, { fecha, nombres, invitado } from '../lib/boda';
import { RamaFoto } from './Ciruelo';
import Petalos from './Petalos';
import Sello from './Sello';
import { conAcentos } from './Acentos';

export default function Portada({ alAbrir, quieto }) {
  const [abierto, setAbierto] = useState(false);
  const [rafaga, setRafaga] = useState(false);

  function abrir() {
    if (abierto) return;
    setAbierto(true);
    if (quieto) { alAbrir(); return; }
    setTimeout(() => setRafaga(true), 900);
    setTimeout(alAbrir, 3300);   // la foto queda a la vista algo más de un segundo antes del fundido
  }

  const { pases, nombre } = invitado;
  const carta = C.fotos.carta || {};
  return (
    <div className="portada" aria-hidden={false}>
      {!quieto && <Petalos cantidad={14} />}
      {rafaga && <Petalos cantidad={40} rafaga />}
      <RamaFoto className="portada-rama arriba" />
      <div className="portada-in">
        <p className="sup">Nuestra boda</p>
        <button className={`sobre ${abierto ? 'abierto' : ''}`} onClick={abrir} aria-label="Abrir la invitación">
          <img src="/assets/sobre_cerrado.webp" alt="" />
          <span className="s-dentro" />
          <span className="s-carta">
            {carta.src
              ? <img src={'/' + carta.src.replace(/^\//, '')} alt="" style={{ objectPosition: carta.enfoque }} />
              : <span className="carta-vacia"><b>Foto de los novios</b>espacio reservado<br />public/fotos/carta.webp</span>}
          </span>
          <img className="s-frente" src="/assets/sobre_cerrado.webp" alt="" />
          <span className="s-solapa">
            <span className="s-cara">
              <img src="/assets/sobre_cerrado.webp" alt="" />
              <span className="mono">
                <span className="mono-l"><span>{nombres.el[0]}</span><i /><span>{nombres.ella[0]}</span></span>
                <span className="mono-f">{fecha.corta}</span>
              </span>
            </span>
            <span className="s-dorso"><img src="/assets/sobre_cerrado.webp" alt="" /></span>
          </span>
          <span className="s-sello"><Sello /></span>
        </button>
        <p className="toca">Toca el sello para abrir<br />la invitación</p>
        {(nombre || pases > 0) && (
          <div className="pases">
            {nombre && <p className="para" aria-label={nombre}>{conAcentos(nombre)}</p>}
            {pases > 0 && (
              <>
                <img src="/assets/i-invitados.png" alt="" />
                <p className="mini">Hemos reservado</p>
                <b>{pases}</b>
                <p className="mini">{pases === 1 ? 'pase para ti' : 'pases para ti'}</p>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
