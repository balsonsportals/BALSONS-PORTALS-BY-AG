import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeftRight,
  Award,
  Building2,
  CalendarDays,
  CheckSquare,
  ClipboardCheck,
  CreditCard,
  FileText,
  HardHat,
  LayoutDashboard,
  Plus,
  Printer,
  RotateCcw,
  UserCheck,
  UserMinus,
  Users,
} from 'lucide-react';
import { AppShell, type NavItem } from '../../components/layout/AppShell';
import { DataTable, type ColumnDef } from '../../components/ui/DataTable';
import { Drawer } from '../../components/ui/Drawer';
import { KpiCard } from '../../components/ui/KpiCard';
import { Modal } from '../../components/ui/Modal';
import { RecordStateBadge, StatusBadge } from '../../components/ui/StatusBadge';
import { ToastContainer, type ToastItem } from '../../components/ui/Toast';
import { useAuth } from '../../context/AuthContext';
import { callApi } from '../../services/apiClient';
import { formatDateIN } from '../../config/constants';
import { Cr80CardPreview } from './Cr80CardPreview';
import { BulkCr80PrintModal, HrDocumentsAndPrintView } from './HrDocumentsAndPrint';
import type {
  CardIssueRecord,
  ClearanceRecord,
  ContractorRecord,
  ContractWorkerRecord,
  EmployeeRecord,
  HrSnapshot,
  LeaveRecord,
  OnboardingRecord,
  QualificationRecord,
  TransferRecord,
} from './types';

interface HrPortalProps {
  portalSwitcher?: React.ReactNode;
}

const WORK_AREAS = [
  { code: 'WFL', label: 'WFL · Wheel Forging Line' },
  { code: 'AFL', label: 'AFL · Axle Forging Line' },
  { code: 'MS-FFA', label: 'MS-FFA · FFG Axle' },
  { code: 'MS-FMG', label: 'MS-FMG · FFG/MAG' },
  { code: 'MS-GAN', label: 'MS-GAN · Gantry Operations' },
  { code: 'DS', label: 'DS · Die Shop' },
];

