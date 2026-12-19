# BALSONS EOS V2
## MASTER UI / UX, BRANDING & VISUAL DESIGN BLUEPRINT
**Project:** BALSONS Enterprise Operating System – Jupiter JTRWF  
**Document:** Master User Interface, User Experience & Design System Specification  
**Version:** 1.0  
**Status:** Proposed design baseline for approval  
**Brand:** BALSONS Heavy Lift & Shift

**Brand Motto:**  
“Difficult We Do Easily, Impossible Takes Little Time...!”

---

# 1. DESIGN VISION

BALSONS EOS V2 must look and feel like a premium industrial enterprise command platform developed exclusively for BALSONS.

It must not look like:
- A generic ERP template.
- A basic Google Sheets application.
- A collection of unrelated web pages.
- A conventional admin dashboard with excessive cards.
- An AI-generated interface with unnecessary gradients and decorative graphics.
- A mobile application stretched onto a desktop screen.

It must look like a professionally engineered enterprise operating system.

### The five design objectives

1. **Premium BALSONS identity:** Strong, recognisable branding throughout the system.
2. **Operational clarity:** Employees should understand what to do without training-heavy navigation.
3. **Ultra-fast interaction:** Screens, forms, tables and workflows must respond quickly.
4. **Industrial professionalism:** Clean, structured and technically precise visual language.
5. **One consistent system:** All eight portals must share the same design foundation while retaining their departmental identity.

The interface must prioritise operational efficiency over decoration.

# 2. OFFICIAL BALSONS BRAND IDENTITY

## 2.1 Approved colour palette

Use the established BALSONS colours consistently.

| Colour | HEX | Application |
|---|---|---|
| BALSONS Teal | `#0097B2` | Primary brand, active navigation, primary actions |
| BALSONS Red | `#E64646` | Critical alerts, destructive actions, urgent exceptions |
| Deep Charcoal | `#102D35` | Headers, dark surfaces, strong text |
| White | `#FFFFFF` | Main surfaces |
| Light Background | `#F4F8F9` | Application background |
| Border | `#DCE6E9` | Dividers, table borders, input outlines |
| Secondary Text | `#62757C` | Supporting information |
| Success | `#18865B` | Completed and approved |
| Warning | `#D58A18` | Pending attention |
| Information | `#3276B1` | Informational messages |

### Colour discipline

- Teal is the primary interaction colour.
- Red is reserved for meaningful warnings and critical conditions.
- Do not use red as a decorative colour.
- Do not use excessive gradients.
- Avoid grey-dominated layouts.
- Maintain high text contrast and accessibility.
- Status colours must remain consistent across all portals.

## 2.2 Logo implementation

Use the official BALSONS logo supplied and approved by management.

Logo requirements:
- Preserve original proportions.
- Never stretch, distort or redraw the official logo.
- Use the approved teal/red brand treatment.
- Keep adequate clear space around the logo.
- Provide light-background and dark-background variants where approved.
- Use a high-quality transparent PNG or approved vector asset.
- Do not substitute a text-only logo where the official logo is available.

### Logo placement

1. Main login screen: prominent official logo.
2. Application header: compact logo.
3. Sidebar: compact logo with BALSONS identity.
4. Printed documents: approved document header and logo.
5. Loading screen: compact logo with restrained animation.
6. Browser favicon: approved BS brand mark.

Never use a different logo treatment in individual portals without management approval.

# 3. GLOBAL APPLICATION LAYOUT

All eight portals must follow one consistent application shell.

## 3.1 Desktop layout

The standard desktop interface must contain:

**A. Left navigation sidebar**
- BALSONS logo.
- Portal name and number.
- Main navigation.
- Collapsible navigation groups.
- Active page indicator.
- User profile and logout at the bottom.

**B. Top application bar**
- Current portal name.
- Breadcrumb navigation.
- Global search.
- Notification centre.
- Sync and connectivity indicator.
- Current date and time.
- User name, role and account menu.

**C. Main workspace**
- Page title and description.
- Primary action button.
- KPI summary where useful.
- Filters and search.
- Main working table, form or dashboard.
- Contextual actions and pagination.

**D. Optional right-side panel**
- Record details.
- Quick actions.
- Activity timeline.
- Approval information.
- Related documents.

The right-side panel must appear only when useful. It must not permanently reduce the main workspace unnecessarily.

## 3.2 Recommended desktop proportions

