# BALSONS EOS V2 — Jupiter JTRWF

**Phase 1 Foundation + Portal 00 (Admin / Master Control)** built from the approved project specifications in this repository.

## Quick Start (Local TEST Mode)

```bash
npm install
npm run dev
```

Open the local URL shown by Vite (default `http://localhost:5173`).

- **Seeded TEST Admin:** User ID `ADMIN` / PIN `123456`
- **Additional TEST Fixtures:** `HR_MGR` / `246810`, `FIN_CHK` / `135790`
- All PINs are stored as **salted SHA-256 hashes** — never plaintext and never redisplayed in the UI.

## Production Build (Cloudflare Pages)

```bash
npm run build
```

- **Build command:** `npm run build`
- **Output directory:** `dist`
- SPA routing is configured via `public/_redirects`.

## Google Apps Script Backend

The Google Apps Script central API and Portal 00 Sheets bootstrap live in `backend-gas/`. See `backend-gas/DEPLOY.md` for TEST setup instructions. Set `VITE_GAS_API_URL` in your environment to switch from the local TEST backend to Google Sheets.

## Fixed Governance Rules

- Brand prefix `BHLS`, Project `JUP`, Financial year April–March (`YY-YY`), `Asia/Kolkata`, `INR`, single 12-hour shift.
- Central Admin (`BHLS-JUP-USR-0001`) holds **no** automatic Finance approval or payment release authority.
- **JTRWF alone issues safety permits.** Portal 07 records external permit evidence only.
- Existing V1 production sheets remain untouched.
