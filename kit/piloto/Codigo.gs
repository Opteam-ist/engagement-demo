/**
 * Opteamist Engagement · Piloto de seguimiento (pruebas)
 * Va dentro de la hoja «Engagement · Piloto de seguimiento (pruebas)», en Extensiones > Apps Script.
 * Guarda planes y mensajes en esta hoja y manda los avisos por correo.
 * Caduca el 31 de enero de 2027: desde esa fecha deja de responder y de mandar correos.
 * @OnlyCurrentDoc
 */
const REMITENTE = 'Opteamist Engagement';
const ALIAS = 'engagement@opteam.ist';   // si no está dado de alta en «Enviar como», sale de la cuenta que publica el script
const PAGINA = 'https://opteam-ist.github.io/engagement-demo/esencial/piloto/';
const CADUCA = new Date('2027-02-01T00:00:00-06:00');
const ZONA = 'America/Mexico_City';

// Estructura de prueba: un jefe, su líder y Recursos Humanos (todos son cuentas de Enrique)
const PERSONAS = [
  ['p1', 'Ricardo', 'Fuentes', 'Jefe de CEDIS Monterrey', 'jefe', 'enrique@opteam.ist', ''],
  ['p2', 'Enrique', 'Sotomayor', 'Supervisor de Almacén · Monterrey · Nocturno', 'lider', 'quique.jms@icloud.com', 'p1'],
  ['p3', 'Recursos Humanos', '', 'Recursos Humanos', 'rh', 'enrique.jms@icloud.com', '']
];

