/**
 * BALSONS EOS V2 — Live Google Sheets Handlers for Portals 01 (Gate), 02 (HR), and 04 (Store)
 * Uses atomic numbering from Sequences (00), ScriptLock concurrency safety, and immutable Audit trail.
 */
function findRowByKey_(sheet, keyColName, keyVal) {
  if (!sheet || sheet.getLastRow() < 2) return null;
  var values = sheet.getDataRange().getValues();
  var headers = values[0].map(String);
  var col = headers.indexOf(keyColName);
  if (col === -1) return null;
  for (var r = 1; r < values.length; r++) {
    if (String(values[r][col]) === String(keyVal)) {
      return { sheet: sheet, headers: headers, rowNum: r + 1, row: values[r], idx: function (n) { return headers.indexOf(n); } };
    }
  }
  return null;
}

function appendObjectRow_(sheet, obj) {
  var headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map(String);
  var row = headers.map(function (h) {
    var v = obj[h];
    return v === undefined || v === null ? '' : v;
  });
  sheet.appendRow(row);
}

/* ==================== PORTAL 02 · HR ==================== */
function handleGasHr_(action, payload, actor) {
  var ss = getSpreadsheet_('02');
  var fy = getCurrentFy_();
  var now = nowIso_();

  if (action === 'HR_SNAPSHOT') {
    var employees = sheetToObjects_(ss.getSheetByName('Employees')).map(function (e) {
      return {
        id: String(e.id || ''),
        fullName: String(e.fullName || ''),
        fatherName: String(e.fatherName || '—'),
        category: String(e.category || 'DAILY_WAGE_EMPLOYEE'),
        department: String(e.department || 'Operations'),
        designation: String(e.designation || ''),
        workArea: String(e.workArea || 'WFL'),
        phone: String(e.phone || ''),
        idProofLast4: String(e.idProofLast4 || ''),
        bankAccountLast4: String(e.bankLast4 || ''),
        bloodGroup: String(e.bloodGroup || 'O+'),
        joiningDate: String(e.joiningDate || now.slice(0, 10)),
        exitDate: e.exitDate ? String(e.exitDate) : undefined,
        status: String(e.status || 'ACTIVE'),
        inductionStatus: String(e.inductionStatus || 'PENDING'),
        activeCardRef: String(e.activeCardRef || ''),
        cardCount: 1,
        photoInitials: String(e.fullName || 'EM').split(/\s+/).map(function (p) { return p[0] || ''; }).join('').slice(0, 2).toUpperCase(),
        history: [],
        version: Number(e.version || 1),
        updatedAt: now
      };
    });
    var contractors = sheetToObjects_(ss.getSheetByName('Contractors')).map(function (c) {
      return {
        id: String(c.id || ''), crfRef: String(c.crfRef || ''), companyName: String(c.companyName || ''),
        contactPerson: String(c.contactPerson || ''), phone: String(c.phone || ''), workArea: String(c.workArea || ''),
        activeWorkers: Number(c.activeWorkers || 0), status: String(c.status || 'ACTIVE'), validTill: String(c.validTill || ''), version: 1
      };
    });
    var contractWorkers = sheetToObjects_(ss.getSheetByName('Labour')).map(function (w) {
      return {
        id: String(w.id || ''), contractorId: String(w.contractorId || ''), contractorName: String(w.contractorId || ''),
        fullName: String(w.fullName || ''), phone: String(w.phone || ''), idProofLast4: String(w.idProofLast4 || ''),
        workArea: String(w.workArea || ''), skill: String(w.skill || ''), inductionStatus: String(w.inductionStatus || 'PENDING'),
        status: String(w.status || 'ACTIVE'), joinedAt: String(w.joinedAt || ''), version: 1
      };
    });
    var cards = sheetToObjects_(ss.getSheetByName('CardIssues')).map(function (c) {
      return {
        idcId: String(c.idcId || ''), employeeId: String(c.employeeId || ''), employeeName: String(c.employeeId || ''),
        cardRef: String(c.cardRef || ''), reason: String(c.reason || 'INITIAL_ISSUE'), issuedAt: String(c.issuedAt || now),
        issuedBy: String(c.issuedBy || ''), printCount: Number(c.printCount || 0), status: String(c.status || 'ACTIVE')
      };
    });
    var qualifications = sheetToObjects_(ss.getSheetByName('Qualifications')).map(function (q) {
      return {
        id: String(q.id || ''), employeeId: String(q.employeeId || ''), employeeName: String(q.employeeId || ''),
        title: String(q.title || ''), issuer: String(q.issuer || ''), validTill: String(q.validTill || ''), status: String(q.status || 'VALID')
      };
    });
    var leaves = sheetToObjects_(ss.getSheetByName('Leave')).map(function (l) {
      return {
        id: String(l.id || ''), employeeId: String(l.employeeId || ''), employeeName: String(l.employeeId || ''),
        fromDate: String(l.fromDate || ''), toDate: String(l.toDate || ''), days: Number(l.days || 1),
        reason: String(l.reason || ''), status: String(l.status || 'PENDING_APPROVAL'), requestedAt: String(l.requestedAt || now)
      };
    });
    var transfers = sheetToObjects_(ss.getSheetByName('Transfers')).map(function (t) {
      return {
        id: String(t.id || ''), employeeId: String(t.employeeId || ''), employeeName: String(t.employeeId || ''),
        fromCategory: String(t.fromCategory || ''), toCategory: String(t.toCategory || ''),
        fromDepartment: String(t.fromDept || ''), toDepartment: String(t.toDept || ''),
        fromWorkArea: String(t.fromArea || ''), toWorkArea: String(t.toArea || ''),
        fromDesignation: '', toDesignation: '', effectiveDate: String(t.effectiveDate || ''),
        reason: String(t.reason || ''), status: 'APPROVED', createdBy: '', createdAt: now
      };
    });
    var clearances = sheetToObjects_(ss.getSheetByName('Clearances')).map(function (c) {
      var items = { storeToolsReturned: false, idCardSurrendered: false, attendanceVerified: false, advanceRecoveryChecked: false };
      try { if (c.itemsJson) items = JSON.parse(String(c.itemsJson)); } catch (e) {}
      return {
        id: String(c.id || ''), employeeId: String(c.employeeId || ''), employeeName: String(c.employeeId || ''),
        exitRef: c.exitRef ? String(c.exitRef) : undefined, items: items, reason: String(c.reason || ''),
        status: String(c.status || 'PENDING_APPROVAL'), createdAt: now, finalizedAt: c.finalizedAt ? String(c.finalizedAt) : undefined
      };
    });
    return {
      ok: true, status: 'OK', message: 'Live HR snapshot loaded.',
      data: {
        activeFy: fy, employees: employees, contractors: contractors, contractWorkers: contractWorkers,
        onboarding: [], transfers: transfers, clearances: clearances, cards: cards,
        qualifications: qualifications, leaves: leaves, documents: []
      }
    };
  }

  if (action === 'HR_EMP_CREATE') {
    var fullName = String(payload.fullName || '').trim();
    var phone = String(payload.phone || '').trim();
    var idProofLast4 = String(payload.idProofLast4 || '').trim();
    if (!fullName || !phone || !/^\d{4}$/.test(idProofLast4)) {
      return { ok: false, status: 'ERROR', message: 'Full name, mobile number, and last 4 digits of ID proof are required.' };
    }
    var existing = sheetToObjects_(ss.getSheetByName('Employees'));
    for (var i = 0; i < existing.length; i++) {
      if (String(existing[i].phone) === phone || (String(existing[i].fullName).toLowerCase() === fullName.toLowerCase() && String(existing[i].idProofLast4) === idProofLast4)) {
        return { ok: false, status: 'CONFLICT', message: 'Possible duplicate identity detected: ' + existing[i].id + ' (' + existing[i].fullName + ').' };
      }
    }
    var empAlloc = nextOfficialIdInternal_('EMP', null, actor);
    var idcAlloc = nextOfficialIdInternal_('IDC', null, actor);
    var cardRef = empAlloc.id + '-C01';
    appendObjectRow_(ss.getSheetByName('Employees'), {
      id: empAlloc.id, fullName: fullName, fatherName: String(payload.fatherName || '—'),
      category: String(payload.category || 'DAILY_WAGE_EMPLOYEE'), department: String(payload.department || 'Operations'),
      designation: String(payload.designation || 'Helper'), workArea: String(payload.workArea || 'WFL'),
      phone: "'" + phone, idProofLast4: "'" + idProofLast4, bankLast4: payload.bankAccountLast4 ? ("'" + payload.bankAccountLast4) : '',
      bloodGroup: String(payload.bloodGroup || 'O+'), joiningDate: now.slice(0, 10), exitDate: '',
      status: 'ACTIVE', inductionStatus: 'PENDING', activeCardRef: cardRef, version: 1
    });
    appendObjectRow_(ss.getSheetByName('CardIssues'), {
      idcId: idcAlloc.id, employeeId: empAlloc.id, cardRef: cardRef, reason: 'INITIAL_ISSUE',
      issuedAt: now, issuedBy: actor.loginId, printCount: 0, status: 'ACTIVE'
    });
    appendObjectRow_(ss.getSheetByName('EmploymentHistory'), { empId: empAlloc.id, date: now.slice(0, 10), event: 'JOINED', note: 'Issued ' + empAlloc.id + ' / ' + cardRef, actor: actor.loginId });
    appendAudit_(actor, '02', 'HR_EMP_CREATE', empAlloc.id, 'LOW', 'SUCCESS', 'Registered ' + fullName + ' (' + empAlloc.id + ')');
    return { ok: true, status: 'OK', message: 'Employee registered: ' + empAlloc.id + ' (' + cardRef + ').', reference: empAlloc.id };
  }

  if (action === 'HR_CON_CREATE') {
    var conAlloc = nextOfficialIdInternal_('CON', null, actor);
    var crfAlloc = nextOfficialIdInternal_('CRF', fy, actor);
    appendObjectRow_(ss.getSheetByName('Contractors'), {
      id: conAlloc.id, crfRef: crfAlloc.id, companyName: String(payload.companyName || ''),
      contactPerson: String(payload.contactPerson || ''), phone: "'" + String(payload.phone || ''),
      workArea: String(payload.workArea || 'WFL'), activeWorkers: 0, status: 'ACTIVE', validTill: String(payload.validTill || '2027-03-31')
    });
    appendAudit_(actor, '02', 'HR_CON_CREATE', conAlloc.id, 'LOW', 'SUCCESS', 'Registered contractor ' + payload.companyName);
    return { ok: true, status: 'OK', message: 'Contractor registered: ' + conAlloc.id + ' (' + crfAlloc.id + ').', reference: conAlloc.id };
  }

  if (action === 'HR_CW_CREATE') {
    var cwAlloc = nextOfficialIdInternal_('CW', null, actor);
    appendObjectRow_(ss.getSheetByName('Labour'), {
      id: cwAlloc.id, contractorId: String(payload.contractorId || ''), fullName: String(payload.fullName || ''),
      phone: "'" + String(payload.phone || ''), idProofLast4: "'" + String(payload.idProofLast4 || ''),
      workArea: String(payload.workArea || 'WFL'), skill: String(payload.skill || 'Helper'),
      inductionStatus: 'PENDING', status: 'ACTIVE', joinedAt: now.slice(0, 10)
    });
    appendAudit_(actor, '02', 'HR_CW_CREATE', cwAlloc.id, 'LOW', 'SUCCESS', 'Registered contract worker ' + payload.fullName);
    return { ok: true, status: 'OK', message: 'Contract worker registered: ' + cwAlloc.id + '.', reference: cwAlloc.id };
  }

  if (action === 'HR_QLF_CREATE') {
    var qlfAlloc = nextOfficialIdInternal_('QLF', null, actor);
    appendObjectRow_(ss.getSheetByName('Qualifications'), {
      id: qlfAlloc.id, employeeId: String(payload.employeeId || ''), title: String(payload.title || ''),
      issuer: String(payload.issuer || ''), validTill: String(payload.validTill || ''), status: 'VALID'
    });
    appendAudit_(actor, '02', 'HR_QLF_CREATE', qlfAlloc.id, 'LOW', 'SUCCESS', 'Added qualification ' + payload.title);
    return { ok: true, status: 'OK', message: 'Saved qualification ' + qlfAlloc.id + '.', reference: qlfAlloc.id };
  }

  if (action === 'HR_LEAVE_CREATE') {
    var lvAlloc = nextOfficialIdInternal_('LV', fy, actor);
    var days = Math.max(1, Math.round((new Date(payload.toDate).getTime() - new Date(payload.fromDate).getTime()) / 86400000) + 1);
    appendObjectRow_(ss.getSheetByName('Leave'), {
      id: lvAlloc.id, employeeId: String(payload.employeeId || ''), fromDate: String(payload.fromDate || ''),
      toDate: String(payload.toDate || ''), days: days, reason: String(payload.reason || ''), status: 'PENDING_APPROVAL', requestedAt: now
    });
    appendAudit_(actor, '02', 'HR_LEAVE_CREATE', lvAlloc.id, 'LOW', 'SUCCESS', 'Leave requested ' + lvAlloc.id);
    return { ok: true, status: 'OK', message: 'Leave submitted: ' + lvAlloc.id + '.', reference: lvAlloc.id };
  }

  if (action === 'HR_LEAVE_DECIDE') {
    var foundLv = findRowByKey_(ss.getSheetByName('Leave'), 'id', payload.id);
    if (!foundLv) return { ok: false, status: 'ERROR', message: 'Leave record not found.' };
    foundLv.sheet.getRange(foundLv.rowNum, foundLv.idx('status') + 1).setValue(String(payload.decision || 'APPROVED'));
    appendAudit_(actor, '02', 'HR_LEAVE_DECIDE', String(payload.id), 'MEDIUM', 'SUCCESS', 'Leave marked ' + payload.decision);
    return { ok: true, status: 'OK', message: 'Leave ' + payload.id + ' marked ' + payload.decision + '.' };
  }

  if (action === 'HR_EMP_TRANSFER') {
    var foundEmp = findRowByKey_(ss.getSheetByName('Employees'), 'id', payload.employeeId);
    if (!foundEmp) return { ok: false, status: 'ERROR', message: 'Employee not found.' };
    var trfAlloc = nextOfficialIdInternal_('TRF', fy, actor);
    appendObjectRow_(ss.getSheetByName('Transfers'), {
      id: trfAlloc.id, employeeId: String(payload.employeeId),
      fromCategory: String(foundEmp.row[foundEmp.idx('category')]), toCategory: String(payload.toCategory),
      fromDept: String(foundEmp.row[foundEmp.idx('department')]), toDept: String(payload.toDepartment),
      fromArea: String(foundEmp.row[foundEmp.idx('workArea')]), toArea: String(payload.toWorkArea),
      effectiveDate: String(payload.effectiveDate || now.slice(0, 10)), reason: String(payload.reason || '')
    });
    foundEmp.sheet.getRange(foundEmp.rowNum, foundEmp.idx('category') + 1).setValue(String(payload.toCategory));
    foundEmp.sheet.getRange(foundEmp.rowNum, foundEmp.idx('department') + 1).setValue(String(payload.toDepartment));
    foundEmp.sheet.getRange(foundEmp.rowNum, foundEmp.idx('workArea') + 1).setValue(String(payload.toWorkArea));
    foundEmp.sheet.getRange(foundEmp.rowNum, foundEmp.idx('designation') + 1).setValue(String(payload.toDesignation));
    foundEmp.sheet.getRange(foundEmp.rowNum, foundEmp.idx('version') + 1).setValue(Number(foundEmp.row[foundEmp.idx('version')] || 1) + 1);
    appendAudit_(actor, '02', 'HR_EMP_TRANSFER', trfAlloc.id, 'MEDIUM', 'SUCCESS', 'Transferred ' + payload.employeeId + ' (ID retained).');
    return { ok: true, status: 'OK', message: 'Transfer ' + trfAlloc.id + ' saved. Permanent ID retained.', reference: trfAlloc.id };
  }

  return { ok: false, status: 'ERROR', message: 'HR action not yet wired in live GAS: ' + action };
}

