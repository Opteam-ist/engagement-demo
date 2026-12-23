/**
 * The Courage to Talk · American Tower · Lista de participantes
 * Recibe la lista que Recursos Humanos envía desde el demo y la guarda en esta hoja.
 * Solo recibe: no hay forma de leer la lista desde internet.
 * Caduca el 13 de febrero de 2027 (30 días después de la sesión).
 * @OnlyCurrentDoc
 */
const AVISO = 'enrique@opteam.ist';
const CADUCA = new Date('2027-02-13T00:00:00-06:00');
const ZONA = 'America/Mexico_City';
const CAMPOS = [['n', 'Nombre completo'], ['c', 'Correo'], ['a', 'Área'], ['p', 'Puesto'], ['r', 'Le reporta a']];
const ACCESO = { liga: 'Liga única por correo', qr: 'Tarjeta con QR individual' };

function doGet() { return json_({ ok: true }); }

function doPost(e) {
  if (new Date() >= CADUCA) return json_({ error: 'caducado' });
  const t = (e && e.postData && e.postData.contents) || '';
  if (!t || t.length > 20000) return json_({ error: 'datos' });
  let b;
  try { b = JSON.parse(t); } catch (x) { return json_({ error: 'datos' }); }
  if (!ACCESO[b.modo] || !Array.isArray(b.filas) || !b.filas.length || b.filas.length > 20) return json_({ error: 'datos' });
  const filas = b.filas.map(function (f) { return CAMPOS.map(function (c) { return limpio_(f && f[c[0]]); }); })
    .filter(function (f) { return f.join('') !== ''; });
  if (!filas.length) return json_({ error: 'datos' });
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet(), h = hoja_(ss, 'Lista'), reg = hoja_(ss, 'Envíos');
    if (reg.getLastRow() >= 300) return json_({ error: 'limite' });
    const cuando = Utilities.formatDate(new Date(), ZONA, 'yyyy-MM-dd HH:mm');
    const enc = CAMPOS.map(function (c) { return c[1]; });
    // «Lista» siempre tiene el último envío; «Envíos» guarda todos
    h.clear();
    h.getRange(1, 1, 1, 2).setValues([['Forma de acceso', ACCESO[b.modo]]]);
    h.getRange(2, 1, 1, 2).setValues([['Último envío', cuando]]);
    h.getRange(4, 1, 1, enc.length).setValues([enc]).setFontWeight('bold');
    h.getRange(5, 1, filas.length, enc.length).setNumberFormat('@').setValues(filas);
    h.setFrozenRows(4);
    if (reg.getLastRow() === 0) reg.appendRow(['Envío', 'Acceso'].concat(enc));
    reg.getRange(reg.getLastRow() + 1, 1, filas.length, enc.length + 2).setNumberFormat('@')
      .setValues(filas.map(function (f) { return [cuando, ACCESO[b.modo]].concat(f); }));
    SpreadsheetApp.flush();
    try {
      MailApp.sendEmail(AVISO, 'American Tower: llegó la lista de participantes (' + filas.length + ')',
        'Forma de acceso: ' + ACCESO[b.modo] + '\nPersonas: ' + filas.length + '\n\nVer la hoja: ' + ss.getUrl());
    } catch (x) { console.error(x); }
    return json_({ ok: true, personas: filas.length, cuando: cuando });
  } finally { lock.releaseLock(); }
}

function limpio_(v) { return String(v == null ? '' : v).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, 120).replace(/^[=+@-]+\s*/, ''); }
function hoja_(ss, n) { return ss.getSheetByName(n) || ss.insertSheet(n); }
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

/** Se corre una vez desde el editor: crea las pestañas y pide los permisos. */
function preparar() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  hoja_(ss, 'Lista'); hoja_(ss, 'Envíos');
  const s = ss.getSheetByName('Hoja 1') || ss.getSheetByName('Sheet1');
  if (s && s.getLastRow() === 0) ss.deleteSheet(s);
  Logger.log('Listo. Correos disponibles hoy: ' + MailApp.getRemainingDailyQuota());
}
