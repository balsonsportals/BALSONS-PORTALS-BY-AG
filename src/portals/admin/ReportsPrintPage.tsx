import React from 'react';
import { Printer } from 'lucide-react';
import { EOS_CONFIG, formatDateTimeIN } from '../../config/constants';
import type { AdminSnapshot } from './types';

interface ReportsPrintPageProps {
  snapshot: AdminSnapshot;
}

export const ReportsPrintPage: React.FC<ReportsPrintPageProps> = ({ snapshot }) => {
  const activeLocks = snapshot.locks.filter((l) => l.status === 'ACTIVE').length;
  const reconciled = snapshot.handovers.filter((h) => h.status === 'RECONCILED').length;

  return (
    <>
      <div className="page-header no-print">
        <div>
          <h1>Admin Reports &amp; Print Centre</h1>
          <p className="page-subtitle">
            Controlled A4 portrait governance summary with official BALSONS header, version and audit footer.
          </p>
        </div>
        <div className="page-actions">
          <button type="button" className="btn btn-primary" onClick={() => window.print()}>
            <Printer size={15} /> Print / Save PDF (A4)
          </button>
        </div>
      </div>

      <div className="panel" style={{ padding: 24 }}>
        <div className="print-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #102D35', paddingBottom: 12, marginBottom: 18 }}>
          <img src="/assets/balsons-logo.jpg" alt="BALSONS" style={{ height: 42, width: 'auto' }} />
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontWeight: 700, fontSize: 15, color: '#102D35' }}>
              ADMIN GOVERNANCE &amp; HEALTH REPORT
            </div>
            <div className="text-small text-muted">
              {EOS_CONFIG.siteName} · FY {snapshot.activeFy} · {EOS_CONFIG.environment} ENV
            </div>
          </div>
        </div>

        <dl className="kv-list" style={{ marginBottom: 18 }}>
          <dt>Generated</dt>
          <dd className="mono">{formatDateTimeIN(new Date())} IST</dd>
          <dt>Release Build</dt>
          <dd className="mono">{snapshot.settings.activeRelease}</dd>
          <dt>Registered Users</dt>
          <dd className="num">{snapshot.users.length}</dd>
          <dt>Active Sessions</dt>
          <dd className="num">{snapshot.sessions.filter((s) => s.active).length}</dd>
          <dt>Active Emergency Locks</dt>
          <dd className="num">{activeLocks}</dd>
          <dt>Handover Reconciliation</dt>
          <dd className="num">{reconciled}/12 Routes Reconciled</dd>
          <dt>Open Exceptions</dt>
          <dd className="num">{snapshot.exceptions.filter((e) => e.status !== 'RESOLVED').length}</dd>
          <dt>Audit Entries</dt>
          <dd className="num">{snapshot.audit.length}</dd>
          <dt>Latest Backup</dt>
          <dd className="mono">{snapshot.backups[0]?.backupId || 'NONE'}</dd>
        </dl>

        <h3 style={{ marginBottom: 8 }}>Recent Audit Entries (Top 10)</h3>
        <table className="data-table">
          <thead>
            <tr>
              <th>Time (IST)</th>
              <th>Actor</th>
              <th>Action</th>
              <th>Outcome</th>
            </tr>
          </thead>
          <tbody>
            {snapshot.audit.slice(0, 10).map((a) => (
              <tr key={a.auditId}>
                <td className="mono text-small">{formatDateTimeIN(a.timestamp)}</td>
                <td className="mono">{a.actorLogin}</td>
                <td>{a.action}</td>
                <td>{a.outcome}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="print-footer" style={{ marginTop: 24, paddingTop: 10, borderTop: '1px solid #DCE6E9', display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#62757C' }}>
          <span>{EOS_CONFIG.brandFull} · {EOS_CONFIG.systemName}</span>
          <span>Controlled Document · V1.0 · Portal 00 Admin</span>
        </div>
      </div>
    </>
  );
};
