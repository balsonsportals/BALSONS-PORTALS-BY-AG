import React, { useCallback, useEffect, useState } from 'react';
import {
  CameraOff,
  Car,
  ClipboardList,
  CreditCard,
  LayoutDashboard,
  LogIn,
  LogOut,
  Package,
  Plus,
  Printer,
  RefreshCw,
  UserCheck,
  Users,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { AppShell, type NavItem } from '../../components/layout/AppShell';
import { DataTable, type ColumnDef } from '../../components/ui/DataTable';
import { KpiCard } from '../../components/ui/KpiCard';
import { Modal } from '../../components/ui/Modal';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { ToastContainer, type ToastItem } from '../../components/ui/Toast';
import { useAuth } from '../../context/AuthContext';
import { callApi } from '../../services/apiClient';
import { EOS_CONFIG, formatDateIN, formatDateTimeIN } from '../../config/constants';
import { GATE_I18N } from './gateI18n';
import type {
  GateLang,
  GatePassRecord,
  GateSnapshot,
  MaterialPassRecord,
  MovementRecord,
  VehicleEntryRecord,
  VisitorRecord,
} from './types';

interface GatePortalProps {
  portalSwitcher?: React.ReactNode;
}

export const GatePortal: React.FC<GatePortalProps> = ({ portalSwitcher }) => {
  const { setConnectivity } = useAuth();
  const [lang, setLang] = useState<GateLang>('en');
  const [activePage, setActivePage] = useState('dashboard');
  const [snapshot, setSnapshot] = useState<GateSnapshot | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  // Fast IN/OUT quick entry
  const [scanId, setScanId] = useState('');

  // Modals
  const [visModalOpen, setVisModalOpen] = useState(false);
  const [visForm, setVisForm] = useState({ fullName: '', company: '', phone: '', hostDept: 'Operations', purpose: '' });

  const [vehModalOpen, setVehModalOpen] = useState(false);
  const [vehForm, setVehForm] = useState({ vehicleNo: '', driverName: '', purpose: '' });

  const [matModalOpen, setMatModalOpen] = useState(false);
  const [matForm, setMatForm] = useState({ type: 'MIN' as MaterialPassRecord['type'], partyOrDept: '', itemSummary: '', quantity: '', referenceDoc: '', dueDate: '2027-01-31' });

  const t = GATE_I18N[lang];

  const pushToast = useCallback((message: string, type: ToastItem['type'] = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
    window.setTimeout(() => setToasts((prev) => prev.filter((x) => x.id !== id)), 4500);
  }, []);

  const loadSnapshot = useCallback(async () => {
    const res = await callApi<GateSnapshot>('GATE_SNAPSHOT', '01');
    if (res.ok && res.data) {
      setSnapshot(res.data);
      setConnectivity(res.data.offline.isOffline ? 'PENDING_SYNC' : 'CONNECTED');
    }
  }, [setConnectivity]);

  useEffect(() => {
    loadSnapshot();
  }, [loadSnapshot]);

  const runGateAction = useCallback(
    async (action: string, payload: Record<string, unknown>): Promise<boolean> => {
      const res = await callApi(action, '01', payload);
      if (res.ok) {
        pushToast(res.message, 'success');
        await loadSnapshot();
        return true;
      }
      pushToast(res.message, res.status === 'DENIED' || res.status === 'LOCKED' ? 'warning' : 'error');
      await loadSnapshot();
      return false;
    },
    [loadSnapshot, pushToast],
  );

  if (!snapshot) {
    return (
      <div className="loading-screen">
        <img src="/assets/bs-favicon.png" alt="BALSONS" style={{ width: 42, height: 42 }} />
        <div className="spinner" />
        <span className="text-small">Loading Portal 01 · Gate Entry…</span>
      </div>
    );
  }

  const gateStatusBadge = (st: string) => {
    const label = t.statusLabels[st] || st;
    const variant =
      st === 'CLEARED' || st === 'IN' || st === 'CLOSED'
        ? 'success'
        : st === 'BLOCKED' || st === 'OVERDUE'
          ? 'danger'
          : st === 'PENDING CLEARANCE' || st === 'OPEN'
            ? 'warning'
            : 'neutral';
    return <StatusBadge label={label} variant={variant} />;
  };

  const navItems: NavItem[] = [
    { id: 'dashboard', label: t.dashboard, icon: <LayoutDashboard size={17} />, group: 'Gate' },
    { id: 'movements', label: t.movements, icon: <Users size={17} />, group: 'Gate' },
    { id: 'visitors', label: t.visitors, icon: <UserCheck size={17} />, group: 'Gate' },
    { id: 'vehicles', label: t.vehicles, icon: <Car size={17} />, group: 'Gate' },
    { id: 'materials', label: t.materials, icon: <Package size={17} />, group: 'Materials', badge: snapshot.overdueRgpCount },
    { id: 'passes', label: t.passes, icon: <CreditCard size={17} />, group: 'Materials' },
    { id: 'muster', label: t.muster, icon: <ClipboardList size={17} />, group: 'Reports' },
  ];

  const langSwitcher = (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
      <select
        className="select"
        aria-label="Gate Language"
        style={{ height: 32, width: 'auto', fontSize: 12, padding: '0 8px' }}
        value={lang}
        onChange={(e) => setLang(e.target.value as GateLang)}
      >
        <option value="en">EN · English</option>
        <option value="hi">HI · हिन्दी</option>
        <option value="or">OR · ଓଡ଼ିଆ</option>
      </select>
      {portalSwitcher}
    </div>
  );

  const movColumns: ColumnDef<MovementRecord>[] = [
    { key: 'id', header: 'GEM / Temp Ref', render: (m) => <strong className="mono">{m.id}</strong> },
    { key: 'person', header: 'Person', render: (m) => <div><strong>{m.personName}</strong><div className="mono text-small text-muted">{m.personId}</div></div> },
    { key: 'dir', header: 'IN/OUT', render: (m) => gateStatusBadge(m.direction) },
    { key: 'clearance', header: 'Clearance', render: (m) => m.pendingSync ? <StatusBadge label="PENDING SYNC" variant="warning" /> : gateStatusBadge(m.clearanceStatus) },
    { key: 'time', header: 'Time (IST)', render: (m) => <span className="text-small num">{formatDateTimeIN(m.eventTime)}</span> },
    { key: 'remarks', header: 'Remarks', render: (m) => <span className="text-small text-muted">{m.remarks}</span> },
  ];

  const visColumns: ColumnDef<VisitorRecord>[] = [
    { key: 'id', header: 'VIS / VP', render: (v) => <div className="mono text-small"><strong>{v.id}</strong><div>{v.passRef}</div></div> },
    { key: 'name', header: 'Visitor', render: (v) => <div><strong>{v.fullName}</strong><div className="text-small text-muted">{v.company} · {v.phone}</div></div> },
    { key: 'purpose', header: 'Host / Purpose', render: (v) => <span className="text-small">{v.hostDept} — {v.purpose}</span> },
    { key: 'status', header: 'Status', render: (v) => gateStatusBadge(v.status) },
    {
      key: 'act', header: 'Action',
      render: (v) =>
        v.status === 'IN' ? (
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => runGateAction('GATE_VISITOR_OUT', { id: v.id })}>
            {t.btnOut}
          </button>
        ) : <span className="text-small text-muted">{formatDateTimeIN(v.outTime || '')}</span>,
    },
  ];

  const vehColumns: ColumnDef<VehicleEntryRecord>[] = [
    { key: 'veh', header: 'VEH / VGP', render: (v) => <div className="mono text-small"><strong>{v.vehicleNo}</strong><div>{v.vehId} · {v.passRef}</div></div> },
    { key: 'drv', header: 'Driver', render: (v) => <div><strong>{v.driverName}</strong><div className="mono text-small text-muted">{v.drvId}</div></div> },
    { key: 'purpose', header: 'Purpose', render: (v) => <span className="text-small">{v.purpose}</span> },
    { key: 'status', header: 'Status', render: (v) => gateStatusBadge(v.status) },
    {
      key: 'act', header: 'Action',
      render: (v) =>
        v.status === 'IN' ? (
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => runGateAction('GATE_VEHICLE_OUT', { vehId: v.vehId })}>
            {t.btnOut}
          </button>
        ) : <span className="text-small text-muted">{formatDateTimeIN(v.outTime || '')}</span>,
    },
  ];

  const matColumns: ColumnDef<MaterialPassRecord>[] = [
    { key: 'id', header: 'Pass ID', render: (m) => <div className="mono text-small"><strong>{m.id}</strong><div className="text-muted">FY {m.fy}</div></div> },
    { key: 'type', header: 'Type', render: (m) => <StatusBadge label={m.type} variant={m.type === 'RGP' ? 'teal' : 'info'} /> },
    { key: 'item', header: 'Item & Party', render: (m) => <div><strong>{m.itemSummary}</strong><div className="text-small text-muted">{m.partyOrDept} · Qty {m.quantity}</div></div> },
    { key: 'ref', header: 'Ref Doc', render: (m) => <span className="mono text-small">{m.referenceDoc}</span> },
    { key: 'due', header: 'Due Date', render: (m) => m.dueDate ? formatDateIN(m.dueDate) : '—' },
    { key: 'status', header: 'Status', render: (m) => gateStatusBadge(m.status) },
    {
      key: 'act', header: 'Return / Close',
      render: (m) =>
        (m.type === 'RGP' || m.type === 'GTM') && m.status !== 'CLOSED' ? (
          <button type="button" className="btn btn-primary btn-sm" onClick={() => runGateAction('GATE_RGP_CLOSE', { id: m.id })}>
            Close Return
          </button>
        ) : <span className="text-small text-muted">{m.closedAt ? 'Closed' : '—'}</span>,
    },
  ];

  const passColumns: ColumnDef<GatePassRecord>[] = [
    { key: 'id', header: 'Pass Ref', render: (p) => <strong className="mono">{p.id}</strong> },
    { key: 'type', header: 'Type', render: (p) => <StatusBadge label={p.type} variant="teal" /> },
    { key: 'holder', header: 'Holder', render: (p) => `${p.holderName} (${p.holderId})` },
    { key: 'valid', header: 'Valid Till', render: (p) => formatDateIN(p.validTill) },
    { key: 'status', header: 'Status', render: (p) => gateStatusBadge(p.status) },
  ];

  const { offline } = snapshot;

  return (
    <>
      <AppShell
        portalCode="01"
        portalLabel="Gate Entry"
        navItems={navItems}
        activeNav={activePage}
        onSelectNav={setActivePage}
        pageTitle={navItems.find((n) => n.id === activePage)?.label || t.dashboard}
        notifications={[]}
        onMarkNotificationsRead={() => {}}
        onSyncNow={loadSnapshot}
        topBarExtra={langSwitcher}
      >
        {/* Offline Limited Buffer Banner (Item 08 approved) */}
        {offline.isOffline && (
          <div className="callout warning" role="alert">
            <WifiOff size={18} style={{ flexShrink: 0, marginTop: 2 }} />
            <div style={{ flex: 1 }}>
              <strong>
                Pending Sync Mode · {offline.pending.length}/{offline.maxRecords} records · Max {offline.maxMinutes} min
              </strong>
              <div className="text-small" style={{ marginTop: 2 }}>
                <CameraOff size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                {t.offlinePhotosDisabled} Pending entries cannot grant clearance or establish attendance.
              </div>
              {offline.manualFallbackRequired && (
                <div className="text-small" style={{ color: 'var(--balsons-red-dark)', fontWeight: 600, marginTop: 4 }}>
                  {t.manualFallback}
                </div>
              )}
            </div>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => runGateAction('GATE_TOGGLE_OFFLINE', { offline: false })}>
              <RefreshCw size={14} /> {t.reconnectSync}
            </button>
          </div>
        )}

        {activePage === 'dashboard' && (
          <>
            <div className="page-header">
              <div>
                <h1>{t.title}</h1>
                <p className="page-subtitle">{t.subtitle}</p>
              </div>
              <div className="page-actions">
                {!offline.isOffline ? (
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => runGateAction('GATE_TOGGLE_OFFLINE', { offline: true })}>
                    <Wifi size={14} /> {t.simOffline}
                  </button>
                ) : (
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => runGateAction('GATE_TOGGLE_OFFLINE', { offline: false })}>
                    <RefreshCw size={14} /> {t.reconnectSync}
                  </button>
                )}
              </div>
            </div>

            {/* Fast Touch-Friendly IN / OUT Entry Card */}
            <div className="panel">
              <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                  <input
                    className="input mono"
                    style={{ flex: 1, minWidth: 240, height: 48, fontSize: 16 }}
                    placeholder="Scan / enter ID (e.g. BHLS-JUP-EMP-0001, -0003, -0004)"
                    value={scanId}
                    onChange={(e) => setScanId(e.target.value.toUpperCase())}
                    aria-label="Scan or enter BHLS ID"
                  />
                  <button
                    type="button"
                    className="btn btn-primary btn-lg"
                    style={{ minWidth: 140, height: 48 }}
                    onClick={async () => {
                      if (await runGateAction('GATE_MOVEMENT', { personId: scanId, direction: 'IN' })) setScanId('');
                    }}
                  >
                    <LogIn size={18} /> {t.btnIn}
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-lg"
                    style={{ minWidth: 140, height: 48 }}
                    onClick={async () => {
                      if (await runGateAction('GATE_MOVEMENT', { personId: scanId, direction: 'OUT' })) setScanId('');
                    }}
                  >
                    <LogOut size={18} /> {t.btnOut}
                  </button>
                </div>
                <div className="text-small text-muted">
                  Quick test IDs from HR: <span className="mono">BHLS-JUP-EMP-0001</span> (CLEARED) ·{' '}
                  <span className="mono">BHLS-JUP-EMP-0003</span> (Induction PENDING → blocked) ·{' '}
                  <span className="mono">BHLS-JUP-EMP-0004</span> (EXITED → blocked).
                </div>
              </div>
            </div>

            <div className="kpi-grid">
              <KpiCard label={t.insideNow} value={snapshot.musterCountIn} meta="Confirmed muster only" tone="success" onClick={() => setActivePage('muster')} />
              <KpiCard label={t.pendingSync} value={offline.pending.length} meta={`Cap: ${offline.maxRecords} / ${offline.maxMinutes} min`} tone={offline.pending.length > 0 ? 'warning' : 'default'} onClick={() => setActivePage('movements')} />
              <KpiCard label={t.blockedToday} value={snapshot.blockedTodayCount} meta="HR / Safety check rejected" tone={snapshot.blockedTodayCount > 0 ? 'alert' : 'success'} onClick={() => setActivePage('movements')} />
              <KpiCard label={t.overdueRgp} value={snapshot.overdueRgpCount} meta="Cross-FY RGP tracked" tone={snapshot.overdueRgpCount > 0 ? 'alert' : 'success'} onClick={() => setActivePage('materials')} />
            </div>
          </>
        )}

        {activePage === 'movements' && (
          <>
            <div className="page-header"><h1>{t.movements}</h1></div>
            <DataTable rows={snapshot.movements} columns={movColumns} rowKey={(m) => `${m.id}-${m.eventTime}`} searchPlaceholder="Search GEM, temp ref, person…" searchText={(m) => `${m.id} ${m.personId} ${m.personName} ${m.clearanceStatus}`} />
          </>
        )}

        {activePage === 'visitors' && (
          <>
            <div className="page-header">
              <h1>{t.visitors}</h1>
              <button type="button" className="btn btn-primary" onClick={() => setVisModalOpen(true)}><Plus size={16} /> Register Visitor</button>
            </div>
            <DataTable rows={snapshot.visitors} columns={visColumns} rowKey={(v) => v.id} searchPlaceholder="Search VIS, VP, visitor…" searchText={(v) => `${v.id} ${v.passRef} ${v.fullName} ${v.company}`} />
          </>
        )}

        {activePage === 'vehicles' && (
          <>
            <div className="page-header">
              <h1>{t.vehicles}</h1>
              <button type="button" className="btn btn-primary" onClick={() => setVehModalOpen(true)}><Plus size={16} /> Vehicle Entry</button>
            </div>
            <DataTable rows={snapshot.vehicles} columns={vehColumns} rowKey={(v) => v.vehId} searchPlaceholder="Search vehicle, driver, VGP…" searchText={(v) => `${v.vehId} ${v.vehicleNo} ${v.driverName} ${v.passRef}`} />
          </>
        )}

        {activePage === 'materials' && (
          <>
            <div className="page-header">
              <div><h1>{t.materials}</h1><p className="page-subtitle">MIN, MOUT, RGP (closes across FYs against original pass), NRGP &amp; GTM tool movement.</p></div>
              <button type="button" className="btn btn-primary" onClick={() => setMatModalOpen(true)}><Plus size={16} /> New Entry / Pass</button>
            </div>
            <DataTable rows={snapshot.materials} columns={matColumns} rowKey={(m) => m.id} searchPlaceholder="Search MIN, MOUT, RGP, NRGP, GTM…" searchText={(m) => `${m.id} ${m.type} ${m.itemSummary} ${m.partyOrDept} ${m.referenceDoc}`} />
          </>
        )}

        {activePage === 'passes' && (
          <>
            <div className="page-header"><h1>{t.passes}</h1></div>
            <DataTable rows={snapshot.passes} columns={passColumns} rowKey={(p) => p.id} searchPlaceholder="Search EGP, CGP, VP, VGP…" searchText={(p) => `${p.id} ${p.type} ${p.holderName} ${p.holderId}`} />
          </>
        )}

        {activePage === 'muster' && (
          <>
            <div className="page-header no-print">
              <div><h1>{t.muster}</h1><p className="page-subtitle">Confirmed entries only. Offline Pending Sync observations are excluded until validated.</p></div>
              <button type="button" className="btn btn-primary" onClick={() => window.print()}><Printer size={15} /> Print Daily Muster (A4)</button>
            </div>
            <div className="panel" style={{ padding: 18 }}>
              <div className="print-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #102D35', paddingBottom: 10, marginBottom: 12 }}>
                <img src="/assets/balsons-logo.jpg" alt="BALSONS" style={{ height: 34 }} />
                <div style={{ textAlign: 'right' }}>
                  <strong>DAILY GATE MUSTER (MUS)</strong>
                  <div className="text-small text-muted">{EOS_CONFIG.siteName} · {formatDateIN(new Date())}</div>
                </div>
              </div>
              <table className="data-table">
                <thead><tr><th>GEM Ref</th><th>Person ID</th><th>Name</th><th>Direction</th><th>Status</th><th>Time (IST)</th></tr></thead>
                <tbody>
                  {snapshot.movements.filter((m) => !m.pendingSync && m.clearanceStatus === 'CLEARED').map((m) => (
                    <tr key={m.id}>
                      <td className="mono">{m.id}</td>
                      <td className="mono">{m.personId}</td>
                      <td>{m.personName}</td>
                      <td>{gateStatusBadge(m.direction)}</td>
                      <td>{gateStatusBadge(m.clearanceStatus)}</td>
                      <td className="text-small num">{formatDateTimeIN(m.eventTime)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="print-footer"><span>Gate records are evidence only — never direct payable attendance (RT02).</span><span>Portal 01 · Gate</span></div>
            </div>
          </>
        )}
      </AppShell>

      {/* Register Visitor Modal */}
      <Modal open={visModalOpen} title="Register Visitor (Issues VIS + VP)" onClose={() => setVisModalOpen(false)} footer={<><button type="button" className="btn btn-ghost" onClick={() => setVisModalOpen(false)}>Cancel</button><button type="submit" form="gate-vis-form" className="btn btn-primary">Issue Visitor Pass</button></>}>
        <form id="gate-vis-form" className="form-grid" onSubmit={async (e) => { e.preventDefault(); if (await runGateAction('GATE_VISITOR_IN', visForm)) { setVisModalOpen(false); setVisForm({ fullName: '', company: '', phone: '', hostDept: 'Operations', purpose: '' }); } }}>
          <div className="form-field"><label className="form-label">Full Name <span className="req">*</span></label><input className="input" value={visForm.fullName} onChange={(e) => setVisForm({ ...visForm, fullName: e.target.value })} required /></div>
          <div className="form-field"><label className="form-label">Company <span className="req">*</span></label><input className="input" value={visForm.company} onChange={(e) => setVisForm({ ...visForm, company: e.target.value })} required /></div>
          <div className="form-field"><label className="form-label">Phone <span className="req">*</span></label><input className="input mono" value={visForm.phone} onChange={(e) => setVisForm({ ...visForm, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })} required /></div>
          <div className="form-field"><label className="form-label">Host Dept</label><input className="input" value={visForm.hostDept} onChange={(e) => setVisForm({ ...visForm, hostDept: e.target.value })} /></div>
          <div className="form-field full"><label className="form-label">Purpose</label><input className="input" value={visForm.purpose} onChange={(e) => setVisForm({ ...visForm, purpose: e.target.value })} /></div>
        </form>
      </Modal>

      {/* Register Vehicle Modal */}
      <Modal open={vehModalOpen} title="Vehicle Entry (Issues VEH + DRV + VGP)" onClose={() => setVehModalOpen(false)} footer={<><button type="button" className="btn btn-ghost" onClick={() => setVehModalOpen(false)}>Cancel</button><button type="submit" form="gate-veh-form" className="btn btn-primary">Issue Vehicle Pass</button></>}>
        <form id="gate-veh-form" className="form-grid" onSubmit={async (e) => { e.preventDefault(); if (await runGateAction('GATE_VEHICLE_IN', vehForm)) { setVehModalOpen(false); setVehForm({ vehicleNo: '', driverName: '', purpose: '' }); } }}>
          <div className="form-field"><label className="form-label">Vehicle Number <span className="req">*</span></label><input className="input mono" value={vehForm.vehicleNo} onChange={(e) => setVehForm({ ...vehForm, vehicleNo: e.target.value.toUpperCase() })} placeholder="MH-12-XX-0000" required /></div>
          <div className="form-field"><label className="form-label">Driver Name <span className="req">*</span></label><input className="input" value={vehForm.driverName} onChange={(e) => setVehForm({ ...vehForm, driverName: e.target.value })} required /></div>
          <div className="form-field full"><label className="form-label">Purpose</label><input className="input" value={vehForm.purpose} onChange={(e) => setVehForm({ ...vehForm, purpose: e.target.value })} /></div>
        </form>
      </Modal>

      {/* Material / RGP / NRGP / GTM Modal */}
      <Modal open={matModalOpen} title="Material / Tool Movement Entry" onClose={() => setMatModalOpen(false)} footer={<><button type="button" className="btn btn-ghost" onClick={() => setMatModalOpen(false)}>Cancel</button><button type="submit" form="gate-mat-form" className="btn btn-primary">Save Entry</button></>}>
        <form id="gate-mat-form" className="form-grid" onSubmit={async (e) => { e.preventDefault(); if (await runGateAction('GATE_MATERIAL_CREATE', matForm)) { setMatModalOpen(false); setMatForm({ type: 'MIN', partyOrDept: '', itemSummary: '', quantity: '', referenceDoc: '', dueDate: '2027-01-31' }); } }}>
          <div className="form-field"><label className="form-label">Pass Type</label><select className="select" value={matForm.type} onChange={(e) => setMatForm({ ...matForm, type: e.target.value as MaterialPassRecord['type'] })}><option value="MIN">MIN · Material Inward</option><option value="MOUT">MOUT · Material Outward</option><option value="RGP">RGP · Returnable Gate Pass</option><option value="NRGP">NRGP · Non-Returnable Gate Pass</option><option value="GTM">GTM · Tool Movement</option></select></div>
          <div className="form-field"><label className="form-label">Party / Dept <span className="req">*</span></label><input className="input" value={matForm.partyOrDept} onChange={(e) => setMatForm({ ...matForm, partyOrDept: e.target.value })} required /></div>
          <div className="form-field full"><label className="form-label">Item Summary <span className="req">*</span></label><input className="input" value={matForm.itemSummary} onChange={(e) => setMatForm({ ...matForm, itemSummary: e.target.value })} required /></div>
          <div className="form-field"><label className="form-label">Quantity</label><input className="input" value={matForm.quantity} onChange={(e) => setMatForm({ ...matForm, quantity: e.target.value })} placeholder="e.g. 10 pcs" /></div>
          <div className="form-field"><label className="form-label">PO / Challan / WO Ref</label><input className="input mono" value={matForm.referenceDoc} onChange={(e) => setMatForm({ ...matForm, referenceDoc: e.target.value })} /></div>
          {matForm.type === 'RGP' && (
            <div className="form-field full"><label className="form-label">Return Due Date</label><input type="date" className="input" value={matForm.dueDate} onChange={(e) => setMatForm({ ...matForm, dueDate: e.target.value })} /></div>
          )}
        </form>
      </Modal>

      <ToastContainer toasts={toasts} onDismiss={(id) => setToasts((p) => p.filter((x) => x.id !== id))} />
    </>
  );
};
