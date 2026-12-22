/**
 * BALSONS EOS V2 — Complete Schema Bootstrap for ALL 8 Portals (00–07)
 * Run setupAllPortalsWorkspaces() once after adding SHEET_ID_PORTAL_00..07 to Script Properties.
 * NEVER run against existing V1 production spreadsheets.
 */
function initSheetTabs_(portalCode, schemas) {
  var ss = getSpreadsheet_(portalCode);
  Object.keys(schemas).forEach(function (tabName) {
    var sheet = ss.getSheetByName(tabName) || ss.insertSheet(tabName);
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(schemas[tabName]);
      sheet.setFrozenRows(1);
    }
  });
}

function seedPortal00Defaults_() {
  var ss = getSpreadsheet_('00');

  // Seed initial Central Admin ONLY if Users tab has header row only
  var usersSheet = ss.getSheetByName('Users');
  if (usersSheet && usersSheet.getLastRow() === 1) {
    var props = PropertiesService.getScriptProperties();
    var initialPin = String(props.getProperty('INITIAL_ADMIN_PIN') || '').trim();
    if (!/^\d{6}$/.test(initialPin)) {
      throw new Error('Set a 6-digit INITIAL_ADMIN_PIN in Script Properties before seeding ADMIN.');
    }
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

  // Seed starter Sequences for Portal 00 ONLY if Sequences tab has header row only
  var seqSheet = ss.getSheetByName('Sequences');
  if (seqSheet && seqSheet.getLastRow() === 1) {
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
}

function setupPortal00Workspace() {
  initSheetTabs_('00', {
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
  });
  seedPortal00Defaults_();
}

function setupAllPortalsWorkspaces() {
  setupPortal00Workspace();

  initSheetTabs_('01', {
    Visits: ['id', 'passRef', 'fullName', 'company', 'phone', 'hostDept', 'purpose', 'status', 'inTime', 'outTime'],
    Movements: ['id', 'personId', 'personName', 'personType', 'direction', 'clearanceStatus', 'eventTime', 'operator', 'remarks'],
    CaptureReceipts: ['tempRef', 'personId', 'direction', 'capturedAt', 'operator', 'reconciledGemId'],
    Vehicles: ['vehId', 'vehicleNo', 'drvId', 'driverName', 'passRef', 'purpose', 'status', 'inTime', 'outTime'],
    Passes: ['id', 'type', 'holderId', 'holderName', 'validTill', 'status', 'createdAt'],
    Materials: ['id', 'type', 'partyOrDept', 'itemSummary', 'quantity', 'referenceDoc', 'fy', 'dueDate', 'status', 'closedAt']
  });

  initSheetTabs_('02', {
    Employees: ['id', 'fullName', 'fatherName', 'category', 'department', 'designation', 'workArea', 'phone', 'idProofLast4', 'bankLast4', 'bloodGroup', 'joiningDate', 'exitDate', 'status', 'inductionStatus', 'activeCardRef', 'version'],
    Contractors: ['id', 'crfRef', 'companyName', 'contactPerson', 'phone', 'workArea', 'activeWorkers', 'status', 'validTill'],
    Labour: ['id', 'contractorId', 'fullName', 'phone', 'idProofLast4', 'workArea', 'skill', 'inductionStatus', 'status', 'joinedAt'],
    EmploymentHistory: ['empId', 'date', 'event', 'note', 'actor'],
    Qualifications: ['id', 'employeeId', 'title', 'issuer', 'validTill', 'status'],
    Leave: ['id', 'employeeId', 'fromDate', 'toDate', 'days', 'reason', 'status', 'requestedAt'],
    CardIssues: ['idcId', 'employeeId', 'cardRef', 'reason', 'issuedAt', 'issuedBy', 'printCount', 'status'],
    Transfers: ['id', 'employeeId', 'fromCategory', 'toCategory', 'fromDept', 'toDept', 'fromArea', 'toArea', 'effectiveDate', 'reason'],
    Clearances: ['id', 'employeeId', 'exitRef', 'itemsJson', 'reason', 'status', 'finalizedAt']
  });

  initSheetTabs_('03', {
    Categories: ['code', 'label', 'shiftModel'],
    SalaryTerms: ['empId', 'effectiveDate', 'basic', 'da', 'hra', 'conveyance', 'special', 'approvedBy'],
    WageRates: ['empId', 'effectiveDate', 'dailyRate', 'otMultiplier', 'approvedBy'],
    Attendance: ['empId', 'workDate', 'shift', 'inTime', 'outTime', 'verifiedDays', 'status', 'verifiedBy'],
    Runs: ['runId', 'period', 'category', 'grossTotal', 'deductionTotal', 'netTotal', 'status', 'preparedBy', 'approvedBy'],
    Advances: ['advRef', 'empId', 'date', 'purpose', 'amountGiven', 'recoveredTotal', 'balance'],
    Recoveries: ['arvRef', 'advRef', 'runId', 'empId', 'amount'],
    Deductions: ['dedRef', 'runId', 'empId', 'type', 'amount'],
    Payments: ['payRef', 'runId', 'empId', 'bankRef', 'amount', 'paidAt'],
    SlipVersions: ['slipNo', 'runId', 'empId', 'revision', 'netPay', 'pdfRef']
  });

  initSheetTabs_('04', {
    Items: ['id', 'kind', 'name', 'unit', 'location', 'available', 'reserved', 'issued', 'damaged', 'unitRateInr', 'version'],
    Tools: ['id', 'eqpRef', 'category', 'name', 'location', 'status', 'issuedTo', 'workOrder', 'calibrationDue', 'version'],
    GRNs: ['id', 'poRef', 'itemId', 'quantity', 'receivedBy', 'receivedAt', 'status'],
    StockMovements: ['id', 'type', 'itemOrToolId', 'quantity', 'recipient', 'referenceDoc', 'status', 'createdAt', 'createdBy'],
    Challans: ['refNo', 'date', 'vehicle', 'expectedBackBy', 'itemsJson', 'totalSummary', 'status']
  });

  initSheetTabs_('05', {
    Vendors: ['id', 'name', 'address', 'gstin', 'category', 'rating'],
    Indents: ['id', 'dept', 'item', 'qty', 'unit', 'estTotal', 'status'],
    RFQs: ['id', 'indentRef', 'vendorId', 'sentAt', 'status'],
    Quotes: ['id', 'rfqRef', 'vendorId', 'rate', 'gstPct', 'freight', 'total'],
    Orders: ['poNo', 'poDate', 'revision', 'deliverBy', 'vendorId', 'itemsJson', 'grandTotal', 'status', 'approvedBy']
  });

  initSheetTabs_('06', {
    Areas: ['code', 'name', 'parent'],
    WorkOrders: ['woRef', 'customerWo', 'area', 'plannedPct', 'actualPct', 'status'],
    Deployments: ['id', 'area', 'shiftDate', 'manpower', 'equipment'],
    Downtime: ['id', 'type', 'area', 'equipment', 'hours', 'reason', 'status', 'date'],
    Handovers: ['id', 'shiftDate', 'openRestrictions', 'openBreakdowns', 'handoverNote']
  });

  initSheetTabs_('07', {
    JTRWFPermitRegister: ['jprId', 'issuerPermitNo', 'typeAsPrinted', 'area', 'workOrder', 'validTill', 'jtrwfStatus', 'copyAttached', 'lastVerified'],
    Inductions: ['id', 'personId', 'completedAt', 'validTill', 'status'],
    Incidents: ['id', 'type', 'severity', 'area', 'summary', 'owner', 'status', 'date'],
    Actions: ['id', 'incidentRef', 'actionText', 'owner', 'dueDate', 'status'],
    Certificates: ['id', 'equipmentId', 'certNo', 'validTill', 'status']
  });

  Logger.log('All 8 portal workspaces (00-07) initialized cleanly.');
}
