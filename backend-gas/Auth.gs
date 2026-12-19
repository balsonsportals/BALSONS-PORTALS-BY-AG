/**
 * BALSONS EOS V2 — Auth, Salted SHA-256 PIN Hashing & Single Active Session
 */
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

function handleLogin_(payload) {
  var loginId = String(payload.loginId || '').trim().toUpperCase();
  var pin = String(payload.pin || '').trim();
  if (!loginId || !/^\d{6}$/.test(pin)) {
    return { ok: false, status: 'ERROR', message: 'Invalid User ID or PIN.' };
  }

  var ss = getSpreadsheet_('00');
  var sheet = ss.getSheetByName('Users');
  var rows = sheet.getDataRange().getValues();
  var header = rows[0];
  var idx = function (name) { return header.indexOf(name); };

  for (var r = 1; r < rows.length; r++) {
    if (String(rows[r][idx('loginId')]).toUpperCase() === loginId) {
      var status = String(rows[r][idx('status')]);
      var userId = String(rows[r][idx('id')]);
      if (status !== 'ACTIVE') {
        return { ok: false, status: 'DENIED', message: 'Account is inactive or suspended.' };
      }

      var lockedUntil = rows[r][idx('lockedUntil')];
      if (lockedUntil && new Date(lockedUntil).getTime() > Date.now()) {
        return { ok: false, status: 'LOCKED', message: 'Account temporarily locked due to repeated failed attempts.' };
      }

      var expected = String(rows[r][idx('pinHash')]);
      var salt = String(rows[r][idx('pinSalt')]);
      var actual = hashPin_(pin, salt);

      if (actual !== expected) {
        var fails = Number(rows[r][idx('failedAttempts')] || 0) + 1;
        sheet.getRange(r + 1, idx('failedAttempts') + 1).setValue(fails);
        if (fails >= EOS_CFG.MAX_PIN_FAILURES) {
          var until = new Date(Date.now() + EOS_CFG.LOCKOUT_MINUTES * 60000).toISOString();
          sheet.getRange(r + 1, idx('lockedUntil') + 1).setValue(until);
        }
        return { ok: false, status: 'DENIED', message: 'Invalid User ID or PIN.' };
      }

      // Reset failures & create single active session
      sheet.getRange(r + 1, idx('failedAttempts') + 1).setValue(0);
      sheet.getRange(r + 1, idx('lockedUntil') + 1).setValue('');
      var session = createSingleSession_(userId, loginId, String(rows[r][idx('portal')]));
      return {
        ok: true,
        status: 'OK',
        message: 'Signed in.',
        data: {
          user: {
            id: userId,
            loginId: loginId,
            fullName: String(rows[r][idx('fullName')]),
            role: String(rows[r][idx('role')]),
            portal: String(rows[r][idx('portal')]),
            status: status
          },
          session: session
        }
      };
    }
  }
  return { ok: false, status: 'DENIED', message: 'Invalid User ID or PIN.' };
}

function createSingleSession_(userId, loginId, portal) {
  var sheet = getSpreadsheet_('00').getSheetByName('Sessions');
  var rows = sheet.getDataRange().getValues();
  for (var r = 1; r < rows.length; r++) {
    if (String(rows[r][1]) === userId && rows[r][7] === true) {
      sheet.getRange(r + 1, 8).setValue(false);
      sheet.getRange(r + 1, 9).setValue('Replaced by new login');
    }
  }
  var now = new Date();
  var expires = new Date(now.getTime() + EOS_CFG.SESSION_EXPIRY_HOURS * 3600000);
  var sid = 'SES-' + Utilities.getUuid();
  sheet.appendRow([sid, userId, loginId, portal, 'Web', now.toISOString(), now.toISOString(), true, '', expires.toISOString()]);
  return { sessionId: sid, userId: userId, loginId: loginId, portal: portal, expiresAt: expires.toISOString(), active: true };
}

function requireActiveSession_(sessionId) {
  if (!sessionId) return null;
  var sheet = getSpreadsheet_('00').getSheetByName('Sessions');
  var rows = sheet.getDataRange().getValues();
  for (var r = 1; r < rows.length; r++) {
    if (String(rows[r][0]) === String(sessionId) && rows[r][7] === true) {
      if (new Date(rows[r][9]).getTime() <= Date.now()) return null;
      return {
        session: { sessionId: String(rows[r][0]), userId: String(rows[r][1]), loginId: String(rows[r][2]) },
        user: { id: String(rows[r][1]), loginId: String(rows[r][2]), portal: String(rows[r][3]) }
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