/** Se corre una vez desde el editor: crea las pestañas, las ligas personales y el recordatorio de los lunes. */
function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const hojas = {
    Personas: ['id', 'token', 'nombre', 'apellido', 'puesto', 'rol', 'correo', 'jefe'],
    Planes: ['semana', 'persona', 'acciones', 'contexto', 'actualizado'],
    Mensajes: ['fecha', 'semana', 'de', 'para', 'texto'],
    Eventos: ['fecha', 'persona', 'tipo', 'detalle']
  };
  Object.keys(hojas).forEach(function (n) {
    let h = ss.getSheetByName(n);
    if (!h) h = ss.insertSheet(n);
    if (h.getLastRow() === 0) h.appendRow(hojas[n]);
  });
  const per = ss.getSheetByName('Personas');
  if (per.getLastRow() === 1) {
    PERSONAS.forEach(function (p) {
      per.appendRow([p[0], Utilities.getUuid().replace(/-/g, '').slice(0, 12), p[1], p[2], p[3], p[4], p[5], p[6]]);
    });
  }
  const s1 = ss.getSheetByName('Hoja 1') || ss.getSheetByName('Sheet1');
  if (s1 && ss.getSheets().length > 1 && s1.getLastRow() === 0) ss.deleteSheet(s1);
  ScriptApp.getProjectTriggers().forEach(function (t) { ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('recordatorioLunes').timeBased().onWeekDay(ScriptApp.WeekDay.MONDAY).atHour(8).inTimezone(ZONA).create();
  Logger.log(ligas());
}

/** Las ligas personales de cada rol, para probar. */
function ligas() {
  return personas_().map(function (p) { return p.nombre + ' (' + p.rol + '): ' + PAGINA + '?t=' + p.token; }).join('\n');
}

function doGet(e) {
  if (new Date() >= CADUCA) return json_({ error: 'caducado' });
  const yo = porToken_(e.parameter.t);
  if (!yo) return json_({ error: 'liga' });
  const sem = semana_(), P = personas_();
  const r = { yo: publico_(yo), semana: sem };
  if (yo.rol === 'lider' || yo.rol === 'jefe') {
    r.plan = plan_(sem, yo.id);
    if (yo.jefe) r.jefe = publico_(P.filter(function (p) { return p.id === yo.jefe; })[0]);
    r.mensajes = mensajes_(sem).filter(function (m) { return m.de === yo.id || m.para === yo.id; });
    r.anteriores = planesAnteriores_(sem, yo.id);
  }
  if (yo.rol === 'jefe') {
    r.directos = P.filter(function (p) { return p.jefe === yo.id; }).map(function (p) {
      const d = publico_(p);
      d.correo = p.correo;
      d.plan = plan_(sem, p.id);
      d.mensajes = mensajes_(sem).filter(function (m) { return m.de === p.id || m.para === p.id; });
      return d;
    });
  }
  if (yo.rol === 'rh') {
    // Recursos Humanos ve números de la población, nunca planes ni mensajes individuales
    const lideres = P.filter(function (p) { return p.rol === 'lider'; });
    const conPlan = lideres.filter(function (p) { return plan_(sem, p.id); }).length;
    r.resumen = { lideres: lideres.length, conPlan: conPlan, mensajes: mensajes_(sem).length, minimo: 5 };
  }
  return json_(r);
}

function doPost(e) {
  if (new Date() >= CADUCA) return json_({ error: 'caducado' });
  const b = JSON.parse(e.postData.contents || '{}');
  const yo = porToken_(b.t);
  if (!yo) return json_({ error: 'liga' });
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet(), sem = semana_(), P = personas_(), ahora = new Date();
    if (b.accion === 'plan') {
      const acciones = (b.acciones || []).slice(0, 3).map(String), ctx = String(b.contexto || '').slice(0, 400);
      const h = ss.getSheetByName('Planes'), v = h.getDataRange().getValues();
      let fila = -1;
      for (let i = 1; i < v.length; i++) if (clave_(v[i][0]) === sem && v[i][1] === yo.id) fila = i + 1;
      const datos = [sem, yo.id, acciones.join(' | '), ctx, ahora];
      if (fila > 0) h.getRange(fila, 1, 1, 5).setValues([datos]); else h.appendRow(datos);
      evento_(yo.id, 'plan', acciones.length + ' acciones');
      const jefe = P.filter(function (p) { return p.id === yo.jefe; })[0];
      if (jefe && fila < 0) aviso_(jefe, yo.nombre + ' eligió su plan de esta semana',
        'Hola ' + jefe.nombre + ': ' + yo.nombre + ' eligió su plan de esta semana' + (ctx ? ' y te dejó unas líneas de contexto.' : '.'),
        'Ver su plan');
      return json_({ ok: true, plan: plan_(sem, yo.id) });
    }
    if (b.accion === 'mensaje') {
      const para = P.filter(function (p) { return p.id === b.para; })[0], txt = String(b.texto || '').slice(0, 280).trim();
      if (!para || !txt || !(para.jefe === yo.id || yo.jefe === para.id)) return json_({ error: 'mensaje' });
      ss.getSheetByName('Mensajes').appendRow([ahora, sem, yo.id, para.id, txt]);
      evento_(yo.id, 'mensaje', para.id);
      aviso_(para, yo.nombre + ' te dejó un mensaje',
        'Hola ' + para.nombre + ': ' + yo.nombre + ' te escribió sobre tu plan de esta semana.', 'Ver el mensaje y responder');
      return json_({ ok: true });
    }
    if (b.accion === 'recordar') {
      const para = P.filter(function (p) { return p.id === b.para && p.jefe === yo.id; })[0];
      if (!para) return json_({ error: 'recordar' });
      evento_(yo.id, 'recordar', para.id);
      aviso_(para, yo.nombre + ' te pide tu plan de esta semana',
        'Hola ' + para.nombre + ': ' + yo.nombre + ' te pide elegir de 1 a 3 acciones para esta semana. Te toma 3 minutos.', 'Elegir mi plan');
      return json_({ ok: true });
    }
    if (b.accion === 'agendar') { evento_(yo.id, 'agendar', b.para || ''); return json_({ ok: true }); }
    return json_({ error: 'accion' });
  } finally {
    lock.releaseLock();
  }
}

/** Cada lunes a las 8: a quien no ha elegido plan le llega su recordatorio con su liga. */
function recordatorioLunes() {
  if (new Date() >= CADUCA) return;
  const sem = semana_();
  personas_().filter(function (p) { return p.rol === 'lider' && !plan_(sem, p.id); }).forEach(function (p) {
    aviso_(p, 'Tu plan de esta semana', 'Hola ' + p.nombre + ': empieza la semana. ¿Qué vas a probar con tu equipo? Elige de 1 a 3 acciones; te toma 3 minutos.', 'Elegir mi plan');
  });
}

