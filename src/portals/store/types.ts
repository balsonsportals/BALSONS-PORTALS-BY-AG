// Portal 04 · Store & Tools Types — ALL 17 Master Numbering Standard v1.0 codes
// Permanent: ITM, MAT, EQP, LOC
// Annual: GRN, MIS, MRT, TIS, TRN, TAL, DC, SAJ, STV, DMG, MTR, CAL, TIN

export type ToolCategory = 'LF' | 'PT' | 'MT' | 'HF' | 'CC' | 'ELE' | 'SF' | 'HT';

export const TOOL_CATEGORIES: Array<{ code: ToolCategory; label: string; count: number }> = [
  { code: 'LF', label: 'Lifting Gear', count: 48 },
  { code: 'PT', label: 'Power Tools', count: 36 },
  { code: 'MT', label: 'Measuring Tools', count: 28 },
  { code: 'HF', label: 'Hydraulic & Force', count: 32 },
  { code: 'CC', label: 'Chains & Clamps', count: 30 },
  { code: 'ELE', label: 'Electrical Tools', count: 24 },
  { code: 'SF', label: 'Safety Equipment', count: 26 },
  { code: 'HT', label: 'Hand Tools', count: 40 },
]; // Total = 264 original tool IDs preserved

export type ToolStatus = 'AVAILABLE' | 'ISSUED' | 'ALLOCATED' | 'DAMAGED' | 'MISSING' | 'CALIBRATION_DUE';

export interface ToolRecord {
  id: string; // e.g. LF-001, HT-040 (preserved original ID)
  eqpRef: string; // BHLS-JUP-EQP-0001..0264
  category: ToolCategory;
  name: string;
  location: string; // LOC code
  status: ToolStatus;
  issuedTo?: string; // EMP ID or Work Area
  workOrder?: string; // WO ref
  calibrationDue?: string;
  lastActionRef?: string; // TIS/TRN/TAL/DMG/MTR/CAL/TIN
  version: number;
}

export interface StockItemRecord {
  id: string; // BHLS-JUP-ITM-XXXX or BHLS-JUP-MAT-XXXX
  kind: 'ITM' | 'MAT';
  name: string;
  unit: string;
  location: string;
  available: number;
  reserved: number;
  issued: number;
  damaged: number;
  unitRateInr: number;
  reorderLevel: number;
  version: number;
}

export interface StoreTransaction {
  id: string; // GRN, MIS, MRT, TIS, TRN, TAL, DC, SAJ, STV, DMG, MTR, CAL, TIN
  type: 'GRN' | 'MIS' | 'MRT' | 'TIS' | 'TRN' | 'TAL' | 'DC' | 'SAJ' | 'STV' | 'DMG' | 'MTR' | 'CAL' | 'TIN';
  itemOrToolId: string;
  itemName: string;
  quantity: number;
  recipientOrVendor: string;
  referenceDoc: string; // PO / WO / Challan
  status: 'COMPLETED' | 'OPEN' | 'NEEDS_FIX';
  createdAt: string;
  createdBy: string;
  note?: string;
}

export interface StoreSnapshot {
  activeFy: string;
  tools: ToolRecord[];
  items: StockItemRecord[];
  transactions: StoreTransaction[];
  categoryCounts: Array<{ code: ToolCategory; label: string; total: number; available: number; issued: number; damaged: number }>;
}
