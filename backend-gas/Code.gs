/**
 * BALSONS EOS V2 — Central API Entrypoint (Web App)
 * Deploy separate TEST and PROD deployments backed by isolated Google Sheets workspaces.
 */
function doGet() {
  return jsonResponse_({
    ok: true,
    status: 'OK',
    message: 'BALSONS EOS V2 Jupiter JTRWF Central API is online.'
  });
}

function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse_({ ok: false, status: 'ERROR', message: 'Empty request body.' });
    }
    var req = JSON.parse(e.postData.contents);
    var action = String(req.action || '');
    var portal = String(req.portal || '00');
    var payload = req.payload || {};
    var idempotencyKey = req.idempotencyKey ? String(req.idempotencyKey) : null;

    if (idempotencyKey) {
      var cached = findIdempotentResult_(idempotencyKey);
      if (cached) {
        cached.idempotentReplay = true;
        return jsonResponse_(cached);
      }
    }

    var res;
    if (action === 'AUTH_LOGIN') {
      res = handleLogin_(payload);
    } else {
      var auth = requireActiveSession_(req.sessionId);
      if (!auth) {
        return jsonResponse_({
          ok: false,
          status: 'DENIED',
          message: 'Authentication required. Session expired or revoked.'
        });
      }

      var lock = checkEmergencyLock_(portal, action);
      if (lock) {
        appendAudit_(auth.user, portal, 'ACTION_BLOCKED_BY_LOCK', lock.lockId, 'HIGH', 'DENIED',
          'Blocked ' + action + ' due to emergency lock: ' + lock.reason);
        return jsonResponse_({
          ok: false,
          status: 'LOCKED',
          message: 'Operation blocked by active emergency lock: ' + lock.reason
        });
      }

      switch (action) {
        case 'AUTH_ME':
          res = { ok: true, status: 'OK', message: 'Session active.', data: { user: auth.user, session: auth.session } };
          break;
        case 'AUTH_LOGOUT':
          res = handleLogout_(auth.session, auth.user);
          break;
        case 'NUMBER_ALLOCATE':
          res = allocateOfficialIdLocked_(String(payload.code || ''), payload.fy || null, auth.user);
          break;
        case 'USER_EXIT':
          res = executeUserExit_(auth.user, payload);
          break;
        case 'LOCK_CREATE':
          res = createEmergencyLock_(auth.user, payload);
          break;
        case 'LOCK_RELEASE':
          res = releaseEmergencyLock_(auth.user, payload);
          break;
        case 'RECONCILE_RUN':
          res = runHandoverReconciliation_(auth.user);
          break;
        default:
          res = { ok: false, status: 'ERROR', message: 'Unsupported action: ' + action };
      }
    }

    if (idempotencyKey && res.ok) {
      saveIdempotentResult_(idempotencyKey, res);
    }
    return jsonResponse_(res);
  } catch (err) {
    return jsonResponse_({
      ok: false,
      status: 'ERROR',
      message: err && err.message ? err.message : 'Internal server error.'
    });
  }
}
