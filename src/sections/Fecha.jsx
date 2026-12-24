import { useEffect, useState } from 'react';
import { instante, p2 } from '../lib/boda';
import { useIdioma } from '../lib/idioma';
import { useInvitacion } from '../lib/invitacion';
import Escrito from '../components/Acentos';
import Icono from '../components/Iconos';

function restante() {
  let s = Math.max(0, Math.floor((instante - Date.now()) / 1000));
  const d = Math.floor(s / 86400); s %= 86400;
  const h = Math.floor(s / 3600); s %= 3600;
  return [d, p2(h), p2(Math.floor(s / 60)), p2(s % 60)];
}

function Cuenta() {
  const [t, setT] = useState(restante);
  useEffect(() => { const i = setInterval(() => setT(restante()), 1000); return () => clearInterval(i); }, []);
  const { t: tx } = useIdioma();
  const unidades = tx.fecha.unidades(t[0]);
  return (
    <div className="faltan rev">
      <h2>{tx.fecha.faltan}</h2>
      <div className="reloj" role="timer" aria-live="off">
        {t.map((v, i) => (
          <div key={i} className="reloj-u">
            {i > 0 && <u aria-hidden="true">:</u>}
            <div><b key={v} className="tic">{v}</b><small>{unidades[i]}</small></div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Calendario() {
  const { t, fecha } = useIdioma();
  const { anio: Y, numMes: M, dia: D } = fecha;
  const hueco = (new Date(Y, M - 1, 1).getDay() + 6) % 7, total = new Date(Y, M, 0).getDate();
  return (
    <div className="cal" aria-label={t.fecha.calendario(fecha)}>
      {t.fecha.dias.map(d => <i key={d}>{d}</i>)}
      {Array.from({ length: hueco }, (_, i) => <span key={'h' + i} />)}
      {Array.from({ length: total }, (_, i) => <span key={i} className={i + 1 === D ? 'hoy' : undefined}>{i + 1}</span>)}
    </div>
  );
}

export default function Fecha() {
  const { C, t, fecha, calendario } = useIdioma();
  const { puede } = useInvitacion();
  return (
    <section id="fecha" className="sec fecha">
      <div className="dos">
        <div className="papel rev">
          <p className="cita">“{C.frase2}”</p>
          <div className="dia"><small>{fecha.diaSemana}</small><div><span>{fecha.mes}</span><b>{fecha.dia}</b></div><small>{fecha.anio}</small></div>
          <Escrito as="p" className="gran">{t.fecha.granDia}</Escrito>
          <p className="mes">{fecha.mesAnio}</p>
          <Calendario />
          {puede && (
            <a className="btn principal agendar" href={calendario.url} {...(calendario.nuevaPestana ? { target: '_blank', rel: 'noopener' } : {})}>
              <Icono nombre="fecha" className="btn-ico" />{t.fecha.agendar}
            </a>
          )}
        </div>
        <Cuenta />
      </div>
    </section>
  );
}
