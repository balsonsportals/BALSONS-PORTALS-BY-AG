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
}
