# BALSONS Master Numbering Standard V1.0

**Management approved · Jupiter JTRWF · Portals 00–07**  
Governing reference for the [master project plan](Project-Plan.md). Approval covers numbering design. No live accounts, counters or documents are created by this standard.

## Format and ownership

| Series | Format | Example | Rollover |
|---|---|---|---|
| Permanent | BHLS-JUP-TYPE-SERIAL | BHLS-JUP-EMP-0001 | Continue indefinitely |
| Annual | BHLS-JUP-TYPE-YY-YY-SERIAL | BHLS-JUP-PO-26-27-0001 | New sequence on 1 April in Asia/Kolkata |

Use uppercase codes and hyphens. JUP identifies Jupiter. Portal numbers stay internal. Each type has an independent sequence starting at 0001. Four digits are a minimum. After 9999 issue 10000 without truncation. FY 26-27 spans 1 April 2026 through 31 March 2027.

## Approved register

### 00 · Admin / Master Control
- **Permanent** — USR user, DEP department, DES designation, AREA work area.
- **Annual** — APR approval request, CIR management circular, SCR system change request, EXC risk exception, REC recovery request.
- Central Admin email BALSONSPORTALS@GMAIL.COM, login ADMIN, internal ID BHLS-JUP-USR-0001. Use User ID plus six-digit PIN. Audit events, sessions and sync events use separate system-generated unique identifiers that never reset.

### 01 · Gate Entry
- **Permanent** — VIS visitor, VEH vehicle, DRV driver.
- **Annual** — GEM person movement, EGP employee gate pass, CGP contractor gate pass, VP visitor pass, VGP vehicle pass, MIN material inward, MOUT material outward, RGP returnable gate pass, NRGP non-returnable gate pass, GTM tool movement, MUS daily muster.
- Pending offline observations use a unique temporary capture reference. Allocate the official number only after central validation. A return closes against the original RGP even across years.

### 02 · HR
- **Permanent** — EMP employee, CON contractor, CW contract worker, IDC card inventory and issue record, QLF qualification record.
- **Annual** — ERF employee registration, JF joining form, AGR employment agreement, CRF contractor registration, LV leave application, TRF transfer, CLR employee clearance, EXIT employee exit.
- Monthly and daily wage employees share EMP. Pay category, department, designation and area changes retain the ID. Verify returning identities and retain their original IDs. Never reassign a departed employee's number. Card references append -C01 to the employee ID, then -C02, -C03 for replacements. IDC tracks the card separately.

### 03 · Payroll
- **Permanent** — reference HR employee IDs.
- **Annual** — ATT attendance register, ATC attendance correction, MPR monthly payroll run, DPRUN daily wage run, MPS monthly salary slip, DWS daily wage slip, ADV cash advance voucher, ARV advance recovery, SRV salary revision, WRV wage rate revision, DED deduction voucher, PAY payment voucher, ADJ payroll adjustment, REV payment reversal.
- Record payroll month separately. Link recoveries to original advances. Give each actual payment its own reference and preserve the bank reference.

### 04 · Store
- **Permanent** — ITM item, MAT material, EQP equipment, LOC storage location. Continue existing tool sequences by category. Preserve all 264 original IDs and LF, PT, MT, HF, CC, ELE, SF and HT.
- **Annual** — GRN goods receipt note, MIS material issue slip, MRT material return, TIS tool issue, TRN tool return, TAL tool allocation, DC delivery challan, SAJ stock adjustment, STV stock verification, DMG damage report, MTR missing tool report, CAL calibration record, TIN tool inspection.

### 05 · Purchase
- **Permanent** — VEN vendor.
- **Annual** — PI purchase indent, MR material requisition, RFQ request for quotation, QTN quotation register, CS comparative statement, PO purchase order, PAP purchase approval, DFL delivery follow-up, VEV vendor evaluation, PRT purchase return.
- Preserve vendor quotations, invoices and delivery references. Open orders retain the original PO across financial years.

### 06 · Operations
- **Permanent** — PRJ project, WO internal work order, WP work package.
- **Annual** — DPR daily progress report, MPD manpower deployment, EPD equipment deployment, WAL work allocation, SHO shift handover, BDR breakdown report, DTM downtime, MNT maintenance request, OMR material requirement, WCR work completion report, PDR productivity report.
- Separate area codes from transaction IDs. WFL Wheel Forging Line, AFL Axle Forging Line, MS Machine Shop, MS-FFA FFG Axle, MS-FMG FFG/MAG, MS-GAN Gantry Operations, DS Die Shop. Link the unchanged customer work order reference to WO.

### 07 · Safety
- **Annual** — JPR JTRWF permit register entry, IND induction, TBT toolbox talk, JSA job safety analysis, RA risk assessment, SIN safety inspection, INC incident report, NMR near-miss report, OBS safety observation, PPE PPE issue, STR training, CAPA corrective action, MED medical fitness record, ECR equipment certificate register.
- JPR identifies the BALSONS register entry only. JTRWF alone issues permits. Store the original issuer number exactly and record changes only from JTRWF evidence.

## Issue, corrections and rollover

Portal 00 owns ID & Document Numbering Control. Display record type, code, financial year or permanent scope, last serial, next serial and reset policy. Generate centrally at the approved issue stage, protect concurrent allocation, reject duplicate IDs globally and return the existing reference on retry. Prevent manual edits to issued numbers. Detect gaps, audit allocations and recover incomplete transactions without recycling failed, reversed or cancelled numbers.

Append -R01, -R02 for revisions and -A01, -A02 for amendments to the original reference. Retain prior versions. Reprints keep the same number with print history. Cancellations retain the number with CANCELLED status.

Only annual counters restart. Preserve open items, approvals, employee histories, balances, outstanding advances, allocations and returns. Preserve V1 identifiers and external references exactly. Check existing series and locked challan, PO and payslip layouts before implementation. Escalate conflicts without renumbering or altering approved originals.
