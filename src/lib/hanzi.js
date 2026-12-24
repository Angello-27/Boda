/* Fuente china: se pide a Google Fonts solo con los caracteres que hacen falta (pesa unos pocos KB).
   Se puede llamar varias veces: cada llamada pide solo los caracteres que aún no se habían pedido
   (por ejemplo, el nombre del invitado cuando llega de la hoja). */
const pedidos = new Set();
export function pedirHanzi(texto) {
  const nuevos = [...new Set(String(texto || ''))]
    .filter(c => /\p{Script=Han}|[，。！？：；（）《》、…·]/u.test(c) && !pedidos.has(c));
  if (!nuevos.length) return;
  nuevos.forEach(c => pedidos.add(c));
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = `https://fonts.googleapis.com/css2?family=Noto+Serif+SC:wght@400;500;700&display=swap&text=${encodeURIComponent(nuevos.join(''))}`;
  document.head.append(link);
}
