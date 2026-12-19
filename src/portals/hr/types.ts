// Portal 02 · HR Types — aligned with Master-Numbering-Standard-v1.0 & Project-Plan.md §4

export type EmploymentCategory = 'MONTHLY_EMPLOYEE' | 'DAILY_WAGE_EMPLOYEE';
export type EmployeeStatus = 'ACTIVE' | 'ON_LEAVE' | 'EXITED' | 'SUSPENDED';

export interface EmployeeRecord {
  id: string; // Permanent BHLS-JUP-EMP-XXXX (never reassigned)
  fullName: string;
  fatherName: string;
  category: EmploymentCategory;
  department: string;
  designation: string;
  workArea: string; // WFL, AFL, MS-FFA, MS-FMG, MS-GAN, DS
  phone: string;
  idProofLast4: string; // masked; full Aadhaar/ID never shown in lists
  bloodGroup: string;
  joiningDate: string; // YYYY-MM-DD
  exitDate?: string;
  status: EmployeeStatus;
  inductionStatus: 'CLEARED' | 'PENDING' | 'EXPIRED'; // links to Safety (07)
  activeCardRef: string; // e.g. BHLS-JUP-EMP-0001-C01
  cardCount: number;
  photoInitials: string;
  history: Array<{
    date: string;
    event: string;
    note: string;
    actor: string;
  }>;
  version: number;
  updatedAt: string;
}

export interface ContractorRecord {
  id: string; // BHLS-JUP-CON-XXXX
  companyName: string;
  contactPerson: string;
  phone: string;
  workArea: string;
  activeWorkers: number;
  status: 'ACTIVE' | 'SUSPENDED' | 'CLOSED';
  validTill: string;
  version: number;
}

export interface CardIssueRecord {
  idcId: string; // BHLS-JUP-IDC-XXXX
  employeeId: string;
  employeeName: string;
  cardRef: string; // BHLS-JUP-EMP-XXXX-C01, -C02, ...
  reason: 'INITIAL_ISSUE' | 'LOST_REPLACEMENT' | 'DAMAGED_REPLACEMENT' | 'DATA_CHANGE';
  issuedAt: string;
  issuedBy: string;
  status: 'ACTIVE' | 'REVOKED';
  note?: string;
}

export interface QualificationRecord {
  id: string; // BHLS-JUP-QLF-XXXX
  employeeId: string;
  employeeName: string;
  title: string;
  issuer: string;
  validTill: string;
  status: 'VALID' | 'EXPIRING_SOON' | 'EXPIRED';
}

export interface LeaveRecord {
  id: string; // BHLS-JUP-LV-YY-YY-XXXX
  employeeId: string;
  employeeName: string;
  fromDate: string;
  toDate: string;
  days: number;
  reason: string;
  status: 'PENDING_APPROVAL' | 'APPROVED' | 'NEEDS_FIX' | 'CANCELLED';
  requestedAt: string;
}

export interface HrSnapshot {
  activeFy: string;
  employees: EmployeeRecord[];
  contractors: ContractorRecord[];
  cards: CardIssueRecord[];
  qualifications: QualificationRecord[];
  leaves: LeaveRecord[];
  duplicateAlerts: number;
}
