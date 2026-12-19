import React from 'react';
import { DatabaseBackup, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { EOS_CONFIG, formatDateTimeIN } from '../../config/constants';
import { isRemoteGasMode } from '../../services/apiClient';
import type { AdminSnapshot } from './types';

interface SystemHealthPageProps {
  snapshot: AdminSnapshot;
  onAction: (action: string, payload: Record<string, unknown>) => Promise<boolean>;
}

export const SystemHealthPage: React.FC<SystemHealthPageProps> = ({ snapshot, onAction }) => {
  return (
    <>
      <div className="page-header">
        <div>
          <h1>System Health, Backups &amp; Releases</h1>
          <p className="page-subtitle">
            Environment isolation, backup restoration drills (RT14) and centrally governed configuration.
          </p>
        </div>
        <div className="page-actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onAction('BACKUP_CREATE', { note: 'Admin manual snapshot' })}
          >
            <DatabaseBackup size={15} /> Create Verified Backup
          </button>
        </div>
      </div>

      <div className="grid-2">
        <div className="panel">
          <div className="panel-header">
            <h3>Active Configuration</h3>
            <StatusBadge label={EOS_CONFIG.environment} variant="warning" />
          </div>
          <div className="panel-body">
            <dl className="kv-list">
              <dt>Release</dt>
              <dd className="mono">{snapshot.settings.activeRelease}</dd>
              <dt>Backend Mode</dt>
              <dd>{isRemoteGasMode ? 'Google Apps Script API (Remote)' : 'Local TEST Backend (localStorage)'}</dd>
              <dt>Admin Email</dt>
              <dd className="mono">{EOS_CONFIG.adminEmail}</dd>
              <dt>Active FY</dt>
              <dd className="mono">{snapshot.activeFy} (April–March)</dd>
              <dt>Timezone</dt>
              <dd>{EOS_CONFIG.timezone}</dd>
              <dt>Shift Model</dt>
              <dd>{snapshot.settings.shiftModel}</dd>
              <dt>Session Policy</dt>
              <dd>
                {snapshot.settings.sessionExpiryHours}h max · {snapshot.settings.inactivityTimeoutMinutes}m inactivity
                · 1 active session/user
              </dd>
              <dt>PIN Lockout</dt>
              <dd>
                {snapshot.settings.maxPinFailures} failures → {snapshot.settings.lockoutMinutes} min lockout
              </dd>
              <dt>Gate Offline Cap</dt>
              <dd>
                {EOS_CONFIG.gateOfflineMaxMinutes} min OR {EOS_CONFIG.gateOfflineMaxRecords} pending records/device
                (no offline photos)
              </dd>
              <dt>Sync Target</dt>
              <dd>~{snapshot.settings.syncTargetSeconds}s visible-screen poll</dd>
            </dl>
          </div>
        </div>

        <div className="panel">
          <div className="panel-header">
            <h3>Environment Isolation &amp; Safety Boundaries</h3>
            <ShieldCheck size={17} color="var(--status-success)" />
          </div>
          <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div className="callout success text-small">
              <CheckCircle2 size={16} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>
                <strong>RT13 Isolated:</strong> V1 production sheets &amp; databases are untouched. This build runs
                strictly in TEST mode.
              </span>
            </div>
            <div className="callout info text-small">
              <span>
                <strong>Permit Boundary:</strong> JTRWF alone issues permits. Portal 07 records evidence only. No
                BALSONS permit issuance or approval shortcuts exist.
              </span>
            </div>
            <div className="callout info text-small">
              <span>
                <strong>Finance Separation:</strong> Central Admin (<span className="mono">BHLS-JUP-USR-0001</span>)
                holds zero automatic Finance approval or payment release authority.
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="panel">
        <div className="panel-header">
          <h3>Protected Backups &amp; Restore Drills (RT14)</h3>
        </div>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Backup ID</th>
                <th>Created At</th>
                <th>Created By</th>
                <th className="text-right">Size</th>
                <th className="text-right">Records</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {snapshot.backups.map((b) => (
                <tr key={b.backupId}>
                  <td className="mono">{b.backupId}</td>
                  <td className="text-small num">{formatDateTimeIN(b.createdAt)}</td>
                  <td className="mono">{b.createdBy}</td>
                  <td className="text-right mono">{b.sizeKb} KB</td>
                  <td className="text-right mono">{b.recordCount}</td>
                  <td>
                    <StatusBadge
                      label={b.status.replace('_', ' ')}
                      variant={b.status === 'RESTORE_TESTED' ? 'success' : 'info'}
                    />
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => onAction('BACKUP_TEST_RESTORE', { backupId: b.backupId })}
                    >
                      Run Restore Drill
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
};
