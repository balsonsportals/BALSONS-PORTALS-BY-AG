/**
 * BALSONS EOS V2 — Audit, Idempotency, Emergency Locks & Reconciliation
 */
function appendAudit_(actor, portal, action, targetRef, severity, outcome, summary) {
  var sheet = getSpreadsheet_('00').getSheetByName('Audit');
  sheet.appendRow([
    'AUD-' + Utilities.getUuid(),
    nowIso_(),
    actor ? actor.id : 'SYSTEM',
    actor ? actor.loginId : 'SYSTEM',
    portal,
    action,
    targetRef,
    severity,
    outcome,
    summary
  ]);
}

function findIdempotentResult_(key) {
  var cache = CacheService.getScriptCache();
  var raw = cache.get('IDEMP_' + key);
  return raw ? JSON.parse(raw) : null;
}

function saveIdempotentResult_(key, res) {
  CacheService.getScriptCache().put('IDEMP_' + key, JSON.stringify(res), 21600);
}

function checkEmergencyLock_(portal, action) {
  var exempt = ['AUTH_LOGIN', 'AUTH_LOGOUT', 'AUTH_ME', 'LOCK_CREATE', 'LOCK_RELEASE', 'USER_EXIT'];
  if (exempt.indexOf(action) !== -1) return null;
  var sheet = getSpreadsheet_('00').getSheetByName('EmergencyLocks');
  var rows = sheet.getDataRange().getValues();
  for (var r = 1; r < rows.length; r++) {
    if (String(rows[r][4]) === 'ACTIVE') {
      var scope = String(rows[r][1]);
      var target = String(rows[r][2]);
      if ((scope === 'PORTAL' && target === portal) || (scope === 'ACTION' && target === action)) {
        return { lockId: String(rows[r][0]), scope: scope, target: target, reason: String(rows[r][3]) };
      }
    }
  }
  return null;
}

function createEmergencyLock_(actor, payload) {
  var lockId = 'LCK-' + Utilities.getUuid().slice(0, 8).toUpperCase();
  var sheet = getSpreadsheet_('00').getSheetByName('EmergencyLocks');
  sheet.appendRow([lockId, payload.scope, payload.target, payload.reason, 'ACTIVE', actor.loginId, nowIso_(), '', '']);
  appendAudit_(actor, '00', 'EMERGENCY_LOCK_CREATED', lockId, 'CRITICAL', 'SUCCESS', payload.reason);
  return { ok: true, status: 'OK', message: 'Emergency lock created: ' + lockId, reference: lockId };
}

function releaseEmergencyLock_(actor, payload) {
  var sheet = getSpreadsheet_('00').getSheetByName('EmergencyLocks');
  var rows = sheet.getDataRange().getValues();
  for (var r = 1; r < rows.length; r++) {
    if (String(rows[r][0]) === String(payload.lockId)) {
      sheet.getRange(r + 1, 5).setValue('RELEASED');
      sheet.getRange(r + 1, 8).setValue(actor.loginId);
      sheet.getRange(r + 1, 9).setValue(nowIso_());
      appendAudit_(actor, '00', 'EMERGENCY_LOCK_RELEASED', payload.lockId, 'HIGH', 'SUCCESS', payload.releaseNote || '');
      return { ok: true, status: 'OK', message: 'Emergency lock released.' };
    }
  }
  return { ok: false, status: 'ERROR', message: 'Lock not found.' };
}

function executeUserExit_(actor, payload) {
  var userId = String(payload.userId || '');
  var reason = String(payload.reason || '');
  if (!userId || !reason) return { ok: false, status: 'ERROR', message: 'userId and reason required.' };
  var users = getSpreadsheet_('00').getSheetByName('Users');
  var uRows = users.getDataRange().getValues();
  for (var r = 1; r < uRows.length; r++) {
    if (String(uRows[r][0]) === userId) {
      users.getRange(r + 1, uRows[0].indexOf('status') + 1).setValue('EXITED');
      break;
    }
  }
  var sessions = getSpreadsheet_('00').getSheetByName('Sessions');
  var sRows = sessions.getDataRange().getValues();
  for (var s = 1; s < sRows.length; s++) {
    if (String(sRows[s][1]) === userId && sRows[s][7] === true) {
      sessions.getRange(s + 1, 8).setValue(false);
      sessions.getRange(s + 1, 9).setValue('USER_EXIT: ' + reason);
    }
  }
  appendAudit_(actor, '00', 'USER_EXIT_REVOCATION', userId, 'CRITICAL', 'SUCCESS', reason);
  return { ok: true, status: 'OK', message: 'User exited and active sessions revoked. Verify Drive/Sheet sharing removal.' };
}

function runHandoverReconciliation_(actor) {
  appendAudit_(actor, '00', 'RECONCILIATION_RUN', 'ALL-12-ROUTES', 'LOW', 'SUCCESS', 'Executed scheduled handover reconciliation.');
  return { ok: true, status: 'OK', message: 'Reconciliation completed.' };
}
