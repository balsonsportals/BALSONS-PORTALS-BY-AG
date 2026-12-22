import React, { useEffect, useState } from 'react';
import { Building2, FileCheck2, LayoutDashboard, Plus, Printer, ShoppingCart } from 'lucide-react';
import { AppShell, type NavItem } from '../../components/layout/AppShell';
import { DataTable, type ColumnDef } from '../../components/ui/DataTable';
import { KpiCard } from '../../components/ui/KpiCard';
import { Modal } from '../../components/ui/Modal';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { ToastContainer, type ToastItem } from '../../components/ui/Toast';
import { PurchaseOrderTemplate, type PoLineItem } from '../../components/print/BalsonsDocTemplates';
import { callApi, isRemoteGasMode } from '../../services/apiClient';
import { amountInWordsINR } from '../../utils/amountInWords';
import { formatDateIN, formatINR, getCurrentFinancialYear } from '../../config/constants';

interface VendorRow {
  id: string;
  name: string;
  address: string;
  gstin: string;
  category: string;
  rating: string;
}

interface IndentRow {
  id: string;
  dept: string;
  item: string;
  qty: number;
  unit: string;
  estTotal: number;
  status: 'PENDING_APPROVAL' | 'APPROVED';
}

interface PoRecord {
  poNo: string;
  poDate: string;
  revision: number;
  deliverBy: string;
  vendorId: string;
  items: PoLineItem[];
  status: 'DRAFT' | 'APPROVED';
}

