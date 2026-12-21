/**
 * Pauses looping animations while they are off screen (marquee, spider,
 * stamp, job photos, reviews, the walking ant, the floating bugs), so the
 * page does no animation work the visitor can't see. CSS: .is-paused in
 * css/motion.css.
 */
window.Emery = window.Emery || {};

window.Emery.motion = {
  SELECTOR: '.marquee, .hanging-spider, .stamp, .jobs, .reviews-viewport, .ant-trail, .final-cta, .open-pill',

  init: function () {
    if (!('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        entry.target.classList.toggle('is-paused', !entry.isIntersecting);
      });
    }, { rootMargin: '150px 0px' });
    document.querySelectorAll(this.SELECTOR).forEach(function (el) { io.observe(el); });
  }
};
