import React from 'react';
import { DataTable, type ColumnDef } from '../../components/ui/DataTable';
import { RecordStateBadge, SeverityBadge } from '../../components/ui/StatusBadge';
import { formatDateTimeIN } from '../../config/constants';
import type { AdminSnapshot } from './types';
import type { ApprovalItem } from '../../types/eos';

interface ApprovalsQueuePageProps {
  snapshot: AdminSnapshot;
  onAction: (action: string, payload: Record<string, unknown>) => Promise<boolean>;
}

export const ApprovalsQueuePage: React.FC<ApprovalsQueuePageProps> = ({ snapshot, onAction }) => {
  const columns: ColumnDef<ApprovalItem>[] = [
    {
      key: 'id',
      header: 'Approval ID',
      render: (a) => <span className="mono">{a.id}</span>,
    },
    {
      key: 'portal',
      header: 'Portal',
      render: (a) => <span className="mono">{a.portal}</span>,
    },
    {
      key: 'summary',
      header: 'Request',
      render: (a) => (
        <div>
          <strong>{a.summary}</strong>
          <div className="text-small text-muted mono">
            {a.type} · {a.recordRef}
          </div>
        </div>
      ),
    },
    {
      key: 'severity',
      header: 'Severity',
      render: (a) => <SeverityBadge severity={a.severity} />,
    },
    {
      key: 'age',
      header: 'Age',
      align: 'right',
      render: (a) => <span className="num">{a.ageHours}h</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (a) => <RecordStateBadge state={a.status} />,
    },
    {
      key: 'requested',
      header: 'Requested',
      render: (a) => <span className="text-small num">{formatDateTimeIN(a.requestedAt)}</span>,
    },
    {
      key: 'actions',
      header: 'Decision',
      render: (a) =>
        a.status === 'PENDING_APPROVAL' || a.status === 'BLOCKED' ? (
          <div style={{ display: 'flex', gap: 6 }}>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() =>
                onAction('APPROVAL_DECIDE', {
                  id: a.id,
                  decision: 'APPROVED',
                  note: 'Approved via Admin queue',
                })
              }
            >
              Approve
            </button>
            <button
              type="button"
              className="btn btn-danger-outline btn-sm"
              onClick={() =>
                onAction('APPROVAL_DECIDE', {
                  id: a.id,
                  decision: 'NEEDS_FIX',
                  note: 'Returned for correction',
                })
              }
            >
              Needs Fix
            </button>
          </div>
        ) : (
          <span className="text-small text-muted">{a.note || 'Closed'}</span>
        ),
    },
  ];

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Global Approval Queue</h1>
          <p className="page-subtitle">
            Ageing visibility and maker-checker enforcement. Trying to approve a Payroll rule as Admin tests RT01 denial.
          </p>
        </div>
      </div>

      <DataTable
        rows={snapshot.approvals}
        columns={columns}
        rowKey={(a) => a.id}
        searchPlaceholder="Search approvals…"
        searchText={(a) => `${a.id} ${a.summary} ${a.type} ${a.recordRef}`}
      />
    </>
  );
};
