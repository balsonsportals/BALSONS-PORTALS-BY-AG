# BALSONS EOS V2 — TEST Google Sheets Registry & UAT Checklist (`RT01–RT15`)

All 8 isolated TEST Google Sheets created under **`balsonsportals@gmail.com`**.  
**Never** link or write to V1 production spreadsheets.

## 1. Script Properties for Google Apps Script (`1bw_MveNmyZFWPNmjvXCRXVKO78j-Vlp2q9I9VLvilYO8jCxJuJqeREI-`)

| Property Name | TEST Spreadsheet ID | Sheet Name |
|---|---|---|
| `SHEET_ID_PORTAL_00` | `19Vny-PP6VUXiHOc6sIn8mTavTAmGI-z1aRBYaOmE1Cw` | `BALSONS-EOS-V2-TEST-PORTAL-00` |
| `SHEET_ID_PORTAL_01` | `1XEJnNxIU-diu0t_SCFgSvnfYPwfMJnzUTsuj7gDVvxA` | `BALSONS-EOS-V2-TEST-PORTAL-01-GATE` |
| `SHEET_ID_PORTAL_02` | `1JHJcZ20rRpVbK58ImQMQMdw3rj6EDcqag53TFhxsFR0` | `BALSONS-EOS-V2-TEST-PORTAL-02-HR` |
| `SHEET_ID_PORTAL_03` | `1qVf7CteR4qmIBTbj5wOHrPqQbtLqVlv_cZaWnWES7mE` | `BALSONS-EOS-V2-TEST-PORTAL-03-PAYROLL` |
| `SHEET_ID_PORTAL_04` | `1DpZs_d1h3-ynVKmpjLBscqPNDl4B830sGWZeVNd2OqI` | `BALSONS-EOS-V2-TEST-PORTAL-04-STORE` |
| `SHEET_ID_PORTAL_05` | `1U04LBzval0_4x3pWyVhpkFTL20YWz7wDkQtyhoQhERM` | `BALSONS-EOS-V2-TEST-PORTAL-05-PURCHASE` |
| `SHEET_ID_PORTAL_06` | `1g-8AtmKmDVYDH1JtN8FI-99MEZzjqja0D259XTuM2B4k` | `BALSONS-EOS-V2-TEST-PORTAL-06-OPERATIONS` |
| `SHEET_ID_PORTAL_07` | `1eFAl4_2oMxwlghDqZG7IQfQH2SaKOAre2sesVjwkG6I` | `BALSONS-EOS-V2-TEST-PORTAL-07-SAFETY` |

After adding those 8 Script Properties, run **`setupAllPortalsWorkspaces()`** once inside Apps Script.

---

## 2. Mandatory Technical Acceptance Checklist (`RT01–RT15` from Risk-Blueprint §7)

| ID | Test Scenario | How to Verify on Live TEST | Status |
|---|---|---|---|
| **RT01** | Unapproved payroll rule / Admin cannot approve payroll | Sign in as `ADMIN` → `03 · Payroll` → click **Finance Approve & Lock** → **DENIED**; sign in as `FIN_CHK` / `135790` → **ALLOWED** | Ready |
| **RT02** | Gate event alone creates no payable attendance | `01 · Gate` → `MARK IN` → Daily Muster footer confirms evidence only | Ready |
| **RT03** | `NEEDS_FIX` / `BLOCKED` cannot trigger downstream handover | `01 · Gate` → `BHLS-JUP-EMP-0003` (induction PENDING) blocked | Ready |
| **RT04** | Concurrent edit cannot overwrite silently | Optimistic `version` check enforced in `localTestBackend.ts` & HR transfers | Ready |
| **RT05** | 5 repeated PIN failures lock account 15 min | Sign-out → enter wrong PIN 5× → lockout triggered | Ready |
| **RT06** | Suspended user immediately loses API access | `00 · Admin` → Users → Suspend user → session revoked | Ready |
| **RT07** | One-action User Exit revokes sessions, Sheet & approval rights | `00 · Admin` → Users → **User Exit** → status `EXITED`, history retained | Ready |
| **RT08** | Public URL exposes no protected data | Signed-out browser shows login screen only; zero Sheet IDs in frontend | Ready |
| **RT09** | Quota/sync failure detected & reported | Connectivity pill switches to `Sync Error` / `Connection Lost` | Ready |
| **RT10** | Retrying returns original result once | Idempotency key cache in `localTestBackend.ts` & GAS `CacheService` | Ready |
| **RT11** | Partial write detected & reconciled | `00 · Admin` → Reconciliation → Test Mismatch → Safe Retry | Ready |
| **RT12** | Locked payroll resists in-place edits | Once `FIN_CHK` locks payroll run, Approve button removed | Ready |
| **RT13** | V1 production remains untouched | All 8 Sheets are brand-new isolated `TEST` spreadsheets | Verified |
| **RT14** | Protected backup restores successfully | `00 · Admin` → Health & Backups → Create Backup → Run Restore Drill | Ready |
| **RT15** | Every critical action appears in audit trail | `00 · Admin` → Audit Trail records all HR, Gate, Store & Admin actions | Ready |
