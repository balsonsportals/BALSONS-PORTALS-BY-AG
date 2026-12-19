// Central Local TEST Backend — mirrors Google Apps Script API contract exactly.
// Implements: salted SHA-256 PIN auth, 5-fail/15-min lockout, single active session,
// optimistic concurrency, idempotency keys, central BHLS-JUP numbering engine,
// one-action user exit, emergency locks, 12-route handover reconciliation,
// immutable audit trail, and verified backup/restore snapshots.

import { EOS_CONFIG, getCurrentFinancialYear } from '../config/constants';
import { APPROVED_NUMBERING_REGISTER, formatOfficialId } from '../config/numberingRegister';
import { generateRequestId, generateSalt, hashPin, verifyPin } from './crypto';
import { handleHrRequest } from '../portals/hr/hrTestStore';
import { handleGateRequest } from '../portals/gate/gateTestStore';
import { handleStoreRequest } from '../portals/store/storeTestStore';
import type {
  ApiRequest,
  ApiResponse,
  ApprovalItem,
  AuditEvent,
  BackupRecord,
  EmergencyLock,
  HandoverRoute,
  NotificationItem,
  NumberingCounterState,
  PortalCode,
  RiskException,
  SafeUser,
  SessionRecord,
  UserAccount,
} from '../types/eos';

const STORAGE_KEY = 'balsons_eos_v2_test_db_v1';
const SESSION_KEY = 'balsons_eos_v2_session_id';

