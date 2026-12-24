/* Boda – confirmaciones de asistencia.
 *
 * Se pega en la hoja «Boda – Invitados» → Extensiones → Apps Script (ver docs/confirmaciones-y-hoja.md).
 * - Menú «Boda» en la hoja: genera el código, el enlace personal y el botón de WhatsApp de cada invitación.
 * - El enlace solo lleva el código (…/?i=K7P2Q): el nombre y los pases salen SIEMPRE de esta hoja, así que
 *   cambiar la dirección a mano no cambia nada. Sin un código válido la invitación es de solo lectura.
 * - La invitación consulta (GET) y envía (POST) la confirmación a esta aplicación web. Nadie puede confirmar
 *   más personas que los pases de su invitación.
 * - Pase QR: al confirmar, el invitado dice cuántos pases usará y a nombre de quién va el pase, y recibe un QR
 *   firmado con una clave secreta que solo conoce este script (no se puede inventar ni adivinar).
 * - Panel de control (/control en el sitio, con un enlace secreto que da el menú Boda): escanea el QR en la puerta, muestra la invitación,
 *   el titular y los pases confirmados, y registra cuántas personas ingresaron (columna «Ingresaron»).
 * - Pestaña «Resumen»: totales y gráficas (respuestas, pases, novia/novio, ingreso y respuestas por día).
 * - Fotos de los invitados (página /subir): cada invitado sube con su código; los archivos van a una carpeta
 *   privada de este Drive, una subcarpeta por invitación, y quedan anotados en la pestaña «Fotos».
 */

// ===== Ajustes =====
const SITIO = 'https://zhou-y-abigail.netlify.app';  // dirección de la invitación, sin «/» al final
const FECHA_LIMITE = '2027-01-10';           // último día para confirmar o cambiar la respuesta (hora de Bolivia)
const ZONA = 'America/La_Paz';

// ===== Fotos de los invitados =====
const FOTOS_DESDE = '';           // primer día para subir ('' = ya abierta). Para la boda: '2027-01-16'
const FOTOS_HASTA = '';           // último día para subir ('' = sin cierre), p. ej. '2027-02-17'
// Carpeta de Drive donde van las fotos: lo que sigue a /folders/ en su dirección. '' = la crea sola («Boda – Fotos de invitados»).
// Debe ser de la misma cuenta de Google que publica este script (o estar compartida con ella como editora).
const CARPETA_FOTOS = '1H0ptgRrCUefGPh66rh0UUvcolg9zf7Ln';
const MAX_MB = 30;                // tamaño máximo por archivo (igual que en src/pages/SubirFotos.jsx)
const MAX_ARCHIVOS = 300;         // archivos por invitación

// ===== Nombres de pestañas y columnas (la fila 1 de «Invitados» debe tener estos encabezados; el orden es libre) =====
const HOJA = 'Invitados', HISTORIAL = 'Historial', RESUMEN = 'Resumen', FOTOS = 'Fotos', INGRESOS = 'Ingresos';
const COL = {
  codigo: 'Código', invitacion: 'Invitación', pases: 'Pases', estado: 'Estado', asistiran: 'Asistirán',
  respondio: 'Respondió el', enlace: 'Enlace'
};
// Columnas del pase: si faltan, el script las agrega solo al final de la fila 1.
// «De parte de» (Novia / Novio) la llena el invitado al confirmar (si ya tenía algo, viene marcado y lo puede corregir). «Titular del pase» es a nombre de quién va el QR
// e «Ingresaron» la escribe el panel de control en la entrada: las dos hacen falta para controlar los pases.
const CREAR = { lado: 'De parte de', titular: 'Titular del pase', ingresaron: 'Ingresaron' };
// Columnas opcionales: si existen se usan para el formato, si no, no pasa nada.
// «WhatsApp»: número del invitado, se vuelve un botón que abre el chat con la invitación escrita. «Idioma»: Chino / Español.
const OPCIONAL = { whatsapp: 'WhatsApp', idioma: 'Idioma' };
const LADOS = ['Novia', 'Novio'];
// Encabezado de todas las pestañas: rojo suave de la invitación con letra rojo oscuro.
const ENCABEZADO = '#f8dce2', ENCABEZADO_LETRA = '#8f0e22';
const PREFIJO_QR = 'BODA';

