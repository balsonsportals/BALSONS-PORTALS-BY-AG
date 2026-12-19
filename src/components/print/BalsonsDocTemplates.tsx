// Exact Official BALSONS Document Templates matching attached PDFs:
// 1. BalsonsDocShell (Official Letterhead + dual teal/red bar + footer motto)
// 2. PurchaseOrderTemplate (Portal 05 · Purchase)
// 3. SalarySlipTemplate (Portal 03 · Payroll — Monthly Employee)
// 4. WageSlipTemplate (Portal 03 · Payroll — Daily-Wage Employee)
// 5. MaterialChallanTemplate (Portal 04 · Store — 12-row Returnable Challan)

import React from 'react';

export const BALSONS_COMPANY = {
  legalName: 'Balsons Heavy Lift & Shift (BHLS)',
  shortUpper: 'BALSONS HEAVY LIFT & SHIFT',
  regOff: [
    'Reg. Off: Shop no. 4, Creative Paradise,',
    'Near Shani Mandir, Plot 13, CDC Purna Nagar,',
    'Chinchwad Pune Maharashtra India 411019',
    'Ph: +91 9860099326/+91 9527399199',
    'Email : info@balsonsheavylift.com',
    'Website: www.balsonsheavylift.com',
  ],
  billAddress: [
    'At- Manjarwadi, Post- Narayan gaon,',
    'Tal- Junner Dist-pune- 410504',
  ],
  gstin: '27AOZPM9947H2ZS · State code 27',
  jtrwfName: 'Jupiter Tatravagonka Railwheel Factory Private Limited (JTRWFPL)',
  jtrwfAddress: 'Haladiapada (Haldiapada), Khordha Tahasil, District Khurda, Odisha 752056 India',
  jtrwfGstin: '21AAFCB3592A1Z9',
  motto: 'Difficult we do easily impossible takes little time…!',
  signatory: 'PRASHANT',
};

const fmt = (n: number) =>
  n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const BalsonsDocShell: React.FC<{
  title: string;
  subtitle: string;
  stampText?: string;
  showServicesStrip?: boolean;
  footerLeft: string;
  footerRight: string;
  children: React.ReactNode;
}> = ({ title, subtitle, stampText, showServicesStrip, footerLeft, footerRight, children }) => (
  <article className="bdoc-sheet">
    <div className="bdoc-letterhead">
      <div className="bdoc-logo-wrap">
        <img src="/assets/balsons-logo.jpg" alt="BALSONS Heavy Lift & Shift" />
      </div>
      <div className="bdoc-company-addr">
        {BALSONS_COMPANY.regOff.map((line, i) => (
          <div key={i}>{line}</div>
        ))}
      </div>
    </div>

    <div className="bdoc-divider">
      <div className="bdoc-divider-teal" />
      <div className="bdoc-divider-red" />
    </div>

    {showServicesStrip && (
      <>
        <div className="bdoc-spec-strip">
          <div className="bdoc-spec-title">Specialized in….</div>
          <div>
            <div>▪ Heavy Cargo Lifters, Movers &amp; Erectors</div>
            <div>▪ Loading, Unloading, Internal Shifting of Cargo</div>
            <div>▪ Dismantling, Erection, Assembly &amp; Commissioning</div>
            <div>▪ Plant Relocation on Turnkey Basis.</div>
          </div>
          <div>
            <div>▪ Project Logistics, Project Engineering</div>
            <div>▪ Heavy Project handling</div>
            <div>▪ Heavy Crane &amp; Gantry Supplier</div>
          </div>
        </div>
        <div className="bdoc-sectors">
          Automobile, Forging, Stamping, Petrochemical, Ports, Steel, Railways, Power, Off-Shore Services, Civil Sectors.
        </div>
      </>
    )}

    <div className="bdoc-title-row">
      <div>
        <div className="bdoc-title">{title}</div>
        <div className="bdoc-subtitle">{subtitle}</div>
      </div>
      {stampText && <div className="bdoc-red-stamp">{stampText}</div>}
    </div>

    {children}

    <div className="bdoc-footer">
      <span className="mono">{footerLeft}</span>
      <span className="bdoc-motto">{BALSONS_COMPANY.motto}</span>
      <span>{footerRight}</span>
    </div>
  </article>
);

