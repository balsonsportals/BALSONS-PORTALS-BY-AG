# BALSONS EOS V2 — Google Apps Script Deployment Guide

1. **Create isolated TEST spreadsheets** (one per portal `00`–`07`). **Never** connect to V1 production sheets.
2. Create a new Google Apps Script project in Google Drive and copy the `.gs` files + `appsscript.json` from this folder.
3. Under **Project Settings → Script Properties**, add:
   - `SHEET_ID_PORTAL_00` = `<your TEST Portal 00 Google Sheet ID>`
   - (Add `SHEET_ID_PORTAL_01` through `SHEET_ID_PORTAL_07` as each portal phase is approved.)
4. Run `setupPortal00Workspace()` once to initialize tabs and frozen headers.
5. Deploy as **Web App** (`Execute as: Me`, `Who has access: Anyone`) and copy the `/exec` URL.
6. Set `VITE_GAS_API_URL=<your /exec URL>` in Cloudflare Pages environment variables for TEST.
   - Leave `VITE_GAS_API_URL` blank to run the built-in local TEST backend.
