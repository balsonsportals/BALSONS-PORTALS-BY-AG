import type { PortalMeta } from '../types/eos';

// Fixed Management-Confirmed Configuration (Project-Plan.md §Fixed configuration)
export const EOS_CONFIG = {
  brandName: 'BALSONS',
  brandFull: 'BALSONS HEAVY LIFT & SHIFT',
  brandMotto: 'Difficult We Do Easily, Impossible Takes Little Time...!',
  systemName: 'BALSONS EOS V2',
  siteName: 'Jupiter JTRWF',
  brandPrefix: 'BHLS',
  projectCode: 'JUP',
  adminEmail: 'BALSONSPORTALS@GMAIL.COM',
  adminLoginId: 'ADMIN',
  adminInternalId: 'BHLS-JUP-USR-0001',
  timezone: 'Asia/Kolkata',
  currency: 'INR',
  currencySymbol: '₹',
  financialYearFormat: 'YY-YY',
  defaultFy: '26-27',
  shiftModel: 'Single 12-hour shift',
  sessionExpiryHours: 12,
  inactivityTimeoutMinutes: 30,
  pinLength: 6,
  maxPinFailures: 5,
  lockoutMinutes: 15,
  syncTargetSeconds: 30,
  gateOfflineMaxMinutes: 15,
  gateOfflineMaxRecords: 50,
  environment: (((import.meta.env.VITE_EOS_ENV as string | undefined) || 'TEST').toUpperCase() === 'PROD' ? 'PROD' : 'TEST') as 'TEST' | 'PROD',
};

// Portal metadata (phase numbers determine build order; portal numbers stay fixed)
export const PORTALS: PortalMeta[] = [
  {
    code: '00',
    slug: 'admin',
    name: 'Admin / Master Control',
    shortName: 'Admin',
    phase: 2,
    status: 'ACTIVE',
    description: 'Governance, Risk & Exception Control Centre, emergency locks, users, numbering and reconciliation.',
  },
  {
    code: '01',
    slug: 'gate',
    name: 'Gate Entry',
    shortName: 'Gate',
    phase: 4,
    status: 'ACTIVE',
    description: 'Mobile English/Hindi/Odia movement control, passes, materials, tools and limited 15-min/50-record offline buffer.',
  },
  {
    code: '02',
    slug: 'hr',
    name: 'Human Resources',
    shortName: 'HR',
    phase: 3,
    status: 'ACTIVE',
    description: 'Employees, contractors, daily labour, CR80 duplex QR ID cards, qualifications and exits.',
  },
  {
    code: '03',
    slug: 'payroll',
    name: 'Payroll',
    shortName: 'Payroll',
    phase: 9,
    status: 'ACTIVE',
    description: 'Monthly salary & daily wages, five distinct ledgers, independent Finance maker-checker approval and A4 slips.',
  },
  {
    code: '04',
    slug: 'store',
    name: 'Store & Tools',
    shortName: 'Store',
    phase: 5,
    status: 'ACTIVE',
    description: '264-tool master (LF/PT/MT/HF/CC/ELE/SF/HT), GRN, issue, return, allocation and calibration.',
  },
  {
    code: '05',
    slug: 'purchase',
    name: 'Purchase',
    shortName: 'Purchase',
    phase: 6,
    status: 'ACTIVE',
    description: 'Indents, RFQs, quote comparisons, GST/freight, PO approvals and partial delivery tracking.',
  },
  {
    code: '06',
    slug: 'operations',
    name: 'Operations',
    shortName: 'Operations',
    phase: 7,
    status: 'ACTIVE',
    description: 'WFL, AFL, Die Shop & Machine Shop (FFG Axle, FFG/MAG, Gantry Operations) under single 12-hour shift.',
  },
  {
    code: '07',
    slug: 'safety',
    name: 'Safety & Compliance',
    shortName: 'Safety',
    phase: 8,
    status: 'ACTIVE',
    description: 'JTRWF-issued permit register (evidence only — zero BALSONS permit issuance), inductions, incidents and CAPA.',
  },
];

// Current Financial Year in Asia/Kolkata (April–March)
export function getCurrentFinancialYear(date = new Date()): string {
  const formatter = new Intl.DateTimeFormat('en-IN', {
    timeZone: EOS_CONFIG.timezone,
    year: 'numeric',
    month: 'numeric',
  });
  const parts = formatter.formatToParts(date);
  const year = Number(parts.find((p) => p.type === 'year')?.value ?? date.getFullYear());
  const month = Number(parts.find((p) => p.type === 'month')?.value ?? date.getMonth() + 1);
  const startYear = month >= 4 ? year : year - 1;
  const endYear = startYear + 1;
  return `${String(startYear).slice(-2)}-${String(endYear).slice(-2)}`;
}

// Format date as DD-MM-YYYY (Asia/Kolkata)
export function formatDateIN(iso: string | Date): string {
  const d = typeof iso === 'string' ? new Date(iso) : iso;
  if (Number.isNaN(d.getTime())) return '—';
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: EOS_CONFIG.timezone,
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(d);
  return parts.replace(/\//g, '-');
}

// Format date & 24-hour time (Asia/Kolkata)
export function formatDateTimeIN(iso: string | Date): string {
  const d = typeof iso === 'string' ? new Date(iso) : iso;
  if (Number.isNaN(d.getTime())) return '—';
  const time = new Intl.DateTimeFormat('en-GB', {
    timeZone: EOS_CONFIG.timezone,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(d);
  return `${formatDateIN(d)} ${time}`;
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(amount);
}
