# BALSONS EOS V2 | Jupiter JTRWF
## Project delivery plan · Draft 06

**Owner** BALSONS Management · **Baseline** [Master blueprint v2.1](Blueprint-v2.1.md) · **Current phase** 0, started · [V1 intake checklist](Phase-0-Checklist.md)

**Review status** [All 14 Phase 0 deliverables](Phase-0-Deliverables/README.md) are prepared for management review. The register identifies remaining V1 evidence and management approvals. Hold development until management accepts the verified design package in writing. No live changes, migration or deployment are included.

**Additional references** [UI, UX and branding v1.0](UI-Blueprint.md) is the management-approved design baseline for all eight portals (item 18). [Risk protection v1.0](Risk-Blueprint.md) supplies the controls and mandatory release tests below. Subject to the revisions below, preserve v2.1 business rules, eight portals and the original sequence. This revision authorises documentation only.

**Current management directions take precedence over conflicting source text.** JTRWF alone issues permits. BALSONS records every JTRWF permit covering its work. Disregard the earlier internal permit hierarchy, issue forms and new-permit shortcuts. Plan for User ID plus six-digit PIN and limited Gate buffering. The three release priorities are independent Finance controls (§8), one Admin emergency screen (§12) and automatic reconciliation (§11). See [Phase 0 review and acceptance cases](Phase-0-Review.md). Implementation details remain proposals pending approval.

### Fixed configuration · Management confirmed

| Setting | Standard |
|---|---|
| Central Admin email | BALSONSPORTALS@GMAIL.COM |
| Brand prefix | BHLS |
| Project | Jupiter (JUP) |
| Financial year | April–March |
| FY format | YY-YY, e.g. 26-27 for April 2026 through March 2027 |
| Serial | 0001 onwards, preserving leading zeros |
| Generation | Automatic |
| Duplicate IDs | Prohibited |

JTRWF remains the site. Portal authentication remains User ID plus six-digit PIN. The designated Admin login is ADMIN with internal ID BHLS-JUP-USR-0001. This grants no automatic Finance authority.

**Approved for all eight portals** — [BALSONS Master Numbering Standard V1.0](Master-Numbering-Standard-v1.0.md) governs every listed type. Permanent IDs such as BHLS-JUP-EMP-0001 continue across years. Annual document series such as BHLS-JUP-PO-26-27-0001 restart independently on 1 April in Asia/Kolkata. Expand past 9999. Portal 00 controls central issuance, gap detection, revisions, amendments and recovery. Never recycle numbers or reset outstanding obligations.

Phase 0 checks existing series and locked print layouts against the approved register. Flag conflicts for review. Preserve existing IDs and external JTRWF permit numbers. Test concurrent allocation, duplicate rejection, retries and the March–April boundary against the approved format.

## 1. Existing system assessment

The initial folder was empty. All three supplied blueprints, twelve images and the existing V2 login HTML were reviewed. The login reference lacks User ID. See the review for asset findings. V1 behaviour, volumes, code quality, file permissions, historic data and print fidelity remain unverified. Treat each stated V1 rule as a preservation requirement. Record evidence by filename, version, owner, relevant tab or page, finding and sign-off. Keep personal and payroll data out of test fixtures.

## 2. V1 to V2 gap review and decision register

| ID | Owner to consult | Evidence or decision needed | Acceptance condition |
|---|---|---|---|
| A | Admin | V1 source snapshot, sheet designs, scripts, triggers, Drive structure, prior approvals | Map every existing field, formula, permission and automation to preserve, replace or defer with reasons |
| B | HR | Existing V1 identity samples and sequence evidence, onboarding forms, logo and card artwork | Confirm uniqueness, issue/replacement process and approved bilingual or multilingual labels |
| C | Site management and Payroll | Shift start/end, breaks, overnight work date, weekly offs, holidays, leave, late/early, missing punches, half days and overtime | Signed calendar and worked attendance examples for both categories |
| D | Finance and Payroll | Redacted historical registers, salary components, rate history, proration, rounding, deductions, recovery rules, payslip and payment evidence | Signed expected results for both categories and named independent approval and payment authorities |
| E | Store and Purchase | 264-tool master, identifiers, valuation method, locked challan and PO, tax/freight rules and approval limits | Match identifiers and printed samples, reconcile partial receipts |
| F | Gate, Operations and Safety | Gate translations, clearance criteria, work areas, JTRWF permit list and redacted copies, emergency and outage procedures | Identify the source for every JTRWF issue and change, BALSONS recorder and completeness reviewer |
| G | Admin and department heads | User roster, permitted direct edits, retention, backup frequency, recovery targets, peak traffic, devices and printers | Approve access matrix, measurable service targets and recovery drill |
| H | Management | Budget, staffing, review availability and pilot window | Estimate effort by phase after inventory. Reforecast after foundation benchmarks |

