/* Boda – confirmaciones de asistencia.
 *
 * Se pega en la hoja «Boda – Invitados» → Extensiones → Apps Script (ver docs/confirmaciones-y-hoja.md).
 * - Menú «Boda» en la hoja: genera el código, el enlace personal y el botón de WhatsApp de cada invitación.
 * - La invitación consulta (GET) y envía (POST) la confirmación a esta aplicación web.
 * - Control de pases: nadie puede confirmar más personas que los pases de su invitación; el código del
 *   enlace (?i=K7P2Q) es lo que manda, no el número que venga escrito en el enlace.
 */

// ===== Ajustes =====
const SITIO = 'https://zhou-y-abigail.netlify.app';  // dirección de la invitación, sin «/» al final
const FECHA_LIMITE = '2027-01-10';           // último día para confirmar o cambiar la respuesta (hora de Bolivia)
const ZONA = 'America/La_Paz';
const MAX_SIN_CODIGO = 4;                    // personas que puede confirmar quien abre la invitación sin enlace personal

// ===== Nombres de pestañas y columnas (la fila 1 de «Invitados» debe tener estos encabezados) =====
const HOJA = 'Invitados', HISTORIAL = 'Historial', RESUMEN = 'Resumen', SIN_ENLACE = 'Sin enlace';
const COL = {
  codigo: 'Código', invitacion: 'Invitación', personas: 'Personas', pases: 'Pases', grupo: 'Grupo',
  telefono: 'Teléfono', notas: 'Notas', enlace: 'Enlace', whatsapp: 'WhatsApp',
  estado: 'Estado', asistiran: 'Asistirán', mensaje: 'Mensaje', respondio: 'Respondió el'
};

// ---------- Menú de la hoja ----------
function onOpen() {
  SpreadsheetApp.getUi().createMenu('Boda')
    .addItem('Generar códigos y enlaces', 'generarEnlaces')
    .addItem('Actualizar resumen', 'actualizarResumen')
    .addItem('Dar formato a la hoja', 'darFormato')
    .addToUi();
}

/* Completa Código (si falta), Enlace, WhatsApp y Estado de cada fila con «Invitación».
   Se puede ejecutar todas las veces que haga falta: los códigos existentes no cambian. */
function generarEnlaces() {
  const { sh, c, datos } = leer_();
  if (!datos.length) return;
  const usados = new Set(datos.map(f => texto_(f[c.codigo]).toUpperCase()).filter(Boolean));
  const ricos = [];
  datos.forEach(f => {
    const nombre = texto_(f[c.invitacion]);
    if (!nombre) { ricos.push([SpreadsheetApp.newRichTextValue().setText('').build()]); return; }
    let cod = texto_(f[c.codigo]).toUpperCase();
    if (!cod) { do { cod = codigoNuevo_(); } while (usados.has(cod)); usados.add(cod); }
    const pases = Math.max(1, parseInt(f[c.pases], 10) || 1);
    const enlace = `${SITIO}/?i=${cod}&n=${encodeURIComponent(nombre)}&p=${pases}`;
    f[c.codigo] = cod;
    f[c.pases] = pases;
    f[c.enlace] = enlace;
    if (!texto_(f[c.estado])) f[c.estado] = 'Pendiente';
    const tel = texto_(f[c.telefono]).replace(/\D/g, '');
    const msg = `¡Hola, ${nombre}! Con mucho cariño te invitamos a nuestra boda. ` +
      `Hemos reservado ${pases} ${pases === 1 ? 'pase' : 'pases'} para ti. Abre tu invitación aquí: ${enlace}`;
    ricos.push([tel
      ? SpreadsheetApp.newRichTextValue().setText('Enviar por WhatsApp').setLinkUrl(`https://wa.me/${tel}?text=${encodeURIComponent(msg)}`).build()
      : SpreadsheetApp.newRichTextValue().setText('Falta teléfono').build()]);
  });
  sh.getRange(2, 1, datos.length, datos[0].length).setValues(datos);
  sh.getRange(2, c.whatsapp + 1, datos.length, 1).setRichTextValues(ricos);
  darFormato();
  actualizarResumen();
}