export const PurchasePortal: React.FC<{ portalSwitcher?: React.ReactNode }> = ({ portalSwitcher }) => {
  const fy = getCurrentFinancialYear();
  const [activePage, setActivePage] = useState('dashboard');
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const [vendors, setVendors] = useState<VendorRow[]>([
    { id: 'BHLS-JUP-VEN-0001', name: 'Pune Rigging Supplies', address: 'Plot 22, Chakan MIDC, Pune 410501, MAHARASHTRA', gstin: '27ABCDE1234F1Z5 · State code 27', category: 'Lifting Gear', rating: 'A' },
    { id: 'BHLS-JUP-VEN-0002', name: 'Industrial Hydraulics Ltd.', address: 'Sector 18, Bhubaneswar, ODISHA 751010', gstin: '21AAACR1234D1Z2 · State code 21', category: 'Hydraulics', rating: 'A' },
  ]);

  const [indents, setIndents] = useState<IndentRow[]>([
    { id: `BHLS-JUP-PI-${fy}-0001`, dept: 'Store (04)', item: 'Wire rope sling 20T x 6M', qty: 10, unit: 'NOS', estTotal: 4500, status: 'APPROVED' },
    { id: `BHLS-JUP-PI-${fy}-0002`, dept: 'Operations (06)', item: 'Hydraulic Seal Kit (Press)', qty: 6, unit: 'SET', estTotal: 25500, status: 'PENDING_APPROVAL' },
  ]);

  const [pos, setPos] = useState<PoRecord[]>([
    {
      poNo: 'BHLS-PO-OR-0001',
      poDate: '18-12-2026',
      revision: 0,
      deliverBy: '25-12-2026',
      vendorId: 'BHLS-JUP-VEN-0001',
      items: [
        { sr: 1, description: 'Wire rope sling 20T x 6M (BHLS-LF-0001)', unit: 'NOS', qty: 10, rate: 450, gstPct: 18 },
        { sr: 2, description: 'D-shackle 25T (BHLS-LF-0002)', unit: 'NOS', qty: 12, rate: 1850, gstPct: 18 },
        { sr: 3, description: 'Crane hire 50T, per day', unit: 'NOS', qty: 2, rate: 12500, gstPct: 18 },
      ],
      status: 'APPROVED',
    },
  ]);

  const [selectedPoNo, setSelectedPoNo] = useState<string>('BHLS-PO-OR-0001');
  const [poModalOpen, setPoModalOpen] = useState(false);
  const [poForm, setPoForm] = useState({ vendorId: 'BHLS-JUP-VEN-0001', desc: '', unit: 'NOS', qty: '1', rate: '1000', gstPct: '18', deliverBy: '2027-01-10' });
  const [venModalOpen, setVenModalOpen] = useState(false);
  const [venForm, setVenForm] = useState({ name: '', address: '', gstin: '', category: 'General' });

  useEffect(() => {
    if (!isRemoteGasMode) return;
    callApi<Array<Record<string, unknown>>>('PORTAL_READ', '05', { tab: 'Vendors' }).then((res) => {
      if (res.ok && Array.isArray(res.data) && res.data.length > 0) {
        setVendors(res.data.map((r) => ({ id: String(r.id || ''), name: String(r.name || ''), address: String(r.address || ''), gstin: String(r.gstin || ''), category: String(r.category || ''), rating: String(r.rating || 'B') })));
      }
    });
    callApi<Array<Record<string, unknown>>>('PORTAL_READ', '05', { tab: 'Orders' }).then((res) => {
      if (res.ok && Array.isArray(res.data) && res.data.length > 0) {
        const mapped = res.data.map((r) => {
          let items: PoLineItem[] = [];
          try { if (r.itemsJson) items = JSON.parse(String(r.itemsJson)) as PoLineItem[]; } catch { /* ignore */ }
          return { poNo: String(r.poNo || ''), poDate: String(r.poDate || ''), revision: Number(r.revision || 0), deliverBy: String(r.deliverBy || ''), vendorId: String(r.vendorId || ''), items, status: (String(r.status || 'DRAFT') === 'APPROVED' ? 'APPROVED' : 'DRAFT') as PoRecord['status'] };
        }).reverse();
        setPos(mapped);
        setSelectedPoNo(mapped[0].poNo);
      }
    });
  }, []);

  const pushToast = (message: string, type: ToastItem['type'] = 'success') => {
    const id = `${Date.now()}`;
    setToasts((p) => [...p.slice(-2), { id, message, type }]);
    window.setTimeout(() => setToasts((p) => p.filter((x) => x.id !== id)), 4000);
  };

  const poTotal = (po: PoRecord) =>
    po.items.reduce((s, it) => s + it.qty * it.rate * (1 + it.gstPct / 100), 0);

  const selectedPo = pos.find((p) => p.poNo === selectedPoNo) || pos[0];
  const selectedVendor = vendors.find((v) => v.id === selectedPo.vendorId) || vendors[0];

  const navItems: NavItem[] = [
    { id: 'dashboard', label: 'Purchase Dashboard', icon: <LayoutDashboard size={17} />, group: 'Overview' },
    { id: 'indents', label: 'Indents (PI / MR)', icon: <ShoppingCart size={17} />, group: 'Procurement', badge: indents.filter((i) => i.status === 'PENDING_APPROVAL').length },
    { id: 'vendors', label: 'Vendors (VEN)', icon: <Building2 size={17} />, group: 'Procurement' },
    { id: 'orders', label: 'Purchase Orders', icon: <FileCheck2 size={17} />, group: 'Orders' },
    { id: 'po-template', label: 'Locked PO Print', icon: <Printer size={17} />, group: 'Orders' },
  ];

  const poColumns: ColumnDef<PoRecord>[] = [
    { key: 'poNo', header: 'PO No.', render: (p) => <strong className="mono">{p.poNo}</strong> },
    { key: 'vendor', header: 'Vendor', render: (p) => vendors.find((v) => v.id === p.vendorId)?.name || p.vendorId },
    { key: 'date', header: 'Date / Deliver By', render: (p) => `${p.poDate} → ${p.deliverBy}` },
    { key: 'total', header: 'Total (incl. GST)', align: 'right', render: (p) => <strong className="num">{formatINR(poTotal(p))}</strong> },
    { key: 'status', header: 'Status', render: (p) => <StatusBadge label={p.status} variant={p.status === 'APPROVED' ? 'success' : 'warning'} /> },
    {
      key: 'act', header: 'Actions',
      render: (p) => (
        <div style={{ display: 'flex', gap: 6 }}>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => { setSelectedPoNo(p.poNo); setActivePage('po-template'); }}>View / Print</button>
          {p.status === 'DRAFT' && (
            <button type="button" className="btn btn-primary btn-sm" onClick={async () => {
              if (isRemoteGasMode) {
                const res = await callApi('PORTAL_UPDATE', '05', { tab: 'Orders', idField: 'poNo', idValue: p.poNo, updates: { status: 'APPROVED' } });
                if (!res.ok) { pushToast(res.message, 'error'); return; }
              }
              setPos((prev) => prev.map((x) => x.poNo === p.poNo ? { ...x, status: 'APPROVED' } : x));
              pushToast(`${p.poNo} approved & ready for Store GRN.`);
            }}>Approve</button>
          )}
        </div>
      ),
    },
  ];

  return (
    <>
      <AppShell
        portalCode="05"
        portalLabel="Purchase"
        navItems={navItems}
        activeNav={activePage}
        onSelectNav={setActivePage}
        pageTitle={navItems.find((n) => n.id === activePage)?.label || 'Purchase'}
        notifications={[]}
        onMarkNotificationsRead={() => {}}
        topBarExtra={portalSwitcher}
      >
        {activePage === 'dashboard' && (
          <>
            <div className="page-header">
              <div>
                <h1>Purchase Control Command</h1>
                <p className="page-subtitle">Indents (PI), Vendors (VEN), live CGST+SGST Purchase Orders with locked BALSONS A4 template · Purchase ≠ Store GRN.</p>
              </div>
              <button type="button" className="btn btn-primary" onClick={() => setPoModalOpen(true)}><Plus size={15} /> Create PO</button>
            </div>
            <div className="kpi-grid">
              <KpiCard label="Total POs" value={pos.length} meta="BHLS-PO series" onClick={() => setActivePage('orders')} />
              <KpiCard label="Total PO Value (incl. GST)" value={formatINR(pos.reduce((s, p) => s + poTotal(p), 0))} meta="Live GST calculated" tone="success" />
              <KpiCard label="Approved Vendors" value={vendors.length} meta="VEN permanent master" onClick={() => setActivePage('vendors')} />
              <KpiCard label="Pending Indents" value={indents.filter((i) => i.status === 'PENDING_APPROVAL').length} meta="PI / MR queue" tone="warning" onClick={() => setActivePage('indents')} />
            </div>
            <DataTable rows={pos} columns={poColumns} rowKey={(p) => p.poNo} />
          </>
        )}

        {activePage === 'indents' && (
          <div className="panel">
            <div className="panel-header"><h3>Purchase Indents (PI / MR)</h3></div>
            <div className="table-scroll">
              <table className="data-table">
                <thead><tr><th>Indent ID</th><th>Dept</th><th>Item</th><th className="text-right">Qty</th><th className="text-right">Est. Value</th><th>Status</th><th>Action</th></tr></thead>
                <tbody>
                  {indents.map((i) => (
                    <tr key={i.id}>
                      <td className="mono">{i.id}</td><td>{i.dept}</td><td>{i.item}</td><td className="text-right">{i.qty} {i.unit}</td><td className="text-right num">{formatINR(i.estTotal)}</td>
                      <td><StatusBadge label={i.status.replace('_', ' ')} variant={i.status === 'APPROVED' ? 'success' : 'warning'} /></td>
                      <td>{i.status === 'PENDING_APPROVAL' ? <button type="button" className="btn btn-primary btn-sm" onClick={() => { setIndents((p) => p.map((x) => x.id === i.id ? { ...x, status: 'APPROVED' } : x)); pushToast(`${i.id} approved.`); }}>Approve</button> : <span className="text-small text-muted">Ready for PO</span>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activePage === 'vendors' && (
          <>
            <div className="page-header"><h1>Vendor Master (VEN)</h1><button type="button" className="btn btn-primary" onClick={() => setVenModalOpen(true)}><Plus size={15} /> Add Vendor</button></div>
            <div className="panel"><div className="table-scroll"><table className="data-table">
              <thead><tr><th>VEN ID</th><th>Vendor Name &amp; Address</th><th>GSTIN</th><th>Category</th><th>Rating</th></tr></thead>
              <tbody>{vendors.map((v) => <tr key={v.id}><td className="mono">{v.id}</td><td><strong>{v.name}</strong><div className="text-small text-muted">{v.address}</div></td><td className="mono text-small">{v.gstin}</td><td>{v.category}</td><td><StatusBadge label={`Grade ${v.rating}`} variant="teal" /></td></tr>)}</tbody>
            </table></div></div>
          </>
        )}

        {activePage === 'orders' && (
          <>
            <div className="page-header"><h1>Purchase Orders (PO)</h1><button type="button" className="btn btn-primary" onClick={() => setPoModalOpen(true)}><Plus size={15} /> Create PO</button></div>
            <DataTable rows={pos} columns={poColumns} rowKey={(p) => p.poNo} />
          </>
        )}

        {activePage === 'po-template' && (
          <>
            <div className="page-header no-print">
              <div><h1>Official Purchase Order · {selectedPo.poNo}</h1><p className="page-subtitle">Live Amount in Words &amp; exact locked BALSONS A4 layout.</p></div>
              <button type="button" className="btn btn-primary" onClick={() => window.print()}><Printer size={15} /> Print / Save PDF (A4)</button>
            </div>
            <PurchaseOrderTemplate
              poNo={selectedPo.poNo}
              poDate={selectedPo.poDate}
              revision={selectedPo.revision}
              deliverBy={selectedPo.deliverBy}
              vendorName={selectedVendor.name}
              vendorAddr={selectedVendor.address}
              vendorGstin={selectedVendor.gstin}
              items={selectedPo.items}
              amountInWords={amountInWordsINR(poTotal(selectedPo))}
              terms={[
                'Payment: 30 days from invoice.',
                "Delivery by the date above. Material is subject to inspection on receipt; rejected material will be returned at the vendor's cost.",
                'Quote this PO number on your invoice, delivery challan and all correspondence. The tax invoice must show our GSTIN 27AOZPM9947H2ZS.',
                'Test certificate (TC) with every sling and shackle.',
              ]}
              approvedDate={selectedPo.poDate}
            />
          </>
        )}
      </AppShell>

      <Modal open={poModalOpen} title="Create Live Purchase Order (PO)" onClose={() => setPoModalOpen(false)} footer={<><button type="button" className="btn btn-ghost" onClick={() => setPoModalOpen(false)}>Cancel</button><button type="submit" form="po-form" className="btn btn-primary">Create &amp; Preview PO</button></>}>
        <form id="po-form" className="form-grid" onSubmit={async (e) => {
          e.preventDefault();
          let poNo = `BHLS-PO-${fy}-${String(pos.length + 1).padStart(4, '0')}`;
          const poDate = formatDateIN(new Date());
          const deliverBy = formatDateIN(poForm.deliverBy);
          const items: PoLineItem[] = [{ sr: 1, description: poForm.desc, unit: poForm.unit, qty: Number(poForm.qty), rate: Number(poForm.rate), gstPct: Number(poForm.gstPct) }];
          if (isRemoteGasMode) {
            const alloc = await callApi<{ id: string }>('NUMBER_ALLOCATE', '05', { code: 'PO' });
            if (!alloc.ok || !alloc.reference) { pushToast(alloc.message, 'error'); return; }
            poNo = alloc.reference;
            const grandTotal = items[0].qty * items[0].rate * (1 + items[0].gstPct / 100);
            const save = await callApi('PORTAL_APPEND', '05', {
              tab: 'Orders',
              record: { poNo, poDate, revision: 0, deliverBy, vendorId: poForm.vendorId, itemsJson: JSON.stringify(items), grandTotal, status: 'DRAFT', approvedBy: '' },
            });
            if (!save.ok) { pushToast(save.message, 'error'); return; }
          }
          const newPo: PoRecord = { poNo, poDate, revision: 0, deliverBy, vendorId: poForm.vendorId, items, status: 'DRAFT' };
          setPos((p) => [newPo, ...p]);
          setSelectedPoNo(poNo);
          setPoModalOpen(false);
          setActivePage('po-template');
          pushToast(`Created ${poNo} (DRAFT).`);
        }}>
          <div className="form-field full"><label className="form-label">Vendor</label><select className="select" value={poForm.vendorId} onChange={(e) => setPoForm({ ...poForm, vendorId: e.target.value })}>{vendors.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}</select></div>
          <div className="form-field full"><label className="form-label">Item Description <span className="req">*</span></label><input className="input" value={poForm.desc} onChange={(e) => setPoForm({ ...poForm, desc: e.target.value })} required /></div>
          <div className="form-field"><label className="form-label">Unit</label><input className="input" value={poForm.unit} onChange={(e) => setPoForm({ ...poForm, unit: e.target.value })} /></div>
          <div className="form-field"><label className="form-label">Qty</label><input type="number" min={1} className="input" value={poForm.qty} onChange={(e) => setPoForm({ ...poForm, qty: e.target.value })} required /></div>
          <div className="form-field"><label className="form-label">Rate (₹)</label><input type="number" min={1} className="input" value={poForm.rate} onChange={(e) => setPoForm({ ...poForm, rate: e.target.value })} required /></div>
          <div className="form-field"><label className="form-label">GST %</label><select className="select" value={poForm.gstPct} onChange={(e) => setPoForm({ ...poForm, gstPct: e.target.value })}><option value="18">18%</option><option value="12">12%</option><option value="5">5%</option><option value="0">0%</option></select></div>
          <div className="form-field full"><label className="form-label">Deliver By</label><input type="date" className="input" value={poForm.deliverBy} onChange={(e) => setPoForm({ ...poForm, deliverBy: e.target.value })} /></div>
        </form>
      </Modal>

      <Modal open={venModalOpen} title="Add Vendor (VEN)" onClose={() => setVenModalOpen(false)} footer={<><button type="button" className="btn btn-ghost" onClick={() => setVenModalOpen(false)}>Cancel</button><button type="submit" form="ven-form" className="btn btn-primary">Save Vendor</button></>}>
        <form id="ven-form" className="form-grid" onSubmit={async (e) => {
          e.preventDefault();
          let id = `BHLS-JUP-VEN-${String(vendors.length + 1).padStart(4, '0')}`;
          if (isRemoteGasMode) {
            const alloc = await callApi<{ id: string }>('NUMBER_ALLOCATE', '05', { code: 'VEN' });
            if (!alloc.ok || !alloc.reference) { pushToast(alloc.message, 'error'); return; }
            id = alloc.reference;
            const save = await callApi('PORTAL_APPEND', '05', { tab: 'Vendors', record: { id, ...venForm, rating: 'B' } });
            if (!save.ok) { pushToast(save.message, 'error'); return; }
          }
          setVendors((p) => [{ id, ...venForm, rating: 'B' }, ...p]);
          setVenModalOpen(false);
          pushToast(`Added vendor ${id}.`);
        }}>
          <div className="form-field full"><label className="form-label">Vendor Name <span className="req">*</span></label><input className="input" value={venForm.name} onChange={(e) => setVenForm({ ...venForm, name: e.target.value })} required /></div>
          <div className="form-field full"><label className="form-label">Address <span className="req">*</span></label><input className="input" value={venForm.address} onChange={(e) => setVenForm({ ...venForm, address: e.target.value })} required /></div>
          <div className="form-field"><label className="form-label">GSTIN <span className="req">*</span></label><input className="input mono" value={venForm.gstin} onChange={(e) => setVenForm({ ...venForm, gstin: e.target.value })} required /></div>
          <div className="form-field"><label className="form-label">Category</label><input className="input" value={venForm.category} onChange={(e) => setVenForm({ ...venForm, category: e.target.value })} /></div>
        </form>
      </Modal>
      <ToastContainer toasts={toasts} onDismiss={(id) => setToasts((p) => p.filter((x) => x.id !== id))} />
    </>
  );
};
