import React, { useState } from 'react';
import { KeyRound, Plus, ShieldOff, UserCheck, UserX } from 'lucide-react';
import { DataTable, type ColumnDef } from '../../components/ui/DataTable';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Modal } from '../../components/ui/Modal';
import { PORTALS } from '../../config/constants';
import type { AdminSnapshot } from './types';
import type { PortalCode, SafeUser, UserAccount } from '../../types/eos';

interface UsersAndExitPageProps {
  snapshot: AdminSnapshot;
  currentUserId: string;
  onAction: (action: string, payload: Record<string, unknown>, options?: { expectedVersion?: number }) => Promise<boolean>;
}

export const UsersAndExitPage: React.FC<UsersAndExitPageProps> = ({
  snapshot,
  currentUserId,
  onAction,
}) => {
  const [createOpen, setCreateOpen] = useState(false);
  const [loginId, setLoginId] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserAccount['role']>('PORTAL_MANAGER');
  const [portal, setPortal] = useState<PortalCode | 'ALL'>('02');
  const [pin, setPin] = useState('');

  const [resetTarget, setResetTarget] = useState<SafeUser | null>(null);
  const [resetPin, setResetPin] = useState('');
  const [resetReason, setResetReason] = useState('');

  const [exitTarget, setExitTarget] = useState<SafeUser | null>(null);
  const [exitReason, setExitReason] = useState('');

  const [suspendTarget, setSuspendTarget] = useState<SafeUser | null>(null);
  const [suspendReason, setSuspendReason] = useState('');

  const columns: ColumnDef<SafeUser>[] = [
    {
      key: 'id',
      header: 'Internal ID',
      sortable: true,
      sortValue: (u) => u.id,
      render: (u) => <span className="mono">{u.id}</span>,
    },
    {
      key: 'loginId',
      header: 'User ID',
      sortable: true,
      sortValue: (u) => u.loginId,
      render: (u) => (
        <div>
          <strong className="mono">{u.loginId}</strong>
          <div className="text-small text-muted">{u.fullName}</div>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Role & Finance Auth',
      render: (u) => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <span>{u.role.replace(/_/g, ' ')}</span>
          {u.hasFinanceAuthority ? (
            <StatusBadge label="Finance Auth" variant="teal" />
          ) : (
            <span className="text-small text-muted">No Finance Auth</span>
          )}
        </div>
      ),
    },
    {
      key: 'portal',
      header: 'Portal',
      render: (u) => <span className="mono">{u.portal}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      sortValue: (u) => u.status,
      render: (u) => (
        <StatusBadge
          label={u.status}
          variant={u.status === 'ACTIVE' ? 'success' : u.status === 'SUSPENDED' ? 'warning' : 'danger'}
        />
      ),
    },
    {
      key: 'version',
      header: 'Ver',
      align: 'right',
      render: (u) => <span className="mono">v{u.version}</span>,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (u) => (
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {u.status === 'ACTIVE' && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={(e) => {
                e.stopPropagation();
                setResetTarget(u);
                setResetPin('');
                setResetReason('');
              }}
              title="Reset PIN (never redisplayed)"
            >
              <KeyRound size={13} /> Reset PIN
            </button>
          )}
          {u.id !== currentUserId && u.status === 'ACTIVE' && (
            <>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={(e) => {
                  e.stopPropagation();
                  setSuspendTarget(u);
                  setSuspendReason('');
                }}
              >
                <ShieldOff size={13} /> Suspend
              </button>
              <button
                type="button"
                className="btn btn-danger-outline btn-sm"
                onClick={(e) => {
                  e.stopPropagation();
                  setExitTarget(u);
                  setExitReason('');
                }}
              >
                <UserX size={13} /> User Exit
              </button>
            </>
          )}
          {u.id !== currentUserId && u.status === 'SUSPENDED' && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={(e) => {
                e.stopPropagation();
                onAction(
                  'USER_REACTIVATE',
                  { userId: u.id, reason: 'Authorised Admin reactivation' },
                  { expectedVersion: u.version },
                );
              }}
            >
              <UserCheck size={13} /> Reactivate
            </button>
          )}
        </div>
      ),
    },
  ];

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await onAction('USER_CREATE', {
      loginId,
      fullName,
      email,
      role,
      portal,
      pin,
    });
    if (ok) {
      setCreateOpen(false);
      setLoginId('');
      setFullName('');
      setEmail('');
      setPin('');
    }
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Users, PINs &amp; Access Revocation</h1>
          <p className="page-subtitle">
            Admin-issued User ID + 6-digit hashed PIN. Central Admin grants no automatic Finance authority.
          </p>
        </div>
        <div className="page-actions">
          <button type="button" className="btn btn-primary" onClick={() => setCreateOpen(true)}>
            <Plus size={16} /> Create User
          </button>
        </div>
      </div>

      <DataTable
        rows={snapshot.users}
        columns={columns}
        rowKey={(u) => u.id}
        searchPlaceholder="Search ID, User ID, name, role…"
        searchText={(u) => `${u.id} ${u.loginId} ${u.fullName} ${u.role} ${u.email}`}
        exportFilename="balsons-eos-users.csv"
        exportRow={(u) => ({
          id: u.id,
          loginId: u.loginId,
          fullName: u.fullName,
          role: u.role,
          portal: u.portal,
          status: u.status,
          hasFinanceAuthority: u.hasFinanceAuthority,
          sheetAccessRemoved: u.sheetAccessRemoved,
          approvalAuthorityRemoved: u.approvalAuthorityRemoved,
          version: u.version,
        })}
      />

      {/* Create User Modal */}
      <Modal
        open={createOpen}
        title="Create Portal User"
        wide
        onClose={() => setCreateOpen(false)}
        footer={
          <>
            <button type="button" className="btn btn-ghost" onClick={() => setCreateOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="create-user-form" className="btn btn-primary">
              Issue ID &amp; Create
            </button>
          </>
        }
      >
        <form id="create-user-form" onSubmit={handleCreate} className="form-grid">
          <div className="form-field">
            <label className="form-label">
              User ID <span className="req">*</span>
            </label>
            <input
              className="input mono"
              value={loginId}
              onChange={(e) => setLoginId(e.target.value.toUpperCase())}
              placeholder="e.g. GATE_MGR"
              required
            />
          </div>
          <div className="form-field">
            <label className="form-label">
              Full Name <span className="req">*</span>
            </label>
            <input
              className="input"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
          </div>
          <div className="form-field">
            <label className="form-label">Email</label>
            <input
              type="email"
              className="input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="user@balsons.local"
            />
          </div>
          <div className="form-field">
            <label className="form-label">
              Initial 6-Digit PIN <span className="req">*</span>
            </label>
            <input
              type="password"
              inputMode="numeric"
              maxLength={6}
              pattern="\d{6}"
              className="input pin-input"
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
              required
            />
            <span className="form-hint">Stored salted &amp; hashed. Never redisplayed after creation.</span>
          </div>
          <div className="form-field">
            <label className="form-label">Role</label>
            <select
              className="select"
              value={role}
              onChange={(e) => setRole(e.target.value as UserAccount['role'])}
            >
              <option value="PORTAL_MANAGER">Portal Manager</option>
              <option value="PAYROLL_MANAGER">Payroll Manager</option>
              <option value="FINANCE_AUTHORITY">Finance Authority (independent release)</option>
              <option value="SAFETY_RECORDER">Safety Recorder (JTRWF evidence only)</option>
              <option value="CENTRAL_ADMIN">Central Admin</option>
            </select>
          </div>
          <div className="form-field">
            <label className="form-label">Assigned Portal</label>
            <select
              className="select"
              value={portal}
              onChange={(e) => setPortal(e.target.value as PortalCode | 'ALL')}
            >
              <option value="ALL">ALL (Governance)</option>
              {PORTALS.map((p) => (
                <option key={p.code} value={p.code}>
                  {p.code} · {p.name}
                </option>
              ))}
            </select>
          </div>
        </form>
      </Modal>

      {/* PIN Reset Modal */}
      <Modal
        open={Boolean(resetTarget)}
        title={`Reset PIN · ${resetTarget?.loginId}`}
        onClose={() => setResetTarget(null)}
        footer={
          <>
            <button type="button" className="btn btn-ghost" onClick={() => setResetTarget(null)}>
              Cancel
            </button>
            <button type="submit" form="reset-pin-form" className="btn btn-primary">
              Reset PIN
            </button>
          </>
        }
      >
        <form
          id="reset-pin-form"
          onSubmit={async (e) => {
            e.preventDefault();
            if (!resetTarget) return;
            const ok = await onAction('USER_RESET_PIN', {
              userId: resetTarget.id,
              pin: resetPin,
              reason: resetReason,
            });
            if (ok) setResetTarget(null);
          }}
          style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
        >
          <div className="form-field">
            <label className="form-label">
              New 6-Digit PIN <span className="req">*</span>
            </label>
            <input
              type="password"
              inputMode="numeric"
              maxLength={6}
              pattern="\d{6}"
              className="input pin-input"
              value={resetPin}
              onChange={(e) => setResetPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
              required
            />
          </div>
          <div className="form-field">
            <label className="form-label">
              Mandatory Reason <span className="req">*</span>
            </label>
            <textarea
              className="textarea"
              value={resetReason}
              onChange={(e) => setResetReason(e.target.value)}
              required
            />
          </div>
        </form>
      </Modal>

      {/* Suspend Modal */}
      <Modal
        open={Boolean(suspendTarget)}
        title={`Suspend User · ${suspendTarget?.loginId}`}
        onClose={() => setSuspendTarget(null)}
        footer={
          <>
            <button type="button" className="btn btn-ghost" onClick={() => setSuspendTarget(null)}>
              Cancel
            </button>
            <button type="submit" form="suspend-form" className="btn btn-danger">
              Suspend &amp; Revoke Sessions
            </button>
          </>
        }
      >
        <form
          id="suspend-form"
          onSubmit={async (e) => {
            e.preventDefault();
            if (!suspendTarget) return;
            const ok = await onAction(
              'USER_SUSPEND',
              { userId: suspendTarget.id, reason: suspendReason },
              { expectedVersion: suspendTarget.version },
            );
            if (ok) setSuspendTarget(null);
          }}
          style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
        >
          <div className="callout warning text-small">
            Immediate suspension blocks API calls and terminates all active sessions for {suspendTarget?.loginId}.
          </div>
          <div className="form-field">
            <label className="form-label">
              Reason <span className="req">*</span>
            </label>
            <textarea
              className="textarea"
              value={suspendReason}
              onChange={(e) => setSuspendReason(e.target.value)}
              required
            />
          </div>
        </form>
      </Modal>

      {/* One-Action User Exit Modal (Risk §3.5) */}
      <Modal
        open={Boolean(exitTarget)}
        title={`One-Action USER EXIT · ${exitTarget?.loginId}`}
        onClose={() => setExitTarget(null)}
        footer={
          <>
            <button type="button" className="btn btn-ghost" onClick={() => setExitTarget(null)}>
              Cancel
            </button>
            <button type="submit" form="exit-form" className="btn btn-danger">
              Execute Full Access Revocation
            </button>
          </>
        }
      >
        <form
          id="exit-form"
          onSubmit={async (e) => {
            e.preventDefault();
            if (!exitTarget) return;
            const ok = await onAction('USER_EXIT', {
              userId: exitTarget.id,
              reason: exitReason,
            });
            if (ok) setExitTarget(null);
          }}
          style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
        >
          <div className="callout danger text-small">
            This single controlled action will: (1) mark account EXITED, (2) revoke all active sessions, (3) flag
            Google Sheet access removed, (4) remove approval &amp; Finance authority, and (5) preserve audit history.
          </div>
          <div className="form-field">
            <label className="form-label">
              Exit Reason &amp; Effective Date <span className="req">*</span>
            </label>
            <textarea
              className="textarea"
              value={exitReason}
              onChange={(e) => setExitReason(e.target.value)}
              placeholder="e.g. Resignation effective 19-12-2026, handover complete."
              required
            />
          </div>
        </form>
      </Modal>
    </>
  );
};
