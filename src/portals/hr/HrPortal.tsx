import React, { useCallback, useEffect, useState } from 'react';
import {
  Award,
  Building2,
  CalendarDays,
  CreditCard,
  LayoutDashboard,
  Plus,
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
import type { CardIssueRecord, ContractorRecord, EmployeeRecord, HrSnapshot, LeaveRecord, QualificationRecord } from './types';

interface HrPortalProps {
  portalSwitcher?: React.ReactNode;
}

export const HrPortal: React.FC<HrPortalProps> = ({ portalSwitcher }) => {
  const { setConnectivity } = useAuth();
  const [activePage, setActivePage] = useState('dashboard');
  const [snapshot, setSnapshot] = useState<HrSnapshot | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const [selectedEmp, setSelectedEmp] = useState<EmployeeRecord | null>(null);
  const [profileTab, setProfileTab] = useState<'overview' | 'card' | 'history'>('overview');

  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState({
    fullName: '',
    fatherName: '',
    category: 'DAILY_WAGE_EMPLOYEE' as EmployeeRecord['category'],
    department: 'Operations',
    designation: 'Helper',
    workArea: 'WFL',
    phone: '',
    idProofLast4: '',
    bloodGroup: 'O+',
  });

  const [exitTarget, setExitTarget] = useState<EmployeeRecord | null>(null);
  const [exitReason, setExitReason] = useState('');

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
      if (selectedEmp) {
        const refreshed = res.data.employees.find((e) => e.id === selectedEmp.id) || null;
        setSelectedEmp(refreshed);
      }
    } else {
      setConnectivity('SYNC_ERROR');
    }
  }, [setConnectivity, selectedEmp]);

  useEffect(() => {
    loadSnapshot();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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

  const activeEmployees = snapshot.employees.filter((e) => e.status === 'ACTIVE');
  const monthlyCount = activeEmployees.filter((e) => e.category === 'MONTHLY_EMPLOYEE').length;
  const dailyCount = activeEmployees.filter((e) => e.category === 'DAILY_WAGE_EMPLOYEE').length;
  const pendingInduction = activeEmployees.filter((e) => e.inductionStatus !== 'CLEARED').length;
  const pendingLeaves = snapshot.leaves.filter((l) => l.status === 'PENDING_APPROVAL').length;

  const navItems: NavItem[] = [
    { id: 'dashboard', label: 'HR Dashboard', icon: <LayoutDashboard size={17} />, group: 'Overview' },
    { id: 'employees', label: 'Employees', icon: <Users size={17} />, group: 'Workforce' },
    { id: 'contractors', label: 'Contractors', icon: <Building2 size={17} />, group: 'Workforce' },
    { id: 'cards', label: 'ID Cards (CR80)', icon: <CreditCard size={17} />, group: 'Records' },
    { id: 'qualifications', label: 'Qualifications', icon: <Award size={17} />, group: 'Records' },
    { id: 'leaves', label: 'Leave Requests', icon: <CalendarDays size={17} />, group: 'Records', badge: pendingLeaves },
  ];

  const empColumns: ColumnDef<EmployeeRecord>[] = [
    { key: 'id', header: 'BHLS ID', sortable: true, sortValue: (e) => e.id, render: (e) => <span className="mono">{e.id}</span> },
    {
      key: 'name',
      header: 'Employee',
      sortable: true,
      sortValue: (e) => e.fullName,
      render: (e) => (
        <div>
          <strong>{e.fullName}</strong>
          <div className="text-small text-muted">
            {e.designation} · {e.department}
          </div>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      render: (e) => (
        <StatusBadge
          label={e.category === 'MONTHLY_EMPLOYEE' ? 'MONTHLY' : 'DAILY WAGE'}
          variant={e.category === 'MONTHLY_EMPLOYEE' ? 'teal' : 'info'}
        />
      ),
    },
    { key: 'area', header: 'Area', render: (e) => <span className="mono">{e.workArea}</span> },
    {
      key: 'card',
      header: 'Active Card',
      render: (e) => <span className="mono text-small">{e.activeCardRef}</span>,
    },
    {
      key: 'induction',
      header: 'Induction',
      render: (e) => (
        <StatusBadge
          label={e.inductionStatus}
          variant={e.inductionStatus === 'CLEARED' ? 'success' : e.inductionStatus === 'PENDING' ? 'warning' : 'danger'}
        />
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      sortValue: (e) => e.status,
      render: (e) => (
        <StatusBadge
          label={e.status}
          variant={e.status === 'ACTIVE' ? 'success' : e.status === 'EXITED' ? 'danger' : 'warning'}
        />
      ),
    },
  ];

  const conColumns: ColumnDef<ContractorRecord>[] = [
    { key: 'id', header: 'CON ID', render: (c) => <span className="mono">{c.id}</span> },
    {
      key: 'company',
      header: 'Contractor',
      render: (c) => (
        <div>
          <strong>{c.companyName}</strong>
          <div className="text-small text-muted">{c.contactPerson} · {c.phone}</div>
        </div>
      ),
    },
    { key: 'area', header: 'Area', render: (c) => <span className="mono">{c.workArea}</span> },
    { key: 'workers', header: 'Workers', align: 'right', render: (c) => <span className="num">{c.activeWorkers}</span> },
    { key: 'valid', header: 'Valid Till', render: (c) => <span className="mono text-small">{formatDateIN(c.validTill)}</span> },
    { key: 'status', header: 'Status', render: (c) => <StatusBadge label={c.status} variant="success" /> },
  ];

  const cardColumns: ColumnDef<CardIssueRecord>[] = [
    { key: 'idc', header: 'IDC Ref', render: (c) => <span className="mono">{c.idcId}</span> },
    { key: 'cardRef', header: 'Card Ref', render: (c) => <strong className="mono">{c.cardRef}</strong> },
    { key: 'emp', header: 'Employee', render: (c) => `${c.employeeName} (${c.employeeId})` },
    { key: 'reason', header: 'Reason', render: (c) => c.reason.replace(/_/g, ' ') },
    { key: 'issued', header: 'Issued', render: (c) => formatDateIN(c.issuedAt) },
    {
      key: 'status',
      header: 'Status',
      render: (c) => <StatusBadge label={c.status} variant={c.status === 'ACTIVE' ? 'success' : 'danger'} />,
    },
  ];

  const qlfColumns: ColumnDef<QualificationRecord>[] = [
    { key: 'id', header: 'QLF ID', render: (q) => <span className="mono">{q.id}</span> },
    { key: 'emp', header: 'Employee', render: (q) => `${q.employeeName}` },
    { key: 'title', header: 'Qualification', render: (q) => <strong>{q.title}</strong> },
    { key: 'issuer', header: 'Issuer', render: (q) => q.issuer },
    { key: 'valid', header: 'Valid Till', render: (q) => formatDateIN(q.validTill) },
    {
      key: 'status',
      header: 'Status',
      render: (q) => (
        <StatusBadge
          label={q.status.replace('_', ' ')}
          variant={q.status === 'VALID' ? 'success' : q.status === 'EXPIRING_SOON' ? 'warning' : 'danger'}
        />
      ),
    },
  ];

  const leaveColumns: ColumnDef<LeaveRecord>[] = [
    { key: 'id', header: 'Leave Ref', render: (l) => <span className="mono">{l.id}</span> },
    { key: 'emp', header: 'Employee', render: (l) => `${l.employeeName} (${l.employeeId})` },
    { key: 'dates', header: 'Dates', render: (l) => `${formatDateIN(l.fromDate)} → ${formatDateIN(l.toDate)} (${l.days}d)` },
    { key: 'reason', header: 'Reason', render: (l) => l.reason },
    { key: 'status', header: 'Status', render: (l) => <RecordStateBadge state={l.status} /> },
    {
      key: 'actions',
      header: 'Action',
      render: (l) =>
        l.status === 'PENDING_APPROVAL' ? (
          <div style={{ display: 'flex', gap: 6 }}>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => runHrAction('HR_LEAVE_DECIDE', { id: l.id, decision: 'APPROVED' })}
            >
              Approve
            </button>
            <button
              type="button"
              className="btn btn-danger-outline btn-sm"
              onClick={() => runHrAction('HR_LEAVE_DECIDE', { id: l.id, decision: 'NEEDS_FIX' })}
            >
              Needs Fix
            </button>
          </div>
        ) : (
          <span className="text-small text-muted">Closed</span>
        ),
    },
  ];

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
                <h1>HR Workforce Command</h1>
                <p className="page-subtitle">
                  Phase 3 · Permanent BHLS-JUP-EMP IDs (monthly &amp; daily wage shared), CR80 duplex QR cards &amp; exit retention.
                </p>
              </div>
              <div className="page-actions">
                <button type="button" className="btn btn-primary" onClick={() => setCreateOpen(true)}>
                  <Plus size={16} /> Register Employee
                </button>
              </div>
            </div>

            <div className="kpi-grid">
              <KpiCard label="Active Workforce" value={activeEmployees.length} meta="Monthly + Daily Wage" tone="success" onClick={() => setActivePage('employees')} />
              <KpiCard label="Monthly Employees" value={monthlyCount} meta="Share EMP series" onClick={() => setActivePage('employees')} />
              <KpiCard label="Daily Wage Employees" value={dailyCount} meta="Share EMP series" onClick={() => setActivePage('employees')} />
              <KpiCard label="Active Contractors" value={snapshot.contractors.length} meta="CON permanent series" onClick={() => setActivePage('contractors')} />
              <KpiCard label="Induction Pending" value={pendingInduction} meta="Gate/Safety prerequisite" tone={pendingInduction > 0 ? 'warning' : 'success'} onClick={() => setActivePage('employees')} />
              <KpiCard label="Pending Leaves" value={pendingLeaves} meta="LV annual series" onClick={() => setActivePage('leaves')} />
            </div>

            <div className="callout info text-small">
              <span>
                <strong>Identity rules enforced:</strong> Duplicate check runs before every registration. Departed
                employee IDs are never reassigned. Returning workers retain their original <span className="mono">EMP</span> ID
                and require fresh Safety induction.
              </span>
            </div>
          </>
        )}

        {activePage === 'employees' && (
          <>
            <div className="page-header">
              <div>
                <h1>Employee Directory</h1>
                <p className="page-subtitle">Click any row to open the sectioned profile, CR80 card preview, and replacement/exit actions.</p>
              </div>
              <button type="button" className="btn btn-primary" onClick={() => setCreateOpen(true)}>
                <Plus size={16} /> Register Employee
              </button>
            </div>
            <DataTable
              rows={snapshot.employees}
              columns={empColumns}
              rowKey={(e) => e.id}
              searchPlaceholder="Search BHLS ID, name, phone, area…"
              searchText={(e) => `${e.id} ${e.fullName} ${e.phone} ${e.department} ${e.workArea}`}
              onRowClick={(e) => {
                setSelectedEmp(e);
                setProfileTab('overview');
              }}
              exportFilename="balsons-hr-employees.csv"
              exportRow={(e) => ({
                id: e.id,
                fullName: e.fullName,
                category: e.category,
                department: e.department,
                designation: e.designation,
                workArea: e.workArea,
                status: e.status,
                activeCardRef: e.activeCardRef,
                inductionStatus: e.inductionStatus,
              })}
            />
          </>
        )}

        {activePage === 'contractors' && (
          <>
            <div className="page-header">
              <div>
                <h1>Contractors Register</h1>
                <p className="page-subtitle">Permanent <span className="mono">BHLS-JUP-CON-XXXX</span> series linked to Gate &amp; Safety clearances.</p>
              </div>
            </div>
            <DataTable
              rows={snapshot.contractors}
              columns={conColumns}
              rowKey={(c) => c.id}
              searchPlaceholder="Search contractor, contact…"
              searchText={(c) => `${c.id} ${c.companyName} ${c.contactPerson}`}
            />
          </>
        )}

        {activePage === 'cards' && (
          <>
            <div className="page-header">
              <div>
                <h1>CR80 ID Card Inventory &amp; Issues</h1>
                <p className="page-subtitle">Replacements append <span className="mono">-C02</span>, <span className="mono">-C03</span> to the permanent EMP ID; prior cards are revoked.</p>
              </div>
            </div>
            <DataTable
              rows={snapshot.cards}
              columns={cardColumns}
              rowKey={(c) => c.idcId}
              searchPlaceholder="Search IDC, card ref, employee…"
              searchText={(c) => `${c.idcId} ${c.cardRef} ${c.employeeName} ${c.employeeId}`}
            />
          </>
        )}

        {activePage === 'qualifications' && (
          <>
            <div className="page-header">
              <div>
                <h1>Qualifications &amp; Competency</h1>
                <p className="page-subtitle">Permanent <span className="mono">QLF</span> series tracking certifications and expiry.</p>
              </div>
            </div>
            <DataTable
              rows={snapshot.qualifications}
              columns={qlfColumns}
              rowKey={(q) => q.id}
              searchPlaceholder="Search qualification, employee…"
              searchText={(q) => `${q.id} ${q.employeeName} ${q.title}`}
            />
          </>
        )}

        {activePage === 'leaves' && (
          <>
            <div className="page-header">
              <div>
                <h1>Leave Applications</h1>
                <p className="page-subtitle">Annual <span className="mono">LV</span> series feeding Payroll attendance verification.</p>
              </div>
            </div>
            <DataTable
              rows={snapshot.leaves}
              columns={leaveColumns}
              rowKey={(l) => l.id}
              searchPlaceholder="Search leave ref, employee…"
              searchText={(l) => `${l.id} ${l.employeeName} ${l.employeeId}`}
            />
          </>
        )}
      </AppShell>

      {/* Sectioned Employee Profile Drawer */}
      <Drawer
        open={Boolean(selectedEmp)}
        title={selectedEmp?.fullName || 'Employee Profile'}
        subtitle={selectedEmp ? `${selectedEmp.id} · ${selectedEmp.activeCardRef}` : undefined}
        onClose={() => setSelectedEmp(null)}
        footer={
          selectedEmp && (
            <div style={{ display: 'flex', gap: 8, width: '100%', justifyContent: 'space-between', flexWrap: 'wrap' }}>
              {selectedEmp.status === 'ACTIVE' ? (
                <>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() =>
                      runHrAction('HR_CARD_REPLACE', {
                        employeeId: selectedEmp.id,
                        reason: 'LOST_REPLACEMENT',
                        note: 'Lost card replacement issued via HR profile',
                      })
                    }
                  >
                    <RotateCcw size={13} /> Replace Lost Card
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger-outline btn-sm"
                    onClick={() => {
                      setExitTarget(selectedEmp);
                      setExitReason('');
                    }}
                  >
                    <UserMinus size={13} /> Deactivate Leaver
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => runHrAction('HR_EMP_REJOIN', { employeeId: selectedEmp.id })}
                >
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
              <button
                type="button"
                className={`tab-btn ${profileTab === 'overview' ? 'active' : ''}`}
                onClick={() => setProfileTab('overview')}
              >
                Overview
              </button>
              <button
                type="button"
                className={`tab-btn ${profileTab === 'card' ? 'active' : ''}`}
                onClick={() => setProfileTab('card')}
              >
                CR80 ID Card
              </button>
              <button
                type="button"
                className={`tab-btn ${profileTab === 'history' ? 'active' : ''}`}
                onClick={() => setProfileTab('history')}
              >
                History ({selectedEmp.history.length})
              </button>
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
                <dt>Blood Group</dt><dd>{selectedEmp.bloodGroup}</dd>
                <dt>Joining Date</dt><dd>{formatDateIN(selectedEmp.joiningDate)}</dd>
                <dt>Safety Induction</dt><dd><StatusBadge label={selectedEmp.inductionStatus} variant={selectedEmp.inductionStatus === 'CLEARED' ? 'success' : 'warning'} /></dd>
                <dt>Status</dt><dd><StatusBadge label={selectedEmp.status} variant={selectedEmp.status === 'ACTIVE' ? 'success' : 'danger'} /></dd>
              </dl>
            )}

            {profileTab === 'card' && <Cr80CardPreview employee={selectedEmp} />}

            {profileTab === 'history' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {selectedEmp.history.map((h, i) => (
                  <div
                    key={i}
                    style={{ paddingBottom: 8, borderBottom: '1px solid var(--border-default)' }}
                  >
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

      {/* Register Employee Modal (with automatic duplicate detection) */}
      <Modal
        open={createOpen}
        title="Register New Employee (Issues BHLS-JUP-EMP ID)"
        wide
        onClose={() => setCreateOpen(false)}
        footer={
          <>
            <button type="button" className="btn btn-ghost" onClick={() => setCreateOpen(false)}>Cancel</button>
            <button type="submit" form="hr-emp-form" className="btn btn-primary">Validate &amp; Issue ID</button>
          </>
        }
      >
        <form
          id="hr-emp-form"
          className="form-grid"
          onSubmit={async (e) => {
            e.preventDefault();
            const ok = await runHrAction('HR_EMP_CREATE', form);
            if (ok) {
              setCreateOpen(false);
              setForm({
                fullName: '', fatherName: '', category: 'DAILY_WAGE_EMPLOYEE',
                department: 'Operations', designation: 'Helper', workArea: 'WFL',
                phone: '', idProofLast4: '', bloodGroup: 'O+',
              });
            }
          }}
        >
          <div className="form-field">
            <label className="form-label">Full Name <span className="req">*</span></label>
            <input className="input" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required />
          </div>
          <div className="form-field">
            <label className="form-label">Father&apos;s Name</label>
            <input className="input" value={form.fatherName} onChange={(e) => setForm({ ...form, fatherName: e.target.value })} />
          </div>
          <div className="form-field">
            <label className="form-label">Pay Category</label>
            <select className="select" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as EmployeeRecord['category'] })}>
              <option value="MONTHLY_EMPLOYEE">Monthly Employee</option>
              <option value="DAILY_WAGE_EMPLOYEE">Daily Wage Employee</option>
            </select>
          </div>
          <div className="form-field">
            <label className="form-label">Work Area</label>
            <select className="select" value={form.workArea} onChange={(e) => setForm({ ...form, workArea: e.target.value })}>
              <option value="WFL">WFL · Wheel Forging Line</option>
              <option value="AFL">AFL · Axle Forging Line</option>
              <option value="MS-FFA">MS-FFA · FFG Axle</option>
              <option value="MS-FMG">MS-FMG · FFG/MAG</option>
              <option value="MS-GAN">MS-GAN · Gantry Operations</option>
              <option value="DS">DS · Die Shop</option>
            </select>
          </div>
          <div className="form-field">
            <label className="form-label">Department</label>
            <input className="input" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} />
          </div>
          <div className="form-field">
            <label className="form-label">Designation</label>
            <input className="input" value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} />
          </div>
          <div className="form-field">
            <label className="form-label">Mobile Number <span className="req">*</span></label>
            <input className="input mono" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })} required />
          </div>
          <div className="form-field">
            <label className="form-label">ID Proof Last 4 Digits <span className="req">*</span></label>
            <input className="input mono" maxLength={4} value={form.idProofLast4} onChange={(e) => setForm({ ...form, idProofLast4: e.target.value.replace(/\D/g, '').slice(0, 4) })} placeholder="e.g. 4821" required />
            <span className="form-hint">Duplicate check compares phone, name &amp; ID proof before issuing.</span>
          </div>
        </form>
      </Modal>

      {/* Deactivate Leaver Modal */}
      <Modal
        open={Boolean(exitTarget)}
        title={`Deactivate Leaver · ${exitTarget?.fullName}`}
        onClose={() => setExitTarget(null)}
        footer={
          <>
            <button type="button" className="btn btn-ghost" onClick={() => setExitTarget(null)}>Cancel</button>
            <button type="submit" form="hr-exit-form" className="btn btn-danger">Confirm Exit</button>
          </>
        }
      >
        <form
          id="hr-exit-form"
          onSubmit={async (e) => {
            e.preventDefault();
            if (!exitTarget) return;
            const ok = await runHrAction('HR_EMP_EXIT', { employeeId: exitTarget.id, reason: exitReason });
            if (ok) setExitTarget(null);
          }}
          style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
        >
          <div className="callout warning text-small">
            Permanent ID <strong className="mono">{exitTarget?.id}</strong> will be preserved and never reassigned.
            Active ID card <strong className="mono">{exitTarget?.activeCardRef}</strong> will be revoked.
          </div>
          <div className="form-field">
            <label className="form-label">Exit Reason <span className="req">*</span></label>
            <textarea className="textarea" value={exitReason} onChange={(e) => setExitReason(e.target.value)} required />
          </div>
        </form>
      </Modal>

      <ToastContainer toasts={toasts} onDismiss={(id) => setToasts((p) => p.filter((t) => t.id !== id))} />
    </>
  );
};