// ---------- Menú de la hoja ----------
function onOpen() {
  SpreadsheetApp.getUi().createMenu('Boda')
    .addItem('Generar códigos y enlaces', 'generarEnlaces')
    .addItem('Actualizar resumen y gráficas', 'rehacerResumen')
    .addItem('Dar formato a las pestañas', 'darFormato')
    .addItem('Ordenar la hoja y quitar lo que ya no se usa', 'ordenarHoja')
    .addSeparator()
    .addItem('Carpeta de fotos de los invitados', 'verCarpetaFotos')
    .addSeparator()
    .addItem('Enlace del panel de control de pases', 'verPanelControl')
    .addItem('Renovar el enlace del panel', 'renovarEnlaceControl')
    .addToUi();
}

/* Completa Código (si falta), Enlace y Estado de cada fila con «Invitación». Si la hoja tiene la columna
   opcional «WhatsApp», convierte el número en un enlace que abre el chat con la invitación ya escrita.
   Se puede ejecutar todas las veces que haga falta: los códigos existentes no cambian. */
function generarEnlaces() {
  const { sh, c, datos } = leer_();
  if (!datos.length) return;
  const usados = new Set(datos.map(f => texto_(f[c.codigo]).toUpperCase()).filter(Boolean));
  const ricos = [];
  datos.forEach(f => {
    const nombre = texto_(f[c.invitacion]);
    const numero = c.whatsapp >= 0 ? texto_(f[c.whatsapp]) : '';
    if (!nombre) { ricos.push([SpreadsheetApp.newRichTextValue().setText(numero).build()]); return; }
    let cod = texto_(f[c.codigo]).toUpperCase();
    if (!cod) { do { cod = codigoNuevo_(); } while (usados.has(cod)); usados.add(cod); }
    const pases = Math.max(1, parseInt(f[c.pases], 10) || 1);
    const zh = esChino_(f, c, nombre);
    const enlace = `${SITIO}/?i=${cod}${zh ? '&l=zh' : ''}`;   // solo el código: nombre y pases salen de la hoja
    f[c.codigo] = cod;
    f[c.pases] = pases;
    f[c.enlace] = enlace;
    if (!texto_(f[c.estado])) f[c.estado] = 'Pendiente';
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
  if (c.whatsapp >= 0) sh.getRange(2, c.whatsapp + 1, datos.length, 1).setRichTextValues(ricos);
  darFormato();
  actualizarResumen();
}

/* Estilo de «Invitados»: encabezado rojo suave fijo (el de la invitación), filas alternadas en gris, sin negritas salvo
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
  sh.getRange(1, 1, 1, cols).setBackground(ENCABEZADO).setFontColor(ENCABEZADO_LETRA).setFontWeight('bold').setHorizontalAlignment('center');
  sh.getBandings().forEach(b => b.remove());
  sh.getRange(2, 1, n, cols).applyRowBanding(SpreadsheetApp.BandingTheme.LIGHT_GREY, false, false)
    .setFirstRowColor('#ffffff').setSecondRowColor('#f3f3f3');
  col(c.pases).setFontWeight('bold');
  [c.pases, c.estado, c.asistiran, c.respondio, c.codigo, c.lado, c.ingresaron].filter(i => i >= 0).forEach(i => col(i).setHorizontalAlignment('center'));
  col(c.codigo).setFontFamily('Roboto Mono');
  col(c.respondio).setNumberFormat('dd/mm/yyyy hh:mm');
  col(c.enlace).setFontColor('#8a8a8a');
  const anchos = { invitacion: 280, pases: 60, whatsapp: 140, estado: 95, asistiran: 85, respondio: 130,
    codigo: 80, enlace: 170, lado: 105, titular: 200, ingresaron: 95, idioma: 90 };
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
  formatoPestanas_();
}

// ---------- Aplicación web ----------
/* GET ?i=CODIGO → datos de esa invitación, su respuesta actual y si puede subir fotos. */
function doGet(e) {
  const r = buscar_(limpiar_(e && e.parameter && e.parameter.i));
  if (!r) return json_({ ok: false, error: 'codigo' });
  return json_(Object.assign({ ok: true }, publico_(r), { fotos: Object.assign(fotosEstado_(), { subidas: contarFotos_(r.codigo) }) }));
}

/* POST {i, asiste: true|false, pases, titular, lado} → guarda la respuesta (la última es la que vale).
   - pases: cuántos de sus pases usará (1…los de su invitación).
   - titular: a nombre de quién va el pase QR (obligatorio si asiste).
   - lado: 'Novia' o 'Novio', de parte de quién viene (lo indica el invitado al confirmar).
   Sin un código válido no se guarda nada. Otras acciones: {accion:'subir'} (fotos) y {accion:'control'} (panel). */
function doPost(e) {
  let d;
  try { d = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false, error: 'datos' }); }
  if (!d || typeof d !== 'object') return json_({ ok: false, error: 'datos' });
  if (d.accion === 'subir') return subirFoto_(d);   // las fotos tienen sus propias fechas
  if (d.accion === 'control') return control_(d);
  // Una confirmación siempre dice asiste: true o false. Cualquier otra cosa no toca la hoja.
  if (d.accion || typeof d.asiste !== 'boolean') return json_({ ok: false, error: 'datos' });
  if (cerrado_()) return json_({ ok: false, error: 'cerrado' });
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const r = buscar_(limpiar_(d.i));
    if (!r) return json_({ ok: false, error: 'codigo' });
    if (r.ingresaron > 0) return json_({ ok: false, error: 'ingreso' });   // ya entraron: no se cambia
    const asiste = d.asiste;
    let cant = 0, titular = '';
    if (asiste) {
      cant = parseInt(d.pases, 10);
      if (!(cant >= 1 && cant <= r.pases)) return json_({ ok: false, error: 'pases', pases: r.pases });
      titular = seguro_(texto_(d.titular).replace(/\s+/g, ' ').slice(0, 80));
      if (titular.length < 3) return json_({ ok: false, error: 'titular' });
    }
    const lado = LADOS.indexOf(d.lado) >= 0 ? d.lado : r.lado;   // lo indica el invitado; si no lo manda, queda el de la hoja
    if (asiste && !lado) return json_({ ok: false, error: 'lado' });
    const ahora = new Date();
    const fila = r.sh.getRange(r.fila, 1, 1, r.sh.getLastColumn());
    const v = fila.getValues()[0];
    v[r.c.estado] = asiste ? 'Sí' : 'No';
    v[r.c.asistiran] = cant;
    v[r.c.respondio] = ahora;
    v[r.c.titular] = titular;
    v[r.c.lado] = lado;
    fila.setValues([v]);
    historial_().appendRow([ahora, r.codigo, r.nombre, asiste ? 'Sí' : 'No', cant, r.pases, titular]);
    actualizarResumen();
    return json_(Object.assign({ ok: true }, publico_(buscar_(r.codigo))));
  } finally {
    lock.releaseLock();
  }
}

