// ====== Google Apps Script: backend RSVP + Luu but ======
// Huong dan deploy o README. Sheet can 2 tab: "RSVP" va "LuuBut".

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const now = new Date();
    if (data.loai === 'rsvp') {
      const sh = ss.getSheetByName('RSVP') || ss.insertSheet('RSVP');
      sh.appendRow([now, data.ten || '', data.tham_du || '', data.so_nguoi || '', data.loi_nhan || '']);
    } else if (data.loai === 'luubut') {
      const sh = ss.getSheetByName('LuuBut') || ss.insertSheet('LuuBut');
      sh.appendRow([now, data.ten || '', data.loi_chuc || '', 'duyet']);
    } else {
      return json({ ok: false, error: 'loai khong hop le' });
    }
    return json({ ok: true });
  } catch (err) {
    return json({ ok: false, error: String(err) });
  }
}

function doGet(e) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName('LuuBut');
  const out = [];
  if (sh) {
    const rows = sh.getDataRange().getValues();
    for (const r of rows) {
      if (r[3] === 'duyet' && r[2]) out.push({ ten: r[1], loi_chuc: r[2] });
    }
  }
  return json({ ok: true, loi_chuc: out.reverse() });
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
