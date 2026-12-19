import React, { useMemo, useState } from 'react';
import { CalendarClock, PlusCircle } from 'lucide-react';
import { DataTable, type ColumnDef } from '../../components/ui/DataTable';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Modal } from '../../components/ui/Modal';
import { formatOfficialId } from '../../config/numberingRegister';
import { PORTALS } from '../../config/constants';
import type { AdminSnapshot } from './types';
import type { NumberingCounterState } from '../../types/eos';

interface NumberingControlPageProps {
  snapshot: AdminSnapshot;
  onAction: (action: string, payload: Record<string, unknown>, options?: { idempotencyKey?: string }) => Promise<boolean>;
}

export const NumberingControlPage: React.FC<NumberingControlPageProps> = ({ snapshot, onAction }) => {
  const [portalFilter, setPortalFilter] = useState<string>('ALL');
  const [scopeFilter, setScopeFilter] = useState<string>('ALL');
  const [rolloverOpen, setRolloverOpen] = useState(false);
  const [newFy, setNewFy] = useState('27-28');

  const rows = useMemo(() => {
    return snapshot.counters.filter((c) => {
      if (portalFilter !== 'ALL' && c.portal !== portalFilter) return false;
      if (scopeFilter !== 'ALL' && c.scope !== scopeFilter) return false;
      // Show permanent counters + current active FY annual counters
      if (c.scope === 'ANNUAL' && c.fy !== snapshot.activeFy) return false;
      return true;
    });
  }, [snapshot.counters, snapshot.activeFy, portalFilter, scopeFilter]);

  const columns: ColumnDef<NumberingCounterState>[] = [
    {
      key: 'portal',
      header: 'Portal',
      sortable: true,
      sortValue: (c) => c.portal,
      render: (c) => <span className="mono">{c.portal}</span>,
    },
    {
      key: 'code',
      header: 'Code',
      sortable: true,
      sortValue: (c) => c.code,
      render: (c) => (
        <div>
          <strong className="mono">{c.code}</strong>
          <div className="text-small text-muted">{c.label}</div>
        </div>
      ),
    },
    {
      key: 'scope',
      header: 'Scope / FY',
      render: (c) => (
        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          <StatusBadge label={c.scope} variant={c.scope === 'PERMANENT' ? 'teal' : 'info'} />
          <span className="mono text-small">{c.fy || 'Never resets'}</span>
        </div>
      ),
    },
    {
      key: 'lastSerial',
      header: 'Last Serial',
      align: 'right',
      sortable: true,
      sortValue: (c) => c.lastSerial,
      render: (c) => <span className="mono">{String(c.lastSerial).padStart(4, '0')}</span>,
    },
    {
      key: 'nextId',
      header: 'Next Official ID',
      render: (c) => (
        <span className="mono" style={{ fontWeight: 600 }}>
          {formatOfficialId(c.code, c.lastSerial + 1, c.scope, c.fy)}
        </span>
      ),
    },
    {
      key: 'gaps',
      header: 'Gaps',
      align: 'right',
      render: (c) => (
        <StatusBadge
          label={c.gaps.length === 0 ? '0' : `${c.gaps.length} gap`}
          variant={c.gaps.length === 0 ? 'success' : 'danger'}
        />
      ),
    },
    {
      key: 'action',
      header: 'Test Issue',
      render: (c) => (
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={(e) => {
            e.stopPropagation();
            onAction('NUMBER_ALLOCATE', { code: c.code, fy: c.fy });
          }}
        >
          <PlusCircle size={13} /> Issue Next
        </button>
      ),
    },
  ];

  return (
    <>
      <div className="page-header">
        <div>
          <h1>ID &amp; Document Numbering Control</h1>
          <p className="page-subtitle">
            Master Numbering Standard v1.0 · Active FY <strong className="mono">{snapshot.activeFy}</strong> ·
            Permanent &amp; Annual counters for Portals 00–07.
          </p>
        </div>
        <div className="page-actions">
          <button type="button" className="btn btn-secondary" onClick={() => setRolloverOpen(true)}>
            <CalendarClock size={15} /> Test FY Rollover
          </button>
        </div>
      </div>

      <div className="callout info text-small">
        <span>
          <strong>Rules enforced:</strong> Permanent IDs continue indefinitely. Annual IDs reset 1 April
          (Asia/Kolkata). Expands past 9999 → 10000 without truncation. Revisions use <span className="mono">-R01</span>,
          amendments use <span className="mono">-A01</span>, card replacements use <span className="mono">-C01</span>.
          Cancelled or failed numbers are never recycled.
        </span>
      </div>

      <DataTable
        rows={rows}
        columns={columns}
        rowKey={(c) => `${c.portal}-${c.code}-${c.fy || 'PERM'}`}
        searchPlaceholder="Search code or record type…"
        searchText={(c) => `${c.code} ${c.label} ${c.portal}`}
        pageSize={25}
        filterSlot={
          <>
            <select
              className="select"
              style={{ height: 34, width: 'auto', fontSize: 13 }}
              value={portalFilter}
              onChange={(e) => setPortalFilter(e.target.value)}
              aria-label="Filter by portal"
            >
              <option value="ALL">All Portals (00–07)</option>
              {PORTALS.map((p) => (
                <option key={p.code} value={p.code}>
                  {p.code} · {p.shortName}
                </option>
              ))}
            </select>
            <select
              className="select"
              style={{ height: 34, width: 'auto', fontSize: 13 }}
              value={scopeFilter}
              onChange={(e) => setScopeFilter(e.target.value)}
              aria-label="Filter by scope"
            >
              <option value="ALL">All Scopes</option>
              <option value="PERMANENT">Permanent</option>
              <option value="ANNUAL">Annual</option>
            </select>
          </>
        }
        exportFilename={`balsons-numbering-fy-${snapshot.activeFy}.csv`}
        exportRow={(c) => ({
          portal: c.portal,
          code: c.code,
          label: c.label,
          scope: c.scope,
          fy: c.fy || 'PERMANENT',
          lastSerial: c.lastSerial,
          nextOfficialId: formatOfficialId(c.code, c.lastSerial + 1, c.scope, c.fy),
          gaps: c.gaps.length,
          resetPolicy: c.resetPolicy,
        })}
      />

      <Modal
        open={rolloverOpen}
        title="Simulate Financial Year Rollover (1 April IST)"
        onClose={() => setRolloverOpen(false)}
        footer={
          <>
            <button type="button" className="btn btn-ghost" onClick={() => setRolloverOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="rollover-form" className="btn btn-primary">
              Switch Active FY
            </button>
          </>
        }
      >
        <form
          id="rollover-form"
          onSubmit={async (e) => {
            e.preventDefault();
            const ok = await onAction('NUMBER_SIMULATE_ROLLOVER', { newFy });
            if (ok) setRolloverOpen(false);
          }}
          style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
        >
          <p className="text-small">
            Only <strong>ANNUAL</strong> series start fresh at <span className="mono">0001</span>. Permanent IDs
            (<span className="mono">USR</span>, <span className="mono">EMP</span>, <span className="mono">EQP</span>,{' '}
            <span className="mono">VEN</span>, <span className="mono">WO</span>, etc.) are preserved untouched.
          </p>
          <div className="form-field">
            <label className="form-label">Target Financial Year (YY-YY)</label>
            <input
              className="input mono"
              value={newFy}
              onChange={(e) => setNewFy(e.target.value)}
              pattern="\d{2}-\d{2}"
              placeholder="27-28"
              required
            />
          </div>
        </form>
      </Modal>
    </>
  );
};
