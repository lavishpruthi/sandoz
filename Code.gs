/**
 * Receives applications and location captures from the pharmacy form.
 * Bound to a Google Sheet: Extensions > Apps Script > paste this file.
 * Deploy > Manage deployments > Edit > New version (after every change).
 * Web app > Execute as: Me, Who has access: Anyone.
 */
const SHEET_NAME = 'Applications';
const LOC_SHEET_NAME = 'Locations';
const FOLDER_NAME = 'Pharmacy Applications JSON';
const TEST_MODE = true; // true = allow duplicate mobile/email while testing

const HEADERS = ['Application ID','Submitted at','Name','Mobile','Email','DOB','District','PIN',
  'Degree','CGPA','Council status','Role applied','Latitude','Longitude','Accuracy (m)',
  'Aptitude /6','Map','JSON file','Session ID'];

const LOC_HEADERS = ['Captured at','Session ID','Latitude','Longitude','Accuracy (m)','Altitude',
  'Altitude accuracy','Heading','Speed','Map','Timezone','Browser'];

function getSheet(name, headers) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.appendRow(headers);
    sh.setFrozenRows(1);
  }
  return sh;
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const d = JSON.parse(e.postData.contents);
    lock.waitLock(20000);

    // 1) Location captured the moment the user allows access.
    if (d.type === 'location') {
      const sh = getSheet(LOC_SHEET_NAME, LOC_HEADERS);
      const map = d.mapsLink || ('https://www.google.com/maps?q=' + d.latitude + ',' + d.longitude);
      sh.appendRow([
        d.capturedAt, d.sessionId, d.latitude, d.longitude, d.accuracyMeters,
        d.altitude, d.altitudeAccuracy, d.heading, d.speed,
        '=HYPERLINK("' + map + '","Open map")', d.timezone, d.userAgent
      ]);
      return out({ ok: true, type: 'location' });
    }

    // 2) Full application.
    const L = d.location || {}, A = d.answers || {};
    const sh = getSheet(SHEET_NAME, HEADERS);
    sh.getRange('D:D').setNumberFormat('@');

    if (!TEST_MODE && sh.getLastRow() > 1) {
      const rows = sh.getRange(2, 4, sh.getLastRow() - 1, 2).getValues();
      if (rows.some(r => String(r[0]) === String(A.mob) || String(r[1]).toLowerCase() === String(A.em).toLowerCase()))
        return out({ ok: false, error: 'duplicate' });
    }

    const folders = DriveApp.getFoldersByName(FOLDER_NAME);
    const folder = folders.hasNext() ? folders.next() : DriveApp.createFolder(FOLDER_NAME);
    const file = folder.createFile(d.applicationId + '.json', JSON.stringify(d, null, 2), 'application/json');

    const map = L.mapsLink || ('https://www.google.com/maps?q=' + L.latitude + ',' + L.longitude);
    sh.appendRow([
      d.applicationId, d.submittedAt, (A.fn || '') + ' ' + (A.ln || ''), "'" + A.mob, A.em, A.dob,
      A.dist, A.pin, A.deg, A.cg, A.rs, A.role, L.latitude, L.longitude, L.accuracyMeters,
      d.aptitudeScore, '=HYPERLINK("' + map + '","Open map")', file.getUrl(), d.sessionId
    ]);
    return out({ ok: true, id: d.applicationId });
  } catch (err) {
    return out({ ok: false, error: String(err) });
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}

function out(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
