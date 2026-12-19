// Portal 01 · Gate Entry Local TEST Store
// Implements ALL 14 approved codes: VIS, VEH, DRV (Permanent) + GEM, EGP, CGP, VP, VGP, MIN, MOUT, RGP, NRGP, GTM, MUS (Annual)
// Enforces HR/Safety clearance checks (02->01, 07->01), cross-FY RGP closing,
// and approved 15-min / 50-record limited offline buffer (no offline clearance, no offline photos).

import { EOS_CONFIG, getCurrentFinancialYear } from '../../config/constants';
import { formatOfficialId } from '../../config/numberingRegister';
import { handleHrRequest } from '../hr/hrTestStore';
import type { HrSnapshot } from '../hr/types';
import type { ApiResponse } from '../../types/eos';
import type {
  GatePassRecord,
  GateSnapshot,
  GateStatusText,
  MaterialPassRecord,
  MovementRecord,
  OfflineBufferState,
  VehicleEntryRecord,
  VisitorRecord,
} from './types';

const GATE_STORAGE_KEY = 'balsons_eos_v2_gate_test_db_v1';

interface GateDatabase {
  counters: Record<string, number>;
  movements: MovementRecord[];
  visitors: VisitorRecord[];
  vehicles: VehicleEntryRecord[];
  materials: MaterialPassRecord[];
  passes: GatePassRecord[];
  offline: OfflineBufferState;
}

function nowIso(): string {
  return new Date().toISOString();
}

function nextSerial(db: GateDatabase, code: string): number {
  const next = (db.counters[code] || 0) + 1;
  db.counters[code] = next;
  return next;
}

function seedGateDb(): GateDatabase {
  const now = nowIso();
  const fy = getCurrentFinancialYear();
  return {
    counters: {
      VIS: 1, VEH: 1, DRV: 1,
      GEM: 2, EGP: 1, CGP: 1, VP: 1, VGP: 1,
      MIN: 1, MOUT: 0, RGP: 2, NRGP: 0, GTM: 1, MUS: 1,
    },
    movements: [
      {
        id: `BHLS-JUP-GEM-${fy}-0001`,
        personId: 'BHLS-JUP-EMP-0001',
        personName: 'Rajesh Kumar',
        personType: 'EMPLOYEE',
        direction: 'IN',
        clearanceStatus: 'CLEARED',
        eventTime: now,
        operator: 'ADMIN',
        remarks: 'Verified active & induction cleared',
      },
      {
        id: `BHLS-JUP-GEM-${fy}-0002`,
        personId: 'BHLS-JUP-EMP-0002',
        personName: 'Suresh Naik',
        personType: 'EMPLOYEE',
        direction: 'IN',
        clearanceStatus: 'CLEARED',
        eventTime: now,
        operator: 'ADMIN',
        remarks: 'Verified active & induction cleared',
      },
    ],
    visitors: [
      {
        id: 'BHLS-JUP-VIS-0001',
        passRef: `BHLS-JUP-VP-${fy}-0001`,
        fullName: 'Arvind Mehta',
        company: 'Industrial Hydraulics Ltd.',
        phone: '9822334455',
        hostDept: 'Operations',
        purpose: 'Press calibration inspection',
        status: 'IN',
        inTime: now,
      },
    ],
    vehicles: [
      {
        vehId: 'BHLS-JUP-VEH-0001',
        vehicleNo: 'MH-12-TR-4821',
        drvId: 'BHLS-JUP-DRV-0001',
        driverName: 'Ramesh Yadav',
        passRef: `BHLS-JUP-VGP-${fy}-0001`,
        purpose: 'Material delivery (PO pending GRN)',
        status: 'IN',
        inTime: now,
      },
    ],
    materials: [
      {
        id: `BHLS-JUP-MIN-${fy}-0001`,
        type: 'MIN',
        partyOrDept: 'Store (04)',
        itemSummary: 'Hydraulic seals & lifting shackles',
        quantity: '24 pcs',
        referenceDoc: `BHLS-JUP-PO-${fy}-0003`,
        fy,
        status: 'CLEARED',
        createdAt: now,
      },
      {
        id: `BHLS-JUP-RGP-${fy}-0001`,
        type: 'RGP',
        partyOrDept: 'Precision Calibration Lab',
        itemSummary: 'Torque Wrench HT-012 (calibration)',
        quantity: '1 pc',
        referenceDoc: 'CAL-REQ-26-27',
        fy,
        dueDate: '2026-12-10',
        status: 'OVERDUE',
        createdAt: '2026-12-01T08:00:00Z',
      },
      {
        id: `BHLS-JUP-RGP-25-26-0042`,
        type: 'RGP',
        partyOrDept: 'Forging Die Rework Vendor',
        itemSummary: 'Wheel Die Insert Set (Cross-FY open RGP)',
        quantity: '1 set',
        referenceDoc: 'BHLS-JUP-WO-0008',
        fy: '25-26',
        dueDate: '2027-01-15',
        status: 'OPEN',
        createdAt: '2026-03-18T10:00:00Z',
      },
      {
        id: `BHLS-JUP-GTM-${fy}-0001`,
        type: 'GTM',
        partyOrDept: 'Wheel Forging Line (WFL)',
        itemSummary: 'Chain Block LF-004',
        quantity: '1 unit',
        referenceDoc: 'BHLS-JUP-WO-0011',
        fy,
        status: 'OPEN',
        createdAt: now,
      },
    ],
    passes: [
      { id: `BHLS-JUP-EGP-${fy}-0001`, type: 'EGP', holderId: 'BHLS-JUP-EMP-0001', holderName: 'Rajesh Kumar', validTill: '2027-03-31', status: 'CLEARED', createdAt: now },
      { id: `BHLS-JUP-CGP-${fy}-0001`, type: 'CGP', holderId: 'BHLS-JUP-CW-0001', holderName: 'Manoj Sahoo', validTill: '2027-03-31', status: 'CLEARED', createdAt: now },
      { id: `BHLS-JUP-VP-${fy}-0001`, type: 'VP', holderId: 'BHLS-JUP-VIS-0001', holderName: 'Arvind Mehta', validTill: now.slice(0, 10), status: 'IN', createdAt: now },
      { id: `BHLS-JUP-VGP-${fy}-0001`, type: 'VGP', holderId: 'BHLS-JUP-VEH-0001', holderName: 'MH-12-TR-4821', validTill: now.slice(0, 10), status: 'IN', createdAt: now },
    ],
    offline: {
      isOffline: false,
      interruptionStartedAt: null,
      pending: [],
      manualFallbackRequired: false,
      maxMinutes: EOS_CONFIG.gateOfflineMaxMinutes,
      maxRecords: EOS_CONFIG.gateOfflineMaxRecords,
    },
  };
}

