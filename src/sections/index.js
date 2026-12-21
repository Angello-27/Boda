/* Registro de secciones. El orden y cuáles aparecen se decide en boda.json → "secciones". */
import C from '../lib/boda';
import Inicio from './Inicio';
import Nosotros from './Nosotros';
import Historia from './Historia';
import Fecha from './Fecha';
import Lugares from './Lugares';
import Itinerario from './Itinerario';
import Vestimenta from './Vestimenta';
import Regalos from './Regalos';
import Fotos from './Fotos';
import Confirmar from './Confirmar';
import Cierre from './Cierre';

export const REGISTRO = [
  { id: 'inicio', etiqueta: 'Inicio', principal: true, Componente: Inicio },
  { id: 'nosotros', etiqueta: 'Nosotros', principal: false, Componente: Nosotros },
  { id: 'historia', etiqueta: 'Historia', principal: false, Componente: Historia },
  { id: 'fecha', etiqueta: 'Fecha', principal: false, Componente: Fecha },
  { id: 'lugares', etiqueta: 'Lugares', principal: true, Componente: Lugares },
  { id: 'itinerario', etiqueta: 'Horario', principal: true, Componente: Itinerario },
  { id: 'vestimenta', etiqueta: 'Vestimenta', principal: false, Componente: Vestimenta },
  { id: 'regalos', etiqueta: 'Regalos', principal: true, Componente: Regalos },
  { id: 'fotos', etiqueta: 'Fotos', principal: false, Componente: Fotos },
  { id: 'confirmar', etiqueta: 'Confirmar', principal: true, Componente: Confirmar },
  { id: 'cierre', etiqueta: '', principal: false, Componente: Cierre }
];

/* Secciones activas en el orden de la configuración. Regalos se omite si está desactivado. */
export function seccionesActivas() {
  const porId = Object.fromEntries(REGISTRO.map(s => [s.id, s]));
  return (C.secciones || REGISTRO.map(s => s.id))
    .map(id => porId[id])
    .filter(Boolean)
    .filter(s => s.id !== 'regalos' || C.regalos?.mostrar);
}