- Sidebar: approximately 240–260 px expanded.
- Collapsed sidebar: approximately 68–76 px.
- Top bar: approximately 60–68 px.
- Main content: flexible remaining width.
- Standard page padding: 24 px.
- Dense operational screens: adjustable 16–20 px padding.

These are design targets, not rigid values. The layout must adapt to available screen space.

## 3.3 Layout reference

The overall visual structure should follow this arrangement:

```text
┌──────────────────────────────────────────────────────────────────┐
│ BALSONS LOGO     PORTAL NAME       SEARCH   ALERTS   USER PROFILE│
├───────────────┬──────────────────────────────────────────────────┤
│               │                                                  │
│  DASHBOARD    │  PAGE TITLE                   + NEW RECORD       │
│               │  Breadcrumb / Page Description                   │
│  OPERATIONS   │                                                  │
│  EMPLOYEES    │  ┌──────────┐ ┌──────────┐ ┌──────────┐          │
│  ATTENDANCE   │  │ KPI 01   │ │ KPI 02   │ │ KPI 03   │          │
│  REQUESTS     │  └──────────┘ └──────────┘ └──────────┘          │
│  APPROVALS    │                                                  │
│  DOCUMENTS    │  SEARCH / FILTERS / ACTIONS                      │
│  REPORTS      │  ┌────────────────────────────────────────────┐  │
│               │  │                                            │  │
│  SETTINGS     │  │       MAIN OPERATIONAL WORKSPACE           │  │
│               │  │                                            │  │
│  USER PROFILE │  └────────────────────────────────────────────┘  │
└───────────────┴──────────────────────────────────────────────────┘
```

# 4. LOGIN EXPERIENCE

The login screen must establish the BALSONS identity immediately.

### Visual direction

- Premium split-screen or balanced single-panel layout.
- Official BALSONS logo.
- BALSONS EOS V2 title.
- Jupiter JTRWF operational system identification.
- Clean six-digit PIN entry.
- Clear login button.
- Secure access message.
- Subtle industrial visual in the background.

### Login background

Use a high-quality industrial photograph relevant to heavy engineering and plant operations.

Possible imagery:
- Heavy forging operations.
- Industrial manufacturing floor.
- Large engineering components.
- Factory infrastructure.
- Industrial material handling.

Avoid:
- Generic stock photographs of office employees.
- Crane-supplier promotional imagery.
- Excessively dark or visually crowded backgrounds.
- Unrelated technology illustrations.

The background must be optimised and must not slow down login.

### PIN entry

- Six-digit PIN.
- Large, clearly visible input.
- Numeric keypad on touch devices.
- Password masking.
- Clear error feedback.
- Rate limiting and secure authentication handling.
- No self-registration.
- No Google Sign-in or OAuth.

The interface must never reveal whether an account exists through overly specific error messages.

# 5. DASHBOARD DESIGN

Each portal must have its own operational dashboard.

Do not create one generic dashboard and simply change its title.

### Dashboard structure

**Top section**
- Welcome message.
- Portal identity.
- Current date.
- Role and department.
- Important pending actions.

**KPI section**
- Four to six meaningful KPIs.
- Large readable values.
- Short labels.
- Trend indicators only where reliable historical data exists.
- Clicking a KPI opens the corresponding filtered records.

**Operational section**
- Pending approvals.
- Recent transactions.
- Important exceptions.
- Upcoming deadlines.
- Department-specific activity.

**Bottom section**
- Recent activity.
- Quick actions.
- Reports and analytics.
- Important notifications.

### KPI card design

Cards should be:
- Compact.
- Consistent in height.
- Easy to scan.
- Clickable only when a meaningful destination exists.
- Free from unnecessary illustrations.

Use colour sparingly. Do not turn every KPI into a brightly coloured card.

# 6. EIGHT PORTALS – INDIVIDUAL VISUAL PERSONALITY

All eight portals share the same application shell, typography, spacing, controls and interaction rules. Each portal receives a subtle departmental visual identity through its icon, accent treatment and operational terminology.

## 00 – ADMIN / MASTER CONTROL

**Identity:** Central command and governance.

Visual characteristics:
- Structured administrative workspace.
- System health and user management.
- Portal access overview.
- Approval queues.
- Audit and event monitoring.
- Configuration and control panels.

Key screens:
- Master dashboard.
- User and PIN management.
- Role and permission management.
- Portal configuration.
- System health.
- Event and sync monitoring.
- Audit history.
- Backup and recovery status.