// ---------- correo ----------
function aviso_(para, asunto, texto, boton) {
  const enlace = PAGINA + '?t=' + para.token;
  const html = '<div style="background:#F3F4F6;padding:24px 0"><table role="presentation" width="560" align="center" cellpadding="0" cellspacing="0" style="width:560px;max-width:100%;background:#fff;border-collapse:collapse;font-family:Helvetica,Arial,sans-serif;color:#111827">'
    + '<tr><td style="padding:22px 28px 0;font-size:11px;letter-spacing:.5px;text-transform:uppercase;color:#6B7280">Opteamist · Engagement for Execution™</td></tr>'
    + '<tr><td style="padding:10px 28px 0;font-family:Georgia,serif;font-size:22px;line-height:1.25">' + esc_(asunto) + '</td></tr>'
    + '<tr><td style="padding:14px 28px 0;font-size:15px;line-height:1.5">' + esc_(texto) + '</td></tr>'
    + '<tr><td style="padding:20px 28px 0"><table role="presentation" cellpadding="0" cellspacing="0"><tr><td bgcolor="#111827" style="background:#111827;padding:12px 22px"><a href="' + enlace + '" style="color:#fff;text-decoration:none;font-weight:bold;font-size:15px">' + esc_(boton) + '</a></td></tr></table></td></tr>'
    + '<tr><td style="padding:14px 28px 24px;font-size:12px;line-height:1.5;color:#6B7280">El botón es tu enlace personal: entras directo, sin contraseña. No lo reenvíes.<br>Correo de prueba del piloto.</td></tr>'
    + '</table></div>';
  const op = { name: REMITENTE, htmlBody: html };
  try { if (GmailApp.getAliases().indexOf(ALIAS) >= 0) op.from = ALIAS; } catch (err) {}
  GmailApp.sendEmail(para.correo, asunto, texto + '\n\n' + boton + ': ' + enlace, op);
}

// ---------- datos ----------
function personas_() {
  const v = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Personas').getDataRange().getValues();
  return v.slice(1).filter(function (r) { return r[0]; }).map(function (r) {
    return { id: r[0], token: String(r[1]), nombre: r[2], apellido: r[3], puesto: r[4], rol: r[5], correo: r[6], jefe: r[7] };
  });
}
function porToken_(t) { return t ? personas_().filter(function (p) { return p.token === String(t); })[0] : null; }
function publico_(p) { return p ? { id: p.id, nombre: p.nombre, apellido: p.apellido, puesto: p.puesto, rol: p.rol } : null; }
function plan_(sem, id) {
  const v = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Planes').getDataRange().getValues();
  for (let i = v.length - 1; i >= 1; i--) if (clave_(v[i][0]) === sem && v[i][1] === id)
    return { acciones: String(v[i][2]).split(' | ').filter(String), contexto: v[i][3], actualizado: v[i][4] };
  return null;
}
function planesAnteriores_(sem, id) {
  const v = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Planes').getDataRange().getValues();
  return v.slice(1).filter(function (r) { return r[1] === id && clave_(r[0]) !== sem; })
    .map(function (r) { return { semana: clave_(r[0]), acciones: String(r[2]).split(' | ').filter(String), contexto: r[3] }; });
}
function mensajes_(sem) {
  const v = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Mensajes').getDataRange().getValues();
  return v.slice(1).filter(function (r) { return clave_(r[1]) === sem; })
    .map(function (r) { return { fecha: r[0], de: r[2], para: r[3], texto: r[4] }; });
}
function evento_(id, tipo, detalle) { SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Eventos').appendRow([new Date(), id, tipo, detalle]); }
function semana_() {
  const d = new Date(Utilities.formatDate(new Date(), ZONA, "yyyy-MM-dd'T'12:00:00"));
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return Utilities.formatDate(d, ZONA, 'yyyy-MM-dd');
}
function clave_(x) { return x instanceof Date ? Utilities.formatDate(x, ZONA, 'yyyy-MM-dd') : String(x); }
function esc_(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
