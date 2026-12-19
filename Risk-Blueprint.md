# BALSONS EOS V2
## RISK CONTROL, PREVENTION & MANAGEMENT PROTECTION FRAMEWORK

**Project:** BALSONS Enterprise Operating System – Jupiter JTRWF  
**Document:** Risk Management and Operational Safeguards  
**Version:** 1.0  
**Policy Position:** BALSONS Management Protection First

## 1. CORE CONTROL POLICY

BALSONS EOS V2 must operate on five fundamental principles:

1. **Prevent first:** Stop incorrect or unauthorised transactions before they are saved or transferred.
2. **Verify before action:** No financial, attendance, inventory or compliance transaction should proceed without required validation.
3. **No silent changes:** Every important change must have an identifiable user, timestamp, previous value and new value.
4. **Management control:** Central Admin retains authority to suspend access, stop transactions and investigate exceptions.
5. **Business continuity:** A technical failure must not result in duplicate transactions, lost records or uncontrolled manual processing.

---

## 2. RISK REGISTER AND BALSONS-PREFERRED SOLUTIONS

| Risk | Potential impact on BALSONS | Recommended control and solution |
|---|---|---|
| Payroll rule not approved | Incorrect salary or wage payment | Keep the affected calculation component DISABLED. Show an exception. Require documented management approval before activation. |
| Gate events treated as attendance | Unjustified wage payment | Gate records are evidence only. Attendance must be reconciled against the approved attendance register and verified by the authorised person. |
| Incorrect sheet data | Wrong information reaches other portals | Validate at entry and during sheet monitoring. Mark invalid records `NEEDS_FIX`. Block downstream handover until corrected and revalidated. |
| Manager and Admin edit simultaneously | Data overwrite or conflicting changes | Use version-controlled updates, row-level locking and conflict detection. Reject stale saves and show both the current record and attempted change for resolution. |
| PIN leakage | Unauthorised access or fraudulent action | Hashed PIN storage, rate limiting, progressive lockout, session expiry, one active portal session per user and immediate Admin revocation. |
| Manager leaves BALSONS | Former employee retains system access | One Admin action must suspend the account, revoke sessions, remove spreadsheet access and disable approval authority. |
| Portal URL discovered externally | Unauthorised access attempts | Treat all frontend pages as public. Never expose data or secrets in frontend code. Require server-side authentication and authorisation for every API operation. |
| Google or Cloudflare service limits | Delays or unavailable operations | Monitor quotas, latency and failures. Use batching, retries, queues and alerts. Clearly show delayed or failed synchronisation. |
| V1.0 and V2 operating together | Records entered in the wrong system | Establish an approved cutover plan, designated system of record, transaction freeze and controlled migration or historical access arrangements. |
| Duplicate form submission | Duplicate payments, receipts or entries | Use unique transaction IDs and idempotency keys. A repeated submission must return the original result instead of creating another transaction. |
| Incorrect approval | Unauthorised financial or operational commitment | Enforce approval hierarchy on the backend. Record approver identity, decision, timestamp and approval evidence. |
| Employee master duplication | Duplicate payroll or workforce records | Enforce unique employee IDs and controlled employee creation. Detect matching identity details before registration. |
| Incorrect attendance | Excess or short wage payment | Apply approved attendance rules, anomaly checks and authorised corrections. Keep original attendance history and correction reasons. |
| Incorrect wage rate or salary | Financial loss or employee dispute | Restrict rate changes to authorised roles. Require effective dates, supporting approval and a complete revision history. |
| Payroll processed twice | Duplicate salary or wage payments | Lock each payroll period after approval. Prevent duplicate payment references and require an authorised reversal or reissue. |
| Advance confused with earnings | Incorrect gross wages or deductions | Maintain separate ledgers for cash advances, recoveries, earnings, deductions and actual payments. Never interpret historical daily-column advances as attendance or wages earned. |
| Partial API or sheet write | Incomplete transactions | Use transaction state tracking, unique IDs and reconciliation. Mark incomplete operations as `PENDING_RECOVERY`; never report them as completed. |
| Incorrect stock issue | Material or tool loss | Validate item, quantity, available stock and authorised recipient before issue. Record issue, return and adjustment history. |
| Unauthorised purchase order | Financial liability | Enforce approved purchase authority, amount limits where approved, segregation of duties and immutable PO approval history. |
| Lost or corrupted database | Operational disruption | Maintain scheduled backups, protected snapshots and tested restoration procedures. Keep production and test environments separate. |
| Insider manipulation | Financial or operational fraud | Restrict permissions, maintain immutable audit records, flag unusual changes and provide Admin exception reports. |
| Network interruption | Lost or uncertain transactions | Display connection status. Preserve form data where safe. Check transaction status before retrying. Do not create duplicate records. |

