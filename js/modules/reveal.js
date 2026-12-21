/**
 * Scroll reveals. When an element enters the screen it gets two classes:
 *   .is-in        fades the .reveal element up (removed again once it has
 *                 arrived, so its own hover transitions work normally)
 *   .is-revealed  stays for good; css/motion.css starts the one-time
 *                 animations inside it from this class (sketches drawing,
 *                 stars popping, list items rising one by one)
 * Elements with data-reveal only get .is-revealed (no fade of their own).
 * Content is never left hidden: without IntersectionObserver, with reduced
 * motion, when printing, or if anything throws, everything is shown at once.
 */
window.Emery = window.Emery || {};

window.Emery.reveal = {
  SELECTOR: '.reveal, [data-reveal]',

  showAll: function () {
    document.querySelectorAll('.reveal, [data-reveal]').forEach(function (el) {
      el.classList.add('is-in', 'is-revealed');
    });
  },

  // Hand the element back to its own transitions once the fade-up is done
  settle: function (el) {
    if (!el.classList.contains('reveal') || el.classList.contains('reveal-stagger')) return;
    function done(e) {
      if (e.target !== el) return;
      el.removeEventListener('transitionend', done);
      el.classList.remove('reveal', 'is-in');
      el.style.transitionDelay = '';
    }
    el.addEventListener('transitionend', done);
  },

  init: function () {
    var self = this;
    var els = document.querySelectorAll(this.SELECTOR);
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.addEventListener('beforeprint', function () { self.showAll(); });
    if (reduce || !('IntersectionObserver' in window)) { this.showAll(); return; }

    var pending = Array.prototype.slice.call(els);

    function reveal(el) {
      if (el.classList.contains('is-revealed')) return;
      self.settle(el);
      el.classList.add('is-in', 'is-revealed');
      io.unobserve(el);
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) reveal(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    // Safety net: a fast fling (or a slow device) can carry an element past the
    // screen between two frames, so the observer never sees it. When scrolling
    // stops, reveal everything that is already above the bottom of the screen.
    var timer = null;
    function sweep() {
      pending = pending.filter(function (el) {
        if (el.classList.contains('is-revealed')) return false;
        if (el.getBoundingClientRect().top < window.innerHeight) { reveal(el); return false; }
        return true;
      });
      if (!pending.length) window.removeEventListener('scroll', onScroll);
    }
    function onScroll() { clearTimeout(timer); timer = setTimeout(sweep, 160); }
    window.addEventListener('scroll', onScroll, { passive: true });

    // Stagger sibling cards that enter together (service cards)
    Array.prototype.forEach.call(els, function (el) {
      if (el.classList.contains('reveal') && !el.classList.contains('reveal-stagger')) {
        var siblings = el.parentElement ? el.parentElement.querySelectorAll(':scope > .reveal') : [];
        var index = Array.prototype.indexOf.call(siblings, el);
        if (index > 0) el.style.transitionDelay = Math.min(index, 5) * 70 + 'ms';
      }
      io.observe(el);
    });
  }
};