The Admin portal should feel like a command centre, not a decorative analytics dashboard.

## 01 – GATE ENTRY

**Identity:** Factory access and movement control.

Visual characteristics:
- Fast, high-visibility interface.
- Large action buttons.
- Minimal typing.
- Touch-friendly controls.
- Strong IN / OUT visual distinction.
- Clear clearance and exception status.

Key screens:
- Gate dashboard.
- Person entry.
- Person exit.
- Visitor registration.
- Contractor records.
- Vehicle and driver entry.
- Material inward/outward.
- RGP / NRGP.
- Tool and equipment movement.
- Muster and movement reports.

Gate operators must be able to perform common entry and exit tasks with minimum navigation.

Use a clear operational status vocabulary:
- IN
- OUT
- PENDING CLEARANCE
- CLEARED
- BLOCKED
- OVERDUE

Do not rely on colour alone to communicate status.

## 02 – HR

**Identity:** Employee and workforce management.

Visual characteristics:
- Clean employee-centric layout.
- Profile photographs where available.
- Employee identification.
- Clear employment status.
- Document and qualification tracking.

Key screens:
- HR dashboard.
- Employee directory.
- Employee profile.
- Contractor and labour records.
- Onboarding.
- ID card management.
- Qualification register.
- Leave and attendance records.
- Employee documents.
- Separation and exit.

Employee profile should use a structured layout with tabs or sections rather than one very long form.

## 03 – PAYROLL

**Identity:** Wage and salary processing control.

Visual characteristics:
- Financially precise layout.
- Clear numeric alignment.
- Strong separation of earnings, deductions, advances and payments.
- Readable payroll registers.
- Exception-first processing.

The interface must visibly distinguish:

- Monthly employees.
- Daily-wage employees.
- Attendance.
- Earnings.
- Cash advances.
- Advance recoveries.
- Deductions.
- Net payable.
- Actual payment.

Both employee categories work under the approved single 12-hour shift arrangement at JTRWF. Do not introduce a second shift in the interface.

### Payroll dashboard

Display meaningful indicators such as:
- Employees in payroll.
- Monthly employee count.
- Daily-wage employee count.
- Attendance pending verification.
- Payroll exceptions.
- Payroll awaiting approval.
- Payment pending.

### Payroll calculation workspace

Use a structured review layout:
1. Payroll period.
2. Employee category.
3. Attendance verification.
4. Earnings.
5. Advances and recoveries.
6. Deductions.
7. Net payable.
8. Review and approval.

All monetary values must be right-aligned and formatted consistently in INR.

Historical cash advance values must never be presented as attendance or earned wages.

## 04 – STORE

**Identity:** Inventory, tools and material control.

Visual characteristics:
- Inventory-first workspace.
- Searchable item master.
- Prominent stock availability.
- Clear transaction history.
- QR/barcode-ready screens.

Key screens:
- Store dashboard.
- Item master.
- Stock register.
- GRN.
- Material receipt.
- Material issue and return.
- Tool allocation.
- Tool issue and return.
- Stock reconciliation.
- Inspection and calibration.
- Store reports.

Show available, reserved, issued and damaged quantities separately where applicable.

Preserve the approved existing 264-tool master and category codes.

## 05 – PURCHASE

**Identity:** Procurement and commercial control.

Visual characteristics:
- Document-oriented interface.
- Strong approval workflow visibility.
- Comparison-friendly tables.
- Clear vendor and purchase order status.
- Financial precision.

Key screens:
- Purchase dashboard.
- Indents.
- Requisitions.
- Vendor master.
- RFQ.
- Quotation comparison.
- Comparative statements.
- Purchase orders.
- Approvals.
- Delivery tracking.
- Vendor performance.

Purchase Manager and Store Manager must remain separate roles.

## 06 – OPERATIONS

**Identity:** JTRWF production and equipment operations.

Visual characteristics:
- Operational command-board layout.
- Area-wise deployment.
- Manpower and equipment visibility.
- Work progress.
- Downtime and exception monitoring.
- Shift handover information.

The portal must reflect the actual JTRWF operating structure:

1. Wheel Forging Line.
2. Axle Forging Line.
3. Machine Shop.
4. Die Shop.

Machine Shop must retain its separate operational areas:
- FFG Axle.
- FFG/MAG.
- Gantry Operations.

The approved operating model is one 12-hour shift only.

