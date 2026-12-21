/* Frase china de amor con su pronunciación y traducción. */
import { useIdioma } from '../lib/idioma';

export default function FraseChina({ indice = 0 }) {
  const { C, idioma } = useIdioma();
  const lista = C.frasesChinas || [];
  if (!lista.length) return null;
  const f = lista[indice % lista.length];
  return (
    <figure className="frase-china rev">
      <blockquote lang="zh-Hans" className="hanzi">{f.hanzi}</blockquote>
      {idioma !== 'zh' && <p className="pinyin" lang="zh-Latn-pinyin">{f.pinyin}</p>}
      <figcaption>
        {idioma !== 'zh' && <span className="traduccion">«{f.es}»</span>}
        {f.fuente && <small>{f.fuente}</small>}
      </figcaption>
    </figure>
  );
}