// ---------- Pase QR ----------
/* El QR dice «BODA.CÓDIGO.FIRMA». La firma es un HMAC-SHA256 del código con una clave secreta que se crea sola
   la primera vez y vive en las propiedades de este script (no está en el sitio ni en el repositorio). Sin esa
   clave nadie puede fabricar un QR válido aunque conozca los códigos. El QR no lleva datos personales: el
   nombre, el titular y los pases se leen de la hoja en el momento de escanear. */
function secreto_() {
  const props = PropertiesService.getScriptProperties();
  let s = props.getProperty('secretoQR');
  if (!s) { s = Utilities.getUuid() + Utilities.getUuid(); props.setProperty('secretoQR', s); }
  return s;
}
function firma_(codigo) {
  const bytes = Utilities.computeHmacSha256Signature('pase:' + codigo, secreto_());
  return Utilities.base64EncodeWebSafe(bytes.slice(0, 12)).replace(/=+$/, '');
}
function qr_(codigo) { return [PREFIJO_QR, codigo, firma_(codigo)].join('.'); }

/* Texto leído del QR → invitación, o null si no es un pase de esta boda o la firma no coincide. */
function leerQr_(texto) {
  const p = texto_(texto).split('.');
  if (p.length !== 3 || p[0] !== PREFIJO_QR) return null;
  const codigo = limpiar_(p[1]);
  if (!codigo || p[2] !== firma_(codigo)) return null;
  return buscar_(codigo);
}

