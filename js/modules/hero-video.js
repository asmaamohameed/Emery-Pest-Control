/**
 * Hero background video. The poster (the video's own first frame) paints
 * first; the video is only downloaded after the page has finished loading,
 * so it never slows the first view. It pauses while off screen.
 * The clip ends on a different camera angle than it starts, so instead of a
 * hard cut it fades out to the poster and starts again from there.
 * Reduced motion, data saver and very slow connections keep the still poster.
 */
window.Emery = window.Emery || {};

window.Emery.heroVideo = {
  FADE: 0.9, // seconds before the end; matches the opacity transition in css/sections.css

  init: function () {
    var self = this;
    var video = document.getElementById('heroVideo');
    if (!video) return;
    var net = navigator.connection || {};
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (net.saveData || /2g/.test(net.effectiveType || '')) return;

    var visible = true;
    function play() {
      if (!visible) return;
      var p = video.play();
      if (p && p.catch) p.catch(function () {}); // autoplay blocked: the poster stays
    }

    video.addEventListener('playing', function () { video.classList.add('is-playing'); });
    video.addEventListener('timeupdate', function () {
      if (video.duration && video.duration - video.currentTime < self.FADE) video.classList.remove('is-playing');
    });
    video.addEventListener('ended', play); // play() after "ended" starts from the beginning

    function start() {
      video.src = video.getAttribute('data-src');
      play();
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (entries) {
          visible = entries[entries.length - 1].isIntersecting;
          if (visible) play(); else video.pause();
        }).observe(video);
      }
    }
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start);
  }
};
