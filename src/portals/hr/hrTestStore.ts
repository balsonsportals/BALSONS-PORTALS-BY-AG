// Portal 02 · HR Complete Local TEST Store
// Supports ALL 13 approved Master Numbering Standard v1.0 codes:
// Permanent: EMP, CON, CW, IDC, QLF
// Annual: ERF, JF, AGR, CRF, LV, TRF, CLR, EXIT

import { getCurrentFinancialYear } from '../../config/constants';
import { formatOfficialId } from '../../config/numberingRegister';
import type { ApiResponse } from '../../types/eos';
import type {
  CardIssueRecord,
  ClearanceRecord,
  ContractorRecord,
  ContractWorkerRecord,
  EmployeeRecord,
  HrDocumentRecord,
  HrSnapshot,
  LeaveRecord,
  OnboardingRecord,
  QualificationRecord,
  TransferRecord,
} from './types';

const HR_STORAGE_KEY = 'balsons_eos_v2_hr_test_db_v2';

interface HrDatabase {
  employees: EmployeeRecord[];
  contractors: ContractorRecord[];
  contractWorkers: ContractWorkerRecord[];
  onboarding: OnboardingRecord[];
  transfers: TransferRecord[];
  clearances: ClearanceRecord[];
  cards: CardIssueRecord[];
  qualifications: QualificationRecord[];
  leaves: LeaveRecord[];
  documents: HrDocumentRecord[];
  counters: Record<string, number>;
}

function nowIso(): string {
  return new Date().toISOString();
}

function nextSerial(db: HrDatabase, code: string): number {
  const next = (db.counters[code] || 0) + 1;
  db.counters[code] = next;
  return next;
}

function logDoc(
  db: HrDatabase,
  doc: Omit<HrDocumentRecord, 'createdAt' | 'printCount' | 'revision'>,
  now: string,
): void {
  db.documents.unshift({ ...doc, createdAt: now, printCount: 0, revision: 1 });
}

