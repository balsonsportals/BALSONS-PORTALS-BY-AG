/**
 * BALSONS EOS V2 — Master Numbering Standard V1.0 Engine
 * LockService-protected atomic allocation for ALL 8 portals (00–07).
 * Auto-registers missing approved codes without losing leading zeros.
 */
var NUMBERING_SCOPE_MAP_ = {
  // 00 Admin
  USR: ['00', 'PERMANENT'], DEP: ['00', 'PERMANENT'], DES: ['00', 'PERMANENT'], AREA: ['00', 'PERMANENT'],
  APR: ['00', 'ANNUAL'], CIR: ['00', 'ANNUAL'], SCR: ['00', 'ANNUAL'], EXC: ['00', 'ANNUAL'], REC: ['00', 'ANNUAL'],
  // 01 Gate
  VIS: ['01', 'PERMANENT'], VEH: ['01', 'PERMANENT'], DRV: ['01', 'PERMANENT'],
  GEM: ['01', 'ANNUAL'], EGP: ['01', 'ANNUAL'], CGP: ['01', 'ANNUAL'], VP: ['01', 'ANNUAL'], VGP: ['01', 'ANNUAL'],
  MIN: ['01', 'ANNUAL'], MOUT: ['01', 'ANNUAL'], RGP: ['01', 'ANNUAL'], NRGP: ['01', 'ANNUAL'], GTM: ['01', 'ANNUAL'], MUS: ['01', 'ANNUAL'],
  // 02 HR
  EMP: ['02', 'PERMANENT'], CON: ['02', 'PERMANENT'], CW: ['02', 'PERMANENT'], IDC: ['02', 'PERMANENT'], QLF: ['02', 'PERMANENT'],
  ERF: ['02', 'ANNUAL'], JF: ['02', 'ANNUAL'], AGR: ['02', 'ANNUAL'], CRF: ['02', 'ANNUAL'],
  LV: ['02', 'ANNUAL'], TRF: ['02', 'ANNUAL'], CLR: ['02', 'ANNUAL'], EXIT: ['02', 'ANNUAL'],
  // 03 Payroll
  ATT: ['03', 'ANNUAL'], ATC: ['03', 'ANNUAL'], MPR: ['03', 'ANNUAL'], DPRUN: ['03', 'ANNUAL'],
  MPS: ['03', 'ANNUAL'], DWS: ['03', 'ANNUAL'], ADV: ['03', 'ANNUAL'], ARV: ['03', 'ANNUAL'],
  SRV: ['03', 'ANNUAL'], WRV: ['03', 'ANNUAL'], DED: ['03', 'ANNUAL'], PAY: ['03', 'ANNUAL'], ADJ: ['03', 'ANNUAL'], REV: ['03', 'ANNUAL'],
  // 04 Store
  ITM: ['04', 'PERMANENT'], MAT: ['04', 'PERMANENT'], EQP: ['04', 'PERMANENT'], LOC: ['04', 'PERMANENT'],
  GRN: ['04', 'ANNUAL'], MIS: ['04', 'ANNUAL'], MRT: ['04', 'ANNUAL'], TIS: ['04', 'ANNUAL'], TRN: ['04', 'ANNUAL'],
  TAL: ['04', 'ANNUAL'], DC: ['04', 'ANNUAL'], SAJ: ['04', 'ANNUAL'], STV: ['04', 'ANNUAL'], DMG: ['04', 'ANNUAL'],
  MTR: ['04', 'ANNUAL'], CAL: ['04', 'ANNUAL'], TIN: ['04', 'ANNUAL'],
  // 05 Purchase
  VEN: ['05', 'PERMANENT'],
  PI: ['05', 'ANNUAL'], MR: ['05', 'ANNUAL'], RFQ: ['05', 'ANNUAL'], QTN: ['05', 'ANNUAL'], CS: ['05', 'ANNUAL'],
  PO: ['05', 'ANNUAL'], PAP: ['05', 'ANNUAL'], DFL: ['05', 'ANNUAL'], VEV: ['05', 'ANNUAL'], PRT: ['05', 'ANNUAL'],
  // 06 Operations
  PRJ: ['06', 'PERMANENT'], WO: ['06', 'PERMANENT'], WP: ['06', 'PERMANENT'],
  DPR: ['06', 'ANNUAL'], MPD: ['06', 'ANNUAL'], EPD: ['06', 'ANNUAL'], WAL: ['06', 'ANNUAL'], SHO: ['06', 'ANNUAL'],
  BDR: ['06', 'ANNUAL'], DTM: ['06', 'ANNUAL'], MNT: ['06', 'ANNUAL'], OMR: ['06', 'ANNUAL'], WCR: ['06', 'ANNUAL'], PDR: ['06', 'ANNUAL'],
  // 07 Safety
  JPR: ['07', 'ANNUAL'], IND: ['07', 'ANNUAL'], TBT: ['07', 'ANNUAL'], JSA: ['07', 'ANNUAL'], RA: ['07', 'ANNUAL'],
  SIN: ['07', 'ANNUAL'], INC: ['07', 'ANNUAL'], NMR: ['07', 'ANNUAL'], OBS: ['07', 'ANNUAL'], PPE: ['07', 'ANNUAL'],
  STR: ['07', 'ANNUAL'], CAPA: ['07', 'ANNUAL'], MED: ['07', 'ANNUAL'], ECR: ['07', 'ANNUAL']
};

