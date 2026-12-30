/**
 * Juegos de Campus.ar · receptor de resultados (Google Apps Script).
 * Recibe por POST un JSON de Circuito de Ingenio o de Misión Colmena y agrega una fila en la hoja de cada uno.
 */
var HOJAS = {
  'circuito': ['tipo', 'nombre', 'apellido', 'colegio', 'sujiko', 'sudoku', 'kenken', 'logica', 'lateral', 'total', 'aciertos', 'puntaje', 'nivel', 'dificultad'],
  'mision-colmena': ['tipo', 'id', 'curso', 'nombre', 'edad', 'sexo', 'nacionalidad', 'correo', 'juego', 'juego_nombre', 'puntaje', 'completo', 'dominio', 'modo', 'version', 'fecha']
};

function doPost(e) {
  var out = { ok: false }, candado = LockService.getScriptLock();
  try {
    candado.waitLock(20000);
    var datos = JSON.parse(e.postData.contents), nombre = datos['form-name'];
    if (!Object.prototype.hasOwnProperty.call(HOJAS, nombre)) throw new Error('formulario desconocido');
    var campos = HOJAS[nombre], ss = SpreadsheetApp.getActiveSpreadsheet(), h = ss.getSheetByName(nombre);
    if (!h) { h = ss.insertSheet(nombre); h.appendRow(['recibido'].concat(campos)); h.setFrozenRows(1); }
    h.appendRow([new Date()].concat(campos.map(function (c) { return texto(datos[c]); })));
    out.ok = true;
  } catch (err) {
    out.error = String(err);
  } finally {
    candado.releaseLock();
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

/** Todo entra como texto corto: nada de lo que escriban en un juego puede funcionar como fórmula. */
function texto(v) {
  var t = v == null ? '' : String(v).slice(0, 200);
  return /^[=+\-@]/.test(t) ? "'" + t : t;
}