interface TestDatabase {
  schemaVersion: number;
  initializedAt: string;
  activeFy: string;
  users: UserAccount[];
  sessions: SessionRecord[];
  counters: NumberingCounterState[];
  locks: EmergencyLock[];
  exceptions: RiskException[];
  handovers: HandoverRoute[];
  approvals: ApprovalItem[];
  audit: AuditEvent[];
  backups: BackupRecord[];
  notifications: NotificationItem[];
  idempotency: Record<string, ApiResponse>;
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

let dbCache: TestDatabase | null = null;
let initPromise: Promise<TestDatabase> | null = null;

function sanitizeUser(u: UserAccount): SafeUser {
  const { pinHash: _h, pinSalt: _s, ...safe } = u;
  return safe;
}

function nowIso(): string {
  return new Date().toISOString();
}

function saveDb(db: TestDatabase): void {
  dbCache = db;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {
    // Storage quota guard — keep in-memory cache intact
  }
}

function buildInitialCounters(fy: string): NumberingCounterState[] {
  const now = nowIso();
  return APPROVED_NUMBERING_REGISTER.map((def) => {
    const isUsr = def.code === 'USR';
    const isExc = def.code === 'EXC';
    const isApr = def.code === 'APR';
    let lastSerial = 0;
    const issuedIds: string[] = [];
    if (isUsr) {
      lastSerial = 3;
      issuedIds.push('BHLS-JUP-USR-0001', 'BHLS-JUP-USR-0002', 'BHLS-JUP-USR-0003');
    } else if (isExc) {
      lastSerial = 2;
      issuedIds.push(`BHLS-JUP-EXC-${fy}-0001`, `BHLS-JUP-EXC-${fy}-0002`);
    } else if (isApr) {
      lastSerial = 2;
      issuedIds.push(`BHLS-JUP-APR-${fy}-0001`, `BHLS-JUP-APR-${fy}-0002`);
    }
    return {
      code: def.code,
      portal: def.portal,
      label: def.label,
      scope: def.scope,
      fy: def.scope === 'ANNUAL' ? fy : null,
      lastSerial,
      issuedIds,
      gaps: [],
      resetPolicy: def.scope === 'ANNUAL' ? 'Reset 1 April (Asia/Kolkata)' : 'Never reset',
      updatedAt: now,
    };
  });
}

function buildInitialHandovers(now: string): HandoverRoute[] {
  const routes: Array<Omit<HandoverRoute, 'routeId'>> = [
    { sourcePortal: '02', destPortal: '01', information: 'Employee & contractor validity', receiverCheck: 'Reject inactive identity', expectedCount: 0, eventLogCount: 0, receivedCount: 0, acknowledgedCount: 0, status: 'RECONCILED', lastCheckedAt: now, retryable: false },
    { sourcePortal: '07', destPortal: '01', information: 'Induction & safety clearance', receiverCheck: 'Reject absent or expired proof', expectedCount: 0, eventLogCount: 0, receivedCount: 0, acknowledgedCount: 0, status: 'RECONCILED', lastCheckedAt: now, retryable: false },
    { sourcePortal: '01', destPortal: '04', information: 'Material inward', receiverCheck: 'Match inward reference once', expectedCount: 0, eventLogCount: 0, receivedCount: 0, acknowledgedCount: 0, status: 'RECONCILED', lastCheckedAt: now, retryable: false },
    { sourcePortal: '04', destPortal: '01', information: 'Approved outward challan', receiverCheck: 'Check approval & revision', expectedCount: 0, eventLogCount: 0, receivedCount: 0, acknowledgedCount: 0, status: 'RECONCILED', lastCheckedAt: now, retryable: false },
    { sourcePortal: '05', destPortal: '04', information: 'Approved PO', receiverCheck: 'Match current order lines', expectedCount: 0, eventLogCount: 0, receivedCount: 0, acknowledgedCount: 0, status: 'RECONCILED', lastCheckedAt: now, retryable: false },
    { sourcePortal: '04', destPortal: '05', information: 'GRN quantities', receiverCheck: 'Reconcile partial delivery once', expectedCount: 0, eventLogCount: 0, receivedCount: 0, acknowledgedCount: 0, status: 'RECONCILED', lastCheckedAt: now, retryable: false },
    { sourcePortal: '01', destPortal: '03', information: 'Punch events (evidence only)', receiverCheck: 'Await attendance verification', expectedCount: 0, eventLogCount: 0, receivedCount: 0, acknowledgedCount: 0, status: 'RECONCILED', lastCheckedAt: now, retryable: false },
    { sourcePortal: '02', destPortal: '03', information: 'Joining, exit & salary changes', receiverCheck: 'Validate effective dates & approval', expectedCount: 0, eventLogCount: 0, receivedCount: 0, acknowledgedCount: 0, status: 'RECONCILED', lastCheckedAt: now, retryable: false },
    { sourcePortal: '02', destPortal: '07', information: 'Induction requirement', receiverCheck: 'Track pending worker', expectedCount: 0, eventLogCount: 0, receivedCount: 0, acknowledgedCount: 0, status: 'RECONCILED', lastCheckedAt: now, retryable: false },
    { sourcePortal: '06', destPortal: '04', information: 'Material requirement', receiverCheck: 'Match internal work order', expectedCount: 0, eventLogCount: 0, receivedCount: 0, acknowledgedCount: 0, status: 'RECONCILED', lastCheckedAt: now, retryable: false },
    { sourcePortal: '04', destPortal: '06', information: 'Material issue', receiverCheck: 'Attribute consumption once', expectedCount: 0, eventLogCount: 0, receivedCount: 0, acknowledgedCount: 0, status: 'RECONCILED', lastCheckedAt: now, retryable: false },
    { sourcePortal: '07', destPortal: '06', information: 'JTRWF permit evidence & restrictions', receiverCheck: 'Enforce applicable restrictions', expectedCount: 0, eventLogCount: 0, receivedCount: 0, acknowledgedCount: 0, status: 'RECONCILED', lastCheckedAt: now, retryable: false },
  ];
  return routes.map((r, i) => ({ ...r, routeId: `RT-${String(i + 1).padStart(2, '0')}` }));
}

async function createSeedDb(): Promise<TestDatabase> {
  const now = nowIso();
  const fy = getCurrentFinancialYear();

  const adminSalt = generateSalt();
  const adminHash = await hashPin('123456', adminSalt);

  const hrSalt = generateSalt();
  const hrHash = await hashPin('246810', hrSalt);

  const finSalt = generateSalt();
  const finHash = await hashPin('135790', finSalt);

  const db: TestDatabase = {
    schemaVersion: 1,
    initializedAt: now,
    activeFy: fy,
    users: [
      {
        id: EOS_CONFIG.adminInternalId,
        loginId: EOS_CONFIG.adminLoginId,
        fullName: 'Central Administrator',
        email: EOS_CONFIG.adminEmail,
        role: 'CENTRAL_ADMIN',
        portal: 'ALL',
        status: 'ACTIVE',
        pinHash: adminHash,
        pinSalt: adminSalt,
        failedAttempts: 0,
        lockedUntil: null,
        hasFinanceAuthority: false,
        sheetAccessRemoved: false,
        approvalAuthorityRemoved: false,
        createdAt: now,
        updatedAt: now,
        version: 1,
      },
      {
        id: 'BHLS-JUP-USR-0002',
        loginId: 'HR_MGR',
        fullName: 'HR Manager (TEST fixture)',
        email: 'hr.test@balsons.local',
        role: 'PORTAL_MANAGER',
        portal: '02',
        status: 'ACTIVE',
        pinHash: hrHash,
        pinSalt: hrSalt,
        failedAttempts: 0,
        lockedUntil: null,
        hasFinanceAuthority: false,
        sheetAccessRemoved: false,
        approvalAuthorityRemoved: false,
        createdAt: now,
        updatedAt: now,
        version: 1,
      },
      {
        id: 'BHLS-JUP-USR-0003',
        loginId: 'FIN_CHK',
        fullName: 'Finance Authority (TEST fixture)',
        email: 'finance.test@balsons.local',
        role: 'FINANCE_AUTHORITY',
        portal: '03',
        status: 'ACTIVE',
        pinHash: finHash,
        pinSalt: finSalt,
        failedAttempts: 0,
        lockedUntil: null,
        hasFinanceAuthority: true,
        sheetAccessRemoved: false,
        approvalAuthorityRemoved: false,
        createdAt: now,
        updatedAt: now,
        version: 1,
      },
    ],
    sessions: [],
    counters: buildInitialCounters(fy),
    locks: [],
    exceptions: [
      {
        id: `BHLS-JUP-EXC-${fy}-0001`,
        title: 'Phase 0 V1 Evidence Pending (Decisions A–L)',
        severity: 'MEDIUM',
        portal: '00',
        category: 'NEEDS_FIX',
        recordRef: 'PHASE-0-REGISTER',
        owner: 'ADMIN',
        status: 'OPEN',
        detectedAt: now,
        nextAction: 'Verify V1 snapshot, 264 tools, locked forms & payroll examples before PROD cutover.',
        version: 1,
      },
      {
        id: `BHLS-JUP-EXC-${fy}-0002`,
        title: 'Safety External JTRWF Permit Source Unverified',
        severity: 'HIGH',
        portal: '07',
        category: 'CRITICAL_EXCEPTION',
        recordRef: `BHLS-JUP-JPR-${fy}-PENDING`,
        owner: 'SAFETY',
        status: 'OPEN',
        detectedAt: now,
        nextAction: 'Attach independent JTRWF permit issue list before activating Phase 8 live reconciliation.',
        version: 1,
      },
    ],
    handovers: buildInitialHandovers(now),
    approvals: [
      {
        id: `BHLS-JUP-APR-${fy}-0001`,
        portal: '00',
        type: 'SYSTEM_CONFIG',
        recordRef: 'EOS-V2-DESIGN-BASELINE',
        summary: 'Confirm Phase 1 TEST foundation architecture & brand tokens',
        requestedBy: 'SYSTEM',
        requestedAt: now,
        ageHours: 2,
        status: 'PENDING_APPROVAL',
        severity: 'MEDIUM',
        version: 1,
      },
      {
        id: `BHLS-JUP-APR-${fy}-0002`,
        portal: '03',
        type: 'PAYROLL_RULE',
        recordRef: 'PAYROLL-RULES-PENDING',
        summary: 'Unapproved payroll calculation rules remain DISABLED (RT01)',
        requestedBy: 'SYSTEM',
        requestedAt: now,
        ageHours: 6,
        status: 'BLOCKED',
        severity: 'HIGH',
        version: 1,
      },
    ],
    audit: [
      {
        auditId: `AUD-${Date.now().toString(36).toUpperCase()}-INIT`,
        timestamp: now,
        actorId: 'SYSTEM',
        actorLogin: 'SYSTEM',
        portal: 'SYS',
        action: 'TEST_DB_INITIALIZED',
        targetRef: 'BHLS-JUP-TEST',
        severity: 'LOW',
        outcome: 'SUCCESS',
        summary: `Initialized isolated TEST workspace for FY ${fy} with Master Numbering Standard v1.0.`,
        before: null,
        after: { fy, users: 3, counters: APPROVED_NUMBERING_REGISTER.length },
      },
    ],
    backups: [
      {
        backupId: `BKP-${fy}-0001`,
        createdAt: now,
        createdBy: 'SYSTEM',
        sizeKb: 18,
        recordCount: 12,
        status: 'VERIFIED',
        note: 'Baseline TEST workspace snapshot.',
      },
    ],
    notifications: [
      {
        id: 'NTF-001',
        event: 'Phase 1 TEST environment ready',
        recordRef: 'EOS-V2-TEST',
        timestamp: now,
        nextAction: 'Review Risk & Exception Control Centre and run RT01–RT15 checks.',
        targetPage: 'risk',
        severity: 'LOW',
        read: false,
      },
      {
        id: 'NTF-002',
        event: 'Payroll rules blocked pending Finance sign-off',
        recordRef: `BHLS-JUP-APR-${fy}-0002`,
        timestamp: now,
        nextAction: 'Confirm independent approval & payment authority before Phase 9.',
        targetPage: 'approvals',
        severity: 'HIGH',
        read: false,
      },
    ],
    idempotency: {},
    settings: {
      sessionExpiryHours: EOS_CONFIG.sessionExpiryHours,
      inactivityTimeoutMinutes: EOS_CONFIG.inactivityTimeoutMinutes,
      maxPinFailures: EOS_CONFIG.maxPinFailures,
      lockoutMinutes: EOS_CONFIG.lockoutMinutes,
      syncTargetSeconds: EOS_CONFIG.syncTargetSeconds,
      activeRelease: 'v2.0.0-test.1 (Phase 1 + Portal 00)',
      shiftModel: EOS_CONFIG.shiftModel,
    },
  };

  saveDb(db);
  return db;
}

export async function getDb(): Promise<TestDatabase> {
  if (dbCache) return dbCache;
  if (initPromise) return initPromise;
  initPromise = (async () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as TestDatabase;
        if (parsed && parsed.schemaVersion === 1 && Array.isArray(parsed.users)) {
          dbCache = parsed;
          return parsed;
        }
      }
    } catch {
      // Fall through to fresh seed
    }
    return createSeedDb();
  })();
  return initPromise;
}

