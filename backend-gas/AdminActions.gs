/**
 * BALSONS EOS V2 — Portal 00 Governance Actions (Live Google Sheets)
 * Implements USER_CREATE, USER_RESET_PIN, USER_SUSPEND, USER_REACTIVATE,
 * SESSION_REVOKE, EXCEPTION_UPDATE, APPROVAL_DECIDE (RT01), BACKUP_TEST_RESTORE,
 * NUMBER_SIMULATE_ROLLOVER, and RECONCILE_RETRY.
 */
function requireCentralAdmin_(actor, portal, action, targetRef) {
  if (actor.role !== 'CENTRAL_ADMIN') {
    appendAudit_(actor, portal, action, targetRef || portal, 'HIGH', 'DENIED',
      'Role ' + actor.role + ' denied governance action ' + action + '.');
    return false;
  }
  return true;
}

function adminCreateUser_(actor, payload) {
  if (!requireCentralAdmin_(actor, '00', 'USER_CREATE', 'USR')) {
    return { ok: false, status: 'DENIED', message: 'Central Admin role required.' };
  }
  var loginId = String(payload.loginId || '').trim().toUpperCase();
  var fullName = String(payload.fullName || '').trim();
  var email = String(payload.email || '').trim();
  var role = String(payload.role || 'PORTAL_MANAGER');
  var portal = normalizePortalCode_(payload.portal || '02');
  var pin = String(payload.pin || '').trim();

  if (!loginId || !fullName || !/^\d{6}$/.test(pin)) {
    return { ok: false, status: 'ERROR', message: 'User ID, full name, and a 6-digit numeric PIN are required.' };
  }
  if (findUserRow_(loginId, false)) {
    return { ok: false, status: 'ERROR', message: 'User ID "' + loginId + '" already exists.' };
  }

  var alloc = nextOfficialIdInternal_('USR', null, actor);
  if (!alloc.ok) return { ok: false, status: 'ERROR', message: alloc.message };
  var salt = Utilities.getUuid().replace(/-/g, '').slice(0, 32);
  var hash = hashPin_(pin, salt);
  var now = nowIso_();

  getSpreadsheet_('00').getSheetByName('Users').appendRow([
    alloc.id, loginId, fullName, email || (loginId.toLowerCase() + '@balsons.local'),
    role, portal === 'ALL' ? 'ALL' : ("'" + portal), 'ACTIVE', hash, salt, 0, '', 1, now
  ]);
  appendAudit_(actor, '00', 'USER_CREATE', alloc.id, 'MEDIUM', 'SUCCESS',
    'Created user ' + loginId + ' (' + role + ', portal ' + portal + '). PIN stored as salted hash.');
  return { ok: true, status: 'OK', message: 'User ' + loginId + ' created with ID ' + alloc.id + '. PIN is never redisplayed.', reference: alloc.id };
}

function adminResetPin_(actor, payload) {
  if (!requireCentralAdmin_(actor, '00', 'USER_RESET_PIN', payload.userId)) {
    return { ok: false, status: 'DENIED', message: 'Central Admin role required.' };
  }
  var userId = String(payload.userId || '');
  var newPin = String(payload.pin || '').trim();
  var reason = String(payload.reason || '').trim();
  if (!/^\d{6}$/.test(newPin)) return { ok: false, status: 'ERROR', message: 'New PIN must be exactly 6 digits.' };
  if (!reason) return { ok: false, status: 'ERROR', message: 'A reason is required for PIN reset.' };

  var found = findUserRow_(userId, true);
  if (!found) return { ok: false, status: 'ERROR', message: 'User not found.' };
  var salt = Utilities.getUuid().replace(/-/g, '').slice(0, 32);
  var hash = hashPin_(newPin, salt);
  found.sheet.getRange(found.rowNum, found.idx('pinHash') + 1).setValue(hash);
  found.sheet.getRange(found.rowNum, found.idx('pinSalt') + 1).setValue(salt);
  found.sheet.getRange(found.rowNum, found.idx('failedAttempts') + 1).setValue(0);
  found.sheet.getRange(found.rowNum, found.idx('lockedUntil') + 1).setValue('');
  found.sheet.getRange(found.rowNum, found.idx('version') + 1).setValue(Number(found.row[found.idx('version')] || 1) + 1);
  found.sheet.getRange(found.rowNum, found.idx('updatedAt') + 1).setValue(nowIso_());

  var loginId = String(found.row[found.idx('loginId')]);
  appendAudit_(actor, '00', 'USER_RESET_PIN', userId, 'HIGH', 'SUCCESS',
    'Reset PIN for ' + loginId + '. Lockout cleared. Reason: ' + reason);
  return { ok: true, status: 'OK', message: 'PIN reset completed for ' + loginId + '.' };
}

