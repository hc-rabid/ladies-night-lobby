const SPREADSHEET_ID = '18L0A4nxakI8ZQH7vNVbTn1rSUKRa6VJ0a_WSUuET6nU';
const REQUIRED_HEADERS = ['Timestamp', 'Name', 'Email', 'Phone', 'Guests', 'Event Type', 'Instagram Handle'];
const RSVP_SHEET_NAMES = {
  'General RSVP': 'General RSVPs',
  'VIP RSVP': 'VIP RSVPs'
};

function doPost(e) {
  const params = e && e.parameter ? e.parameter : {};
  const requestId = String(params.requestId || '');

  try {
    if (String(params.website || '').trim()) {
      return createResponse_(true, requestId, 'Thank you for your RSVP.');
    }

    const name = String(params.name || '').trim();
    const email = String(params.email || '').trim();
    const phone = String(params.phone || '').trim();
    const instagram = String(params.instagram || '').trim().replace(/^@/, '');
    const guests = Number(params.guests);
    const eventType = String(params.eventType || '').trim();
    const sheetName = RSVP_SHEET_NAMES[eventType];

    if (!sheetName) {
      throw new Error('Please choose a valid RSVP type.');
    }

    if (!name || name.length > 120) {
      throw new Error('Please enter a name of 120 characters or fewer.');
    }
    if (email.length > 160 || !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email)) {
      throw new Error('Please enter a valid email address.');
    }
    if (phone.length > 40) {
      throw new Error('Phone number must be 40 characters or fewer.');
    }
    if (instagram && !/^[A-Za-z0-9._]{1,30}$/.test(instagram)) {
      throw new Error('Please enter an Instagram username, not a profile link.');
    }
    if (!Number.isInteger(guests) || guests < 1 || guests > 99) {
      throw new Error('Number attending must be between 1 and 99.');
    }

    const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sheet = spreadsheet.getSheetByName(sheetName) || spreadsheet.insertSheet(sheetName);

    const headers = ensureHeaders_(sheet);
    const row = new Array(headers.length).fill('');
    setCell_(row, headers, 'timestamp', new Date());
    setCell_(row, headers, 'name', safeCellValue_(name));
    setCell_(row, headers, 'email', safeCellValue_(email));
    setCell_(row, headers, 'phone', safeCellValue_(phone));
    setCell_(row, headers, 'instagramhandle', instagram ? safeCellValue_('@' + instagram) : '');
    setCell_(row, headers, 'guests', guests);
    setCell_(row, headers, 'eventtype', safeCellValue_(eventType));
    sheet.appendRow(row);

    try {
      sendConfirmation_(email, eventType, guests);
    } catch (mailError) {
      console.error(mailError);
      return createResponse_(true, requestId, 'Your spot is saved, but we could not send your confirmation email. No need to RSVP again.');
    }
    return createResponse_(true, requestId, 'Your spot is saved. Check your inbox for the party details.');
  } catch (error) {
    console.error(error);
    return createResponse_(false, requestId, error.message || 'We could not save your RSVP. Please try again.');
  }
}

function sendConfirmation_(email, eventType, guests) {
  const vip = eventType === 'VIP RSVP';
  const start = vip ? '7:00 PM' : '8:00 PM';
  const inclusions = vip
    ? 'A welcome drink, the first two cocktails for you and a guest, one shared appetizer, one entree for you and a guest, and one shared dessert.'
    : 'A welcome drink, canapés and your first two cocktails.';
  MailApp.sendEmail({
    to: email,
    name: 'Lobby Hamilton',
    subject: "You're confirmed: Lobby Holiday Party & Christmas Market",
    body: [
      "You're confirmed for the Lobby Holiday Party & Christmas Market!",
      `${eventType} | Number attending: ${guests}`,
      `December 20, 2026 | ${start} until late (Hamilton local time)`,
      'Lobby Hamilton, 151 James Street South, Hamilton, ON',
      '', 'Your experience includes:', inclusions,
      'Meet local vendors, enjoy DJ Gigi, and join us for dancing and networking.',
      '', 'The indoor Christmas Market continues December 21-24, 4 PM to 11 PM nightly at Lobby Hamilton.'
    ].join('\n')
  });
}

function ensureHeaders_(sheet) {
  const lastColumn = sheet.getLastColumn();
  let headers = lastColumn
    ? sheet.getRange(1, 1, 1, lastColumn).getDisplayValues()[0]
    : [];

  if (!headers.some((header) => String(header).trim())) {
    headers = REQUIRED_HEADERS.slice();
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    return headers;
  }

  const existing = new Set(headers.map(normalizeHeader_));
  REQUIRED_HEADERS.forEach((header) => {
    const normalized = normalizeHeader_(header);
    if (!existing.has(normalized) && !hasHeaderAlias_(existing, normalized)) {
      headers.push(header);
    }
  });
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  return headers;
}

function hasHeaderAlias_(headers, normalized) {
  const aliases = {
    guests: ['numberofguests', 'numberattending', 'partysize'],
    eventtype: ['event'],
    name: ['fullname']
  };
  return (aliases[normalized] || []).some((alias) => headers.has(alias));
}

function setCell_(row, headers, key, value) {
  const aliases = {
    guests: ['numberofguests', 'numberattending', 'partysize'],
    eventtype: ['event'],
    name: ['fullname']
  };
  const acceptedHeaders = [key].concat(aliases[key] || []);
  const index = headers.findIndex((header) => acceptedHeaders.includes(normalizeHeader_(header)));
  if (index >= 0) {
    row[index] = value;
  }
}

function normalizeHeader_(header) {
  return String(header).toLowerCase().replace(/[^a-z0-9]/g, '');
}

function safeCellValue_(value) {
  return /^[=+\-@]/.test(value) ? `'${value}` : value;
}

function createResponse_(success, requestId, message) {
  const payload = JSON.stringify({
    type: 'lobby-rsvp',
    requestId: requestId,
    success: success,
    message: message
  }).replace(/</g, '\\u003c');
  const html = '<!doctype html><html><body><script>window.top.postMessage(' + payload + ', "*");</script></body></html>';
  return HtmlService.createHtmlOutput(html)
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}