For every decision record the approver, evidence, effective date, affected tests and status. Remaining evidence and detailed decisions are open. Apply the settled directions above. Resolve design dependencies before coding. Keep unapproved calculations disabled. Historical migration requires its own written plan and explicit approval.

### Additional Phase 0 decisions

| ID | Decision and evidence | Checklist |
|---|---|---|
| I | Apply approved branding. Review portal tasks, KPI definitions and remaining print references. Agree device and measurement conditions. | U01–U05 |
| J | Use an explicit Admin-issued User ID field and masked six-digit PIN. Define inactivity, replacement, access removal and emergency authority. Risk §6 mentions Department User. No such access is granted pending an explicit scope decision. | R01–R04 |
| K | Identify which direct Sheet edits can be controlled before use. Map protected records, recovery, manual Gate register reconciliation, reconciliation and escalation. | R05–R08 |
| L | Assign process owners, system of record, cutover and rollback criteria. Identify who accepts test evidence. | R09–R10 |

## 3. Proposed technical architecture

Private GitHub source → Cloudflare Pages with eight responsive routes → central Google Apps Script API → eight Google Sheets workspaces and restricted Google Drive files. Separate TEST and PROD deployments, configuration, credentials, sheets and document locations. No browser access to Sheets. Verify cross-origin requests, session handling, file permissions, execution quotas and peak concurrency in TEST before accepting the foundation.

Use Asia/Kolkata, INR, April–March and BHLS Employee ID. One centrally configured 12-hour shift. Shared light interface with teal #0097B2, red #E64646 and charcoal #102D35. Use consistent navigation, dense tables, fast search, clear errors and save confirmation.

### Shared design delivery · UI §§1–5 and 7–23

**Item 18 approved.** Use the [BALSONS wordmark](logo%20balsons.jpg) as the official logo, the [BS symbol](assets/bs.png) as favicon and the [press installation image](assets/balsons-press-installation.jpg) as login background. Preserve the embedded branding without duplication. Correct the clipped logo at 1024 px and check the User ID and PIN layout at all five reference sizes during future implementation. Working screens still require acceptance.

After explicit development approval, phase 1 builds once in this order.

1. **Brand foundation.** Centralise the full UI §2 palette, spacing, icons, radii, shadows, dimensions and Inter / Segoe UI / Arial typography. Reserve red for critical or destructive actions. Preserve official logo proportions, clear space and approved variants across login, shell, loading, print and BS favicon. Light first. Optional dark theme only after light approval.
2. **Application shell.** Use the approved press installation image on the JTRWF login, User ID and masked six-digit numeric PIN input and generic failure feedback. Provide collapsible navigation with at most three levels, breadcrumbs, scoped search, role shortcuts, account/logout, time, alerts and connectivity. Use a contextual drawer only when helpful. Keep back navigation predictable.
3. **Components.** Reuse labelled forms with inline validation, draft preservation where safe, duplicate protection, short confirmation dialogs, sticky sortable tables, filters, authorised bulk actions and exports. Include loading, empty, error and recovery states. Use UI §8 text badges. Distinguish workflow labels from server validation and connectivity. Deduplicate alerts and show event, record, time, next action and permitted link in the notification centre. Use toasts for brief feedback.
4. **Responsive behaviour.** Full desktop tables and multi-column forms, adaptive tablet columns and single-column mobile forms with cards where useful. Aim for 44 × 44 px touch targets, visible focus, keyboard operation, strong contrast, explicit status text and reduced motion. Follow UI §10 timing ranges without delaying actions. Format DD-MM-YYYY, 24-hour Asia/Kolkata time and right-aligned INR amounts.
5. **Performance.** Split by portal and feature, optimise fonts and imagery, render primary data first, virtualise large tables where needed and avoid loading unrelated departments. Apply the same library first to Admin, then reuse after approval. A visual change cannot alter permissions, workflows, schema or locked forms. No dummy production content.