Key screens:
- Operations dashboard.
- Area deployment.
- Manpower deployment.
- Equipment deployment.
- Work orders.
- Work progress.
- Downtime register.
- Maintenance coordination.
- Shift handover.
- Material requests.
- Productivity reports.

Do not merge the Machine Shop sub-areas into one indistinguishable operational category.

## 07 – SAFETY

**Identity:** Industrial safety, compliance and permit control.

Visual characteristics:
- Clear safety status.
- High visibility for critical exceptions.
- Structured approvals.
- Qualification and compliance evidence.
- Strong incident and action tracking.

Key screens:
- Safety dashboard.
- Permit to Work.
- Toolbox talks.
- Job Safety Analysis.
- Risk assessment.
- Safety inspection.
- Incident and near-miss register.
- PPE.
- Training and induction.
- Qualifications.
- Corrective and preventive actions.

Maintain the approved PTW approval hierarchy and existing approved permit forms. Do not invent new permit categories or change locked workflows.

# 7. TYPOGRAPHY SYSTEM

Use a modern, highly readable sans-serif typeface.

Preferred font stack:
- Inter.
- Segoe UI.
- Arial as fallback.

Typography rules:

| Element | Suggested size |
|---|---:|
| Main page heading | 24–28 px |
| Section heading | 17–20 px |
| Card heading | 14–16 px |
| Body text | 13–15 px |
| Table text | 13–14 px |
| Supporting labels | 11–12 px |
| Button text | 13–14 px |

Use consistent font weights:
- 400: Normal text.
- 500: Labels and controls.
- 600: Headings and important values.
- 700: Key emphasis only.

Avoid oversized text, decorative fonts and excessive uppercase text.

# 8. COMPONENT DESIGN SYSTEM

Every portal must reuse the same approved component library.

### Buttons

- Primary: BALSONS Teal.
- Secondary: White surface with teal border.
- Destructive: BALSONS Red.
- Disabled: Clearly inactive.
- Loading: Visible progress indication.

Buttons must have consistent height, radius, typography and spacing.

### Forms

Forms must:
- Use clear labels.
- Show mandatory fields.
- Provide immediate field validation.
- Preserve entered data during recoverable errors.
- Avoid unnecessary fields.
- Group related information.
- Use sensible defaults only where approved.
- Support keyboard navigation.
- Prevent accidental duplicate submission.

Use multi-column forms on desktop and single-column layouts on mobile.

### Tables

Tables are a major part of BALSONS operations.

They must support:
- Search.
- Filters.
- Sorting.
- Pagination.
- Column alignment.
- Row selection where required.
- Bulk actions where authorised.
- Status indicators.
- Export and print where authorised.

Requirements:
- Sticky table headers.
- Compact but readable rows.
- Right-aligned numeric values.
- Fixed-width date and ID columns where appropriate.
- No unnecessary horizontal scrolling.
- Clearly visible empty states.

Use virtualisation for genuinely large datasets.

### Drawers and modals

Use side drawers for quick record details and related actions.

Use modals for:
- Confirmation.
- Short forms.
- Critical decisions.
- Compact workflows.

Do not put large, multi-section workflows into tiny modals.

### Status badges

Use consistent labels:
- Draft.
- Submitted.
- Pending.
- Approved.
- Rejected.
- Completed.
- Cancelled.
- Overdue.
- Needs Fix.

Every badge must include readable text. Colour alone is insufficient.

# 9. NAVIGATION AND USER EXPERIENCE

The system must be designed around the user's actual work.

### Navigation principles

- No more than two or three navigation levels.
- Frequently used functions must be easy to reach.
- Current page must always be identifiable.
- Breadcrumbs must show the user's location.
- The back action must behave predictably.
- Navigation must not cause unnecessary full-page reloads.

### Search

Provide a fast portal-level search.

Search should support relevant records such as:
- Employee ID.
- Employee name.
- Vehicle number.
- Gate entry number.
- Purchase order number.
- Item code.
- Tool ID.
- Work order.
- Permit number.
- Document number.

Search must respect the user's permissions and must never expose restricted records.

### Quick actions

Provide role-aware shortcuts for frequent activities.

Examples:
- New gate entry.
- Employee registration.
- Attendance verification.
- Payroll calculation.
- Material issue.
- Purchase requisition.
- Equipment deployment.
- New safety permit.

Do not show actions that a user is not authorised to perform.

### Empty states

