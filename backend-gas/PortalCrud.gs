/**
 * BALSONS EOS V2 — Live Google Sheets CRUD Engine for Portals 01–07
 * Protected by ScriptLock, emergency-hold check (in Code.gs), and immutable Audit logging.
 * Supports: PORTAL_READ, PORTAL_APPEND, PORTAL_UPDATE
 */
var ALLOWED_TABS_ = {
  '01': ['Visits', 'Movements', 'CaptureReceipts', 'Vehicles', 'Passes', 'Materials'],
  '02': ['Employees', 'Contractors', 'Labour', 'EmploymentHistory', 'Qualifications', 'Leave', 'CardIssues', 'Transfers', 'Clearances'],
  '03': ['Categories', 'SalaryTerms', 'WageRates', 'Attendance', 'Runs', 'Advances', 'Recoveries', 'Deductions', 'Payments', 'SlipVersions'],
  '04': ['Items', 'Tools', 'GRNs', 'StockMovements', 'Challans'],
  '05': ['Vendors', 'Indents', 'RFQs', 'Quotes', 'Orders'],
  '06': ['Areas', 'WorkOrders', 'Deployments', 'Downtime', 'Handovers'],
  '07': ['JTRWFPermitRegister', 'Inductions', 'Incidents', 'Actions', 'Certificates']
};

function assertAllowedTab_(portal, tabName) {
  var list = ALLOWED_TABS_[String(portal)];
  if (!list || list.indexOf(String(tabName)) === -1) {
    throw new Error('Disallowed workspace/tab: ' + portal + '/' + tabName);
  }
}

function portalReadTab_(portal, payload) {
  var tab = String(payload.tab || '');
  assertAllowedTab_(portal, tab);
  var sheet = getSpreadsheet_(portal).getSheetByName(tab);
  if (!sheet) return { ok: false, status: 'ERROR', message: 'Tab not found: ' + tab };
  var rows = sheetToObjects_(sheet);
  return { ok: true, status: 'OK', message: 'Read ' + rows.length + ' row(s).', data: rows };
}

function portalAppendRow_(portal, payload, actor) {
  var tab = String(payload.tab || '');
  var record = payload.record || {};
  assertAllowedTab_(portal, tab);

  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var sheet = getSpreadsheet_(portal).getSheetByName(tab);
    if (!sheet) return { ok: false, status: 'ERROR', message: 'Tab not found: ' + tab };
    var headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    var row = headers.map(function (h) {
      var val = record[String(h)];
      return val === undefined || val === null ? '' : val;
    });
    sheet.appendRow(row);
    var ref = String(record.id || record.poNo || record.refNo || record.jprId || record.woRef || tab);
    appendAudit_(actor, portal, 'PORTAL_APPEND_' + tab.toUpperCase(), ref, 'LOW', 'SUCCESS',
      'Appended record to ' + portal + '/' + tab);
    return { ok: true, status: 'OK', message: 'Saved to ' + tab + '.', reference: ref };
  } finally {
    lock.releaseLock();
  }
}

function portalUpdateRow_(portal, payload, actor) {
  var tab = String(payload.tab || '');
  var idField = String(payload.idField || 'id');
  var idValue = String(payload.idValue || '');
  var updates = payload.updates || {};
  var expectedVersion = payload.expectedVersion;
  assertAllowedTab_(portal, tab);
  if (!idValue) return { ok: false, status: 'ERROR', message: 'idValue is required.' };

  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var sheet = getSpreadsheet_(portal).getSheetByName(tab);
    if (!sheet || sheet.getLastRow() < 2) {
      return { ok: false, status: 'ERROR', message: 'Record not found in ' + tab };
    }
    var values = sheet.getDataRange().getValues();
    var headers = values[0].map(String);
    var idCol = headers.indexOf(idField);
    var verCol = headers.indexOf('version');
    if (idCol === -1) return { ok: false, status: 'ERROR', message: 'Key column missing: ' + idField };

    for (var r = 1; r < values.length; r++) {
      if (String(values[r][idCol]) === idValue) {
        if (expectedVersion !== undefined && verCol !== -1) {
          var currentVer = Number(values[r][verCol] || 1);
          if (currentVer !== Number(expectedVersion)) {
            return { ok: false, status: 'CONFLICT', message: 'Stale write rejected: record modified by another user.' };
          }
          sheet.getRange(r + 1, verCol + 1).setValue(currentVer + 1);
        }
        Object.keys(updates).forEach(function (k) {
          var col = headers.indexOf(k);
          if (col !== -1 && k !== idField) {
            sheet.getRange(r + 1, col + 1).setValue(updates[k]);
          }
        });
        appendAudit_(actor, portal, 'PORTAL_UPDATE_' + tab.toUpperCase(), idValue, 'MEDIUM', 'SUCCESS',
          'Updated record in ' + portal + '/' + tab);
        return { ok: true, status: 'OK', message: 'Updated ' + idValue + ' in ' + tab + '.', reference: idValue };
      }
    }
    return { ok: false, status: 'ERROR', message: 'Record not found: ' + idValue };
  } finally {
    lock.releaseLock();
  }
}
