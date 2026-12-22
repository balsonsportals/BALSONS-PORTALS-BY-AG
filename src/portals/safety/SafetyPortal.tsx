// Portal 07 · Safety & Compliance — ALL 14 Master Numbering Standard v1.0 codes
// STRICT MANAGEMENT DIRECTION (Project-Plan.md §10):
// JTRWF ALONE ISSUES PERMITS. BALSONS records external permit evidence ONLY (JPR).
// ZERO permit issuance, approval, renewal, suspension, cancellation or closure controls exist.

import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ClipboardCheck,
  FileWarning,
  LayoutDashboard,
  Plus,
  Printer,
  ShieldCheck,
} from 'lucide-react';
import { AppShell, type NavItem } from '../../components/layout/AppShell';
import { DataTable, type ColumnDef } from '../../components/ui/DataTable';
import { KpiCard } from '../../components/ui/KpiCard';
import { Modal } from '../../components/ui/Modal';
import { SeverityBadge, StatusBadge } from '../../components/ui/StatusBadge';
import { ToastContainer, type ToastItem } from '../../components/ui/Toast';
import { BalsonsDocShell } from '../../components/print/BalsonsDocTemplates';
import { callApi, isRemoteGasMode } from '../../services/apiClient';
import { EOS_CONFIG, formatDateIN, getCurrentFinancialYear } from '../../config/constants';
import type { AlertSeverity } from '../../types/eos';

interface JtrwfPermitEntry {
  jprId: string; // BALSONS register ref ONLY (BHLS-JUP-JPR-YY-YY-XXXX)
  issuerPermitNo: string; // Original JTRWF permit number stored unchanged
  typeAsPrinted: string;
  area: string;
  workOrder: string;
  validTill: string;
  jtrwfStatus: 'ACTIVE' | 'EXPIRED' | 'SUSPENDED' | 'CLOSED';
  copyAttached: boolean;
  lastVerified: string;
}

interface IncidentRow {
  id: string; // INC / NMR / OBS / CAPA
  type: 'INC' | 'NMR' | 'OBS' | 'CAPA';
  severity: AlertSeverity;
  area: string;
  summary: string;
  owner: string;
  status: 'OPEN' | 'CLOSED';
  date: string;
}

