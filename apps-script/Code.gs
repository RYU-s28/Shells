/**
 * Shells shared song list. Lives inside a Google Sheet and stores only song details:
 * title, artist, small cover image, YouTube video, word list and line timing. A song someone recorded themselves can also
 * carry its lyrics and the ID of its public Drive file.
 * New songs stay hidden until an admin approves them, in Shells or by ticking Approved here.
 * Admins are the owner of this Sheet and anyone who can edit it.
 *
 * @OnlyCurrentDoc
 */
const HEAD = ['Approved', 'Title', 'Artist', 'YouTube link', 'Words', 'Timing', 'Added', 'ID', 'Own recording', 'Own lyrics', 'Cover'];
/** The same Google client ID as in config.js. Admin sign-ins from any other app are refused. */
const CLIENT_ID = '837665674508-06dbboardv3jmv2ihime3cqvhtaasi80.apps.googleusercontent.com';
const MAX_WAITING = 200, MAX_PER_DAY = 60;

/** Run this once by hand. It prepares the sheet and asks for permission. */
function setup() {
  sheet_();
}

function sheet_() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  let s = book.getSheetByName('Songs');
  if (!s) {
    s = book.insertSheet('Songs');
    s.getRange(1, 1, 1, HEAD.length).setValues([HEAD]).setFontWeight('bold');
    s.setFrozenRows(1);
  }
  if (s.getRange(1, HEAD.length).getValue() !== HEAD[HEAD.length - 1]) {
    s.getRange(1, 1, 1, HEAD.length).setValues([HEAD]).setFontWeight('bold');
    s.getRange('B:K').setNumberFormat('@');
  }
  return s;
}

function rows_(s) {
  const n = s.getLastRow() - 1;
  return n > 0 ? s.getRange(2, 1, n, HEAD.length).getValues() : [];
}

function reply_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function parse_(t) {
  try { return JSON.parse(t) || []; } catch (e) { return []; }
}

/** Everyone: the approved songs. */
function doGet() {
  const songs = rows_(sheet_()).filter(r => r[0] === true).map(r => ({
    id: String(r[7]), title: String(r[1]), artist: String(r[2]), video: String(r[3]).slice(-11),
    audio: String(r[8]), lyrics: parse_(r[9]), cover: String(r[10]),
    words: parse_(r[4]), times: parse_(r[5])
  }));
  return reply_({ ok: true, songs: songs });
}

/** Is this a Shells sign-in by someone who can edit the Sheet? */
function isAdmin_(token) {
  if (!/^ya29\.[\w.-]{20,2000}$/.test(token)) return false;
  const cache = CacheService.getScriptCache();
  const key = 'admin' + Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, token));
  if (cache.get(key) === 'yes') return true;
  const read = (url, headers) => {
    const r = UrlFetchApp.fetch(url, { headers: headers || {}, muteHttpExceptions: true });
    return r.getResponseCode() === 200 ? JSON.parse(r.getContentText()) : {};
  };
  if (read('https://oauth2.googleapis.com/tokeninfo?access_token=' + encodeURIComponent(token)).aud !== CLIENT_ID) return false;
  const user = read('https://www.googleapis.com/drive/v3/about?fields=user(emailAddress)', { Authorization: 'Bearer ' + token }).user;
  const email = String((user && user.emailAddress) || '').toLowerCase();
  const book = SpreadsheetApp.getActiveSpreadsheet();
  const admins = [book.getOwner()].concat(book.getEditors()).filter(Boolean).map(u => u.getEmail().toLowerCase());
  if (!email || admins.indexOf(email) < 0) return false;
  cache.put(key, 'yes', 600);
  return true;
}

