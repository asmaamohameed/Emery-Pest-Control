/**
 * Recent jobs: a row of taped photos that slides left forever at a steady
 * pace (copies of the cards keep it seamless and are hidden from screen
 * readers and Tab). It pauses on hover or keyboard focus. With reduced
 * motion the row stays still and scrolls sideways instead.
 * Any photo opens the viewer: arrows, Escape, keyboard and swipe.
 */
window.Emery = window.Emery || {};

window.Emery.jobs = (function () {
  var SPEED = 38; // pixels per second
  var items = [];
  var current = 0;
  var lastFocus = null;
  var el = {};

  function show(i) {
    current = (i + items.length) % items.length;
    var item = items[current];
    el.img.src = item.full;
    el.img.alt = item.alt;
    el.cap.textContent = item.caption;
    el.count.textContent = (current + 1) + ' / ' + items.length;
  }

  function open(i) {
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
      el.img.classList.remove('is-swapping');
      void el.img.offsetWidth;
      el.img.classList.add('is-swapping');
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

  function bind(button, index) {
    button.addEventListener('click', function () { open(index); });
  }

  return {
    init: function () {
      var wrap = document.querySelector('[data-jobs]');
      var track = document.getElementById('jobsTrack');
      if (!wrap || !track) return;
      setupViewer();

      var originals = Array.prototype.slice.call(track.children);
      items = originals.map(function (li, i) {
        var button = li.querySelector('.job');
        var img = button.querySelector('img');
        var cap = button.querySelector('.job-cap');
        bind(button, i);
        return { full: button.getAttribute('data-full'), alt: img.alt, caption: cap ? cap.textContent : '' };
      });

      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        wrap.classList.add('is-static');
        return;
      }

      // Copy the set once so the row can move by exactly one half and loop without a jump
      originals.forEach(function (li, i) {
        var copy = li.cloneNode(true);
        copy.setAttribute('aria-hidden', 'true');
        var button = copy.querySelector('.job');
        button.tabIndex = -1;
        bind(button, i);
        track.appendChild(copy);
      });

      function setSpeed() {
        var half = track.scrollWidth / 2;
        track.style.setProperty('--duration', Math.max(20, half / SPEED) + 's');
      }
      setSpeed();
      window.addEventListener('load', setSpeed);
      track.classList.add('is-looping');
    }
  };
})();
