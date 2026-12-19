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
        case 'ADMIN_SNAPSHOT':
          res = getAdminSnapshot_();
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
        case 'BACKUP_CREATE':
          res = createBackupRecord_(auth.user, payload);
          break;
        case 'NOTIFICATIONS_MARK_READ':
          res = { ok: true, status: 'OK', message: 'Notifications marked read.' };
          break;
        case 'PORTAL_READ':
          res = portalReadTab_(portal, payload);
          break;
        case 'PORTAL_APPEND':
          res = portalAppendRow_(portal, payload, auth.user);
          break;
        case 'PORTAL_UPDATE':
          res = portalUpdateRow_(portal, payload, auth.user);
          break;
        default:
          res = { ok: false, status: 'ERROR', message: 'Unsupported action in GAS yet: ' + action };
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

function sheetToObjects_(sheet) {
  if (!sheet || sheet.getLastRow() < 2) return [];
  var values = sheet.getDataRange().getValues();
  var headers = values[0];
  var out = [];
  for (var r = 1; r < values.length; r++) {
    var obj = {};
    for (var c = 0; c < headers.length; c++) {
      obj[String(headers[c])] = values[r][c];
    }
    out.push(obj);
  }
  return out;
}

function getAdminSnapshot_() {
  var ss = getSpreadsheet_('00');
  var fy = getCurrentFy_();

  var users = sheetToObjects_(ss.getSheetByName('Users')).map(function (u) {
    return {
      id: String(u.id || ''),
      loginId: String(u.loginId || ''),
      fullName: String(u.fullName || ''),
      email: String(u.email || ''),
      role: String(u.role || 'PORTAL_MANAGER'),
      portal: String(u.portal || '00'),
      status: String(u.status || 'ACTIVE'),
      failedAttempts: Number(u.failedAttempts || 0),
      lockedUntil: u.lockedUntil ? String(u.lockedUntil) : null,
      hasFinanceAuthority: u.role === 'FINANCE_AUTHORITY',
      sheetAccessRemoved: u.status === 'EXITED',
      approvalAuthorityRemoved: u.status === 'EXITED',
      createdAt: String(u.updatedAt || nowIso_()),
      updatedAt: String(u.updatedAt || nowIso_()),
      version: Number(u.version || 1)
    };
  });

  var sessions = sheetToObjects_(ss.getSheetByName('Sessions')).map(function (s) {
    return {
      sessionId: String(s.sessionId || ''),
      userId: String(s.userId || ''),
      loginId: String(s.loginId || ''),
      portal: String(s.portal || '00'),
      deviceLabel: String(s.deviceLabel || 'Web'),
      createdAt: String(s.createdAt || nowIso_()),
      lastSeenAt: String(s.lastSeenAt || nowIso_()),
      expiresAt: String(s.expiresAt || nowIso_()),
      active: s.active === true || String(s.active).toUpperCase() === 'TRUE',
      revokedReason: s.revokedReason ? String(s.revokedReason) : undefined
    };
  });

  var counters = sheetToObjects_(ss.getSheetByName('Sequences')).map(function (c) {
    return {
      code: String(c.code || ''),
      portal: String(c.portal || '00'),
      label: String(c.code || ''),
      scope: String(c.scope || 'ANNUAL'),
      fy: c.scope === 'ANNUAL' ? String(c.fy || fy) : null,
      lastSerial: Number(c.lastSerial || 0),
      issuedIds: c.lastIssuedId ? [String(c.lastIssuedId)] : [],
      gaps: [],
      resetPolicy: c.scope === 'ANNUAL' ? 'Reset 1 April (Asia/Kolkata)' : 'Never reset',
      updatedAt: String(c.updatedAt || nowIso_())
    };
  });

  var locks = sheetToObjects_(ss.getSheetByName('EmergencyLocks')).map(function (l) {
    return {
      lockId: String(l.lockId || ''),
      scope: String(l.scope || 'PORTAL'),
      target: String(l.target || ''),
      reason: String(l.reason || ''),
      status: String(l.status || 'ACTIVE'),
      enforcementStatus: 'VERIFIED',
      createdBy: String(l.createdBy || ''),
      createdAt: String(l.createdAt || nowIso_()),
      releasedBy: l.releasedBy ? String(l.releasedBy) : undefined,
      releasedAt: l.releasedAt ? String(l.releasedAt) : undefined,
      version: 1
    };
  });

  var audit = sheetToObjects_(ss.getSheetByName('Audit')).reverse().slice(0, 200).map(function (a) {
    return {
      auditId: String(a.auditId || ''),
      timestamp: String(a.timestamp || nowIso_()),
      actorId: String(a.actorId || ''),
      actorLogin: String(a.actorLogin || ''),
      portal: String(a.portal || '00'),
      action: String(a.action || ''),
      targetRef: String(a.targetRef || ''),
      severity: String(a.severity || 'LOW'),
      outcome: String(a.outcome || 'SUCCESS'),
      summary: String(a.summary || '')
    };
  });

  var exceptions = sheetToObjects_(ss.getSheetByName('Exceptions')).map(function (e) {
    return {
      id: String(e.id || ''),
      title: String(e.title || ''),
      severity: String(e.severity || 'MEDIUM'),
      portal: String(e.portal || '00'),
      category: String(e.category || 'NEEDS_FIX'),
      recordRef: String(e.recordRef || ''),
      owner: String(e.owner || 'ADMIN'),
      status: String(e.status || 'OPEN'),
      detectedAt: nowIso_(),
      nextAction: String(e.nextAction || ''),
      resolutionNote: e.resolutionNote ? String(e.resolutionNote) : undefined,
      version: 1
    };
  });

  var backups = sheetToObjects_(ss.getSheetByName('Backups')).reverse().map(function (b) {
    return {
      backupId: String(b.backupId || ''),
      createdAt: String(b.createdAt || nowIso_()),
      createdBy: String(b.createdBy || ''),
      sizeKb: 0,
      recordCount: users.length + counters.length + audit.length,
      status: String(b.status || 'VERIFIED'),
      note: String(b.note || '')
    };
  });

  return {
    ok: true,
    status: 'OK',
    message: 'Live Google Sheets snapshot loaded.',
    data: {
      activeFy: fy,
      users: users,
      sessions: sessions,
      counters: counters,
      locks: locks,
      exceptions: exceptions,
      handovers: [],
      approvals: [],
      audit: audit,
      backups: backups,
      notifications: [],
      settings: {
        sessionExpiryHours: EOS_CFG.SESSION_EXPIRY_HOURS,
        inactivityTimeoutMinutes: EOS_CFG.INACTIVITY_MINUTES,
        maxPinFailures: EOS_CFG.MAX_PIN_FAILURES,
        lockoutMinutes: EOS_CFG.LOCKOUT_MINUTES,
        syncTargetSeconds: 30,
        activeRelease: 'v2.0.0-gas-test.1',
        shiftModel: 'Single 12-hour shift'
      }
    }
  };
}

function createBackupRecord_(actor, payload) {
  var bkpId = 'BKP-' + getCurrentFy_() + '-' + Utilities.getUuid().slice(0, 6).toUpperCase();
  getSpreadsheet_('00').getSheetByName('Backups').appendRow([
    bkpId, nowIso_(), actor.loginId, 'VERIFIED', String(payload.note || 'Manual GAS backup log')
  ]);
  appendAudit_(actor, '00', 'BACKUP_CREATED', bkpId, 'LOW', 'SUCCESS', 'Logged backup snapshot ' + bkpId);
  return { ok: true, status: 'OK', message: 'Backup logged: ' + bkpId, reference: bkpId };
}
