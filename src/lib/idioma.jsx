/* Idioma de la invitación. useIdioma() da, en el idioma elegido:
   t (textos fijos), C (boda.json ya traducido), fecha, calendario y whatsappUrl. */
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { TEXTOS } from './textos';
import Bandera from '../components/Banderas';
import { idiomaInicial, guardarIdioma, datosEn, fechaEn, calendarioEn, whatsappEn } from './boda';

const Contexto = createContext(null);

export function ProveedorIdioma({ children }) {
  const [idioma, setIdioma] = useState(idiomaInicial);

  useEffect(() => {
    document.documentElement.lang = TEXTOS[idioma].lang;
  }, [idioma]);

  const valor = useMemo(() => ({
    idioma,
    cambiar: nuevo => { setIdioma(nuevo); guardarIdioma(nuevo); },
    t: TEXTOS[idioma],
    C: datosEn(idioma),
    fecha: fechaEn(idioma),
    calendario: calendarioEn(idioma),
    whatsappUrl: whatsappEn(idioma)
  }), [idioma]);

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export const useIdioma = () => useContext(Contexto);

/* Texto con formato mínimo: **negrita** y [enlace] (el enlace va a href). */
export function Rico({ texto, href }) {
  return String(texto).split(/(\*\*[^*]+\*\*|\[[^\]]+\])/).map((p, i) => {
    if (p.startsWith('**')) return <b key={i}>{p.slice(2, -2)}</b>;
    if (p.startsWith('[')) return <a key={i} href={href} target="_blank" rel="noopener">{p.slice(1, -1)}</a>;
    return p;
  });
}

/* Selector Español / 中文 (en la portada), cada uno con su bandera (Bolivia y China). */
export function SelectorIdioma({ className = '' }) {
  const { idioma, cambiar, t } = useIdioma();
  return (
    <div className={`idiomas ${className}`} role="group" aria-label={t.eligeIdioma}>
      {Object.entries(TEXTOS).map(([id, x]) => (
        <button key={id} type="button" lang={x.lang} className={idioma === id ? 'elegido' : ''}
          aria-pressed={idioma === id} onClick={() => cambiar(id)}><Bandera idioma={id} />{x.nombreIdioma}</button>
      ))}
    </div>
  );
}