/* Estilo de «Invitados»: encabezado vino fijo, filas alternadas, columnas a la medida, colores por Estado
   (verde Sí, rojo No, amarillo Pendiente) y por «De parte de» (rosa novia, celeste novio), y filtro.
   Se puede repetir sin problema (menú Boda → Dar formato a la hoja). */
function darFormato() {
  const { sh, c } = leer_();
  const filas = Math.max(sh.getLastRow(), 2), cols = sh.getLastColumn();
  const todo = sh.getRange(1, 1, filas, cols);
  todo.setFontFamily('Arial').setFontSize(11).setVerticalAlignment('middle');
  sh.setFrozenRows(1);
  sh.setRowHeight(1, 34);
  sh.getRange(1, 1, 1, cols).setBackground('#873a33').setFontColor('#ffffff').setFontWeight('bold').setHorizontalAlignment('center');
  sh.getBandings().forEach(b => b.remove());
  sh.getRange(2, 1, filas - 1, cols).applyRowBanding(SpreadsheetApp.BandingTheme.LIGHT_GREY, false, false)
    .setFirstRowColor('#ffffff').setSecondRowColor('#fbf5f3');
  [c.codigo, c.pases, c.estado, c.asistiran, c.respondio].forEach(i => sh.getRange(2, i + 1, filas - 1, 1).setHorizontalAlignment('center'));
  sh.getRange(2, c.codigo + 1, filas - 1, 1).setFontFamily('Roboto Mono').setFontWeight('bold');
  sh.getRange(2, c.invitacion + 1, filas - 1, 1).setFontWeight('bold');
  sh.getRange(2, c.respondio + 1, filas - 1, 1).setNumberFormat('dd/mm/yyyy hh:mm');
  sh.getRange(2, c.mensaje + 1, filas - 1, 1).setWrap(true);
  const anchos = { codigo: 80, invitacion: 260, personas: 220, pases: 60, grupo: 150, telefono: 130, notas: 240,
    enlace: 160, whatsapp: 160, estado: 95, asistiran: 85, mensaje: 280, respondio: 130 };
  Object.keys(anchos).forEach(k => sh.setColumnWidth(c[k] + 1, anchos[k]));
  sh.getRange(2, c.enlace + 1, filas - 1, 1).setWrap(false).setFontColor('#6d6159');

  // Colores condicionales
  const reglas = [];
  const est = sh.getRange(2, c.estado + 1, filas - 1, 1);
  [['Sí', '#d9ead3', '#274e13'], ['No', '#f4cccc', '#990000'], ['Pendiente', '#fff2cc', '#7f6000']].forEach(([t, fondo, letra]) =>
    reglas.push(SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(t).setBackground(fondo).setFontColor(letra).setBold(true).setRanges([est]).build()));
  const enc = sh.getRange(1, 1, 1, cols).getValues()[0].map(s => texto_(s));
  const lado = enc.indexOf('De parte de');
  if (lado >= 0) {
    const r = sh.getRange(2, lado + 1, filas - 1, 1);
    sh.setColumnWidth(lado + 1, 110);
    r.setHorizontalAlignment('center');
    reglas.push(SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('Novia').setBackground('#f8dce2').setFontColor('#873a33').setRanges([r]).build());
    reglas.push(SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('Novio').setBackground('#d6e6f5').setFontColor('#1c4587').setRanges([r]).build());
  }
  sh.setConditionalFormatRules(reglas);
  if (!sh.getFilter()) todo.createFilter();
}

// ---------- Aplicación web ----------
/* GET ?i=CODIGO → datos de esa invitación y su respuesta actual. */
function doGet(e) {
  const r = buscar_(limpiar_(e && e.parameter && e.parameter.i));
  if (!r) return json_({ ok: false, error: 'codigo' });
  return json_(Object.assign({ ok: true }, publico_(r)));
}

/* POST {i, asiste: true|false, pases, mensaje} → guarda la respuesta (la última es la que vale).
   Sin código (enlace general): POST {nombre, asiste, pases, mensaje} → una fila nueva en «Sin enlace». */
