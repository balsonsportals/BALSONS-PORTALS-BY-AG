/**
 * BALSONS EOS V2 — Hardened Auth, Salted SHA-256 PIN Hashing & Single Active Session
 * Enforces RT05 (5-fail/15-min lockout), RT06 (immediate suspension denial),
 * RT15 (complete login/failure/logout audit without recording PINs).
 */
function normalizePortalCode_(val) {
  var s = String(val === undefined || val === null ? '' : val).trim();
  if (!s) return '00';
  if (s.toUpperCase() === 'ALL') return 'ALL';
  return ('00' + s).slice(-2);
}

function hashPin_(pin, salt) {
  var raw = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    salt + ':BALSONS_EOS_V2:' + pin,
    Utilities.Charset.UTF_8
  );
  return raw.map(function (b) {
    var v = (b < 0 ? b + 256 : b).toString(16);
    return v.length === 1 ? '0' + v : v;
  }).join('');
}

function findUserRow_(loginIdOrId, byId) {
  var sheet = getSpreadsheet_('00').getSheetByName('Users');
  var rows = sheet.getDataRange().getValues();
  if (rows.length < 2) return null;
  var header = rows[0].map(String);
  var keyCol = header.indexOf(byId ? 'id' : 'loginId');
  var target = String(loginIdOrId || '').trim().toUpperCase();
  for (var r = 1; r < rows.length; r++) {
    if (String(rows[r][keyCol]).trim().toUpperCase() === target) {
      return { sheet: sheet, header: header, rowNum: r + 1, row: rows[r], idx: function (n) { return header.indexOf(n); } };
    }
  }
  return null;
}

function safeUserFromRow_(row, idx) {
  var role = String(row[idx('role')] || 'PORTAL_MANAGER');
  var status = String(row[idx('status')] || 'ACTIVE');
  return {
    id: String(row[idx('id')] || ''),
    loginId: String(row[idx('loginId')] || ''),
    fullName: String(row[idx('fullName')] || ''),
    email: String(row[idx('email')] || ''),
    role: role,
    portal: normalizePortalCode_(row[idx('portal')]),
    status: status,
    failedAttempts: Number(row[idx('failedAttempts')] || 0),
    lockedUntil: row[idx('lockedUntil')] ? String(row[idx('lockedUntil')]) : null,
    hasFinanceAuthority: role === 'FINANCE_AUTHORITY',
    sheetAccessRemoved: status === 'EXITED',
    approvalAuthorityRemoved: status === 'EXITED',
    createdAt: String(row[idx('updatedAt')] || nowIso_()),
    updatedAt: String(row[idx('updatedAt')] || nowIso_()),
    version: Number(row[idx('version')] || 1)
  };
}

function handleLogin_(payload) {
  var loginId = String(payload.loginId || '').trim().toUpperCase();
  var pin = String(payload.pin || '').trim();
  if (!loginId || !/^\d{6}$/.test(pin)) {
    return { ok: false, status: 'ERROR', message: 'Invalid User ID or PIN. Please check your credentials and try again.' };
  }

  var found = findUserRow_(loginId, false);
  if (!found) {
    appendAudit_({ id: 'ANON', loginId: loginId }, '00', 'AUTH_LOGIN_FAILED', loginId, 'MEDIUM', 'DENIED',
      'Failed sign-in attempt with unrecognized User ID.');
    return { ok: false, status: 'DENIED', message: 'Invalid User ID or PIN. Please check your credentials and try again.' };
  }

  var safeUser = safeUserFromRow_(found.row, found.idx);
  if (safeUser.status !== 'ACTIVE') {
    appendAudit_(safeUser, '00', 'AUTH_LOGIN_DENIED_INACTIVE', safeUser.id, 'HIGH', 'DENIED',
      'Denied login for ' + safeUser.status + ' account.');
    return { ok: false, status: 'DENIED', message: 'Account is currently inactive or suspended. Contact Central Admin.' };
  }

  if (safeUser.lockedUntil && new Date(safeUser.lockedUntil).getTime() > Date.now()) {
    var mins = Math.ceil((new Date(safeUser.lockedUntil).getTime() - Date.now()) / 60000);
    return { ok: false, status: 'LOCKED', message: 'Too many failed attempts. Account temporarily locked for ' + mins + ' minute(s).' };
  }

  var expected = String(found.row[found.idx('pinHash')]);
  var salt = String(found.row[found.idx('pinSalt')]);
  var actual = hashPin_(pin, salt);

  if (actual !== expected) {
    var fails = Number(found.row[found.idx('failedAttempts')] || 0) + 1;
    found.sheet.getRange(found.rowNum, found.idx('failedAttempts') + 1).setValue(fails);
    var msg = 'Invalid User ID or PIN. Please check your credentials and try again.';
    var locked = false;
    if (fails >= EOS_CFG.MAX_PIN_FAILURES) {
      var until = new Date(Date.now() + EOS_CFG.LOCKOUT_MINUTES * 60000).toISOString();
      found.sheet.getRange(found.rowNum, found.idx('lockedUntil') + 1).setValue(until);
      msg = 'Account locked for ' + EOS_CFG.LOCKOUT_MINUTES + ' minutes after ' + EOS_CFG.MAX_PIN_FAILURES + ' failed attempts.';
      locked = true;
    }
    appendAudit_(safeUser, '00', 'AUTH_LOGIN_FAILED', safeUser.id, locked ? 'HIGH' : 'MEDIUM', 'DENIED',
      'Failed PIN attempt (' + fails + '/' + EOS_CFG.MAX_PIN_FAILURES + ').');
    return { ok: false, status: locked ? 'LOCKED' : 'DENIED', message: msg };
  }

  found.sheet.getRange(found.rowNum, found.idx('failedAttempts') + 1).setValue(0);
  found.sheet.getRange(found.rowNum, found.idx('lockedUntil') + 1).setValue('');
  var session = createSingleSession_(safeUser.id, safeUser.loginId, safeUser.portal);
  appendAudit_(safeUser, '00', 'AUTH_LOGIN_SUCCESS', session.sessionId, 'LOW', 'SUCCESS',
    'Authenticated with User ID and 6-digit PIN.');

  return {
    ok: true,
    status: 'OK',
    message: 'Signed in successfully.',
    data: { user: safeUser, session: session }
  };
}