## 4. Portal scope and delivery sequence

See the [phase roadmap](Project-Roadmap.md) for the accelerated Phase 0 review, sequential acceptance requirements and delivery forecasting.

Phase numbers determine build order. Portal numbers remain fixed. Develop only one portal at a time. Every portal includes its own dashboard, reports, analytics, document register, attachments, forms, PDF and print centre, notifications, search and archive. No standalone MIS, Document Hub or supervisor portal.

| Phase | Deliverable | Demonstration required for acceptance |
|---|---|---|
| 0 | Verified design package covering sections 1–14 | Apply the approved design baseline and review remaining risk decisions, close register, approve field dictionary, API contracts, process diagrams, test examples and release plan. Obtain written permission to code |
| 1 | TEST foundation, brand foundation, shell, component library, API, identity, permissions, approvals, audit, events, sync, forms, reports, alerts and backup | Reject unauthorised calls, reconcile concurrent edits, recover interrupted writes, restore backup and report measured load results |
| 2 | 00 Admin · Risk & Exception Control Centre, user exit, emergency locks, users, departments, ID & Document Numbering Control, settings, monitoring, releases and global alerts | From one screen suspend user, revoke sessions, freeze sensitive writes, inspect automatically detected mismatches and safely retry a failed event and trace each action without erasing history |
| 3 | 02 HR · employees, contractors, daily labour, joining, leave, documents, qualifications, history and exits | Issue unique BHLS IDs, bulk print duplex QR cards, replace lost card, deactivate leaver |
| 4 | 01 Gate · mobile English/Hindi/Odia, scanning, visitors, vehicles, drivers, materials, tools, passes and muster | Test the 15-minute and 50-record limits independently, manual fallback, blocked offline photos and duplicate-free reconnect. Check HR and Safety evidence, reject missing clearance, capture photos and references, flag missing exits, overstays and overdue returns |
| 5 | 04 Store · items, tools, stock, GRN, issue, return, allocation, calibration, damage, valuation and reconciliation | Verify 264 tools across LF, PT, MT, HF, CC, ELE, SF, HT. Trace receipt through work-order consumption and return |
| 6 | 05 Purchase · indents, requisitions, vendors, RFQs, quotations, comparisons, approvals, PO amendments and delivery | Compare GST and freight, approve PO, reconcile partial GRNs and flag overdue balance |
| 7 | 06 Operations · work orders, roster, manpower, equipment, progress, downtime, materials, productivity and handover | Report planned versus actual work for Wheel Forging Line, Axle Forging Line, Die Shop and Machine Shop with FFG Axle, FFG/MAG and Gantry Operations distinct |
| 8 | 07 Safety · inductions, fitness, training, JTRWF permit register, toolbox talks, job risk analysis, inspections, PPE, certification, incidents and corrective actions | Reconcile all JTRWF-issued permits to the source list. Demonstrate no BALSONS issuance or approval capability. Verify expiry, incident escalation and live TEST links to Gate and Operations |
| 9 | 03 Payroll · verified attendance, monthly salary, daily wages, ledgers, approval, slips and reconciliation | Match signed examples, block duplicate runs and payments, deny maker approval and release, prove independent Finance checks |
| 10 | Full integration and user acceptance testing (UAT) | All 15 risk tests, revision 03 cases, eight portal design reviews and twelve handovers pass with real TEST components. Management reviews evidence and separately authorises production |

### Working screen acceptance · UI §6

Each dashboard shows role, date, priority actions, deadlines, recent activity and four to six useful KPIs linked to permitted filtered records. Show trends only with reliable history.