// ---------- Panel de control (página /control del sitio) ----------
/* POST {accion:'control', clave, op, …}. La clave es la llave del enlace secreto (menú Boda → Enlace del panel).
   - op 'lista': todas las invitaciones con su estado.
   - op 'escanear' {qr}: valida el QR y devuelve la invitación.
   - op 'ingreso' {i, cantidad}: suma (o resta, si es negativa, para corregir) personas que ingresaron. */
function control_(d) {
  const clave = PropertiesService.getScriptProperties().getProperty('llaveControl');
  if (!clave) return json_({ ok: false, error: 'sin-clave' });
  // La llave tiene 32 caracteres al azar: no se puede adivinar probando, así que no hace falta bloquear intentos
  // (un bloqueo permitiría a cualquiera dejar el panel fuera de servicio el día de la boda).
  if (texto_(d.clave) !== clave) return json_({ ok: false, error: 'clave' });
  if (d.op === 'lista') return json_({ ok: true, invitaciones: lista_() });
  if (d.op === 'escanear') {
    const r = leerQr_(d.qr);
    return r ? json_({ ok: true, invitacion: admin_(r) }) : json_({ ok: false, error: 'qr' });
  }
  if (d.op === 'ingreso') {
    const cantidad = parseInt(d.cantidad, 10);
    if (!cantidad) return json_({ ok: false, error: 'datos' });
    const lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      const r = buscar_(limpiar_(d.i));
      if (!r) return json_({ ok: false, error: 'codigo' });
      const total = r.ingresaron + cantidad;
      if (total < 0 || total > r.pases) return json_({ ok: false, error: 'cupo', invitacion: admin_(r) });
      r.sh.getRange(r.fila, r.c.ingresaron + 1).setValue(total);
      hojaIngresos_().appendRow([new Date(), r.codigo, r.nombre, r.titular, cantidad, total, r.asistiran, r.pases]);
      actualizarResumen();
      return json_({ ok: true, invitacion: admin_(buscar_(r.codigo)) });
    } finally {
      lock.releaseLock();
    }
  }
  return json_({ ok: false, error: 'datos' });
}

function admin_(r) {
  return { codigo: r.codigo, nombre: r.nombre, pases: r.pases, estado: r.estado, asistiran: r.asistiran,
    titular: r.titular, lado: r.lado, ingresaron: r.ingresaron };
}

function lista_() {
  const { c, datos } = leer_();
  return datos.filter(f => texto_(f[c.invitacion]) && texto_(f[c.codigo])).map(f => admin_(fila_(f, c)));
}

function hojaIngresos_() {
  const libro = SpreadsheetApp.getActive();
  let sh = libro.getSheetByName(INGRESOS);
  if (!sh) {
    sh = libro.insertSheet(INGRESOS);
    sh.appendRow(['Fecha', 'Código', 'Invitación', 'Titular', 'Personas', 'Total ingresado', 'Confirmados', 'Pases']);
    formatoPestanas_();
  }
  return sh;
}

/* Llave del panel: 32 letras y números al azar que viajan en el enlace (…/control#k=LLAVE). Se crea sola. */
function llaveControl_() {
  const props = PropertiesService.getScriptProperties();
  let llave = props.getProperty('llaveControl');
  if (!llave) {
    llave = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '').slice(0, 32);
    props.setProperty('llaveControl', llave);
  }
  return llave;
}
function enlaceControl_() { return `${SITIO}/control#k=${llaveControl_()}`; }