Every empty table or workspace must explain:
- What the section is for.
- Why no records are displayed, where known.
- What action the user can take next, if authorised.

Avoid blank white screens.

# 10. ANIMATION AND MICRO-INTERACTIONS

Animations should make the application feel polished and responsive, not slow.

### Approved animation behaviour

| Interaction | Target duration |
|---|---:|
| Button hover/press | 100–150 ms |
| Dropdown open | 120–180 ms |
| Modal open/close | 150–200 ms |
| Side drawer | 180–220 ms |
| Tab transition | 100–150 ms |
| Toast notification | 150–200 ms |
| Loading indicator | Immediate |

### Permitted effects

- Subtle button feedback.
- Smooth sidebar collapse.
- Short drawer transitions.
- Lightweight skeleton loading.
- Small success confirmation.
- Notification arrival animation.
- Progress indicators.
- Subtle dashboard number updates.

### Prohibited effects

- Long intro animations.
- Constantly moving background elements.
- Large parallax effects.
- Heavy animated illustrations.
- Excessive bouncing.
- Unnecessary page transitions.
- Animations that delay a user's ability to act.

Respect the operating system's reduced-motion preference.

Animations must never block form submission, navigation or other critical actions.

# 11. ULTRA-FAST PERFORMANCE STANDARD

Performance is a core design requirement, not a later enhancement.

The interface must feel immediate even when the underlying data is substantial.

### Frontend performance

- Lightweight application shell.
- Code splitting by portal and feature.
- Lazy-load nonessential screens.
- Load only the data needed for the current view.
- Use pagination or virtualisation for large tables.
- Avoid unnecessary component re-rendering.
- Cache safe reference data.
- Optimise images and fonts.
- Minimise third-party dependencies.
- Avoid loading all eight portals' data at once.

### Backend interaction

- All data access through the authorised central API.
- Never access Google Sheets directly from the browser.
- Use batch reads and writes.
- Validate data on the server.
- Use idempotency protection for critical transactions.
- Use appropriate locking for concurrent updates.
- Return compact API responses.
- Avoid unnecessary sequential API calls.

### Target performance budgets

These are engineering targets to measure in the TEST environment, not unverified promises.

| Operation | Target |
|---|---:|
| Cached application shell | Under 1 second |
| Typical dashboard usable | Under 2 seconds |
| Normal page transition | Under 300 ms |
| Local control feedback | Under 100 ms |
| Search response | Under 500 ms where cached/indexed |
| Typical form submission acknowledgement | Under 1 second where backend permits |
| Standard table interaction | Under 200 ms |

Measure performance on realistic JTRWF data volumes and the actual intended devices and network conditions.

### Perceived performance

- Display the page shell immediately.
- Show skeletons instead of frozen screens.
- Render available content before loading secondary information.
- Show progress for longer operations.
- Preserve user input when an operation fails.
- Never show a false success message.
- Clearly distinguish saving, saved, syncing and failed states.

# 12. LIVE SYNC AND CONNECTIVITY DESIGN

The application must clearly communicate data state.

Use a compact status indicator in the top bar:

- **Connected:** Backend available.
- **Syncing:** Data exchange in progress.
- **Saved:** Latest operation acknowledged by backend.
- **Pending Sync:** Change awaiting delivery, if an approved offline workflow supports it.
- **Connection Lost:** Backend unavailable.
- **Sync Error:** Action requires attention.

Do not represent a local change as saved before the backend confirms it.

The planned visible-screen sync target is approximately 30 seconds, subject to Apps Script quotas, triggers, network conditions and actual implementation. Use incremental synchronisation and avoid repeatedly reloading entire workbooks.

If offline operation is not implemented for a particular feature, clearly state that the operation requires connectivity. Do not silently queue unsupported transactions.

# 13. RESPONSIVE DESIGN

The application must work on:

1. Desktop computers.
2. Standard office laptops.
3. Factory tablets.
4. Mobile phones.

### Desktop

- Full sidebar.
- Multi-column dashboards.
- Full-width operational tables.
- Advanced filters.
- Keyboard shortcuts where appropriate.

### Tablet

- Collapsible sidebar.
- Larger touch targets.
- Adaptive table columns.
- Touch-friendly forms.
- Quick-action layout.

### Mobile

- Compact navigation.
- Single-column forms.
- Card-based record presentation where tables are unsuitable.
- Sticky primary action where useful.
- Large touch controls.
- Minimal horizontal scrolling.

