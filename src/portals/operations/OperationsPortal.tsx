// Portal 06 · Operations — ALL 14 Master Numbering Standard v1.0 codes
// Permanent: PRJ, WO, WP
// Annual: DPR, MPD, EPD, WAL, SHO, BDR, DTM, MNT, OMR, WCR, PDR
// Areas kept strictly distinct: WFL, AFL, MS-FFA, MS-FMG, MS-GAN, DS

import React, { useEffect, useState } from 'react';
import {
  ClipboardList,
  Clock,
  HardDrive,
  LayoutDashboard,
  Plus,
  Printer,
  Wrench,
} from 'lucide-react';
import { AppShell, type NavItem } from '../../components/layout/AppShell';
import { DataTable, type ColumnDef } from '../../components/ui/DataTable';
import { KpiCard } from '../../components/ui/KpiCard';
import { Modal } from '../../components/ui/Modal';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { ToastContainer, type ToastItem } from '../../components/ui/Toast';
import { BalsonsDocShell } from '../../components/print/BalsonsDocTemplates';
import { callApi, isRemoteGasMode } from '../../services/apiClient';
import { EOS_CONFIG, formatDateIN, getCurrentFinancialYear } from '../../config/constants';

export type OpsAreaCode = 'WFL' | 'AFL' | 'MS-FFA' | 'MS-FMG' | 'MS-GAN' | 'DS';

interface AreaBoardRow {
  area: OpsAreaCode;
  name: string;
  parent: string;
  woRef: string;
  customerWo: string;
  manpower: number;
  equipment: number;
  plannedPct: number;
  actualPct: number;
  downtimeHrs: number;
  permitRef: string;
  status: 'ACTIVE' | 'RESTRICTED' | 'IDLE';
}

interface DowntimeRow {
  id: string; // BDR / DTM / MNT
  type: 'BDR' | 'DTM' | 'MNT';
  area: OpsAreaCode;
  equipment: string;
  hours: number;
  reason: string;
  status: 'OPEN' | 'RESOLVED';
  date: string;
}

const INITIAL_AREAS: AreaBoardRow[] = [
  { area: 'WFL', name: 'Wheel Forging Line', parent: 'Forging', woRef: 'BHLS-JUP-WO-0011', customerWo: 'JTRWF/WO/2026/104', manpower: 18, equipment: 4, plannedPct: 75, actualPct: 72, downtimeHrs: 0.5, permitRef: 'JTRWF-PTW-8841', status: 'ACTIVE' },
  { area: 'AFL', name: 'Axle Forging Line', parent: 'Forging', woRef: 'BHLS-JUP-WO-0012', customerWo: 'JTRWF/WO/2026/109', manpower: 14, equipment: 3, plannedPct: 60, actualPct: 58, downtimeHrs: 1.0, permitRef: 'JTRWF-PTW-8845', status: 'ACTIVE' },
  { area: 'MS-FFA', name: 'FFG Axle', parent: 'Machine Shop', woRef: 'BHLS-JUP-WO-0013', customerWo: 'JTRWF/WO/2026/112', manpower: 10, equipment: 2, plannedPct: 80, actualPct: 80, downtimeHrs: 0, permitRef: 'JTRWF-PTW-8850', status: 'ACTIVE' },
  { area: 'MS-FMG', name: 'FFG/MAG', parent: 'Machine Shop', woRef: 'BHLS-JUP-WO-0014', customerWo: 'JTRWF/WO/2026/115', manpower: 12, equipment: 2, plannedPct: 50, actualPct: 40, downtimeHrs: 2.0, permitRef: 'PENDING JTRWF COPY', status: 'RESTRICTED' },
  { area: 'MS-GAN', name: 'Gantry Operations', parent: 'Machine Shop', woRef: 'BHLS-JUP-WO-0015', customerWo: 'JTRWF/WO/2026/118', manpower: 8, equipment: 2, plannedPct: 90, actualPct: 88, downtimeHrs: 0, permitRef: 'JTRWF-PTW-8852', status: 'ACTIVE' },
  { area: 'DS', name: 'Die Shop', parent: 'Tooling', woRef: 'BHLS-JUP-WO-0016', customerWo: 'JTRWF/WO/2026/121', manpower: 6, equipment: 1, plannedPct: 40, actualPct: 40, downtimeHrs: 0, permitRef: 'JTRWF-PTW-8855', status: 'ACTIVE' },
];