/* Menú Boda → Enlace del panel de control: el enlace secreto para quienes reciben a los invitados. */
function verPanelControl() {
  const url = enlaceControl_();
  const html = HtmlService.createHtmlOutput(
    `<div style="font-family:Arial;font-size:14px;line-height:1.5">` +
    `<p>Envía este enlace a cada persona que estará en la entrada. Quien lo abre puede escanear los pases y registrar ingresos, sin contraseña:</p>` +
    `<p><textarea readonly rows="3" style="width:100%;font-family:monospace;font-size:13px" onclick="this.select()">${url}</textarea></p>` +
    `<p><a href="${url}" target="_blank">Abrir el panel</a></p>` +
    `<p style="color:#777">No lo publiques. Si llega a manos equivocadas: Boda → Renovar el enlace del panel (el anterior deja de servir).</p></div>`)
    .setWidth(480).setHeight(300);
  SpreadsheetApp.getUi().showModalDialog(html, 'Panel de control de pases');
}

function renovarEnlaceControl() {
  const ui = SpreadsheetApp.getUi();
  const r = ui.alert('Renovar el enlace del panel', 'El enlace actual dejará de funcionar y tendrás que enviar el nuevo a quienes estén en la entrada. ¿Continuar?', ui.ButtonSet.OK_CANCEL);
  if (r !== ui.Button.OK) return;
  PropertiesService.getScriptProperties().deleteProperty('llaveControl');
  verPanelControl();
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
    formatoPestanas_();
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

// ---------- Orden y formato de las pestañas ----------
const ORDEN = ['codigo', 'invitacion', 'pases', 'lado', 'estado', 'asistiran', 'titular', 'ingresaron', 'respondio', 'enlace'];
const SOBRAN = ['Grupo', 'WhatsApp', 'Mensaje', 'Notas'];   // columnas de la versión anterior que ya no se controlan

/* Menú Boda → Ordenar la hoja: deja «Invitados» solo con las columnas que se usan, en este orden:
   Código · Invitación · Pases · De parte de · Estado · Asistirán · Titular del pase · Ingresaron · Respondió el · Enlace
   (más «Idioma» u otra columna propia, al final). Borra Grupo, WhatsApp, Mensaje y Notas, y la pestaña «Sin enlace»,
   que ya no aplica. Códigos, enlaces y respuestas se conservan. */
function ordenarHoja() {
  const ui = SpreadsheetApp.getUi();
  const r = ui.alert('Ordenar la hoja',
    'Se ordenarán las columnas de «Invitados» y se BORRARÁN las que ya no se usan (Grupo, WhatsApp, Mensaje y Notas) ' +
    'y la pestaña «Sin enlace». Los códigos, enlaces y respuestas se conservan.\n\n' +
    'Para volver atrás solo queda Archivo → Historial de versiones. ¿Continuar?', ui.ButtonSet.OK_CANCEL);
  if (r !== ui.Button.OK) return;
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const { sh, c } = leer_();
    const todo = sh.getDataRange().getValues();
    const enc = todo[0].map(t => texto_(t));
    const orden = ORDEN.map(k => c[k]);
    enc.forEach((t, i) => { if (t && orden.indexOf(i) < 0 && SOBRAN.indexOf(t) < 0) orden.push(i); });
    const nueva = todo.map(f => orden.map(i => f[i]));
    if (sh.getFilter()) sh.getFilter().remove();
    sh.clear();
    sh.getRange(1, 1, nueva.length, orden.length).setValues(nueva);
    const sobra = sh.getMaxColumns() - orden.length;
    if (sobra > 0) sh.deleteColumns(orden.length + 1, sobra);
    const libro = SpreadsheetApp.getActive();
    const sin = libro.getSheetByName('Sin enlace');
    if (sin) libro.deleteSheet(sin);
  } finally {
    lock.releaseLock();
  }
  darFormato();
  rehacerResumen();
}

