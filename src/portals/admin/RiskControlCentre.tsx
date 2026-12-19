import React, { useState } from 'react';
import { Lock, Unlock, ShieldAlert, UserX, RefreshCw } from 'lucide-react';
import { StatusBadge, SeverityBadge } from '../../components/ui/StatusBadge';
import { Modal } from '../../components/ui/Modal';
import { PORTALS, formatDateTimeIN } from '../../config/constants';
import type { AdminSnapshot } from './types';
import type { EmergencyLock, RiskException } from '../../types/eos';

interface RiskControlCentreProps {
  snapshot: AdminSnapshot;
  onAction: (action: string, payload: Record<string, unknown>) => Promise<boolean>;
}

export const RiskControlCentre: React.FC<RiskControlCentreProps> = ({ snapshot, onAction }) => {
  const [lockModalOpen, setLockModalOpen] = useState(false);
  const [lockScope, setLockScope] = useState<EmergencyLock['scope']>('PORTAL');
  const [lockTarget, setLockTarget] = useState('03');
  const [lockReason, setLockReason] = useState('');

  const [releaseTarget, setReleaseTarget] = useState<EmergencyLock | null>(null);
  const [releaseNote, setReleaseNote] = useState('');

  const [excTarget, setExcTarget] = useState<RiskException | null>(null);
  const [excStatus, setExcStatus] = useState<RiskException['status']>('RESOLVED');
  const [excNote, setExcNote] = useState('');

  const activeLocks = snapshot.locks.filter((l) => l.status === 'ACTIVE');
  const activeSessions = snapshot.sessions.filter((s) => s.active);
  const unresolvedHandovers = snapshot.handovers.filter((h) => h.status !== 'RECONCILED');

  const handleCreateLock = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await onAction('LOCK_CREATE', {
      scope: lockScope,
      target: lockTarget,
      reason: lockReason,
    });
    if (ok) {
      setLockReason('');
      setLockModalOpen(false);
    }
  };

  const handleReleaseLock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!releaseTarget) return;
    const ok = await onAction('LOCK_RELEASE', {
      lockId: releaseTarget.lockId,
      releaseNote,
    });
    if (ok) {
      setReleaseTarget(null);
      setReleaseNote('');
    }
  };

  const handleUpdateException = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!excTarget) return;
    const ok = await onAction('EXCEPTION_UPDATE', {
      id: excTarget.id,
      status: excStatus,
      resolutionNote: excNote,
    });
    if (ok) {
      setExcTarget(null);
      setExcNote('');
    }
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Risk &amp; Exception Control Centre</h1>
          <p className="page-subtitle">
            Priority 2 · One Emergency Screen: active sessions, effective locks, unresolved failures and safe retries.
          </p>
        </div>
        <div className="page-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => onAction('RECONCILE_RUN', {})}
          >
            <RefreshCw size={15} /> Reconcile All 12 Routes
          </button>
          <button type="button" className="btn btn-danger" onClick={() => setLockModalOpen(true)}>
            <Lock size={15} /> Activate Emergency Lock
          </button>
        </div>
      </div>

      {/* Effective Locks Panel */}
      <div className="panel">
        <div className="panel-header">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <ShieldAlert size={17} color={activeLocks.length > 0 ? 'var(--balsons-red)' : 'var(--status-success)'} />
            Effective Emergency Restrictions ({activeLocks.length} Active)
          </h3>
          <StatusBadge
            label={activeLocks.length > 0 ? 'HOLDS ACTIVE' : 'NO ACTIVE HOLDS'}
            variant={activeLocks.length > 0 ? 'danger' : 'success'}
          />
        </div>
        <div className="table-scroll">
          {snapshot.locks.length === 0 ? (
            <div className="empty-state">
              <h3>No emergency locks recorded</h3>
              <p className="text-small">
                Use &ldquo;Activate Emergency Lock&rdquo; to immediately freeze sensitive writes by portal or action.
              </p>
            </div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Lock ID</th>
                  <th>Scope</th>
                  <th>Target</th>
                  <th>Reason</th>
                  <th>Enforcement</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {snapshot.locks.map((l) => (
                  <tr key={l.lockId}>
                    <td className="mono">{l.lockId}</td>
                    <td>{l.scope}</td>
                    <td className="mono">{l.target}</td>
                    <td>{l.reason}</td>
                    <td>
                      <StatusBadge label={l.enforcementStatus} variant="info" />
                    </td>
                    <td>
                      <StatusBadge
                        label={l.status}
                        variant={l.status === 'ACTIVE' ? 'danger' : 'neutral'}
                      />
                    </td>
                    <td>
                      {l.status === 'ACTIVE' ? (
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => setReleaseTarget(l)}
                        >
                          <Unlock size={13} /> Release
                        </button>
                      ) : (
                        <span className="text-small text-muted">By {l.releasedBy}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <div className="grid-2">
        {/* Active Sessions Panel */}
        <div className="panel">
          <div className="panel-header">
            <h3>Active Sessions ({activeSessions.length})</h3>
            <span className="text-small text-muted">Immediate revocation</span>
          </div>
          <div className="table-scroll" style={{ maxHeight: 300 }}>
            {activeSessions.length === 0 ? (
              <div className="empty-state">
                <p className="text-small">No active sessions.</p>
              </div>
            ) : (
              <table className="data-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Portal</th>
                    <th>Last Seen</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {activeSessions.map((s) => (
                    <tr key={s.sessionId}>
                      <td>
                        <div className="mono" style={{ fontWeight: 600 }}>{s.loginId}</div>
                        <div className="text-small text-muted">{s.deviceLabel}</div>
                      </td>
                      <td className="mono">{s.portal}</td>
                      <td className="text-small num">{formatDateTimeIN(s.lastSeenAt)}</td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-danger-outline btn-sm"
                          onClick={() =>
                            onAction('SESSION_REVOKE', {
                              sessionId: s.sessionId,
                              reason: 'Emergency revocation from Risk Control Centre',
                            })
                          }
                        >
                          <UserX size={13} /> Revoke
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Unresolved Handover Failures */}
        <div className="panel">
          <div className="panel-header">
            <h3>Unresolved Handover Failures ({unresolvedHandovers.length})</h3>
            <span className="text-small text-muted">Safe transient retry</span>
          </div>
          <div className="table-scroll" style={{ maxHeight: 300 }}>
            {unresolvedHandovers.length === 0 ? (
              <div className="empty-state">
                <h3>All 12 handover routes reconciled</h3>
                <p className="text-small">No missing events or acknowledgements detected.</p>
              </div>
            ) : (
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Route</th>
                    <th>Gap</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {unresolvedHandovers.map((h) => (
                    <tr key={h.routeId}>
                      <td>
                        <strong className="mono">
                          {h.sourcePortal} → {h.destPortal}
                        </strong>
                        <div className="text-small text-muted">{h.lastError || h.information}</div>
                      </td>
                      <td className="num">
                        Exp {h.expectedCount} / Ack {h.acknowledgedCount}
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => onAction('RECONCILE_RETRY', { routeId: h.routeId })}
                        >
                          Retry safely
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      {/* Exceptions Register */}
      <div className="panel">
        <div className="panel-header">
          <h3>Exceptions &amp; NEEDS_FIX Register</h3>
        </div>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Severity</th>
                <th>Portal</th>
                <th>Issue &amp; Next Action</th>
                <th>Owner</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {snapshot.exceptions.map((e) => (
                <tr key={e.id}>
                  <td className="mono">{e.id}</td>
                  <td>
                    <SeverityBadge severity={e.severity} />
                  </td>
                  <td className="mono">{e.portal}</td>
                  <td>
                    <strong>{e.title}</strong>
                    <div className="text-small text-muted">{e.nextAction}</div>
                    {e.resolutionNote && (
                      <div className="text-small" style={{ color: 'var(--status-success)', marginTop: 2 }}>
                        Resolution: {e.resolutionNote}
                      </div>
                    )}
                  </td>
                  <td className="mono">{e.owner}</td>
                  <td>
                    <StatusBadge
                      label={e.status}
                      variant={
                        e.status === 'RESOLVED' ? 'success' : e.status === 'INVESTIGATING' ? 'warning' : 'danger'
                      }
                    />
                  </td>
                  <td>
                    {e.status !== 'RESOLVED' && (
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => {
                          setExcTarget(e);
                          setExcStatus('RESOLVED');
                          setExcNote('');
                        }}
                      >
                        Update
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Emergency Lock Modal */}
      <Modal
        open={lockModalOpen}
        title="Activate Emergency Lock"
        onClose={() => setLockModalOpen(false)}
        footer={
          <>
            <button type="button" className="btn btn-ghost" onClick={() => setLockModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="lock-form" className="btn btn-danger">
              Freeze Target
            </button>
          </>
        }
      >
        <form id="lock-form" onSubmit={handleCreateLock} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="callout warning text-small">
            Every emergency hold is enforced server-side before commit and recorded in the immutable audit log.
            Unlocking never auto-releases held payments.
          </div>
          <div className="form-field">
            <label className="form-label">Lock Scope</label>
            <select
              className="select"
              value={lockScope}
              onChange={(e) => setLockScope(e.target.value as EmergencyLock['scope'])}
            >
              <option value="PORTAL">Portal (freeze sensitive writes)</option>
              <option value="ACTION">Specific API Action</option>
              <option value="HANDOVER">Cross-Portal Handover</option>
              <option value="PAYROLL_PERIOD">Payroll Period</option>
            </select>
          </div>
          <div className="form-field">
            <label className="form-label">Target</label>
            {lockScope === 'PORTAL' ? (
              <select className="select" value={lockTarget} onChange={(e) => setLockTarget(e.target.value)}>
                {PORTALS.map((p) => (
                  <option key={p.code} value={p.code}>
                    {p.code} · {p.name}
                  </option>
                ))}
              </select>
            ) : (
              <input
                className="input mono"
                value={lockTarget}
                onChange={(e) => setLockTarget(e.target.value)}
                placeholder="e.g. NUMBER_ALLOCATE or 2026-12"
                required
              />
            )}
          </div>
          <div className="form-field">
            <label className="form-label">
              Mandatory Reason <span className="req">*</span>
            </label>
            <textarea
              className="textarea"
              value={lockReason}
              onChange={(e) => setLockReason(e.target.value)}
              placeholder="Document incident or management instruction justifying this hold."
              required
            />
          </div>
        </form>
      </Modal>

      {/* Release Lock Modal */}
      <Modal
        open={Boolean(releaseTarget)}
        title="Authorise Resumption / Release Lock"
        onClose={() => setReleaseTarget(null)}
        footer={
          <>
            <button type="button" className="btn btn-ghost" onClick={() => setReleaseTarget(null)}>
              Cancel
            </button>
            <button type="submit" form="release-form" className="btn btn-primary">
              Confirm Release
            </button>
          </>
        }
      >
        <form id="release-form" onSubmit={handleReleaseLock} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <p className="text-small">
            Releasing <strong className="mono">{releaseTarget?.lockId}</strong> ({releaseTarget?.scope}:{' '}
            <strong className="mono">{releaseTarget?.target}</strong>). Held payments will NOT be auto-released.
          </p>
          <div className="form-field">
            <label className="form-label">
              Authorised Resumption Note <span className="req">*</span>
            </label>
            <textarea
              className="textarea"
              value={releaseNote}
              onChange={(e) => setReleaseNote(e.target.value)}
              placeholder="Reference verification evidence before resuming."
              required
            />
          </div>
        </form>
      </Modal>

      {/* Update Exception Modal */}
      <Modal
        open={Boolean(excTarget)}
        title={`Update Exception ${excTarget?.id}`}
        onClose={() => setExcTarget(null)}
        footer={
          <>
            <button type="button" className="btn btn-ghost" onClick={() => setExcTarget(null)}>
              Cancel
            </button>
            <button type="submit" form="exc-form" className="btn btn-primary">
              Save Update
            </button>
          </>
        }
      >
        <form id="exc-form" onSubmit={handleUpdateException} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="form-field">
            <label className="form-label">Status</label>
            <select
              className="select"
              value={excStatus}
              onChange={(e) => setExcStatus(e.target.value as RiskException['status'])}
            >
              <option value="INVESTIGATING">INVESTIGATING</option>
              <option value="RESOLVED">RESOLVED</option>
            </select>
          </div>
          <div className="form-field">
            <label className="form-label">
              Evidence / Resolution Note {excStatus === 'RESOLVED' && <span className="req">*</span>}
            </label>
            <textarea
              className="textarea"
              value={excNote}
              onChange={(e) => setExcNote(e.target.value)}
              required={excStatus === 'RESOLVED'}
            />
          </div>
        </form>
      </Modal>
    </>
  );
};
