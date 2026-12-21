/* Frase china de amor con su pronunciación y traducción. */
import C from '../lib/boda';
import { Flor } from './Ciruelo';

export default function FraseChina({ indice = 0 }) {
  const lista = C.frasesChinas || [];
  if (!lista.length) return null;
  const f = lista[indice % lista.length];
  return (
    <figure className="frase-china rev">
      <Flor className="fc-flor" />
      <blockquote lang="zh-Hans" className="hanzi">{f.hanzi}</blockquote>
      <p className="pinyin" lang="zh-Latn-pinyin">{f.pinyin}</p>
      <figcaption>
        <span className="traduccion">«{f.es}»</span>
        {f.fuente && <small>{f.fuente}</small>}
      </figcaption>
    </figure>
  );
}
