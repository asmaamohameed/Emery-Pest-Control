/**
 * "Our work" photos from Google Drive.
 * The owner drops photos into a shared Google Drive folder and they show in
 * the photo strip on the next page load, with no code change. Turn it on with
 * data-drive-folder (folder link or ID) and data-drive-key (API key) on
 * #jobsTrack; the README section "Photos from Google Drive" has the setup.
 *
 * - Reads photos straight in the folder and in a folder called "jobs" inside
 *   it. Any other folder ("raw", "full"), videos and other files are ignored.
 * - Up to MAX_PHOTOS, newest first. What is in Drive is what shows: a photo
 *   deleted there leaves the site, also one of the ten written in index.html.
 * - Not set up, no photos at all, error or timeout: the built-in photos stay.
 */
window.Emery = window.Emery || {};

window.Emery.driveJobs = (function () {
  var API = 'https://www.googleapis.com/drive/v3/files';
  var FOLDER_TYPE = 'application/vnd.google-apps.folder';
  var JOBS_FOLDER = 'jobs';
  var MAX_PHOTOS = 20;
  var TIMEOUT_MS = 8000;
  var DEFAULT_ALT = 'Photo from an Emery Pest Control service call';
  // Names a phone or camera gives a photo ("IMG_1234", "PXL_2024…", "20241130_1422") say nothing about it
  var CAMERA_NAME = /^(img|pxl|dsc|dcim|mvimg|screenshot|whatsapp|untitled|image|photo|fb_img|received|job|ig|maps?)([\s_\-\d(]|$)|^[\d\s_.()\-]+$|^[0-9a-f]{8}-[0-9a-f-]{20,}/i;

  function folderId(raw) {
    raw = String(raw || '').trim();
    var m = raw.match(/folders\/([\w-]+)|[?&]id=([\w-]+)/);
    var id = m ? (m[1] || m[2]) : raw;
    return /^[\w-]{10,}$/.test(id) ? id : '';
  }

  // files.list on one folder. Resolves to the files array
  function list(folder, what, key) {
    var params = {
      q: "'" + folder + "' in parents and trashed = false and (" + what + ')',
      orderBy: 'createdTime desc',
      pageSize: 100,
      fields: 'files(id,name,mimeType,description,createdTime)',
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

  // Photos straight in the folder, plus those in its "jobs" folder, newest first
  function fetchPhotos(folder, key) {
    var isPhoto = "mimeType contains 'image/'";
    return list(folder, isPhoto + " or mimeType = '" + FOLDER_TYPE + "'", key).then(function (files) {
      var photos = files.filter(function (f) { return f.mimeType !== FOLDER_TYPE; });
      var inside = files.filter(function (f) {
        return f.mimeType === FOLDER_TYPE && f.name.trim().toLowerCase() === JOBS_FOLDER;
      })[0];
      if (!inside) return photos;
      return list(inside.id, isPhoto, key).then(function (more) {
        return photos.concat(more).sort(function (a, b) {
          return a.createdTime < b.createdTime ? 1 : a.createdTime > b.createdTime ? -1 : 0;
        });
      });
    });
  }

  // The site's own photos (job-01.webp…) are in the folder too. They keep their
  // order, caption and fast local copy, and come after the owner's new photos.
  function arrange(files) {
    var builtIn = window.Emery.jobs.builtIn();
    var names = files.map(function (f) { return f.name; });
    function nameOf(photo) { return photo.src.split('/').pop(); }
    var ownNames = builtIn.map(nameOf);
    var added = files.filter(function (f) { return ownNames.indexOf(f.name) < 0; }).map(toPhoto);
    var kept = builtIn.filter(function (photo) { return names.indexOf(nameOf(photo)) >= 0; });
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
    var base = String(name || '').replace(/\.[a-z0-9]{2,5}$/i, '').replace(/^(copy of\s+)+/i, '').trim();
    if (!base || CAMERA_NAME.test(base)) return '';
    var separators = /\s/.test(base) ? /_+/g : /[_-]+/g;
    return base.replace(separators, ' ').replace(/\s+/g, ' ').trim().slice(0, 80);
  }

  function toPhoto(file) {
    var card = address(file.id, 600);
    var full = address(file.id, 1600);
    var caption = captionFromName(file.name);
    return {
      src: card.src,
      fallback: card.fallback,
      full: full.src,
      fullFallback: full.fallback,
      caption: caption,
      alt: String(file.description || '').trim().slice(0, 160) || caption || DEFAULT_ALT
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
