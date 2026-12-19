// Portal 04 · Store & Tools Local TEST Store
// Preserves ALL 264 tool IDs across LF, PT, MT, HF, CC, ELE, SF, HT
// Supports ALL 17 codes: ITM, MAT, EQP, LOC + GRN, MIS, MRT, TIS, TRN, TAL, DC, SAJ, STV, DMG, MTR, CAL, TIN

import { getCurrentFinancialYear } from '../../config/constants';
import { formatOfficialId } from '../../config/numberingRegister';
import type { ApiResponse } from '../../types/eos';
import {
  TOOL_CATEGORIES,
  type StockItemRecord,
  type StoreSnapshot,
  type StoreTransaction,
  type ToolCategory,
  type ToolRecord,
} from './types';

const STORE_STORAGE_KEY = 'balsons_eos_v2_store_test_db_v1';

const TOOL_NAMES: Record<ToolCategory, string[]> = {
  LF: ['Chain Pulley Block 5T', 'Webbing Sling 10T', 'D-Shackle 12T', 'Hydraulic Jack 20T'],
  PT: ['Angle Grinder 7"', 'Magnetic Drill', 'Impact Wrench 1"', 'Die Grinder'],
  MT: ['Digital Vernier 300mm', 'Micrometer 0-50mm', 'Dial Indicator', 'Laser Distance Meter'],
  HF: ['Torque Wrench 1000Nm', 'Hydraulic Puller 30T', 'Portapower Pump', 'Crimping Tool'],
  CC: ['Alloy Lifting Chain 2m', 'Beam Clamp 5T', 'Plate Lifting Clamp', 'Turnbuckle M24'],
  ELE: ['Clamp Meter', 'Insulation Tester', 'Soldering Station', 'Extension Drum 30m'],
  SF: ['Full Body Harness', 'Gas Detector', 'Arc Flash Shield', 'Safety Tripod'],
  HT: ['Spanner Set 6-32mm', 'Sledge Hammer 10lb', 'Pipe Wrench 24"', 'Torque Screwdriver'],
};

interface StoreDatabase {
  tools: ToolRecord[];
  items: StockItemRecord[];
  transactions: StoreTransaction[];
  counters: Record<string, number>;
}

function nowIso(): string {
  return new Date().toISOString();
}

function nextSerial(db: StoreDatabase, code: string): number {
  const next = (db.counters[code] || 0) + 1;
  db.counters[code] = next;
  return next;
}

function build264Tools(): ToolRecord[] {
  const tools: ToolRecord[] = [];
  let eqpSeq = 1;
  for (const cat of TOOL_CATEGORIES) {
    for (let i = 1; i <= cat.count; i++) {
      const names = TOOL_NAMES[cat.code];
      const name = names[(i - 1) % names.length];
      const id = `${cat.code}-${String(i).padStart(3, '0')}`;
      let status: ToolRecord['status'] = 'AVAILABLE';
      let issuedTo: string | undefined;
      let workOrder: string | undefined;
      if (i === 1 && (cat.code === 'LF' || cat.code === 'PT')) {
        status = 'ISSUED';
        issuedTo = 'BHLS-JUP-EMP-0001';
        workOrder = 'BHLS-JUP-WO-0011';
      } else if (cat.code === 'MT' && i <= 2) {
        status = 'CALIBRATION_DUE';
      } else if (cat.code === 'HT' && i === 12) {
        status = 'DAMAGED';
      }
      tools.push({
        id,
        eqpRef: formatOfficialId('EQP', eqpSeq++, 'PERMANENT'),
        category: cat.code,
        name: `${name} (${id})`,
        location: `LOC-${cat.code}`,
        status,
        issuedTo,
        workOrder,
        calibrationDue: cat.code === 'MT' || cat.code === 'HF' ? '2027-01-31' : undefined,
        version: 1,
      });
    }
  }
  return tools;
}

