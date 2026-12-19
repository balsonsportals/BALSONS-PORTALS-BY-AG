import React from 'react';
import { Printer } from 'lucide-react';
import { DataTable, type ColumnDef } from '../../components/ui/DataTable';
import { Modal } from '../../components/ui/Modal';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { EOS_CONFIG, formatDateIN, formatDateTimeIN } from '../../config/constants';
import { Cr80CardPreview } from './Cr80CardPreview';
import type { EmployeeRecord, HrDocumentRecord, HrSnapshot } from './types';

export const BulkCr80PrintModal: React.FC<{
  open: boolean;
  employees: EmployeeRecord[];
  onClose: () => void;
  onLogPrint: (cardRefs: string[]) => void;
}> = ({ open, employees, onClose, onLogPrint }) => {
  return (
    <Modal
      open={open}
      wide
      title={`Bulk CR80 Duplex Print Preview (${employees.length} Card${employees.length === 1 ? '' : 's'})`}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Close
          </button>
          <button
            type="button"
            className="btn btn-primary"
            disabled={employees.length === 0}
            onClick={() => {
              onLogPrint(employees.map((e) => e.activeCardRef));
              window.print();
            }}
          >
            <Printer size={15} /> Print All &amp; Log History
          </button>
        </>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {employees.map((emp) => (
          <div
            key={emp.id}
            style={{
              paddingBottom: 16,
              borderBottom: '1px dashed var(--border-strong)',
              breakInside: 'avoid',
            }}
          >
            <div className="text-small text-muted mono" style={{ marginBottom: 6 }}>
              {emp.id} · {emp.fullName} ({emp.activeCardRef})
            </div>
            <Cr80CardPreview employee={emp} />
          </div>
        ))}
      </div>
    </Modal>
  );
};

export const HrDocumentsAndPrintView: React.FC<{ snapshot: HrSnapshot }> = ({ snapshot }) => {
  const columns: ColumnDef<HrDocumentRecord>[] = [
    { key: 'docRef', header: 'Document Ref', sortable: true, sortValue: (d) => d.docRef, render: (d) => <strong className="mono">{d.docRef}</strong> },
    { key: 'type', header: 'Type', render: (d) => <StatusBadge label={d.type} variant="teal" /> },
    { key: 'title', header: 'Title', render: (d) => d.title },
    { key: 'linked', header: 'Linked Record', render: (d) => `${d.linkedName} (${d.linkedId})` },
    { key: 'rev', header: 'Rev', align: 'right', render: (d) => <span className="mono">R{String(d.revision).padStart(2, '0')}</span> },
    { key: 'prints', header: 'Prints', align: 'right', render: (d) => <span className="num">{d.printCount}</span> },
    { key: 'status', header: 'Status', render: (d) => <StatusBadge label={d.status.replace(/_/g, ' ')} variant={d.status === 'COMPLETED' || d.status === 'APPROVED' || d.status === 'ACTIVE' ? 'success' : 'warning'} /> },
    { key: 'created', header: 'Created', render: (d) => formatDateIN(d.createdAt) },
  ];

  return (
    <>
      <div className="page-header no-print">
        <div>
          <h1>HR Document Register &amp; Print Centre</h1>
          <p className="page-subtitle">
            Unified register of ERF, JF, AGR, CRF, LV, TRF, CLR, EXIT, IDC &amp; QLF records with revision and print history.
          </p>
        </div>
        <div className="page-actions">
          <button type="button" className="btn btn-primary" onClick={() => window.print()}>
            <Printer size={15} /> Print A4 Workforce Summary
          </button>
        </div>
      </div>

      <DataTable
        rows={snapshot.documents}
        columns={columns}
        rowKey={(d) => d.docRef}
        searchPlaceholder="Search document ref, type, employee…"
        searchText={(d) => `${d.docRef} ${d.type} ${d.title} ${d.linkedId} ${d.linkedName}`}
        exportFilename={`balsons-hr-documents-fy-${snapshot.activeFy}.csv`}
        exportRow={(d) => ({
          docRef: d.docRef,
          type: d.type,
          title: d.title,
          linkedId: d.linkedId,
          linkedName: d.linkedName,
          status: d.status,
          revision: d.revision,
          printCount: d.printCount,
          createdAt: d.createdAt,
          createdBy: d.createdBy,
        })}
      />

      {/* Controlled A4 Summary for Printing */}
      <div className="panel print-only" style={{ padding: 20, marginTop: 16 }}>
        <div className="print-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #102D35', paddingBottom: 10, marginBottom: 14 }}>
          <img src="/assets/balsons-logo.jpg" alt="BALSONS" style={{ height: 38 }} />
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontWeight: 700, fontSize: 14 }}>PORTAL 02 · HR WORKFORCE SUMMARY</div>
            <div className="text-small text-muted">{EOS_CONFIG.siteName} · FY {snapshot.activeFy}</div>
          </div>
        </div>
        <dl className="kv-list">
          <dt>Generated</dt><dd>{formatDateTimeIN(new Date())} IST</dd>
          <dt>Active Employees</dt><dd>{snapshot.employees.filter((e) => e.status === 'ACTIVE').length}</dd>
          <dt>Contractors (CON)</dt><dd>{snapshot.contractors.length}</dd>
          <dt>Contract Workers (CW)</dt><dd>{snapshot.contractWorkers.length}</dd>
          <dt>Onboarding Packets</dt><dd>{snapshot.onboarding.length}</dd>
          <dt>Transfers (TRF)</dt><dd>{snapshot.transfers.length}</dd>
          <dt>Clearances (CLR)</dt><dd>{snapshot.clearances.length}</dd>
          <dt>Registered Documents</dt><dd>{snapshot.documents.length}</dd>
        </dl>
        <div className="print-footer">
          <span>{EOS_CONFIG.brandFull} · {EOS_CONFIG.systemName}</span>
          <span>Controlled Document · Portal 02 HR</span>
        </div>
      </div>
    </>
  );
};