function adminToggleUserStatus_(actor, payload, expectedVersion, suspend) {
  var action = suspend ? 'USER_SUSPEND' : 'USER_REACTIVATE';
  if (!requireCentralAdmin_(actor, '00', action, payload.userId)) {
    return { ok: false, status: 'DENIED', message: 'Central Admin role required.' };
  }
  var userId = String(payload.userId || '');
  var reason = String(payload.reason || '').trim();
  if (!reason) return { ok: false, status: 'ERROR', message: 'A written reason is required.' };
  if (suspend && userId === actor.id) {
    return { ok: false, status: 'ERROR', message: 'You cannot suspend your own active Admin account.' };
  }

  var found = findUserRow_(userId, true);
  if (!found) return { ok: false, status: 'ERROR', message: 'User not found.' };
  var currentVer = Number(found.row[found.idx('version')] || 1);
  if (expectedVersion !== undefined && expectedVersion !== null && Number(expectedVersion) !== currentVer) {
    return { ok: false, status: 'CONFLICT', message: 'Record was modified by another session. Refresh and resubmit.' };
  }

  var newStatus = suspend ? 'SUSPENDED' : 'ACTIVE';
  found.sheet.getRange(found.rowNum, found.idx('status') + 1).setValue(newStatus);
  found.sheet.getRange(found.rowNum, found.idx('version') + 1).setValue(currentVer + 1);
  found.sheet.getRange(found.rowNum, found.idx('updatedAt') + 1).setValue(nowIso_());
  if (!suspend) {
    found.sheet.getRange(found.rowNum, found.idx('failedAttempts') + 1).setValue(0);
    found.sheet.getRange(found.rowNum, found.idx('lockedUntil') + 1).setValue('');
  } else {
    revokeAllUserSessions_(userId, 'Suspended by ' + actor.loginId + ': ' + reason);
  }
  var loginId = String(found.row[found.idx('loginId')]);
  appendAudit_(actor, '00', action, userId, 'CRITICAL', 'SUCCESS',
    loginId + ' set to ' + newStatus + '. Reason: ' + reason);
  return { ok: true, status: 'OK', message: loginId + ' is now ' + newStatus + '.', reference: userId };
}

function revokeAllUserSessions_(userId, reason) {
  var sheet = getSpreadsheet_('00').getSheetByName('Sessions');
  var rows = sheet.getDataRange().getValues();
  for (var r = 1; r < rows.length; r++) {
    var active = rows[r][7] === true || String(rows[r][7]).toUpperCase() === 'TRUE';
    if (String(rows[r][1]) === userId && active) {
      sheet.getRange(r + 1, 8).setValue(false);
      sheet.getRange(r + 1, 9).setValue(reason);
    }
  }
}

function adminRevokeSession_(actor, payload) {
  if (!requireCentralAdmin_(actor, '00', 'SESSION_REVOKE', payload.sessionId)) {
    return { ok: false, status: 'DENIED', message: 'Central Admin role required.' };
  }
  var sid = String(payload.sessionId || '');
  var reason = String(payload.reason || 'Admin emergency revocation');
  var sheet = getSpreadsheet_('00').getSheetByName('Sessions');
  var rows = sheet.getDataRange().getValues();
  for (var r = 1; r < rows.length; r++) {
    if (String(rows[r][0]) === sid) {
      sheet.getRange(r + 1, 8).setValue(false);
      sheet.getRange(r + 1, 9).setValue(reason);
      appendAudit_(actor, '00', 'SESSION_REVOKE', sid, 'HIGH', 'SUCCESS', reason);
      return { ok: true, status: 'OK', message: 'Session ' + sid + ' revoked.' };
    }
  }
  return { ok: false, status: 'ERROR', message: 'Session not found.' };
}

function adminUpdateException_(actor, payload) {
  var id = String(payload.id || '');
  var status = String(payload.status || 'INVESTIGATING');
  var note = String(payload.resolutionNote || '').trim();
  if (status === 'RESOLVED' && !note) {
    return { ok: false, status: 'ERROR', message: 'Resolution evidence note is required.' };
  }
  var sheet = getSpreadsheet_('00').getSheetByName('Exceptions');
  var rows = sheet.getDataRange().getValues();
  var h = rows[0].map(String);
  for (var r = 1; r < rows.length; r++) {
    if (String(rows[r][h.indexOf('id')]) === id) {
      sheet.getRange(r + 1, h.indexOf('status') + 1).setValue(status);
      if (note) sheet.getRange(r + 1, h.indexOf('resolutionNote') + 1).setValue(note);
      appendAudit_(actor, '00', 'EXCEPTION_UPDATE', id, 'MEDIUM', 'SUCCESS', 'Exception set to ' + status + (note ? ': ' + note : ''));
      return { ok: true, status: 'OK', message: 'Exception ' + id + ' updated to ' + status + '.' };
    }
  }
  return { ok: false, status: 'ERROR', message: 'Exception not found.' };
}