/* Mismo estilo de «Invitados» para las pestañas de registro: encabezado rojo suave fijo, filas alternadas, fechas legibles. */
function formatoLista_(sh, anchos, centradas) {
  const filas = sh.getMaxRows(), cols = anchos.length;
  if (sh.getMaxColumns() < cols) sh.insertColumnsAfter(sh.getMaxColumns(), cols - sh.getMaxColumns());
  sh.getRange(1, 1, filas, cols).setFontFamily('Arial').setFontSize(11).setFontWeight('normal').setFontColor('#3c3c3c')
    .setVerticalAlignment('middle').setHorizontalAlignment('left');
  sh.setFrozenRows(1);
  sh.setRowHeight(1, 34);
  sh.getRange(1, 1, 1, cols).setBackground(ENCABEZADO).setFontColor(ENCABEZADO_LETRA).setFontWeight('bold').setHorizontalAlignment('center');
  sh.getBandings().forEach(b => b.remove());
  if (filas > 1) {
    sh.getRange(2, 1, filas - 1, cols).applyRowBanding(SpreadsheetApp.BandingTheme.LIGHT_GREY, false, false)
      .setFirstRowColor('#ffffff').setSecondRowColor('#f3f3f3');
    sh.getRange(2, 1, filas - 1, 1).setNumberFormat('dd/mm/yyyy hh:mm').setHorizontalAlignment('center');   // la columna A siempre es la fecha
    sh.getRange(2, 2, filas - 1, 1).setFontFamily('Roboto Mono').setHorizontalAlignment('center');          // y la B, el código
    (centradas || []).forEach(i => sh.getRange(2, i, filas - 1, 1).setHorizontalAlignment('center'));
  }
  anchos.forEach((a, i) => sh.setColumnWidth(i + 1, a));
}

function formatoPestanas_() {
  const libro = SpreadsheetApp.getActive();
  const dar = (nombre, anchos, centradas) => { const sh = libro.getSheetByName(nombre); if (sh) formatoLista_(sh, anchos, centradas); };
  dar(HISTORIAL, [140, 80, 280, 85, 85, 70, 220], [4, 5, 6]);
  dar(INGRESOS, [140, 80, 280, 220, 85, 120, 105, 70], [5, 6, 7, 8]);
  dar(FOTOS, [140, 80, 260, 300, 70, 60, 320], [5, 6]);
}

// ---------- Resumen ----------
/* Pestaña «Resumen»: los totales en tablas (columna A–D) y, a la derecha, cinco gráficas que se dibujan con esas
   tablas: respuestas, uso de los pases, novia y novio, ingreso el día de la boda y respuestas por día.
   - Con cada confirmación o ingreso solo se reescriben los números (rápido); las gráficas se actualizan solas.
   - Menú Boda → Actualizar resumen y gráficas: vuelve a armar todo (formato y gráficas incluidos). */
const GRAFICAS = 5, DIAS = 30;

/* Lo llaman las confirmaciones: si el resumen falla, la respuesta del invitado igual queda guardada. */
function actualizarResumen() {
  try { resumen_(false); } catch (err) { console.error('Resumen: ' + err); }
}
function rehacerResumen() { resumen_(true); }

