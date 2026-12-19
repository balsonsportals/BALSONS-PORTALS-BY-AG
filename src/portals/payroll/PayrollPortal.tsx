import React, { useState } from 'react';
import { FileText, LayoutDashboard, Printer, ShieldCheck, Wallet } from 'lucide-react';
import { AppShell, type NavItem } from '../../components/layout/AppShell';
import { KpiCard } from '../../components/ui/KpiCard';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { SalarySlipTemplate, WageSlipTemplate } from '../../components/print/BalsonsDocTemplates';
import { formatINR } from '../../config/constants';

export const PayrollPortal: React.FC<{ portalSwitcher?: React.ReactNode }> = ({ portalSwitcher }) => {
  const [activePage, setActivePage] = useState('salary-slip');

  const navItems: NavItem[] = [
    { id: 'dashboard', label: 'Payroll Dashboard', icon: <LayoutDashboard size={17} />, group: 'Overview' },
    { id: 'salary-slip', label: 'Salary Slip (Monthly)', icon: <FileText size={17} />, group: 'Locked Slips' },
    { id: 'wage-slip', label: 'Wage Slip (Daily)', icon: <Wallet size={17} />, group: 'Locked Slips' },
    { id: 'ledgers', label: '5 Separate Ledgers', icon: <ShieldCheck size={17} />, group: 'Controls' },
  ];

  return (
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
              <p className="page-subtitle">
                Single 12-hour shift · Independent Finance maker-checker approval (RT01) · Official locked A4 Salary &amp; Wage slips.
              </p>
            </div>
            <div className="page-actions">
              <button type="button" className="btn btn-secondary" onClick={() => setActivePage('salary-slip')}>
                View Salary Slip
              </button>
              <button type="button" className="btn btn-primary" onClick={() => setActivePage('wage-slip')}>
                View Wage Slip
              </button>
            </div>
          </div>

          <div className="callout warning text-small">
            <strong>Maker-Checker Enforced (RT01):</strong> Central Admin holds zero automatic Finance release authority.
            Unapproved payroll calculation rules remain <strong>DISABLED</strong> until written Finance sign-off.
          </div>

          <div className="kpi-grid">
            <KpiCard label="Monthly Gross (Sample)" value={formatINR(21267)} meta="Net: ₹18,527.00" onClick={() => setActivePage('salary-slip')} />
            <KpiCard label="Daily Wage Gross (Sample)" value={formatINR(17875)} meta="Net: ₹16,375.00" onClick={() => setActivePage('wage-slip')} />
            <KpiCard label="Separate Ledgers" value="5" meta="Earnings / Adv / Rec / Ded / Pay" tone="success" onClick={() => setActivePage('ledgers')} />
            <KpiCard label="Shift Arrangement" value="12 hr" meta="Single shift only" />
          </div>
        </>
      )}

      {activePage === 'salary-slip' && (
        <>
          <div className="page-header no-print">
            <div>
              <h1>Official Salary Slip (Monthly Employee)</h1>
              <p className="page-subtitle">Exact locked BALSONS A4 template matching your approved reference PDF.</p>
            </div>
            <button type="button" className="btn btn-primary" onClick={() => window.print()}>
              <Printer size={15} /> Print / Save PDF (A4)
            </button>
          </div>
          <SalarySlipTemplate
            slipNo="BHLS-PAY-26-27-0001-01"
            monthLabel="November 2026"
            paidDate="07-12-2026"
            empName="Suresh Patil"
            empNo="BHLS-EMP-0001"
            designation="Site supervisor"
            department="Operations"
            doj="01-04-2025"
            uan="1012 3456 7890"
            esic="—"
            pan="ABCPP1234Q"
            bankMasked="SBI xxxx4417"
            daysInMonth={30}
            paidDays={29}
            lopDays={1}
            weeklyOffs={4}
            holidays={0}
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
            advances={[
              { ref: 'BHLS-ADV-26-27-0003', date: '05-08-2026', purpose: 'Medical', given: 5000, prev: 2000, curr: 1000, bal: 2000, next: 1000 },
            ]}
            netPayWords="Rupees Eighteen Thousand Five Hundred Twenty Seven Only"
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
            <div>
              <h1>Official Wage Slip (Daily-Wage Employee)</h1>
              <p className="page-subtitle">Exact locked BALSONS A4 template matching your approved reference PDF.</p>
            </div>
            <button type="button" className="btn btn-primary" onClick={() => window.print()}>
              <Printer size={15} /> Print / Save PDF (A4)
            </button>
          </div>
          <WageSlipTemplate
            slipNo="BHLS-PAY-26-27-0002-07"
            monthLabel="November 2026"
            paidDate="07-12-2026"
            workerName="Ramesh Nayak"
            empNo="BHLS-EMP-0014"
            trade="Rigger"
            dailyRate={650}
            doj="10-02-2026"
            mobileMasked="98xxxxxx21"
            bankMasked="SBI xxxx2290"
            paymentMode="Bank transfer"
            daysWorked={24}
            paidHolidays={1}
            absent={1}
            otHours={10}
            otRate={162.5}
            advances={[
              { ref: 'BHLS-ADV-26-27-0007', date: '12-10-2026', purpose: 'Festival', given: 3000, prev: 500, curr: 500, bal: 2000, next: 500 },
              { ref: 'BHLS-ADV-26-27-0011', date: '03-11-2026', purpose: 'Travel to site', given: 2000, prev: 0, curr: 1000, bal: 1000, next: 1000 },
            ]}
            netPayWords="Rupees Sixteen Thousand Three Hundred Seventy Five Only"
          />
        </>
      )}

      {activePage === 'ledgers' && (
        <div className="panel">
          <div className="panel-header"><h3>Five Distinct Payroll Ledgers (Risk-Blueprint §3.1)</h3><StatusBadge label="LOCKED SEPARATION" variant="teal" /></div>
          <div className="table-scroll">
            <table className="data-table">
              <thead><tr><th>Ledger</th><th>Rule</th><th>Protection</th></tr></thead>
              <tbody>
                <tr><td><strong>1. Earnings</strong></td><td>Effective-dated approved salary / daily rate × verified attendance</td><td>Unapproved components DISABLED</td></tr>
                <tr><td><strong>2. Cash Advances</strong></td><td>Issued via ADV voucher — never treated as earned wages</td><td>Separate balance tracking</td></tr>
                <tr><td><strong>3. Advance Recoveries</strong></td><td>Linked to original ADV reference (ARV)</td><td>Capped at outstanding balance</td></tr>
                <tr><td><strong>4. Deductions</strong></td><td>PF / ESIC / PT / TDS / Canteen (DED)</td><td>Statutory ceiling enforced</td></tr>
                <tr><td><strong>5. Actual Payments</strong></td><td>Bank reference recorded on PAY voucher</td><td>Printing never records payment</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </AppShell>
  );
};
