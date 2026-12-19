import React from 'react';
import { RefreshCw, AlertTriangle } from 'lucide-react';
import { DataTable, type ColumnDef } from '../../components/ui/DataTable';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { formatDateTimeIN } from '../../config/constants';
import type { AdminSnapshot } from './types';
import type { HandoverRoute } from '../../types/eos';

interface HandoverReconPageProps {
  snapshot: AdminSnapshot;
  onAction: (action: string, payload: Record<string, unknown>) => Promise<boolean>;
}

export const HandoverReconPage: React.FC<HandoverReconPageProps> = ({ snapshot, onAction }) => {
  const columns: ColumnDef<HandoverRoute>[] = [
    {
      key: 'routeId',
      header: 'Route',
      render: (r) => (
        <div>
          <strong className="mono">
            {r.routeId} · {r.sourcePortal} → {r.destPortal}
          </strong>
          <div className="text-small text-muted">{r.information}</div>
        </div>
      ),
    },
    {
      key: 'check',
      header: 'Receiver Check',
      render: (r) => <span className="text-small">{r.receiverCheck}</span>,
    },
    {
      key: 'counts',
      header: 'Exp / Log / Recv / Ack',
      align: 'right',
      render: (r) => (
        <span className="mono">
          {r.expectedCount} / {r.eventLogCount} / {r.receivedCount} / {r.acknowledgedCount}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      sortValue: (r) => r.status,
      render: (r) => (
        <div>
          <StatusBadge
            label={r.status}
            variant={r.status === 'RECONCILED' ? 'success' : 'danger'}
          />
          {r.lastError && <div className="text-small text-muted">{r.lastError}</div>}
        </div>
      ),
    },
    {
      key: 'checked',
      header: 'Last Checked',
      render: (r) => <span className="text-small num">{formatDateTimeIN(r.lastCheckedAt)}</span>,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <div style={{ display: 'flex', gap: 6 }}>
          {r.status !== 'RECONCILED' ? (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => onAction('RECONCILE_RETRY', { routeId: r.routeId })}
            >
              Safe Retry
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => onAction('RECONCILE_INJECT_TEST', { routeId: r.routeId })}
              title="Simulate a missing handover in TEST"
            >
              <AlertTriangle size={13} /> Test Mismatch
            </button>
          )}
        </div>
      ),
    },
  ];

  const reconciledCount = snapshot.handovers.filter((h) => h.status === 'RECONCILED').length;

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Automatic Handover Reconciliation</h1>
          <p className="page-subtitle">
            Priority 3 · Independent comparison of source records → event log → receiver → acknowledgement across all 12 routes.
          </p>
        </div>
        <div className="page-actions">
          <StatusBadge
            label={`${reconciledCount}/12 Reconciled`}
            variant={reconciledCount === 12 ? 'success' : 'danger'}
          />
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onAction('RECONCILE_RUN', {})}
          >
            <RefreshCw size={15} /> Run Full Comparison
          </button>
        </div>
      </div>

      <DataTable
        rows={snapshot.handovers}
        columns={columns}
        rowKey={(r) => r.routeId}
        searchPlaceholder="Search route, source, destination…"
        searchText={(r) => `${r.routeId} ${r.sourcePortal} ${r.destPortal} ${r.information} ${r.receiverCheck}`}
        exportFilename="balsons-handover-reconciliation.csv"
        exportRow={(r) => ({
          routeId: r.routeId,
          source: r.sourcePortal,
          dest: r.destPortal,
          information: r.information,
          expected: r.expectedCount,
          eventLog: r.eventLogCount,
          received: r.receivedCount,
          acknowledged: r.acknowledgedCount,
          status: r.status,
          lastCheckedAt: r.lastCheckedAt,
        })}
      />
    </>
  );
};
