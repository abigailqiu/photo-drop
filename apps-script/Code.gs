/**
 * Photo dump: receives photos from the upload page, saves the full-size
 * originals to one Google Drive folder you own, and serves small previews
 * of the latest photos back to the page so everyone sees the dump fill up.
 *
 * Setup (see README.md for the full walkthrough):
 *   1. Make a Drive folder, open it, copy the ID from the URL
 *      (drive.google.com/drive/folders/THIS_PART) and paste it below.
 *   2. Deploy > New deployment > Web app.
 *      Execute as: Me.  Who has access: Anyone.
 *   3. Copy the web app URL into scriptUrl in index.html.
 */

// Just the ID part of the folder URL, not the whole link.
const FOLDER_ID = '1YwcD05SFut9bmPAkbYcduSzrCfzCuHbm';

// Reject anything bigger than this (phone photos are usually 2-8 MB).
const MAX_BYTES = 40 * 1024 * 1024;

// How many recent previews the page shows.
const FEED_SIZE = 36;

// Set to false after the party to stop accepting uploads.
const ACCEPTING_UPLOADS = true;

function doPost(e) {
  try {
    if (!ACCEPTING_UPLOADS) return json({ ok: false, error: 'closed' });

    const body = JSON.parse(e.postData.contents);
    const mime = String(body.mimeType || '');
    if (!/^image\//.test(mime)) return json({ ok: false, error: 'not_image' });

    const bytes = Utilities.base64Decode(String(body.data || ''));
    if (!bytes.length) return json({ ok: false, error: 'empty' });
    if (bytes.length > MAX_BYTES) return json({ ok: false, error: 'too_large' });

    const name = clean(body.name).slice(0, 40);
    const original = clean(body.filename).slice(0, 80) || 'photo';
    const stamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'HHmmss');
    const fileName = (name ? name + ' - ' : '') + stamp + ' - ' + original;

    const folder = DriveApp.getFolderById(FOLDER_ID);
    const file = folder.createFile(Utilities.newBlob(bytes, mime, fileName));
    file.setDescription(JSON.stringify({
      by: name || null,
      original: original,
      takenOrModified: body.lastModified || null,
      uploadedAt: new Date().toISOString()
    }));

    // Small preview for the live dump (made on the guest's phone).
    let item = null;
    const thumb = String(body.thumb || '');
    if (thumb && thumb.length < 300000) {
      const tf = thumbsFolder(folder).createFile(
        Utilities.newBlob(Utilities.base64Decode(thumb), 'image/jpeg', fileName + '.preview.jpg'));
      item = { id: tf.getId(), w: Number(body.tw) || 1, h: Number(body.th) || 1 };
      CacheService.getScriptCache().put('th:' + item.id, thumb, 21600);
    }

    const s = record(String(body.device || ''), item);
    return json({ ok: true, id: item ? item.id : null, count: s.count, people: s.people });
  } catch (err) {
    console.error(err);
    return json({ ok: false, error: 'server' });
  }
}

// The page calls this for the live count and the latest previews.
// ?known=id1,id2 skips sending image data the page already has.
function doGet(e) {
  const known = {};
  String((e && e.parameter && e.parameter.known) || '').split(',').forEach(id => { if (id) known[id] = 1; });

  const props = PropertiesService.getScriptProperties();
  const feed = JSON.parse(props.getProperty('feed') || '[]');
  const cache = CacheService.getScriptCache();
  const want = feed.filter(it => !known[it.id]).map(it => 'th:' + it.id);
  const cached = want.length ? cache.getAll(want) : {};

  const out = [];
  feed.forEach(it => {
    if (known[it.id]) { out.push({ id: it.id, w: it.w, h: it.h }); return; }
    let data = cached['th:' + it.id];
    if (!data) {
      try {
        const f = DriveApp.getFileById(it.id);
        if (f.isTrashed()) return;
        data = Utilities.base64Encode(f.getBlob().getBytes());
        cache.put('th:' + it.id, data, 21600);
      } catch (err) { return; }
    }
    out.push({ id: it.id, w: it.w, h: it.h, src: 'data:image/jpeg;base64,' + data });
  });

  return json({
    ok: true,
    accepting: ACCEPTING_UPLOADS,
    count: Number(props.getProperty('count') || 0),
    people: JSON.parse(props.getProperty('devices') || '[]').length,
    feed: out
  });
}

// ---- state kept in Script Properties so reads stay cheap ----

function record(device, item) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const props = PropertiesService.getScriptProperties();
    const count = Number(props.getProperty('count') || 0) + 1;
    const devices = JSON.parse(props.getProperty('devices') || '[]');
    const id = device.replace(/[^a-z0-9]/gi, '').slice(0, 12);
    if (id && devices.indexOf(id) === -1 && devices.length < 800) devices.push(id);
    const feed = JSON.parse(props.getProperty('feed') || '[]');
    if (item) feed.unshift(item);
    props.setProperties({
      count: String(count),
      devices: JSON.stringify(devices),
      feed: JSON.stringify(feed.slice(0, FEED_SIZE))
    });
    return { count: count, people: devices.length };
  } finally {
    lock.releaseLock();
  }
}

function thumbsFolder(parent) {
  const it = parent.getFoldersByName('_previews');
  return it.hasNext() ? it.next() : parent.createFolder('_previews');
}

// To take a photo off the page: trash its preview in the _previews folder,
// then run this from the editor. (The full-size original is separate.)
function rebuildFeed() {
  const folder = thumbsFolder(DriveApp.getFolderById(FOLDER_ID));
  const files = [];
  const it = folder.getFiles();
  while (it.hasNext()) {
    const f = it.next();
    if (!f.isTrashed()) files.push({ id: f.getId(), t: f.getDateCreated().getTime() });
  }
  files.sort((a, b) => b.t - a.t);
  const props = PropertiesService.getScriptProperties();
  const old = JSON.parse(props.getProperty('feed') || '[]');
  const dims = {};
  old.forEach(o => { dims[o.id] = o; });
  const feed = files.slice(0, FEED_SIZE).map(f => ({ id: f.id, w: (dims[f.id] || {}).w || 1, h: (dims[f.id] || {}).h || 1 }));
  props.setProperty('feed', JSON.stringify(feed));
  CacheService.getScriptCache().removeAll(old.map(o => 'th:' + o.id));
}

// Run this by hand to start fresh for a new event (count, people, feed).
function resetCounts() {
  PropertiesService.getScriptProperties().deleteAllProperties();
}

function clean(s) {
  return String(s || '').replace(/[\\/:*?"<>|\r\n\t]/g, '').trim();
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