export const SafetyPortal: React.FC<{ portalSwitcher?: React.ReactNode }> = ({ portalSwitcher }) => {
  const fy = getCurrentFinancialYear();
  const [activePage, setActivePage] = useState('dashboard');
  const [permits, setPermits] = useState<JtrwfPermitEntry[]>(
    isRemoteGasMode
      ? []
      : [
          { jprId: `BHLS-JUP-JPR-${fy}-0001`, issuerPermitNo: 'JTRWF-PTW-8841', typeAsPrinted: 'Hot Work / Heavy Lift', area: 'WFL', workOrder: 'BHLS-JUP-WO-0011', validTill: '2026-12-25', jtrwfStatus: 'ACTIVE', copyAttached: true, lastVerified: '2026-12-19' },
          { jprId: `BHLS-JUP-JPR-${fy}-0002`, issuerPermitNo: 'JTRWF-PTW-8850', typeAsPrinted: 'Height Work', area: 'MS-FFA', workOrder: 'BHLS-JUP-WO-0013', validTill: '2026-12-22', jtrwfStatus: 'ACTIVE', copyAttached: true, lastVerified: '2026-12-19' },
          { jprId: `BHLS-JUP-JPR-${fy}-0003`, issuerPermitNo: 'JTRWF-PTW-8848', typeAsPrinted: 'Gantry Lift', area: 'MS-FMG', workOrder: 'BHLS-JUP-WO-0014', validTill: '2026-12-18', jtrwfStatus: 'EXPIRED', copyAttached: false, lastVerified: '2026-12-17' },
        ],
  );
  const [incidents, setIncidents] = useState<IncidentRow[]>(
    isRemoteGasMode
      ? []
      : [
          { id: `BHLS-JUP-NMR-${fy}-0001`, type: 'NMR', severity: 'HIGH', area: 'WFL', summary: 'Loose tag-line observed during trial lift — lift halted immediately', owner: 'SAFETY', status: 'OPEN', date: '2026-12-18' },
        ],
  );

  useEffect(() => {
    if (!isRemoteGasMode) return;
    callApi<Array<Record<string, unknown>>>('PORTAL_READ', '07', { tab: 'JTRWFPermitRegister' }).then((res) => {
      if (res.ok && Array.isArray(res.data)) {
        setPermits(res.data.map((p) => ({
          jprId: String(p.jprId || ''), issuerPermitNo: String(p.issuerPermitNo || ''), typeAsPrinted: String(p.typeAsPrinted || ''),
          area: String(p.area || ''), workOrder: String(p.workOrder || ''), validTill: String(p.validTill || ''),
          jtrwfStatus: (String(p.jtrwfStatus || 'ACTIVE') as JtrwfPermitEntry['jtrwfStatus']),
          copyAttached: p.copyAttached === true || String(p.copyAttached).toUpperCase() === 'TRUE',
          lastVerified: String(p.lastVerified || ''),
        })).reverse());
      }
    });
    callApi<Array<Record<string, unknown>>>('PORTAL_READ', '07', { tab: 'Incidents' }).then((res) => {
      if (res.ok && Array.isArray(res.data)) {
        setIncidents(res.data.map((i) => ({
          id: String(i.id || ''), type: (String(i.type || 'NMR') as IncidentRow['type']),
          severity: (String(i.severity || 'MEDIUM') as AlertSeverity), area: String(i.area || ''),
          summary: String(i.summary || ''), owner: String(i.owner || ''), status: ((String(i.status || 'OPEN') === 'CLOSED' ? 'CLOSED' : 'OPEN') as IncidentRow['status']), date: String(i.date || ''),
        })).reverse());
      }
    });
  }, []);

  const [jprModalOpen, setJprModalOpen] = useState(false);
  const [jprForm, setJprForm] = useState({ issuerPermitNo: '', typeAsPrinted: '', area: 'WFL', workOrder: 'BHLS-JUP-WO-0011', validTill: '2026-12-31', copyAttached: false });

  const [incModalOpen, setIncModalOpen] = useState(false);
  const [incForm, setIncForm] = useState({ type: 'NMR' as IncidentRow['type'], severity: 'MEDIUM' as AlertSeverity, area: 'WFL', summary: '', owner: 'SAFETY' });
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const pushToast = (message: string, type: ToastItem['type'] = 'success') => {
    const id = `${Date.now()}`;
    setToasts((p) => [...p.slice(-2), { id, message, type }]);
    window.setTimeout(() => setToasts((p) => p.filter((x) => x.id !== id)), 4000);
  };

  const missingCopies = permits.filter((p) => !p.copyAttached).length;
  const expiredCount = permits.filter((p) => p.jtrwfStatus === 'EXPIRED').length;
  const openInc = incidents.filter((i) => i.status === 'OPEN').length;

  const navItems: NavItem[] = [
    { id: 'dashboard', label: 'Safety Dashboard', icon: <LayoutDashboard size={17} />, group: 'Overview' },
    { id: 'permits', label: 'JTRWF Permit Register', icon: <FileWarning size={17} />, group: 'Compliance', badge: missingCopies },
    { id: 'incidents', label: 'Incidents & CAPA', icon: <AlertTriangle size={17} />, group: 'Compliance', badge: openInc },
    { id: 'inductions', label: 'Inductions & TBT', icon: <ClipboardCheck size={17} />, group: 'Programs' },
    { id: 'report', label: 'Print Register (A4)', icon: <Printer size={17} />, group: 'Reports' },
  ];

  const permitColumns: ColumnDef<JtrwfPermitEntry>[] = [
    { key: 'jpr', header: 'Register Ref (JPR)', render: (p) => <strong className="mono">{p.jprId}</strong> },
    { key: 'issuer', header: 'Original JTRWF Permit No.', render: (p) => <strong className="mono">{p.issuerPermitNo}</strong> },
    { key: 'type', header: 'Type (As Printed)', render: (p) => p.typeAsPrinted },
    { key: 'area', header: 'Area / WO', render: (p) => <div className="mono text-small">{p.area}<div className="text-muted">{p.workOrder}</div></div> },
    { key: 'valid', header: 'Valid Till', render: (p) => formatDateIN(p.validTill) },
    { key: 'copy', header: 'Original Copy', render: (p) => <StatusBadge label={p.copyAttached ? 'VERIFIED' : 'MISSING COPY'} variant={p.copyAttached ? 'success' : 'danger'} /> },
    { key: 'st', header: 'JTRWF Status', render: (p) => <StatusBadge label={p.jtrwfStatus} variant={p.jtrwfStatus === 'ACTIVE' ? 'success' : p.jtrwfStatus === 'EXPIRED' ? 'danger' : 'warning'} /> },
  ];

  const incColumns: ColumnDef<IncidentRow>[] = [
    { key: 'id', header: 'Ref ID', render: (i) => <strong className="mono">{i.id}</strong> },
    { key: 'type', header: 'Type', render: (i) => <StatusBadge label={i.type} variant="teal" /> },
    { key: 'sev', header: 'Severity', render: (i) => <SeverityBadge severity={i.severity} /> },
    { key: 'sum', header: 'Summary & Area', render: (i) => <div><strong>{i.summary}</strong><div className="text-small text-muted mono">{i.area} · Owner: {i.owner}</div></div> },
    { key: 'st', header: 'Status', render: (i) => <StatusBadge label={i.status} variant={i.status === 'CLOSED' ? 'success' : 'warning'} /> },
    {
      key: 'act', header: 'Action',
      render: (i) => i.status === 'OPEN' ? (
        <button type="button" className="btn btn-secondary btn-sm" onClick={async () => {
          if (isRemoteGasMode) {
            const res = await callApi('PORTAL_UPDATE', '07', { tab: 'Incidents', idField: 'id', idValue: i.id, updates: { status: 'CLOSED' } });
            if (!res.ok) { pushToast(res.message, 'error'); return; }
          }
          setIncidents((p) => p.map((x) => x.id === i.id ? { ...x, status: 'CLOSED' } : x));
          pushToast(`${i.id} closed.`);
        }}>
          Close
        </button>
      ) : <span className="text-small text-muted">Closed</span>,
    },
  ];

  return (
    <>
      <AppShell
        portalCode="07"
        portalLabel="Safety & Compliance"
        navItems={navItems}
        activeNav={activePage}
        onSelectNav={setActivePage}
        pageTitle={navItems.find((n) => n.id === activePage)?.label || 'Safety Dashboard'}
        notifications={[]}
        onMarkNotificationsRead={() => {}}
        topBarExtra={portalSwitcher}
      >
        <div className="callout info text-small" role="note">
          <ShieldCheck size={17} style={{ flexShrink: 0, marginTop: 1 }} />
          <span>
            <strong>External Permit Boundary Enforced:</strong> <strong>JTRWF alone issues permits.</strong> BALSONS
            only records evidence received from JTRWF (<span className="mono">JPR</span>). No BALSONS permit issuance,
            approval, renewal, or closure action exists.
          </span>
        </div>

        {activePage === 'dashboard' && (
          <>
            <div className="page-header">
              <div>
                <h1>Safety &amp; External Permit Register</h1>
                <p className="page-subtitle">
                  Coverage reconciliation against JTRWF issue list · Inductions (IND), TBT, JSA, Incidents (INC/NMR), PPE &amp; CAPA.
                </p>
              </div>
              <button type="button" className="btn btn-primary" onClick={() => setJprModalOpen(true)}>
                <Plus size={15} /> Log JTRWF Permit Evidence
              </button>
            </div>
            <div className="kpi-grid">
              <KpiCard label="Recorded JTRWF Permits" value={permits.length} meta="Evidence register only" onClick={() => setActivePage('permits')} />
              <KpiCard label="Missing Original Copies" value={missingCopies} meta="Flagged as exceptions" tone={missingCopies > 0 ? 'alert' : 'success'} onClick={() => setActivePage('permits')} />
              <KpiCard label="Expired Permits" value={expiredCount} meta="Blocks Gate/Ops work" tone={expiredCount > 0 ? 'alert' : 'success'} onClick={() => setActivePage('permits')} />
              <KpiCard label="Open Incidents / NMR" value={openInc} meta="CAPA tracked" tone={openInc > 0 ? 'warning' : 'success'} onClick={() => setActivePage('incidents')} />
            </div>
            <DataTable rows={permits} columns={permitColumns} rowKey={(p) => p.jprId} searchPlaceholder="Search JPR, JTRWF number, area…" searchText={(p) => `${p.jprId} ${p.issuerPermitNo} ${p.area} ${p.typeAsPrinted}`} />
          </>
        )}

        {activePage === 'permits' && (
          <>
            <div className="page-header">
              <div><h1>JTRWF-Issued Permit Register (Read-Only Evidence)</h1><p className="page-subtitle">Store exact issuer permit numbers unchanged. Record status changes only from JTRWF evidence.</p></div>
              <button type="button" className="btn btn-primary" onClick={() => setJprModalOpen(true)}><Plus size={15} /> Log Evidence (JPR)</button>
            </div>
            <DataTable rows={permits} columns={permitColumns} rowKey={(p) => p.jprId} searchPlaceholder="Search JTRWF permit, area…" searchText={(p) => `${p.jprId} ${p.issuerPermitNo} ${p.area}`} />
          </>
        )}

        {activePage === 'incidents' && (
          <>
            <div className="page-header">
              <h1>Incidents, Near-Miss &amp; CAPA (INC / NMR / OBS / CAPA)</h1>
              <button type="button" className="btn btn-primary" onClick={() => setIncModalOpen(true)}><Plus size={15} /> Log Report</button>
            </div>
            <DataTable rows={incidents} columns={incColumns} rowKey={(i) => i.id} searchPlaceholder="Search ref, summary…" searchText={(i) => `${i.id} ${i.summary} ${i.area}`} />
          </>
        )}

        {activePage === 'inductions' && (
          <div className="panel" style={{ padding: 20 }}>
            <h3>Safety Programs Active (IND / TBT / JSA / RA / SIN / PPE / STR / MED / ECR)</h3>
            <p className="text-small text-muted" style={{ marginTop: 6 }}>
              Induction clearance flows automatically via <strong>Safety → Gate (07 → 01)</strong>. Workers with PENDING or
              EXPIRED induction are rejected at Gate entry.
            </p>
          </div>
        )}

        {activePage === 'report' && (
          <BalsonsDocShell
            title="JTRWF PERMIT EVIDENCE REGISTER"
            subtitle={`Portal 07 · Safety & Compliance · ${EOS_CONFIG.siteName} · FY ${fy}`}
            stampText="EVIDENCE ONLY"
            footerLeft={`JPR-REG-${fy}`}
            footerRight={`Printed ${formatDateIN(new Date())}`}
          >
            <table className="bdoc-table">
              <thead><tr><th>JPR Ref</th><th>Original JTRWF No.</th><th>Type</th><th>Area</th><th>Valid Till</th><th>Copy</th><th>Status</th></tr></thead>
              <tbody>
                {permits.map((p) => (
                  <tr key={p.jprId}><td className="mono">{p.jprId}</td><td className="mono">{p.issuerPermitNo}</td><td>{p.typeAsPrinted}</td><td>{p.area}</td><td>{formatDateIN(p.validTill)}</td><td>{p.copyAttached ? 'YES' : 'MISSING'}</td><td>{p.jtrwfStatus}</td></tr>
                ))}
              </tbody>
            </table>
            <div className="no-print" style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => window.print()}><Printer size={14} /> Print Register (A4)</button>
            </div>
          </BalsonsDocShell>
        )}
      </AppShell>

      <Modal open={jprModalOpen} title="Log External JTRWF Permit Evidence (JPR)" onClose={() => setJprModalOpen(false)} footer={<><button type="button" className="btn btn-ghost" onClick={() => setJprModalOpen(false)}>Cancel</button><button type="submit" form="saf-jpr-form" className="btn btn-primary">Record Evidence</button></>}>
        <form id="saf-jpr-form" className="form-grid" onSubmit={async (e) => {
          e.preventDefault();
          const lastVerified = new Date().toISOString().slice(0, 10);
          let jprId = `BHLS-JUP-JPR-${fy}-${String(permits.length + 1).padStart(4, '0')}`;
          const rec: JtrwfPermitEntry = { jprId, issuerPermitNo: jprForm.issuerPermitNo, typeAsPrinted: jprForm.typeAsPrinted, area: jprForm.area, workOrder: jprForm.workOrder, validTill: jprForm.validTill, jtrwfStatus: 'ACTIVE', copyAttached: jprForm.copyAttached, lastVerified };
          if (isRemoteGasMode) {
            const alloc = await callApi<{ id: string }>('NUMBER_ALLOCATE', '07', { code: 'JPR' });
            if (!alloc.ok || !alloc.reference) { pushToast(alloc.message, 'error'); return; }
            rec.jprId = alloc.reference; jprId = alloc.reference;
            const save = await callApi('PORTAL_APPEND', '07', { tab: 'JTRWFPermitRegister', record: rec });
            if (!save.ok) { pushToast(save.message, 'error'); return; }
          }
          setPermits((p) => [rec, ...p]);
          setJprModalOpen(false);
          pushToast(`Recorded external permit evidence ${jprId}.`);
        }}>
          <div className="form-field full callout warning text-small">This records evidence received from JTRWF only. It does NOT issue or approve a permit.</div>
          <div className="form-field"><label className="form-label">Original JTRWF Permit No. <span className="req">*</span></label><input className="input mono" value={jprForm.issuerPermitNo} onChange={(e) => setJprForm({ ...jprForm, issuerPermitNo: e.target.value })} required /></div>
          <div className="form-field"><label className="form-label">Type (As Printed) <span className="req">*</span></label><input className="input" value={jprForm.typeAsPrinted} onChange={(e) => setJprForm({ ...jprForm, typeAsPrinted: e.target.value })} required /></div>
          <div className="form-field"><label className="form-label">Area</label><input className="input mono" value={jprForm.area} onChange={(e) => setJprForm({ ...jprForm, area: e.target.value })} /></div>
          <div className="form-field"><label className="form-label">Work Order</label><input className="input mono" value={jprForm.workOrder} onChange={(e) => setJprForm({ ...jprForm, workOrder: e.target.value })} /></div>
          <div className="form-field"><label className="form-label">Valid Till</label><input type="date" className="input" value={jprForm.validTill} onChange={(e) => setJprForm({ ...jprForm, validTill: e.target.value })} /></div>
          <div className="form-field" style={{ justifyContent: 'center' }}><label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 13 }}><input type="checkbox" checked={jprForm.copyAttached} onChange={(e) => setJprForm({ ...jprForm, copyAttached: e.target.checked })} /> Original copy verified &amp; attached</label></div>
        </form>
      </Modal>

      <Modal open={incModalOpen} title="Log Safety Report (INC / NMR / OBS / CAPA)" onClose={() => setIncModalOpen(false)} footer={<><button type="button" className="btn btn-ghost" onClick={() => setIncModalOpen(false)}>Cancel</button><button type="submit" form="saf-inc-form" className="btn btn-primary">Submit Report</button></>}>
        <form id="saf-inc-form" className="form-grid" onSubmit={async (e) => {
          e.preventDefault();
          const date = new Date().toISOString().slice(0, 10);
          let id = `BHLS-JUP-${incForm.type}-${fy}-${String(incidents.length + 1).padStart(4, '0')}`;
          const rec: IncidentRow = { id, type: incForm.type, severity: incForm.severity, area: incForm.area, summary: incForm.summary, owner: incForm.owner, status: 'OPEN', date };
          if (isRemoteGasMode) {
            const alloc = await callApi<{ id: string }>('NUMBER_ALLOCATE', '07', { code: incForm.type });
            if (!alloc.ok || !alloc.reference) { pushToast(alloc.message, 'error'); return; }
            rec.id = alloc.reference; id = alloc.reference;
            const save = await callApi('PORTAL_APPEND', '07', { tab: 'Incidents', record: rec });
            if (!save.ok) { pushToast(save.message, 'error'); return; }
          }
          setIncidents((p) => [rec, ...p]);
          setIncModalOpen(false);
          pushToast(`Logged safety report ${id}.`);
        }}>
          <div className="form-field"><label className="form-label">Type</label><select className="select" value={incForm.type} onChange={(e) => setIncForm({ ...incForm, type: e.target.value as IncidentRow['type'] })}><option value="NMR">NMR · Near-Miss</option><option value="INC">INC · Incident</option><option value="OBS">OBS · Observation</option><option value="CAPA">CAPA · Corrective Action</option></select></div>
          <div className="form-field"><label className="form-label">Severity</label><select className="select" value={incForm.severity} onChange={(e) => setIncForm({ ...incForm, severity: e.target.value as AlertSeverity })}><option value="LOW">LOW</option><option value="MEDIUM">MEDIUM</option><option value="HIGH">HIGH</option><option value="CRITICAL">CRITICAL</option></select></div>
          <div className="form-field"><label className="form-label">Area</label><input className="input mono" value={incForm.area} onChange={(e) => setIncForm({ ...incForm, area: e.target.value })} /></div>
          <div className="form-field"><label className="form-label">Owner</label><input className="input mono" value={incForm.owner} onChange={(e) => setIncForm({ ...incForm, owner: e.target.value })} /></div>
          <div className="form-field full"><label className="form-label">Summary <span className="req">*</span></label><textarea className="textarea" value={incForm.summary} onChange={(e) => setIncForm({ ...incForm, summary: e.target.value })} required /></div>
        </form>
      </Modal>
      <ToastContainer toasts={toasts} onDismiss={(id) => setToasts((p) => p.filter((x) => x.id !== id))} />
    </>
  );
};
