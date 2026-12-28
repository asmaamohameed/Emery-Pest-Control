/**
 * Recent jobs: a row of taped photos that slides left forever at a steady
 * pace (copies of the cards keep it seamless and are hidden from screen
 * readers and Tab). It pauses on hover or keyboard focus. With reduced
 * motion the row stays still and scrolls sideways instead.
 * Any photo opens the viewer: arrows, Escape, keyboard and swipe.
 * The photos come from drive-jobs.js: setPhotos() shows them, showEmpty()
 * shows the "on the way" message instead. Until then blank cards hold the space.
 */
window.Emery = window.Emery || {};

window.Emery.jobs = (function () {
  var SPEED = 38; // pixels per second
  var MIN_CARDS = 10; // a shorter row is repeated, so it stays wider than the screen
  var items = []; // the photos on show
  var waiting = null; // photos that arrived while the viewer was open
  var current = 0;
  var lastFocus = null;
  var el = {};

  function show(i) {
    current = (i + items.length) % items.length;
    var item = items[current];
    el.img.classList.add('is-loading');
    el.img.src = item.full;
    el.img.alt = item.alt;
    el.cap.textContent = item.caption;
    el.count.textContent = (current + 1) + ' / ' + items.length;
  }

  function open(i) {
    if (i < 0) return;
    if (!el.dialog || typeof el.dialog.showModal !== 'function') {
      window.open(items[i].full, '_blank', 'noopener');
      return;
    }
    lastFocus = document.activeElement;
    show(i);
    el.dialog.showModal();
    document.body.classList.add('no-scroll');
  }

  function close() {
    if (el.dialog.open) el.dialog.close();
  }

  function setupViewer() {
    el.dialog = document.getElementById('lightbox');
    el.img = document.getElementById('lbImg');
    el.cap = document.getElementById('lbCap');
    el.count = document.getElementById('lbCount');
    if (!el.dialog) return;

    // Fade each photo in once it has loaded (prev / next feel smooth)
    el.img.addEventListener('load', function () {
      el.img.classList.remove('is-swapping', 'is-loading');
      void el.img.offsetWidth;
      el.img.classList.add('is-swapping');
    });

    // Drive photos have a second address to try
    el.img.addEventListener('error', function () {
      var item = items[current];
      if (item && item.fullFallback && el.img.src !== item.fullFallback) el.img.src = item.fullFallback;
      else el.img.classList.remove('is-loading');
    });

    el.dialog.addEventListener('click', function (e) {
      var action = e.target.closest('[data-lb]');
      if (action) {
        var what = action.getAttribute('data-lb');
        if (what === 'close') close();
        if (what === 'prev') show(current - 1);
        if (what === 'next') show(current + 1);
        return;
      }
      if (e.target === el.dialog) close(); // click on the dark backdrop
    });
    el.dialog.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); show(current - 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); show(current + 1); }
    });
    el.dialog.addEventListener('close', function () {
      document.body.classList.remove('no-scroll');
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
      if (waiting) { setPhotos(waiting); waiting = null; }
    });

    var startX = null;
    el.dialog.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; }, { passive: true });
    el.dialog.addEventListener('touchend', function (e) {
      if (startX === null) return;
      var dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
      startX = null;
    });
  }

  function buildCard(item) {
    var li = document.createElement('li');
    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'job';
    var img = document.createElement('img');
    img.alt = item.alt;
    img.width = 600;
    img.height = 800;
    img.loading = 'lazy';
    img.decoding = 'async';
    if (item.fallback) img.referrerPolicy = 'no-referrer';
    img.src = item.src;
    button.appendChild(img);
    if (item.caption) {
      var cap = document.createElement('span');
      cap.className = 'job-cap hand';
      cap.textContent = item.caption;
      button.appendChild(cap);
    } else {
      button.setAttribute('aria-label', 'Open photo: ' + item.alt);
    }
    li.appendChild(button);
    return li;
  }

  function bind(li, item) {
    li.querySelector('.job').addEventListener('click', function () { open(items.indexOf(item)); });
    if (!item.fallback) return;
    var img = li.querySelector('img');
    img.addEventListener('error', function () {
      if (img.src !== item.fallback) img.src = item.fallback;
      else drop(item);
    });
  }

  // A photo that can't be shown (deleted or not shared) leaves the strip
  function drop(item) {
    var i = items.indexOf(item);
    if (i < 0 || (el.dialog && el.dialog.open)) return;
    items.splice(i, 1);
    if (items.length) draw();
    else showEmpty();
  }

  function setSpeed() {
    var half = el.track.scrollWidth / 2;
    el.track.style.setProperty('--duration', Math.max(20, half / SPEED) + 's');
  }

  function drawBlank() {
    for (var i = 0; i < MIN_CARDS; i++) {
      var li = document.createElement('li');
      li.setAttribute('aria-hidden', 'true');
      li.classList.toggle('tilt-right', i % 2 === 1);
      li.innerHTML = '<div class="job job-blank"><span></span></div>';
      el.track.appendChild(li);
    }
  }

  function draw() {
    var row = items.map(buildCard);
    el.track.textContent = '';
    row.forEach(function (li, i) {
      el.track.appendChild(li);
      li.classList.toggle('tilt-right', i % 2 === 1);
      bind(li, items[i]);
    });
    if (el.still) return;

    // Two identical halves, so the row can move by exactly one half and loop without a jump
    var count = row.length;
    var half = count * Math.ceil(MIN_CARDS / count);
    for (var n = count; n < half * 2; n++) {
      var copy = row[n % count].cloneNode(true);
      copy.setAttribute('aria-hidden', 'true');
      copy.querySelector('.job').tabIndex = -1;
      copy.classList.toggle('tilt-right', (n % half) % 2 === 1);
      bind(copy, items[n % count]);
      el.track.appendChild(copy);
    }
    setSpeed();
    el.track.classList.add('is-looping');
  }

  // Replaces every photo in the strip
  function setPhotos(photos) {
    if (!el.track || !photos.length) return;
    if (el.dialog && el.dialog.open) { waiting = photos; return; }
    items = photos.slice();
    draw();
  }

  function showEmpty() {
    if (!el.track) return;
    items = [];
    el.track.textContent = '';
    el.wrap.classList.add('is-empty');
  }

  function init() {
    el.wrap = document.querySelector('[data-jobs]');
    el.track = document.getElementById('jobsTrack');
    if (!el.wrap || !el.track) return;
    setupViewer();

    el.still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (el.still) el.wrap.classList.add('is-static');
    else window.addEventListener('load', setSpeed);
    drawBlank();
  }

  return { init: init, setPhotos: setPhotos, showEmpty: showEmpty };
})();