| Portal | Demonstrate on working screens |
|---|---|
| Admin | Health, approval queues, audit timeline and exception investigation with all ten risk indicators available beyond the summary |
| Gate | Minimal typing, large IN and OUT actions, explicit PENDING CLEARANCE, CLEARED, BLOCKED and OVERDUE text in the approved languages |
| HR | Searchable directory, sectioned profile, identity, status, documents, qualifications and duplicate warning before registration |
| Payroll | Period → category → verified attendance → earnings → advances and recoveries → deductions → net payable → review. Show exceptions first and separate actual payment |
| Store | Scan and search, separate available, reserved, issued and damaged quantities where applicable. Validate item, quantity, availability and recipient before issue |
| Purchase | Side-by-side quotes, vendor and delivery status, authority limits, immutable approval history and distinct receipt role |
| Operations | Area deployment board, work progress, equipment, downtime, maintenance coordination and single-shift handover |
| Safety | JTRWF issued-permit register, missing copies, expiry and source updates, qualification evidence, prominent critical exceptions, incident owner and corrective action status |

**At each portal boundary** include the §13 screenshot pack, measured results and management review of actual screens. Deliver functional, security and integration results, print samples, database integrity checks, defect list, user guide and administrator notes. Record the build, approver, date and decision. Stop until explicit management approval for the next portal.

Use synthetic contract fixtures in TEST for later departments, particularly Safety → Gate, Purchase → Store and Safety → Operations. Label fixture results as provisional. Replace fixtures and rerun affected cases when the provider exists. Missing or stale clearance cannot grant access. Factory entry alone never authorises work.

## 5. Proposed logical sheet schema

Each row below is one primary workspace. Tab names are proposals pending V1 comparison. Use stable record IDs, version, status, creation and change timestamps, actor and source reference. Link employees by BHLS ID. Never use row position as identity.

| Owner | Proposed tab groups and key relationships |
|---|---|
| 00 Admin | Users, Roles, Sessions, Settings, Sequences, Calendar, Approvals, Events, Audit, SyncState, Exceptions, RecoveryJournal, EmergencyLocks, AccessRevocations, Backups, Releases linked by user, entity and version |
| 01 Gate | Visits, Movements, CaptureReceipts, Vehicles, Drivers, Passes, Materials, ClearanceEvidence linked by visit, person, pass and PO/challan |
| 02 HR | Employees, Contractors, Labour, EmploymentHistory, Qualifications, Leave, CardIssues linked by BHLS or contractor ID |
| 03 Payroll | Categories, SalaryTerms, WageRates, Attendance, Runs, RunApprovals, ReleaseEvidence, RunLines, Earnings, Advances, Recoveries, Deductions, Payments, SlipVersions linked by employee, effective period, run and ledger reference |
| 04 Store | Items, Tools, GRNs, ReceiptLines, StockMovements, Allocations, Inspections, Counts linked by item/tool, PO line and work order |
| 05 Purchase | Vendors, Indents, RFQs, Quotes, Comparisons, Orders, OrderLines, Amendments, Deliveries linked by requisition and PO version |
| 06 Operations | Areas, WorkOrders, Rosters, Deployments, Equipment, Progress, Downtime, Requirements, Handovers linked by work order, area and shift date |
| 07 Safety | Inductions, Fitness, JTRWFPermitRegister, PermitEvidence, PermitHistory, Training, Risks, Inspections, PPE, Certificates, Incidents, Actions linked by person, equipment, area and permit |

Each workspace also needs document, revision, print and notification registers. Store Drive file references with access checks. Final dictionary must specify type, required fields, allowed values, uniqueness, relationships, edit rights, masking and retention per field.

## 6. API and synchronisation

Define actions for login/logout, session revocation, search/read, save, submit, approve/reject, reverse, attach, print/export, changes and event retry. Each request carries a request ID, action, portal, payload and where relevant record ID, expected version and duplicate-prevention key. Derive identity and privileges server-side. Return status, reference, version and safe field errors.

Validate → lock → recheck version and duplicate key → batch write → journal audit and event outcome → confirm. Reject stale writes with reload guidance. Reconcile partially completed operations by request ID before retry. Never delete transactions. Use authorised reversal or cancellation.

Direct edits trigger validation, version increment, editor/time capture and change counter. Quarantine invalid rows as NEEDS_FIX. Test bulk pastes, unavailable editor identity and missed triggers. Reconcile nightly. Poll visible screens only, targeting 30 seconds subject to measured platform limits. Use incremental reads, pagination, lazy detail loading and short-lived permission-aware caching.

