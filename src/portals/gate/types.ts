// Portal 01 · Gate Entry Types — covers ALL 14 Master Numbering Standard v1.0 codes
// Permanent: VIS, VEH, DRV
// Annual: GEM, EGP, CGP, VP, VGP, MIN, MOUT, RGP, NRGP, GTM, MUS

export type GateLang = 'en' | 'hi' | 'or';

export type GateStatusText =
  | 'IN'
  | 'OUT'
  | 'PENDING CLEARANCE'
  | 'CLEARED'
  | 'BLOCKED'
  | 'OVERDUE';

export interface MovementRecord {
  id: string; // BHLS-JUP-GEM-YY-YY-XXXX (or TMP-GATE-XXXX while Pending Sync)
  personId: string; // EMP / CW / VIS ID
  personName: string;
  personType: 'EMPLOYEE' | 'CONTRACT_WORKER' | 'VISITOR';
  direction: 'IN' | 'OUT';
  clearanceStatus: GateStatusText;
  eventTime: string;
  operator: string;
  remarks?: string;
  pendingSync?: boolean;
  tempRef?: string;
}

export interface VisitorRecord {
  id: string; // Permanent BHLS-JUP-VIS-XXXX
  passRef: string; // Annual BHLS-JUP-VP-YY-YY-XXXX
  fullName: string;
  company: string;
  phone: string;
  hostDept: string;
  purpose: string;
  status: GateStatusText;
  inTime: string;
  outTime?: string;
}

export interface VehicleEntryRecord {
  vehId: string; // Permanent BHLS-JUP-VEH-XXXX
  vehicleNo: string;
  drvId: string; // Permanent BHLS-JUP-DRV-XXXX
  driverName: string;
  passRef: string; // Annual BHLS-JUP-VGP-YY-YY-XXXX
  purpose: string;
  status: GateStatusText;
  inTime: string;
  outTime?: string;
}

export interface MaterialPassRecord {
  id: string; // MIN / MOUT / RGP / NRGP / GTM
  type: 'MIN' | 'MOUT' | 'RGP' | 'NRGP' | 'GTM';
  partyOrDept: string;
  itemSummary: string;
  quantity: string;
  referenceDoc: string; // PO / Challan / WO
  fy: string;
  dueDate?: string;
  status: 'OPEN' | 'CLOSED' | 'OVERDUE' | 'CLEARED';
  createdAt: string;
  closedAt?: string;
  closedBy?: string;
}

export interface GatePassRecord {
  id: string; // EGP / CGP / VP / VGP
  type: 'EGP' | 'CGP' | 'VP' | 'VGP';
  holderId: string;
  holderName: string;
  validTill: string;
  status: GateStatusText;
  createdAt: string;
}

export interface PendingOfflineRecord {
  tempRef: string;
  personId: string;
  personName: string;
  direction: 'IN' | 'OUT';
  capturedAt: string;
  operator: string;
}

export interface OfflineBufferState {
  isOffline: boolean;
  interruptionStartedAt: string | null;
  pending: PendingOfflineRecord[];
  manualFallbackRequired: boolean;
  maxMinutes: number; // 15
  maxRecords: number; // 50
}

export interface GateSnapshot {
  activeFy: string;
  movements: MovementRecord[];
  visitors: VisitorRecord[];
  vehicles: VehicleEntryRecord[];
  materials: MaterialPassRecord[];
  passes: GatePassRecord[];
  offline: OfflineBufferState;
  musterCountIn: number;
  overdueRgpCount: number;
  blockedTodayCount: number;
}