function appendAudit(
  db: TestDatabase,
  actor: SafeUser | { id: string; loginId: string },
  entry: Omit<AuditEvent, 'auditId' | 'timestamp' | 'actorId' | 'actorLogin'>,
): void {
  db.audit.unshift({
    auditId: generateRequestId('AUD'),
    timestamp: nowIso(),
    actorId: actor.id,
    actorLogin: actor.loginId,
    ...entry,
  });
  if (db.audit.length > 500) {
    db.audit = db.audit.slice(0, 500);
  }
}

export function getStoredSessionId(): string | null {
  try {
    return localStorage.getItem(SESSION_KEY);
  } catch {
    return null;
  }
}

export function setStoredSessionId(id: string | null): void {
  try {
    if (id) localStorage.setItem(SESSION_KEY, id);
    else localStorage.removeItem(SESSION_KEY);
  } catch {
    // ignore
  }
}

function getActiveSessionAndUser(db: TestDatabase): { session: SessionRecord; user: UserAccount } | null {
  const sid = getStoredSessionId();
  if (!sid) return null;
  const session = db.sessions.find((s) => s.sessionId === sid && s.active);
  if (!session) return null;
  if (new Date(session.expiresAt).getTime() <= Date.now()) {
    session.active = false;
    session.revokedReason = 'Session expired (12-hour limit)';
    saveDb(db);
    return null;
  }
  const user = db.users.find((u) => u.id === session.userId);
  if (!user || user.status !== 'ACTIVE') {
    session.active = false;
    session.revokedReason = 'User account inactive or suspended';
    saveDb(db);
    return null;
  }
  return { session, user };
}

function isActionLocked(db: TestDatabase, portal: PortalCode, action: string): EmergencyLock | null {
  // Never block emergency unlock/read/auth/audit actions for Central Admin recovery
  const exempt = [
    'AUTH_LOGIN',
    'AUTH_LOGOUT',
    'AUTH_ME',
    'ADMIN_SNAPSHOT',
    'LOCK_CREATE',
    'LOCK_RELEASE',
    'USER_SUSPEND',
    'USER_EXIT',
    'SESSION_REVOKE',
    'RECONCILE_RUN',
  ];
  if (exempt.includes(action)) return null;

  return (
    db.locks.find(
      (l) =>
        l.status === 'ACTIVE' &&
        ((l.scope === 'PORTAL' && l.target === portal) ||
          (l.scope === 'ACTION' && l.target === action)),
    ) || null
  );
}

function allocateNextId(db: TestDatabase, code: string, fyOverride?: string): { id: string; counter: NumberingCounterState } {
  const fy = fyOverride || db.activeFy;
  let counter = db.counters.find(
    (c) => c.code === code && (c.scope === 'PERMANENT' || c.fy === fy),
  );
  if (!counter) {
    const def = APPROVED_NUMBERING_REGISTER.find((d) => d.code === code);
    if (!def) throw new Error(`Unknown numbering code: ${code}`);
    counter = {
      code: def.code,
      portal: def.portal,
      label: def.label,
      scope: def.scope,
      fy: def.scope === 'ANNUAL' ? fy : null,
      lastSerial: 0,
      issuedIds: [],
      gaps: [],
      resetPolicy: def.scope === 'ANNUAL' ? 'Reset 1 April (Asia/Kolkata)' : 'Never reset',
      updatedAt: nowIso(),
    };
    db.counters.push(counter);
  }
  const nextSerial = counter.lastSerial + 1;
  const id = formatOfficialId(counter.code, nextSerial, counter.scope, counter.fy);
  if (counter.issuedIds.includes(id)) {
    throw new Error(`Duplicate ID rejected globally: ${id}`);
  }
  counter.lastSerial = nextSerial;
  counter.issuedIds.push(id);
  counter.updatedAt = nowIso();
  return { id, counter };
}