### Transaction protection · Risk §§2–3

Validate fields at entry, compare against masters and existing transactions, then revalidate the current version immediately before handover. Distinguish DRAFT, VALID, PENDING_APPROVAL, APPROVED, NEEDS_FIX, BLOCKED, COMPLETED and CANCELLED. Only a valid, appropriately authorised version can proceed. NEEDS_FIX and BLOCKED prevent downstream action until corrected and revalidated. Preserve the original and reason for every important correction.

Lock the affected record during the version check and write. Show authorised users the stored and attempted values on conflict. Require explicit resubmission. Never silently merge sensitive changes. Return the original result for duplicate keys. On interruption check status by request ID before retry. Mark partial writes PENDING_RECOVERY in the transaction journal, reconcile effects and audit before completion or controlled reversal.

Display Connected, Syncing, Saved, Connection Lost and Sync Error accurately. Show saving immediately and Saved only after backend confirmation. Pending Sync is reserved for explicitly approved offline workflows. Otherwise require connectivity and never silently queue writes.

### Gate only · short connectivity interruptions

**Item 08 approved.** Limit temporary capture to essential movement observations for up to **15 minutes** per interruption and **50 pending records per device**. Stop new local captures at whichever limit is reached first, or earlier if storage fails. Use the controlled manual register for further observations. Keep pending entries intact for reconciliation. Disable offline photographs. Restrict shared-device access to the authenticated operator.

Automatically synchronise on reconnection after validation. The Gate Manager reconciles pending entries and the manual register against confirmed movements, resolving duplicates, conflicts and omissions before closing the interruption.

Allow temporary local retention of essential movement observations from an already authenticated operator. Show Pending Sync, local count and capture time separately from confirmed muster. A pending record cannot grant clearance, release materials, establish attendance or be treated as a confirmed movement. Use the approved site contingency procedure for physical movements. Do not impede emergency egress.

Retain minimum protected data per user and device with a unique capture ID, original event time, sequence and operator. Exclude credentials and attachments. Reconnect by checking prior receipt, revalidating identity, current permissions, emergency locks and event order, then submitting once with the same ID. Retain server receipt time separately. Route conflicts, stale evidence and expired or revoked sessions to controlled review. Never silently drop records or reassign them to the next operator. Remove local data after verified receipt per retention policy. Show the manual fallback instructions when buffering stops. No general offline mode.

## 7. Permissions

| Actor | Permitted scope | Boundary |
|---|---|---|
| Central Admin | All portals, governance and corresponding sheet access | No audit erasure, approval bypass or automatic Finance authority |
| One manager per department | Own portal and permitted fields of own sheet | No cross-department edits. Purchase orders and Store receipts remain separate |
| Payroll Manager | Prepare and review payroll | Cannot provide independent final release |
| Designated Finance authority | Final approval and payment release as authorised | Confirm identity and approval channel before implementation |
| BALSONS Safety | Register and verify evidence received from JTRWF | JTRWF alone controls issue, changes and closure. No internal permit authority or external login assumed |

**User exit / access revocation.** One controlled Admin action records reason and effective time, suspends the account, denies API requests, revokes sessions, removes approval authority and Sheet access, and audits each outcome. Verify actual access removal including inherited sharing. Escalate incomplete revocation immediately and keep it open until verified. Assign a successor separately and retain the former user's history.

## 8. Payroll verification

Reconfirm decisions C and D before phase 9. One active approved effective-dated category per person. Monthly gross uses approved individual salary components and adjustments. Daily gross uses approved effective daily rate × verified payable days plus approved additional earnings. Net subtracts authorised deductions and approved recoveries. Preserve historical daily-column values unchanged as cash advances only.

Maintain five distinct ledgers for earnings, advances, recoveries, deductions and payments. Link recovery to an approved advance and cap it at outstanding balance. Select month → validate active staff, attendance and terms → calculate → resolve exceptions → manager review → authorised verification → independent approval → lock → issue immutable slips → authorised payment release → record actual payment → reconcile. Keep unapproved components disabled and visibly flagged. Restrict rate revisions to authorised users with effective dates, evidence and history. Lock approved periods and reject duplicate payment references. Corrections require a reason and controlled adjustment, reversal or reissue with a new version. Printing never records payment.

