/**
 * BALSONS EOS V2 — Jupiter JTRWF
 * Google Apps Script Central API Configuration
 * Store actual Sheet IDs in Script Properties (NEVER hardcode production IDs in Git).
 */
var EOS_CFG = {
  BRAND_PREFIX: 'BHLS',
  PROJECT_CODE: 'JUP',
  TIMEZONE: 'Asia/Kolkata',
  SESSION_EXPIRY_HOURS: 12,
  INACTIVITY_MINUTES: 30,
  MAX_PIN_FAILURES: 5,
  LOCKOUT_MINUTES: 15,
  ADMIN_EMAIL: 'BALSONSPORTALS@GMAIL.COM',
  ADMIN_LOGIN_ID: 'ADMIN',
  ADMIN_INTERNAL_ID: 'BHLS-JUP-USR-0001'
};

function getWorkspaceSheetId_(portalCode) {
  var props = PropertiesService.getScriptProperties();
  var key = 'SHEET_ID_PORTAL_' + portalCode;
  var id = props.getProperty(key);
  if (!id) {
    throw new Error('Missing Script Property: ' + key);
  }
  return id;
}

function getSpreadsheet_(portalCode) {
  return SpreadsheetApp.openById(getWorkspaceSheetId_(portalCode));
}

function getCurrentFy_() {
  var now = new Date();
  var month = Number(Utilities.formatDate(now, EOS_CFG.TIMEZONE, 'MM'));
  var year = Number(Utilities.formatDate(now, EOS_CFG.TIMEZONE, 'yyyy'));
  var startYear = month >= 4 ? year : year - 1;
  var endYear = startYear + 1;
  return String(startYear).slice(-2) + '-' + String(endYear).slice(-2);
}

function nowIso_() {
  return new Date().toISOString();
}

function jsonResponse_(obj) {
  obj.serverTime = nowIso_();
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
