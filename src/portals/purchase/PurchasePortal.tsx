import React, { useState } from 'react';
import { FileCheck2, LayoutDashboard, Printer } from 'lucide-react';
import { AppShell, type NavItem } from '../../components/layout/AppShell';
import { KpiCard } from '../../components/ui/KpiCard';
import { PurchaseOrderTemplate } from '../../components/print/BalsonsDocTemplates';
import { formatINR } from '../../config/constants';

export const PurchasePortal: React.FC<{ portalSwitcher?: React.ReactNode }> = ({ portalSwitcher }) => {
  const [activePage, setActivePage] = useState('po-template');

  const navItems: NavItem[] = [
    { id: 'dashboard', label: 'Purchase Dashboard', icon: <LayoutDashboard size={17} />, group: 'Overview' },
    { id: 'po-template', label: 'Purchase Order (PO)', icon: <FileCheck2 size={17} />, group: 'Locked Forms' },
  ];

  return (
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
              <p className="page-subtitle">
                Locked official BALSONS Purchase Order template · CGST + SGST calculation · Distinct from Store GRN authority.
              </p>
            </div>
            <button type="button" className="btn btn-primary" onClick={() => setActivePage('po-template')}>
              Open Official PO
            </button>
          </div>
          <div className="kpi-grid">
            <KpiCard label="Sample PO Value (incl. GST)" value={formatINR(61006)} meta="BHLS-PO-OR-0001" onClick={() => setActivePage('po-template')} />
            <KpiCard label="Tax Split" value="18%" meta="CGST 9% + SGST 9%" />
            <KpiCard label="Role Separation" value="ACTIVE" meta="Purchase ≠ Store GRN" tone="success" />
          </div>
        </>
      )}

      {activePage === 'po-template' && (
        <>
          <div className="page-header no-print">
            <div>
              <h1>Official Purchase Order (PO)</h1>
              <p className="page-subtitle">Exact locked BALSONS A4 template matching your approved reference PDF.</p>
            </div>
            <button type="button" className="btn btn-primary" onClick={() => window.print()}>
              <Printer size={15} /> Print / Save PDF (A4)
            </button>
          </div>
          <PurchaseOrderTemplate
            poNo="BHLS-PO-OR-0001"
            poDate="18-12-2026"
            revision={0}
            deliverBy="25-12-2026"
            vendorName="Pune Rigging Supplies"
            vendorAddr="Plot 22, Chakan MIDC, Pune 410501, MAHARASHTRA"
            vendorGstin="27ABCDE1234F1Z5 · State code 27"
            taxLabel="CGST + SGST · Maharashtra"
            items={[
              { sr: 1, description: 'Wire rope sling 20T x 6M (BHLS-LF-0001)', unit: 'NOS', qty: 10, rate: 450, gstPct: 18 },
              { sr: 2, description: 'D-shackle 25T (BHLS-LF-0002)', unit: 'NOS', qty: 12, rate: 1850, gstPct: 18 },
              { sr: 3, description: 'Crane hire 50T, per day', unit: 'NOS', qty: 2, rate: 12500, gstPct: 18 },
            ]}
            amountInWords="Rupees Sixty One Thousand Six Only"
            terms={[
              'Payment: 30 days from invoice.',
              "Delivery by 25-12-2026 at the address above. Material is subject to inspection on receipt; rejected material will be returned at the vendor's cost.",
              'Rates as per your quotation ref. PRS/Q/771 dated 18-12-2026 (our ref. BHLS-QTN-26-27-0001); firm until delivery.',
              'Quote this PO number on your invoice, delivery challan and all correspondence. The tax invoice must show our GSTIN 27AOZPM9947H2ZS.',
              'Test certificate (TC) with every sling and shackle.',
            ]}
            approvedDate="18-12-2026"
          />
        </>
      )}
    </AppShell>
  );
};
