/* Boda – confirmaciones de asistencia.
 *
 * Se pega en la hoja «Boda – Invitados» → Extensiones → Apps Script (ver docs/confirmaciones-y-hoja.md).
 * - Menú «Boda» en la hoja: genera el código, el enlace personal y el botón de WhatsApp de cada invitación.
 * - La invitación consulta (GET) y envía (POST) la confirmación a esta aplicación web.
 * - Control de pases: nadie puede confirmar más personas que los pases de su invitación; el código del
 *   enlace (?i=K7P2Q) es lo que manda, no el número que venga escrito en el enlace.
 * - Fotos de los invitados (página /subir): cada invitado sube con su código; los archivos van a una carpeta
 *   privada de este Drive, una subcarpeta por invitación, y quedan anotados en la pestaña «Fotos».
 */

// ===== Ajustes =====
const SITIO = 'https://zhou-y-abigail.netlify.app';  // dirección de la invitación, sin «/» al final
const FECHA_LIMITE = '2027-01-10';           // último día para confirmar o cambiar la respuesta (hora de Bolivia)
const ZONA = 'America/La_Paz';
const MAX_SIN_CODIGO = 4;                    // personas que puede confirmar quien abre la invitación sin enlace personal

// ===== Fotos de los invitados =====
const FOTOS_DESDE = '';           // primer día para subir ('' = ya abierta). Para la boda: '2027-01-16'
const FOTOS_HASTA = '';           // último día para subir ('' = sin cierre), p. ej. '2027-02-17'
const CARPETA_FOTOS = '';         // id de una carpeta de Drive; '' = la crea sola («Boda – Fotos de invitados»)
const MAX_MB = 30;                // tamaño máximo por archivo (igual que en src/pages/SubirFotos.jsx)
const MAX_ARCHIVOS = 300;         // archivos por invitación

// ===== Nombres de pestañas y columnas (la fila 1 de «Invitados» debe tener estos encabezados; el orden es libre) =====
const HOJA = 'Invitados', HISTORIAL = 'Historial', RESUMEN = 'Resumen', SIN_ENLACE = 'Sin enlace', FOTOS = 'Fotos';
const COL = {
  invitacion: 'Invitación', pases: 'Pases', whatsapp: 'WhatsApp', estado: 'Estado', asistiran: 'Asistirán',
  mensaje: 'Mensaje', respondio: 'Respondió el', codigo: 'Código', enlace: 'Enlace'
};
// Columnas opcionales: si existen se usan para el formato, si no, no pasa nada.
const OPCIONAL = { lado: 'De parte de', grupo: 'Grupo', notas: 'Notas', idioma: 'Idioma' };

// ---------- Menú de la hoja ----------
function onOpen() {
  SpreadsheetApp.getUi().createMenu('Boda')
    .addItem('Generar códigos y enlaces', 'generarEnlaces')
    .addItem('Actualizar resumen', 'actualizarResumen')
    .addItem('Dar formato a la hoja', 'darFormato')
    .addSeparator()
    .addItem('Carpeta de fotos de los invitados', 'verCarpetaFotos')
    .addToUi();
}

/* Completa Código (si falta), Enlace y Estado de cada fila con «Invitación», y convierte el número de
   la columna WhatsApp en un enlace que abre el chat con la invitación ya escrita (solo falta pulsar enviar).
   Se puede ejecutar todas las veces que haga falta: los códigos existentes no cambian. */