/* 1. PURCHASE ORDER TEMPLATE (Portal 05) */
export interface PoLineItem {
  sr: number;
  description: string;
  unit: string;
  qty: number;
  rate: number;
  gstPct: number;
}

export const PurchaseOrderTemplate: React.FC<{
  poNo: string;
  poDate: string;
  revision: number;
  deliverBy: string;
  vendorName: string;
  vendorAddr: string;
  vendorGstin: string;
  taxLabel?: string;
  items: PoLineItem[];
  amountInWords: string;
  terms: string[];
  approvedDate: string;
}> = ({
  poNo,
  poDate,
  revision,
  deliverBy,
  vendorName,
  vendorAddr,
  vendorGstin,
  taxLabel = 'CGST + SGST · Maharashtra',
  items,
  amountInWords,
  terms,
  approvedDate,
}) => {
  const subtotal = items.reduce((s, x) => s + x.qty * x.rate, 0);
  const totalGst = items.reduce((s, x) => s + (x.qty * x.rate * x.gstPct) / 100, 0);
  const cgst = totalGst / 2;
  const sgst = totalGst / 2;
  const grandTotal = subtotal + totalGst;

  return (
    <BalsonsDocShell
      title="PURCHASE ORDER"
      subtitle="Original"
      stampText={taxLabel}
      footerLeft={`${poNo} · rev ${revision}`}
      footerRight={`Approved ${approvedDate}`}
    >
      <div className="bdoc-meta-grid">
        <div className="bdoc-meta-cell"><div className="bdoc-meta-label">PO NO.</div><div className="bdoc-meta-val mono">{poNo}</div></div>
        <div className="bdoc-meta-cell"><div className="bdoc-meta-label">PO DATE</div><div className="bdoc-meta-val">{poDate}</div></div>
        <div className="bdoc-meta-cell"><div className="bdoc-meta-label">REVISION</div><div className="bdoc-meta-val">{revision}</div></div>
        <div className="bdoc-meta-cell"><div className="bdoc-meta-label">DELIVER BY</div><div className="bdoc-meta-val">{deliverBy}</div></div>
      </div>

      <div className="bdoc-party-grid">
        <div className="bdoc-party-box">
          <div className="bdoc-pill-teal">TO (VENDOR)</div>
          <div><strong>{vendorName}</strong></div>
          <div>{vendorAddr}</div>
          <div><strong>GSTIN - {vendorGstin}</strong></div>
        </div>
        <div className="bdoc-party-box">
          <div className="bdoc-pill-red">BILL TO</div>
          <div><strong>{BALSONS_COMPANY.legalName}</strong></div>
          {BALSONS_COMPANY.billAddress.map((l, i) => <div key={i}>{l}</div>)}
          <div><strong>GSTIN – {BALSONS_COMPANY.gstin}</strong></div>
        </div>
      </div>

      <div className="bdoc-deliver-bar">
        <span className="bdoc-pill-teal" style={{ marginBottom: 0 }}>DELIVER TO</span>
        <span>{BALSONS_COMPANY.shortUpper}, {BALSONS_COMPANY.jtrwfAddress}</span>
      </div>

      <table className="bdoc-table">
        <thead>
          <tr>
            <th>SR. NO</th><th>DESCRIPTION</th><th>UNIT</th><th className="r">QTY.</th><th className="r">RATE (₹)</th><th className="r">GST</th><th className="r">AMOUNT (₹)</th>
          </tr>
        </thead>
        <tbody>
          {items.map((it) => (
            <tr key={it.sr}>
              <td className="mono">{String(it.sr).padStart(2, '0')}</td>
              <td>{it.description}</td>
              <td>{it.unit}</td>
              <td className="r">{it.qty}</td>
              <td className="r">{fmt(it.rate)}</td>
              <td className="r">{it.gstPct}%</td>
              <td className="r">{fmt(it.qty * it.rate)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="bdoc-totals-wrap">
        <div className="bdoc-words-box">
          <div className="bdoc-meta-label">AMOUNT IN WORDS</div>
          <div style={{ fontWeight: 600, marginTop: 3 }}>{amountInWords}</div>
        </div>
        <table className="bdoc-table" style={{ marginBottom: 0 }}>
          <tbody>
            <tr><td>Subtotal</td><td className="r">{fmt(subtotal)}</td></tr>
            <tr><td>CGST</td><td className="r">{fmt(cgst)}</td></tr>
            <tr><td>SGST</td><td className="r">{fmt(sgst)}</td></tr>
          </tbody>
          <tfoot>
            <tr><td>TOTAL</td><td className="r">₹ {fmt(grandTotal)}</td></tr>
          </tfoot>
        </table>
      </div>

      <div className="bdoc-terms-box">
        <div className="bdoc-meta-label" style={{ marginBottom: 4 }}>TERMS</div>
        {terms.map((t, i) => <div key={i}>{i + 1}. {t}</div>)}
      </div>

      <div className="bdoc-sig-grid-2">
        <div className="bdoc-sig-box">
          <strong>For ({BALSONS_COMPANY.shortUpper})</strong>
          <div className="bdoc-sig-line">
            AUTHORISED SIGNATORY
            <div style={{ fontWeight: 500, fontStyle: 'italic' }}>{BALSONS_COMPANY.signatory}</div>
          </div>
        </div>
        <div className="bdoc-sig-box">
          <strong>Accepted by the vendor</strong>
          <div className="bdoc-sig-line">Signature, seal &amp; date</div>
        </div>
      </div>
    </BalsonsDocShell>
  );
};

/* 2. SALARY SLIP TEMPLATE (Portal 03 · Monthly Employee) */
export const SalarySlipTemplate: React.FC<{
  slipNo: string;
  monthLabel: string;
  paidDate: string;
  empName: string;
  empNo: string;
  designation: string;
  department: string;
  doj: string;
  uan: string;
  esic: string;
  pan: string;
  bankMasked: string;
  daysInMonth: number;
  paidDays: number;
  lopDays: number;
  weeklyOffs: number;
  holidays: number;
  earnings: Array<{ label: string; monthlyRate: number; earned: number }>;
  deductions: Array<{ label: string; amount: number | string }>;
  advances: Array<{ ref: string; date: string; purpose: string; given: number; prev: number; curr: number; bal: number; next: number }>;
  netPayWords: string;
  employerContrib: Array<{ label: string; amount: number | string }>;
}> = (p) => {
  const gross = p.earnings.reduce((s, e) => s + e.earned, 0);
  const totalDed = p.deductions.reduce((s, d) => s + (typeof d.amount === 'number' ? d.amount : 0), 0);
  const net = gross - totalDed;

  return (
    <BalsonsDocShell
      title="SALARY SLIP"
      subtitle={`Monthly-salaried employee · slip ${p.slipNo}`}
      stampText={p.monthLabel}
      footerLeft={p.slipNo}
      footerRight={`Paid ${p.paidDate}`}
    >
      <div className="bdoc-info-grid-2">
        <div className="bdoc-info-row"><span className="k">EMPLOYEE NAME</span><span className="v">{p.empName}</span></div>
        <div className="bdoc-info-row"><span className="k">EMPLOYEE NO.</span><span className="v mono">{p.empNo}</span></div>
        <div className="bdoc-info-row"><span className="k">DESIGNATION</span><span className="v">{p.designation}</span></div>
        <div className="bdoc-info-row"><span className="k">DEPARTMENT</span><span className="v">{p.department}</span></div>
        <div className="bdoc-info-row"><span className="k">SITE</span><span className="v">OR - JTRWFPL site</span></div>
        <div className="bdoc-info-row"><span className="k">DATE OF JOINING</span><span className="v">{p.doj}</span></div>
        <div className="bdoc-info-row"><span className="k">UAN (PF)</span><span className="v mono">{p.uan}</span></div>
        <div className="bdoc-info-row"><span className="k">ESIC IP NO.</span><span className="v">{p.esic}</span></div>
        <div className="bdoc-info-row"><span className="k">PAN</span><span className="v mono">{p.pan}</span></div>
        <div className="bdoc-info-row"><span className="k">BANK ACCOUNT</span><span className="v mono">{p.bankMasked}</span></div>
      </div>

      <div className="bdoc-att-strip">
        <div className="bdoc-att-cell"><div className="bdoc-meta-label">DAYS IN MONTH</div><div className="bdoc-att-val">{p.daysInMonth}</div></div>
        <div className="bdoc-att-cell"><div className="bdoc-meta-label">PAID DAYS</div><div className="bdoc-att-val">{p.paidDays}</div></div>
        <div className="bdoc-att-cell"><div className="bdoc-meta-label">LOSS OF PAY DAYS</div><div className="bdoc-att-val">{p.lopDays}</div></div>
        <div className="bdoc-att-cell"><div className="bdoc-meta-label">WEEKLY OFFS</div><div className="bdoc-att-val">{p.weeklyOffs}</div></div>
        <div className="bdoc-att-cell"><div className="bdoc-meta-label">HOLIDAYS</div><div className="bdoc-att-val">{p.holidays}</div></div>
      </div>

      <div className="bdoc-split-tables">
        <table className="bdoc-table">
          <thead><tr><th>EARNINGS</th><th className="r">MONTHLY RATE</th><th className="r">EARNED (₹)</th></tr></thead>
          <tbody>
            {p.earnings.map((e, i) => (
              <tr key={i}><td>{e.label}</td><td className="r">{fmt(e.monthlyRate)}</td><td className="r">{fmt(e.earned)}</td></tr>
            ))}
          </tbody>
          <tfoot><tr><td colSpan={2}>Gross earnings</td><td className="r">{fmt(gross)}</td></tr></tfoot>
        </table>

        <table className="bdoc-table">
          <thead><tr><th>DEDUCTIONS</th><th className="r">AMOUNT (₹)</th></tr></thead>
          <tbody>
            {p.deductions.map((d, i) => (
              <tr key={i}><td>{d.label}</td><td className="r">{typeof d.amount === 'number' ? fmt(d.amount) : d.amount}</td></tr>
            ))}
          </tbody>
          <tfoot><tr><td>Total deductions</td><td className="r">{fmt(totalDed)}</td></tr></tfoot>
        </table>
      </div>

      <div className="bdoc-net-box">
        <div>
          <div className="bdoc-meta-label">NET PAY IN WORDS</div>
          <div style={{ fontWeight: 600 }}>{p.netPayWords}</div>
        </div>
        <div className="bdoc-net-amount">NET PAY ₹ {fmt(net)}</div>
      </div>

      <table className="bdoc-table">
        <thead>
          <tr><th>ADVANCE DETAILS</th><th>DATE GIVEN</th><th>PURPOSE</th><th className="r">AMOUNT GIVEN</th><th className="r">RECOVERED EARLIER</th><th className="r">RECOVERED THIS SLIP</th><th className="r">BALANCE DUE</th><th className="r">NEXT INSTALMENT</th></tr>
        </thead>
        <tbody>
          {p.advances.map((a, i) => (
            <tr key={i}><td className="mono">{a.ref}</td><td>{a.date}</td><td>{a.purpose}</td><td className="r">{fmt(a.given)}</td><td className="r">{fmt(a.prev)}</td><td className="r">{fmt(a.curr)}</td><td className="r">{fmt(a.bal)}</td><td className="r">{fmt(a.next)}</td></tr>
          ))}
        </tbody>
      </table>

      <table className="bdoc-table">
        <thead><tr><th>PAID BY BALSONS ON TOP OF YOUR PAY (NOT DEDUCTED)</th><th className="r">AMOUNT (₹)</th></tr></thead>
        <tbody>
          {p.employerContrib.map((c, i) => (
            <tr key={i}><td>{c.label}</td><td className="r">{typeof c.amount === 'number' ? fmt(c.amount) : c.amount}</td></tr>
          ))}
        </tbody>
      </table>

      <div style={{ fontSize: 9.2, color: '#4A636B', marginBottom: 14 }}>
        PF wages = Basic + DA, up to the 25,000 ceiling. ESIC applies when monthly gross wages are 21,000 or less.
        Loss of pay: {p.lopDays} day(s). Earned = monthly rate × {p.paidDays} / {p.daysInMonth}, rounded to the rupee.
      </div>

      <div className="bdoc-sig-grid-2">
        <div className="bdoc-sig-box">
          <strong>For ({BALSONS_COMPANY.shortUpper})</strong>
          <div className="bdoc-sig-line">AUTHORISED SIGNATORY<div style={{ fontWeight: 500, fontStyle: 'italic' }}>{BALSONS_COMPANY.signatory}</div></div>
        </div>
        <div className="bdoc-sig-box">
          <strong>Received by the employee</strong>
          <div className="bdoc-sig-line">Signature &amp; date</div>
        </div>
      </div>
    </BalsonsDocShell>
  );
};

/* 3. WAGE SLIP TEMPLATE (Portal 03 · Daily-Wage Employee) */
export const WageSlipTemplate: React.FC<{
  slipNo: string;
  monthLabel: string;
  paidDate: string;
  workerName: string;
  empNo: string;
  trade: string;
  dailyRate: number;
  doj: string;
  mobileMasked: string;
  bankMasked: string;
  paymentMode: string;
  daysWorked: number;
  paidHolidays: number;
  absent: number;
  otHours: number;
  otRate: number;
  advances: Array<{ ref: string; date: string; purpose: string; given: number; prev: number; curr: number; bal: number; next: number }>;
  netPayWords: string;
}> = (p) => {
  const wages = p.daysWorked * p.dailyRate;
  const holidayPay = p.paidHolidays * p.dailyRate;
  const otPay = p.otHours * p.otRate;
  const gross = wages + holidayPay + otPay;
  const advRec = p.advances.reduce((s, a) => s + a.curr, 0);
  const net = gross - advRec;

  return (
    <BalsonsDocShell
      title="WAGE SLIP"
      subtitle={`Daily-wage employee · slip ${p.slipNo}`}
      stampText={p.monthLabel}
      footerLeft={p.slipNo}
      footerRight={`Paid ${p.paidDate}`}
    >
      <div className="bdoc-info-grid-2">
        <div className="bdoc-info-row"><span className="k">WORKER NAME</span><span className="v">{p.workerName}</span></div>
        <div className="bdoc-info-row"><span className="k">EMPLOYEE NO.</span><span className="v mono">{p.empNo}</span></div>
        <div className="bdoc-info-row"><span className="k">TRADE / DESIGNATION</span><span className="v">{p.trade}</span></div>
        <div className="bdoc-info-row"><span className="k">SITE</span><span className="v">OR - JTRWFPL site</span></div>
        <div className="bdoc-info-row"><span className="k">DAILY WAGE RATE</span><span className="v">₹ {fmt(p.dailyRate)}</span></div>
        <div className="bdoc-info-row"><span className="k">DATE OF JOINING</span><span className="v">{p.doj}</span></div>
        <div className="bdoc-info-row"><span className="k">MOBILE</span><span className="v mono">{p.mobileMasked}</span></div>
        <div className="bdoc-info-row"><span className="k">WAGE PERIOD</span><span className="v">{p.monthLabel}</span></div>
        <div className="bdoc-info-row"><span className="k">BANK ACCOUNT</span><span className="v mono">{p.bankMasked}</span></div>
        <div className="bdoc-info-row"><span className="k">PAYMENT MODE</span><span className="v">{p.paymentMode}</span></div>
      </div>

      <div className="bdoc-att-strip">
        <div className="bdoc-att-cell"><div className="bdoc-meta-label">DAYS WORKED</div><div className="bdoc-att-val">{p.daysWorked}</div></div>
        <div className="bdoc-att-cell"><div className="bdoc-meta-label">PAID HOLIDAYS</div><div className="bdoc-att-val">{p.paidHolidays}</div></div>
        <div className="bdoc-att-cell"><div className="bdoc-meta-label">ABSENT</div><div className="bdoc-att-val">{p.absent}</div></div>
        <div className="bdoc-att-cell"><div className="bdoc-meta-label">OVERTIME HOURS</div><div className="bdoc-att-val">{p.otHours}</div></div>
        <div className="bdoc-att-cell"><div className="bdoc-meta-label">OVERTIME RATE / H</div><div className="bdoc-att-val">{fmt(p.otRate)}</div></div>
      </div>

      <div className="bdoc-split-tables">
        <table className="bdoc-table">
          <thead><tr><th>EARNINGS</th><th className="r">RATE</th><th className="r">EARNED (₹)</th></tr></thead>
          <tbody>
            <tr><td>Wages ({p.daysWorked} days × {fmt(p.dailyRate)})</td><td className="r">{fmt(p.dailyRate)}</td><td className="r">{fmt(wages)}</td></tr>
            <tr><td>Paid holiday ({p.paidHolidays} day)</td><td className="r">{fmt(p.dailyRate)}</td><td className="r">{fmt(holidayPay)}</td></tr>
            <tr><td>Overtime ({p.otHours} h at double rate)</td><td className="r">{fmt(p.otRate)}</td><td className="r">{fmt(otPay)}</td></tr>
            <tr><td>Other allowance</td><td className="r"></td><td className="r">0.00</td></tr>
          </tbody>
          <tfoot><tr><td colSpan={2}>Gross earnings</td><td className="r">{fmt(gross)}</td></tr></tfoot>
        </table>

        <table className="bdoc-table">
          <thead><tr><th>DEDUCTIONS</th><th className="r">AMOUNT (₹)</th></tr></thead>
          <tbody>
            <tr><td>Advance recovery</td><td className="r">{fmt(advRec)}</td></tr>
            <tr><td>Canteen / mess</td><td className="r">0.00</td></tr>
            <tr><td>Other deduction</td><td className="r">0.00</td></tr>
          </tbody>
          <tfoot><tr><td>Total deductions</td><td className="r">{fmt(advRec)}</td></tr></tfoot>
        </table>
      </div>

      <div className="bdoc-net-box">
        <div>
          <div className="bdoc-meta-label">NET PAY IN WORDS</div>
          <div style={{ fontWeight: 600 }}>{p.netPayWords}</div>
        </div>
        <div className="bdoc-net-amount">NET PAY ₹ {fmt(net)}</div>
      </div>

      <table className="bdoc-table">
        <thead>
          <tr><th>ADVANCE DETAILS</th><th>DATE GIVEN</th><th>PURPOSE</th><th className="r">AMOUNT GIVEN</th><th className="r">RECOVERED EARLIER</th><th className="r">RECOVERED THIS SLIP</th><th className="r">BALANCE DUE</th><th className="r">NEXT INSTALMENT</th></tr>
        </thead>
        <tbody>
          {p.advances.map((a, i) => (
            <tr key={i}><td className="mono">{a.ref}</td><td>{a.date}</td><td>{a.purpose}</td><td className="r">{fmt(a.given)}</td><td className="r">{fmt(a.prev)}</td><td className="r">{fmt(a.curr)}</td><td className="r">{fmt(a.bal)}</td><td className="r">{fmt(a.next)}</td></tr>
          ))}
        </tbody>
      </table>

      <div style={{ fontSize: 9.2, color: '#4A636B', marginBottom: 14 }}>
        Overtime is paid at twice the ordinary hourly rate (daily rate / 8 hours × 2).
        PF and ESIC are not deducted for daily-wage employees.
      </div>

      <div className="bdoc-sig-grid-2">
        <div className="bdoc-sig-box">
          <strong>For ({BALSONS_COMPANY.shortUpper})</strong>
          <div className="bdoc-sig-line">AUTHORISED SIGNATORY<div style={{ fontWeight: 500, fontStyle: 'italic' }}>{BALSONS_COMPANY.signatory}</div></div>
        </div>
        <div className="bdoc-sig-box">
          <strong>Received by the employee</strong>
          <div className="bdoc-sig-line">Signature &amp; date</div>
        </div>
      </div>
    </BalsonsDocShell>
  );
};

/* 4. MATERIAL CHALLAN TEMPLATE (Portal 04 · Store — 12-row Returnable Challan) */
export const MaterialChallanTemplate: React.FC<{
  refNo: string;
  date: string;
  vehicle: string;
  expectedBackBy: string;
  items: Array<{ description: string; unit: string; qty: number | string; receivedBack?: string }>;
  totalSummary: string;
  note: string;
}> = ({ refNo, date, vehicle, expectedBackBy, items, totalSummary, note }) => {
  const padded = Array.from({ length: 12 }, (_, idx) => items[idx] || null);

  return (
    <BalsonsDocShell
      title="MATERIAL CHALLAN"
      subtitle="Returnable material · for job work"
      stampText="Not for sale - Returnable Material"
      showServicesStrip
      footerLeft="Page | 1"
      footerRight={refNo}
    >
      <div className="bdoc-meta-grid">
        <div className="bdoc-meta-cell"><div className="bdoc-meta-label">REF</div><div className="bdoc-meta-val mono">{refNo}</div></div>
        <div className="bdoc-meta-cell"><div className="bdoc-meta-label">DATE</div><div className="bdoc-meta-val">{date}</div></div>
        <div className="bdoc-meta-cell"><div className="bdoc-meta-label">VEHICLE</div><div className="bdoc-meta-val mono">{vehicle}</div></div>
        <div className="bdoc-meta-cell"><div className="bdoc-meta-label">EXPECTED BACK BY</div><div className="bdoc-meta-val">{expectedBackBy}</div></div>
      </div>

      <div className="bdoc-party-grid">
        <div className="bdoc-party-box">
          <div className="bdoc-pill-teal">TO</div>
          <div><strong>{BALSONS_COMPANY.jtrwfName}</strong></div>
          <div>{BALSONS_COMPANY.jtrwfAddress}</div>
          <div><strong>GSTIN - {BALSONS_COMPANY.jtrwfGstin}</strong></div>
        </div>
        <div className="bdoc-party-box">
          <div className="bdoc-pill-red">FROM</div>
          <div><strong>{BALSONS_COMPANY.legalName}</strong></div>
          {BALSONS_COMPANY.billAddress.map((l, i) => <div key={i}>{l}</div>)}
          <div><strong>GSTIN – {BALSONS_COMPANY.gstin}</strong></div>
        </div>
      </div>

      <div style={{ textAlign: 'center', fontWeight: 700, textDecoration: 'underline', fontSize: 10.5, margin: '8px 0 6px' }}>
        RETURNABLE MATERIAL
      </div>

      <table className="bdoc-table">
        <thead>
          <tr><th>SR. NO</th><th>DESCRIPTION</th><th>UNIT</th><th className="r">QTY.</th><th>RECEIVED BACK</th></tr>
        </thead>
        <tbody>
          {padded.map((it, idx) => (
            <tr key={idx}>
              <td className="mono">{String(idx + 1).padStart(2, '0')}</td>
              <td>{it ? it.description : ''}</td>
              <td>{it ? it.unit : ''}</td>
              <td className="r">{it ? it.qty : ''}</td>
              <td>{it?.receivedBack || ''}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <td colSpan={3}>TOTAL ({items.length} lines)</td>
            <td className="r" colSpan={2}>{totalSummary}</td>
          </tr>
        </tfoot>
      </table>

      <div className="bdoc-note-bar">{note}</div>

      <div className="bdoc-sig-grid-3">
        <div className="bdoc-sig-box">
          <strong>For ({BALSONS_COMPANY.shortUpper})</strong>
          <div className="bdoc-sig-line">AUTHORISED SIGNATORY<div style={{ fontWeight: 500, fontStyle: 'italic' }}>{BALSONS_COMPANY.signatory}</div></div>
        </div>
        <div className="bdoc-sig-box">
          <strong>Checked By</strong>
          <div className="bdoc-sig-line">Name &amp; signature</div>
        </div>
        <div className="bdoc-sig-box dashed">
          <strong>Client seal</strong>
        </div>
      </div>
    </BalsonsDocShell>
  );
};