function loadGateDb(): GateDatabase {
  try {
    const raw = localStorage.getItem(GATE_STORAGE_KEY);
    if (raw) return JSON.parse(raw) as GateDatabase;
  } catch {
    // ignore
  }
  const seeded = seedGateDb();
  saveGateDb(seeded);
  return seeded;
}

function saveGateDb(db: GateDatabase): void {
  try {
    localStorage.setItem(GATE_STORAGE_KEY, JSON.stringify(db));
  } catch {
    // ignore
  }
}

function checkClearanceFromHr(personId: string, actorLogin: string): { name: string; status: GateStatusText; reason: string; type: 'EMPLOYEE' | 'CONTRACT_WORKER' } {
  const hrRes = handleHrRequest<HrSnapshot>('HR_SNAPSHOT', {}, actorLogin);
  const snap = hrRes.data;
  if (!snap) {
    return { name: personId, status: 'PENDING CLEARANCE', reason: 'HR verification unavailable — cannot grant clearance', type: 'EMPLOYEE' };
  }
  const emp = snap.employees.find((e) => e.id.toUpperCase() === personId.toUpperCase());
  if (emp) {
    if (emp.status !== 'ACTIVE') {
      return { name: emp.fullName, status: 'BLOCKED', reason: `Inactive/Exited identity (${emp.status}) rejected per HR→Gate rule`, type: 'EMPLOYEE' };
    }
    if (emp.inductionStatus !== 'CLEARED') {
      return { name: emp.fullName, status: 'PENDING CLEARANCE', reason: `Safety induction ${emp.inductionStatus} — missing/stale clearance cannot grant access`, type: 'EMPLOYEE' };
    }
    return { name: emp.fullName, status: 'CLEARED', reason: 'Active HR identity & Safety induction verified', type: 'EMPLOYEE' };
  }
  const cw = snap.contractWorkers.find((w) => w.id.toUpperCase() === personId.toUpperCase());
  if (cw) {
    if (cw.status !== 'ACTIVE') {
      return { name: cw.fullName, status: 'BLOCKED', reason: `Inactive contract worker (${cw.status})`, type: 'CONTRACT_WORKER' };
    }
    if (cw.inductionStatus !== 'CLEARED') {
      return { name: cw.fullName, status: 'PENDING CLEARANCE', reason: `Safety induction ${cw.inductionStatus}`, type: 'CONTRACT_WORKER' };
    }
    return { name: cw.fullName, status: 'CLEARED', reason: 'Active contractor worker & Safety induction verified', type: 'CONTRACT_WORKER' };
  }
  return { name: personId, status: 'BLOCKED', reason: 'Unknown identity — rejected at Gate', type: 'EMPLOYEE' };
}

