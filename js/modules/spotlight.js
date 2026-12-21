/**
 * Form spotlight. Every link to #quote ("Get a free inspection", service
 * cards, the pest library) can carry data-pest="ants" etc.: the form's
 * "What's bugging you?" is set to it, the card pops with a gold ring and
 * the first empty field gets focus. If the form is already on screen the
 * page does not scroll; otherwise it scrolls there first (CSS smooth
 * scroll). Reduced motion only focuses.
 */
window.Emery = window.Emery || {};

window.Emery.spotlight = {
  DURATION: 2300,

  init: function () {
    var card = document.getElementById('quote');
    var form = document.getElementById('leadForm');
    if (!card) return;
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var duration = this.DURATION;
    var timer = null;

    function focusField() {
      if (!form || form.hidden) return;
      var fields = form.querySelectorAll('input:not([type="hidden"]):not([type="radio"]):not(.hp)');
      for (var i = 0; i < fields.length; i++) {
        if (!fields[i].value) { fields[i].focus({ preventScroll: true }); return; }
      }
      if (fields[0]) fields[0].focus({ preventScroll: true });
    }

    function play() {
      if (!reduce) {
        card.classList.remove('is-spotlight');
        void card.offsetWidth; // restart the animation on repeat clicks
        card.classList.add('is-spotlight');
        clearTimeout(timer);
        timer = setTimeout(function () { card.classList.remove('is-spotlight'); }, duration);
      }
      setTimeout(focusField, reduce ? 0 : 380);
    }

    function whenScrollStops(callback) {
      var lastY = -1, still = 0, started = Date.now();
      (function check() {
        var y = window.pageYOffset;
        still = y === lastY ? still + 1 : 0;
        lastY = y;
        if (still > 4 || Date.now() - started > 1600) return callback();
        requestAnimationFrame(check);
      })();
    }

    function isOnScreen() {
      var r = card.getBoundingClientRect();
      var header = document.getElementById('siteHeader');
      var top = Math.max(r.top, header ? header.offsetHeight : 0);
      var bottom = Math.min(r.bottom, window.innerHeight);
      return (bottom - top) / r.height >= 0.6;
    }

    document.addEventListener('click', function (e) {
      var link = e.target.closest && e.target.closest('a[href="#quote"]');
      if (!link) return;
      var pest = link.getAttribute('data-pest');
      if (pest && form && form.elements.pest) form.elements.pest.value = pest;
      if (isOnScreen()) {
        e.preventDefault();
        play();
      } else {
        whenScrollStops(play);
      }
    });
  }
};
