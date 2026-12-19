/**
 * BALSONS EOS V2 — Portal 00 Schema Bootstrap
 * Run setupPortal00Workspace() once on an EMPTY isolated TEST spreadsheet.
 * NEVER run against existing V1 production spreadsheets.
 */
function setupPortal00Workspace() {
  var ss = getSpreadsheet_('00');
  var schemas = {
    Users: ['id', 'loginId', 'fullName', 'email', 'role', 'portal', 'status', 'pinHash', 'pinSalt', 'failedAttempts', 'lockedUntil', 'version', 'updatedAt'],
    Sessions: ['sessionId', 'userId', 'loginId', 'portal', 'deviceLabel', 'createdAt', 'lastSeenAt', 'active', 'revokedReason', 'expiresAt'],
    Sequences: ['portal', 'code', 'scope', 'fy', 'lastSerial', 'lastIssuedId', 'updatedAt'],
    EmergencyLocks: ['lockId', 'scope', 'target', 'reason', 'status', 'createdBy', 'createdAt', 'releasedBy', 'releasedAt'],
    Approvals: ['id', 'portal', 'type', 'recordRef', 'summary', 'requestedBy', 'requestedAt', 'status', 'note', 'version'],
    Events: ['eventId', 'sourcePortal', 'destPortal', 'recordRef', 'payloadJson', 'status', 'attempts', 'lastError', 'createdAt'],
    Audit: ['auditId', 'timestamp', 'actorId', 'actorLogin', 'portal', 'action', 'targetRef', 'severity', 'outcome', 'summary'],
    Exceptions: ['id', 'title', 'severity', 'portal', 'category', 'recordRef', 'owner', 'status', 'nextAction', 'resolutionNote'],
    Backups: ['backupId', 'createdAt', 'createdBy', 'status', 'note'],
    Releases: ['releaseId', 'version', 'environment', 'deployedAt', 'approvedBy']
  };

  Object.keys(schemas).forEach(function (tabName) {
    var sheet = ss.getSheetByName(tabName) || ss.insertSheet(tabName);
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(schemas[tabName]);
      sheet.setFrozenRows(1);
    }
  });

  // Seed initial Central Admin ONLY if Users tab has no data rows
  var usersSheet = ss.getSheetByName('Users');
  if (usersSheet.getLastRow() === 1) {
    var props = PropertiesService.getScriptProperties();
    var initialPin = props.getProperty('INITIAL_ADMIN_PIN') || '123456';
    var salt = Utilities.getUuid().replace(/-/g, '').slice(0, 32);
    var hash = hashPin_(initialPin, salt);
    usersSheet.appendRow([
      EOS_CFG.ADMIN_INTERNAL_ID,
      EOS_CFG.ADMIN_LOGIN_ID,
      'Central Administrator',
      EOS_CFG.ADMIN_EMAIL,
      'CENTRAL_ADMIN',
      'ALL',
      'ACTIVE',
      hash,
      salt,
      0,
      '',
      1,
      nowIso_()
    ]);
  }

  // Seed starter Sequences for Portal 00 ONLY if Sequences tab is empty
  var seqSheet = ss.getSheetByName('Sequences');
  if (seqSheet.getLastRow() === 1) {
    var fy = getCurrentFy_();
    var starter = [
      ['00', 'USR', 'PERMANENT', '', 1, EOS_CFG.ADMIN_INTERNAL_ID],
      ['00', 'DEP', 'PERMANENT', '', 0, ''],
      ['00', 'DES', 'PERMANENT', '', 0, ''],
      ['00', 'AREA', 'PERMANENT', '', 0, ''],
      ['00', 'APR', 'ANNUAL', fy, 0, ''],
      ['00', 'CIR', 'ANNUAL', fy, 0, ''],
      ['00', 'SCR', 'ANNUAL', fy, 0, ''],
      ['00', 'EXC', 'ANNUAL', fy, 0, ''],
      ['00', 'REC', 'ANNUAL', fy, 0, '']
    ];
    starter.forEach(function (row) {
      seqSheet.appendRow(row.concat([nowIso_()]));
    });
  }

  Logger.log('Portal 00 TEST workspace initialized successfully.');
}