function checkOfflineLimits(offline: OfflineBufferState): boolean {
  if (!offline.isOffline) return false;
  if (offline.pending.length >= offline.maxRecords) return true;
  if (offline.interruptionStartedAt) {
    const elapsedMin = (Date.now() - new Date(offline.interruptionStartedAt).getTime()) / 60000;
    if (elapsedMin >= offline.maxMinutes) return true;
  }
  return false;
}

export function handleGateRequest<T = unknown>(
  action: string,
  payload: Record<string, unknown>,
  actorLogin: string,
): ApiResponse<T> {
  const db = loadGateDb();
  const serverTime = nowIso();
  const fy = getCurrentFinancialYear();

  const ok = (message: string, data?: unknown, reference?: string): ApiResponse<T> => ({
    ok: true, status: 'OK', message, data: data as T, reference, serverTime,
  });
  const fail = (message: string, status: ApiResponse['status'] = 'ERROR'): ApiResponse<T> => ({
    ok: false, status, message, serverTime,
  });

  // Update manual fallback flag whenever reading
  db.offline.manualFallbackRequired = checkOfflineLimits(db.offline);

  if (action === 'GATE_SNAPSHOT') {
    const latestByPerson = new Map<string, MovementRecord>();
    for (let i = db.movements.length - 1; i >= 0; i--) {
      const m = db.movements[i];
      if (!m.pendingSync && m.clearanceStatus === 'CLEARED') {
        latestByPerson.set(m.personId, m);
      }
    }
    let musterCountIn = 0;
    latestByPerson.forEach((m) => { if (m.direction === 'IN') musterCountIn += 1; });

    const snap: GateSnapshot = {
      activeFy: fy,
      movements: db.movements,
      visitors: db.visitors,
      vehicles: db.vehicles,
      materials: db.materials,
      passes: db.passes,
      offline: db.offline,
      musterCountIn,
      overdueRgpCount: db.materials.filter((m) => m.type === 'RGP' && m.status === 'OVERDUE').length,
      blockedTodayCount: db.movements.filter((m) => m.clearanceStatus === 'BLOCKED' || m.clearanceStatus === 'PENDING CLEARANCE').length,
    };
    return ok('Gate snapshot loaded.', snap);
  }

  // Record Person Movement (IN / OUT) — checks HR+Safety OR buffers offline
  if (action === 'GATE_MOVEMENT') {
    const personId = String(payload.personId || '').trim().toUpperCase();
    const direction = (payload.direction === 'OUT' ? 'OUT' : 'IN') as 'IN' | 'OUT';
    if (!personId) return fail('Enter or scan a valid BHLS Employee or CW ID.');

    // OFFLINE LIMITED BUFFER (Item 08: max 15 min OR 50 records)
    if (db.offline.isOffline) {
      if (checkOfflineLimits(db.offline)) {
        db.offline.manualFallbackRequired = true;
        saveGateDb(db);
        return fail('Offline buffer limit reached (15 min or 50 records). Use controlled manual Gate register.', 'LOCKED');
      }
      const tempRef = `TMP-GATE-${String(db.offline.pending.length + 1).padStart(4, '0')}`;
      db.offline.pending.push({
        tempRef,
        personId,
        personName: personId,
        direction,
        capturedAt: serverTime,
        operator: actorLogin,
      });
      db.movements.unshift({
        id: tempRef,
        tempRef,
        personId,
        personName: `${personId} (Unverified)`,
        personType: personId.includes('-CW-') ? 'CONTRACT_WORKER' : 'EMPLOYEE',
        direction,
        clearanceStatus: 'PENDING CLEARANCE',
        eventTime: serverTime,
        operator: actorLogin,
        remarks: 'Offline observation — Pending Sync. Cannot grant clearance or attendance.',
        pendingSync: true,
      });
      saveGateDb(db);
      return ok(`Captured offline observation ${tempRef} (${db.offline.pending.length}/${db.offline.maxRecords}). Pending Sync.`, null, tempRef);
    }

    // ONLINE: verify HR & Safety clearance live
    const check = checkClearanceFromHr(personId, actorLogin);
    const gemId = formatOfficialId('GEM', nextSerial(db, 'GEM'), 'ANNUAL', fy);
    const mov: MovementRecord = {
      id: gemId,
      personId,
      personName: check.name,
      personType: check.type,
      direction,
      clearanceStatus: direction === 'OUT' ? 'CLEARED' : check.status, // Never impede emergency egress!
      eventTime: serverTime,
      operator: actorLogin,
      remarks: direction === 'OUT' ? 'Exit recorded (egress unimpeded)' : check.reason,
    };
    db.movements.unshift(mov);
    saveGateDb(db);

    if (direction === 'IN' && check.status !== 'CLEARED') {
      return fail(`${gemId} logged as ${check.status}: ${check.reason}`, 'DENIED');
    }
    return ok(`${gemId} confirmed: ${check.name} marked ${direction}.`, mov, gemId);
  }

  // Toggle Outage Simulation (TEST)
  if (action === 'GATE_TOGGLE_OFFLINE') {
    const startOffline = Boolean(payload.offline);
    if (startOffline) {
      db.offline.isOffline = true;
      db.offline.interruptionStartedAt = serverTime;
      db.offline.manualFallbackRequired = false;
      saveGateDb(db);
      return ok('Outage simulation active (15-min / 50-record cap enforced; offline photos disabled).');
    }
    // Reconnect & validate every pending offline record without duplicates
    let synced = 0;
    let flagged = 0;
    for (const p of db.offline.pending) {
      const check = checkClearanceFromHr(p.personId, actorLogin);
      const gemId = formatOfficialId('GEM', nextSerial(db, 'GEM'), 'ANNUAL', fy);
      const existing = db.movements.find((m) => m.tempRef === p.tempRef);
      if (existing) {
        existing.id = gemId;
        existing.personName = check.name;
        existing.clearanceStatus = p.direction === 'OUT' ? 'CLEARED' : check.status;
        existing.pendingSync = false;
        existing.remarks = `Reconciled from ${p.tempRef}: ${check.reason}`;
      }
      if (check.status === 'CLEARED' || p.direction === 'OUT') synced += 1;
      else flagged += 1;
    }
    db.offline.isOffline = false;
    db.offline.interruptionStartedAt = null;
    db.offline.pending = [];
    db.offline.manualFallbackRequired = false;
    saveGateDb(db);
    return ok(`Reconnected: ${synced} record(s) validated & synced, ${flagged} flagged for clearance review.`);
  }

  // Register Visitor (VIS + VP)
  if (action === 'GATE_VISITOR_IN') {
    const fullName = String(payload.fullName || '').trim();
    const company = String(payload.company || '').trim();
    const phone = String(payload.phone || '').trim();
    if (!fullName || !company || !phone) return fail('Name, company, and phone are required.');
    const visId = formatOfficialId('VIS', nextSerial(db, 'VIS'), 'PERMANENT');
    const vpRef = formatOfficialId('VP', nextSerial(db, 'VP'), 'ANNUAL', fy);
    const vis: VisitorRecord = {
      id: visId, passRef: vpRef, fullName, company, phone,
      hostDept: String(payload.hostDept || 'Operations'),
      purpose: String(payload.purpose || 'Meeting'),
      status: 'IN', inTime: serverTime,
    };
    db.visitors.unshift(vis);
    db.passes.unshift({ id: vpRef, type: 'VP', holderId: visId, holderName: fullName, validTill: serverTime.slice(0, 10), status: 'IN', createdAt: serverTime });
    saveGateDb(db);
    return ok(`Visitor checked in: ${visId} (Pass ${vpRef}).`, vis, vpRef);
  }

  if (action === 'GATE_VISITOR_OUT') {
    const id = String(payload.id || '');
    const vis = db.visitors.find((v) => v.id === id);
    if (!vis) return fail('Visitor not found.');
    vis.status = 'OUT';
    vis.outTime = serverTime;
    saveGateDb(db);
    return ok(`Visitor ${vis.fullName} checked OUT.`, vis, vis.passRef);
  }

  // Register Vehicle & Driver (VEH + DRV + VGP)
  if (action === 'GATE_VEHICLE_IN') {
    const vehicleNo = String(payload.vehicleNo || '').trim().toUpperCase();
    const driverName = String(payload.driverName || '').trim();
    if (!vehicleNo || !driverName) return fail('Vehicle number and driver name are required.');
    const vehId = formatOfficialId('VEH', nextSerial(db, 'VEH'), 'PERMANENT');
    const drvId = formatOfficialId('DRV', nextSerial(db, 'DRV'), 'PERMANENT');
    const vgpRef = formatOfficialId('VGP', nextSerial(db, 'VGP'), 'ANNUAL', fy);
    const entry: VehicleEntryRecord = {
      vehId, vehicleNo, drvId, driverName, passRef: vgpRef,
      purpose: String(payload.purpose || 'Material movement'),
      status: 'IN', inTime: serverTime,
    };
    db.vehicles.unshift(entry);
    db.passes.unshift({ id: vgpRef, type: 'VGP', holderId: vehId, holderName: vehicleNo, validTill: serverTime.slice(0, 10), status: 'IN', createdAt: serverTime });
    saveGateDb(db);
    return ok(`Vehicle ${vehicleNo} entered (${vgpRef}).`, entry, vgpRef);
  }

  if (action === 'GATE_VEHICLE_OUT') {
    const vehId = String(payload.vehId || '');
    const veh = db.vehicles.find((v) => v.vehId === vehId);
    if (!veh) return fail('Vehicle not found.');
    veh.status = 'OUT';
    veh.outTime = serverTime;
    saveGateDb(db);
    return ok(`Vehicle ${veh.vehicleNo} checked OUT.`, veh, veh.passRef);
  }

  // Material / RGP / NRGP / Tool Movement
  if (action === 'GATE_MATERIAL_CREATE') {
    const type = (payload.type as MaterialPassRecord['type']) || 'MIN';
    const partyOrDept = String(payload.partyOrDept || '').trim();
    const itemSummary = String(payload.itemSummary || '').trim();
    if (!partyOrDept || !itemSummary) return fail('Party/department and item summary are required.');
    const id = formatOfficialId(type, nextSerial(db, type), 'ANNUAL', fy);
    const rec: MaterialPassRecord = {
      id, type, partyOrDept, itemSummary,
      quantity: String(payload.quantity || '1'),
      referenceDoc: String(payload.referenceDoc || 'MANUAL'),
      fy,
      dueDate: type === 'RGP' ? String(payload.dueDate || '2027-01-31') : undefined,
      status: type === 'RGP' || type === 'GTM' ? 'OPEN' : 'CLEARED',
      createdAt: serverTime,
    };
    db.materials.unshift(rec);
    saveGateDb(db);
    return ok(`Recorded ${type} entry ${id}.`, rec, id);
  }

  // Close RGP / GTM against original reference (works EVEN ACROSS FINANCIAL YEARS!)
  if (action === 'GATE_RGP_CLOSE') {
    const id = String(payload.id || '');
    const rec = db.materials.find((m) => m.id === id);
    if (!rec) return fail('Pass not found.');
    rec.status = 'CLOSED';
    rec.closedAt = serverTime;
    rec.closedBy = actorLogin;
    saveGateDb(db);
    return ok(`Closed ${rec.id} (FY ${rec.fy}) against original reference.`, rec, rec.id);
  }

  return fail(`Unsupported Gate action: ${action}`);
}