function formatOfficialId_(code, serial, scope, fy) {
  var padded = serial >= 10000 ? String(serial) : ('0000' + serial).slice(-4);
  if (scope === 'PERMANENT') {
    return EOS_CFG.BRAND_PREFIX + '-' + EOS_CFG.PROJECT_CODE + '-' + code + '-' + padded;
  }
  return EOS_CFG.BRAND_PREFIX + '-' + EOS_CFG.PROJECT_CODE + '-' + code + '-' + fy + '-' + padded;
}

function nextOfficialIdInternal_(code, fyOverride, actor) {
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var upper = String(code || '').trim().toUpperCase();
    var sheet = getSpreadsheet_('00').getSheetByName('Sequences');
    var rows = sheet.getDataRange().getValues();
    var fy = fyOverride || getCurrentFy_();

    for (var r = 1; r < rows.length; r++) {
      var rowCode = String(rows[r][1]).trim().toUpperCase();
      var rowScope = String(rows[r][2]).trim().toUpperCase();
      var rowFy = String(rows[r][3] || '').trim();
      if (rowCode === upper && (rowScope === 'PERMANENT' || rowFy === fy)) {
        var nextSerial = Number(rows[r][4] || 0) + 1;
        var officialId = formatOfficialId_(upper, nextSerial, rowScope, fy);
        sheet.getRange(r + 1, 5).setValue(nextSerial);
        sheet.getRange(r + 1, 6).setValue(officialId);
        sheet.getRange(r + 1, 7).setValue(nowIso_());
        appendAudit_(actor, normalizePortalCode_(rows[r][0]), 'NUMBER_ALLOCATED', officialId, 'LOW', 'SUCCESS',
          'Issued official ID ' + officialId);
        return { ok: true, id: officialId, serial: nextSerial, scope: rowScope, fy: rowScope === 'ANNUAL' ? fy : null };
      }
    }

    var meta = NUMBERING_SCOPE_MAP_[upper];
    if (!meta) return { ok: false, message: 'Unknown numbering series: ' + upper };
    var newPortal = meta[0];
    var newScope = meta[1];
    var newId = formatOfficialId_(upper, 1, newScope, fy);
    sheet.appendRow(["'" + newPortal, upper, newScope, newScope === 'ANNUAL' ? fy : '', 1, newId, nowIso_()]);
    appendAudit_(actor, newPortal, 'NUMBER_ALLOCATED', newId, 'LOW', 'SUCCESS',
      'Initialized sequence and issued official ID ' + newId);
    return { ok: true, id: newId, serial: 1, scope: newScope, fy: newScope === 'ANNUAL' ? fy : null };
  } finally {
    lock.releaseLock();
  }
}

function allocateOfficialIdLocked_(code, fyOverride, actor) {
  var result = nextOfficialIdInternal_(code, fyOverride, actor);
  if (!result.ok) return { ok: false, status: 'ERROR', message: result.message };
  return { ok: true, status: 'OK', message: 'Issued ' + result.id + '.', reference: result.id, data: result };
}