/** Admins: see every song, approve, hide, rename or remove one. */
function admin_(d, text) {
  if (!isAdmin_(String(d.admin))) return reply_({ ok: false, error: 'admin' });
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return reply_({ ok: false, error: 'busy' });
  try {
    const s = sheet_();
    if (d.act !== 'list') {
      const at = rows_(s).findIndex(r => String(r[7]) === String(d.id)) + 2;
      if (at < 2) return reply_({ ok: false, error: 'gone' });
      if (d.act === 'remove') s.deleteRow(at);
      else if (d.act === 'approve' || d.act === 'hide') s.getRange(at, 1).setValue(d.act === 'approve');
      else if (d.act === 'rename' && text(d.title, 80)) s.getRange(at, 2, 1, 2).setValues([[text(d.title, 80), text(d.artist, 80)]]);
      else return reply_({ ok: false, error: 'bad' });
      SpreadsheetApp.flush();
    }
    return reply_({ ok: true, songs: rows_(s).filter(r => r[7]).map(r => ({
      id: String(r[7]), approved: r[0] === true, title: String(r[1]), artist: String(r[2]), video: String(r[3]).slice(-11),
      audio: String(r[8]), cover: String(r[10]), added: String(r[6])
    })) });
  } finally {
    lock.releaseLock();
  }
}

/** Everyone: suggest a song. It waits for approval. */
function doPost(e) {
  let d;
  try { d = JSON.parse(e.postData.contents.slice(0, 120000)); } catch (err) { return reply_({ ok: false, error: 'bad' }); }
  if (!d || d.web) return reply_({ ok: true }); // hidden field that only bots fill in
  const text = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f<>]/g, ' ').trim().slice(0, n);
  if (d.admin) return admin_(d, text);
  const title = text(d.title, 80), artist = text(d.artist, 80), video = String(d.video || '');
  const audio = d.own === true && /^[\w-]{20,80}$/.test(String(d.audio || '')) ? String(d.audio) : '';
  if (!title || !(audio || /^[\w-]{11}$/.test(video))) return reply_({ ok: false, error: 'bad' });
  /* single words only, sorted, so the list never spells out the lyrics */
  const words = [...new Set((Array.isArray(d.words) ? d.words : []).map(String).filter(w => /^[\u3400-\u9fff]{1,6}$/.test(w)))].sort().slice(0, 400);
  /* when each character starts, in seconds after its line */
  const offsets = c => (Array.isArray(c) && c.length && c.length <= 120 && c.every((x, i) => typeof x === 'number' && x >= (i ? c[i - 1] : 0) && x < 120) ? c : null);
  let times = (Array.isArray(d.times) ? d.times : []).slice(0, 300).map(p => [Number(p && p[0]), Number(p && p[1])].concat(offsets(p && p[2]) ? [p[2]] : [])).filter(p => p[0] >= 0 && p[0] < 7200 && p[1] >= p[0] && p[1] < 7200);
  if (JSON.stringify(times).length > 45000) times = times.map(p => p.slice(0, 2));

  const time = v => (typeof v === 'number' && v >= 0 && v < 7200 ? v : null);
  const lyrics = audio && Array.isArray(d.lyrics) ? d.lyrics.slice(0, 300).filter(Array.isArray).map(l => [text(l[0], 120), text(l[1], 240), time(l[2]), time(l[3]), offsets(l[4])]).filter(l => l[0]) : [];
  if (JSON.stringify(lyrics).length > 45000) return reply_({ ok: false, error: 'long' });

  const cover = /^data:image\/jpeg;base64,[A-Za-z0-9+\/]+=*$/.test(String(d.cover || '')) && d.cover.length <= 16000 ? d.cover : '';

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return reply_({ ok: false, error: 'busy' });
  try {
    const s = sheet_(), all = rows_(s), link = audio ? '' : 'https://youtu.be/' + video;
    if (all.some(r => (audio ? String(r[8]) === audio : String(r[3]) === link))) return reply_({ ok: false, error: 'exists' });
    const props = PropertiesService.getScriptProperties(), day = Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd');
    const used = props.getProperty('day') === day ? Number(props.getProperty('used')) || 0 : 0;
    if (used >= MAX_PER_DAY || all.filter(r => r[0] !== true).length >= MAX_WAITING) return reply_({ ok: false, error: 'full' });
    const at = s.getLastRow() + 1;
    s.getRange(at, 2, 1, HEAD.length - 1).setNumberFormat('@')
      .setValues([[title, artist, link, JSON.stringify(words), JSON.stringify(times), new Date().toISOString(), Utilities.getUuid(), audio, lyrics.length ? JSON.stringify(lyrics) : '', cover]]);
    s.getRange(at, 1).insertCheckboxes();
    props.setProperties({ day: day, used: String(used + 1) });
    return reply_({ ok: true });
  } finally {
    lock.releaseLock();
  }
}