function createSingleSession_(userId, loginId, portal) {
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var sheet = getSpreadsheet_('00').getSheetByName('Sessions');
    var rows = sheet.getDataRange().getValues();
    for (var r = 1; r < rows.length; r++) {
      if (String(rows[r][1]) === userId && (rows[r][7] === true || String(rows[r][7]).toUpperCase() === 'TRUE')) {
        sheet.getRange(r + 1, 8).setValue(false);
        sheet.getRange(r + 1, 9).setValue('Replaced by new login');
      }
    }
    var now = new Date();
    var expires = new Date(now.getTime() + EOS_CFG.SESSION_EXPIRY_HOURS * 3600000);
    var sid = 'SES-' + Utilities.getUuid();
    sheet.appendRow([sid, userId, loginId, portal, 'Web', now.toISOString(), now.toISOString(), true, '', expires.toISOString()]);
    return {
      sessionId: sid,
      userId: userId,
      loginId: loginId,
      portal: portal,
      deviceLabel: 'Web',
      createdAt: now.toISOString(),
      lastSeenAt: now.toISOString(),
      expiresAt: expires.toISOString(),
      active: true
    };
  } finally {
    lock.releaseLock();
  }
}

function requireActiveSession_(sessionId) {
  if (!sessionId) return null;
  var sheet = getSpreadsheet_('00').getSheetByName('Sessions');
  var rows = sheet.getDataRange().getValues();
  for (var r = 1; r < rows.length; r++) {
    var isActive = rows[r][7] === true || String(rows[r][7]).toUpperCase() === 'TRUE';
    if (String(rows[r][0]) === String(sessionId) && isActive) {
      if (new Date(rows[r][9]).getTime() <= Date.now()) {
        sheet.getRange(r + 1, 8).setValue(false);
        sheet.getRange(r + 1, 9).setValue('Session expired (12-hour limit)');
        return null;
      }
      var found = findUserRow_(String(rows[r][1]), true);
      if (!found) return null;
      var safeUser = safeUserFromRow_(found.row, found.idx);
      // RT06: Immediately deny suspended/exited accounts even with an open session
      if (safeUser.status !== 'ACTIVE') {
        sheet.getRange(r + 1, 8).setValue(false);
        sheet.getRange(r + 1, 9).setValue('Account ' + safeUser.status);
        return null;
      }
      sheet.getRange(r + 1, 7).setValue(nowIso_());
      return {
        session: {
          sessionId: String(rows[r][0]),
          userId: safeUser.id,
          loginId: safeUser.loginId,
          portal: safeUser.portal,
          deviceLabel: String(rows[r][4] || 'Web'),
          createdAt: String(rows[r][5] || ''),
          lastSeenAt: nowIso_(),
          expiresAt: String(rows[r][9] || ''),
          active: true
        },
        user: safeUser
      };
    }
  }
  return null;
}

function handleLogout_(session, user) {
  var sheet = getSpreadsheet_('00').getSheetByName('Sessions');
  var rows = sheet.getDataRange().getValues();
  for (var r = 1; r < rows.length; r++) {
    if (String(rows[r][0]) === session.sessionId) {
      sheet.getRange(r + 1, 8).setValue(false);
      sheet.getRange(r + 1, 9).setValue('User signed out');
      break;
    }
  }
  appendAudit_(user, '00', 'AUTH_LOGOUT', session.sessionId, 'LOW', 'SUCCESS', 'User signed out.');
  return { ok: true, status: 'OK', message: 'Signed out.' };
}