function seedStoreDb(): StoreDatabase {
  const now = nowIso();
  const fy = getCurrentFinancialYear();
  return {
    counters: {
      ITM: 4, MAT: 2, GRN: 1, MIS: 1, MRT: 0, TIS: 2, TRN: 0, TAL: 0, DC: 1, SAJ: 0, STV: 0, DMG: 1, MTR: 0, CAL: 1, TIN: 0,
    },
    tools: build264Tools(),
    items: [
      { id: 'BHLS-JUP-ITM-0001', kind: 'ITM', name: 'Hydraulic Seal Kit (Press)', unit: 'Set', location: 'LOC-A1', available: 18, reserved: 4, issued: 6, damaged: 0, unitRateInr: 4250, reorderLevel: 8, version: 1 },
      { id: 'BHLS-JUP-ITM-0002', kind: 'ITM', name: 'High-Tensile Bolt M24×120', unit: 'Pcs', location: 'LOC-B2', available: 140, reserved: 20, issued: 80, damaged: 2, unitRateInr: 185, reorderLevel: 50, version: 1 },
      { id: 'BHLS-JUP-MAT-0001', kind: 'MAT', name: 'Hydraulic Oil ISO VG 68', unit: 'Ltr', location: 'LOC-OIL', available: 220, reserved: 40, issued: 120, damaged: 0, unitRateInr: 245, reorderLevel: 100, version: 1 },
      { id: 'BHLS-JUP-MAT-0002', kind: 'MAT', name: 'Welding Electrode E7018', unit: 'Kg', location: 'LOC-WLD', available: 65, reserved: 10, issued: 35, damaged: 5, unitRateInr: 190, reorderLevel: 30, version: 1 },
    ],
    transactions: [
      { id: `BHLS-JUP-GRN-${fy}-0001`, type: 'GRN', itemOrToolId: 'BHLS-JUP-ITM-0001', itemName: 'Hydraulic Seal Kit (Press)', quantity: 24, recipientOrVendor: 'Industrial Hydraulics Ltd.', referenceDoc: `BHLS-JUP-PO-${fy}-0001`, status: 'COMPLETED', createdAt: now, createdBy: 'ADMIN', note: 'Partial receipt verified against PO' },
      { id: `BHLS-JUP-TIS-${fy}-0001`, type: 'TIS', itemOrToolId: 'LF-001', itemName: 'Chain Pulley Block 5T (LF-001)', quantity: 1, recipientOrVendor: 'BHLS-JUP-EMP-0001', referenceDoc: 'BHLS-JUP-WO-0011', status: 'OPEN', createdAt: now, createdBy: 'ADMIN' },
      { id: `BHLS-JUP-MIS-${fy}-0001`, type: 'MIS', itemOrToolId: 'BHLS-JUP-MAT-0001', itemName: 'Hydraulic Oil ISO VG 68', quantity: 20, recipientOrVendor: 'WFL · Wheel Forging Line', referenceDoc: 'BHLS-JUP-WO-0011', status: 'COMPLETED', createdAt: now, createdBy: 'ADMIN' },
      { id: `BHLS-JUP-DC-${fy}-0001`, type: 'DC', itemOrToolId: 'HT-012', itemName: 'Torque Screwdriver (HT-012)', quantity: 1, recipientOrVendor: 'Calibration Vendor', referenceDoc: `BHLS-JUP-RGP-${fy}-0001`, status: 'OPEN', createdAt: now, createdBy: 'ADMIN' },
    ],
  };
}

function loadStoreDb(): StoreDatabase {
  try {
    const raw = localStorage.getItem(STORE_STORAGE_KEY);
    if (raw) return JSON.parse(raw) as StoreDatabase;
  } catch {
    // ignore
  }
  const seeded = seedStoreDb();
  saveStoreDb(seeded);
  return seeded;
}

function saveStoreDb(db: StoreDatabase): void {
  try {
    localStorage.setItem(STORE_STORAGE_KEY, JSON.stringify(db));
  } catch {
    // ignore
  }
}