---

## 3. SMART CONTROL SOLUTIONS – HOW BALSONS SHOULD IMPLEMENT THEM

### 3.1 Payroll protection – No wrong payment

Payroll is a financially sensitive module and must have stronger controls than ordinary data-entry screens.

**Mandatory rules:**

- Two distinct payroll categories: `MONTHLY_EMPLOYEE` and `DAILY_WAGE_EMPLOYEE`.
- One approved 12-hour shift arrangement at JTRWF.
- No second shift or automatic 8-hour default.
- Only approved attendance can be used for payroll.
- Salary structures and daily wage rates must have approved effective dates.
- Unapproved payroll rules remain disabled.
- Exceptions must be resolved before payroll approval.
- Cash advances and advance recoveries must remain separate from wage earnings.
- No automatic payment based solely on gate entry or attendance imports.

**Recommended payroll workflow:**

`Prepare → Validate → Calculate → Exception Review → Authorised Verification → Approval → Lock → Payment → Reconciliation`

For stronger financial protection, the person preparing payroll should not be the sole person approving and releasing the payment. Final approval and payment authority must be assigned by BALSONS management.

**Important:** Once a payroll run is approved and locked, changes must be made through a controlled adjustment, reversal or reissue—not by editing the approved payroll in place.

### 3.2 Data protection – No bad data handover

Every record must pass through three checks:

1. **Entry validation:** Check mandatory fields, data types, permitted values and business rules.
2. **Record validation:** Check consistency against relevant master records and existing transactions.
3. **Handover validation:** Check again before sending information to another portal.

Use these record states:

| State | Meaning |
|---|---|
| DRAFT | Not yet submitted |
| VALID | Passed validation |
| PENDING_APPROVAL | Awaiting authorised approval |
| APPROVED | Authorised for the next stage |
| NEEDS_FIX | Invalid or incomplete |
| BLOCKED | Transfer or action prohibited |
| COMPLETED | Successfully processed |
| CANCELLED | Cancelled through an authorised process |

A `NEEDS_FIX` or `BLOCKED` record must never trigger a downstream business action.

### 3.3 Concurrent editing – No overwrite

Use optimistic concurrency control.

Every record must carry:
- Unique record ID.
- Current version number.
- Last updated timestamp.
- Last updated user.
- Record status.

When a user saves a record, the backend must compare the submitted version with the latest stored version.

If the versions do not match:
- Reject the stale save.
- Preserve the latest stored record.
- Show the user that another authorised user has changed the record.
- Allow the user to review and submit a corrected update.

Do not silently merge conflicting financial, attendance, stock or approval fields.

### 3.4 PIN and access security

Implement:

- Six-digit PIN authentication.
- Secure salted password hashing using an appropriate password-hashing algorithm.
- No plaintext PIN storage.
- Progressive failed-login delays and temporary lockout.
- Session expiry after inactivity.
- One active portal session per user, with a controlled replacement policy.
- Immediate account suspension.
- Immediate session revocation.
- Login and failed-login audit records.
- Admin-controlled PIN reset.
- No PIN displayed to Admin after creation.

A six-digit PIN is not strong enough to stand alone without server-side rate limiting and session controls. Sensitive actions should also require appropriate approval.

### 3.5 Employee exit and manager replacement

Create a dedicated **USER EXIT / ACCESS REVOCATION** action in Admin.

One controlled operation must:

1. Suspend the user.
2. Revoke all active sessions.
3. Remove their Google Sheet access.
4. Remove their approval permissions.
5. Block API access.
6. Record the reason and effective time.
7. Generate an Admin audit entry.
8. Allow a replacement manager to be assigned separately.

The departing manager's historical actions must remain visible in the audit log.

### 3.6 V1.0 and V2 protection

V1.0 and V2 must never operate as uncontrolled parallel transaction systems.

Before cutover:
- Identify the approved system of record for each business process.
- Approve a written cutover date and time.
- Complete any separately approved historical migration.
- Reconcile employee, attendance, payroll, stock and transaction balances where applicable.
- Communicate the new entry procedure.
- Restrict the old system to the approved access mode.
- Monitor the first V2 operating period closely.

Do not modify, migrate, overwrite or test-write to existing V1.0 production databases without explicit approval.

---

## 4. ADDITIONAL SMART MANAGEMENT CONTROLS

The following controls should also be included because they materially reduce operational and financial exposure.