export const HrPortal: React.FC<HrPortalProps> = ({ portalSwitcher }) => {
  const { setConnectivity } = useAuth();
  const [activePage, setActivePage] = useState('dashboard');
  const [snapshot, setSnapshot] = useState<HrSnapshot | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  // Employee Profile Drawer
  const [selectedEmp, setSelectedEmp] = useState<EmployeeRecord | null>(null);
  const [profileTab, setProfileTab] = useState<'overview' | 'card' | 'history'>('overview');

  // Bulk CR80 Print selection
  const [selectedCardIds, setSelectedCardIds] = useState<string[]>([]);
  const [bulkPrintOpen, setBulkPrintOpen] = useState(false);

  // Modals & Forms
  const [empModalOpen, setEmpModalOpen] = useState(false);
  const [empForm, setEmpForm] = useState({
    fullName: '', fatherName: '', category: 'DAILY_WAGE_EMPLOYEE' as EmployeeRecord['category'],
    department: 'Operations', designation: 'Helper', workArea: 'WFL',
    phone: '', idProofLast4: '', bankAccountLast4: '', bloodGroup: 'O+',
  });

  const [conModalOpen, setConModalOpen] = useState(false);
  const [conForm, setConForm] = useState({ companyName: '', contactPerson: '', phone: '', workArea: 'WFL', validTill: '2027-03-31' });

  const [cwModalOpen, setCwModalOpen] = useState(false);
  const [cwForm, setCwForm] = useState({ contractorId: '', fullName: '', phone: '', idProofLast4: '', workArea: 'WFL', skill: 'Helper' });

  const [trfTarget, setTrfTarget] = useState<EmployeeRecord | null>(null);
  const [trfForm, setTrfForm] = useState({
    toCategory: 'MONTHLY_EMPLOYEE' as EmployeeRecord['category'],
    toDepartment: 'Operations', toWorkArea: 'WFL', toDesignation: '',
    effectiveDate: new Date().toISOString().slice(0, 10), reason: '',
  });

  const [clrStartTarget, setClrStartTarget] = useState<EmployeeRecord | null>(null);
  const [clrReason, setClrReason] = useState('');

  const [qlfModalOpen, setQlfModalOpen] = useState(false);
  const [qlfForm, setQlfForm] = useState({ employeeId: '', title: '', issuer: '', validTill: '2027-12-31' });

  const [lvModalOpen, setLvModalOpen] = useState(false);
  const [lvForm, setLvForm] = useState({ employeeId: '', fromDate: '', toDate: '', reason: '' });

  const pushToast = useCallback((message: string, type: ToastItem['type'] = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
    window.setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4500);
  }, []);

  const loadSnapshot = useCallback(async () => {
    setConnectivity('SYNCING');
    const res = await callApi<HrSnapshot>('HR_SNAPSHOT', '02');
    if (res.ok && res.data) {
      setSnapshot(res.data);
      setConnectivity('CONNECTED');
      setSelectedEmp((prev) => (prev ? res.data!.employees.find((e) => e.id === prev.id) || null : null));
    } else {
      setConnectivity('SYNC_ERROR');
    }
  }, [setConnectivity]);

  useEffect(() => {
    loadSnapshot();
  }, [loadSnapshot]);

  const runHrAction = useCallback(
    async (action: string, payload: Record<string, unknown>): Promise<boolean> => {
      setConnectivity('SYNCING');
      const res = await callApi(action, '02', payload);
      if (res.ok) {
        setConnectivity('SAVED');
        pushToast(res.message, 'success');
        await loadSnapshot();
        window.setTimeout(() => setConnectivity('CONNECTED'), 1200);
        return true;
      }
      setConnectivity('CONNECTED');
      pushToast(res.message, res.status === 'CONFLICT' || res.status === 'LOCKED' ? 'warning' : 'error');
      return false;
    },
    [loadSnapshot, pushToast, setConnectivity],
  );

  if (!snapshot) {
    return (
      <div className="loading-screen">
        <img src="/assets/bs-favicon.png" alt="BALSONS" style={{ width: 42, height: 42 }} />
        <div className="spinner" />
        <span className="text-small">Loading Portal 02 · Human Resources…</span>
      </div>
    );
  }

  const activeEmps = snapshot.employees.filter((e) => e.status === 'ACTIVE');
  const monthlyCount = activeEmps.filter((e) => e.category === 'MONTHLY_EMPLOYEE').length;
  const dailyCount = activeEmps.filter((e) => e.category === 'DAILY_WAGE_EMPLOYEE').length;
  const pendingOnboarding = snapshot.onboarding.filter((o) => o.status !== 'COMPLETED').length;
  const pendingClearances = snapshot.clearances.filter((c) => c.status !== 'COMPLETED').length;
  const pendingLeaves = snapshot.leaves.filter((l) => l.status === 'PENDING_APPROVAL').length;
  const pendingInduction = activeEmps.filter((e) => e.inductionStatus !== 'CLEARED').length;

  const navItems: NavItem[] = [
    { id: 'dashboard', label: 'HR Dashboard', icon: <LayoutDashboard size={17} />, group: 'Overview' },
    { id: 'employees', label: 'Employees (EMP)', icon: <Users size={17} />, group: 'Workforce' },
    { id: 'onboarding', label: 'Onboarding (ERF/JF)', icon: <CheckSquare size={17} />, group: 'Workforce', badge: pendingOnboarding },
    { id: 'contractors', label: 'Contractors (CON)', icon: <Building2 size={17} />, group: 'Workforce' },
    { id: 'cw', label: 'Contract Workers (CW)', icon: <HardHat size={17} />, group: 'Workforce' },
    { id: 'cards', label: 'ID Cards (CR80/IDC)', icon: <CreditCard size={17} />, group: 'Operations' },
    { id: 'transfers', label: 'Transfers (TRF)', icon: <ArrowLeftRight size={17} />, group: 'Operations' },
    { id: 'clearance', label: 'Clearance & Exit', icon: <ClipboardCheck size={17} />, group: 'Operations', badge: pendingClearances },
    { id: 'qualifications', label: 'Qualifications (QLF)', icon: <Award size={17} />, group: 'Records' },
    { id: 'leaves', label: 'Leave (LV)', icon: <CalendarDays size={17} />, group: 'Records', badge: pendingLeaves },
    { id: 'documents', label: 'Documents & Print', icon: <FileText size={17} />, group: 'Records' },
  ];

  const empColumns: ColumnDef<EmployeeRecord>[] = [
    { key: 'id', header: 'BHLS ID', sortable: true, sortValue: (e) => e.id, render: (e) => <span className="mono">{e.id}</span> },
    {
      key: 'name', header: 'Employee', sortable: true, sortValue: (e) => e.fullName,
      render: (e) => (
        <div>
          <strong>{e.fullName}</strong>
          <div className="text-small text-muted">{e.designation} · {e.department}</div>
        </div>
      ),
    },
    { key: 'category', header: 'Category', render: (e) => <StatusBadge label={e.category === 'MONTHLY_EMPLOYEE' ? 'MONTHLY' : 'DAILY WAGE'} variant={e.category === 'MONTHLY_EMPLOYEE' ? 'teal' : 'info'} /> },
    { key: 'area', header: 'Area', render: (e) => <span className="mono">{e.workArea}</span> },
    { key: 'card', header: 'Active Card', render: (e) => <span className="mono text-small">{e.activeCardRef}</span> },
    { key: 'induction', header: 'Induction', render: (e) => <StatusBadge label={e.inductionStatus} variant={e.inductionStatus === 'CLEARED' ? 'success' : e.inductionStatus === 'PENDING' ? 'warning' : 'danger'} /> },
    { key: 'status', header: 'Status', sortable: true, sortValue: (e) => e.status, render: (e) => <StatusBadge label={e.status} variant={e.status === 'ACTIVE' ? 'success' : e.status === 'EXITED' ? 'danger' : 'warning'} /> },
  ];

  const onboardingColumns: ColumnDef<OnboardingRecord>[] = [
    { key: 'id', header: 'ERF / JF / AGR', render: (o) => <div className="mono text-small"><strong>{o.id}</strong><div>{o.jfRef}</div><div>{o.agrRef}</div></div> },
    { key: 'emp', header: 'Employee', render: (o) => <div><strong>{o.employeeName}</strong><div className="mono text-small text-muted">{o.employeeId}</div></div> },
    {
      key: 'checks', header: 'Onboarding Checklist (click to toggle)',
      render: (o) => (
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {(
            [
              ['idProofVerified', 'ID Proof'],
              ['agreementSigned', 'AGR Signed'],
              ['photoCaptured', 'Photo'],
              ['bankDetailsMasked', 'Bank Masked'],
              ['safetyInductionRequested', 'Safety Req'],
            ] as Array<[keyof OnboardingRecord['checklist'], string]>
          ).map(([k, lbl]) => (
            <button
              key={k}
              type="button"
              className={`btn btn-sm ${o.checklist[k] ? 'btn-primary' : 'btn-ghost'}`}
              style={{ height: 26, fontSize: 11, padding: '0 8px' }}
              onClick={() => runHrAction('HR_ONBOARDING_UPDATE', { id: o.id, field: k })}
            >
              {o.checklist[k] ? '✓ ' : ''}{lbl}
            </button>
          ))}
        </div>
      ),
    },
    { key: 'status', header: 'Status', render: (o) => <RecordStateBadge state={o.status} /> },
  ];

  const conColumns: ColumnDef<ContractorRecord>[] = [
    { key: 'id', header: 'CON / CRF', render: (c) => <div className="mono text-small"><strong>{c.id}</strong><div className="text-muted">{c.crfRef}</div></div> },
    { key: 'company', header: 'Contractor', render: (c) => <div><strong>{c.companyName}</strong><div className="text-small text-muted">{c.contactPerson} · {c.phone}</div></div> },
    { key: 'area', header: 'Area', render: (c) => <span className="mono">{c.workArea}</span> },
    { key: 'workers', header: 'Workers', align: 'right', render: (c) => <span className="num">{c.activeWorkers}</span> },
    { key: 'valid', header: 'Valid Till', render: (c) => <span className="mono text-small">{formatDateIN(c.validTill)}</span> },
    { key: 'status', header: 'Status', render: (c) => <StatusBadge label={c.status} variant="success" /> },
  ];

  const cwColumns: ColumnDef<ContractWorkerRecord>[] = [
    { key: 'id', header: 'CW ID', render: (w) => <span className="mono">{w.id}</span> },
    { key: 'name', header: 'Worker', render: (w) => <div><strong>{w.fullName}</strong><div className="text-small text-muted">{w.skill} · {w.phone}</div></div> },
    { key: 'con', header: 'Contractor', render: (w) => <div className="text-small">{w.contractorName}<div className="mono text-muted">{w.contractorId}</div></div> },
    { key: 'area', header: 'Area', render: (w) => <span className="mono">{w.workArea}</span> },
    { key: 'ind', header: 'Induction', render: (w) => <StatusBadge label={w.inductionStatus} variant={w.inductionStatus === 'CLEARED' ? 'success' : 'warning'} /> },
    { key: 'status', header: 'Status', render: (w) => <StatusBadge label={w.status} variant="success" /> },
  ];

  const cardColumns: ColumnDef<CardIssueRecord>[] = [
    {
      key: 'sel', header: 'Print',
      render: (c) =>
        c.status === 'ACTIVE' ? (
          <input
            type="checkbox"
            aria-label={`Select ${c.cardRef} for bulk print`}
            checked={selectedCardIds.includes(c.employeeId)}
            onChange={(e) => {
              setSelectedCardIds((prev) =>
                e.target.checked ? [...new Set([...prev, c.employeeId])] : prev.filter((id) => id !== c.employeeId),
              );
            }}
          />
        ) : null,
    },
    { key: 'idc', header: 'IDC Ref', render: (c) => <span className="mono">{c.idcId}</span> },
    { key: 'cardRef', header: 'Card Ref', render: (c) => <strong className="mono">{c.cardRef}</strong> },
    { key: 'emp', header: 'Employee', render: (c) => `${c.employeeName} (${c.employeeId})` },
    { key: 'reason', header: 'Reason', render: (c) => c.reason.replace(/_/g, ' ') },
    { key: 'prints', header: 'Prints', align: 'right', render: (c) => <span className="num">{c.printCount}</span> },
    { key: 'status', header: 'Status', render: (c) => <StatusBadge label={c.status} variant={c.status === 'ACTIVE' ? 'success' : 'danger'} /> },
  ];

  const trfColumns: ColumnDef<TransferRecord>[] = [
    { key: 'id', header: 'TRF Ref', render: (t) => <span className="mono">{t.id}</span> },
    { key: 'emp', header: 'Employee (ID Retained)', render: (t) => <div><strong>{t.employeeName}</strong><div className="mono text-small text-muted">{t.employeeId}</div></div> },
    { key: 'cat', header: 'Category Change', render: (t) => <span className="text-small">{t.fromCategory === t.toCategory ? t.toCategory.replace('_', ' ') : `${t.fromCategory.replace('_', ' ')} → ${t.toCategory.replace('_', ' ')}`}</span> },
    { key: 'area', header: 'Dept / Area', render: (t) => <span className="text-small">{t.fromDepartment} ({t.fromWorkArea}) → <strong>{t.toDepartment} ({t.toWorkArea})</strong></span> },
    { key: 'eff', header: 'Effective', render: (t) => formatDateIN(t.effectiveDate) },
    { key: 'reason', header: 'Reason', render: (t) => t.reason },
  ];

  const clrColumns: ColumnDef<ClearanceRecord>[] = [
    { key: 'id', header: 'CLR / EXIT Ref', render: (c) => <div className="mono text-small"><strong>{c.id}</strong>{c.exitRef && <div style={{ color: 'var(--balsons-red-dark)' }}>{c.exitRef}</div>}</div> },
    { key: 'emp', header: 'Employee', render: (c) => <div><strong>{c.employeeName}</strong><div className="mono text-small text-muted">{c.employeeId}</div></div> },
    {
      key: 'checks', header: '4-Point Clearance',
      render: (c) => (
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {(
            [
              ['storeToolsReturned', 'Tools'],
              ['idCardSurrendered', 'ID Card'],
              ['attendanceVerified', 'Attendance'],
              ['advanceRecoveryChecked', 'Advance'],
            ] as Array<[keyof ClearanceRecord['items'], string]>
          ).map(([k, lbl]) => (
            <button
              key={k}
              type="button"
              disabled={c.status === 'COMPLETED'}
              className={`btn btn-sm ${c.items[k] ? 'btn-primary' : 'btn-ghost'}`}
              style={{ height: 26, fontSize: 11, padding: '0 8px' }}
              onClick={() => runHrAction('HR_CLEARANCE_TOGGLE', { id: c.id, field: k })}
            >
              {c.items[k] ? '✓ ' : ''}{lbl}
            </button>
          ))}
        </div>
      ),
    },
    { key: 'status', header: 'Status', render: (c) => <RecordStateBadge state={c.status} /> },
    {
      key: 'act', header: 'Finalize',
      render: (c) =>
        c.status !== 'COMPLETED' ? (
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={() => runHrAction('HR_CLEARANCE_FINALIZE_EXIT', { id: c.id })}
          >
            Finalize Exit
          </button>
        ) : (
          <span className="text-small text-muted">ID Preserved</span>
        ),
    },
  ];

  const qlfColumns: ColumnDef<QualificationRecord>[] = [
    { key: 'id', header: 'QLF ID', render: (q) => <span className="mono">{q.id}</span> },
    { key: 'emp', header: 'Employee', render: (q) => q.employeeName },
    { key: 'title', header: 'Qualification', render: (q) => <strong>{q.title}</strong> },
    { key: 'issuer', header: 'Issuer', render: (q) => q.issuer },
    { key: 'valid', header: 'Valid Till', render: (q) => formatDateIN(q.validTill) },
    { key: 'status', header: 'Status', render: (q) => <StatusBadge label={q.status.replace('_', ' ')} variant={q.status === 'VALID' ? 'success' : q.status === 'EXPIRING_SOON' ? 'warning' : 'danger'} /> },
  ];

  const leaveColumns: ColumnDef<LeaveRecord>[] = [
    { key: 'id', header: 'Leave Ref', render: (l) => <span className="mono">{l.id}</span> },
    { key: 'emp', header: 'Employee', render: (l) => `${l.employeeName} (${l.employeeId})` },
    { key: 'dates', header: 'Dates', render: (l) => `${formatDateIN(l.fromDate)} → ${formatDateIN(l.toDate)} (${l.days}d)` },
    { key: 'reason', header: 'Reason', render: (l) => l.reason },
    { key: 'status', header: 'Status', render: (l) => <RecordStateBadge state={l.status} /> },
    {
      key: 'actions', header: 'Action',
      render: (l) =>
        l.status === 'PENDING_APPROVAL' ? (
          <div style={{ display: 'flex', gap: 6 }}>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => runHrAction('HR_LEAVE_DECIDE', { id: l.id, decision: 'APPROVED' })}>Approve</button>
            <button type="button" className="btn btn-danger-outline btn-sm" onClick={() => runHrAction('HR_LEAVE_DECIDE', { id: l.id, decision: 'NEEDS_FIX' })}>Needs Fix</button>
          </div>
        ) : (
          <span className="text-small text-muted">Closed</span>
        ),
    },
  ];

  const bulkEmployees = snapshot.employees.filter((e) => selectedCardIds.includes(e.id));

  return (
    <>
      <AppShell
        portalCode="02"
        portalLabel="Human Resources"
        navItems={navItems}
        activeNav={activePage}
        onSelectNav={setActivePage}
        pageTitle={navItems.find((n) => n.id === activePage)?.label || 'HR Dashboard'}
        notifications={[]}
        onMarkNotificationsRead={() => {}}
        onSyncNow={loadSnapshot}
        topBarExtra={portalSwitcher}
      >
        {activePage === 'dashboard' && (
          <>
            <div className="page-header">
              <div>
                <h1>HR Workforce Command (Full Portal)</h1>
                <p className="page-subtitle">
                  All 13 Master Numbering codes active (EMP, CON, CW, IDC, QLF, ERF, JF, AGR, CRF, LV, TRF, CLR, EXIT) · FY {snapshot.activeFy}
                </p>
              </div>
              <div className="page-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setActivePage('cards')}>
                  <Printer size={15} /> Bulk CR80 Print
                </button>
                <button type="button" className="btn btn-primary" onClick={() => setEmpModalOpen(true)}>
                  <Plus size={16} /> Register Employee
                </button>
              </div>
            </div>
            <div className="kpi-grid">
              <KpiCard label="Active Employees" value={activeEmps.length} meta={`${monthlyCount} Monthly · ${dailyCount} Daily`} tone="success" onClick={() => setActivePage('employees')} />
              <KpiCard label="Pending Onboarding" value={pendingOnboarding} meta="ERF / JF / AGR packets" tone={pendingOnboarding > 0 ? 'warning' : 'success'} onClick={() => setActivePage('onboarding')} />
              <KpiCard label="Contractors (CON)" value={snapshot.contractors.length} meta="CRF registered" onClick={() => setActivePage('contractors')} />
              <KpiCard label="Contract Workers (CW)" value={snapshot.contractWorkers.length} meta="Linked to CON" onClick={() => setActivePage('cw')} />
              <KpiCard label="Induction Pending" value={pendingInduction} meta="HR → Safety handover" tone={pendingInduction > 0 ? 'warning' : 'success'} onClick={() => setActivePage('employees')} />
              <KpiCard label="Open Clearances" value={pendingClearances} meta="CLR before EXIT" tone={pendingClearances > 0 ? 'alert' : 'success'} onClick={() => setActivePage('clearance')} />
            </div>
            <div className="callout info text-small">
              <span>
                <strong>End-to-end controls active:</strong> Duplicate check before EMP registration · Masked ID/bank fields ·
                Pay category &amp; area transfers (<span className="mono">TRF</span>) retain original <span className="mono">EMP</span> ID ·
                4-point Clearance (<span className="mono">CLR</span>) required before <span className="mono">EXIT</span> ·
                All writes audited in Portal 00.
              </span>
            </div>
          </>
        )}

        {activePage === 'employees' && (
          <>
            <div className="page-header">
              <div><h1>Employee Directory (EMP)</h1><p className="page-subtitle">Monthly &amp; daily wage share permanent EMP series. Click any row for profile, Transfer, CR80 Card &amp; Clearance.</p></div>
              <button type="button" className="btn btn-primary" onClick={() => setEmpModalOpen(true)}><Plus size={16} /> Register Employee</button>
            </div>
            <DataTable
              rows={snapshot.employees} columns={empColumns} rowKey={(e) => e.id}
              searchPlaceholder="Search EMP ID, name, phone, area…"
              searchText={(e) => `${e.id} ${e.fullName} ${e.phone} ${e.department} ${e.workArea}`}
              onRowClick={(e) => { setSelectedEmp(e); setProfileTab('overview'); }}
              exportFilename="balsons-hr-employees.csv"
              exportRow={(e) => ({ id: e.id, fullName: e.fullName, category: e.category, department: e.department, designation: e.designation, workArea: e.workArea, status: e.status, activeCardRef: e.activeCardRef, inductionStatus: e.inductionStatus })}
            />
          </>
        )}

        {activePage === 'onboarding' && (
          <>
            <div className="page-header">
              <div><h1>Onboarding Packets (ERF / JF / AGR)</h1><p className="page-subtitle">Auto-issued when registering a new employee. Complete all 5 checks to mark COMPLETED.</p></div>
            </div>
            <DataTable rows={snapshot.onboarding} columns={onboardingColumns} rowKey={(o) => o.id} searchPlaceholder="Search ERF, JF, AGR, employee…" searchText={(o) => `${o.id} ${o.jfRef} ${o.agrRef} ${o.employeeName}`} />
          </>
        )}

        {activePage === 'contractors' && (
          <>
            <div className="page-header">
              <div><h1>Contractors Register (CON / CRF)</h1><p className="page-subtitle">Permanent contractor master linked to annual CRF registration forms.</p></div>
              <button type="button" className="btn btn-primary" onClick={() => setConModalOpen(true)}><Plus size={16} /> Register Contractor</button>
            </div>
            <DataTable rows={snapshot.contractors} columns={conColumns} rowKey={(c) => c.id} searchPlaceholder="Search contractor, CON ID…" searchText={(c) => `${c.id} ${c.crfRef} ${c.companyName} ${c.contactPerson}`} />
          </>
        )}

        {activePage === 'cw' && (
          <>
            <div className="page-header">
              <div><h1>Contract Workers / Daily Labour (CW)</h1><p className="page-subtitle">Permanent CW IDs linked to active CON contractors and Safety induction.</p></div>
              <button type="button" className="btn btn-primary" onClick={() => { setCwForm((f) => ({ ...f, contractorId: snapshot.contractors[0]?.id || '' })); setCwModalOpen(true); }}><Plus size={16} /> Register Worker</button>
            </div>
            <DataTable rows={snapshot.contractWorkers} columns={cwColumns} rowKey={(w) => w.id} searchPlaceholder="Search CW ID, worker, contractor…" searchText={(w) => `${w.id} ${w.fullName} ${w.contractorName} ${w.workArea}`} />
          </>
        )}

        {activePage === 'cards' && (
          <>
            <div className="page-header">
              <div><h1>CR80 ID Card Inventory (IDC) &amp; Bulk Print</h1><p className="page-subtitle">Select active cards to bulk print front &amp; back duplex CR80 sheets and log print history.</p></div>
              <div className="page-actions">
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setSelectedCardIds(activeEmps.map((e) => e.id))}>Select All Active</button>
                <button type="button" className="btn btn-primary" disabled={selectedCardIds.length === 0} onClick={() => setBulkPrintOpen(true)}>
                  <Printer size={15} /> Bulk Print Selected ({selectedCardIds.length})
                </button>
              </div>
            </div>
            <DataTable rows={snapshot.cards} columns={cardColumns} rowKey={(c) => c.idcId} searchPlaceholder="Search IDC, card ref, employee…" searchText={(c) => `${c.idcId} ${c.cardRef} ${c.employeeName} ${c.employeeId}`} />
          </>
        )}

        {activePage === 'transfers' && (
          <>
            <div className="page-header">
              <div><h1>Transfers &amp; Category Changes (TRF)</h1><p className="page-subtitle">Every transfer retains the employee&apos;s permanent BHLS-JUP-EMP ID. Start a transfer from any Employee Profile.</p></div>
            </div>
            <DataTable rows={snapshot.transfers} columns={trfColumns} rowKey={(t) => t.id} searchPlaceholder="Search TRF, employee…" searchText={(t) => `${t.id} ${t.employeeName} ${t.employeeId} ${t.reason}`} emptyTitle="No transfers recorded yet" emptyDescription="Open any active employee in Directory and click Transfer / Category Change." />
          </>
        )}

        {activePage === 'clearance' && (
          <>
            <div className="page-header">
              <div><h1>Employee Clearance (CLR) &amp; Exit (EXIT)</h1><p className="page-subtitle">All 4 clearance checks must pass before finalizing EXIT. Departed EMP IDs are never reassigned.</p></div>
            </div>
            <DataTable rows={snapshot.clearances} columns={clrColumns} rowKey={(c) => c.id} searchPlaceholder="Search CLR, EXIT, employee…" searchText={(c) => `${c.id} ${c.exitRef || ''} ${c.employeeName} ${c.employeeId}`} />
          </>
        )}

        {activePage === 'qualifications' && (
          <>
            <div className="page-header">
              <div><h1>Qualifications &amp; Competency (QLF)</h1><p className="page-subtitle">Track employee certifications and expiry dates.</p></div>
              <button type="button" className="btn btn-primary" onClick={() => { setQlfForm((f) => ({ ...f, employeeId: activeEmps[0]?.id || '' })); setQlfModalOpen(true); }}><Plus size={16} /> Add Qualification</button>
            </div>
            <DataTable rows={snapshot.qualifications} columns={qlfColumns} rowKey={(q) => q.id} searchPlaceholder="Search QLF, employee, title…" searchText={(q) => `${q.id} ${q.employeeName} ${q.title}`} />
          </>
        )}

        {activePage === 'leaves' && (
          <>
            <div className="page-header">
              <div><h1>Leave Applications (LV)</h1><p className="page-subtitle">Feeds Payroll attendance verification. Approved leaves never bypass maker-checker checks.</p></div>
              <button type="button" className="btn btn-primary" onClick={() => { setLvForm((f) => ({ ...f, employeeId: activeEmps[0]?.id || '' })); setLvModalOpen(true); }}><Plus size={16} /> Apply Leave</button>
            </div>
            <DataTable rows={snapshot.leaves} columns={leaveColumns} rowKey={(l) => l.id} searchPlaceholder="Search leave ref, employee…" searchText={(l) => `${l.id} ${l.employeeName} ${l.employeeId}`} />
          </>
        )}

        {activePage === 'documents' && <HrDocumentsAndPrintView snapshot={snapshot} />}
      </AppShell>

      {/* Sectioned Employee Profile Drawer */}
      <Drawer
        open={Boolean(selectedEmp)}
        title={selectedEmp?.fullName || 'Employee Profile'}
        subtitle={selectedEmp ? `${selectedEmp.id} · ${selectedEmp.activeCardRef} · v${selectedEmp.version}` : undefined}
        onClose={() => setSelectedEmp(null)}
        footer={
          selectedEmp && (
            <div style={{ display: 'flex', gap: 6, width: '100%', flexWrap: 'wrap' }}>
              {selectedEmp.status === 'ACTIVE' ? (
                <>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setTrfTarget(selectedEmp); setTrfForm({ toCategory: selectedEmp.category, toDepartment: selectedEmp.department, toWorkArea: selectedEmp.workArea, toDesignation: selectedEmp.designation, effectiveDate: new Date().toISOString().slice(0, 10), reason: '' }); }}>
                    <ArrowLeftRight size={13} /> Transfer / Category
                  </button>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => runHrAction('HR_CARD_REPLACE', { employeeId: selectedEmp.id, reason: 'LOST_REPLACEMENT', note: 'Lost card replacement' })}>
                    <RotateCcw size={13} /> Replace Card
                  </button>
                  <button type="button" className="btn btn-danger-outline btn-sm" onClick={() => { setClrStartTarget(selectedEmp); setClrReason(''); }}>
                    <UserMinus size={13} /> Start Clearance / Exit
                  </button>
                </>
              ) : (
                <button type="button" className="btn btn-primary btn-sm" onClick={() => runHrAction('HR_EMP_REJOIN', { employeeId: selectedEmp.id })}>
                  <UserCheck size={13} /> Rejoin (Retain Original ID)
                </button>
              )}
            </div>
          )
        }
      >
        {selectedEmp && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="tabs">
              <button type="button" className={`tab-btn ${profileTab === 'overview' ? 'active' : ''}`} onClick={() => setProfileTab('overview')}>Overview</button>
              <button type="button" className={`tab-btn ${profileTab === 'card' ? 'active' : ''}`} onClick={() => setProfileTab('card')}>CR80 ID Card</button>
              <button type="button" className={`tab-btn ${profileTab === 'history' ? 'active' : ''}`} onClick={() => setProfileTab('history')}>History ({selectedEmp.history.length})</button>
            </div>
            {profileTab === 'overview' && (
              <dl className="kv-list">
                <dt>Permanent ID</dt><dd className="mono">{selectedEmp.id}</dd>
                <dt>Category</dt><dd>{selectedEmp.category.replace(/_/g, ' ')}</dd>
                <dt>Department</dt><dd>{selectedEmp.department}</dd>
                <dt>Designation</dt><dd>{selectedEmp.designation}</dd>
                <dt>Work Area</dt><dd className="mono">{selectedEmp.workArea}</dd>
                <dt>Phone</dt><dd className="mono">{selectedEmp.phone}</dd>
                <dt>ID Proof (masked)</dt><dd className="mono">XXXX-XXXX-{selectedEmp.idProofLast4}</dd>
                <dt>Bank A/C (masked)</dt><dd className="mono">{selectedEmp.bankAccountLast4 ? `XXXX-${selectedEmp.bankAccountLast4}` : 'Not provided'}</dd>
                <dt>Blood Group</dt><dd>{selectedEmp.bloodGroup}</dd>
                <dt>Joined</dt><dd>{formatDateIN(selectedEmp.joiningDate)}</dd>
                <dt>Induction</dt><dd><StatusBadge label={selectedEmp.inductionStatus} variant={selectedEmp.inductionStatus === 'CLEARED' ? 'success' : 'warning'} /></dd>
                <dt>Status</dt><dd><StatusBadge label={selectedEmp.status} variant={selectedEmp.status === 'ACTIVE' ? 'success' : 'danger'} /></dd>
              </dl>
            )}
            {profileTab === 'card' && <Cr80CardPreview employee={selectedEmp} />}
            {profileTab === 'history' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {selectedEmp.history.map((h, i) => (
                  <div key={i} style={{ paddingBottom: 8, borderBottom: '1px solid var(--border-default)' }}>
                    <strong style={{ fontSize: 13 }}>{h.event}</strong>
                    <div className="text-small text-muted">{h.note}</div>
                    <div className="text-small text-muted mono">{formatDateIN(h.date)} · {h.actor}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </Drawer>

      {/* Bulk CR80 Print Modal */}
      <BulkCr80PrintModal
        open={bulkPrintOpen}
        employees={bulkEmployees}
        onClose={() => setBulkPrintOpen(false)}
        onLogPrint={(cardRefs) => runHrAction('HR_CARDS_LOG_PRINT', { cardRefs })}
      />

      {/* Register Employee Modal */}
      <Modal open={empModalOpen} title="Register Employee (Issues EMP + ERF + JF + AGR + IDC)" wide onClose={() => setEmpModalOpen(false)} footer={<><button type="button" className="btn btn-ghost" onClick={() => setEmpModalOpen(false)}>Cancel</button><button type="submit" form="hr-emp-form" className="btn btn-primary">Validate &amp; Issue Packet</button></>}>
        <form id="hr-emp-form" className="form-grid" onSubmit={async (e) => { e.preventDefault(); if (await runHrAction('HR_EMP_CREATE', empForm)) { setEmpModalOpen(false); setEmpForm({ fullName: '', fatherName: '', category: 'DAILY_WAGE_EMPLOYEE', department: 'Operations', designation: 'Helper', workArea: 'WFL', phone: '', idProofLast4: '', bankAccountLast4: '', bloodGroup: 'O+' }); } }}>
          <div className="form-field"><label className="form-label">Full Name <span className="req">*</span></label><input className="input" value={empForm.fullName} onChange={(e) => setEmpForm({ ...empForm, fullName: e.target.value })} required /></div>
          <div className="form-field"><label className="form-label">Father&apos;s Name</label><input className="input" value={empForm.fatherName} onChange={(e) => setEmpForm({ ...empForm, fatherName: e.target.value })} /></div>
          <div className="form-field"><label className="form-label">Pay Category</label><select className="select" value={empForm.category} onChange={(e) => setEmpForm({ ...empForm, category: e.target.value as EmployeeRecord['category'] })}><option value="MONTHLY_EMPLOYEE">Monthly Employee</option><option value="DAILY_WAGE_EMPLOYEE">Daily Wage Employee</option></select></div>
          <div className="form-field"><label className="form-label">Work Area</label><select className="select" value={empForm.workArea} onChange={(e) => setEmpForm({ ...empForm, workArea: e.target.value })}>{WORK_AREAS.map((a) => <option key={a.code} value={a.code}>{a.label}</option>)}</select></div>
          <div className="form-field"><label className="form-label">Department</label><input className="input" value={empForm.department} onChange={(e) => setEmpForm({ ...empForm, department: e.target.value })} /></div>
          <div className="form-field"><label className="form-label">Designation</label><input className="input" value={empForm.designation} onChange={(e) => setEmpForm({ ...empForm, designation: e.target.value })} /></div>
          <div className="form-field"><label className="form-label">Mobile Number <span className="req">*</span></label><input className="input mono" value={empForm.phone} onChange={(e) => setEmpForm({ ...empForm, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })} required /></div>
          <div className="form-field"><label className="form-label">ID Proof Last 4 Digits <span className="req">*</span></label><input className="input mono" maxLength={4} value={empForm.idProofLast4} onChange={(e) => setEmpForm({ ...empForm, idProofLast4: e.target.value.replace(/\D/g, '').slice(0, 4) })} required /></div>
          <div className="form-field"><label className="form-label">Bank A/C Last 4 (Masked)</label><input className="input mono" maxLength={4} value={empForm.bankAccountLast4} onChange={(e) => setEmpForm({ ...empForm, bankAccountLast4: e.target.value.replace(/\D/g, '').slice(0, 4) })} /></div>
          <div className="form-field"><label className="form-label">Blood Group</label><input className="input" value={empForm.bloodGroup} onChange={(e) => setEmpForm({ ...empForm, bloodGroup: e.target.value })} /></div>
        </form>
      </Modal>

      {/* Register Contractor Modal */}
      <Modal open={conModalOpen} title="Register Contractor (CON + CRF)" onClose={() => setConModalOpen(false)} footer={<><button type="button" className="btn btn-ghost" onClick={() => setConModalOpen(false)}>Cancel</button><button type="submit" form="hr-con-form" className="btn btn-primary">Register</button></>}>
        <form id="hr-con-form" className="form-grid" onSubmit={async (e) => { e.preventDefault(); if (await runHrAction('HR_CON_CREATE', conForm)) { setConModalOpen(false); setConForm({ companyName: '', contactPerson: '', phone: '', workArea: 'WFL', validTill: '2027-03-31' }); } }}>
          <div className="form-field full"><label className="form-label">Company Name <span className="req">*</span></label><input className="input" value={conForm.companyName} onChange={(e) => setConForm({ ...conForm, companyName: e.target.value })} required /></div>
          <div className="form-field"><label className="form-label">Contact Person <span className="req">*</span></label><input className="input" value={conForm.contactPerson} onChange={(e) => setConForm({ ...conForm, contactPerson: e.target.value })} required /></div>
          <div className="form-field"><label className="form-label">Phone <span className="req">*</span></label><input className="input mono" value={conForm.phone} onChange={(e) => setConForm({ ...conForm, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })} required /></div>
          <div className="form-field"><label className="form-label">Work Area</label><select className="select" value={conForm.workArea} onChange={(e) => setConForm({ ...conForm, workArea: e.target.value })}>{WORK_AREAS.map((a) => <option key={a.code} value={a.code}>{a.label}</option>)}</select></div>
          <div className="form-field"><label className="form-label">Valid Till</label><input type="date" className="input" value={conForm.validTill} onChange={(e) => setConForm({ ...conForm, validTill: e.target.value })} /></div>
        </form>
      </Modal>

      {/* Register Contract Worker Modal */}
      <Modal open={cwModalOpen} title="Register Contract Worker (CW)" onClose={() => setCwModalOpen(false)} footer={<><button type="button" className="btn btn-ghost" onClick={() => setCwModalOpen(false)}>Cancel</button><button type="submit" form="hr-cw-form" className="btn btn-primary">Issue CW ID</button></>}>
        <form id="hr-cw-form" className="form-grid" onSubmit={async (e) => { e.preventDefault(); if (await runHrAction('HR_CW_CREATE', cwForm)) setCwModalOpen(false); }}>
          <div className="form-field full"><label className="form-label">Contractor <span className="req">*</span></label><select className="select" value={cwForm.contractorId} onChange={(e) => setCwForm({ ...cwForm, contractorId: e.target.value })} required>{snapshot.contractors.map((c) => <option key={c.id} value={c.id}>{c.id} · {c.companyName}</option>)}</select></div>
          <div className="form-field"><label className="form-label">Worker Name <span className="req">*</span></label><input className="input" value={cwForm.fullName} onChange={(e) => setCwForm({ ...cwForm, fullName: e.target.value })} required /></div>
          <div className="form-field"><label className="form-label">Skill</label><input className="input" value={cwForm.skill} onChange={(e) => setCwForm({ ...cwForm, skill: e.target.value })} /></div>
          <div className="form-field"><label className="form-label">Phone <span className="req">*</span></label><input className="input mono" value={cwForm.phone} onChange={(e) => setCwForm({ ...cwForm, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })} required /></div>
          <div className="form-field"><label className="form-label">ID Proof Last 4 <span className="req">*</span></label><input className="input mono" maxLength={4} value={cwForm.idProofLast4} onChange={(e) => setCwForm({ ...cwForm, idProofLast4: e.target.value.replace(/\D/g, '').slice(0, 4) })} required /></div>
        </form>
      </Modal>

      {/* Transfer / Category Change Modal (retains EMP ID) */}
      <Modal open={Boolean(trfTarget)} title={`Transfer / Category Change · ${trfTarget?.id}`} onClose={() => setTrfTarget(null)} footer={<><button type="button" className="btn btn-ghost" onClick={() => setTrfTarget(null)}>Cancel</button><button type="submit" form="hr-trf-form" className="btn btn-primary">Apply Transfer (TRF)</button></>}>
        <form id="hr-trf-form" className="form-grid" onSubmit={async (e) => { e.preventDefault(); if (!trfTarget) return; if (await runHrAction('HR_EMP_TRANSFER', { ...trfForm, employeeId: trfTarget.id, expectedVersion: trfTarget.version })) setTrfTarget(null); }}>
          <div className="form-field full callout info text-small">Permanent ID <strong className="mono">{trfTarget?.id}</strong> is retained across all category, department, designation &amp; area changes.</div>
          <div className="form-field"><label className="form-label">New Category</label><select className="select" value={trfForm.toCategory} onChange={(e) => setTrfForm({ ...trfForm, toCategory: e.target.value as EmployeeRecord['category'] })}><option value="MONTHLY_EMPLOYEE">Monthly Employee</option><option value="DAILY_WAGE_EMPLOYEE">Daily Wage Employee</option></select></div>
          <div className="form-field"><label className="form-label">New Work Area</label><select className="select" value={trfForm.toWorkArea} onChange={(e) => setTrfForm({ ...trfForm, toWorkArea: e.target.value })}>{WORK_AREAS.map((a) => <option key={a.code} value={a.code}>{a.label}</option>)}</select></div>
          <div className="form-field"><label className="form-label">New Department</label><input className="input" value={trfForm.toDepartment} onChange={(e) => setTrfForm({ ...trfForm, toDepartment: e.target.value })} /></div>
          <div className="form-field"><label className="form-label">New Designation</label><input className="input" value={trfForm.toDesignation} onChange={(e) => setTrfForm({ ...trfForm, toDesignation: e.target.value })} /></div>
          <div className="form-field"><label className="form-label">Effective Date</label><input type="date" className="input" value={trfForm.effectiveDate} onChange={(e) => setTrfForm({ ...trfForm, effectiveDate: e.target.value })} /></div>
          <div className="form-field full"><label className="form-label">Reason <span className="req">*</span></label><textarea className="textarea" value={trfForm.reason} onChange={(e) => setTrfForm({ ...trfForm, reason: e.target.value })} required /></div>
        </form>
      </Modal>

      {/* Start Clearance Modal */}
      <Modal open={Boolean(clrStartTarget)} title={`Initiate Clearance (CLR) · ${clrStartTarget?.fullName}`} onClose={() => setClrStartTarget(null)} footer={<><button type="button" className="btn btn-ghost" onClick={() => setClrStartTarget(null)}>Cancel</button><button type="submit" form="hr-clr-form" className="btn btn-danger">Start Clearance</button></>}>
        <form id="hr-clr-form" onSubmit={async (e) => { e.preventDefault(); if (!clrStartTarget) return; if (await runHrAction('HR_CLEARANCE_START', { employeeId: clrStartTarget.id, reason: clrReason })) { setClrStartTarget(null); setActivePage('clearance'); } }} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="callout warning text-small">Initiates a 4-point Clearance (<span className="mono">CLR</span>) checklist. Final <span className="mono">EXIT</span> is blocked until all 4 items are cleared.</div>
          <div className="form-field"><label className="form-label">Separation Reason <span className="req">*</span></label><textarea className="textarea" value={clrReason} onChange={(e) => setClrReason(e.target.value)} required /></div>
        </form>
      </Modal>

      {/* Add Qualification Modal */}
      <Modal open={qlfModalOpen} title="Add Qualification (QLF)" onClose={() => setQlfModalOpen(false)} footer={<><button type="button" className="btn btn-ghost" onClick={() => setQlfModalOpen(false)}>Cancel</button><button type="submit" form="hr-qlf-form" className="btn btn-primary">Save QLF</button></>}>
        <form id="hr-qlf-form" className="form-grid" onSubmit={async (e) => { e.preventDefault(); if (await runHrAction('HR_QLF_CREATE', qlfForm)) setQlfModalOpen(false); }}>
          <div className="form-field full"><label className="form-label">Employee</label><select className="select" value={qlfForm.employeeId} onChange={(e) => setQlfForm({ ...qlfForm, employeeId: e.target.value })}>{activeEmps.map((e) => <option key={e.id} value={e.id}>{e.id} · {e.fullName}</option>)}</select></div>
          <div className="form-field full"><label className="form-label">Qualification / Certificate <span className="req">*</span></label><input className="input" value={qlfForm.title} onChange={(e) => setQlfForm({ ...qlfForm, title: e.target.value })} required /></div>
          <div className="form-field"><label className="form-label">Issuer <span className="req">*</span></label><input className="input" value={qlfForm.issuer} onChange={(e) => setQlfForm({ ...qlfForm, issuer: e.target.value })} required /></div>
          <div className="form-field"><label className="form-label">Valid Till</label><input type="date" className="input" value={qlfForm.validTill} onChange={(e) => setQlfForm({ ...qlfForm, validTill: e.target.value })} /></div>
        </form>
      </Modal>

      {/* Apply Leave Modal */}
      <Modal open={lvModalOpen} title="Apply Leave (LV)" onClose={() => setLvModalOpen(false)} footer={<><button type="button" className="btn btn-ghost" onClick={() => setLvModalOpen(false)}>Cancel</button><button type="submit" form="hr-lv-form" className="btn btn-primary">Submit Leave</button></>}>
        <form id="hr-lv-form" className="form-grid" onSubmit={async (e) => { e.preventDefault(); if (await runHrAction('HR_LEAVE_CREATE', lvForm)) setLvModalOpen(false); }}>
          <div className="form-field full"><label className="form-label">Employee</label><select className="select" value={lvForm.employeeId} onChange={(e) => setLvForm({ ...lvForm, employeeId: e.target.value })}>{activeEmps.map((e) => <option key={e.id} value={e.id}>{e.id} · {e.fullName}</option>)}</select></div>
          <div className="form-field"><label className="form-label">From Date <span className="req">*</span></label><input type="date" className="input" value={lvForm.fromDate} onChange={(e) => setLvForm({ ...lvForm, fromDate: e.target.value })} required /></div>
          <div className="form-field"><label className="form-label">To Date <span className="req">*</span></label><input type="date" className="input" value={lvForm.toDate} onChange={(e) => setLvForm({ ...lvForm, toDate: e.target.value })} required /></div>
          <div className="form-field full"><label className="form-label">Reason <span className="req">*</span></label><textarea className="textarea" value={lvForm.reason} onChange={(e) => setLvForm({ ...lvForm, reason: e.target.value })} required /></div>
        </form>
      </Modal>

      <ToastContainer toasts={toasts} onDismiss={(id) => setToasts((p) => p.filter((t) => t.id !== id))} />
    </>
  );
};