export function handleStoreRequest<T = unknown>(
  action: string,
  payload: Record<string, unknown>,
  actorLogin: string,
): ApiResponse<T> {
  const db = loadStoreDb();
  const serverTime = nowIso();
  const fy = getCurrentFinancialYear();

  const ok = (message: string, data?: unknown, reference?: string): ApiResponse<T> => ({
    ok: true, status: 'OK', message, data: data as T, reference, serverTime,
  });
  const fail = (message: string, status: ApiResponse['status'] = 'ERROR'): ApiResponse<T> => ({
    ok: false, status, message, serverTime,
  });

  if (action === 'STORE_SNAPSHOT') {
    const categoryCounts = TOOL_CATEGORIES.map((cat) => {
      const subset = db.tools.filter((t) => t.category === cat.code);
      return {
        code: cat.code,
        label: cat.label,
        total: subset.length,
        available: subset.filter((t) => t.status === 'AVAILABLE').length,
        issued: subset.filter((t) => t.status === 'ISSUED' || t.status === 'ALLOCATED').length,
        damaged: subset.filter((t) => t.status === 'DAMAGED' || t.status === 'MISSING' || t.status === 'CALIBRATION_DUE').length,
      };
    });
    const snap: StoreSnapshot = {
      activeFy: fy,
      tools: db.tools,
      items: db.items,
      transactions: db.transactions,
      categoryCounts,
    };
    return ok('Store snapshot loaded.', snap);
  }

  // Tool Action (TIS issue, TRN return, TAL allocate, DMG damage, MTR missing, CAL calibrate, TIN inspect)
  if (action === 'STORE_TOOL_ACTION') {
    const toolId = String(payload.toolId || '');
    const type = (payload.type as StoreTransaction['type']) || 'TIS';
    const recipient = String(payload.recipient || '').trim();
    const referenceDoc = String(payload.referenceDoc || 'MANUAL').trim();
    const note = String(payload.note || '').trim();
    const tool = db.tools.find((t) => t.id === toolId);
    if (!tool) return fail('Tool not found.');

    if (type === 'TIS' || type === 'TAL') {
      if (tool.status !== 'AVAILABLE') {
        return fail(`Cannot issue ${tool.id}: current status is ${tool.status}. Validate availability first.`, 'CONFLICT');
      }
      if (!recipient) return fail('Recipient (EMP ID or Work Area) is required.');
      tool.status = type === 'TIS' ? 'ISSUED' : 'ALLOCATED';
      tool.issuedTo = recipient;
      tool.workOrder = referenceDoc;
    } else if (type === 'TRN') {
      tool.status = 'AVAILABLE';
      tool.issuedTo = undefined;
      tool.workOrder = undefined;
    } else if (type === 'DMG') {
      tool.status = 'DAMAGED';
    } else if (type === 'MTR') {
      tool.status = 'MISSING';
    } else if (type === 'CAL' || type === 'TIN') {
      tool.status = 'AVAILABLE';
      tool.calibrationDue = '2027-12-31';
    }

    const txnId = formatOfficialId(type, nextSerial(db, type), 'ANNUAL', fy);
    tool.lastActionRef = txnId;
    tool.version += 1;

    db.transactions.unshift({
      id: txnId,
      type,
      itemOrToolId: tool.id,
      itemName: tool.name,
      quantity: 1,
      recipientOrVendor: recipient || tool.location,
      referenceDoc,
      status: type === 'TIS' || type === 'TAL' ? 'OPEN' : 'COMPLETED',
      createdAt: serverTime,
      createdBy: actorLogin,
      note,
    });
    saveStoreDb(db);
    return ok(`${txnId}: ${tool.id} updated to ${tool.status}.`, tool, txnId);
  }

  // Material / Item Transaction (GRN, MIS, MRT, SAJ, STV)
  if (action === 'STORE_ITEM_ACTION') {
    const itemId = String(payload.itemId || '');
    const type = (payload.type as StoreTransaction['type']) || 'MIS';
    const qty = Number(payload.quantity || 0);
    const recipient = String(payload.recipient || '').trim();
    const referenceDoc = String(payload.referenceDoc || '').trim();
    const note = String(payload.note || '').trim();
    const item = db.items.find((i) => i.id === itemId);
    if (!item) return fail('Item not found.');
    if (!Number.isFinite(qty) || qty <= 0) return fail('Quantity must be greater than zero.');
    if (!recipient) return fail('Recipient / Vendor / Area is required.');

    if (type === 'MIS') {
      if (qty > item.available) {
        return fail(`Insufficient available stock for ${item.name} (Available: ${item.available} ${item.unit}).`, 'CONFLICT');
      }
      item.available -= qty;
      item.issued += qty;
    } else if (type === 'GRN') {
      item.available += qty;
    } else if (type === 'MRT') {
      item.issued = Math.max(0, item.issued - qty);
      item.available += qty;
    } else if (type === 'SAJ') {
      item.available = Math.max(0, item.available - qty);
      item.damaged += qty;
    }
    item.version += 1;

    const txnId = formatOfficialId(type, nextSerial(db, type), 'ANNUAL', fy);
    db.transactions.unshift({
      id: txnId,
      type,
      itemOrToolId: item.id,
      itemName: item.name,
      quantity: qty,
      recipientOrVendor: recipient,
      referenceDoc: referenceDoc || 'WO-TBD',
      status: 'COMPLETED',
      createdAt: serverTime,
      createdBy: actorLogin,
      note,
    });
    saveStoreDb(db);
    return ok(`${txnId}: ${type} recorded for ${qty} ${item.unit} of ${item.name}.`, item, txnId);
  }

  return fail(`Unsupported Store action: ${action}`);
}
