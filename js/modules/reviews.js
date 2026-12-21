/**
 * Reviews loop. The cards are copied once and the track slides left forever
 * at a steady speed (CSS animation), so it never jumps back. Pauses on hover
 * or keyboard focus; reduced motion leaves a static, swipeable row.
 */
window.Emery = window.Emery || {};

window.Emery.reviews = {
  SECONDS_PER_CARD: 10,

  init: function () {
    var track = document.getElementById('reviewsTrack');
    if (!track || !track.children.length) return;
    var viewport = track.parentElement;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      viewport.style.overflowX = 'auto';
      return;
    }

    var cards = Array.prototype.slice.call(track.children);
    cards.forEach(function (card) {
      var copy = card.cloneNode(true);
      copy.setAttribute('aria-hidden', 'true');
      track.appendChild(copy);
    });

    track.style.setProperty('--duration', cards.length * this.SECONDS_PER_CARD + 's');
    track.classList.add('is-looping');
  }
};
