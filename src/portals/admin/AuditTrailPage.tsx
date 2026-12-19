import React, { useState } from 'react';
import { DataTable, type ColumnDef } from '../../components/ui/DataTable';
import { Drawer } from '../../components/ui/Drawer';
import { SeverityBadge, StatusBadge } from '../../components/ui/StatusBadge';
import { formatDateTimeIN } from '../../config/constants';
import type { AdminSnapshot } from './types';
import type { AuditEvent } from '../../types/eos';

interface AuditTrailPageProps {
  snapshot: AdminSnapshot;
}

export const AuditTrailPage: React.FC<AuditTrailPageProps> = ({ snapshot }) => {
  const [selected, setSelected] = useState<AuditEvent | null>(null);

  const columns: ColumnDef<AuditEvent>[] = [
    {
      key: 'timestamp',
      header: 'Time (IST)',
      sortable: true,
      sortValue: (a) => a.timestamp,
      render: (a) => <span className="mono text-small">{formatDateTimeIN(a.timestamp)}</span>,
    },
    {
      key: 'actor',
      header: 'Actor',
      sortable: true,
      sortValue: (a) => a.actorLogin,
      render: (a) => (
        <div>
          <strong className="mono">{a.actorLogin}</strong>
          <div className="text-small text-muted mono">{a.actorId}</div>
        </div>
      ),
    },
    {
      key: 'action',
      header: 'Action & Target',
      render: (a) => (
        <div>
          <strong className="mono">{a.action}</strong>
          <div className="text-small text-muted">{a.summary}</div>
        </div>
      ),
    },
    {
      key: 'severity',
      header: 'Severity',
      render: (a) => <SeverityBadge severity={a.severity} />,
    },
    {
      key: 'outcome',
      header: 'Outcome',
      render: (a) => (
        <StatusBadge
          label={a.outcome}
          variant={a.outcome === 'SUCCESS' ? 'success' : a.outcome === 'DENIED' ? 'danger' : 'warning'}
        />
      ),
    },
  ];

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Immutable Audit Trail</h1>
          <p className="page-subtitle">
            Append-only history of logins, locks, numbering allocations, user exits and governance actions. PINs are never logged.
          </p>
        </div>
      </div>

      <DataTable
        rows={snapshot.audit}
        columns={columns}
        rowKey={(a) => a.auditId}
        searchPlaceholder="Search action, actor, target, summary…"
        searchText={(a) => `${a.auditId} ${a.actorLogin} ${a.action} ${a.targetRef} ${a.summary}`}
        onRowClick={(a) => setSelected(a)}
        exportFilename="balsons-eos-audit-trail.csv"
        exportRow={(a) => ({
          auditId: a.auditId,
          timestamp: a.timestamp,
          actorId: a.actorId,
          actorLogin: a.actorLogin,
          portal: a.portal,
          action: a.action,
          targetRef: a.targetRef,
          severity: a.severity,
          outcome: a.outcome,
          summary: a.summary,
          reason: a.reason || '',
        })}
      />

      <Drawer
        open={Boolean(selected)}
        title={selected?.action || 'Audit Event'}
        subtitle={selected ? `${selected.auditId} · ${formatDateTimeIN(selected.timestamp)}` : undefined}
        onClose={() => setSelected(null)}
      >
        {selected && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <dl className="kv-list">
              <dt>Actor</dt>
              <dd className="mono">
                {selected.actorLogin} ({selected.actorId})
              </dd>
              <dt>Portal</dt>
              <dd className="mono">{selected.portal}</dd>
              <dt>Target Ref</dt>
              <dd className="mono">{selected.targetRef}</dd>
              <dt>Severity</dt>
              <dd>
                <SeverityBadge severity={selected.severity} />
              </dd>
              <dt>Outcome</dt>
              <dd>
                <StatusBadge
                  label={selected.outcome}
                  variant={selected.outcome === 'SUCCESS' ? 'success' : 'danger'}
                />
              </dd>
              {selected.reason && (
                <>
                  <dt>Reason</dt>
                  <dd>{selected.reason}</dd>
                </>
              )}
              <dt>Summary</dt>
              <dd>{selected.summary}</dd>
            </dl>

            {selected.before && (
              <div>
                <h3 style={{ marginBottom: 6 }}>Before</h3>
                <pre
                  className="mono"
                  style={{
                    background: 'var(--surface-page)',
                    border: '1px solid var(--border-default)',
                    borderRadius: 'var(--radius-small)',
                    padding: 10,
                    overflowX: 'auto',
                    fontSize: 11.5,
                  }}
                >
                  {JSON.stringify(selected.before, null, 2)}
                </pre>
              </div>
            )}

            {selected.after && (
              <div>
                <h3 style={{ marginBottom: 6 }}>After</h3>
                <pre
                  className="mono"
                  style={{
                    background: 'var(--surface-page)',
                    border: '1px solid var(--border-default)',
                    borderRadius: 'var(--radius-small)',
                    padding: 10,
                    overflowX: 'auto',
                    fontSize: 11.5,
                  }}
                >
                  {JSON.stringify(selected.after, null, 2)}
                </pre>
              </div>
            )}
          </div>
        )}
      </Drawer>
    </>
  );
};