| Control | BALSONS benefit |
|---|---|
| Daily exception dashboard | Management sees unresolved problems without checking every portal. |
| Approval ageing alerts | Pending approvals cannot remain unnoticed. |
| Duplicate transaction detection | Reduces duplicate entries and payments. |
| Unusual change detection | Flags unexpected wage, rate, quantity or permission changes. |
| Mandatory correction reason | Makes every important correction accountable. |
| Period locking | Prevents unauthorised changes to closed payroll and reporting periods. |
| Maker-checker workflow | Separates preparation from approval for sensitive transactions. |
| Transaction reconciliation | Detects differences between portal records and spreadsheet records. |
| Automatic audit trail | Provides traceability during disputes and internal reviews. |
| Backup restoration tests | Confirms backups are actually usable. |
| Failed-event monitoring | Prevents cross-portal handovers from silently disappearing. |
| Management emergency lock | Allows Admin to suspend a portal's sensitive transactions during an incident without deleting records. |

---

## 5. ADMIN MASTER CONTROL – RISK COMMAND CENTRE

The Admin portal must include a dedicated **Risk & Exception Control Centre**.

### Recommended dashboard

| Indicator | Purpose |
|---|---|
| Critical exceptions | Immediate management attention |
| Records marked NEEDS_FIX | Data correction backlog |
| Failed handovers | Cross-portal integration problems |
| Pending approvals | Management action required |
| Failed login attempts | Access security monitoring |
| Active sessions | Current access overview |
| Payroll exceptions | Financial protection |
| Unreconciled transactions | Data integrity monitoring |
| Sync failures | Infrastructure monitoring |
| Backup status | Business continuity |

### Alert classification

- **CRITICAL:** Financial exposure, unauthorised access or serious safety/compliance risk.
- **HIGH:** Blocked approvals, failed handovers or significant data inconsistencies.
- **MEDIUM:** Outstanding corrections, ageing records or repeated errors.
- **LOW:** Informational events and routine monitoring.

### Admin emergency actions

Authorised Central Admin should be able to:

- Suspend an individual account.
- Revoke all sessions.
- Suspend a portal's sensitive transaction processing.
- Block a specific event or handover.
- Lock a payroll period.
- Disable a configuration change.
- View the complete audit trail.
- Initiate a controlled recovery process.

Emergency controls must never delete data or bypass required audit records.

---

## 6. RESPONSIBILITY MATRIX

| Activity | Department User | Portal Manager | Central Admin |
|---|---|---|---|
| Normal data entry | As authorised | Yes | Yes |
| Department record verification | As assigned | Yes | Oversight |
| Direct departmental sheet editing | No | Yes, own portal only | Yes, controlled |
| User creation | No | No | Yes |
| PIN reset | No | No | Yes |
| Access suspension | No | Request/notify | Yes |
| Department approvals | As authorised | As assigned | Oversight |
| Critical exception monitoring | Own records | Own portal | All portals |
| Cross-portal integration monitoring | No | Department visibility | Full control |
| System configuration | No | Limited approved settings | Yes |
| Audit review | Limited | Own portal | Full system |

Final business approval authority must follow the separately approved BALSONS delegation of powers. Technical Admin access must not automatically grant financial approval authority.

---

## 7. MANDATORY TECHNICAL ACCEPTANCE TESTS

The developer must demonstrate the following before production approval.

1. Invalid payroll rule cannot be calculated or approved.
2. Unverified Gate entry cannot become payable attendance.
3. A `NEEDS_FIX` record cannot trigger a downstream handover.
4. Simultaneous editing cannot silently overwrite a record.
5. Repeated PIN failures trigger the configured security control.
6. A suspended user immediately loses API access.
7. A departing manager loses sessions and spreadsheet access.
8. Publicly discovering a portal URL does not expose protected data.
9. API quota failure is detected and reported.
10. Retrying a transaction cannot create duplicates.
11. Partial transactions are detected and reconciled.
12. Locked payroll cannot be edited in place.
13. V1.0 production data remains untouched.
14. Backup restoration is successfully tested.
15. Every critical action appears in the audit trail.

All tests must produce recorded evidence. A developer's verbal assurance is not sufficient.

---

## 8. FINAL BALSONS MANAGEMENT POLICY

BALSONS EOS V2 must not rely on users remembering rules or managers manually checking every transaction.

The system itself must enforce the approved rules.

**No approval – No financial processing.**

**No verification – No attendance transfer.**

**No validation – No downstream handover.**

**No authorisation – No access.**

**No audit record – No accepted critical transaction.**

**No management approval – No production cutover.**

The system must protect BALSONS from incorrect payments, unauthorised changes, operational errors, data loss and internal misuse while keeping daily work simple and fast.

**Final principle:**

*Prevent mistakes automatically. Escalate exceptions intelligently. Keep management in control. Preserve every important record.*

**BALSONS HEAVY LIFT & SHIFT**  
*Difficult We Do Easily, Impossible Takes Little Time...!*