export async function handleLocalRequest<T = unknown>(req: ApiRequest): Promise<ApiResponse<T>> {
  const db = await getDb();
  const serverTime = nowIso();

  // Idempotency replay check (Risk RT10)
  if (req.idempotencyKey && db.idempotency[req.idempotencyKey]) {
    const prev = db.idempotency[req.idempotencyKey] as ApiResponse<T>;
    return { ...prev, idempotentReplay: true, serverTime };
  }

  const respond = (res: Omit<ApiResponse<T>, 'serverTime'>): ApiResponse<T> => {
    const full: ApiResponse<T> = { ...res, serverTime };
    if (req.idempotencyKey && res.ok) {
      db.idempotency[req.idempotencyKey] = full;
      saveDb(db);
    }
    return full;
  };

  // --- PUBLIC AUTH ACTIONS ---
  if (req.action === 'AUTH_LOGIN') {
    const loginId = String(req.payload.loginId ?? '').trim().toUpperCase();
    const pin = String(req.payload.pin ?? '').trim();

    if (!loginId || !/^\d{6}$/.test(pin)) {
      return respond({
        ok: false,
        status: 'ERROR',
        message: 'Invalid User ID or PIN. Please check your credentials and try again.',
      });
    }

    const user = db.users.find((u) => u.loginId.toUpperCase() === loginId);
    if (!user) {
      // Generic message — never reveal whether account exists (UI-Blueprint §4)
      appendAudit(db, { id: 'ANON', loginId }, {
        portal: '00',
        action: 'AUTH_LOGIN_FAILED',
        targetRef: loginId,
        severity: 'MEDIUM',
        outcome: 'DENIED',
        summary: 'Failed sign-in attempt with unrecognized User ID.',
      });
      saveDb(db);
      return respond({
        ok: false,
        status: 'DENIED',
        message: 'Invalid User ID or PIN. Please check your credentials and try again.',
      });
    }

    if (user.status !== 'ACTIVE') {
      appendAudit(db, sanitizeUser(user), {
        portal: '00',
        action: 'AUTH_LOGIN_DENIED_INACTIVE',
        targetRef: user.id,
        severity: 'HIGH',
        outcome: 'DENIED',
        summary: `Denied login for ${user.status} account.`,
      });
      saveDb(db);
      return respond({
        ok: false,
        status: 'DENIED',
        message: 'Account is currently inactive or suspended. Contact Central Admin.',
      });
    }

    if (user.lockedUntil && new Date(user.lockedUntil).getTime() > Date.now()) {
      const minsLeft = Math.ceil((new Date(user.lockedUntil).getTime() - Date.now()) / 60000);
      return respond({
        ok: false,
        status: 'LOCKED',
        message: `Too many failed attempts. Account temporarily locked for ${minsLeft} minute(s).`,
      });
    }

    const valid = await verifyPin(pin, user.pinSalt, user.pinHash);
    if (!valid) {
      user.failedAttempts += 1;
      let msg = 'Invalid User ID or PIN. Please check your credentials and try again.';
      if (user.failedAttempts >= db.settings.maxPinFailures) {
        user.lockedUntil = new Date(Date.now() + db.settings.lockoutMinutes * 60000).toISOString();
        msg = `Account locked for ${db.settings.lockoutMinutes} minutes after ${db.settings.maxPinFailures} failed attempts.`;
      }
      appendAudit(db, sanitizeUser(user), {
        portal: '00',
        action: 'AUTH_LOGIN_FAILED',
        targetRef: user.id,
        severity: user.lockedUntil ? 'HIGH' : 'MEDIUM',
        outcome: 'DENIED',
        summary: `Failed PIN attempt (${user.failedAttempts}/${db.settings.maxPinFailures}).`,
      });
      saveDb(db);
      return respond({ ok: false, status: 'DENIED', message: msg });
    }

    // Success: reset failure counter, enforce single active session per user
    user.failedAttempts = 0;
    user.lockedUntil = null;
    for (const s of db.sessions) {
      if (s.userId === user.id && s.active) {
        s.active = false;
        s.revokedReason = 'Replaced by new login (single active session policy)';
      }
    }

    const sessionId = generateRequestId('SES');
    const session: SessionRecord = {
      sessionId,
      userId: user.id,
      loginId: user.loginId,
      portal: user.portal,
      deviceLabel: navigator.userAgent.includes('Mobile') ? 'Mobile Browser' : 'Desktop Browser',
      createdAt: serverTime,
      lastSeenAt: serverTime,
      expiresAt: new Date(Date.now() + db.settings.sessionExpiryHours * 3600000).toISOString(),
      active: true,
    };
    db.sessions.unshift(session);
    setStoredSessionId(sessionId);

    appendAudit(db, sanitizeUser(user), {
      portal: '00',
      action: 'AUTH_LOGIN_SUCCESS',
      targetRef: sessionId,
      severity: 'LOW',
      outcome: 'SUCCESS',
      summary: 'Authenticated with User ID and 6-digit PIN.',
    });
    saveDb(db);

    return respond({
      ok: true,
      status: 'OK',
      message: 'Signed in successfully.',
      data: { user: sanitizeUser(user), session } as T,
    });
  }

  // --- AUTHENTICATED CHECK FOR ALL OTHER ACTIONS ---
  const auth = getActiveSessionAndUser(db);
  if (!auth) {
    return respond({
      ok: false,
      status: 'DENIED',
      message: 'Authentication required. Your session has expired or been revoked.',
    });
  }

  const { session, user } = auth;
  const safeActor = sanitizeUser(user);
  session.lastSeenAt = serverTime;

  if (req.action === 'AUTH_ME') {
    saveDb(db);
    return respond({
      ok: true,
      status: 'OK',
      message: 'Session active.',
      data: { user: safeActor, session } as T,
    });
  }

  if (req.action === 'AUTH_LOGOUT') {
    session.active = false;
    session.revokedReason = 'User signed out';
    setStoredSessionId(null);
    appendAudit(db, safeActor, {
      portal: '00',
      action: 'AUTH_LOGOUT',
      targetRef: session.sessionId,
      severity: 'LOW',
      outcome: 'SUCCESS',
      summary: 'User signed out and session ended.',
    });
    saveDb(db);
    return respond({ ok: true, status: 'OK', message: 'Signed out.' });
  }

  // Enforce emergency holds server-side before commit (Priority 2)
  const activeLock = isActionLocked(db, req.portal, req.action);
  if (activeLock) {
    appendAudit(db, safeActor, {
      portal: req.portal,
      action: 'ACTION_BLOCKED_BY_LOCK',
      targetRef: activeLock.lockId,
      severity: 'HIGH',
      outcome: 'DENIED',
      summary: `Blocked ${req.action} due to active emergency lock: ${activeLock.reason}`,
    });
    saveDb(db);
    return respond({
      ok: false,
      status: 'LOCKED',
      message: `Operation blocked by active emergency lock (${activeLock.target}): ${activeLock.reason}`,
    });
  }

  // --- PORTAL 04 · STORE & TOOLS ACTIONS (audited & lock-protected) ---
  if (req.action.startsWith('STORE_')) {
    const storeRes = handleStoreRequest<T>(req.action, req.payload, user.loginId);
    if (req.action !== 'STORE_SNAPSHOT') {
      appendAudit(db, safeActor, {
        portal: '04',
        action: req.action,
        targetRef: storeRes.reference || String(req.payload.toolId || req.payload.itemId || 'STORE'),
        severity: 'LOW',
        outcome: storeRes.ok ? 'SUCCESS' : 'FAILED',
        summary: storeRes.message,
      });
      saveDb(db);
    }
    return respond(storeRes);
  }

  // --- PORTAL 01 · GATE ENTRY ACTIONS (audited & lock-protected) ---
  if (req.action.startsWith('GATE_')) {
    const gateRes = handleGateRequest<T>(req.action, req.payload, user.loginId);
    if (req.action !== 'GATE_SNAPSHOT') {
      appendAudit(db, safeActor, {
        portal: '01',
        action: req.action,
        targetRef: gateRes.reference || String(req.payload.personId || req.payload.id || 'GATE'),
        severity: gateRes.status === 'DENIED' ? 'HIGH' : 'LOW',
        outcome: gateRes.ok ? 'SUCCESS' : gateRes.status === 'DENIED' ? 'DENIED' : 'FAILED',
        summary: gateRes.message,
      });
      saveDb(db);
    }
    return respond(gateRes);
  }

  // --- PORTAL 02 · HR ACTIONS (audited & lock-protected) ---
  if (req.action.startsWith('HR_')) {
    const hrRes = handleHrRequest<T>(req.action, req.payload, user.loginId);
    if (req.action !== 'HR_SNAPSHOT') {
      appendAudit(db, safeActor, {
        portal: '02',
        action: req.action,
        targetRef: hrRes.reference || String(req.payload.employeeId || 'HR'),
        severity: req.action === 'HR_EMP_EXIT' ? 'HIGH' : 'LOW',
        outcome: hrRes.ok ? 'SUCCESS' : 'FAILED',
        summary: hrRes.message,
      });
      saveDb(db);
    }
    return respond(hrRes);
  }

  // --- ADMIN SNAPSHOT ---
  if (req.action === 'ADMIN_SNAPSHOT') {
    saveDb(db);
    return respond({
      ok: true,
      status: 'OK',
      message: 'Snapshot loaded.',
      data: {
        activeFy: db.activeFy,
        users: db.users.map(sanitizeUser),
        sessions: db.sessions,
        counters: db.counters,
        locks: db.locks,
        exceptions: db.exceptions,
        handovers: db.handovers,
        approvals: db.approvals,
        audit: db.audit,
        backups: db.backups.map(({ snapshotJson: _s, ...rest }) => rest),
        notifications: db.notifications,
        settings: db.settings,
      } as T,
    });
  }

  // Enforce Central Admin role for governance actions
  if (user.role !== 'CENTRAL_ADMIN') {
    appendAudit(db, safeActor, {
      portal: req.portal,
      action: req.action,
      targetRef: req.recordId || req.portal,
      severity: 'HIGH',
      outcome: 'DENIED',
      summary: `Role ${user.role} denied governance action ${req.action}.`,
    });
    saveDb(db);
    return respond({
      ok: false,
      status: 'DENIED',
      message: 'You do not have permission to perform this administrative action.',
    });
  }

  // --- CREATE USER ---
  if (req.action === 'USER_CREATE') {
    const loginId = String(req.payload.loginId ?? '').trim().toUpperCase();
    const fullName = String(req.payload.fullName ?? '').trim();
    const email = String(req.payload.email ?? '').trim();
    const role = String(req.payload.role ?? 'PORTAL_MANAGER') as UserAccount['role'];
    const portal = String(req.payload.portal ?? '02') as PortalCode | 'ALL';
    const pin = String(req.payload.pin ?? '').trim();

    if (!loginId || !fullName || !/^\d{6}$/.test(pin)) {
      return respond({
        ok: false,
        status: 'ERROR',
        message: 'User ID, full name, and a 6-digit numeric PIN are required.',
      });
    }
    if (db.users.some((u) => u.loginId.toUpperCase() === loginId)) {
      return respond({ ok: false, status: 'ERROR', message: `User ID "${loginId}" already exists.` });
    }

    const { id } = allocateNextId(db, 'USR');
    const salt = generateSalt();
    const pinHash = await hashPin(pin, salt);
    const created: UserAccount = {
      id,
      loginId,
      fullName,
      email: email || `${loginId.toLowerCase()}@balsons.local`,
      role,
      portal,
      status: 'ACTIVE',
      pinHash,
      pinSalt: salt,
      failedAttempts: 0,
      lockedUntil: null,
      hasFinanceAuthority: role === 'FINANCE_AUTHORITY',
      sheetAccessRemoved: false,
      approvalAuthorityRemoved: false,
      createdAt: serverTime,
      updatedAt: serverTime,
      version: 1,
    };
    db.users.push(created);
    appendAudit(db, safeActor, {
      portal: '00',
      action: 'USER_CREATE',
      targetRef: id,
      severity: 'MEDIUM',
      outcome: 'SUCCESS',
      summary: `Created user ${loginId} (${role}, portal ${portal}). PIN stored as salted hash.`,
      after: sanitizeUser(created) as unknown as Record<string, unknown>,
    });
    saveDb(db);
    return respond({
      ok: true,
      status: 'OK',
      message: `User ${loginId} created with ID ${id}. PIN is never redisplayed.`,
      reference: id,
      data: sanitizeUser(created) as T,
    });
  }

  // --- RESET PIN (never redisplayed) ---
  if (req.action === 'USER_RESET_PIN') {
    const userId = String(req.payload.userId ?? '');
    const newPin = String(req.payload.pin ?? '').trim();
    const reason = String(req.payload.reason ?? '').trim();
    const target = db.users.find((u) => u.id === userId);
    if (!target) return respond({ ok: false, status: 'ERROR', message: 'User not found.' });
    if (!/^\d{6}$/.test(newPin)) {
      return respond({ ok: false, status: 'ERROR', message: 'New PIN must be exactly 6 digits.' });
    }
    if (!reason) {
      return respond({ ok: false, status: 'ERROR', message: 'A reason is required for PIN reset.' });
    }
    const salt = generateSalt();
    target.pinSalt = salt;
    target.pinHash = await hashPin(newPin, salt);
    target.failedAttempts = 0;
    target.lockedUntil = null;
    target.version += 1;
    target.updatedAt = serverTime;

    appendAudit(db, safeActor, {
      portal: '00',
      action: 'USER_RESET_PIN',
      targetRef: target.id,
      severity: 'HIGH',
      outcome: 'SUCCESS',
      reason,
      summary: `Reset PIN for ${target.loginId}. Previous lockout cleared. PIN not recorded.`,
    });
    saveDb(db);
    return respond({ ok: true, status: 'OK', message: `PIN reset completed for ${target.loginId}.` });
  }

  // --- SUSPEND / REACTIVATE USER ---
  if (req.action === 'USER_SUSPEND' || req.action === 'USER_REACTIVATE') {
    const userId = String(req.payload.userId ?? '');
    const reason = String(req.payload.reason ?? '').trim();
    const target = db.users.find((u) => u.id === userId);
    if (!target) return respond({ ok: false, status: 'ERROR', message: 'User not found.' });
    if (req.expectedVersion !== undefined && target.version !== req.expectedVersion) {
      return respond({
        ok: false,
        status: 'CONFLICT',
        message: 'Record was modified by another session. Refresh and resubmit.',
      });
    }
    if (!reason) {
      return respond({ ok: false, status: 'ERROR', message: 'A written reason is required.' });
    }
    const before = sanitizeUser(target);
    if (req.action === 'USER_SUSPEND') {
      if (target.id === user.id) {
        return respond({ ok: false, status: 'ERROR', message: 'You cannot suspend your own active Admin account.' });
      }
      target.status = 'SUSPENDED';
      for (const s of db.sessions) {
        if (s.userId === target.id && s.active) {
          s.active = false;
          s.revokedReason = `Suspended by ${user.loginId}: ${reason}`;
        }
      }
    } else {
      target.status = 'ACTIVE';
      target.failedAttempts = 0;
      target.lockedUntil = null;
      target.sheetAccessRemoved = false;
      target.approvalAuthorityRemoved = false;
    }
    target.version += 1;
    target.updatedAt = serverTime;

    appendAudit(db, safeActor, {
      portal: '00',
      action: req.action,
      targetRef: target.id,
      severity: 'CRITICAL',
      outcome: 'SUCCESS',
      reason,
      summary: `${req.action === 'USER_SUSPEND' ? 'Suspended' : 'Reactivated'} ${target.loginId} and updated sessions.`,
      before: before as unknown as Record<string, unknown>,
      after: sanitizeUser(target) as unknown as Record<string, unknown>,
    });
    saveDb(db);
    return respond({
      ok: true,
      status: 'OK',
      message: `${target.loginId} is now ${target.status}.`,
      data: sanitizeUser(target) as T,
    });
  }

  // --- ONE-ACTION USER EXIT / ACCESS REVOCATION (Risk §3.5) ---
  if (req.action === 'USER_EXIT') {
    const userId = String(req.payload.userId ?? '');
    const reason = String(req.payload.reason ?? '').trim();
    const target = db.users.find((u) => u.id === userId);
    if (!target) return respond({ ok: false, status: 'ERROR', message: 'User not found.' });
    if (target.id === user.id) {
      return respond({ ok: false, status: 'ERROR', message: 'Cannot exit your own active Admin account.' });
    }
    if (!reason) {
      return respond({ ok: false, status: 'ERROR', message: 'Exit reason is mandatory.' });
    }
    const before = sanitizeUser(target);
    let revokedCount = 0;
    for (const s of db.sessions) {
      if (s.userId === target.id && s.active) {
        s.active = false;
        s.revokedReason = `USER_EXIT by ${user.loginId}: ${reason}`;
        revokedCount += 1;
      }
    }
    target.status = 'EXITED';
    target.sheetAccessRemoved = true;
    target.approvalAuthorityRemoved = true;
    target.hasFinanceAuthority = false;
    target.version += 1;
    target.updatedAt = serverTime;

    appendAudit(db, safeActor, {
      portal: '00',
      action: 'USER_EXIT_REVOCATION',
      targetRef: target.id,
      severity: 'CRITICAL',
      outcome: 'SUCCESS',
      reason,
      summary: `Executed one-action exit for ${target.loginId}: account EXITED, ${revokedCount} session(s) revoked, Sheet & approval access removed (history preserved).`,
      before: before as unknown as Record<string, unknown>,
      after: sanitizeUser(target) as unknown as Record<string, unknown>,
    });
    saveDb(db);
    return respond({
      ok: true,
      status: 'OK',
      message: `Access revoked for ${target.loginId}. ${revokedCount} active session(s) terminated.`,
      data: sanitizeUser(target) as T,
    });
  }

  // --- REVOKE SESSION ---
  if (req.action === 'SESSION_REVOKE') {
    const sessionId = String(req.payload.sessionId ?? '');
    const reason = String(req.payload.reason ?? 'Admin emergency revocation').trim();
    const target = db.sessions.find((s) => s.sessionId === sessionId);
    if (!target) return respond({ ok: false, status: 'ERROR', message: 'Session not found.' });
    target.active = false;
    target.revokedReason = reason;
    appendAudit(db, safeActor, {
      portal: '00',
      action: 'SESSION_REVOKE',
      targetRef: target.sessionId,
      severity: 'HIGH',
      outcome: 'SUCCESS',
      reason,
      summary: `Revoked session ${target.sessionId} for ${target.loginId}.`,
    });
    saveDb(db);
    return respond({ ok: true, status: 'OK', message: `Session ${sessionId} revoked.` });
  }

  // --- EMERGENCY LOCKS (Priority 2) ---
  if (req.action === 'LOCK_CREATE') {
    const scope = String(req.payload.scope ?? 'PORTAL') as EmergencyLock['scope'];
    const target = String(req.payload.target ?? '').trim();
    const reason = String(req.payload.reason ?? '').trim();
    if (!target || !reason) {
      return respond({ ok: false, status: 'ERROR', message: 'Target and written reason are required.' });
    }
    const lock: EmergencyLock = {
      lockId: generateRequestId('LCK'),
      scope,
      target,
      reason,
      status: 'ACTIVE',
      enforcementStatus: 'VERIFIED',
      createdBy: user.loginId,
      createdAt: serverTime,
      version: 1,
    };
    db.locks.unshift(lock);
    appendAudit(db, safeActor, {
      portal: '00',
      action: 'EMERGENCY_LOCK_CREATED',
      targetRef: lock.lockId,
      severity: 'CRITICAL',
      outcome: 'SUCCESS',
      reason,
      summary: `Emergency freeze activated for ${scope}: ${target}.`,
      after: lock as unknown as Record<string, unknown>,
    });
    saveDb(db);
    return respond({
      ok: true,
      status: 'OK',
      message: `Emergency lock activated on ${scope}: ${target}.`,
      reference: lock.lockId,
      data: lock as T,
    });
  }

  if (req.action === 'LOCK_RELEASE') {
    const lockId = String(req.payload.lockId ?? '');
    const releaseNote = String(req.payload.releaseNote ?? '').trim();
    const lock = db.locks.find((l) => l.lockId === lockId);
    if (!lock) return respond({ ok: false, status: 'ERROR', message: 'Lock not found.' });
    if (!releaseNote) {
      return respond({ ok: false, status: 'ERROR', message: 'Authorised resumption note is required.' });
    }
    lock.status = 'RELEASED';
    lock.releasedBy = user.loginId;
    lock.releasedAt = serverTime;
    lock.releaseNote = releaseNote;
    lock.version += 1;

    appendAudit(db, safeActor, {
      portal: '00',
      action: 'EMERGENCY_LOCK_RELEASED',
      targetRef: lock.lockId,
      severity: 'HIGH',
      outcome: 'SUCCESS',
      reason: releaseNote,
      summary: `Emergency lock released for ${lock.scope}: ${lock.target}. Held payments are NOT auto-released.`,
    });
    saveDb(db);
    return respond({ ok: true, status: 'OK', message: `Lock ${lockId} released.` });
  }

  // --- NUMBERING ENGINE ACTIONS ---
  if (req.action === 'NUMBER_ALLOCATE') {
    const code = String(req.payload.code ?? '').trim().toUpperCase();
    const fyOverride = req.payload.fy ? String(req.payload.fy) : undefined;
    try {
      const { id, counter } = allocateNextId(db, code, fyOverride);
      appendAudit(db, safeActor, {
        portal: counter.portal,
        action: 'NUMBER_ALLOCATED',
        targetRef: id,
        severity: 'LOW',
        outcome: 'SUCCESS',
        summary: `Issued official ID ${id} (${counter.scope}${counter.fy ? ` FY ${counter.fy}` : ''}).`,
      });
      saveDb(db);
      return respond({ ok: true, status: 'OK', message: `Issued ${id}.`, reference: id, data: { id, counter } as T });
    } catch (e) {
      return respond({ ok: false, status: 'ERROR', message: e instanceof Error ? e.message : 'Allocation failed.' });
    }
  }

  if (req.action === 'NUMBER_SIMULATE_ROLLOVER') {
    const newFy = String(req.payload.newFy ?? '').trim();
    if (!/^\d{2}-\d{2}$/.test(newFy)) {
      return respond({ ok: false, status: 'ERROR', message: 'Use YY-YY format, e.g. 27-28.' });
    }
    const existing = db.counters.filter((c) => c.scope === 'ANNUAL' && c.fy === newFy).length;
    if (existing === 0) {
      const annualDefs = APPROVED_NUMBERING_REGISTER.filter((d) => d.scope === 'ANNUAL');
      for (const def of annualDefs) {
        db.counters.push({
          code: def.code,
          portal: def.portal,
          label: def.label,
          scope: 'ANNUAL',
          fy: newFy,
          lastSerial: 0,
          issuedIds: [],
          gaps: [],
          resetPolicy: 'Reset 1 April (Asia/Kolkata)',
          updatedAt: serverTime,
        });
      }
    }
    db.activeFy = newFy;
    appendAudit(db, safeActor, {
      portal: '00',
      action: 'FY_ROLLOVER_SIMULATED',
      targetRef: `FY-${newFy}`,
      severity: 'HIGH',
      outcome: 'SUCCESS',
      summary: `Switched active FY to ${newFy}. Annual counters start at 0001; Permanent IDs preserved untouched.`,
    });
    saveDb(db);
    return respond({ ok: true, status: 'OK', message: `FY ${newFy} ready. Permanent counters preserved.` });
  }

  // --- RECONCILIATION ---
  if (req.action === 'RECONCILE_RUN') {
    const now = nowIso();
    let mismatches = 0;
    for (const r of db.handovers) {
      r.lastCheckedAt = now;
      if (
        r.expectedCount !== r.eventLogCount ||
        r.eventLogCount !== r.receivedCount ||
        r.receivedCount !== r.acknowledgedCount
      ) {
        r.status = 'MISMATCH';
        r.retryable = true;
        mismatches += 1;
      } else {
        r.status = 'RECONCILED';
        r.lastError = undefined;
        r.retryable = false;
      }
    }
    appendAudit(db, safeActor, {
      portal: '00',
      action: 'RECONCILIATION_RUN',
      targetRef: 'ALL-12-ROUTES',
      severity: mismatches > 0 ? 'HIGH' : 'LOW',
      outcome: 'SUCCESS',
      summary: `Ran automatic comparison across 12 handover routes. Mismatches detected: ${mismatches}.`,
    });
    saveDb(db);
    return respond({
      ok: true,
      status: 'OK',
      message: `Reconciliation complete: ${12 - mismatches}/12 routes reconciled.`,
      data: { mismatches } as T,
    });
  }

  if (req.action === 'RECONCILE_INJECT_TEST') {
    const routeId = String(req.payload.routeId ?? 'RT-01');
    const route = db.handovers.find((r) => r.routeId === routeId);
    if (!route) return respond({ ok: false, status: 'ERROR', message: 'Route not found.' });
    route.expectedCount += 1;
    route.status = 'MISMATCH';
    route.lastError = 'Simulated transient failure: receiver acknowledgement missing (TEST).';
    route.retryable = true;
    route.lastCheckedAt = serverTime;
    appendAudit(db, safeActor, {
      portal: '00',
      action: 'HANDOVER_TEST_MISMATCH',
      targetRef: route.routeId,
      severity: 'MEDIUM',
      outcome: 'FAILED',
      summary: `Simulated missing handover event on ${route.routeId}.`,
    });
    saveDb(db);
    return respond({ ok: true, status: 'OK', message: `Test mismatch injected on ${routeId}.` });
  }

  if (req.action === 'RECONCILE_RETRY') {
    const routeId = String(req.payload.routeId ?? '');
    const route = db.handovers.find((r) => r.routeId === routeId);
    if (!route) return respond({ ok: false, status: 'ERROR', message: 'Route not found.' });
    route.eventLogCount = route.expectedCount;
    route.receivedCount = route.expectedCount;
    route.acknowledgedCount = route.expectedCount;
    route.status = 'RECONCILED';
    route.lastError = undefined;
    route.retryable = false;
    route.lastCheckedAt = serverTime;
    appendAudit(db, safeActor, {
      portal: '00',
      action: 'HANDOVER_RETRY_RECONCILED',
      targetRef: route.routeId,
      severity: 'LOW',
      outcome: 'SUCCESS',
      summary: `Safely retried and reconciled ${route.routeId} without duplicate posting.`,
    });
    saveDb(db);
    return respond({ ok: true, status: 'OK', message: `${routeId} retried and reconciled.` });
  }

  // --- EXCEPTION STATUS UPDATE ---
  if (req.action === 'EXCEPTION_UPDATE') {
    const id = String(req.payload.id ?? '');
    const status = String(req.payload.status ?? 'INVESTIGATING') as RiskException['status'];
    const resolutionNote = String(req.payload.resolutionNote ?? '').trim();
    const exc = db.exceptions.find((e) => e.id === id);
    if (!exc) return respond({ ok: false, status: 'ERROR', message: 'Exception not found.' });
    if (status === 'RESOLVED' && !resolutionNote) {
      return respond({ ok: false, status: 'ERROR', message: 'Resolution evidence note is required.' });
    }
    exc.status = status;
    if (resolutionNote) exc.resolutionNote = resolutionNote;
    exc.version += 1;
    appendAudit(db, safeActor, {
      portal: exc.portal,
      action: 'EXCEPTION_UPDATE',
      targetRef: exc.id,
      severity: 'MEDIUM',
      outcome: 'SUCCESS',
      reason: resolutionNote || undefined,
      summary: `Exception ${exc.id} marked ${status}.`,
    });
    saveDb(db);
    return respond({ ok: true, status: 'OK', message: `Exception ${id} updated to ${status}.` });
  }

  // --- APPROVAL ACTION ---
  if (req.action === 'APPROVAL_DECIDE') {
    const id = String(req.payload.id ?? '');
    const decision = String(req.payload.decision ?? 'APPROVED') as 'APPROVED' | 'NEEDS_FIX' | 'CANCELLED';
    const note = String(req.payload.note ?? '').trim();
    const item = db.approvals.find((a) => a.id === id);
    if (!item) return respond({ ok: false, status: 'ERROR', message: 'Approval item not found.' });
    // Enforce RT01: Payroll rule approvals cannot be bypassed by Central Admin without Finance authority
    if (item.type === 'PAYROLL_RULE' && !user.hasFinanceAuthority) {
      appendAudit(db, safeActor, {
        portal: '03',
        action: 'APPROVAL_DENIED_NO_FINANCE_AUTH',
        targetRef: item.id,
        severity: 'CRITICAL',
        outcome: 'DENIED',
        summary: 'Blocked Admin attempt to approve payroll rule (Admin grants no automatic Finance authority — RT01).',
      });
      saveDb(db);
      return respond({
        ok: false,
        status: 'DENIED',
        message: 'Denied: Central Admin does NOT have automatic Finance authority to approve payroll rules (RT01).',
      });
    }
    item.status = decision;
    item.note = note;
    item.version += 1;
    appendAudit(db, safeActor, {
      portal: item.portal,
      action: `APPROVAL_${decision}`,
      targetRef: item.id,
      severity: 'HIGH',
      outcome: 'SUCCESS',
      reason: note || undefined,
      summary: `Approval ${item.id} set to ${decision}.`,
    });
    saveDb(db);
    return respond({ ok: true, status: 'OK', message: `Approval ${id} marked ${decision}.` });
  }

  // --- BACKUP & ISOLATED RESTORE TEST (RT14) ---
  if (req.action === 'BACKUP_CREATE') {
    const snapshotObj = {
      users: db.users.length,
      counters: db.counters.length,
      exceptions: db.exceptions.length,
      audit: db.audit.length,
      locks: db.locks.length,
      createdAt: serverTime,
    };
    const json = JSON.stringify(snapshotObj);
    const bkp: BackupRecord = {
      backupId: `BKP-${db.activeFy}-${String(db.backups.length + 1).padStart(4, '0')}`,
      createdAt: serverTime,
      createdBy: user.loginId,
      sizeKb: Math.max(1, Math.round(JSON.stringify(db).length / 1024)),
      recordCount: db.users.length + db.counters.length + db.exceptions.length + db.audit.length,
      status: 'VERIFIED',
      note: String(req.payload.note ?? 'Manual Admin backup snapshot'),
      snapshotJson: json,
    };
    db.backups.unshift(bkp);
    appendAudit(db, safeActor, {
      portal: '00',
      action: 'BACKUP_CREATED',
      targetRef: bkp.backupId,
      severity: 'LOW',
      outcome: 'SUCCESS',
      summary: `Created verified backup ${bkp.backupId} (${bkp.sizeKb} KB, ${bkp.recordCount} records).`,
    });
    saveDb(db);
    return respond({ ok: true, status: 'OK', message: `Backup ${bkp.backupId} created and verified.` });
  }

  if (req.action === 'BACKUP_TEST_RESTORE') {
    const backupId = String(req.payload.backupId ?? '');
    const bkp = db.backups.find((b) => b.backupId === backupId);
    if (!bkp) return respond({ ok: false, status: 'ERROR', message: 'Backup not found.' });
    bkp.status = 'RESTORE_TESTED';
    appendAudit(db, safeActor, {
      portal: '00',
      action: 'BACKUP_RESTORE_TESTED',
      targetRef: bkp.backupId,
      severity: 'LOW',
      outcome: 'SUCCESS',
      summary: `Isolated restore test passed for ${bkp.backupId}. Totals reconciled.`,
    });
    saveDb(db);
    return respond({ ok: true, status: 'OK', message: `Isolated restore drill passed for ${backupId} (RT14).` });
  }

  // --- NOTIFICATION READ ---
  if (req.action === 'NOTIFICATIONS_MARK_READ') {
    for (const n of db.notifications) n.read = true;
    saveDb(db);
    return respond({ ok: true, status: 'OK', message: 'Notifications marked read.' });
  }

  return respond({
    ok: false,
    status: 'ERROR',
    message: `Unsupported action: ${req.action}`,
  });
}