The mobile interface must not be a scaled-down desktop screenshot.

# 14. DOCUMENTS, PRINTING AND PDF DESIGN

All portals must have a consistent BALSONS document style.

### Standard document design

- Official BALSONS logo.
- Document title.
- Unique document number.
- Department and site information.
- Date and revision.
- Clear information hierarchy.
- Consistent tables.
- Authorised signatures and approval history where applicable.
- Page number and controlled footer.

### Print centre

Provide a common printing experience with portal-specific templates.

Supported outputs:
- A4 portrait.
- A4 landscape.
- Employee ID card CR80.
- PDF export.
- Browser print.
- Bulk document generation where authorised.

Preserve all previously approved BALSONS document designs, including the approved A4 payslip and locked forms.

Do not independently redesign an approved business document as part of a visual refresh.

# 15. NOTIFICATIONS AND FEEDBACK

Notifications must be useful, specific and actionable.

Types:
- Approval pending.
- Approval completed.
- Rejection.
- Missing information.
- Overdue transaction.
- Safety alert.
- Payroll exception.
- Sync error.
- System notice.

Each notification should display:
- What happened.
- Which record is affected.
- When it happened.
- What action is required.
- A direct link to the permitted destination.

Use toast notifications for immediate feedback and a notification centre for persistent items.

Do not flood users with repeated notifications for the same event.

# 16. ACCESSIBILITY AND OPERATIONAL USABILITY

The interface must support real factory and office working conditions.

Requirements:
- Readable text.
- Strong contrast.
- Clear focus indicators.
- Keyboard operation.
- Accessible form labels.
- Proper error messages.
- Touch targets of approximately 44 × 44 px or larger where practical.
- No colour-only status communication.
- Reduced-motion support.
- Consistent date, time and currency formatting.

Use Indian date and currency conventions consistently:
- Date: DD-MM-YYYY.
- Time: 24-hour format.
- Currency: INR (₹).
- Time zone: Asia/Kolkata.

# 17. SECURITY AND PERMISSION-AWARE INTERFACE

The UI must reflect the actual access-control rules.

- Users see only authorised portals and features.
- Users see only permitted records.
- Disabled or restricted actions must not be presented as available.
- Hiding a button is not a substitute for backend authorisation.
- Every sensitive operation must be independently validated by the backend.
- Admin and Portal Manager permissions must remain distinct.
- Do not provide general department users with direct spreadsheet editing access.

The interface must never expose PINs, credentials, hidden administrative data or restricted audit information.

# 18. DESIGN CONSISTENCY AND PORTAL INDEPENDENCE

All eight portals must share:
- Brand identity.
- Typography.
- Layout system.
- Form components.
- Table components.
- Navigation behaviour.
- Notifications.
- Status vocabulary.
- Loading and error patterns.
- Print standards.

However, each portal must retain its own:
- Operational menu.
- Department-specific dashboard.
- Forms and records.
- Permissions.
- Reports.
- Documents.
- Workflows.

The common design system must not turn the eight portals into one uncontrolled, shared data workspace.

# 19. DESIGN TOKENS AND FRONTEND IMPLEMENTATION

Create a central design-token layer.

Example token names:

```css
:root {
  --balsons-teal: #0097B2;
  --balsons-red: #E64646;
  --balsons-charcoal: #102D35;

  --surface-main: #FFFFFF;
  --surface-page: #F4F8F9;
  --border-default: #DCE6E9;

  --text-primary: #102D35;
  --text-secondary: #62757C;

  --status-success: #18865B;
  --status-warning: #D58A18;
  --status-danger: #E64646;
  --status-info: #3276B1;

  --radius-small: 6px;
  --radius-medium: 10px;
  --radius-large: 14px;

  --sidebar-width: 252px;
  --sidebar-collapsed-width: 72px;
  --topbar-height: 64px;
}
```

All colours, spacing, typography, shadows, radii and component sizes must be centrally controlled.

Do not hardcode slightly different versions of the same component in individual portals.

Dark mode may be provided as an optional theme after the light theme is completed and approved. The light theme is the default.

# 20. DESIGN QUALITY ASSURANCE

Before a portal is accepted, test its visual and operational quality.

### Visual review

- Correct official logo.
- Correct BALSONS colours.
- Consistent typography.
- Correct spacing.
- No overlapping components.
- No broken responsive layouts.
- No inconsistent button styles.
- No unreadable tables.
- No accidental horizontal overflow.

