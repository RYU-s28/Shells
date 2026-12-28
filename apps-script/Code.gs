/**
 * Shells shared song list. Lives inside a Google Sheet and stores only song details:
 * title, artist, small cover image, YouTube video, word list and line timing. A song someone recorded themselves can also
 * carry its lyrics and the ID of its public Drive file.
 * New songs are approved automatically. Untick Approved to hide one.
 *
 * @OnlyCurrentDoc
 */
const HEAD = ['Approved', 'Title', 'Artist', 'YouTube link', 'Words', 'Timing', 'Added', 'ID', 'Own recording', 'Own lyrics', 'Cover'];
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

/** Everyone: share a song. It shows straight away. */
function doPost(e) {
  let d;
  try { d = JSON.parse(e.postData.contents.slice(0, 120000)); } catch (err) { return reply_({ ok: false, error: 'bad' }); }
  if (!d || d.web) return reply_({ ok: true }); // hidden field that only bots fill in
  const text = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f<>]/g, ' ').trim().slice(0, n);
  const title = text(d.title, 80), artist = text(d.artist, 80), video = String(d.video || '');
  const audio = d.own === true && /^[\w-]{20,80}$/.test(String(d.audio || '')) ? String(d.audio) : '';
  if (!title || !(audio || /^[\w-]{11}$/.test(video))) return reply_({ ok: false, error: 'bad' });
  /* single words only, sorted, so the list never spells out the lyrics */
  const words = [...new Set((Array.isArray(d.words) ? d.words : []).map(String).filter(w => /^[\u3400-\u9fff]{1,6}$/.test(w)))].sort().slice(0, 400);
  const times = (Array.isArray(d.times) ? d.times : []).slice(0, 300).map(p => [Number(p && p[0]), Number(p && p[1])]).filter(p => p[0] >= 0 && p[0] < 7200 && p[1] >= p[0] && p[1] < 7200);

  const time = v => (typeof v === 'number' && v >= 0 && v < 7200 ? v : null);
  const lyrics = audio && Array.isArray(d.lyrics) ? d.lyrics.slice(0, 300).filter(Array.isArray).map(l => [text(l[0], 120), text(l[1], 240), time(l[2]), time(l[3])]).filter(l => l[0]) : [];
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
    s.getRange(at, 1).insertCheckboxes().setValue(true);
    props.setProperties({ day: day, used: String(used + 1) });
    return reply_({ ok: true, live: true });
  } finally {
    lock.releaseLock();
  }
}