function generarEnlaces() {
  const { sh, c, datos } = leer_();
  if (!datos.length) return;
  const usados = new Set(datos.map(f => texto_(f[c.codigo]).toUpperCase()).filter(Boolean));
  const ricos = [];
  datos.forEach(f => {
    const nombre = texto_(f[c.invitacion]);
    if (!nombre) { ricos.push([SpreadsheetApp.newRichTextValue().setText(texto_(f[c.whatsapp])).build()]); return; }
    let cod = texto_(f[c.codigo]).toUpperCase();
    if (!cod) { do { cod = codigoNuevo_(); } while (usados.has(cod)); usados.add(cod); }
    const pases = Math.max(1, parseInt(f[c.pases], 10) || 1);
    const zh = esChino_(f, c, nombre);
    const enlace = `${SITIO}/?i=${cod}&n=${encodeURIComponent(nombre)}&p=${pases}${zh ? '&l=zh' : ''}`;
    f[c.codigo] = cod;
    f[c.pases] = pases;
    f[c.enlace] = enlace;
    if (!texto_(f[c.estado])) f[c.estado] = 'Pendiente';
    const numero = texto_(f[c.whatsapp]);
    const tel = numero.replace(/\D/g, '');
    const msg = zh
      ? `${nombre}，您好！我们诚挚地邀请您参加我们的婚礼。我们为您预留了${pases}个席位。请在这里打开您的请柬：${enlace}`
      : `¡Hola, ${nombre}! Con mucho cariño te invitamos a nuestra boda. ` +
        `Hemos reservado ${pases} ${pases === 1 ? 'pase' : 'pases'} para ti. Abre tu invitación aquí: ${enlace}`;
    ricos.push([tel
      ? SpreadsheetApp.newRichTextValue().setText(numero).setLinkUrl(`https://wa.me/${tel}?text=${encodeURIComponent(msg)}`).build()
      : SpreadsheetApp.newRichTextValue().setText('').build()]);
  });
  sh.getRange(2, 1, datos.length, datos[0].length).setValues(datos);
  sh.getRange(2, c.whatsapp + 1, datos.length, 1).setRichTextValues(ricos);
  darFormato();
  actualizarResumen();
}

/* Estilo de «Invitados»: encabezado verde pistacho fijo, filas alternadas en gris, sin negritas salvo
   «Pases»; la invitación se escribe en vino si es de la novia y en azul si es del novio; el Estado se
   colorea en el texto (verde Sí, rojo No, ámbar Pendiente). Columnas a la medida y filtro.
   Se puede repetir sin problema (menú Boda → Dar formato a la hoja). */
function darFormato() {
  const { sh, c } = leer_();
  const filas = Math.max(sh.getLastRow(), 2), cols = sh.getLastColumn(), n = filas - 1;
  const col = i => sh.getRange(2, i + 1, n, 1);
  const todo = sh.getRange(1, 1, filas, cols);
  todo.setFontFamily('Arial').setFontSize(11).setFontWeight('normal').setFontColor('#3c3c3c')
    .setVerticalAlignment('middle').setBackground(null).setBorder(false, false, false, false, false, false);
  sh.setFrozenRows(1);
  sh.setRowHeight(1, 34);
  sh.getRange(1, 1, 1, cols).setBackground('#b9d98e').setFontColor('#2f4a1c').setFontWeight('bold').setHorizontalAlignment('center');
  sh.getBandings().forEach(b => b.remove());
  sh.getRange(2, 1, n, cols).applyRowBanding(SpreadsheetApp.BandingTheme.LIGHT_GREY, false, false)
    .setFirstRowColor('#ffffff').setSecondRowColor('#f3f3f3');
  col(c.pases).setFontWeight('bold');
  [c.pases, c.estado, c.asistiran, c.respondio, c.codigo, c.lado].filter(i => i >= 0).forEach(i => col(i).setHorizontalAlignment('center'));
  col(c.codigo).setFontFamily('Roboto Mono');
  col(c.respondio).setNumberFormat('dd/mm/yyyy hh:mm');
  col(c.mensaje).setWrap(true);
  col(c.enlace).setFontColor('#8a8a8a');
  if (c.notas >= 0) col(c.notas).setFontStyle('italic').setFontColor('#9a6b2f');
  const anchos = { invitacion: 280, pases: 60, whatsapp: 140, estado: 95, asistiran: 85, mensaje: 280, respondio: 130,
    codigo: 80, enlace: 170, lado: 105, grupo: 150, notas: 260, idioma: 90 };
  Object.keys(anchos).forEach(k => { if (c[k] >= 0) sh.setColumnWidth(c[k] + 1, anchos[k]); });

  // Colores en el texto (sin pintar celdas)
  const letra = rango => SpreadsheetApp.newConditionalFormatRule().setRanges([rango]);
  const reglas = [];
  [['Sí', '#38761d'], ['No', '#b02a2a'], ['Pendiente', '#b7791f']].forEach(([t, color]) =>
    reglas.push(letra(col(c.estado)).whenTextEqualTo(t).setFontColor(color).build()));
  if (c.lado >= 0) {
    const L = String.fromCharCode(65 + c.lado);   // letra de la columna «De parte de» (A–Z)
    const rangos = [col(c.invitacion), col(c.lado)];
    reglas.push(SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied(`=$${L}2="Novia"`).setFontColor('#873a33').setRanges(rangos).build());
    reglas.push(SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied(`=$${L}2="Novio"`).setFontColor('#1c4587').setRanges(rangos).build());
  }
  sh.setConditionalFormatRules(reglas);
  if (!sh.getFilter()) todo.createFilter();
}