### Functional UX review

- Login and logout.
- Role-based navigation.
- Search and filtering.
- Form validation.
- Save and error handling.
- Loading and empty states.
- Notifications.
- Printing.
- Mobile and tablet interaction.
- Keyboard navigation.

### Performance review

- Initial application load.
- Dashboard load.
- Search speed.
- Table performance.
- Form submission.
- Navigation.
- Sync behaviour.
- Slow network behaviour.
- Large dataset behaviour.

### Browser testing

Test supported versions of:
- Google Chrome.
- Microsoft Edge.

Also test common Windows desktop and factory tablet screen sizes.

Provide screenshots and test evidence for:
1. Login screen.
2. Portal dashboard.
3. Main data table.
4. New-record form.
5. Record details.
6. Approval screen.
7. Reports screen.
8. Document/print screen.
9. Tablet layout.
10. Mobile layout.

# 21. STRICT DESIGN GOVERNANCE

The following rules are mandatory.

1. Do not develop a separate visual identity for every portal.
2. Do not use generic ERP templates.
3. Do not change the official BALSONS logo.
4. Do not introduce unapproved colours.
5. Do not add unnecessary animation.
6. Do not compromise speed for visual effects.
7. Do not display decorative KPIs without operational value.
8. Do not use dummy data in production screens.
9. Do not redesign approved BALSONS print formats without approval.
10. Do not make unapproved changes to business workflows.
11. Do not allow a visual refresh to alter database structure or permissions.
12. Do not begin supervisor portal UI development in this scope.
13. Do not move to the next portal until the current portal is completed, tested and explicitly approved by management.

# 22. IMPLEMENTATION AND ACCEPTANCE SEQUENCE

The design system must be built once and reused.

**Step 1 – Brand foundation**
- Official logo integration.
- Colour tokens.
- Typography.
- Icons.
- Spacing and layout tokens.

**Step 2 – Shared application shell**
- Login.
- Sidebar.
- Top bar.
- Breadcrumbs.
- User profile.
- Notifications.
- Responsive layout.

**Step 3 – Shared component library**
- Buttons.
- Forms.
- Tables.
- Drawers.
- Modals.
- Status badges.
- Toasts.
- Loading states.
- Empty states.

**Step 4 – First portal implementation**
- Apply the approved system to the first portal.
- Build real operational screens.
- Test at realistic data volumes.
- Obtain management approval.

**Step 5 – Controlled reuse**
- Reuse the approved system in subsequent portals.
- Add department-specific elements only where operationally necessary.
- Maintain consistency and performance.

**Step 6 – Final design verification**
- Desktop, tablet and mobile review.
- Accessibility review.
- Performance measurement.
- Print verification.
- Screenshot evidence.
- Formal approval.

# 23. FINAL ACCEPTANCE CRITERIA

BALSONS EOS V2 design will be considered acceptable only when:

- It clearly represents the BALSONS brand.
- It looks like a professionally developed enterprise operating system.
- All eight portals share one coherent design language.
- Every portal has a genuine department-specific working interface.
- The system is easy to navigate.
- Operational tasks require minimal unnecessary steps.
- Tables and forms work smoothly with realistic JTRWF data.
- The interface works on desktop, tablet and mobile.
- Animations are subtle and never interfere with work.
- Loading, saving, syncing and error states are accurate.
- The system meets measured performance targets or documents justified exceptions.
- Approved BALSONS document formats are preserved.
- No UI element bypasses permissions or changes business rules.
- Management has reviewed and approved the actual working screens.

---

# FINAL DESIGN DIRECTION

**BALSONS EOS V2 must feel like a serious industrial enterprise command platform—not a website, not a spreadsheet interface and not a generic ERP.**

The visual identity should be:

- Premium.
- Clean.
- Industrial.
- Modern.
- Precise.
- Intelligent.
- Fast.
- Consistent.
- Operationally focused.

Use BALSONS Teal as the signature colour, BALSONS Red for critical attention, and Deep Charcoal for authority and structure.

Keep the interface visually calm, operationally powerful and technically lightweight.

**The ultimate design principle:**

*Every screen must look professional. Every action must be obvious. Every response must feel fast. Every portal must feel like BALSONS.*

**BALSONS HEAVY LIFT & SHIFT**  
*Difficult We Do Easily, Impossible Takes Little Time...!*