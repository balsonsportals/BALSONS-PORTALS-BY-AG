// Portal 02 · HR Local TEST Store & Handlers
// Implements Master Numbering Standard v1.0 (EMP, CON, IDC, QLF, LV, EXIT),
// duplicate detection before creation, CR80 card replacement (-C01/-C02/-C03),
// exit preserving ID permanently, and verified rejoining retaining original EMP ID.

import { getCurrentFinancialYear } from '../../config/constants';
import { formatOfficialId } from '../../config/numberingRegister';
import type { ApiResponse } from '../../types/eos';
import type {
  CardIssueRecord,
  ContractorRecord,
  EmployeeRecord,
  HrSnapshot,
  LeaveRecord,
  QualificationRecord,
} from './types';

const HR_STORAGE_KEY = 'balsons_eos_v2_hr_test_db_v1';

interface HrDatabase {
  employees: EmployeeRecord[];
  contractors: ContractorRecord[];
  cards: CardIssueRecord[];
  qualifications: QualificationRecord[];
  leaves: LeaveRecord[];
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

function seedHrDb(): HrDatabase {
  const now = nowIso();
  return {
    counters: {
      EMP: 4,
      CON: 2,
      IDC: 4,
      QLF: 3,
      LV: 1,
      EXIT: 0,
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
        bloodGroup: 'B+',
        joiningDate: '2026-01-15',
        status: 'ACTIVE',
        inductionStatus: 'CLEARED',
        activeCardRef: 'BHLS-JUP-EMP-0002-C01',
        cardCount: 1,
        photoInitials: 'SN',
        history: [
          { date: '2026-01-15', event: 'JOINED', note: 'Initial onboarding (Daily Wage Employee)', actor: 'HR_MGR' },
        ],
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
        bloodGroup: 'A+',
        joiningDate: '2024-09-10',
        status: 'ACTIVE',
        inductionStatus: 'PENDING',
        activeCardRef: 'BHLS-JUP-EMP-0003-C01',
        cardCount: 1,
        photoInitials: 'VP',
        history: [
          { date: '2024-09-10', event: 'JOINED', note: 'Assigned to Store & 264-tool master', actor: 'HR_MGR' },
        ],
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
          { date: '2026-10-31', event: 'EXITED', note: 'Project phase completed; ID retained permanently', actor: 'HR_MGR' },
        ],
        version: 2,
        updatedAt: now,
      },
    ],
    contractors: [
      {
        id: 'BHLS-JUP-CON-0001',
        companyName: 'Shree Heavy Rigging Services',
        contactPerson: 'Mahesh Verma',
        phone: '9811223301',
        workArea: 'WFL',
        activeWorkers: 18,
        status: 'ACTIVE',
        validTill: '2027-03-31',
        version: 1,
      },
      {
        id: 'BHLS-JUP-CON-0002',
        companyName: 'Omkar Mechanical Works',
        contactPerson: 'Deepak Joshi',
        phone: '9811223302',
        workArea: 'MS-FMG',
        activeWorkers: 12,
        status: 'ACTIVE',
        validTill: '2027-03-31',
        version: 1,
      },
    ],
    cards: [
      { idcId: 'BHLS-JUP-IDC-0001', employeeId: 'BHLS-JUP-EMP-0001', employeeName: 'Rajesh Kumar', cardRef: 'BHLS-JUP-EMP-0001-C01', reason: 'INITIAL_ISSUE', issuedAt: '2025-04-02T09:00:00Z', issuedBy: 'HR_MGR', status: 'ACTIVE' },
      { idcId: 'BHLS-JUP-IDC-0002', employeeId: 'BHLS-JUP-EMP-0002', employeeName: 'Suresh Naik', cardRef: 'BHLS-JUP-EMP-0002-C01', reason: 'INITIAL_ISSUE', issuedAt: '2026-01-15T09:00:00Z', issuedBy: 'HR_MGR', status: 'ACTIVE' },
      { idcId: 'BHLS-JUP-IDC-0003', employeeId: 'BHLS-JUP-EMP-0003', employeeName: 'Vikram Patil', cardRef: 'BHLS-JUP-EMP-0003-C01', reason: 'INITIAL_ISSUE', issuedAt: '2024-09-10T09:00:00Z', issuedBy: 'HR_MGR', status: 'ACTIVE' },
      { idcId: 'BHLS-JUP-IDC-0004', employeeId: 'BHLS-JUP-EMP-0004', employeeName: 'Anil Das', cardRef: 'BHLS-JUP-EMP-0004-C01', reason: 'INITIAL_ISSUE', issuedAt: '2025-11-01T09:00:00Z', issuedBy: 'HR_MGR', status: 'REVOKED', note: 'Revoked on employee exit' },
    ],
    qualifications: [
      { id: 'BHLS-JUP-QLF-0001', employeeId: 'BHLS-JUP-EMP-0001', employeeName: 'Rajesh Kumar', title: 'Heavy Lift & Rigging Level 2', issuer: 'NSIC India', validTill: '2027-08-15', status: 'VALID' },
      { id: 'BHLS-JUP-QLF-0002', employeeId: 'BHLS-JUP-EMP-0002', employeeName: 'Suresh Naik', title: 'Height Work & Sling Safety', issuer: 'JTRWF Safety Cell', validTill: '2027-01-10', status: 'EXPIRING_SOON' },
      { id: 'BHLS-JUP-QLF-0003', employeeId: 'BHLS-JUP-EMP-0003', employeeName: 'Vikram Patil', title: 'Store & Tool Calibration Basics', issuer: 'BALSONS Internal', validTill: '2027-06-30', status: 'VALID' },
    ],
    leaves: [
      { id: 'BHLS-JUP-LV-26-27-0001', employeeId: 'BHLS-JUP-EMP-0001', employeeName: 'Rajesh Kumar', fromDate: '2026-12-26', toDate: '2026-12-28', days: 3, reason: 'Family function', status: 'PENDING_APPROVAL', requestedAt: now },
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
      cards: db.cards,
      qualifications: db.qualifications,
      leaves: db.leaves,
      duplicateAlerts: 0,
    };
    return ok('HR snapshot loaded.', snap);
  }

  if (action === 'HR_EMP_CREATE') {
    const fullName = String(payload.fullName || '').trim();
    const fatherName = String(payload.fatherName || '').trim();
    const phone = String(payload.phone || '').trim();
    const idProofLast4 = String(payload.idProofLast4 || '').trim();
    const forceNew = Boolean(payload.forceNew);

    if (!fullName || !phone || !/^\d{4}$/.test(idProofLast4)) {
      return fail('Full name, phone number, and last 4 digits of ID proof are required.');
    }

    // Duplicate identity check before registration (UI-Blueprint §6 HR)
    const dup = db.employees.find(
      (e) =>
        e.phone === phone ||
        (e.fullName.toLowerCase() === fullName.toLowerCase() && e.idProofLast4 === idProofLast4),
    );
    if (dup && !forceNew) {
      return fail(
        `Possible duplicate identity detected: ${dup.id} (${dup.fullName}, status ${dup.status}). Use "Rejoin" for returning employees instead of issuing a new ID.`,
        'CONFLICT',
      );
    }

    const empId = formatOfficialId('EMP', nextSerial(db, 'EMP'), 'PERMANENT');
    const idcId = formatOfficialId('IDC', nextSerial(db, 'IDC'), 'PERMANENT');
    const cardRef = `${empId}-C01`;
    const initials = fullName
      .split(/\s+/)
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();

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
      bloodGroup: String(payload.bloodGroup || 'O+'),
      joiningDate: String(payload.joiningDate || serverTime.slice(0, 10)),
      status: 'ACTIVE',
      inductionStatus: 'PENDING',
      activeCardRef: cardRef,
      cardCount: 1,
      photoInitials: initials,
      history: [
        { date: serverTime.slice(0, 10), event: 'JOINED', note: `Registered by ${actorLogin}`, actor: actorLogin },
        { date: serverTime.slice(0, 10), event: 'CARD_ISSUED', note: `Issued ${cardRef}`, actor: actorLogin },
      ],
      version: 1,
      updatedAt: serverTime,
    };

    db.employees.unshift(emp);
    db.cards.unshift({
      idcId,
      employeeId: empId,
      employeeName: fullName,
      cardRef,
      reason: 'INITIAL_ISSUE',
      issuedAt: serverTime,
      issuedBy: actorLogin,
      status: 'ACTIVE',
    });
    saveHrDb(db);
    return ok(`Employee registered with permanent ID ${empId} and card ${cardRef}.`, emp, empId);
  }

  if (action === 'HR_CARD_REPLACE') {
    const empId = String(payload.employeeId || '');
    const reason = (payload.reason as CardIssueRecord['reason']) || 'LOST_REPLACEMENT';
    const note = String(payload.note || '').trim();
    const emp = db.employees.find((e) => e.id === empId);
    if (!emp) return fail('Employee not found.');

    // Revoke previous active card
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
    emp.history.unshift({
      date: serverTime.slice(0, 10),
      event: 'CARD_REPLACED',
      note: `Issued ${newCardRef} (${reason})${note ? ': ' + note : ''}`,
      actor: actorLogin,
    });

    db.cards.unshift({
      idcId,
      employeeId: emp.id,
      employeeName: emp.fullName,
      cardRef: newCardRef,
      reason,
      issuedAt: serverTime,
      issuedBy: actorLogin,
      status: 'ACTIVE',
      note,
    });
    saveHrDb(db);
    return ok(`Issued replacement card ${newCardRef}. Previous card revoked.`, emp, newCardRef);
  }

  if (action === 'HR_EMP_EXIT') {
    const empId = String(payload.employeeId || '');
    const reason = String(payload.reason || '').trim();
    const emp = db.employees.find((e) => e.id === empId);
    if (!emp) return fail('Employee not found.');
    if (!reason) return fail('Exit reason is mandatory.');

    const exitDoc = formatOfficialId('EXIT', nextSerial(db, 'EXIT'), 'ANNUAL', fy);
    emp.status = 'EXITED';
    emp.exitDate = serverTime.slice(0, 10);
    emp.inductionStatus = 'EXPIRED';
    emp.version += 1;
    emp.updatedAt = serverTime;
    emp.history.unshift({
      date: serverTime.slice(0, 10),
      event: 'EXITED',
      note: `${exitDoc} — ${reason}. Permanent ID retained and never reassigned.`,
      actor: actorLogin,
    });
    for (const c of db.cards) {
      if (c.employeeId === empId && c.status === 'ACTIVE') {
        c.status = 'REVOKED';
        c.note = `Revoked on exit (${exitDoc})`;
      }
    }
    saveHrDb(db);
    return ok(`Employee exited (${exitDoc}). ID ${emp.id} permanently preserved.`, emp, exitDoc);
  }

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
    emp.history.unshift({
      date: serverTime.slice(0, 10),
      event: 'REJOINED',
      note: `Retained original ID ${emp.id}. New card ${newCardRef} issued. Safety induction PENDING.`,
      actor: actorLogin,
    });
    db.cards.unshift({
      idcId,
      employeeId: emp.id,
      employeeName: emp.fullName,
      cardRef: newCardRef,
      reason: 'INITIAL_ISSUE',
      issuedAt: serverTime,
      issuedBy: actorLogin,
      status: 'ACTIVE',
      note: 'Rejoining issue',
    });
    saveHrDb(db);
    return ok(`Rejoined retaining original ID ${emp.id} with card ${newCardRef}.`, emp, emp.id);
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
