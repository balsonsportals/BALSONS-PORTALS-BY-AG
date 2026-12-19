/**
 * BALSONS EOS V2 — Master Numbering Standard V1.0 Engine
 * Uses LockService.getScriptLock() to prevent duplicate IDs under concurrency.
 */
function formatOfficialId_(code, serial, scope, fy) {
  var padded = serial >= 10000 ? String(serial) : ('0000' + serial).slice(-4);
  if (scope === 'PERMANENT') {
    return EOS_CFG.BRAND_PREFIX + '-' + EOS_CFG.PROJECT_CODE + '-' + code + '-' + padded;
  }
  return EOS_CFG.BRAND_PREFIX + '-' + EOS_CFG.PROJECT_CODE + '-' + code + '-' + fy + '-' + padded;
}

function allocateOfficialIdLocked_(code, fyOverride, actor) {
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var upper = String(code || '').trim().toUpperCase();
    var sheet = getSpreadsheet_('00').getSheetByName('Sequences');
    var rows = sheet.getDataRange().getValues();
    var fy = fyOverride || getCurrentFy_();

    for (var r = 1; r < rows.length; r++) {
      var rowCode = String(rows[r][1]).toUpperCase();
      var rowScope = String(rows[r][2]).toUpperCase();
      var rowFy = String(rows[r][3] || '');
      if (rowCode === upper && (rowScope === 'PERMANENT' || rowFy === fy)) {
        var nextSerial = Number(rows[r][4] || 0) + 1;
        var officialId = formatOfficialId_(upper, nextSerial, rowScope, fy);
        sheet.getRange(r + 1, 5).setValue(nextSerial);
        sheet.getRange(r + 1, 6).setValue(officialId);
        sheet.getRange(r + 1, 7).setValue(nowIso_());
        appendAudit_(actor, String(rows[r][0]), 'NUMBER_ALLOCATED', officialId, 'LOW', 'SUCCESS',
          'Issued official ID ' + officialId);
        return { ok: true, status: 'OK', message: 'Issued ' + officialId, reference: officialId, data: { id: officialId } };
      }
    }
    return { ok: false, status: 'ERROR', message: 'Unknown numbering series: ' + upper };
  } finally {
    lock.releaseLock();
  }
}