### Priority 1 · Payroll maker-checker

Identify the person behind each account. On each run version, bar its preparer and editors from approving or releasing it, including through additional roles, delegated access, imports and direct Sheet changes. Require independently authorised Finance approval before release. Whether the independent checker can also release remains a Finance decision. Do not infer financial authority from Admin access.

Bind the decision to employee lines, rules, totals, version, evidence and actor/time. A change before release invalidates pending approvals and requires fresh review of a new version. Preserve locked originals. Check authorisation and emergency holds again at release. Reconcile actual payment references, partial payments, failures and outstanding amounts before closing. Never retry an uncertain payment without checking its status.

## 9. Attendance verification

Payroll owns the approved JTRWF attendance register. Capture employee ID and name, work date, shift, actual IN/OUT, source, exceptions, status, verified days/hours, approval and remarks. Pair overnight events once under the approved date rule. Route missing or abnormal punches for verification. Support present, absent, weekly off, holiday, approved leave, missing punch, pending verification and half day only if approved. Neither scheduled hours nor entry establishes payable time, overtime or productive deployment.

## 10. Form and print register

| Portal | Outputs to verify with owner |
|---|---|
| Admin | Audit, access, health and release reports |
| HR | Registration, joining, agreement, contractor registration, checklist, qualifications, clearance, exit and CR80 front/back photo QR card |
| Gate | Worker, visitor and vehicle passes, inward slip, outward pass, RGP, NRGP and daily register |
| Store | Locked challan, GRN, issue, return and tool records |
| Purchase | Indent, RFQ, comparison and locked PO |
| Operations | Roster, allocation, progress, breakdown and handover |
| Safety | JTRWF permit register, authorised copies of originals and exception reports, induction, toolbox, risk, inspection and incident records |
| Payroll | Approved A4 salary and wage slips, attendance, earnings, advances, recoveries, outstanding balances, deductions, payments, pending payments, variance, department and audit registers |

Use shared draft, submit, approve and reject controls, document numbers, dates, authors, signatures, attachments and print/revision history. For new layouts include site, department, logo, version, approval history, page numbers and controlled footer. Preserve locked originals. Test A4 portrait and landscape, CR80, browser print, preview, individual and bulk PDFs, reprints, physical sizing, translations and page breaks against approved samples. Verify authorised PDF and Excel reports by period, department, area, employee, contractor and status.

### Safety · external permit register

Record every JTRWF-issued permit relevant to BALSONS, including expired, suspended, cancelled and closed records. Capture issuer, original number and revision, type as printed, issue and validity times, area, scope, work order, covered workers/equipment where stated, restrictions, original copy or source reference, recorder, receipt time and last verification. Link revisions and status evidence without overwriting history. Keep evidence completeness separate from JTRWF status. Missing copies remain visible as exceptions.

Compare the register against JTRWF's issue list and changes by agreed reporting period. Flag missing, duplicate, unverified, expired and mismatched entries. Without an independent source list, report coverage as unverified. Notify Operations of restrictions and recheck applicability before permit-dependent work. Unknown, stale or conflicting evidence cannot establish permission. Gate induction and clearance remain separate. BALSONS cannot generate permit numbers, issue, approve, renew, suspend, cancel or close permits. Only record those actions from JTRWF evidence. Apply this boundary to API, Sheets, forms, print, shortcuts and imports. Preserve originals unchanged.

## 11. Handover matrix

| Source → recipient | Information | Receiver check |
|---|---|---|
| HR → Gate | Employee and contractor validity | Reject inactive identity |
| Safety → Gate | Induction and clearance | Reject absent or expired proof |
| Gate → Store | Material inward | Match inward reference once |
| Store → Gate | Approved outward challan | Check approval and revision |
| Purchase → Store | Approved PO | Match current order lines |
| Store → Purchase | GRN quantities | Reconcile partial delivery once |
| Gate → Payroll | Punch events | Await attendance verification |
| HR → Payroll | Joining, exit and salary changes | Validate effective dates and approval |
| HR → Safety | Induction requirement | Track pending worker |
| Operations → Store | Material requirement | Match work order |
| Store → Operations | Material issue | Attribute consumption once |
| Safety → Operations | Verified JTRWF permit evidence, restrictions and incident status | Enforce applicable work restrictions |

