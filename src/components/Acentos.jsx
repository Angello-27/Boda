/* La fuente Oliver Blush no trae vocales acentuadas ni la ñ. Para no mezclar con otra
   fuente, se escribe la letra base y encima se pinta su tilde (´ o ˜), que sí trae la fuente. */
const MAPA = { á: ['a', '´'], é: ['e', '´'], í: ['i', '´'], ó: ['o', '´'], ú: ['u', '´'], ñ: ['n', '˜'],
  Á: ['A', '´'], É: ['E', '´'], Í: ['I', '´'], Ó: ['O', '´'], Ú: ['U', '´'], Ñ: ['N', '˜'] };

export function conAcentos(texto = '') {
  const partes = String(texto).split(/([áéíóúñÁÉÍÓÚÑ])/);
  if (partes.length === 1) return texto;
  return partes.map((p, i) => {
    const m = MAPA[p];
    return m ? <span key={i} className={`ac ${p === p.toUpperCase() ? 'may' : ''} ${m[0] === 'i' ? 'ac-i' : ''}`} data-a={m[1]}>{m[0]}</span> : p;
  });
}

export default function Escrito({ children, as: Etiqueta = 'span', ...resto }) {
  return <Etiqueta aria-label={typeof children === 'string' ? children : undefined} {...resto}>{conAcentos(children)}</Etiqueta>;
}