export const OperationsPortal: React.FC<{ portalSwitcher?: React.ReactNode }> = ({ portalSwitcher }) => {
  const fy = getCurrentFinancialYear();
  const [activePage, setActivePage] = useState('dashboard');
  const [areas] = useState<AreaBoardRow[]>(INITIAL_AREAS);
  const [downtimes, setDowntimes] = useState<DowntimeRow[]>(
    isRemoteGasMode
      ? []
      : [
          { id: `BHLS-JUP-BDR-${fy}-0001`, type: 'BDR', area: 'MS-FMG', equipment: 'Gantry Hoist GH-02', hours: 2.0, reason: 'Hydraulic hose seepage — awaiting replacement seal from Store (04)', status: 'OPEN', date: new Date().toISOString().slice(0, 10) },
          { id: `BHLS-JUP-MNT-${fy}-0001`, type: 'MNT', area: 'AFL', equipment: 'Hydraulic Jack HF-004', hours: 1.0, reason: 'Preventive seal check', status: 'RESOLVED', date: new Date().toISOString().slice(0, 10) },
        ],
  );
  const [dtModalOpen, setDtModalOpen] = useState(false);
  const [dtForm, setDtForm] = useState({ type: 'BDR' as DowntimeRow['type'], area: 'WFL' as OpsAreaCode, equipment: '', hours: '1', reason: '' });
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    if (!isRemoteGasMode) return;
    callApi<Array<Record<string, unknown>>>('PORTAL_READ', '06', { tab: 'Downtime' }).then((res) => {
      if (res.ok && Array.isArray(res.data)) {
        setDowntimes(res.data.map((r) => ({ id: String(r.id || ''), type: (String(r.type || 'BDR') as DowntimeRow['type']), area: (String(r.area || 'WFL') as OpsAreaCode), equipment: String(r.equipment || ''), hours: Number(r.hours || 0), reason: String(r.reason || ''), status: ((String(r.status || 'OPEN') === 'RESOLVED' ? 'RESOLVED' : 'OPEN') as DowntimeRow['status']), date: String(r.date || '') })).reverse());
      }
    });
  }, []);

  const pushToast = (message: string, type: ToastItem['type'] = 'success') => {
    const id = `${Date.now()}`;
    setToasts((p) => [...p.slice(-2), { id, message, type }]);
    window.setTimeout(() => setToasts((p) => p.filter((x) => x.id !== id)), 4000);
  };

  const navItems: NavItem[] = [
    { id: 'dashboard', label: 'Area Board', icon: <LayoutDashboard size={17} />, group: 'Operations' },
    { id: 'workorders', label: 'Work Orders (WO)', icon: <ClipboardList size={17} />, group: 'Operations' },
    { id: 'downtime', label: 'Breakdown & Maint.', icon: <Wrench size={17} />, group: 'Operations', badge: downtimes.filter((d) => d.status === 'OPEN').length },
    { id: 'handover', label: 'Shift Handover (SHO)', icon: <Clock size={17} />, group: 'Reports' },
    { id: 'dpr', label: 'Daily Progress (DPR)', icon: <Printer size={17} />, group: 'Reports' },
  ];

  const totalManpower = areas.reduce((s, a) => s + a.manpower, 0);
  const totalEqp = areas.reduce((s, a) => s + a.equipment, 0);
  const avgActual = Math.round(areas.reduce((s, a) => s + a.actualPct, 0) / areas.length);
  const openDt = downtimes.filter((d) => d.status === 'OPEN').length;

  const areaColumns: ColumnDef<AreaBoardRow>[] = [
    { key: 'area', header: 'Area Code', render: (a) => <div><StatusBadge label={a.area} variant="teal" /><div className="text-small text-muted">{a.parent}</div></div> },
    { key: 'name', header: 'Line / Sub-Area', render: (a) => <strong>{a.name}</strong> },
    { key: 'wo', header: 'Internal / Customer WO', render: (a) => <div className="mono text-small"><strong>{a.woRef}</strong><div className="text-muted">{a.customerWo}</div></div> },
    { key: 'mp', header: 'MP / EQP', align: 'right', render: (a) => <span className="num">{a.manpower} / {a.equipment}</span> },
    { key: 'prog', header: 'Plan vs Actual', align: 'right', render: (a) => <span className="num">{a.plannedPct}% / <strong>{a.actualPct}%</strong></span> },
    { key: 'permit', header: 'JTRWF Permit Ref', render: (a) => <span className="mono text-small">{a.permitRef}</span> },
    { key: 'status', header: 'Status', render: (a) => <StatusBadge label={a.status} variant={a.status === 'ACTIVE' ? 'success' : a.status === 'RESTRICTED' ? 'warning' : 'neutral'} /> },
  ];

  const dtColumns: ColumnDef<DowntimeRow>[] = [
    { key: 'id', header: 'Ref ID', render: (d) => <strong className="mono">{d.id}</strong> },
    { key: 'type', header: 'Type', render: (d) => <StatusBadge label={d.type} variant={d.type === 'BDR' ? 'danger' : 'info'} /> },
    { key: 'area', header: 'Area', render: (d) => <span className="mono">{d.area}</span> },
    { key: 'eqp', header: 'Equipment & Reason', render: (d) => <div><strong>{d.equipment}</strong><div className="text-small text-muted">{d.reason}</div></div> },
    { key: 'hrs', header: 'Hours', align: 'right', render: (d) => <span className="num">{d.hours}h</span> },
    { key: 'status', header: 'Status', render: (d) => <StatusBadge label={d.status} variant={d.status === 'RESOLVED' ? 'success' : 'warning'} /> },
    {
      key: 'act', header: 'Action',
      render: (d) => d.status === 'OPEN' ? (
        <button type="button" className="btn btn-secondary btn-sm" onClick={async () => {
          if (isRemoteGasMode) {
            const res = await callApi('PORTAL_UPDATE', '06', { tab: 'Downtime', idField: 'id', idValue: d.id, updates: { status: 'RESOLVED' } });
            if (!res.ok) { pushToast(res.message, 'error'); return; }
          }
          setDowntimes((prev) => prev.map((x) => x.id === d.id ? { ...x, status: 'RESOLVED' } : x));
          pushToast(`${d.id} marked RESOLVED.`);
        }}>
          Resolve
        </button>
      ) : <span className="text-small text-muted">Closed</span>,
    },
  ];

  return (
    <>
      <AppShell
        portalCode="06"
        portalLabel="Operations"
        navItems={navItems}
        activeNav={activePage}
        onSelectNav={setActivePage}
        pageTitle={navItems.find((n) => n.id === activePage)?.label || 'Area Board'}
        notifications={[]}
        onMarkNotificationsRead={() => {}}
        topBarExtra={portalSwitcher}
      >
        {activePage === 'dashboard' && (
          <>
            <div className="page-header">
              <div>
                <h1>Operations Area Deployment Board</h1>
                <p className="page-subtitle">
                  Single 12-hour shift only · WFL, AFL, Die Shop &amp; Machine Shop subdivisions (FFG Axle, FFG/MAG, Gantry Operations) kept strictly distinct.
                </p>
              </div>
              <button type="button" className="btn btn-primary" onClick={() => setDtModalOpen(true)}>
                <Plus size={15} /> Log Breakdown / Maint.
              </button>
            </div>
            <div className="kpi-grid">
              <KpiCard label="Distinct Areas Active" value="6" meta="MS-FFA, MS-FMG, MS-GAN separate" tone="success" />
              <KpiCard label="Deployed Manpower" value={totalManpower} meta="Single 12-hour shift" icon={<HardDrive size={15} color="var(--text-secondary)" />} />
              <KpiCard label="Equipment Deployed" value={totalEqp} meta="EPD linked to Store" />
              <KpiCard label="Avg Actual Progress" value={`${avgActual}%`} meta="Planned vs Actual (DPR)" />
              <KpiCard label="Open Breakdowns" value={openDt} meta="BDR / DTM / MNT" tone={openDt > 0 ? 'warning' : 'success'} onClick={() => setActivePage('downtime')} />
            </div>
            <div className="callout warning text-small">
              <strong>Safety → Operations Handover:</strong> Area <span className="mono">MS-FMG</span> is marked <strong>RESTRICTED</strong> pending verified JTRWF permit copy in Portal 07. Unknown or stale evidence never grants work permission.
            </div>
            <DataTable rows={areas} columns={areaColumns} rowKey={(a) => a.area} searchPlaceholder="Search area, WO, customer ref…" searchText={(a) => `${a.area} ${a.name} ${a.woRef} ${a.customerWo}`} />
          </>
        )}

        {activePage === 'workorders' && (
          <DataTable rows={areas} columns={areaColumns} rowKey={(a) => a.woRef} searchPlaceholder="Search WO…" searchText={(a) => `${a.woRef} ${a.customerWo} ${a.name}`} />
        )}

        {activePage === 'downtime' && (
          <>
            <div className="page-header">
              <h1>Breakdowns, Downtime &amp; Maintenance (BDR / DTM / MNT)</h1>
              <button type="button" className="btn btn-primary" onClick={() => setDtModalOpen(true)}><Plus size={15} /> Log Entry</button>
            </div>
            <DataTable rows={downtimes} columns={dtColumns} rowKey={(d) => d.id} searchPlaceholder="Search ref, area, equipment…" searchText={(d) => `${d.id} ${d.area} ${d.equipment} ${d.reason}`} />
          </>
        )}

        {activePage === 'handover' && (
          <BalsonsDocShell
            title="SINGLE-SHIFT HANDOVER (SHO)"
            subtitle={`${EOS_CONFIG.siteName} · Single 12-Hour Shift · FY ${fy}`}
            stampText="12-HR SHIFT"
            footerLeft={`BHLS-JUP-SHO-${fy}-0001`}
            footerRight={`Date ${formatDateIN(new Date())}`}
          >
            <dl className="kv-list" style={{ marginBottom: 14 }}>
              <dt>Shift Model</dt><dd>Single 12-hour shift (no second shift)</dd>
              <dt>Total Manpower</dt><dd>{totalManpower} workers across 6 distinct areas</dd>
              <dt>Open Restrictions</dt><dd>MS-FMG awaiting verified JTRWF permit copy</dd>
              <dt>Open Breakdowns</dt><dd>{openDt} active (see BDR log)</dd>
            </dl>
            <div className="no-print" style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => window.print()}><Printer size={14} /> Print Handover (A4)</button>
            </div>
          </BalsonsDocShell>
        )}

        {activePage === 'dpr' && (
          <>
            <div className="page-header no-print">
              <div>
                <h1>Daily Progress Report (DPR)</h1>
                <p className="page-subtitle">Official BALSONS A4 letterhead report across all 6 distinct JTRWF areas.</p>
              </div>
              <button type="button" className="btn btn-primary" onClick={() => window.print()}>
                <Printer size={15} /> Print DPR (A4)
              </button>
            </div>
            <BalsonsDocShell
              title="DAILY PROGRESS REPORT (DPR)"
              subtitle={`Portal 06 · Operations · ${EOS_CONFIG.siteName} · FY ${fy}`}
              stampText={`FY ${fy}`}
              footerLeft={`BHLS-JUP-DPR-${fy}-0001`}
              footerRight={`Date ${formatDateIN(new Date())}`}
            >
              <table className="bdoc-table">
                <thead><tr><th>Area</th><th>Line / Sub-Area</th><th>WO Ref</th><th className="r">MP</th><th className="r">Plan %</th><th className="r">Actual %</th><th>Status</th></tr></thead>
                <tbody>
                  {areas.map((a) => (
                    <tr key={a.area}><td className="mono">{a.area}</td><td>{a.name}</td><td className="mono">{a.woRef}</td><td className="r">{a.manpower}</td><td className="r">{a.plannedPct}%</td><td className="r">{a.actualPct}%</td><td>{a.status}</td></tr>
                  ))}
                </tbody>
              </table>
            </BalsonsDocShell>
          </>
        )}
      </AppShell>

      <Modal open={dtModalOpen} title="Log Breakdown / Downtime / Maintenance" onClose={() => setDtModalOpen(false)} footer={<><button type="button" className="btn btn-ghost" onClick={() => setDtModalOpen(false)}>Cancel</button><button type="submit" form="ops-dt-form" className="btn btn-primary">Save Log</button></>}>
        <form id="ops-dt-form" className="form-grid" onSubmit={async (e) => {
          e.preventDefault();
          const date = new Date().toISOString().slice(0, 10);
          let id = `BHLS-JUP-${dtForm.type}-${fy}-${String(downtimes.length + 1).padStart(4, '0')}`;
          const row: DowntimeRow = { id, type: dtForm.type, area: dtForm.area, equipment: dtForm.equipment, hours: Number(dtForm.hours) || 1, reason: dtForm.reason, status: 'OPEN', date };
          if (isRemoteGasMode) {
            const alloc = await callApi<{ id: string }>('NUMBER_ALLOCATE', '06', { code: dtForm.type });
            if (!alloc.ok || !alloc.reference) { pushToast(alloc.message, 'error'); return; }
            row.id = alloc.reference;
            id = alloc.reference;
            const save = await callApi('PORTAL_APPEND', '06', { tab: 'Downtime', record: row });
            if (!save.ok) { pushToast(save.message, 'error'); return; }
          }
          setDowntimes((p) => [row, ...p]);
          setDtModalOpen(false);
          pushToast(`Logged ${id}.`);
        }}>
          <div className="form-field"><label className="form-label">Type</label><select className="select" value={dtForm.type} onChange={(e) => setDtForm({ ...dtForm, type: e.target.value as DowntimeRow['type'] })}><option value="BDR">BDR · Breakdown Report</option><option value="DTM">DTM · Downtime</option><option value="MNT">MNT · Maintenance Request</option></select></div>
          <div className="form-field"><label className="form-label">Area</label><select className="select" value={dtForm.area} onChange={(e) => setDtForm({ ...dtForm, area: e.target.value as OpsAreaCode })}>{areas.map((a) => <option key={a.area} value={a.area}>{a.area} · {a.name}</option>)}</select></div>
          <div className="form-field full"><label className="form-label">Equipment <span className="req">*</span></label><input className="input" value={dtForm.equipment} onChange={(e) => setDtForm({ ...dtForm, equipment: e.target.value })} required /></div>
          <div className="form-field"><label className="form-label">Hours</label><input type="number" step="0.5" min="0.5" className="input" value={dtForm.hours} onChange={(e) => setDtForm({ ...dtForm, hours: e.target.value })} /></div>
          <div className="form-field full"><label className="form-label">Reason <span className="req">*</span></label><textarea className="textarea" value={dtForm.reason} onChange={(e) => setDtForm({ ...dtForm, reason: e.target.value })} required /></div>
        </form>
      </Modal>
      <ToastContainer toasts={toasts} onDismiss={(id) => setToasts((p) => p.filter((x) => x.id !== id))} />
    </>
  );
};
