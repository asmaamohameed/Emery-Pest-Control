/**
 * Header state (solid after 40px of scroll), the gold reading-progress line
 * under it, the phone action bar (shows once the hero has scrolled away),
 * the active nav link, and the footer year.
 * Scroll work is batched into one requestAnimationFrame and the progress
 * line only changes transform, so scrolling stays smooth.
 */
window.Emery = window.Emery || {};

window.Emery.header = {
  init: function () {
    var header = document.getElementById('siteHeader');
    var bar = document.getElementById('actionBar');
    var hero = document.querySelector('.hero');
    var progress = document.getElementById('scrollProgress');
    var year = document.getElementById('year');
    if (year) year.textContent = new Date().getFullYear();
    if (!header) return;

    var ticking = false;
    function update() {
      var y = window.scrollY || window.pageYOffset;
      header.classList.toggle('scrolled', y > 40);
      if (bar && hero) bar.classList.toggle('is-visible', y > hero.offsetHeight * 0.7);
      if (progress) {
        var max = document.documentElement.scrollHeight - window.innerHeight;
        progress.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, y / max) : 0).toFixed(4) + ')';
      }
      ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();

    // Highlight the nav link of the section in view
    var links = Array.prototype.slice.call(document.querySelectorAll('.nav a[href^="#"]'));
    if (!('IntersectionObserver' in window) || !links.length) return;
    var byId = {};
    links.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (a) { a.classList.remove('is-active'); a.removeAttribute('aria-current'); });
        var link = byId[entry.target.id];
        if (link) { link.classList.add('is-active'); link.setAttribute('aria-current', 'true'); }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(byId).forEach(function (id) {
      var section = document.getElementById(id);
      if (section) io.observe(section);
    });
  }
};
