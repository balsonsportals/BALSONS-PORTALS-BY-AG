import React, { useEffect, useState } from 'react';
import { CheckCircle2, FileText, LayoutDashboard, Plus, Printer, ShieldCheck, Wallet } from 'lucide-react';
import { AppShell, type NavItem } from '../../components/layout/AppShell';
import { KpiCard } from '../../components/ui/KpiCard';
import { Modal } from '../../components/ui/Modal';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { ToastContainer, type ToastItem } from '../../components/ui/Toast';
import { SalarySlipTemplate, WageSlipTemplate } from '../../components/print/BalsonsDocTemplates';
import { useAuth } from '../../context/AuthContext';
import { callApi, isRemoteGasMode } from '../../services/apiClient';
import { amountInWordsINR } from '../../utils/amountInWords';
import { formatDateIN, formatINR, getCurrentFinancialYear } from '../../config/constants';

interface AdvanceRow {
  ref: string;
  empId: string;
  empName: string;
  date: string;
  purpose: string;
  given: number;
  recovered: number;
}

export const PayrollPortal: React.FC<{ portalSwitcher?: React.ReactNode }> = ({ portalSwitcher }) => {
  const { user } = useAuth();
  const fy = getCurrentFinancialYear();
  const [activePage, setActivePage] = useState('dashboard');
  const [runStatus, setRunStatus] = useState<'PENDING_FINANCE' | 'APPROVED_LOCKED'>('PENDING_FINANCE');
  const [advModalOpen, setAdvModalOpen] = useState(false);
  const [advForm, setAdvForm] = useState({ empId: 'BHLS-EMP-0001', empName: 'Suresh Patil', purpose: '', amount: '1000' });
  const [advances, setAdvances] = useState<AdvanceRow[]>(
    isRemoteGasMode
      ? []
      : [
          { ref: `BHLS-ADV-${fy}-0003`, empId: 'BHLS-EMP-0001', empName: 'Suresh Patil', date: '05-08-2026', purpose: 'Medical', given: 5000, recovered: 3000 },
          { ref: `BHLS-ADV-${fy}-0007`, empId: 'BHLS-EMP-0014', empName: 'Ramesh Nayak', date: '12-10-2026', purpose: 'Festival', given: 3000, recovered: 1000 },
          { ref: `BHLS-ADV-${fy}-0011`, empId: 'BHLS-EMP-0014', empName: 'Ramesh Nayak', date: '03-11-2026', purpose: 'Travel to site', given: 2000, recovered: 1000 },
        ],
  );
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    if (!isRemoteGasMode) return;
    callApi<Array<Record<string, unknown>>>('PORTAL_READ', '03', { tab: 'Advances' }).then((res) => {
      if (res.ok && Array.isArray(res.data)) {
        setAdvances(
          res.data.map((r) => ({
            ref: String(r.advRef || ''),
            empId: String(r.empId || ''),
            empName: String(r.empId || ''),
            date: String(r.date || ''),
            purpose: String(r.purpose || ''),
            given: Number(r.amountGiven || 0),
            recovered: Number(r.recoveredTotal || 0),
          })).reverse(),
        );
      }
    });
  }, []);

  const pushToast = (message: string, type: ToastItem['type'] = 'success') => {
    const id = `${Date.now()}`;
    setToasts((p) => [...p.slice(-2), { id, message, type }]);
    window.setTimeout(() => setToasts((p) => p.filter((x) => x.id !== id)), 4500);
  };

  const handleFinanceApprove = () => {
    if (!user?.hasFinanceAuthority) {
      pushToast('DENIED (RT01): Central Admin does NOT have automatic Finance authority. Sign in as FIN_CHK / PIN 135790.', 'warning');
      return;
    }
    setRunStatus('APPROVED_LOCKED');
    pushToast('Payroll run approved & LOCKED by independent Finance authority.');
  };

  const navItems: NavItem[] = [
    { id: 'dashboard', label: 'Payroll Dashboard', icon: <LayoutDashboard size={17} />, group: 'Overview' },
    { id: 'salary-slip', label: 'Salary Slip (Monthly)', icon: <FileText size={17} />, group: 'Locked Slips' },
    { id: 'wage-slip', label: 'Wage Slip (Daily)', icon: <Wallet size={17} />, group: 'Locked Slips' },
    { id: 'ledgers', label: '5 Separate Ledgers', icon: <ShieldCheck size={17} />, group: 'Controls' },
  ];

  const totalAdvOutstanding = advances.reduce((s, a) => s + (a.given - a.recovered), 0);

  return (
    <>
      <AppShell
        portalCode="03"
        portalLabel="Payroll"
        navItems={navItems}
        activeNav={activePage}
        onSelectNav={setActivePage}
        pageTitle={navItems.find((n) => n.id === activePage)?.label || 'Payroll'}
        notifications={[]}
        onMarkNotificationsRead={() => {}}
        topBarExtra={portalSwitcher}
      >
        {activePage === 'dashboard' && (
          <>
            <div className="page-header">
              <div>
                <h1>Payroll Control Command</h1>
                <p className="page-subtitle">Single 12-hour shift · Independent Finance maker-checker (RT01) · Official locked A4 Salary &amp; Wage slips.</p>
              </div>
              <div className="page-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setAdvModalOpen(true)}><Plus size={15} /> Issue Advance (ADV)</button>
                {runStatus !== 'APPROVED_LOCKED' && (
                  <button type="button" className="btn btn-primary" onClick={handleFinanceApprove}>
                    <CheckCircle2 size={15} /> Finance Approve &amp; Lock
                  </button>
                )}
              </div>
            </div>

            <div className="callout warning text-small">
              <strong>Maker-Checker Enforced (RT01):</strong> Signed in as <strong className="mono">{user?.loginId}</strong>{' '}
              ({user?.hasFinanceAuthority ? 'HAS Finance Authority' : 'NO Finance Authority'}). Clicking Approve as{' '}
              <span className="mono">ADMIN</span> is intentionally blocked.
            </div>

            <div className="kpi-grid">
              <KpiCard label="Run Status" value={runStatus === 'APPROVED_LOCKED' ? 'LOCKED' : 'PENDING'} meta="MPR / DPRUN" tone={runStatus === 'APPROVED_LOCKED' ? 'success' : 'warning'} />
              <KpiCard label="Monthly Net (Sample)" value={formatINR(18527)} meta="Gross ₹21,267.00" onClick={() => setActivePage('salary-slip')} />
              <KpiCard label="Daily Net (Sample)" value={formatINR(16375)} meta="Gross ₹17,875.00" onClick={() => setActivePage('wage-slip')} />
              <KpiCard label="Advances Outstanding" value={formatINR(totalAdvOutstanding)} meta="Separate ADV ledger" onClick={() => setActivePage('ledgers')} />
            </div>

            <div className="panel">
              <div className="panel-header"><h3>Advance Ledger (Separate from Earned Wages)</h3><StatusBadge label="ADV ≠ WAGES" variant="teal" /></div>
              <div className="table-scroll"><table className="data-table">
                <thead><tr><th>ADV Ref</th><th>Employee</th><th>Date</th><th>Purpose</th><th className="text-right">Given</th><th className="text-right">Recovered</th><th className="text-right">Balance</th></tr></thead>
                <tbody>
                  {advances.map((a) => (
                    <tr key={a.ref}><td className="mono">{a.ref}</td><td>{a.empName} ({a.empId})</td><td>{a.date}</td><td>{a.purpose}</td><td className="text-right num">{formatINR(a.given)}</td><td className="text-right num">{formatINR(a.recovered)}</td><td className="text-right num"><strong>{formatINR(a.given - a.recovered)}</strong></td></tr>
                  ))}
                </tbody>
              </table></div>
            </div>
          </>
        )}

        {activePage === 'salary-slip' && (
          <>
            <div className="page-header no-print">
              <div><h1>Official Salary Slip (Monthly Employee)</h1><p className="page-subtitle">Exact locked BALSONS A4 template with live Amount in Words.</p></div>
              <button type="button" className="btn btn-primary" onClick={() => window.print()}><Printer size={15} /> Print / Save PDF (A4)</button>
            </div>
            <SalarySlipTemplate
              slipNo="BHLS-PAY-26-27-0001-01" monthLabel="November 2026" paidDate="07-12-2026"
              empName="Suresh Patil" empNo="BHLS-EMP-0001" designation="Site supervisor" department="Operations"
              doj="01-04-2025" uan="1012 3456 7890" esic="—" pan="ABCPP1234Q" bankMasked="SBI xxxx4417"
              daysInMonth={30} paidDays={29} lopDays={1} weeklyOffs={4} holidays={0}
              earnings={[
                { label: 'Basic', monthlyRate: 12000, earned: 11600 },
                { label: 'Dearness allowance', monthlyRate: 3000, earned: 2900 },
                { label: 'House rent allowance', monthlyRate: 4000, earned: 3867 },
                { label: 'Conveyance', monthlyRate: 1600, earned: 1547 },
                { label: 'Special allowance', monthlyRate: 1400, earned: 1353 },
              ]}
              deductions={[
                { label: 'Provident fund (12% of 14,500.00)', amount: 1740 },
                { label: 'ESIC (0.75%)', amount: 'Not applicable' },
                { label: 'Professional tax', amount: 0 },
                { label: 'Advance recovery', amount: 1000 },
                { label: 'Income tax (TDS)', amount: 0 },
              ]}
              advances={[{ ref: 'BHLS-ADV-26-27-0003', date: '05-08-2026', purpose: 'Medical', given: 5000, prev: 2000, curr: 1000, bal: 2000, next: 1000 }]}
              netPayWords={amountInWordsINR(18527)}
              employerContrib={[
                { label: 'Employer PF - pension (EPS 8.33%)', amount: 1208 },
                { label: 'Employer PF - provident fund (EPF)', amount: 532 },
                { label: 'EDLI insurance (0.5%)', amount: 73 },
                { label: 'Employer ESIC (3.25%)', amount: 'Not applicable - wages above 21,000' },
              ]}
            />
          </>
        )}

        {activePage === 'wage-slip' && (
          <>
            <div className="page-header no-print">
              <div><h1>Official Wage Slip (Daily-Wage Employee)</h1><p className="page-subtitle">Exact locked BALSONS A4 template with live Amount in Words.</p></div>
              <button type="button" className="btn btn-primary" onClick={() => window.print()}><Printer size={15} /> Print / Save PDF (A4)</button>
            </div>
            <WageSlipTemplate
              slipNo="BHLS-PAY-26-27-0002-07" monthLabel="November 2026" paidDate="07-12-2026"
              workerName="Ramesh Nayak" empNo="BHLS-EMP-0014" trade="Rigger" dailyRate={650}
              doj="10-02-2026" mobileMasked="98xxxxxx21" bankMasked="SBI xxxx2290" paymentMode="Bank transfer"
              daysWorked={24} paidHolidays={1} absent={1} otHours={10} otRate={162.5}
              advances={[
                { ref: 'BHLS-ADV-26-27-0007', date: '12-10-2026', purpose: 'Festival', given: 3000, prev: 500, curr: 500, bal: 2000, next: 500 },
                { ref: 'BHLS-ADV-26-27-0011', date: '03-11-2026', purpose: 'Travel to site', given: 2000, prev: 0, curr: 1000, bal: 1000, next: 1000 },
              ]}
              netPayWords={amountInWordsINR(16375)}
            />
          </>
        )}

        {activePage === 'ledgers' && (
          <div className="panel">
            <div className="panel-header"><h3>Five Distinct Payroll Ledgers (Risk-Blueprint §3.1)</h3><StatusBadge label="LOCKED SEPARATION" variant="teal" /></div>
            <div className="table-scroll"><table className="data-table">
              <thead><tr><th>Ledger</th><th>Rule</th><th>Protection</th></tr></thead>
              <tbody>
                <tr><td><strong>1. Earnings</strong></td><td>Effective-dated approved salary / daily rate × verified attendance</td><td>Unapproved components DISABLED</td></tr>
                <tr><td><strong>2. Cash Advances</strong></td><td>Issued via ADV voucher — never treated as earned wages</td><td>Separate balance tracking</td></tr>
                <tr><td><strong>3. Advance Recoveries</strong></td><td>Linked to original ADV reference (ARV)</td><td>Capped at outstanding balance</td></tr>
                <tr><td><strong>4. Deductions</strong></td><td>PF / ESIC / PT / TDS / Canteen (DED)</td><td>Statutory ceiling enforced</td></tr>
                <tr><td><strong>5. Actual Payments</strong></td><td>Bank reference recorded on PAY voucher</td><td>Printing never records payment</td></tr>
              </tbody>
            </table></div>
          </div>
        )}
      </AppShell>

      <Modal open={advModalOpen} title="Issue Cash Advance Voucher (ADV)" onClose={() => setAdvModalOpen(false)} footer={<><button type="button" className="btn btn-ghost" onClick={() => setAdvModalOpen(false)}>Cancel</button><button type="submit" form="adv-form" className="btn btn-primary">Issue ADV</button></>}>
        <form id="adv-form" className="form-grid" onSubmit={async (e) => {
          e.preventDefault();
          const amt = Number(advForm.amount);
          const date = formatDateIN(new Date());
          let ref = `BHLS-ADV-${fy}-${String(advances.length + 12).padStart(4, '0')}`;
          if (isRemoteGasMode) {
            const alloc = await callApi<{ id: string }>('NUMBER_ALLOCATE', '03', { code: 'ADV' });
            if (!alloc.ok || !alloc.reference) { pushToast(alloc.message, 'error'); return; }
            ref = alloc.reference;
            const save = await callApi('PORTAL_APPEND', '03', {
              tab: 'Advances',
              record: { advRef: ref, empId: advForm.empId, date, purpose: advForm.purpose, amountGiven: amt, recoveredTotal: 0, balance: amt },
            });
            if (!save.ok) { pushToast(save.message, 'error'); return; }
          }
          setAdvances((p) => [{ ref, empId: advForm.empId, empName: advForm.empName, date, purpose: advForm.purpose, given: amt, recovered: 0 }, ...p]);
          setAdvModalOpen(false);
          pushToast(`Issued ${ref} (recorded separately from earnings).`);
        }}>
          <div className="form-field"><label className="form-label">Employee ID</label><input className="input mono" value={advForm.empId} onChange={(e) => setAdvForm({ ...advForm, empId: e.target.value })} required /></div>
          <div className="form-field"><label className="form-label">Employee Name</label><input className="input" value={advForm.empName} onChange={(e) => setAdvForm({ ...advForm, empName: e.target.value })} required /></div>
          <div className="form-field"><label className="form-label">Amount (₹)</label><input type="number" min={100} className="input" value={advForm.amount} onChange={(e) => setAdvForm({ ...advForm, amount: e.target.value })} required /></div>
          <div className="form-field full"><label className="form-label">Purpose <span className="req">*</span></label><input className="input" value={advForm.purpose} onChange={(e) => setAdvForm({ ...advForm, purpose: e.target.value })} required /></div>
        </form>
      </Modal>
      <ToastContainer toasts={toasts} onDismiss={(id) => setToasts((p) => p.filter((x) => x.id !== id))} />
    </>
  );
};
