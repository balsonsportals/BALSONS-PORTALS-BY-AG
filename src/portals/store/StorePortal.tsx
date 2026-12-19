import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Boxes,
  ClipboardList,
  LayoutDashboard,
  PackagePlus,
  Printer,
  Wrench,
} from 'lucide-react';
import { AppShell, type NavItem } from '../../components/layout/AppShell';
import { DataTable, type ColumnDef } from '../../components/ui/DataTable';
import { KpiCard } from '../../components/ui/KpiCard';
import { Modal } from '../../components/ui/Modal';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { ToastContainer, type ToastItem } from '../../components/ui/Toast';
import { useAuth } from '../../context/AuthContext';
import { callApi } from '../../services/apiClient';
import { formatDateTimeIN, formatINR } from '../../config/constants';
import { MaterialChallanTemplate } from '../../components/print/BalsonsDocTemplates';
import type { StockItemRecord, StoreSnapshot, StoreTransaction, ToolRecord } from './types';

interface StorePortalProps {
  portalSwitcher?: React.ReactNode;
}

export const StorePortal: React.FC<StorePortalProps> = ({ portalSwitcher }) => {
  const { setConnectivity } = useAuth();
  const [activePage, setActivePage] = useState('dashboard');
  const [snapshot, setSnapshot] = useState<StoreSnapshot | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [catFilter, setCatFilter] = useState<string>('ALL');

  const [toolTarget, setToolTarget] = useState<ToolRecord | null>(null);
  const [toolActionType, setToolActionType] = useState<StoreTransaction['type']>('TIS');
  const [toolRecipient, setToolRecipient] = useState('BHLS-JUP-EMP-0001');
  const [toolRef, setToolRef] = useState('BHLS-JUP-WO-0011');
  const [toolNote, setToolNote] = useState('');

  const [itemTarget, setItemTarget] = useState<StockItemRecord | null>(null);
  const [itemActionType, setItemActionType] = useState<StoreTransaction['type']>('MIS');
  const [itemQty, setItemQty] = useState('1');
  const [itemRecipient, setItemRecipient] = useState('WFL · Wheel Forging Line');
  const [itemRef, setItemRef] = useState('BHLS-JUP-WO-0011');

  const pushToast = useCallback((message: string, type: ToastItem['type'] = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
    window.setTimeout(() => setToasts((prev) => prev.filter((x) => x.id !== id)), 4500);
  }, []);

  const loadSnapshot = useCallback(async () => {
    setConnectivity('SYNCING');
    const res = await callApi<StoreSnapshot>('STORE_SNAPSHOT', '04');
    if (res.ok && res.data) {
      setSnapshot(res.data);
      setConnectivity('CONNECTED');
    } else {
      setConnectivity('SYNC_ERROR');
    }
  }, [setConnectivity]);

  useEffect(() => {
    loadSnapshot();
  }, [loadSnapshot]);

  const runAction = useCallback(
    async (action: string, payload: Record<string, unknown>): Promise<boolean> => {
      const res = await callApi(action, '04', payload);
      if (res.ok) {
        pushToast(res.message, 'success');
        await loadSnapshot();
        return true;
      }
      pushToast(res.message, res.status === 'CONFLICT' || res.status === 'LOCKED' ? 'warning' : 'error');
      return false;
    },
    [loadSnapshot, pushToast],
  );

  const filteredTools = useMemo(() => {
    if (!snapshot) return [];
    return catFilter === 'ALL' ? snapshot.tools : snapshot.tools.filter((t) => t.category === catFilter);
  }, [snapshot, catFilter]);

  if (!snapshot) {
    return (
      <div className="loading-screen">
        <img src="/assets/bs-favicon.png" alt="BALSONS" style={{ width: 42, height: 42 }} />
        <div className="spinner" />
        <span className="text-small">Loading Portal 04 · Store &amp; Tools…</span>
      </div>
    );
  }

  const totalTools = snapshot.tools.length;
  const availTools = snapshot.tools.filter((t) => t.status === 'AVAILABLE').length;
  const issuedTools = snapshot.tools.filter((t) => t.status === 'ISSUED' || t.status === 'ALLOCATED').length;
  const alertTools = snapshot.tools.filter((t) => t.status === 'DAMAGED' || t.status === 'MISSING' || t.status === 'CALIBRATION_DUE').length;
  const totalValue = snapshot.items.reduce((sum, i) => sum + (i.available + i.reserved) * i.unitRateInr, 0);

  const navItems: NavItem[] = [
    { id: 'dashboard', label: 'Store Dashboard', icon: <LayoutDashboard size={17} />, group: 'Overview' },
    { id: 'tools', label: `Tools Master (${totalTools})`, icon: <Wrench size={17} />, group: 'Inventory' },
    { id: 'items', label: 'Items & Stock (ITM)', icon: <Boxes size={17} />, group: 'Inventory' },
    { id: 'transactions', label: 'GRN / Issues / Logs', icon: <ClipboardList size={17} />, group: 'Operations' },
    { id: 'challan', label: 'Delivery Challan (DC)', icon: <Printer size={17} />, group: 'Operations' },
  ];

  const toolStatusVariant = (s: ToolRecord['status']) =>
    s === 'AVAILABLE' ? 'success' : s === 'ISSUED' || s === 'ALLOCATED' ? 'info' : s === 'CALIBRATION_DUE' ? 'warning' : 'danger';

  const toolColumns: ColumnDef<ToolRecord>[] = [
    { key: 'id', header: 'Tool ID', sortable: true, sortValue: (t) => t.id, render: (t) => <div><strong className="mono">{t.id}</strong><div className="text-small text-muted mono">{t.eqpRef}</div></div> },
    { key: 'cat', header: 'Cat', render: (t) => <StatusBadge label={t.category} variant="teal" /> },
    { key: 'name', header: 'Description', render: (t) => t.name },
    { key: 'loc', header: 'Loc', render: (t) => <span className="mono text-small">{t.location}</span> },
    { key: 'status', header: 'Status', sortable: true, sortValue: (t) => t.status, render: (t) => <StatusBadge label={t.status.replace('_', ' ')} variant={toolStatusVariant(t.status)} /> },
    { key: 'holder', header: 'Issued To / WO', render: (t) => t.issuedTo ? <div className="mono text-small">{t.issuedTo}<div className="text-muted">{t.workOrder}</div></div> : '—' },
    {
      key: 'act', header: 'Action',
      render: (t) => (
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => {
            setToolTarget(t);
            setToolActionType(t.status === 'AVAILABLE' ? 'TIS' : t.status === 'ISSUED' || t.status === 'ALLOCATED' ? 'TRN' : 'CAL');
            setToolNote('');
          }}
        >
          {t.status === 'AVAILABLE' ? 'Issue / Log' : t.status === 'ISSUED' || t.status === 'ALLOCATED' ? 'Return' : 'Inspect / Cal'}
        </button>
      ),
    },
  ];

  const itemColumns: ColumnDef<StockItemRecord>[] = [
    { key: 'id', header: 'Item / Mat ID', render: (i) => <div><strong className="mono">{i.id}</strong><div className="text-small text-muted">{i.location}</div></div> },
    { key: 'name', header: 'Description', render: (i) => <strong>{i.name}</strong> },
    { key: 'avail', header: 'Available', align: 'right', render: (i) => <strong className="num" style={{ color: 'var(--status-success)' }}>{i.available} {i.unit}</strong> },
    { key: 'res', header: 'Reserved', align: 'right', render: (i) => <span className="num">{i.reserved}</span> },
    { key: 'iss', header: 'Issued', align: 'right', render: (i) => <span className="num">{i.issued}</span> },
    { key: 'dmg', header: 'Damaged', align: 'right', render: (i) => <span className="num" style={{ color: i.damaged > 0 ? 'var(--balsons-red-dark)' : undefined }}>{i.damaged}</span> },
    { key: 'rate', header: 'Rate (INR)', align: 'right', render: (i) => <span className="num">{formatINR(i.unitRateInr)}</span> },
    {
      key: 'act', header: 'Move Stock',
      render: (i) => (
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => {
            setItemTarget(i);
            setItemActionType('MIS');
            setItemQty('1');
          }}
        >
          <PackagePlus size={13} /> Transact
        </button>
      ),
    },
  ];

  const txnColumns: ColumnDef<StoreTransaction>[] = [
    { key: 'id', header: 'Ref ID', render: (t) => <strong className="mono">{t.id}</strong> },
    { key: 'type', header: 'Type', render: (t) => <StatusBadge label={t.type} variant="teal" /> },
    { key: 'item', header: 'Item / Tool', render: (t) => <div><strong>{t.itemName}</strong><div className="mono text-small text-muted">{t.itemOrToolId} · Qty {t.quantity}</div></div> },
    { key: 'party', header: 'Recipient / Vendor', render: (t) => t.recipientOrVendor },
    { key: 'ref', header: 'PO / WO / RGP', render: (t) => <span className="mono text-small">{t.referenceDoc}</span> },
    { key: 'time', header: 'Time (IST)', render: (t) => <span className="text-small num">{formatDateTimeIN(t.createdAt)}</span> },
    { key: 'status', header: 'Status', render: (t) => <StatusBadge label={t.status} variant={t.status === 'COMPLETED' ? 'success' : 'warning'} /> },
  ];

  return (
    <>
      <AppShell
        portalCode="04"
        portalLabel="Store & Tools"
        navItems={navItems}
        activeNav={activePage}
        onSelectNav={setActivePage}
        pageTitle={navItems.find((n) => n.id === activePage)?.label || 'Store Dashboard'}
        notifications={[]}
        onMarkNotificationsRead={() => {}}
        onSyncNow={loadSnapshot}
        topBarExtra={portalSwitcher}
      >
        {activePage === 'dashboard' && (
          <>
            <div className="page-header">
              <div>
                <h1>Store &amp; Tools Command</h1>
                <p className="page-subtitle">
                  264-tool master preserved across LF, PT, MT, HF, CC, ELE, SF &amp; HT · Separate Available / Reserved / Issued / Damaged stock.
                </p>
              </div>
              <button type="button" className="btn btn-primary" onClick={() => setActivePage('tools')}>
                <Wrench size={15} /> Open 264 Tools
              </button>
            </div>
            <div className="kpi-grid">
              <KpiCard label="Total Tool Master" value={totalTools} meta="8 approved categories" tone="success" onClick={() => setActivePage('tools')} />
              <KpiCard label="Tools Available" value={availTools} meta="Ready to issue" tone="success" onClick={() => setActivePage('tools')} />
              <KpiCard label="Issued / Allocated" value={issuedTools} meta="TIS / TAL active" onClick={() => setActivePage('tools')} />
              <KpiCard label="Damaged / Cal Due" value={alertTools} meta="Blocked from issue" tone={alertTools > 0 ? 'alert' : 'success'} onClick={() => setActivePage('tools')} />
              <KpiCard label="Stock Value (On Hand)" value={formatINR(totalValue)} meta="Available + Reserved" onClick={() => setActivePage('items')} />
            </div>

            <div className="panel">
              <div className="panel-header"><h3>264-Tool Master Breakdown by Category</h3></div>
              <div className="table-scroll">
                <table className="data-table">
                  <thead><tr><th>Code</th><th>Category</th><th className="text-right">Total</th><th className="text-right">Available</th><th className="text-right">Issued</th><th className="text-right">Alert (Dmg/Cal)</th></tr></thead>
                  <tbody>
                    {snapshot.categoryCounts.map((c) => (
                      <tr key={c.code} className="clickable" onClick={() => { setCatFilter(c.code); setActivePage('tools'); }}>
                        <td><StatusBadge label={c.code} variant="teal" /></td>
                        <td><strong>{c.label}</strong></td>
                        <td className="text-right num"><strong>{c.total}</strong></td>
                        <td className="text-right num">{c.available}</td>
                        <td className="text-right num">{c.issued}</td>
                        <td className="text-right num" style={{ color: c.damaged > 0 ? 'var(--balsons-red-dark)' : undefined }}>{c.damaged}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {activePage === 'tools' && (
          <>
            <div className="page-header">
              <div><h1>264-Tool Master (EQP)</h1><p className="page-subtitle">Original tool IDs preserved. Damaged or missing tools are blocked from issue.</p></div>
            </div>
            <DataTable
              rows={filteredTools} columns={toolColumns} rowKey={(t) => t.id}
              searchPlaceholder="Search tool ID (LF-001), name, EQP…"
              searchText={(t) => `${t.id} ${t.eqpRef} ${t.name} ${t.category} ${t.issuedTo || ''}`}
              pageSize={20}
              filterSlot={
                <select className="select" style={{ height: 34, width: 'auto', fontSize: 13 }} value={catFilter} onChange={(e) => setCatFilter(e.target.value)}>
                  <option value="ALL">All 8 Categories ({totalTools})</option>
                  {snapshot.categoryCounts.map((c) => <option key={c.code} value={c.code}>{c.code} · {c.label} ({c.total})</option>)}
                </select>
              }
              exportFilename="balsons-264-tools-master.csv"
              exportRow={(t) => ({ id: t.id, eqpRef: t.eqpRef, category: t.category, name: t.name, location: t.location, status: t.status, issuedTo: t.issuedTo || '', workOrder: t.workOrder || '' })}
            />
          </>
        )}

        {activePage === 'items' && (
          <>
            <div className="page-header"><h1>Items &amp; Materials Stock (ITM / MAT / LOC)</h1></div>
            <DataTable rows={snapshot.items} columns={itemColumns} rowKey={(i) => i.id} searchPlaceholder="Search item ID, name, location…" searchText={(i) => `${i.id} ${i.name} ${i.location}`} />
          </>
        )}

        {activePage === 'transactions' && (
          <>
            <div className="page-header"><h1>Store Transactions (GRN / MIS / MRT / TIS / TRN / DC)</h1></div>
            <DataTable rows={snapshot.transactions} columns={txnColumns} rowKey={(t) => t.id} searchPlaceholder="Search ref, type, PO, WO…" searchText={(t) => `${t.id} ${t.type} ${t.itemName} ${t.recipientOrVendor} ${t.referenceDoc}`} />
          </>
        )}

        {activePage === 'challan' && (
          <>
            <div className="page-header no-print">
              <div><h1>Locked Material Challan (DC)</h1><p className="page-subtitle">Official locked BALSONS template with 12-row returnable grid, GSTIN details, motto footer &amp; 3-box seal.</p></div>
              <button type="button" className="btn btn-primary" onClick={() => window.print()}><Printer size={15} /> Print Challan (A4)</button>
            </div>
            <MaterialChallanTemplate
              refNo={`BHLS-CHL-${snapshot.activeFy}-0001`}
              date="18-12-2026"
              vehicle="OD02ZT4455"
              expectedBackBy="15-01-2027"
              items={[
                { description: 'Web sling 10T 6m', unit: 'NOS', qty: 4 },
                { description: 'Hydraulic jack 50T - Sr. No. HJ-0091', unit: 'NOS', qty: 1 },
                { description: 'Bow shackle 25T', unit: 'NOS', qty: 8 },
                { description: 'Wire rope 20mm', unit: 'MTR', qty: 50.5 },
              ]}
              totalSummary="13 NOS + 50.5 MTR"
              note="Note : the above material is for job work handling of heavy machines , equipment. Will be returned after completing work."
            />
          </>
        )}
      </AppShell>

      {/* Tool Action Modal */}
      <Modal open={Boolean(toolTarget)} title={`Tool Action · ${toolTarget?.id}`} onClose={() => setToolTarget(null)} footer={<><button type="button" className="btn btn-ghost" onClick={() => setToolTarget(null)}>Cancel</button><button type="submit" form="st-tool-form" className="btn btn-primary">Confirm Action</button></>}>
        <form id="st-tool-form" className="form-grid" onSubmit={async (e) => { e.preventDefault(); if (!toolTarget) return; if (await runAction('STORE_TOOL_ACTION', { toolId: toolTarget.id, type: toolActionType, recipient: toolRecipient, referenceDoc: toolRef, note: toolNote })) setToolTarget(null); }}>
          <div className="form-field"><label className="form-label">Action Type</label><select className="select" value={toolActionType} onChange={(e) => setToolActionType(e.target.value as StoreTransaction['type'])}><option value="TIS">TIS · Tool Issue</option><option value="TAL">TAL · Tool Allocation</option><option value="TRN">TRN · Tool Return</option><option value="CAL">CAL · Calibration Passed</option><option value="TIN">TIN · Inspection Passed</option><option value="DMG">DMG · Report Damage</option><option value="MTR">MTR · Report Missing</option></select></div>
          <div className="form-field"><label className="form-label">Recipient / Holder</label><input className="input mono" value={toolRecipient} onChange={(e) => setToolRecipient(e.target.value)} /></div>
          <div className="form-field full"><label className="form-label">Work Order / Ref</label><input className="input mono" value={toolRef} onChange={(e) => setToolRef(e.target.value)} /></div>
          <div className="form-field full"><label className="form-label">Remarks</label><textarea className="textarea" value={toolNote} onChange={(e) => setToolNote(e.target.value)} /></div>
        </form>
      </Modal>

      {/* Stock Item Action Modal */}
      <Modal open={Boolean(itemTarget)} title={`Stock Transaction · ${itemTarget?.name}`} onClose={() => setItemTarget(null)} footer={<><button type="button" className="btn btn-ghost" onClick={() => setItemTarget(null)}>Cancel</button><button type="submit" form="st-item-form" className="btn btn-primary">Post Transaction</button></>}>
        <form id="st-item-form" className="form-grid" onSubmit={async (e) => { e.preventDefault(); if (!itemTarget) return; if (await runAction('STORE_ITEM_ACTION', { itemId: itemTarget.id, type: itemActionType, quantity: Number(itemQty), recipient: itemRecipient, referenceDoc: itemRef })) setItemTarget(null); }}>
          <div className="form-field"><label className="form-label">Transaction Type</label><select className="select" value={itemActionType} onChange={(e) => setItemActionType(e.target.value as StoreTransaction['type'])}><option value="MIS">MIS · Material Issue</option><option value="GRN">GRN · Goods Receipt</option><option value="MRT">MRT · Material Return</option><option value="SAJ">SAJ · Damage Adjustment</option></select></div>
          <div className="form-field"><label className="form-label">Quantity ({itemTarget?.unit})</label><input type="number" min={1} className="input num" value={itemQty} onChange={(e) => setItemQty(e.target.value)} required /></div>
          <div className="form-field"><label className="form-label">Recipient / Vendor</label><input className="input" value={itemRecipient} onChange={(e) => setItemRecipient(e.target.value)} required /></div>
          <div className="form-field"><label className="form-label">PO / WO Ref</label><input className="input mono" value={itemRef} onChange={(e) => setItemRef(e.target.value)} /></div>
        </form>
      </Modal>

      <ToastContainer toasts={toasts} onDismiss={(id) => setToasts((p) => p.filter((x) => x.id !== id))} />
    </>
  );
};