// ---------- Aplicación web ----------
/* GET ?i=CODIGO → datos de esa invitación, su respuesta actual y si puede subir fotos. */
function doGet(e) {
  const r = buscar_(limpiar_(e && e.parameter && e.parameter.i));
  if (!r) return json_({ ok: false, error: 'codigo' });
  return json_(Object.assign({ ok: true }, publico_(r), { fotos: Object.assign(fotosEstado_(), { subidas: contarFotos_(r.codigo) }) }));
}

/* POST {i, asiste: true|false, pases, mensaje} → guarda la respuesta (la última es la que vale).
   Sin código (enlace general): POST {nombre, asiste, pases, mensaje} → una fila nueva en «Sin enlace». */
function doPost(e) {
  let d;
  try { d = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false, error: 'datos' }); }
  if (d.accion === 'subir') return subirFoto_(d);   // las fotos tienen sus propias fechas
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

// ---------- Fotos de los invitados ----------
/* POST {accion: 'subir', i, nombre, tipo, datos(base64)} → guarda el archivo en la subcarpeta de esa invitación. */
function subirFoto_(d) {
  const est = fotosEstado_();
  if (!est.abierta) return json_({ ok: false, error: 'fotos-cerrado', desde: est.desde });
  const r = buscar_(limpiar_(d.i));
  if (!r) return json_({ ok: false, error: 'codigo' });
  const tipo = texto_(d.tipo).toLowerCase();
  if (!/^(image|video)\//.test(tipo)) return json_({ ok: false, error: 'tipo' });
  let bytes;
  try { bytes = Utilities.base64Decode(String(d.datos || '')); } catch (err) { return json_({ ok: false, error: 'datos' }); }
  if (!bytes.length || bytes.length > MAX_MB * 1048576) return json_({ ok: false, error: 'tamano', max: MAX_MB });

  // Solo lo corto va con candado (buscar o crear la carpeta y contar); la subida en sí, sin bloquear a los demás.
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  let carpeta, subidas;
  try {
    subidas = contarFotos_(r.codigo);
    if (subidas >= MAX_ARCHIVOS) return json_({ ok: false, error: 'limite' });
    carpeta = carpetaInvitacion_(r);
  } finally {
    lock.releaseLock();
  }
  const ahora = new Date();
  const original = texto_(d.nombre).replace(/[\\/:*?"<>|]/g, '_').slice(-80) || 'archivo';
  const nombre = `${Utilities.formatDate(ahora, ZONA, 'yyyyMMdd-HHmmss')} ${original}`;
  const archivo = carpeta.createFile(Utilities.newBlob(bytes, tipo, nombre));
  hojaFotos_().appendRow([ahora, r.codigo, r.nombre, nombre, tipo.indexOf('video') === 0 ? 'Video' : 'Foto',
    Math.round(bytes.length / 104857.6) / 10, archivo.getUrl()]);
  return json_({ ok: true, subidas: subidas + 1 });
}

/* ¿Se reciben fotos hoy? (fechas en hora de Bolivia) */
function fotosEstado_() {
  const hoy = Utilities.formatDate(new Date(), ZONA, 'yyyy-MM-dd');
  const antes = !!FOTOS_DESDE && hoy < FOTOS_DESDE;
  const despues = !!FOTOS_HASTA && hoy > FOTOS_HASTA;
  return { abierta: !antes && !despues, antes, desde: FOTOS_DESDE, hasta: FOTOS_HASTA };
}

/* Carpeta principal (privada, en el Drive de la cuenta de la boda). Se crea la primera vez y se recuerda. */
function carpetaFotos_() {
  const props = PropertiesService.getScriptProperties();
  const id = CARPETA_FOTOS || props.getProperty('carpetaFotos');
  if (id) { try { return DriveApp.getFolderById(id); } catch (err) { /* borrada: se crea otra */ } }
  const carpeta = DriveApp.createFolder('Boda – Fotos de invitados');
  props.setProperty('carpetaFotos', carpeta.getId());
  return carpeta;
}

/* Una subcarpeta por invitación: «Jorge López (K7P2Q)». */
function carpetaInvitacion_(r) {
  const props = PropertiesService.getScriptProperties();
  const clave = 'carpeta_' + r.codigo;
  const id = props.getProperty(clave);
  if (id) { try { return DriveApp.getFolderById(id); } catch (err) { /* borrada: se crea otra */ } }
  const carpeta = carpetaFotos_().createFolder(`${r.nombre} (${r.codigo})`);
  props.setProperty(clave, carpeta.getId());
  return carpeta;
}

function hojaFotos_() {
  const libro = SpreadsheetApp.getActive();
  let sh = libro.getSheetByName(FOTOS);
  if (!sh) {
    sh = libro.insertSheet(FOTOS);
    sh.appendRow(['Fecha', 'Código', 'Invitación', 'Archivo', 'Tipo', 'MB', 'Enlace']);
    sh.getRange('A1:G1').setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  return sh;
}

function contarFotos_(codigo) {
  const sh = SpreadsheetApp.getActive().getSheetByName(FOTOS);
  if (!sh || sh.getLastRow() < 2) return 0;
  return sh.getRange(2, 2, sh.getLastRow() - 1, 1).getValues().filter(f => texto_(f[0]).toUpperCase() === codigo).length;
}

/* Menú Boda → Carpeta de fotos: la crea si hace falta y muestra el enlace (solo la ve la cuenta de la boda). */
function verCarpetaFotos() {
  const url = carpetaFotos_().getUrl();
  const html = HtmlService.createHtmlOutput(
    `<p style="font-family:Arial;font-size:14px">Las fotos y videos de los invitados se guardan aquí (privado, solo esta cuenta):</p>` +
    `<p style="font-family:Arial;font-size:14px"><a href="${url}" target="_blank">Abrir la carpeta de fotos</a></p>`).setWidth(420).setHeight(140);
  SpreadsheetApp.getUi().showModalDialog(html, 'Fotos de los invitados');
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
  Object.keys(OPCIONAL).forEach(k => { c[k] = enc.indexOf(OPCIONAL[k]); });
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

/* Invitación en chino: si la columna opcional «Idioma» dice Chino/中文/zh, o si no la hay (o está vacía) y el
   nombre está escrito en caracteres chinos. El invitado igual puede cambiar el idioma en la portada. */
function esChino_(f, c, nombre) {
  const idioma = c.idioma >= 0 ? texto_(f[c.idioma]).toLowerCase() : '';
  if (idioma) return /^(chino|中文|zh|china)/.test(idioma);
  return /[\u3400-\u9fff]/.test(nombre);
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
