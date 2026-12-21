/* Portada: sobre cerrado con sello. Al tocarlo se abre, caen pétalos y aparece la invitación. */
import { useState } from 'react';
import C, { fecha, nombres, invitado } from '../lib/boda';
import { Rama } from './Ciruelo';
import Petalos from './Petalos';
import { conAcentos } from './Acentos';

export default function Portada({ alAbrir, quieto }) {
  const [abierto, setAbierto] = useState(false);
  const [rafaga, setRafaga] = useState(false);

  function abrir() {
    if (abierto) return;
    setAbierto(true);
    if (quieto) { alAbrir(); return; }
    setTimeout(() => setRafaga(true), 900);
    setTimeout(alAbrir, 2100);
  }

  const { pases, nombre } = invitado;
  return (
    <div className="portada" aria-hidden={false}>
      {!quieto && <Petalos cantidad={14} />}
      {rafaga && <Petalos cantidad={40} rafaga />}
      <Rama className="portada-rama arriba" />
      <div className="portada-in">
        <p className="sup">Nuestra boda</p>
        <button className={`sobre ${abierto ? 'abierto' : ''}`} onClick={abrir} aria-label="Abrir la invitación">
          <img src="/assets/sobre_cerrado.png" alt="" />
          <span className="s-dentro" />
          <span className="s-carta">{nombres.el[0]} &amp; {nombres.ella[0]}</span>
          <img className="s-frente" src="/assets/sobre_cerrado.png" alt="" />
          <span className="s-solapa">
            <img src="/assets/sobre_cerrado.png" alt="" />
            <span className="mono">
              <span className="mono-l"><span>{nombres.el[0]}</span><i /><span>{nombres.ella[0]}</span></span>
              <span className="mono-f">{fecha.corta}</span>
            </span>
          </span>
          <span className="s-sello">
            <img src="/assets/sello.png" alt="" />
            {C.tema.caracterSello && <span className="sello-letra" lang="zh-Hans">{C.tema.caracterSello}</span>}
          </span>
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
      <Rama className="portada-rama abajo" />
    </div>
  );
}