/* ==================== PORTAL 01 · GATE ==================== */
function handleGasGate_(action, payload, actor) {
  var ss = getSpreadsheet_('01');
  var fy = getCurrentFy_();
  var now = nowIso_();

  if (action === 'GATE_SNAPSHOT') {
    var movements = sheetToObjects_(ss.getSheetByName('Movements')).reverse().map(function (m) {
      return {
        id: String(m.id || ''), personId: String(m.personId || ''), personName: String(m.personName || ''),
        personType: String(m.personType || 'EMPLOYEE'), direction: String(m.direction || 'IN'),
        clearanceStatus: String(m.clearanceStatus || 'CLEARED'), eventTime: String(m.eventTime || now),
        operator: String(m.operator || ''), remarks: String(m.remarks || '')
      };
    });
    var visitors = sheetToObjects_(ss.getSheetByName('Visits')).reverse().map(function (v) {
      return {
        id: String(v.id || ''), passRef: String(v.passRef || ''), fullName: String(v.fullName || ''),
        company: String(v.company || ''), phone: String(v.phone || ''), hostDept: String(v.hostDept || ''),
        purpose: String(v.purpose || ''), status: String(v.status || 'IN'), inTime: String(v.inTime || now),
        outTime: v.outTime ? String(v.outTime) : undefined
      };
    });
    var vehicles = sheetToObjects_(ss.getSheetByName('Vehicles')).reverse().map(function (v) {
      return {
        vehId: String(v.vehId || ''), vehicleNo: String(v.vehicleNo || ''), drvId: String(v.drvId || ''),
        driverName: String(v.driverName || ''), passRef: String(v.passRef || ''), purpose: String(v.purpose || ''),
        status: String(v.status || 'IN'), inTime: String(v.inTime || now), outTime: v.outTime ? String(v.outTime) : undefined
      };
    });
    var materials = sheetToObjects_(ss.getSheetByName('Materials')).reverse().map(function (m) {
      return {
        id: String(m.id || ''), type: String(m.type || 'MIN'), partyOrDept: String(m.partyOrDept || ''),
        itemSummary: String(m.itemSummary || ''), quantity: String(m.quantity || ''), referenceDoc: String(m.referenceDoc || ''),
        fy: String(m.fy || fy), dueDate: m.dueDate ? String(m.dueDate) : undefined, status: String(m.status || 'OPEN'),
        createdAt: now, closedAt: m.closedAt ? String(m.closedAt) : undefined
      };
    });
    var passes = sheetToObjects_(ss.getSheetByName('Passes')).reverse().map(function (p) {
      return {
        id: String(p.id || ''), type: String(p.type || 'VP'), holderId: String(p.holderId || ''),
        holderName: String(p.holderName || ''), validTill: String(p.validTill || ''), status: String(p.status || 'IN'),
        createdAt: String(p.createdAt || now)
      };
    });
    return {
      ok: true, status: 'OK', message: 'Live Gate snapshot loaded.',
      data: {
        activeFy: fy, movements: movements, visitors: visitors, vehicles: vehicles, materials: materials, passes: passes,
        offline: { isOffline: false, interruptionStartedAt: null, pending: [], manualFallbackRequired: false, maxMinutes: 15, maxRecords: 50 },
        musterCountIn: movements.filter(function (m) { return m.direction === 'IN' && m.clearanceStatus === 'CLEARED'; }).length,
        overdueRgpCount: materials.filter(function (m) { return m.type === 'RGP' && m.status === 'OVERDUE'; }).length,
        blockedTodayCount: movements.filter(function (m) { return m.clearanceStatus === 'BLOCKED' || m.clearanceStatus === 'PENDING CLEARANCE'; }).length
      }
    };
  }

  if (action === 'GATE_MOVEMENT') {
    var personId = String(payload.personId || '').trim().toUpperCase();
    var direction = payload.direction === 'OUT' ? 'OUT' : 'IN';
    var gem = nextOfficialIdInternal_('GEM', fy, actor);
    // Live HR→Gate verification from PROD-02-HR
    var hrSs = getSpreadsheet_('02');
    var empMatch = findRowByKey_(hrSs.getSheetByName('Employees'), 'id', personId);
    var cwMatch = empMatch ? null : findRowByKey_(hrSs.getSheetByName('Labour'), 'id', personId);
    var personName = personId;
    var clearanceStatus = 'BLOCKED';
    var remarks = 'Unknown identity — rejected at Gate';
    var personType = cwMatch ? 'CONTRACT_WORKER' : 'EMPLOYEE';
    if (empMatch) {
      personName = String(empMatch.row[empMatch.idx('fullName')]);
      var est = String(empMatch.row[empMatch.idx('status')]);
      var ind = String(empMatch.row[empMatch.idx('inductionStatus')]);
      if (est !== 'ACTIVE') { clearanceStatus = 'BLOCKED'; remarks = 'Inactive/Exited identity (' + est + ')'; }
      else if (ind !== 'CLEARED') { clearanceStatus = 'PENDING CLEARANCE'; remarks = 'Safety induction ' + ind; }
      else { clearanceStatus = 'CLEARED'; remarks = 'Active HR identity & Safety induction verified'; }
    } else if (cwMatch) {
      personName = String(cwMatch.row[cwMatch.idx('fullName')]);
      var wst = String(cwMatch.row[cwMatch.idx('status')]);
      var wind = String(cwMatch.row[cwMatch.idx('inductionStatus')]);
      if (wst !== 'ACTIVE') { clearanceStatus = 'BLOCKED'; remarks = 'Inactive CW (' + wst + ')'; }
      else if (wind !== 'CLEARED') { clearanceStatus = 'PENDING CLEARANCE'; remarks = 'Safety induction ' + wind; }
      else { clearanceStatus = 'CLEARED'; remarks = 'Active CW & Safety induction verified'; }
    }
    if (direction === 'OUT') { clearanceStatus = 'CLEARED'; remarks = 'Exit recorded (egress unimpeded)'; }

    appendObjectRow_(ss.getSheetByName('Movements'), {
      id: gem.id, personId: personId, personName: personName, personType: personType,
      direction: direction, clearanceStatus: clearanceStatus, eventTime: now, operator: actor.loginId, remarks: remarks
    });
    appendAudit_(actor, '01', 'GATE_MOVEMENT', gem.id, clearanceStatus === 'CLEARED' ? 'LOW' : 'HIGH',
      clearanceStatus === 'CLEARED' ? 'SUCCESS' : 'DENIED', gem.id + ' ' + personId + ' ' + direction + ' (' + clearanceStatus + ')');
    if (direction === 'IN' && clearanceStatus !== 'CLEARED') {
      return { ok: false, status: 'DENIED', message: gem.id + ' logged as ' + clearanceStatus + ': ' + remarks, reference: gem.id };
    }
    return { ok: true, status: 'OK', message: gem.id + ' confirmed: ' + personName + ' marked ' + direction + '.', reference: gem.id };
  }

  if (action === 'GATE_VISITOR_IN') {
    var vis = nextOfficialIdInternal_('VIS', null, actor);
    var vp = nextOfficialIdInternal_('VP', fy, actor);
    appendObjectRow_(ss.getSheetByName('Visits'), {
      id: vis.id, passRef: vp.id, fullName: String(payload.fullName || ''), company: String(payload.company || ''),
      phone: "'" + String(payload.phone || ''), hostDept: String(payload.hostDept || ''), purpose: String(payload.purpose || ''),
      status: 'IN', inTime: now, outTime: ''
    });
    appendObjectRow_(ss.getSheetByName('Passes'), { id: vp.id, type: 'VP', holderId: vis.id, holderName: String(payload.fullName || ''), validTill: now.slice(0, 10), status: 'IN', createdAt: now });
    return { ok: true, status: 'OK', message: 'Visitor checked in: ' + vis.id + ' (' + vp.id + ').', reference: vp.id };
  }

  if (action === 'GATE_VISITOR_OUT') {
    var foundV = findRowByKey_(ss.getSheetByName('Visits'), 'id', payload.id);
    if (!foundV) return { ok: false, status: 'ERROR', message: 'Visitor not found.' };
    foundV.sheet.getRange(foundV.rowNum, foundV.idx('status') + 1).setValue('OUT');
    foundV.sheet.getRange(foundV.rowNum, foundV.idx('outTime') + 1).setValue(now);
    return { ok: true, status: 'OK', message: 'Visitor checked OUT.' };
  }

  if (action === 'GATE_VEHICLE_IN') {
    var veh = nextOfficialIdInternal_('VEH', null, actor);
    var drv = nextOfficialIdInternal_('DRV', null, actor);
    var vgp = nextOfficialIdInternal_('VGP', fy, actor);
    appendObjectRow_(ss.getSheetByName('Vehicles'), {
      vehId: veh.id, vehicleNo: String(payload.vehicleNo || '').toUpperCase(), drvId: drv.id,
      driverName: String(payload.driverName || ''), passRef: vgp.id, purpose: String(payload.purpose || ''),
      status: 'IN', inTime: now, outTime: ''
    });
    appendObjectRow_(ss.getSheetByName('Passes'), { id: vgp.id, type: 'VGP', holderId: veh.id, holderName: String(payload.vehicleNo || '').toUpperCase(), validTill: now.slice(0, 10), status: 'IN', createdAt: now });
    return { ok: true, status: 'OK', message: 'Vehicle entered: ' + vgp.id + '.', reference: vgp.id };
  }

  if (action === 'GATE_VEHICLE_OUT') {
    var foundVeh = findRowByKey_(ss.getSheetByName('Vehicles'), 'vehId', payload.vehId);
    if (!foundVeh) return { ok: false, status: 'ERROR', message: 'Vehicle not found.' };
    foundVeh.sheet.getRange(foundVeh.rowNum, foundVeh.idx('status') + 1).setValue('OUT');
    foundVeh.sheet.getRange(foundVeh.rowNum, foundVeh.idx('outTime') + 1).setValue(now);
    return { ok: true, status: 'OK', message: 'Vehicle checked OUT.' };
  }

  if (action === 'GATE_MATERIAL_CREATE') {
    var mType = String(payload.type || 'MIN').toUpperCase();
    var mat = nextOfficialIdInternal_(mType, fy, actor);
    appendObjectRow_(ss.getSheetByName('Materials'), {
      id: mat.id, type: mType, partyOrDept: String(payload.partyOrDept || ''), itemSummary: String(payload.itemSummary || ''),
      quantity: String(payload.quantity || '1'), referenceDoc: String(payload.referenceDoc || ''), fy: fy,
      dueDate: mType === 'RGP' ? String(payload.dueDate || '') : '', status: (mType === 'RGP' || mType === 'GTM') ? 'OPEN' : 'CLEARED', closedAt: ''
    });
    return { ok: true, status: 'OK', message: 'Recorded ' + mType + ' ' + mat.id + '.', reference: mat.id };
  }

  if (action === 'GATE_RGP_CLOSE') {
    var foundM = findRowByKey_(ss.getSheetByName('Materials'), 'id', payload.id);
    if (!foundM) return { ok: false, status: 'ERROR', message: 'Pass not found.' };
    foundM.sheet.getRange(foundM.rowNum, foundM.idx('status') + 1).setValue('CLOSED');
    foundM.sheet.getRange(foundM.rowNum, foundM.idx('closedAt') + 1).setValue(now);
    return { ok: true, status: 'OK', message: 'Closed ' + payload.id + ' against original reference.' };
  }

  return { ok: false, status: 'ERROR', message: 'Gate action not supported in live GAS: ' + action };
}