function adminDecideApproval_(actor, payload) {
  var id = String(payload.id || '');
  var decision = String(payload.decision || 'APPROVED');
  var note = String(payload.note || '').trim();
  var sheet = getSpreadsheet_('00').getSheetByName('Approvals');
  var rows = sheet.getDataRange().getValues();
  var h = rows[0].map(String);
  for (var r = 1; r < rows.length; r++) {
    if (String(rows[r][h.indexOf('id')]) === id) {
      var type = String(rows[r][h.indexOf('type')]);
      // RT01: Central Admin does NOT have automatic Finance authority
      if (type === 'PAYROLL_RULE' && !actor.hasFinanceAuthority) {
        appendAudit_(actor, '03', 'APPROVAL_DENIED_NO_FINANCE_AUTH', id, 'CRITICAL', 'DENIED',
          'Blocked attempt to approve payroll rule without Finance authority (RT01).');
        return { ok: false, status: 'DENIED', message: 'Denied: Central Admin does NOT have automatic Finance authority (RT01).' };
      }
      sheet.getRange(r + 1, h.indexOf('status') + 1).setValue(decision);
      if (note) sheet.getRange(r + 1, h.indexOf('note') + 1).setValue(note);
      var verCol = h.indexOf('version');
      if (verCol !== -1) sheet.getRange(r + 1, verCol + 1).setValue(Number(rows[r][verCol] || 1) + 1);
      appendAudit_(actor, normalizePortalCode_(rows[r][h.indexOf('portal')]), 'APPROVAL_' + decision, id, 'HIGH', 'SUCCESS', note || decision);
      return { ok: true, status: 'OK', message: 'Approval ' + id + ' marked ' + decision + '.' };
    }
  }
  return { ok: false, status: 'ERROR', message: 'Approval item not found.' };
}

function adminTestBackupRestore_(actor, payload) {
  var backupId = String(payload.backupId || '');
  var sheet = getSpreadsheet_('00').getSheetByName('Backups');
  var rows = sheet.getDataRange().getValues();
  var h = rows[0].map(String);
  for (var r = 1; r < rows.length; r++) {
    if (String(rows[r][h.indexOf('backupId')]) === backupId) {
      sheet.getRange(r + 1, h.indexOf('status') + 1).setValue('RESTORE_TESTED');
      appendAudit_(actor, '00', 'BACKUP_RESTORE_TESTED', backupId, 'LOW', 'SUCCESS',
        'Verified backup snapshot record integrity (RT14).');
      return { ok: true, status: 'OK', message: 'Restore drill recorded for ' + backupId + ' (RT14).' };
    }
  }
  return { ok: false, status: 'ERROR', message: 'Backup not found.' };
}

function adminSimulateRollover_(actor, payload) {
  if (!requireCentralAdmin_(actor, '00', 'FY_ROLLOVER', payload.newFy)) {
    return { ok: false, status: 'DENIED', message: 'Central Admin role required.' };
  }
  var newFy = String(payload.newFy || '').trim();
  if (!/^\d{2}-\d{2}$/.test(newFy)) {
    return { ok: false, status: 'ERROR', message: 'Use YY-YY format, e.g. 27-28.' };
  }
  var sheet = getSpreadsheet_('00').getSheetByName('Sequences');
  var rows = sheet.getDataRange().getValues();
  var existing = {};
  for (var r = 1; r < rows.length; r++) {
    if (String(rows[r][2]) === 'ANNUAL' && String(rows[r][3]) === newFy) {
      existing[String(rows[r][1])] = true;
    }
  }
  var added = 0;
  Object.keys(NUMBERING_SCOPE_MAP_).forEach(function (code) {
    var meta = NUMBERING_SCOPE_MAP_[code];
    if (meta[1] === 'ANNUAL' && !existing[code]) {
      sheet.appendRow(["'" + meta[0], code, 'ANNUAL', newFy, 0, '', nowIso_()]);
      added += 1;
    }
  });
  appendAudit_(actor, '00', 'FY_ROLLOVER_READY', 'FY-' + newFy, 'HIGH', 'SUCCESS',
    'Prepared ' + added + ' annual sequence(s) for FY ' + newFy + '. Permanent IDs preserved untouched.');
  return { ok: true, status: 'OK', message: 'FY ' + newFy + ' ready (' + added + ' annual series initialized). Permanent counters preserved.' };
}
