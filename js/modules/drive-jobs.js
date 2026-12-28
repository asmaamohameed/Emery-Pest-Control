/**
 * "Our work" photos from Google Drive.
 * The owner drops photos into a shared Google Drive folder and they show in
 * the photo strip on the next page load, with no code change. Turn it on with
 * data-drive-folder (folder link or ID) and data-drive-key (API key) on
 * #jobsTrack; the README section "Photos from Google Drive" has the setup.
 *
 * - Reads one folder. Folders inside it, videos and other files are ignored.
 * - Caption: the photo's Drive description, else its file name.
 * - Up to MAX_PHOTOS, newest first. What is in Drive is what shows.
 * - No photos, error or timeout: a short message with the Instagram link shows
 *   instead (#jobsEmpty), and the browser console says why.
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
      pageSize: MAX_PHOTOS,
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
    var jobs = window.Emery.jobs;
    if (!track || !jobs) return;
    var folder = folderId(track.getAttribute('data-drive-folder'));
    var key = (track.getAttribute('data-drive-key') || '').trim();

    function empty(why) {
      jobs.showEmpty();
      if (window.console) console.warn('[Emery] Drive photos not shown: ' + why);
    }

    if (!window.fetch || !folder || !key) { empty('folder link or key missing'); return; }
    fetchPhotos(folder, key).then(function (files) {
      if (files.length) jobs.setPhotos(files.map(toPhoto));
      else empty('no photos in the folder');
    }).catch(function (err) { empty((err && err.message) || 'request failed'); });
  }

  return { init: init, folderId: folderId, captionFromName: captionFromName };
})();