Central event log records unique ID, source, destination, transaction, timestamp, delivery state, attempts, last error and acknowledgement. Deduplicate at receiver, retry failures and expose unresolved cases to Admin. Record role-specific notifications for approvals, handovers, failures, expiry, missing information, overdue returns, tasks and critical exceptions.

### Priority 3 · Automatic reconciliation

For every route above, derive expected transfers from eligible source records independently of the event log. Compare source ID/version and business key → event ID → receiver record and applied version → acknowledgement. Check values and quantities where applicable, including cumulative partial receipts. Store attempts, timestamps, discrepancies and resolution evidence. Verify on delivery, periodically during operations and in the nightly full comparison. Define cadence and escalation per T06.

Detect missing events, stalled or rejected transfers, missing acknowledgements, partial writes, mismatches, duplicates, orphan results and out-of-order versions. Display failures and incomplete transfers in Admin with source and destination links, age, owner and next action. Retry only transient failures after checking receiver state and holds. Never replay an obsolete permission or double-post. Close only after a fresh comparison proves agreement or an authorised reversal is reconciled. Monitor the reconciliation job itself and alert on missed runs. Unsent local Gate observations are invisible centrally until connected. Flag stale device contact separately.

## 12. Security and operational risks

- Admin-issued User ID and PIN only. Use six-digit PINs, a suitable salted password-hashing algorithm, server-side rate limiting and progressive delays. Five failures trigger a 15-minute lockout. Retain configurable 12-hour expiry plus an approved inactivity timeout. One active portal session per user with controlled replacement and immediate revocation. Admin resets only, no PIN redisplay. Log successes and failures. Treat frontend URLs as public. No public signup, Google login or client secrets.
- Enforce server permissions on every action, attachment and export. Mask salary and bank information. Keep credential material outside manager-editable ranges. Audit activity without recording PINs.
- Direct edits can bypass application checks. Prove protection of approvals, locked payroll, credentials and audit history under actual sharing permissions. If controls fail, hold release for an approved access design.
- Benchmark Apps Script limits, queue delays and outage recovery. Agree escalation and manual continuity procedures with site owners before pilot.

### Admin Risk & Exception Control Centre · Risk §§4–6

Inside portal 00, review daily critical exceptions, NEEDS_FIX backlog, failed handovers, pending approvals, failed logins, active sessions, payroll exceptions, unreconciled transactions, sync failures and backup status. Alert on approval ageing, duplicates and unusual rate, quantity or permission changes. Track owner, age, escalation, resolution and evidence. CRITICAL covers financial exposure, unauthorised access and serious safety risk. HIGH covers blocked approvals, failed transfers and major inconsistencies. MEDIUM covers overdue corrections or repeated errors. LOW covers routine information.

**Priority 2 · One emergency screen.** Show target, active sessions, effective restrictions and unresolved failures together. Allow immediate suspension, session revocation and temporary blocking of sensitive operations by portal or action. Enforce each hold server-side before commit, including queued work, retries and Gate replay. Protect direct Sheet paths or quarantine edits from business use. Record reason, operator, time and scope. Show partial enforcement until independently verified. Require authorised resumption, fresh checks on held work and an audit trail. Never automatically release held payments on unlock.

Admin can suspend accounts, revoke sessions, freeze sensitive portal transactions, block individual handovers, lock payroll or reporting periods, disable a configuration change, inspect audit history and initiate recovery. Log scope, reason, actor, time and release decision. Preserve required business approvals. Require immutable evidence for critical actions including prior and new values with sensitive fields protected, decision, approver and supporting reference. Do not accept critical transactions without audit evidence.

Direct Sheet edits require special proof. A trigger runs after editing. Keep protected approvals, audit and locked values outside editable ranges. Reject unverified changes at every downstream read, including the interval before trigger completion. Demonstrate this in TEST. Escalate any unenforceable direct-edit boundary before approving that workflow.

## 13. Test strategy and release checklist

