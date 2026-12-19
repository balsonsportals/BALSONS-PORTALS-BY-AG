// Portal 02 · HR Complete Types — covers ALL 13 Master Numbering Standard v1.0 codes
// Permanent: EMP, CON, CW, IDC, QLF
// Annual: ERF, JF, AGR, CRF, LV, TRF, CLR, EXIT

import type { RecordState } from '../../types/eos';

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
  idProofLast4: string; // masked
  bankAccountLast4?: string; // masked
  bloodGroup: string;
  joiningDate: string;
  exitDate?: string;
  status: EmployeeStatus;
  inductionStatus: 'CLEARED' | 'PENDING' | 'EXPIRED'; // Safety (07) handover link
  activeCardRef: string; // BHLS-JUP-EMP-XXXX-C01, -C02, ...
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
  id: string; // Permanent BHLS-JUP-CON-XXXX
  crfRef: string; // Annual BHLS-JUP-CRF-YY-YY-XXXX
  companyName: string;
  contactPerson: string;
  phone: string;
  workArea: string;
  activeWorkers: number;
  status: 'ACTIVE' | 'SUSPENDED' | 'CLOSED';
  validTill: string;
  version: number;
}

export interface ContractWorkerRecord {
  id: string; // Permanent BHLS-JUP-CW-XXXX
  contractorId: string; // BHLS-JUP-CON-XXXX
  contractorName: string;
  fullName: string;
  phone: string;
  idProofLast4: string;
  workArea: string;
  skill: string;
  inductionStatus: 'CLEARED' | 'PENDING' | 'EXPIRED';
  status: 'ACTIVE' | 'EXITED';
  joinedAt: string;
  version: number;
}

export interface OnboardingRecord {
  id: string; // Annual BHLS-JUP-ERF-YY-YY-XXXX
  employeeId: string;
  employeeName: string;
  jfRef: string; // BHLS-JUP-JF-YY-YY-XXXX
  agrRef: string; // BHLS-JUP-AGR-YY-YY-XXXX
  checklist: {
    idProofVerified: boolean;
    agreementSigned: boolean;
    photoCaptured: boolean;
    bankDetailsMasked: boolean;
    safetyInductionRequested: boolean;
  };
  status: RecordState;
  createdAt: string;
  updatedAt: string;
  version: number;
}

export interface TransferRecord {
  id: string; // Annual BHLS-JUP-TRF-YY-YY-XXXX
  employeeId: string; // retained unchanged
  employeeName: string;
  fromCategory: EmploymentCategory;
  toCategory: EmploymentCategory;
  fromDepartment: string;
  toDepartment: string;
  fromWorkArea: string;
  toWorkArea: string;
  fromDesignation: string;
  toDesignation: string;
  effectiveDate: string;
  reason: string;
  status: RecordState;
  createdBy: string;
  createdAt: string;
}

export interface ClearanceRecord {
  id: string; // Annual BHLS-JUP-CLR-YY-YY-XXXX
  employeeId: string;
  employeeName: string;
  exitRef?: string; // Annual BHLS-JUP-EXIT-YY-YY-XXXX once finalized
  items: {
    storeToolsReturned: boolean;
    idCardSurrendered: boolean;
    attendanceVerified: boolean;
    advanceRecoveryChecked: boolean;
  };
  reason: string;
  status: RecordState;
  createdAt: string;
  finalizedAt?: string;
}

export interface CardIssueRecord {
  idcId: string; // Permanent BHLS-JUP-IDC-XXXX
  employeeId: string;
  employeeName: string;
  cardRef: string; // BHLS-JUP-EMP-XXXX-C01, -C02, ...
  reason: 'INITIAL_ISSUE' | 'LOST_REPLACEMENT' | 'DAMAGED_REPLACEMENT' | 'DATA_CHANGE';
  issuedAt: string;
  issuedBy: string;
  printCount: number;
  status: 'ACTIVE' | 'REVOKED';
  note?: string;
}

export interface QualificationRecord {
  id: string; // Permanent BHLS-JUP-QLF-XXXX
  employeeId: string;
  employeeName: string;
  title: string;
  issuer: string;
  validTill: string;
  status: 'VALID' | 'EXPIRING_SOON' | 'EXPIRED';
}

export interface LeaveRecord {
  id: string; // Annual BHLS-JUP-LV-YY-YY-XXXX
  employeeId: string;
  employeeName: string;
  fromDate: string;
  toDate: string;
  days: number;
  reason: string;
  status: RecordState;
  requestedAt: string;
}

export interface HrDocumentRecord {
  docRef: string;
  type: 'ERF' | 'JF' | 'AGR' | 'CRF' | 'LV' | 'TRF' | 'CLR' | 'EXIT' | 'IDC' | 'QLF';
  title: string;
  linkedId: string;
  linkedName: string;
  status: string;
  createdAt: string;
  createdBy: string;
  printCount: number;
  revision: number;
}

export interface HrSnapshot {
  activeFy: string;
  employees: EmployeeRecord[];
  contractors: ContractorRecord[];
  contractWorkers: ContractWorkerRecord[];
  onboarding: OnboardingRecord[];
  transfers: TransferRecord[];
  clearances: ClearanceRecord[];
  cards: CardIssueRecord[];
  qualifications: QualificationRecord[];
  leaves: LeaveRecord[];
  documents: HrDocumentRecord[];
}
