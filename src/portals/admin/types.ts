import type {
  ApprovalItem,
  AuditEvent,
  BackupRecord,
  EmergencyLock,
  HandoverRoute,
  NotificationItem,
  NumberingCounterState,
  RiskException,
  SafeUser,
  SessionRecord,
} from '../../types/eos';

export interface AdminSnapshot {
  activeFy: string;
  users: SafeUser[];
  sessions: SessionRecord[];
  counters: NumberingCounterState[];
  locks: EmergencyLock[];
  exceptions: RiskException[];
  handovers: HandoverRoute[];
  approvals: ApprovalItem[];
  audit: AuditEvent[];
  backups: BackupRecord[];
  notifications: NotificationItem[];
  settings: {
    sessionExpiryHours: number;
    inactivityTimeoutMinutes: number;
    maxPinFailures: number;
    lockoutMinutes: number;
    syncTargetSeconds: number;
    activeRelease: string;
    shiftModel: string;
  };
}
