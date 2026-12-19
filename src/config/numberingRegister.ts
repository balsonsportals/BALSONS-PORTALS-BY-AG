import type { NumberingSeriesDefinition } from '../types/eos';

// Complete Approved Register — Master-Numbering-Standard-v1.0.md
export const APPROVED_NUMBERING_REGISTER: NumberingSeriesDefinition[] = [
  // 00 · Admin / Master Control
  { portal: '00', code: 'USR', label: 'User Account', scope: 'PERMANENT' },
  { portal: '00', code: 'DEP', label: 'Department', scope: 'PERMANENT' },
  { portal: '00', code: 'DES', label: 'Designation', scope: 'PERMANENT' },
  { portal: '00', code: 'AREA', label: 'Work Area', scope: 'PERMANENT' },
  { portal: '00', code: 'APR', label: 'Approval Request', scope: 'ANNUAL' },
  { portal: '00', code: 'CIR', label: 'Management Circular', scope: 'ANNUAL' },
  { portal: '00', code: 'SCR', label: 'System Change Request', scope: 'ANNUAL' },
  { portal: '00', code: 'EXC', label: 'Risk Exception', scope: 'ANNUAL' },
  { portal: '00', code: 'REC', label: 'Recovery Request', scope: 'ANNUAL' },

  // 01 · Gate Entry
  { portal: '01', code: 'VIS', label: 'Visitor Master', scope: 'PERMANENT' },
  { portal: '01', code: 'VEH', label: 'Vehicle Master', scope: 'PERMANENT' },
  { portal: '01', code: 'DRV', label: 'Driver Master', scope: 'PERMANENT' },
  { portal: '01', code: 'GEM', label: 'Person Movement', scope: 'ANNUAL' },
  { portal: '01', code: 'EGP', label: 'Employee Gate Pass', scope: 'ANNUAL' },
  { portal: '01', code: 'CGP', label: 'Contractor Gate Pass', scope: 'ANNUAL' },
  { portal: '01', code: 'VP', label: 'Visitor Pass', scope: 'ANNUAL' },
  { portal: '01', code: 'VGP', label: 'Vehicle Pass', scope: 'ANNUAL' },
  { portal: '01', code: 'MIN', label: 'Material Inward', scope: 'ANNUAL' },
  { portal: '01', code: 'MOUT', label: 'Material Outward', scope: 'ANNUAL' },
  { portal: '01', code: 'RGP', label: 'Returnable Gate Pass', scope: 'ANNUAL', notes: 'Closes against original RGP across FYs' },
  { portal: '01', code: 'NRGP', label: 'Non-Returnable Gate Pass', scope: 'ANNUAL' },
  { portal: '01', code: 'GTM', label: 'Tool Movement', scope: 'ANNUAL' },
  { portal: '01', code: 'MUS', label: 'Daily Muster', scope: 'ANNUAL' },

  // 02 · HR
  { portal: '02', code: 'EMP', label: 'Employee (Monthly & Daily)', scope: 'PERMANENT', notes: 'Retain ID on category/area change or return' },
  { portal: '02', code: 'CON', label: 'Contractor', scope: 'PERMANENT' },
  { portal: '02', code: 'CW', label: 'Contract Worker', scope: 'PERMANENT' },
  { portal: '02', code: 'IDC', label: 'Card Inventory & Issue Record', scope: 'PERMANENT', notes: 'Cards append -C01, -C02 to EMP ID' },
  { portal: '02', code: 'QLF', label: 'Qualification Record', scope: 'PERMANENT' },
  { portal: '02', code: 'ERF', label: 'Employee Registration', scope: 'ANNUAL' },
  { portal: '02', code: 'JF', label: 'Joining Form', scope: 'ANNUAL' },
  { portal: '02', code: 'AGR', label: 'Employment Agreement', scope: 'ANNUAL' },
  { portal: '02', code: 'CRF', label: 'Contractor Registration', scope: 'ANNUAL' },
  { portal: '02', code: 'LV', label: 'Leave Application', scope: 'ANNUAL' },
  { portal: '02', code: 'TRF', label: 'Transfer', scope: 'ANNUAL' },
  { portal: '02', code: 'CLR', label: 'Employee Clearance', scope: 'ANNUAL' },
  { portal: '02', code: 'EXIT', label: 'Employee Exit', scope: 'ANNUAL' },

  // 03 · Payroll
  { portal: '03', code: 'ATT', label: 'Attendance Register', scope: 'ANNUAL' },
  { portal: '03', code: 'ATC', label: 'Attendance Correction', scope: 'ANNUAL' },
  { portal: '03', code: 'MPR', label: 'Monthly Payroll Run', scope: 'ANNUAL' },
  { portal: '03', code: 'DPRUN', label: 'Daily Wage Run', scope: 'ANNUAL' },
  { portal: '03', code: 'MPS', label: 'Monthly Salary Slip', scope: 'ANNUAL' },
  { portal: '03', code: 'DWS', label: 'Daily Wage Slip', scope: 'ANNUAL' },
  { portal: '03', code: 'ADV', label: 'Cash Advance Voucher', scope: 'ANNUAL' },
  { portal: '03', code: 'ARV', label: 'Advance Recovery', scope: 'ANNUAL', notes: 'Link to original advance' },
  { portal: '03', code: 'SRV', label: 'Salary Revision', scope: 'ANNUAL' },
  { portal: '03', code: 'WRV', label: 'Wage Rate Revision', scope: 'ANNUAL' },
  { portal: '03', code: 'DED', label: 'Deduction Voucher', scope: 'ANNUAL' },
  { portal: '03', code: 'PAY', label: 'Payment Voucher', scope: 'ANNUAL', notes: 'Preserve bank reference' },
  { portal: '03', code: 'ADJ', label: 'Payroll Adjustment', scope: 'ANNUAL' },
  { portal: '03', code: 'REV', label: 'Payment Reversal', scope: 'ANNUAL' },

  // 04 · Store
  { portal: '04', code: 'ITM', label: 'Item Master', scope: 'PERMANENT' },
  { portal: '04', code: 'MAT', label: 'Material Master', scope: 'PERMANENT' },
  { portal: '04', code: 'EQP', label: 'Equipment Master', scope: 'PERMANENT', notes: 'Preserve 264 tools: LF, PT, MT, HF, CC, ELE, SF, HT' },
  { portal: '04', code: 'LOC', label: 'Storage Location', scope: 'PERMANENT' },
  { portal: '04', code: 'GRN', label: 'Goods Receipt Note', scope: 'ANNUAL' },
  { portal: '04', code: 'MIS', label: 'Material Issue Slip', scope: 'ANNUAL' },
  { portal: '04', code: 'MRT', label: 'Material Return', scope: 'ANNUAL' },
  { portal: '04', code: 'TIS', label: 'Tool Issue', scope: 'ANNUAL' },
  { portal: '04', code: 'TRN', label: 'Tool Return', scope: 'ANNUAL' },
  { portal: '04', code: 'TAL', label: 'Tool Allocation', scope: 'ANNUAL' },
  { portal: '04', code: 'DC', label: 'Delivery Challan', scope: 'ANNUAL' },
  { portal: '04', code: 'SAJ', label: 'Stock Adjustment', scope: 'ANNUAL' },
  { portal: '04', code: 'STV', label: 'Stock Verification', scope: 'ANNUAL' },
  { portal: '04', code: 'DMG', label: 'Damage Report', scope: 'ANNUAL' },
  { portal: '04', code: 'MTR', label: 'Missing Tool Report', scope: 'ANNUAL' },
  { portal: '04', code: 'CAL', label: 'Calibration Record', scope: 'ANNUAL' },
  { portal: '04', code: 'TIN', label: 'Tool Inspection', scope: 'ANNUAL' },

  // 05 · Purchase
  { portal: '05', code: 'VEN', label: 'Vendor Master', scope: 'PERMANENT' },
  { portal: '05', code: 'PI', label: 'Purchase Indent', scope: 'ANNUAL' },
  { portal: '05', code: 'MR', label: 'Material Requisition', scope: 'ANNUAL' },
  { portal: '05', code: 'RFQ', label: 'Request for Quotation', scope: 'ANNUAL' },
  { portal: '05', code: 'QTN', label: 'Quotation Register', scope: 'ANNUAL' },
  { portal: '05', code: 'CS', label: 'Comparative Statement', scope: 'ANNUAL' },
  { portal: '05', code: 'PO', label: 'Purchase Order', scope: 'ANNUAL', notes: 'Open orders retain original PO across FYs' },
  { portal: '05', code: 'PAP', label: 'Purchase Approval', scope: 'ANNUAL' },
  { portal: '05', code: 'DFL', label: 'Delivery Follow-up', scope: 'ANNUAL' },
  { portal: '05', code: 'VEV', label: 'Vendor Evaluation', scope: 'ANNUAL' },
  { portal: '05', code: 'PRT', label: 'Purchase Return', scope: 'ANNUAL' },

  // 06 · Operations
  { portal: '06', code: 'PRJ', label: 'Project', scope: 'PERMANENT' },
  { portal: '06', code: 'WO', label: 'Internal Work Order', scope: 'PERMANENT', notes: 'Areas: WFL, AFL, MS (MS-FFA, MS-FMG, MS-GAN), DS' },
  { portal: '06', code: 'WP', label: 'Work Package', scope: 'PERMANENT' },
  { portal: '06', code: 'DPR', label: 'Daily Progress Report', scope: 'ANNUAL' },
  { portal: '06', code: 'MPD', label: 'Manpower Deployment', scope: 'ANNUAL' },
  { portal: '06', code: 'EPD', label: 'Equipment Deployment', scope: 'ANNUAL' },
  { portal: '06', code: 'WAL', label: 'Work Allocation', scope: 'ANNUAL' },
  { portal: '06', code: 'SHO', label: 'Shift Handover', scope: 'ANNUAL' },
  { portal: '06', code: 'BDR', label: 'Breakdown Report', scope: 'ANNUAL' },
  { portal: '06', code: 'DTM', label: 'Downtime', scope: 'ANNUAL' },
  { portal: '06', code: 'MNT', label: 'Maintenance Request', scope: 'ANNUAL' },
  { portal: '06', code: 'OMR', label: 'Material Requirement', scope: 'ANNUAL' },
  { portal: '06', code: 'WCR', label: 'Work Completion Report', scope: 'ANNUAL' },
  { portal: '06', code: 'PDR', label: 'Productivity Report', scope: 'ANNUAL' },

  // 07 · Safety
  { portal: '07', code: 'JPR', label: 'JTRWF Permit Register Entry', scope: 'ANNUAL', notes: 'Register entry only — JTRWF alone issues permits' },
  { portal: '07', code: 'IND', label: 'Induction', scope: 'ANNUAL' },
  { portal: '07', code: 'TBT', label: 'Toolbox Talk', scope: 'ANNUAL' },
  { portal: '07', code: 'JSA', label: 'Job Safety Analysis', scope: 'ANNUAL' },
  { portal: '07', code: 'RA', label: 'Risk Assessment', scope: 'ANNUAL' },
  { portal: '07', code: 'SIN', label: 'Safety Inspection', scope: 'ANNUAL' },
  { portal: '07', code: 'INC', label: 'Incident Report', scope: 'ANNUAL' },
  { portal: '07', code: 'NMR', label: 'Near-Miss Report', scope: 'ANNUAL' },
  { portal: '07', code: 'OBS', label: 'Safety Observation', scope: 'ANNUAL' },
  { portal: '07', code: 'PPE', label: 'PPE Issue', scope: 'ANNUAL' },
  { portal: '07', code: 'STR', label: 'Safety Training', scope: 'ANNUAL' },
  { portal: '07', code: 'CAPA', label: 'Corrective Action', scope: 'ANNUAL' },
  { portal: '07', code: 'MED', label: 'Medical Fitness Record', scope: 'ANNUAL' },
  { portal: '07', code: 'ECR', label: 'Equipment Certificate Register', scope: 'ANNUAL' },
];

export function formatOfficialId(
  code: string,
  serial: number,
  scope: 'PERMANENT' | 'ANNUAL',
  fy?: string | null,
): string {
  const padded = serial >= 10000 ? String(serial) : String(serial).padStart(4, '0');
  if (scope === 'PERMANENT') {
    return `BHLS-JUP-${code}-${padded}`;
  }
  return `BHLS-JUP-${code}-${fy || '26-27'}-${padded}`;
}