Automate rule tests, permission denials, event contracts, concurrency, duplicate submission, interrupted saves and regression checks on synthetic TEST records. Include overnight punches, missing clearance, leaver access, partial deliveries, expired permits, category changes, excessive recovery and slip revision. Compare expected and actual outputs with named reviewers.

Run end-to-end UAT for onboarding through payment, indent through receipt and issue, and receipt of JTRWF permit evidence through work completion and incident closure. Record build, dataset, expected result, observed result, evidence, owner and retest outcome. Measure dashboard load, API latency, sync delay, quota use and error rates at agreed peak volumes.

### UI performance targets and evidence · UI §§11, 20–23

| TEST operation | Target |
|---|---|
| Cached shell | <1 s |
| Usable typical dashboard | <2 s |
| Normal page change | <300 ms |
| Local feedback | <100 ms |
| Cached or indexed search | <500 ms |
| Typical form acknowledgement where backend permits | <1 s |
| Standard table interaction | <200 ms |

Measure these separately from confirmed saves and the approximately 30-second visible sync target. Record dataset size, cache state, browser, device, network, results and justified exceptions for management review. Test supported Chrome and Edge on Windows desktops and laptops, factory tablets and phones as applicable. Include slow networks, large tables, keyboard, touch, contrast, reduced motion, responsive overflow, role restrictions, errors, printing and logout.

For every portal capture ten views with test evidence: login, dashboard, main table, new form, record detail, approval, reports, document/print, tablet and mobile. Obtain management acceptance of working screens before progressing.

### Mandatory release evidence · Risk §7

Include [V03-01 through V03-06](Phase-0-Review.md) alongside RT01–RT15. All 21 scenarios require evidence.

All tests pending. Run as the relevant features become available and repeat in integrated TEST before production approval. Attach build, tester, date, inputs, expected and observed outcomes, redacted logs or screenshots, result and retest reference to each ID. Unresolved failures block release.

| ID | Required demonstration | Evidence |
|---|---|---|
| RT01 | Unapproved payroll rule cannot calculate or pass approval | Exception and rejected approval |
| RT02 | Gate event alone creates no payable attendance | Matched punch and register |
| RT03 | NEEDS_FIX or BLOCKED cannot trigger downstream action | Event log and unchanged receiver |
| RT04 | Concurrent Manager/Admin edits cannot overwrite silently | Two versions and conflict display |
| RT05 | Repeated PIN failures enforce delays and lockout | Timed login audit |
| RT06 | Suspension immediately denies existing API access | Denied request and audit |
| RT07 | Departing manager loses sessions, Sheet and approval access | Revocation results and access checks |
| RT08 | Public portal URL exposes no protected data | Signed-out page and denied API response |
| RT09 | Quota failure is detected and reported | Simulated failure and alert |
| RT10 | Retrying returns original result once | Same request key and one ledger entry |
| RT11 | Partial write is detected and reconciled | Recovery journal and balanced records |
| RT12 | Locked payroll resists in-place changes | Portal and Sheet denial evidence |
| RT13 | V1 production remains untouched | Environment isolation and deployment log review |
| RT14 | Protected backup restores successfully | Isolated restore and reconciled totals |
| RT15 | Every critical action has complete audit evidence | Action-to-audit comparison and failure case |

Verify all eight code lists against the approved numbering register. Test 9999 → 10000, annual and permanent rollover, concurrent submissions, temporary Gate references, revisions, reprints, cancellation, preserved external references and open balances.

## 14. Release decision and rollback

Prepare a process-by-process cutover register with named owners, authoritative system, approved freeze and switch times, historical access mode and rollback triggers. Prevent parallel entry. Complete only separately authorised migration. Reconcile employee, attendance, payroll, stock and transaction balances. Communicate entry procedures, verify approved legacy restrictions and monitor the first V2 operating period. Changes to V1 require separate explicit authorisation. Record who can halt, resume and reconcile during rollback.

Before PROD require passing automated tests, signed departmental UAT, verified print samples, reconciled data, complete audit trail, tested backup restore, approved release version and rollback rehearsal. On integrity or access failure suspend writes, preserve evidence, revert to the approved build and reconcile outstanding transactions before resuming. Obtain explicit management deployment approval. Keep V1 production untouched.