function resumen_(rehacer) {
  const { c, datos } = leer_();
  const filas = datos.filter(f => texto_(f[c.invitacion]));
  const num = v => parseInt(v, 10) || 0;
  const suma = (lista, fn) => lista.reduce((t, f) => t + (fn(f) || 0), 0);
  const pases = f => Math.max(1, num(f[c.pases]));
  const van = f => num(f[c.asistiran]);
  const estado = f => texto_(f[c.estado]);
  const si = filas.filter(f => estado(f) === 'Sí');
  const no = filas.filter(f => estado(f) === 'No');
  const pend = filas.filter(f => estado(f) !== 'Sí' && estado(f) !== 'No');
  const confirmados = suma(si, van);
  const libres = suma(si, f => Math.max(0, pases(f) - van(f)));
  const dentro = suma(filas, f => num(f[c.ingresaron]));
  const deLado = l => filas.filter(f => (LADOS.indexOf(texto_(f[c.lado])) >= 0 ? texto_(f[c.lado]) : '') === l);
  const lado = (titulo, l) => { const fs = deLado(l); return [titulo, fs.length, suma(fs, pases), suma(fs.filter(f => estado(f) === 'Sí'), van)]; };

  // Respuestas por día (según «Respondió el»): los últimos DIAS días con alguna respuesta
  const porDia = {};
  filas.forEach(f => {
    const d = f[c.respondio];
    if (Object.prototype.toString.call(d) !== '[object Date]' || isNaN(d)) return;
    const k = Utilities.formatDate(d, ZONA, 'yyyy-MM-dd');
    if (!porDia[k]) porDia[k] = [0, 0];
    porDia[k][0]++;
    if (estado(f) === 'Sí') porDia[k][1] += van(f);
  });
  const dias = Object.keys(porDia).sort().slice(-DIAS).map(k => [k.slice(8) + '/' + k.slice(5, 7), porDia[k][0], porDia[k][1], '']);
  while (dias.length < DIAS) dias.push(['', '', '', '']);

  const T = [
    ['Resumen de la boda', '', '', ''],                                                    // 1
    ['Actualizado: ' + Utilities.formatDate(new Date(), ZONA, 'dd/MM/yyyy HH:mm'), '', '', ''],
    ['', '', '', ''],
    ['Totales', 'Invitaciones', 'Personas', ''],                                           // 4
    ['Total invitado', filas.length, suma(filas, pases), ''],
    ['Confirmaron que vienen', si.length, confirmados, ''],
    ['   pases que no usarán', '', libres, ''],
    ['No podrán venir', no.length, suma(no, pases), ''],
    ['Sin responder', pend.length, suma(pend, pases), ''],
    ['Ingresaron (día de la boda)', filas.filter(f => num(f[c.ingresaron]) > 0).length, dentro, ''],
    ['', '', '', ''], ['', '', '', ''],
    ['Respuestas', 'Invitaciones', '', ''],                                                // 13
    ['Sí asisten', si.length, '', ''],
    ['No asisten', no.length, '', ''],
    ['Sin responder', pend.length, '', ''],
    ['', '', '', ''], ['', '', '', ''],
    ['Uso de los pases', 'Personas', '', ''],                                              // 19
    ['Confirmados', confirmados, '', ''],
    ['Libres (de quienes sí vienen)', libres, '', ''],
    ['De quienes no vienen', suma(no, pases), '', ''],
    ['Sin responder', suma(pend, pases), '', ''],
    ['', '', '', ''], ['', '', '', ''],
    ['De parte de', 'Invitaciones', 'Pases', 'Confirmados'],                               // 26
    lado('Novia', 'Novia'),
    lado('Novio', 'Novio'),
    lado('Sin indicar', ''),
    ['', '', '', ''], ['', '', '', ''],
    ['Ingreso el día de la boda', 'Personas', '', ''],                                     // 32
    ['Ya ingresaron', dentro, '', ''],
    ['Confirmados por ingresar', Math.max(0, confirmados - dentro), '', ''],
    ['', '', '', ''], ['', '', '', ''],
    ['Respuestas por día', 'Respuestas', 'Personas confirmadas', '']                       // 37
  ].concat(dias);

  const libro = SpreadsheetApp.getActive();
  const sh = libro.getSheetByName(RESUMEN) || libro.insertSheet(RESUMEN);
  const armar = rehacer || sh.getCharts().length !== GRAFICAS;
  if (armar) { sh.getCharts().forEach(g => sh.removeChart(g)); sh.clear(); }
  sh.getRange(1, 1, T.length, 4).setValues(T);
  if (!armar) return;

  // Formato
  sh.setHiddenGridlines(true);
  sh.getRange(1, 1, T.length, 4).setFontFamily('Arial').setFontSize(11).setFontColor('#3c3c3c').setVerticalAlignment('middle');
  sh.getRange(1, 2, T.length, 3).setHorizontalAlignment('center');
  sh.getRange('A1').setFontSize(18).setFontWeight('bold').setFontColor('#8f0e22');
  sh.getRange('A2').setFontColor('#8a8a8a').setFontStyle('italic');
  [[4, 3], [13, 2], [19, 2], [26, 4], [32, 2], [37, 3]].forEach(([fila, cols]) =>
    sh.getRange(fila, 1, 1, cols).setBackground(ENCABEZADO).setFontColor(ENCABEZADO_LETRA).setFontWeight('bold'));
  sh.getRange('A6:C6').setBackground('#d9ead3').setFontWeight('bold');
  sh.getRange('A8:C8').setBackground('#f4cccc');
  sh.getRange('A9:C9').setBackground('#fff2cc');
  sh.getRange('A10:C10').setBackground('#cfe2f3');
  sh.setColumnWidth(1, 250);
  [2, 3, 4].forEach(i => sh.setColumnWidth(i, 150));
  sh.setColumnWidth(5, 30);

  // Gráficas (a la derecha de las tablas, desde la columna F)
  const VERDE = '#38761d', ROJO = '#b02a2a', AMBAR = '#e0a526', GRIS = '#b7b7b7', VINO = '#be132d', AZUL = '#1c4587';
  const grafica = (tipo, rango, fila, col, titulo, opciones) => {
    let g = sh.newChart().setChartType(tipo).addRange(sh.getRange(rango)).setNumHeaders(1).setPosition(fila, col, 0, 0)
      .setOption('title', titulo).setOption('width', 470).setOption('height', 290)
      .setOption('titleTextStyle', { color: '#8f0e22', fontSize: 14, bold: true });
    Object.keys(opciones).forEach(k => { g = g.setOption(k, opciones[k]); });
    sh.insertChart(g.build());
  };
  const PASTEL = Charts.ChartType.PIE, BARRAS = Charts.ChartType.COLUMN;
  grafica(PASTEL, 'A13:B16', 3, 6, 'Respuestas de las invitaciones', { colors: [VERDE, ROJO, AMBAR], pieHole: 0.45, pieSliceText: 'value' });
  grafica(PASTEL, 'A19:B23', 3, 11, 'Uso de los pases (personas)', { colors: [VERDE, GRIS, ROJO, AMBAR], pieHole: 0.45, pieSliceText: 'value' });
  grafica(BARRAS, 'A26:D29', 18, 6, 'De parte de la novia y del novio', { colors: ['#e88aa0', AMBAR, VERDE], legend: { position: 'bottom' } });
  grafica(PASTEL, 'A32:B34', 18, 11, 'Ingreso el día de la boda', { colors: [VERDE, GRIS], pieSliceText: 'value' });
  grafica(BARRAS, 'A37:C' + (37 + DIAS), 33, 6, 'Respuestas por día', { colors: [VINO, AZUL], width: 950, legend: { position: 'bottom' } });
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
  Object.keys(CREAR).forEach(k => {
    c[k] = enc.indexOf(CREAR[k]);
    if (c[k] >= 0) return;
    if (enc.length >= sh.getMaxColumns()) sh.insertColumnAfter(sh.getMaxColumns());
    sh.getRange(1, enc.length + 1).setValue(CREAR[k]);
    c[k] = enc.length;
    enc.push(CREAR[k]);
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
  return Object.assign(fila_(datos[i], c), { sh, c, fila: i + 2 });
}

function fila_(f, c) {
  const lado = texto_(f[c.lado]);
  return {
    codigo: texto_(f[c.codigo]).toUpperCase(),
    nombre: texto_(f[c.invitacion]),
    pases: Math.max(1, parseInt(f[c.pases], 10) || 1),
    estado: texto_(f[c.estado]) || 'Pendiente',
    asistiran: parseInt(f[c.asistiran], 10) || 0,
    lado: LADOS.indexOf(lado) >= 0 ? lado : '',
    titular: texto_(f[c.titular]),
    ingresaron: parseInt(f[c.ingresaron], 10) || 0
  };
}

/* Lo que ve el invitado de su propia invitación. El QR solo existe si confirmó que asiste. */
function publico_(r) {
  return { nombre: r.nombre, pases: r.pases, estado: r.estado, asistiran: r.asistiran,
    lado: r.lado, titular: r.titular, ingresaron: r.ingresaron, cerrado: cerrado_(),
    qr: r.estado === 'Sí' ? qr_(r.codigo) : '' };
}

function historial_() {
  const libro = SpreadsheetApp.getActive();
  let sh = libro.getSheetByName(HISTORIAL);
  if (!sh) {
    sh = libro.insertSheet(HISTORIAL);
    sh.appendRow(['Fecha', 'Código', 'Invitación', '¿Asiste?', 'Personas', 'Pases', 'Titular']);
    formatoPestanas_();
  } else if (texto_(sh.getRange('G1').getValue()) === 'Mensaje') {
    sh.getRange('G1').setValue('Titular');   // historial de la versión anterior: esa columna pasa a ser el titular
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