function seedHrDb(): HrDatabase {
  const now = nowIso();
  const fy = getCurrentFinancialYear();
  return {
    counters: {
      EMP: 4,
      CON: 2,
      CW: 2,
      IDC: 4,
      QLF: 3,
      ERF: 3,
      JF: 3,
      AGR: 3,
      CRF: 2,
      LV: 1,
      TRF: 0,
      CLR: 1,
      EXIT: 1,
    },
    employees: [
      {
        id: 'BHLS-JUP-EMP-0001',
        fullName: 'Rajesh Kumar',
        fatherName: 'Mohan Kumar',
        category: 'MONTHLY_EMPLOYEE',
        department: 'Operations',
        designation: 'Forging Supervisor',
        workArea: 'WFL',
        phone: '9820111201',
        idProofLast4: '4821',
        bankAccountLast4: '9042',
        bloodGroup: 'O+',
        joiningDate: '2025-04-02',
        status: 'ACTIVE',
        inductionStatus: 'CLEARED',
        activeCardRef: 'BHLS-JUP-EMP-0001-C01',
        cardCount: 1,
        photoInitials: 'RK',
        history: [
          { date: '2025-04-02', event: 'JOINED', note: 'Initial onboarding (Monthly Employee)', actor: 'HR_MGR' },
          { date: '2025-04-02', event: 'CARD_ISSUED', note: 'Issued BHLS-JUP-EMP-0001-C01', actor: 'HR_MGR' },
        ],
        version: 1,
        updatedAt: now,
      },
      {
        id: 'BHLS-JUP-EMP-0002',
        fullName: 'Suresh Naik',
        fatherName: 'Ramesh Naik',
        category: 'DAILY_WAGE_EMPLOYEE',
        department: 'Operations',
        designation: 'Rigger Helper',
        workArea: 'MS-GAN',
        phone: '9820111202',
        idProofLast4: '7734',
        bankAccountLast4: '3310',
        bloodGroup: 'B+',
        joiningDate: '2026-01-15',
        status: 'ACTIVE',
        inductionStatus: 'CLEARED',
        activeCardRef: 'BHLS-JUP-EMP-0002-C01',
        cardCount: 1,
        photoInitials: 'SN',
        history: [{ date: '2026-01-15', event: 'JOINED', note: 'Initial onboarding (Daily Wage)', actor: 'HR_MGR' }],
        version: 1,
        updatedAt: now,
      },
      {
        id: 'BHLS-JUP-EMP-0003',
        fullName: 'Vikram Patil',
        fatherName: 'Shankar Patil',
        category: 'MONTHLY_EMPLOYEE',
        department: 'Store',
        designation: 'Tool Keeper',
        workArea: 'MS-FFA',
        phone: '9820111203',
        idProofLast4: '1905',
        bankAccountLast4: '6621',
        bloodGroup: 'A+',
        joiningDate: '2024-09-10',
        status: 'ACTIVE',
        inductionStatus: 'PENDING',
        activeCardRef: 'BHLS-JUP-EMP-0003-C01',
        cardCount: 1,
        photoInitials: 'VP',
        history: [{ date: '2024-09-10', event: 'JOINED', note: 'Assigned to Store & 264-tool master', actor: 'HR_MGR' }],
        version: 1,
        updatedAt: now,
      },
      {
        id: 'BHLS-JUP-EMP-0004',
        fullName: 'Anil Das',
        fatherName: 'Kishore Das',
        category: 'DAILY_WAGE_EMPLOYEE',
        department: 'Operations',
        designation: 'Fitter',
        workArea: 'DS',
        phone: '9820111204',
        idProofLast4: '5512',
        bankAccountLast4: '1189',
        bloodGroup: 'AB+',
        joiningDate: '2025-11-01',
        exitDate: '2026-10-31',
        status: 'EXITED',
        inductionStatus: 'EXPIRED',
        activeCardRef: 'BHLS-JUP-EMP-0004-C01',
        cardCount: 1,
        photoInitials: 'AD',
        history: [
          { date: '2025-11-01', event: 'JOINED', note: 'Die Shop daily wage fitter', actor: 'HR_MGR' },
          { date: '2026-10-31', event: 'EXITED', note: `BHLS-JUP-EXIT-${fy}-0001 finalized; ID retained permanently`, actor: 'HR_MGR' },
        ],
        version: 2,
        updatedAt: now,
      },
    ],
    contractors: [
      { id: 'BHLS-JUP-CON-0001', crfRef: `BHLS-JUP-CRF-${fy}-0001`, companyName: 'Shree Heavy Rigging Services', contactPerson: 'Mahesh Verma', phone: '9811223301', workArea: 'WFL', activeWorkers: 18, status: 'ACTIVE', validTill: '2027-03-31', version: 1 },
      { id: 'BHLS-JUP-CON-0002', crfRef: `BHLS-JUP-CRF-${fy}-0002`, companyName: 'Omkar Mechanical Works', contactPerson: 'Deepak Joshi', phone: '9811223302', workArea: 'MS-FMG', activeWorkers: 12, status: 'ACTIVE', validTill: '2027-03-31', version: 1 },
    ],
    contractWorkers: [
      { id: 'BHLS-JUP-CW-0001', contractorId: 'BHLS-JUP-CON-0001', contractorName: 'Shree Heavy Rigging Services', fullName: 'Manoj Sahoo', phone: '9770011221', idProofLast4: '3412', workArea: 'WFL', skill: 'Rigger', inductionStatus: 'CLEARED', status: 'ACTIVE', joinedAt: '2026-04-10', version: 1 },
      { id: 'BHLS-JUP-CW-0002', contractorId: 'BHLS-JUP-CON-0002', contractorName: 'Omkar Mechanical Works', fullName: 'Prakash Behera', phone: '9770011222', idProofLast4: '8820', workArea: 'MS-FMG', skill: 'Welder', inductionStatus: 'PENDING', status: 'ACTIVE', joinedAt: '2026-11-05', version: 1 },
    ],
    onboarding: [
      {
        id: `BHLS-JUP-ERF-${fy}-0001`,
        employeeId: 'BHLS-JUP-EMP-0001',
        employeeName: 'Rajesh Kumar',
        jfRef: `BHLS-JUP-JF-${fy}-0001`,
        agrRef: `BHLS-JUP-AGR-${fy}-0001`,
        checklist: { idProofVerified: true, agreementSigned: true, photoCaptured: true, bankDetailsMasked: true, safetyInductionRequested: true },
        status: 'COMPLETED',
        createdAt: '2025-04-02T09:00:00Z',
        updatedAt: now,
        version: 1,
      },
      {
        id: `BHLS-JUP-ERF-${fy}-0002`,
        employeeId: 'BHLS-JUP-EMP-0003',
        employeeName: 'Vikram Patil',
        jfRef: `BHLS-JUP-JF-${fy}-0002`,
        agrRef: `BHLS-JUP-AGR-${fy}-0002`,
        checklist: { idProofVerified: true, agreementSigned: true, photoCaptured: true, bankDetailsMasked: true, safetyInductionRequested: false },
        status: 'PENDING_APPROVAL',
        createdAt: '2024-09-10T09:00:00Z',
        updatedAt: now,
        version: 1,
      },
    ],
    transfers: [],
    clearances: [
      {
        id: `BHLS-JUP-CLR-${fy}-0001`,
        employeeId: 'BHLS-JUP-EMP-0004',
        employeeName: 'Anil Das',
        exitRef: `BHLS-JUP-EXIT-${fy}-0001`,
        items: { storeToolsReturned: true, idCardSurrendered: true, attendanceVerified: true, advanceRecoveryChecked: true },
        reason: 'Project phase completed',
        status: 'COMPLETED',
        createdAt: '2026-10-30T10:00:00Z',
        finalizedAt: '2026-10-31T17:00:00Z',
      },
    ],
    cards: [
      { idcId: 'BHLS-JUP-IDC-0001', employeeId: 'BHLS-JUP-EMP-0001', employeeName: 'Rajesh Kumar', cardRef: 'BHLS-JUP-EMP-0001-C01', reason: 'INITIAL_ISSUE', issuedAt: '2025-04-02T09:00:00Z', issuedBy: 'HR_MGR', printCount: 1, status: 'ACTIVE' },
      { idcId: 'BHLS-JUP-IDC-0002', employeeId: 'BHLS-JUP-EMP-0002', employeeName: 'Suresh Naik', cardRef: 'BHLS-JUP-EMP-0002-C01', reason: 'INITIAL_ISSUE', issuedAt: '2026-01-15T09:00:00Z', issuedBy: 'HR_MGR', printCount: 1, status: 'ACTIVE' },
      { idcId: 'BHLS-JUP-IDC-0003', employeeId: 'BHLS-JUP-EMP-0003', employeeName: 'Vikram Patil', cardRef: 'BHLS-JUP-EMP-0003-C01', reason: 'INITIAL_ISSUE', issuedAt: '2024-09-10T09:00:00Z', issuedBy: 'HR_MGR', printCount: 0, status: 'ACTIVE' },
      { idcId: 'BHLS-JUP-IDC-0004', employeeId: 'BHLS-JUP-EMP-0004', employeeName: 'Anil Das', cardRef: 'BHLS-JUP-EMP-0004-C01', reason: 'INITIAL_ISSUE', issuedAt: '2025-11-01T09:00:00Z', issuedBy: 'HR_MGR', printCount: 1, status: 'REVOKED', note: 'Revoked on employee exit' },
    ],
    qualifications: [
      { id: 'BHLS-JUP-QLF-0001', employeeId: 'BHLS-JUP-EMP-0001', employeeName: 'Rajesh Kumar', title: 'Heavy Lift & Rigging Level 2', issuer: 'NSIC India', validTill: '2027-08-15', status: 'VALID' },
      { id: 'BHLS-JUP-QLF-0002', employeeId: 'BHLS-JUP-EMP-0002', employeeName: 'Suresh Naik', title: 'Height Work & Sling Safety', issuer: 'JTRWF Safety Cell', validTill: '2027-01-10', status: 'EXPIRING_SOON' },
      { id: 'BHLS-JUP-QLF-0003', employeeId: 'BHLS-JUP-EMP-0003', employeeName: 'Vikram Patil', title: 'Store & Tool Calibration Basics', issuer: 'BALSONS Internal', validTill: '2027-06-30', status: 'VALID' },
    ],
    leaves: [
      { id: `BHLS-JUP-LV-${fy}-0001`, employeeId: 'BHLS-JUP-EMP-0001', employeeName: 'Rajesh Kumar', fromDate: '2026-12-26', toDate: '2026-12-28', days: 3, reason: 'Family function', status: 'PENDING_APPROVAL', requestedAt: now },
    ],
    documents: [
      { docRef: `BHLS-JUP-ERF-${fy}-0001`, type: 'ERF', title: 'Employee Registration Form', linkedId: 'BHLS-JUP-EMP-0001', linkedName: 'Rajesh Kumar', status: 'COMPLETED', createdAt: now, createdBy: 'HR_MGR', printCount: 1, revision: 1 },
      { docRef: `BHLS-JUP-CRF-${fy}-0001`, type: 'CRF', title: 'Contractor Registration Form', linkedId: 'BHLS-JUP-CON-0001', linkedName: 'Shree Heavy Rigging Services', status: 'APPROVED', createdAt: now, createdBy: 'HR_MGR', printCount: 0, revision: 1 },
      { docRef: `BHLS-JUP-EXIT-${fy}-0001`, type: 'EXIT', title: 'Employee Exit Record', linkedId: 'BHLS-JUP-EMP-0004', linkedName: 'Anil Das', status: 'COMPLETED', createdAt: now, createdBy: 'HR_MGR', printCount: 1, revision: 1 },
    ],
  };
}

