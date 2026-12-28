/**
 * "Our work" photos from Google Drive.
 * The owner drops photos into a shared Google Drive folder and they show in
 * the photo strip on the next page load, with no code change. Turn it on with
 * data-drive-folder (folder link or ID) and data-drive-key (API key) on
 * #jobsTrack; the README section "Photos from Google Drive" has the setup.
 *
 * - Reads one folder, "jobs". Folders inside it, videos and other files are
 *   ignored, and so is everything else in the main Drive folder.
 * - Caption: the photo's Drive description, else its file name.
 * - Up to MAX_PHOTOS, newest first. What is in Drive is what shows: a photo
 *   deleted there leaves the site, also one of the ten written in index.html.
 * - Not set up, no photos at all, error or timeout: the built-in photos stay.
 */
window.Emery = window.Emery || {};

window.Emery.driveJobs = (function () {
  var API = 'https://www.googleapis.com/drive/v3/files';
  var MAX_PHOTOS = 20;
  var TIMEOUT_MS = 8000;
  var DEFAULT_ALT = 'Photo from an Emery Pest Control service call';
  // Words in the names phones, cameras and apps give a photo ("IMG_1234", "PXL_2024….PORTRAIT",
  // "WhatsApp Image 2024-…"). A name made only of these and numbers says nothing about the photo
  var CAMERA_WORDS = /\b(img|image|pxl|dsc|dscn|dscf|dcim|mvimg|vid|fb|received|photo|picture|pic|whatsapp|signal|snapchat|untitled|job|ig|maps?|e|at|am|pm|portrait|night|burst|cover|edited|copy|of|collage)\b/gi;
  var NO_CAPTION = /^screenshot|^[0-9a-f]{8}-[0-9a-f-]{20,}/i;

  function folderId(raw) {
    raw = String(raw || '').trim();
    var m = raw.match(/folders\/([\w-]+)|[?&]id=([\w-]+)/);
    var id = m ? (m[1] || m[2]) : raw;
    return /^[\w-]{10,}$/.test(id) ? id : '';
  }

  function fetchPhotos(folder, key) {
    var params = {
      q: "'" + folder + "' in parents and trashed = false and mimeType contains 'image/'",
      orderBy: 'createdTime desc',
      pageSize: 100,
      fields: 'files(id,name,description)',
      key: key
    };
    var query = Object.keys(params).map(function (name) {
      return name + '=' + encodeURIComponent(params[name]);
    }).join('&');

    var ctrl = window.AbortController ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, TIMEOUT_MS) : 0;
    return fetch(API + '?' + query, ctrl ? { signal: ctrl.signal } : {}).then(function (res) {
      return res.json().then(function (body) {
        clearTimeout(timer);
        if (!res.ok) throw new Error((body.error && body.error.message) || 'HTTP ' + res.status);
        return body.files || [];
      });
    });
  }

  // The site's own photos (job-01.webp…) are in the folder too. They keep their
  // order, caption and fast local copy, and come after the owner's new photos.
  function arrange(files) {
    var builtIn = window.Emery.jobs.builtIn();
    var inDrive = {};
    files.forEach(function (f) { inDrive[f.name] = f; });
    function nameOf(photo) { return photo.src.split('/').pop(); }
    var ownNames = builtIn.map(nameOf);
    var added = files.filter(function (f) { return ownNames.indexOf(f.name) < 0; }).map(toPhoto);
    var kept = builtIn.filter(function (photo) { return inDrive[nameOf(photo)]; });
    kept.forEach(function (photo) {
      var written = tidy(inDrive[nameOf(photo)].description);
      if (written) photo.caption = photo.alt = written;
    });
    return added.concat(kept).slice(0, MAX_PHOTOS);
  }

  // Photo address at a given width, plus Drive's own thumbnail address as a backup
  function address(id, width) {
    return {
      src: 'https://lh3.googleusercontent.com/d/' + id + '=w' + width,
      fallback: 'https://drive.google.com/thumbnail?id=' + id + '&sz=w' + width
    };
  }

  // "attic-inspection_redlands.jpg" -> "attic inspection redlands"; camera names -> ''
  // Drive's "Make a copy" adds "Copy of " in front, which is dropped
  function captionFromName(name) {
    var base = String(name || '').replace(/\.(jpe?g|png|webp|gif|heic|heif|avif|tiff?|bmp)$/i, '').replace(/^(copy of\s+)+/i, '').trim();
    var words = base.replace(/([a-z])(?=\d)|(\d)(?=[a-z])/gi, '$1$2 ').replace(/[^\p{L}]+/gu, ' ').replace(CAMERA_WORDS, '');
    if (NO_CAPTION.test(base) || !words.trim()) return '';
    var separators = /\s/.test(base) ? /_+/g : /[_-]+/g;
    return tidy(base.replace(separators, ' '));
  }

  function tidy(text) {
    return String(text || '').replace(/\s+/g, ' ').trim().slice(0, 120);
  }

  function toPhoto(file) {
    var card = address(file.id, 600);
    var full = address(file.id, 1600);
    var caption = tidy(file.description) || captionFromName(file.name);
    return {
      src: card.src,
      fallback: card.fallback,
      full: full.src,
      fullFallback: full.fallback,
      caption: caption,
      alt: caption || DEFAULT_ALT
    };
  }

  function init() {
    var track = document.getElementById('jobsTrack');
    if (!track || !window.fetch || !window.Emery.jobs) return;
    var folder = folderId(track.getAttribute('data-drive-folder'));
    var key = (track.getAttribute('data-drive-key') || '').trim();
    if (!folder || !key) return;

    fetchPhotos(folder, key).then(function (files) {
      if (files.length) window.Emery.jobs.setPhotos(arrange(files));
    }).catch(function (err) {
      if (window.console) console.warn('[Emery] Drive photos: kept the built-in photos:', err && err.message);
    });
  }

  return { init: init, folderId: folderId, captionFromName: captionFromName };
})();
