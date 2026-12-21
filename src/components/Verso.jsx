/* 1 Corintios 13:4-8 en tarjetas de papel. La palabra "amor" se resalta con la fuente de títulos. */
import C from '../lib/boda';

const resaltar = t => {
  const m = t.match(/^(.*?\b)(amor)(\b.*)$/i);
  return m ? <>{m[1]}<b>{m[2]}</b>{m[3]}</> : t;
};

export default function Verso({ parte, className = '' }) {
  const v = C.versiculo;
  const lineas = parte === 'todo' ? [...v.parte1, ...v.parte2] : v[parte];
  return (
    <div className={`papel marfil verso ${className}`}>
      {lineas.map((t, i) => <p key={i}>{resaltar(t)}</p>)}
      {parte !== 'parte1' && <p className="cita-b">{v.cita}</p>}
    </div>
  );
}