function loadHrDb(): HrDatabase {
  try {
    const raw = localStorage.getItem(HR_STORAGE_KEY);
    if (raw) return JSON.parse(raw) as HrDatabase;
  } catch {
    // ignore
  }
  const seeded = seedHrDb();
  saveHrDb(seeded);
  return seeded;
}

function saveHrDb(db: HrDatabase): void {
  try {
    localStorage.setItem(HR_STORAGE_KEY, JSON.stringify(db));
  } catch {
    // ignore
  }
}

export function handleHrRequest<T = unknown>(
  action: string,
  payload: Record<string, unknown>,
  actorLogin: string,
): ApiResponse<T> {
  const db = loadHrDb();
  const serverTime = nowIso();
  const fy = getCurrentFinancialYear();
  const ok = (message: string, data?: unknown, reference?: string): ApiResponse<T> => ({
    ok: true,
    status: 'OK',
    message,
    data: data as T,
    reference,
    serverTime,
  });
  const fail = (message: string, status: ApiResponse['status'] = 'ERROR'): ApiResponse<T> => ({
    ok: false,
    status,
    message,
    serverTime,
  });

  if (action === 'HR_SNAPSHOT') {
    const snap: HrSnapshot = {
      activeFy: fy,
      employees: db.employees,
      contractors: db.contractors,
      contractWorkers: db.contractWorkers,
      onboarding: db.onboarding,
      transfers: db.transfers,
      clearances: db.clearances,
      cards: db.cards,
      qualifications: db.qualifications,
      leaves: db.leaves,
      documents: db.documents,
    };
    return ok('HR snapshot loaded.', snap);
  }

  // Register Employee + auto-create Onboarding packet (ERF, JF, AGR) + Card (IDC, -C01)
  if (action === 'HR_EMP_CREATE') {
    const fullName = String(payload.fullName || '').trim();
    const fatherName = String(payload.fatherName || '').trim();
    const phone = String(payload.phone || '').trim();
    const idProofLast4 = String(payload.idProofLast4 || '').trim();
    const bankAccountLast4 = String(payload.bankAccountLast4 || '').trim();
    if (!fullName || !phone || !/^\d{4}$/.test(idProofLast4)) {
      return fail('Full name, mobile number, and last 4 digits of ID proof are required.');
    }

    const dup = db.employees.find(
      (e) =>
        e.phone === phone ||
        (e.fullName.toLowerCase() === fullName.toLowerCase() && e.idProofLast4 === idProofLast4),
    );
    if (dup) {
      return fail(
        `Possible duplicate identity detected: ${dup.id} (${dup.fullName}, status ${dup.status}). Use "Rejoin" for returning employees.`,
        'CONFLICT',
      );
    }

    const empId = formatOfficialId('EMP', nextSerial(db, 'EMP'), 'PERMANENT');
    const idcId = formatOfficialId('IDC', nextSerial(db, 'IDC'), 'PERMANENT');
    const erfRef = formatOfficialId('ERF', nextSerial(db, 'ERF'), 'ANNUAL', fy);
    const jfRef = formatOfficialId('JF', nextSerial(db, 'JF'), 'ANNUAL', fy);
    const agrRef = formatOfficialId('AGR', nextSerial(db, 'AGR'), 'ANNUAL', fy);
    const cardRef = `${empId}-C01`;
    const initials = fullName.split(/\s+/).map((p) => p[0]).join('').slice(0, 2).toUpperCase();

    const emp: EmployeeRecord = {
      id: empId,
      fullName,
      fatherName: fatherName || '—',
      category: (payload.category as EmployeeRecord['category']) || 'DAILY_WAGE_EMPLOYEE',
      department: String(payload.department || 'Operations'),
      designation: String(payload.designation || 'Worker'),
      workArea: String(payload.workArea || 'WFL'),
      phone,
      idProofLast4,
      bankAccountLast4: bankAccountLast4 || undefined,
      bloodGroup: String(payload.bloodGroup || 'O+'),
      joiningDate: String(payload.joiningDate || serverTime.slice(0, 10)),
      status: 'ACTIVE',
      inductionStatus: 'PENDING',
      activeCardRef: cardRef,
      cardCount: 1,
      photoInitials: initials,
      history: [
        { date: serverTime.slice(0, 10), event: 'JOINED', note: `${erfRef} / ${jfRef} / ${agrRef} issued`, actor: actorLogin },
        { date: serverTime.slice(0, 10), event: 'CARD_ISSUED', note: `Issued ${cardRef} (${idcId})`, actor: actorLogin },
      ],
      version: 1,
      updatedAt: serverTime,
    };

    db.employees.unshift(emp);
    db.cards.unshift({ idcId, employeeId: empId, employeeName: fullName, cardRef, reason: 'INITIAL_ISSUE', issuedAt: serverTime, issuedBy: actorLogin, printCount: 0, status: 'ACTIVE' });
    db.onboarding.unshift({
      id: erfRef,
      employeeId: empId,
      employeeName: fullName,
      jfRef,
      agrRef,
      checklist: { idProofVerified: true, agreementSigned: false, photoCaptured: false, bankDetailsMasked: Boolean(bankAccountLast4), safetyInductionRequested: true },
      status: 'DRAFT',
      createdAt: serverTime,
      updatedAt: serverTime,
      version: 1,
    });
    logDoc(db, { docRef: erfRef, type: 'ERF', title: 'Employee Registration Form', linkedId: empId, linkedName: fullName, status: 'DRAFT', createdBy: actorLogin }, serverTime);
    logDoc(db, { docRef: jfRef, type: 'JF', title: 'Joining Form', linkedId: empId, linkedName: fullName, status: 'DRAFT', createdBy: actorLogin }, serverTime);
    logDoc(db, { docRef: agrRef, type: 'AGR', title: 'Employment Agreement', linkedId: empId, linkedName: fullName, status: 'DRAFT', createdBy: actorLogin }, serverTime);
    logDoc(db, { docRef: idcId, type: 'IDC', title: `ID Card Issue (${cardRef})`, linkedId: empId, linkedName: fullName, status: 'ACTIVE', createdBy: actorLogin }, serverTime);

    saveHrDb(db);
    return ok(`Registered ${empId} with onboarding packet (${erfRef}) & card ${cardRef}.`, emp, empId);
  }

  // Toggle onboarding checklist item & auto-complete when all 5 checked
  if (action === 'HR_ONBOARDING_UPDATE') {
    const id = String(payload.id || '');
    const field = String(payload.field || '') as keyof OnboardingRecord['checklist'];
    const rec = db.onboarding.find((o) => o.id === id);
    if (!rec) return fail('Onboarding record not found.');
    rec.checklist[field] = !rec.checklist[field];
    rec.updatedAt = serverTime;
    rec.version += 1;
    const allDone = Object.values(rec.checklist).every(Boolean);
    rec.status = allDone ? 'COMPLETED' : 'PENDING_APPROVAL';
    saveHrDb(db);
    return ok(`Updated onboarding ${id} (${rec.status}).`, rec, id);
  }

  // Contractor Registration (CON + CRF)
  if (action === 'HR_CON_CREATE') {
    const companyName = String(payload.companyName || '').trim();
    const contactPerson = String(payload.contactPerson || '').trim();
    const phone = String(payload.phone || '').trim();
    if (!companyName || !contactPerson || !phone) {
      return fail('Company name, contact person, and phone are required.');
    }
    const conId = formatOfficialId('CON', nextSerial(db, 'CON'), 'PERMANENT');
    const crfRef = formatOfficialId('CRF', nextSerial(db, 'CRF'), 'ANNUAL', fy);
    const con: ContractorRecord = {
      id: conId,
      crfRef,
      companyName,
      contactPerson,
      phone,
      workArea: String(payload.workArea || 'WFL'),
      activeWorkers: 0,
      status: 'ACTIVE',
      validTill: String(payload.validTill || '2027-03-31'),
      version: 1,
    };
    db.contractors.unshift(con);
    logDoc(db, { docRef: crfRef, type: 'CRF', title: 'Contractor Registration Form', linkedId: conId, linkedName: companyName, status: 'APPROVED', createdBy: actorLogin }, serverTime);
    saveHrDb(db);
    return ok(`Registered contractor ${conId} (${crfRef}).`, con, conId);
  }

  // Contract Worker / Daily Labour (CW)
  if (action === 'HR_CW_CREATE') {
    const contractorId = String(payload.contractorId || '');
    const fullName = String(payload.fullName || '').trim();
    const phone = String(payload.phone || '').trim();
    const idProofLast4 = String(payload.idProofLast4 || '').trim();
    const contractor = db.contractors.find((c) => c.id === contractorId);
    if (!contractor || !fullName || !phone || !/^\d{4}$/.test(idProofLast4)) {
      return fail('Valid contractor, worker name, phone, and 4-digit ID proof required.');
    }
    const cwId = formatOfficialId('CW', nextSerial(db, 'CW'), 'PERMANENT');
    const cw: ContractWorkerRecord = {
      id: cwId,
      contractorId,
      contractorName: contractor.companyName,
      fullName,
      phone,
      idProofLast4,
      workArea: String(payload.workArea || contractor.workArea),
      skill: String(payload.skill || 'Helper'),
      inductionStatus: 'PENDING',
      status: 'ACTIVE',
      joinedAt: serverTime.slice(0, 10),
      version: 1,
    };
    db.contractWorkers.unshift(cw);
    contractor.activeWorkers += 1;
    contractor.version += 1;
    saveHrDb(db);
    return ok(`Registered contract worker ${cwId} under ${contractor.companyName}.`, cw, cwId);
  }

  // Transfer / Category Change (TRF — strictly retains original EMP ID)
  if (action === 'HR_EMP_TRANSFER') {
    const empId = String(payload.employeeId || '');
    const reason = String(payload.reason || '').trim();
    const expectedVersion = payload.expectedVersion as number | undefined;
    const emp = db.employees.find((e) => e.id === empId);
    if (!emp) return fail('Employee not found.');
    if (expectedVersion !== undefined && emp.version !== expectedVersion) {
      return fail('Employee record was modified concurrently. Refresh and retry.', 'CONFLICT');
    }
    if (!reason) return fail('Transfer/change reason is mandatory.');

    const trfId = formatOfficialId('TRF', nextSerial(db, 'TRF'), 'ANNUAL', fy);
    const toCategory = (payload.toCategory as EmployeeRecord['category']) || emp.category;
    const toDepartment = String(payload.toDepartment || emp.department);
    const toWorkArea = String(payload.toWorkArea || emp.workArea);
    const toDesignation = String(payload.toDesignation || emp.designation);

    const trf: TransferRecord = {
      id: trfId,
      employeeId: emp.id,
      employeeName: emp.fullName,
      fromCategory: emp.category,
      toCategory,
      fromDepartment: emp.department,
      toDepartment,
      fromWorkArea: emp.workArea,
      toWorkArea,
      fromDesignation: emp.designation,
      toDesignation,
      effectiveDate: String(payload.effectiveDate || serverTime.slice(0, 10)),
      reason,
      status: 'APPROVED',
      createdBy: actorLogin,
      createdAt: serverTime,
    };
    emp.category = toCategory;
    emp.department = toDepartment;
    emp.workArea = toWorkArea;
    emp.designation = toDesignation;
    emp.version += 1;
    emp.updatedAt = serverTime;
    emp.history.unshift({
      date: serverTime.slice(0, 10),
      event: 'TRANSFER',
      note: `${trfId}: ${toCategory.replace('_', ' ')} · ${toDepartment} (${toWorkArea}) — ID retained`,
      actor: actorLogin,
    });
    db.transfers.unshift(trf);
    logDoc(db, { docRef: trfId, type: 'TRF', title: 'Transfer / Category Change', linkedId: emp.id, linkedName: emp.fullName, status: 'APPROVED', createdBy: actorLogin }, serverTime);
    saveHrDb(db);
    return ok(`Transfer ${trfId} applied. Original ID ${emp.id} retained.`, trf, trfId);
  }

  // Clearance (CLR) before final Exit (EXIT)
  if (action === 'HR_CLEARANCE_START') {
    const empId = String(payload.employeeId || '');
    const reason = String(payload.reason || '').trim();
    const emp = db.employees.find((e) => e.id === empId);
    if (!emp) return fail('Employee not found.');
    if (!reason) return fail('Clearance reason is required.');
    const clrId = formatOfficialId('CLR', nextSerial(db, 'CLR'), 'ANNUAL', fy);
    const clr: ClearanceRecord = {
      id: clrId,
      employeeId: emp.id,
      employeeName: emp.fullName,
      items: { storeToolsReturned: false, idCardSurrendered: false, attendanceVerified: false, advanceRecoveryChecked: false },
      reason,
      status: 'PENDING_APPROVAL',
      createdAt: serverTime,
    };
    db.clearances.unshift(clr);
    logDoc(db, { docRef: clrId, type: 'CLR', title: 'Employee Clearance Form', linkedId: emp.id, linkedName: emp.fullName, status: 'PENDING_APPROVAL', createdBy: actorLogin }, serverTime);
    saveHrDb(db);
    return ok(`Clearance ${clrId} initiated for ${emp.fullName}.`, clr, clrId);
  }

  if (action === 'HR_CLEARANCE_TOGGLE') {
    const id = String(payload.id || '');
    const field = String(payload.field || '') as keyof ClearanceRecord['items'];
    const clr = db.clearances.find((c) => c.id === id);
    if (!clr) return fail('Clearance record not found.');
    clr.items[field] = !clr.items[field];
    saveHrDb(db);
    return ok(`Updated clearance ${id}.`, clr, id);
  }

  if (action === 'HR_CLEARANCE_FINALIZE_EXIT') {
    const id = String(payload.id || '');
    const clr = db.clearances.find((c) => c.id === id);
    if (!clr) return fail('Clearance record not found.');
    if (!Object.values(clr.items).every(Boolean)) {
      return fail('Complete all 4 clearance checks (Tools, ID Card, Attendance, Advance Recovery) before finalizing Exit.');
    }
    const emp = db.employees.find((e) => e.id === clr.employeeId);
    if (!emp) return fail('Employee not found.');
    const exitDoc = formatOfficialId('EXIT', nextSerial(db, 'EXIT'), 'ANNUAL', fy);
    clr.exitRef = exitDoc;
    clr.status = 'COMPLETED';
    clr.finalizedAt = serverTime;

    emp.status = 'EXITED';
    emp.exitDate = serverTime.slice(0, 10);
    emp.inductionStatus = 'EXPIRED';
    emp.version += 1;
    emp.updatedAt = serverTime;
    emp.history.unshift({
      date: serverTime.slice(0, 10),
      event: 'EXITED',
      note: `${exitDoc} finalized after ${clr.id}. Permanent ID preserved forever.`,
      actor: actorLogin,
    });
    for (const c of db.cards) {
      if (c.employeeId === emp.id && c.status === 'ACTIVE') {
        c.status = 'REVOKED';
        c.note = `Surrendered / revoked (${exitDoc})`;
      }
    }
    logDoc(db, { docRef: exitDoc, type: 'EXIT', title: 'Employee Exit Record', linkedId: emp.id, linkedName: emp.fullName, status: 'COMPLETED', createdBy: actorLogin }, serverTime);
    saveHrDb(db);
    return ok(`Exit finalized (${exitDoc}). ID ${emp.id} permanently preserved.`, clr, exitDoc);
  }

  // Replace Lost/Damaged Card (-C02, -C03)
  if (action === 'HR_CARD_REPLACE') {
    const empId = String(payload.employeeId || '');
    const reason = (payload.reason as CardIssueRecord['reason']) || 'LOST_REPLACEMENT';
    const note = String(payload.note || '').trim();
    const emp = db.employees.find((e) => e.id === empId);
    if (!emp) return fail('Employee not found.');
    for (const c of db.cards) {
      if (c.employeeId === empId && c.status === 'ACTIVE') {
        c.status = 'REVOKED';
        c.note = `Replaced (${reason})`;
      }
    }
    emp.cardCount += 1;
    const newCardRef = `${emp.id}-C${String(emp.cardCount).padStart(2, '0')}`;
    const idcId = formatOfficialId('IDC', nextSerial(db, 'IDC'), 'PERMANENT');
    emp.activeCardRef = newCardRef;
    emp.version += 1;
    emp.updatedAt = serverTime;
    emp.history.unshift({ date: serverTime.slice(0, 10), event: 'CARD_REPLACED', note: `Issued ${newCardRef} (${idcId})`, actor: actorLogin });
    db.cards.unshift({ idcId, employeeId: emp.id, employeeName: emp.fullName, cardRef: newCardRef, reason, issuedAt: serverTime, issuedBy: actorLogin, printCount: 0, status: 'ACTIVE', note });
    logDoc(db, { docRef: idcId, type: 'IDC', title: `Card Replacement (${newCardRef})`, linkedId: emp.id, linkedName: emp.fullName, status: 'ACTIVE', createdBy: actorLogin }, serverTime);
    saveHrDb(db);
    return ok(`Issued replacement card ${newCardRef}. Previous card revoked.`, emp, newCardRef);
  }

  // Record Card Bulk Print History
  if (action === 'HR_CARDS_LOG_PRINT') {
    const refs = (payload.cardRefs as string[]) || [];
    for (const c of db.cards) {
      if (refs.includes(c.cardRef)) c.printCount += 1;
    }
    saveHrDb(db);
    return ok(`Recorded print history for ${refs.length} card(s).`, null, `PRINT-${refs.length}`);
  }

  // Rejoin Retaining Original EMP ID
  if (action === 'HR_EMP_REJOIN') {
    const empId = String(payload.employeeId || '');
    const emp = db.employees.find((e) => e.id === empId);
    if (!emp) return fail('Employee not found.');
    emp.status = 'ACTIVE';
    emp.exitDate = undefined;
    emp.inductionStatus = 'PENDING';
    emp.cardCount += 1;
    const newCardRef = `${emp.id}-C${String(emp.cardCount).padStart(2, '0')}`;
    const idcId = formatOfficialId('IDC', nextSerial(db, 'IDC'), 'PERMANENT');
    emp.activeCardRef = newCardRef;
    emp.version += 1;
    emp.updatedAt = serverTime;
    emp.history.unshift({ date: serverTime.slice(0, 10), event: 'REJOINED', note: `Retained original ID ${emp.id}; new card ${newCardRef}; fresh induction PENDING`, actor: actorLogin });
    db.cards.unshift({ idcId, employeeId: emp.id, employeeName: emp.fullName, cardRef: newCardRef, reason: 'INITIAL_ISSUE', issuedAt: serverTime, issuedBy: actorLogin, printCount: 0, status: 'ACTIVE', note: 'Rejoining issue' });
    saveHrDb(db);
    return ok(`Rejoined retaining original ID ${emp.id} with card ${newCardRef}.`, emp, emp.id);
  }

  // Add Qualification (QLF)
  if (action === 'HR_QLF_CREATE') {
    const empId = String(payload.employeeId || '');
    const title = String(payload.title || '').trim();
    const issuer = String(payload.issuer || '').trim();
    const validTill = String(payload.validTill || '2027-12-31');
    const emp = db.employees.find((e) => e.id === empId);
    if (!emp || !title || !issuer) return fail('Employee, qualification title, and issuer are required.');
    const id = formatOfficialId('QLF', nextSerial(db, 'QLF'), 'PERMANENT');
    const q: QualificationRecord = { id, employeeId: emp.id, employeeName: emp.fullName, title, issuer, validTill, status: 'VALID' };
    db.qualifications.unshift(q);
    logDoc(db, { docRef: id, type: 'QLF', title: `Qualification: ${title}`, linkedId: emp.id, linkedName: emp.fullName, status: 'VALID', createdBy: actorLogin }, serverTime);
    saveHrDb(db);
    return ok(`Recorded qualification ${id}.`, q, id);
  }

  // Create & Decide Leave (LV)
  if (action === 'HR_LEAVE_CREATE') {
    const empId = String(payload.employeeId || '');
    const fromDate = String(payload.fromDate || '');
    const toDate = String(payload.toDate || '');
    const reason = String(payload.reason || '').trim();
    const emp = db.employees.find((e) => e.id === empId);
    if (!emp || !fromDate || !toDate || !reason) return fail('All leave fields are required.');
    const d1 = new Date(fromDate).getTime();
    const d2 = new Date(toDate).getTime();
    const days = Math.max(1, Math.round((d2 - d1) / 86400000) + 1);
    const id = formatOfficialId('LV', nextSerial(db, 'LV'), 'ANNUAL', fy);
    const lv: LeaveRecord = { id, employeeId: emp.id, employeeName: emp.fullName, fromDate, toDate, days, reason, status: 'PENDING_APPROVAL', requestedAt: serverTime };
    db.leaves.unshift(lv);
    logDoc(db, { docRef: id, type: 'LV', title: `Leave Application (${days}d)`, linkedId: emp.id, linkedName: emp.fullName, status: 'PENDING_APPROVAL', createdBy: actorLogin }, serverTime);
    saveHrDb(db);
    return ok(`Created leave request ${id}.`, lv, id);
  }

  if (action === 'HR_LEAVE_DECIDE') {
    const id = String(payload.id || '');
    const decision = (payload.decision as LeaveRecord['status']) || 'APPROVED';
    const leave = db.leaves.find((l) => l.id === id);
    if (!leave) return fail('Leave record not found.');
    leave.status = decision;
    saveHrDb(db);
    return ok(`Leave ${id} marked ${decision}.`, leave, id);
  }

  return fail(`Unsupported HR action: ${action}`);
}