function doPost(e) {
  let d;
  try { d = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false, error: 'datos' }); }
  if (cerrado_()) return json_({ ok: false, error: 'cerrado' });
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    if (!limpiar_(d.i)) return guardarSinEnlace_(d);
    const r = buscar_(limpiar_(d.i));
    if (!r) return json_({ ok: false, error: 'codigo' });
    const asiste = d.asiste === true;
    let cant = 0;
    if (asiste) {
      cant = parseInt(d.pases, 10);
      if (!(cant >= 1 && cant <= r.pases)) return json_({ ok: false, error: 'pases', pases: r.pases });
    }
    const mensaje = seguro_(String(d.mensaje || '').trim().slice(0, 500));
    const ahora = new Date();
    const fila = r.sh.getRange(r.fila, 1, 1, r.sh.getLastColumn());
    const v = fila.getValues()[0];
    v[r.c.estado] = asiste ? 'Sí' : 'No';
    v[r.c.asistiran] = cant;
    v[r.c.mensaje] = mensaje;
    v[r.c.respondio] = ahora;
    fila.setValues([v]);
    historial_().appendRow([ahora, r.codigo, r.nombre, asiste ? 'Sí' : 'No', cant, r.pases, mensaje]);
    actualizarResumen();
    return json_(Object.assign({ ok: true }, publico_(buscar_(r.codigo))));
  } finally {
    lock.releaseLock();
  }
}

/* Respuesta de quien abrió la invitación sin enlace personal: no hay pases que controlar, así que se anota
   aparte para que los novios la revisen (y, si quieren, la pasen a «Invitados»). */
