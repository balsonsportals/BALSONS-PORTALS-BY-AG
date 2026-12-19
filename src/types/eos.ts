// BALSONS EOS V2 — Core TypeScript Contracts
// Derived strictly from Project-Plan.md, Master-Numbering-Standard-v1.0.md, Risk-Blueprint.md, UI-Blueprint.md

export type PortalCode = '00' | '01' | '02' | '03' | '04' | '05' | '06' | '07';

export type RecordState =
  | 'DRAFT'
  | 'VALID'
  | 'PENDING_APPROVAL'
  | 'APPROVED'
  | 'NEEDS_FIX'
  | 'BLOCKED'
  | 'COMPLETED'
  | 'CANCELLED';

export type AlertSeverity = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';

export type ConnectivityState =
  | 'CONNECTED'
  | 'SYNCING'
  | 'SAVED'
  | 'PENDING_SYNC'
  | 'CONNECTION_LOST'
  | 'SYNC_ERROR';

export type NumberingScope = 'PERMANENT' | 'ANNUAL';

export interface PortalMeta {
  code: PortalCode;
  slug: string;
  name: string;
  shortName: string;
  phase: number;
  status: 'ACTIVE' | 'PLANNED';
  description: string;
}

export interface NumberingSeriesDefinition {
  portal: PortalCode;
  code: string;
  label: string;
  scope: NumberingScope;
  notes?: string;
}

export interface NumberingCounterState {
  code: string;
  portal: PortalCode;
  label: string;
  scope: NumberingScope;
  fy: string | null; // null for PERMANENT, e.g. '26-27' for ANNUAL
  lastSerial: number;
  issuedIds: string[];
  gaps: number[];
  resetPolicy: string;
  updatedAt: string;
}

export type UserStatus = 'ACTIVE' | 'SUSPENDED' | 'EXITED';

export interface UserAccount {
  id: string; // e.g. BHLS-JUP-USR-0001
  loginId: string; // e.g. ADMIN
  fullName: string;
  email: string;
  role: 'CENTRAL_ADMIN' | 'PORTAL_MANAGER' | 'PAYROLL_MANAGER' | 'FINANCE_AUTHORITY' | 'SAFETY_RECORDER';
  portal: PortalCode | 'ALL';
  status: UserStatus;
  pinHash: string;
  pinSalt: string;
  failedAttempts: number;
  lockedUntil: string | null;
  hasFinanceAuthority: boolean; // Admin does NOT automatically grant Finance authority
  sheetAccessRemoved: boolean;
  approvalAuthorityRemoved: boolean;
  createdAt: string;
  updatedAt: string;
  version: number;
}

export interface SafeUser {
  id: string;
  loginId: string;
  fullName: string;
  email: string;
  role: UserAccount['role'];
  portal: PortalCode | 'ALL';
  status: UserStatus;
  failedAttempts: number;
  lockedUntil: string | null;
  hasFinanceAuthority: boolean;
  sheetAccessRemoved: boolean;
  approvalAuthorityRemoved: boolean;
  createdAt: string;
  updatedAt: string;
  version: number;
}

export interface SessionRecord {
  sessionId: string;
  userId: string;
  loginId: string;
  portal: PortalCode | 'ALL';
  deviceLabel: string;
  createdAt: string;
  lastSeenAt: string;
  expiresAt: string;
  active: boolean;
  revokedReason?: string;
}

export interface EmergencyLock {
  lockId: string;
  scope: 'PORTAL' | 'ACTION' | 'HANDOVER' | 'PAYROLL_PERIOD';
  target: string; // e.g. '03' or 'PAYROLL_RELEASE' or 'HR->Payroll'
  reason: string;
  status: 'ACTIVE' | 'RELEASED';
  enforcementStatus: 'VERIFIED' | 'PARTIAL';
  createdBy: string;
  createdAt: string;
  releasedBy?: string;
  releasedAt?: string;
  releaseNote?: string;
  version: number;
}

export interface RiskException {
  id: string;
  title: string;
  severity: AlertSeverity;
  portal: PortalCode;
  category:
    | 'CRITICAL_EXCEPTION'
    | 'NEEDS_FIX'
    | 'FAILED_HANDOVER'
    | 'PAYROLL_EXCEPTION'
    | 'UNRECONCILED'
    | 'SYNC_FAILURE'
    | 'ACCESS_SECURITY'
    | 'BACKUP';
  recordRef: string;
  owner: string;
  status: 'OPEN' | 'INVESTIGATING' | 'RESOLVED';
  detectedAt: string;
  nextAction: string;
  resolutionNote?: string;
  version: number;
}

export interface HandoverRoute {
  routeId: string;
  sourcePortal: PortalCode;
  destPortal: PortalCode;
  information: string;
  receiverCheck: string;
  expectedCount: number;
  eventLogCount: number;
  receivedCount: number;
  acknowledgedCount: number;
  status: 'RECONCILED' | 'MISMATCH' | 'PENDING' | 'FAILED';
  lastCheckedAt: string;
  lastError?: string;
  retryable: boolean;
}

export interface ApprovalItem {
  id: string;
  portal: PortalCode;
  type: string;
  recordRef: string;
  summary: string;
  requestedBy: string;
  requestedAt: string;
  ageHours: number;
  status: RecordState;
  severity: AlertSeverity;
  note?: string;
  version: number;
}

export interface AuditEvent {
  auditId: string;
  timestamp: string;
  actorId: string;
  actorLogin: string;
  portal: PortalCode | 'SYS';
  action: string;
  targetRef: string;
  severity: AlertSeverity;
  outcome: 'SUCCESS' | 'DENIED' | 'FAILED';
  summary: string;
  before?: Record<string, unknown> | null;
  after?: Record<string, unknown> | null;
  reason?: string;
}

export interface BackupRecord {
  backupId: string;
  createdAt: string;
  createdBy: string;
  sizeKb: number;
  recordCount: number;
  status: 'VERIFIED' | 'RESTORE_TESTED' | 'FAILED';
  note: string;
  snapshotJson?: string;
}

export interface NotificationItem {
  id: string;
  event: string;
  recordRef: string;
  timestamp: string;
  nextAction: string;
  targetPage: string;
  severity: AlertSeverity;
  read: boolean;
}

export interface ApiRequest<T = Record<string, unknown>> {
  requestId: string;
  sessionId?: string | null;
  idempotencyKey?: string;
  action: string;
  portal: PortalCode;
  payload: T;
  recordId?: string;
  expectedVersion?: number;
}

export interface ApiResponse<T = unknown> {
  ok: boolean;
  status: 'OK' | 'ERROR' | 'CONFLICT' | 'DENIED' | 'LOCKED';
  message: string;
  data?: T;
  reference?: string;
  version?: number;
  errors?: Record<string, string>;
  serverTime: string;
  idempotentReplay?: boolean;
}
