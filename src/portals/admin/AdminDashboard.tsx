import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  DatabaseBackup,
  GitCompare,
  Hash,
  Lock,
  ShieldAlert,
  Users,
} from 'lucide-react';
import { KpiCard } from '../../components/ui/KpiCard';
import { StatusBadge, SeverityBadge } from '../../components/ui/StatusBadge';
import { EOS_CONFIG, PORTALS, formatDateTimeIN } from '../../config/constants';
import type { AdminSnapshot } from './types';

interface AdminDashboardProps {
  snapshot: AdminSnapshot;
  onNavigate: (page: string) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ snapshot, onNavigate }) => {
  const openExceptions = snapshot.exceptions.filter((e) => e.status !== 'RESOLVED');
  const criticalCount = openExceptions.filter((e) => e.severity === 'CRITICAL').length;
  const needsFixCount = openExceptions.filter((e) => e.category === 'NEEDS_FIX').length;
  const failedHandovers = snapshot.handovers.filter((h) => h.status !== 'RECONCILED').length;
  const pendingApprovals = snapshot.approvals.filter(
    (a) => a.status === 'PENDING_APPROVAL' || a.status === 'BLOCKED',
  ).length;
  const failedLogins = snapshot.audit.filter((a) => a.action === 'AUTH_LOGIN_FAILED').length;
  const activeSessions = snapshot.sessions.filter((s) => s.active).length;
  const activeLocks = snapshot.locks.filter((l) => l.status === 'ACTIVE').length;
  const payrollExceptions = snapshot.approvals.filter((a) => a.portal === '03' && a.status === 'BLOCKED').length;
  const latestBackup = snapshot.backups[0];

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Admin Master Control</h1>
          <p className="page-subtitle">
            {EOS_CONFIG.siteName} · FY {snapshot.activeFy} · {EOS_CONFIG.shiftModel} ·{' '}
            {snapshot.settings.activeRelease}
          </p>
        </div>
        <div className="page-actions">
          <button type="button" className="btn btn-danger" onClick={() => onNavigate('risk')}>
            <ShieldAlert size={15} /> Emergency Control Centre
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => onNavigate('numbering')}>
            <Hash size={15} /> Numbering Control
          </button>
        </div>
      </div>

      {activeLocks > 0 && (
        <div className="callout danger" role="alert">
          <Lock size={18} style={{ flexShrink: 0, marginTop: 1 }} />
          <div>
            <strong>{activeLocks} active emergency lock(s) enforced server-side.</strong> Sensitive writes to
            locked portals or actions are blocked until authorised resumption.
          </div>
        </div>
      )}

      {/* 10 Risk Indicators (Risk-Blueprint §5) */}
      <section aria-label="Ten Risk Command Indicators">
        <div className="kpi-grid">
          <KpiCard
            label="Critical Exceptions"
            value={criticalCount}
            meta="Immediate management attention"
            tone={criticalCount > 0 ? 'alert' : 'success'}
            icon={<ShieldAlert size={15} color="var(--text-secondary)" />}
            onClick={() => onNavigate('risk')}
          />
          <KpiCard
            label="NEEDS_FIX Backlog"
            value={needsFixCount}
            meta="Blocked from downstream handover"
            tone={needsFixCount > 0 ? 'warning' : 'success'}
            icon={<AlertTriangle size={15} color="var(--text-secondary)" />}
            onClick={() => onNavigate('risk')}
          />
          <KpiCard
            label="Failed Handovers"
            value={failedHandovers}
            meta="Across 12 cross-portal routes"
            tone={failedHandovers > 0 ? 'alert' : 'success'}
            icon={<GitCompare size={15} color="var(--text-secondary)" />}
            onClick={() => onNavigate('reconciliation')}
          />
          <KpiCard
            label="Pending Approvals"
            value={pendingApprovals}
            meta="Including blocked items"
            tone={pendingApprovals > 0 ? 'warning' : 'default'}
            icon={<ClipboardCheck size={15} color="var(--text-secondary)" />}
            onClick={() => onNavigate('approvals')}
          />
          <KpiCard
            label="Failed Login Attempts"
            value={failedLogins}
            meta="5 failures → 15-min lockout"
            tone={failedLogins >= 5 ? 'alert' : 'default'}
            icon={<Lock size={15} color="var(--text-secondary)" />}
            onClick={() => onNavigate('audit')}
          />
          <KpiCard
            label="Active Sessions"
            value={activeSessions}
            meta="Single session per user enforced"
            icon={<Users size={15} color="var(--text-secondary)" />}
            onClick={() => onNavigate('users')}
          />
          <KpiCard
            label="Payroll Exceptions"
            value={payrollExceptions}
            meta="Unapproved rules stay DISABLED"
            tone={payrollExceptions > 0 ? 'warning' : 'success'}
            onClick={() => onNavigate('approvals')}
          />
          <KpiCard
            label="Unreconciled Routes"
            value={failedHandovers}
            meta={snapshot.handovers.length > 0 ? `${snapshot.handovers.length - failedHandovers}/${snapshot.handovers.length} verified` : 'Run reconciliation'}
            tone={failedHandovers > 0 ? 'alert' : 'success'}
            onClick={() => onNavigate('reconciliation')}
          />
          <KpiCard
            label="Sync Failures"
            value={0}
            meta="Target poll: ~30s"
            tone="success"
            onClick={() => onNavigate('health')}
          />
          <KpiCard
            label="Backup Status"
            value={latestBackup ? latestBackup.status.replace('_', ' ') : 'NONE'}
            meta={latestBackup ? formatDateTimeIN(latestBackup.createdAt) : 'Create baseline backup'}
            tone={latestBackup ? 'success' : 'alert'}
            icon={<DatabaseBackup size={15} color="var(--text-secondary)" />}
            onClick={() => onNavigate('health')}
          />
        </div>
      </section>

      <div className="grid-2">
        <div className="panel">
          <div className="panel-header">
            <h3>Portal Delivery Sequence (One Portal at a Time)</h3>
            <StatusBadge label="Phase 2 Active" variant="teal" />
          </div>
          <div className="table-scroll" style={{ maxHeight: 340 }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Portal</th>
                  <th>Build Phase</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {[...PORTALS]
                  .sort((a, b) => a.phase - b.phase)
                  .map((p) => (
                    <tr key={p.code}>
                      <td>
                        <strong className="mono">{p.code}</strong> · {p.shortName}
                      </td>
                      <td className="num">Phase {p.phase}</td>
                      <td>
                        <StatusBadge
                          label={p.status}
                          variant={p.status === 'ACTIVE' ? 'success' : 'neutral'}
                        />
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="panel">
          <div className="panel-header">
            <h3>Recent Audit Activity</h3>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => onNavigate('audit')}>
              View full audit
            </button>
          </div>
          <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {snapshot.audit.slice(0, 6).map((a) => (
              <div
                key={a.auditId}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  justifyContent: 'space-between',
                  gap: 10,
                  paddingBottom: 10,
                  borderBottom: '1px solid var(--border-default)',
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{a.action}</div>
                  <div className="text-small text-muted">{a.summary}</div>
                  <div className="text-small text-muted mono" style={{ marginTop: 2 }}>
                    {a.actorLogin} · {formatDateTimeIN(a.timestamp)}
                  </div>
                </div>
                <SeverityBadge severity={a.severity} />
              </div>
            ))}
            <div className="callout info" style={{ marginTop: 4 }}>
              <CheckCircle2 size={16} style={{ flexShrink: 0, marginTop: 1 }} />
              <span className="text-small">
                <strong>Policy active:</strong> JTRWF alone issues safety permits. BALSONS Portal 07 records
                external permit evidence only.
              </span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
