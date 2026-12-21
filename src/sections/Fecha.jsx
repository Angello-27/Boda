import { useEffect, useState } from 'react';
import C, { fecha, instante, p2 } from '../lib/boda';
import Escrito from '../components/Acentos';

function restante() {
  let s = Math.max(0, Math.floor((instante - Date.now()) / 1000));
  const d = Math.floor(s / 86400); s %= 86400;
  const h = Math.floor(s / 3600); s %= 3600;
  return [[d, d === 1 ? 'Día' : 'Días'], [p2(h), 'Horas'], [p2(Math.floor(s / 60)), 'Minutos'], [p2(s % 60), 'Segundos']];
}

function Cuenta() {
  const [t, setT] = useState(restante);
  useEffect(() => { const i = setInterval(() => setT(restante()), 1000); return () => clearInterval(i); }, []);
  return (
    <div className="faltan rev">
      <h2>Faltan</h2>
      <div className="reloj" role="timer" aria-live="off">
        {t.map(([v, et], i) => (
          <div key={et} className="reloj-u">
            {i > 0 && <u aria-hidden="true">:</u>}
            <div><b key={v} className="tic">{v}</b><small>{et}</small></div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Calendario() {
  const { anio: Y, numMes: M, dia: D } = fecha;
  const hueco = (new Date(Y, M - 1, 1).getDay() + 6) % 7, total = new Date(Y, M, 0).getDate();
  return (
    <div className="cal" aria-label={`Calendario de ${fecha.mes} de ${Y}`}>
      {['LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB', 'DOM'].map(d => <i key={d}>{d}</i>)}
      {Array.from({ length: hueco }, (_, i) => <span key={'h' + i} />)}
      {Array.from({ length: total }, (_, i) => <span key={i} className={i + 1 === D ? 'hoy' : undefined}>{i + 1}</span>)}
    </div>
  );
}

export default function Fecha() {
  return (
    <section id="fecha" className="sec fecha">
      <div className="dos">
        <div className="papel rev">
          <p className="cita">“{C.frase2}”</p>
          <div className="dia"><small>{fecha.diaSemana}</small><div><span>{fecha.mes}</span><b>{fecha.dia}</b></div><small>{fecha.anio}</small></div>
          <Escrito as="p" className="gran">El gran día</Escrito>
          <p className="mes">{fecha.mes} {fecha.anio}</p>
          <Calendario />
        </div>
        <Cuenta />
      </div>
    </section>
  );
}
