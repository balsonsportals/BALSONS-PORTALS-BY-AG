# BALSONS EOS V2 — Separate `PROD` Release Checklist & Registry

**Strictly isolated from `TEST` and untouched from V1.**  
All 8 `PROD` Google Sheets were created under **`balsonsportals@gmail.com`**.

## 1. Isolated `PROD` Google Sheets Registry

| Script Property | `PROD` Spreadsheet ID | Name |
|---|---|---|
| `SHEET_ID_PORTAL_00` | `1My13vLRKINjBDEyUvJRV3rBd3V28Whj4dnnQBG01SbU` | `BALSONS-EOS-V2-PROD-PORTAL-00-ADMIN` |
| `SHEET_ID_PORTAL_01` | `1ih25NfxKTnw4zI1NygO8qCGVeqOpLbwOz9iPNyLM9NU` | `BALSONS-EOS-V2-PROD-PORTAL-01-GATE` |
| `SHEET_ID_PORTAL_02` | `18pM62BgVG-toeglSZQye4kPqa6nuM_58BZMMLVH9Dr0` | `BALSONS-EOS-V2-PROD-PORTAL-02-HR` |
| `SHEET_ID_PORTAL_03` | `1555_qslH4s2q8j0yGASLXtTXxf3ZsDayCsU1H7pZLbs` | `BALSONS-EOS-V2-PROD-PORTAL-03-PAYROLL` |
| `SHEET_ID_PORTAL_04` | `1qlQhsGxQsA-60U9NHygMBJ15vuSgjvwY3Z27g7Zp-2Q` | `BALSONS-EOS-V2-PROD-PORTAL-04-STORE` |
| `SHEET_ID_PORTAL_05` | `1ycB3tMKOBfVhe2j2VcuTknSdGMMYHGioPWdiYcMJzFU` | `BALSONS-EOS-V2-PROD-PORTAL-05-PURCHASE` |
| `SHEET_ID_PORTAL_06` | `1kS5vGYE36s8JQAChzJCsjZmU8lxRhTAOnyuCQ8aLMhw` | `BALSONS-EOS-V2-PROD-PORTAL-06-OPERATIONS` |
| `SHEET_ID_PORTAL_07` | `1eVRKqd7fmPH-7OkJjwCS2_1JT5C1bvavG1k8e5I7oOQ` | `BALSONS-EOS-V2-PROD-PORTAL-07-SAFETY` |

## 2. Separate `PROD` Google Apps Script Deployment
1. Create a **new** Apps Script project named **`BALSONS-EOS-V2-PROD-API`** (do **NOT** reuse the `TEST` Script ID).
2. Push all 8 files from `backend-gas/` (or paste them).
3. Add **Script Properties**:
   - All 8 `SHEET_ID_PORTAL_00..07` IDs from the table above
   - **`INITIAL_ADMIN_PIN`** = your private 6-digit production Admin PIN (never use `123456`)
4. Run **`setupAllPortalsWorkspaces()`** once ONLY if tabs are empty (all 8 `PROD` sheets are already initialized with empty tabs & headers, so running it will cleanly seed `ADMIN` with your private `INITIAL_ADMIN_PIN`).
5. Deploy as **Web app** (`Execute as: Me`, `Who has access: Anyone`) and copy the `PROD` `/exec` URL.

## 3. Separate `PROD` Cloudflare Worker Deployment
1. In **Cloudflare Dashboard → Workers & Pages → Create → Connect to Git** → select **`balsonsportals/BALSONS-PORTALS-BY-AG`**.
2. Configure:
   - **Worker Name:** `balsons-eos-v2-prod` (uses [wrangler.prod.jsonc](../wrangler.prod.jsonc))
   - **Production branch:** `main`
   - **Build command:** `npm run build`
   - **Deploy command:** `npx wrangler deploy --config wrangler.prod.jsonc`
3. Add **Build Environment Variables**:
   - `VITE_EOS_ENV` = `PROD` *(hides TEST mode hint box and switches top-bar badge to `PROD ENV`)*
   - `VITE_GAS_API_URL` = `<your PROD Apps Script /exec URL>`

## 4. Cutover & Rollback Gate (`Project-Plan.md §14`)
- [ ] All 15 mandatory risk tests (`RT01–RT15`) passed & signed off in `TEST`
- [ ] Written management authorization for `PROD` cutover & named Finance approval authority
- [ ] V1 production databases confirmed untouched (`RT13`)
- [ ] Verified opening balances reconciled before freeze (no uncontrolled parallel entry)
- [ ] Rollback trigger owner named (on integrity/access failure: freeze writes via Portal 00 Emergency Screen, preserve evidence, revert Cloudflare version, reconcile)