/* ==================== PORTAL 04 · STORE ==================== */
function handleGasStore_(action, payload, actor) {
  var ss = getSpreadsheet_('04');
  var fy = getCurrentFy_();
  var now = nowIso_();
  var cats = ['LF', 'PT', 'MT', 'HF', 'CC', 'ELE', 'SF', 'HT'];
  var labels = { LF: 'Lifting Gear', PT: 'Power Tools', MT: 'Measuring Tools', HF: 'Hydraulic & Force', CC: 'Chains & Clamps', ELE: 'Electrical Tools', SF: 'Safety Equipment', HT: 'Hand Tools' };

  if (action === 'STORE_SNAPSHOT') {
    var tools = sheetToObjects_(ss.getSheetByName('Tools')).map(function (t) {
      return {
        id: String(t.id || ''), eqpRef: String(t.eqpRef || ''), category: String(t.category || 'HT'),
        name: String(t.name || ''), location: String(t.location || ''), status: String(t.status || 'AVAILABLE'),
        issuedTo: t.issuedTo ? String(t.issuedTo) : undefined, workOrder: t.workOrder ? String(t.workOrder) : undefined,
        calibrationDue: t.calibrationDue ? String(t.calibrationDue) : undefined, version: Number(t.version || 1)
      };
    });
    var items = sheetToObjects_(ss.getSheetByName('Items')).map(function (i) {
      return {
        id: String(i.id || ''), kind: String(i.kind || 'ITM'), name: String(i.name || ''), unit: String(i.unit || 'NOS'),
        location: String(i.location || ''), available: Number(i.available || 0), reserved: Number(i.reserved || 0),
        issued: Number(i.issued || 0), damaged: Number(i.damaged || 0), unitRateInr: Number(i.unitRateInr || 0),
        reorderLevel: 0, version: Number(i.version || 1)
      };
    });
    var txns = sheetToObjects_(ss.getSheetByName('StockMovements')).reverse().map(function (t) {
      return {
        id: String(t.id || ''), type: String(t.type || 'MIS'), itemOrToolId: String(t.itemOrToolId || ''),
        itemName: String(t.itemOrToolId || ''), quantity: Number(t.quantity || 1), recipientOrVendor: String(t.recipient || ''),
        referenceDoc: String(t.referenceDoc || ''), status: String(t.status || 'COMPLETED'),
        createdAt: String(t.createdAt || now), createdBy: String(t.createdBy || '')
      };
    });
    var categoryCounts = cats.map(function (code) {
      var sub = tools.filter(function (t) { return t.category === code; });
      return {
        code: code, label: labels[code], total: sub.length,
        available: sub.filter(function (t) { return t.status === 'AVAILABLE'; }).length,
        issued: sub.filter(function (t) { return t.status === 'ISSUED' || t.status === 'ALLOCATED'; }).length,
        damaged: sub.filter(function (t) { return t.status === 'DAMAGED' || t.status === 'MISSING' || t.status === 'CALIBRATION_DUE'; }).length
      };
    });
    return { ok: true, status: 'OK', message: 'Live Store snapshot loaded.', data: { activeFy: fy, tools: tools, items: items, transactions: txns, categoryCounts: categoryCounts } };
  }

  if (action === 'STORE_TOOL_ACTION') {
    var foundT = findRowByKey_(ss.getSheetByName('Tools'), 'id', payload.toolId);
    if (!foundT) return { ok: false, status: 'ERROR', message: 'Tool not found in live Store sheet.' };
    var tType = String(payload.type || 'TIS').toUpperCase();
    var newStatus = tType === 'TIS' ? 'ISSUED' : tType === 'TAL' ? 'ALLOCATED' : tType === 'DMG' ? 'DAMAGED' : tType === 'MTR' ? 'MISSING' : 'AVAILABLE';
    var txn = nextOfficialIdInternal_(tType, fy, actor);
    foundT.sheet.getRange(foundT.rowNum, foundT.idx('status') + 1).setValue(newStatus);
    foundT.sheet.getRange(foundT.rowNum, foundT.idx('issuedTo') + 1).setValue((tType === 'TIS' || tType === 'TAL') ? String(payload.recipient || '') : '');
    foundT.sheet.getRange(foundT.rowNum, foundT.idx('workOrder') + 1).setValue((tType === 'TIS' || tType === 'TAL') ? String(payload.referenceDoc || '') : '');
    foundT.sheet.getRange(foundT.rowNum, foundT.idx('version') + 1).setValue(Number(foundT.row[foundT.idx('version')] || 1) + 1);
    appendObjectRow_(ss.getSheetByName('StockMovements'), {
      id: txn.id, type: tType, itemOrToolId: String(payload.toolId), quantity: 1,
      recipient: String(payload.recipient || ''), referenceDoc: String(payload.referenceDoc || ''),
      status: (tType === 'TIS' || tType === 'TAL') ? 'OPEN' : 'COMPLETED', createdAt: now, createdBy: actor.loginId
    });
    return { ok: true, status: 'OK', message: txn.id + ': ' + payload.toolId + ' → ' + newStatus, reference: txn.id };
  }

  if (action === 'STORE_ITEM_ACTION') {
    var foundI = findRowByKey_(ss.getSheetByName('Items'), 'id', payload.itemId);
    if (!foundI) return { ok: false, status: 'ERROR', message: 'Item not found in live Store sheet.' };
    var iType = String(payload.type || 'MIS').toUpperCase();
    var qty = Number(payload.quantity || 0);
    var avail = Number(foundI.row[foundI.idx('available')] || 0);
    var issued = Number(foundI.row[foundI.idx('issued')] || 0);
    var damaged = Number(foundI.row[foundI.idx('damaged')] || 0);
    if (iType === 'MIS') {
      if (qty > avail) return { ok: false, status: 'CONFLICT', message: 'Insufficient available stock (' + avail + ').' };
      avail -= qty; issued += qty;
    } else if (iType === 'GRN') { avail += qty; }
    else if (iType === 'MRT') { issued = Math.max(0, issued - qty); avail += qty; }
    else if (iType === 'SAJ') { avail = Math.max(0, avail - qty); damaged += qty; }
    var itxn = nextOfficialIdInternal_(iType, fy, actor);
    foundI.sheet.getRange(foundI.rowNum, foundI.idx('available') + 1).setValue(avail);
    foundI.sheet.getRange(foundI.rowNum, foundI.idx('issued') + 1).setValue(issued);
    foundI.sheet.getRange(foundI.rowNum, foundI.idx('damaged') + 1).setValue(damaged);
    foundI.sheet.getRange(foundI.rowNum, foundI.idx('version') + 1).setValue(Number(foundI.row[foundI.idx('version')] || 1) + 1);
    appendObjectRow_(ss.getSheetByName('StockMovements'), {
      id: itxn.id, type: iType, itemOrToolId: String(payload.itemId), quantity: qty,
      recipient: String(payload.recipient || ''), referenceDoc: String(payload.referenceDoc || ''),
      status: 'COMPLETED', createdAt: now, createdBy: actor.loginId
    });
    return { ok: true, status: 'OK', message: itxn.id + ': posted ' + iType + ' qty ' + qty, reference: itxn.id };
  }

  return { ok: false, status: 'ERROR', message: 'Store action not supported in live GAS: ' + action };
}