function guardarSinEnlace_(d) {
  const nombre = seguro_(texto_(d.nombre).slice(0, 80));
  if (!nombre) return json_({ ok: false, error: 'nombre' });
  const asiste = d.asiste === true;
  let cant = 0;
  if (asiste) {
    cant = parseInt(d.pases, 10);
    if (!(cant >= 1 && cant <= MAX_SIN_CODIGO)) return json_({ ok: false, error: 'pases', pases: MAX_SIN_CODIGO });
  }
  const mensaje = seguro_(String(d.mensaje || '').trim().slice(0, 500));
  const ahora = new Date();
  const libro = SpreadsheetApp.getActive();
  let sh = libro.getSheetByName(SIN_ENLACE);
  if (!sh) {
    sh = libro.insertSheet(SIN_ENLACE);
    sh.appendRow(['Fecha', 'Nombre', '¿Asiste?', 'Personas', 'Mensaje']);
    sh.getRange('A1:E1').setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  sh.appendRow([ahora, nombre, asiste ? 'Sí' : 'No', cant, mensaje]);
  historial_().appendRow([ahora, '(sin enlace)', nombre, asiste ? 'Sí' : 'No', cant, '', mensaje]);
  actualizarResumen();
  return json_({ ok: true, nombre, estado: asiste ? 'Sí' : 'No', asistiran: cant, pases: MAX_SIN_CODIGO, mensaje, cerrado: false });
}

// ---------- Resumen ----------
function actualizarResumen() {
  const { c, datos } = leer_();
  const filas = datos.filter(f => texto_(f[c.invitacion]));
  const suma = (lista, fn) => lista.reduce((t, f) => t + (fn(f) || 0), 0);
  const pases = f => parseInt(f[c.pases], 10) || 0;
  const si = filas.filter(f => texto_(f[c.estado]) === 'Sí');
  const no = filas.filter(f => texto_(f[c.estado]) === 'No');
  const pend = filas.filter(f => !['Sí', 'No'].includes(texto_(f[c.estado])));
  const shSin = SpreadsheetApp.getActive().getSheetByName(SIN_ENLACE);
  const sinEnlace = shSin && shSin.getLastRow() > 1 ? shSin.getRange(2, 1, shSin.getLastRow() - 1, 5).getValues() : [];
  const tabla = [
    ['', 'Invitaciones', 'Personas'],
    ['Total invitado', filas.length, suma(filas, pases)],
    ['Confirmaron que vienen', si.length, suma(si, f => parseInt(f[c.asistiran], 10))],
    ['   pases que no usarán', '', suma(si, f => pases(f) - (parseInt(f[c.asistiran], 10) || 0))],
    ['No podrán venir', no.length, suma(no, pases)],
    ['Sin responder', pend.length, suma(pend, pases)],
    ['Sin enlace personal (revisar)', sinEnlace.length, suma(sinEnlace, f => f[2] === 'Sí' ? parseInt(f[3], 10) : 0)],
    ['', '', ''],
    ['Actualizado', Utilities.formatDate(new Date(), ZONA, 'dd/MM/yyyy HH:mm'), '']
  ];
  const libro = SpreadsheetApp.getActive();
  const sh = libro.getSheetByName(RESUMEN) || libro.insertSheet(RESUMEN);
  sh.clear();
  sh.getRange(1, 1, tabla.length, 3).setValues(tabla);
  sh.getRange('A1:C1').setFontWeight('bold');
  sh.getRange('A3:C3').setBackground('#d9ead3');
  sh.getRange('A5:C5').setBackground('#f4cccc');
  sh.getRange('A6:C6').setBackground('#fff2cc');
  sh.getRange('A7:C7').setBackground('#cfe2f3');
  sh.autoResizeColumns(1, 3);
}

// ---------- Utilidades ----------
function leer_() {
  const sh = SpreadsheetApp.getActive().getSheetByName(HOJA);
  if (!sh) throw new Error(`No existe la pestaña «${HOJA}».`);
  const enc = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(s => texto_(s));
  const c = {};
  Object.keys(COL).forEach(k => {
    const i = enc.indexOf(COL[k]);
    if (i < 0) throw new Error(`Falta la columna «${COL[k]}» en la fila 1 de «${HOJA}».`);
    c[k] = i;
  });
  const n = sh.getLastRow() - 1;
  const datos = n > 0 ? sh.getRange(2, 1, n, enc.length).getValues() : [];
  return { sh, c, datos };
}

function buscar_(codigo) {
  if (!codigo) return null;
  const { sh, c, datos } = leer_();
  const i = datos.findIndex(f => texto_(f[c.codigo]).toUpperCase() === codigo);
  if (i < 0) return null;
  const f = datos[i];
  return {
    sh, c, fila: i + 2, codigo,
    nombre: texto_(f[c.invitacion]),
    pases: Math.max(1, parseInt(f[c.pases], 10) || 1),
    estado: texto_(f[c.estado]) || 'Pendiente',
    asistiran: parseInt(f[c.asistiran], 10) || 0,
    mensaje: texto_(f[c.mensaje])
  };
}

function publico_(r) {
  return { nombre: r.nombre, pases: r.pases, estado: r.estado, asistiran: r.asistiran, mensaje: r.mensaje, cerrado: cerrado_() };
}

function historial_() {
  const libro = SpreadsheetApp.getActive();
  let sh = libro.getSheetByName(HISTORIAL);
  if (!sh) {
    sh = libro.insertSheet(HISTORIAL);
    sh.appendRow(['Fecha', 'Código', 'Invitación', '¿Asiste?', 'Personas', 'Pases', 'Mensaje']);
    sh.getRange('A1:G1').setFontWeight('bold');
  }
  return sh;
}

function cerrado_() {
  return Utilities.formatDate(new Date(), ZONA, 'yyyy-MM-dd') > FECHA_LIMITE;
}

function codigoNuevo_() {
  const letras = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';   // sin 0/O, 1/I/L para que no se confundan
  let s = '';
  for (let i = 0; i < 5; i++) s += letras[Math.floor(Math.random() * letras.length)];
  return s;
}

function limpiar_(s) { return texto_(s).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10); }
function texto_(v) { return v == null ? '' : String(v).trim(); }
/* Un mensaje que empiece con = + - @ se guarda como texto, no como fórmula. */
function seguro_(s) { return /^[=+\-@]/.test(s) ? "'" + s : s; }
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
