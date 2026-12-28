/**
 * Entry point. Each module is isolated so one failure can't break the rest.
 * driveJobs only starts a request, and swaps in photos when Google Drive answers.
 * If anything goes wrong with the scroll reveals, every section is shown.
 */
(function () {
  var E = window.Emery || {};
  var order = ['header', 'heroVideo', 'menu', 'hours', 'forms', 'spotlight', 'pests', 'jobs', 'reviews', 'reveal', 'motion', 'driveJobs'];

  order.forEach(function (name) {
    try {
      if (E[name] && typeof E[name].init === 'function') E[name].init();
    } catch (err) {
      if (window.console) console.error('[Emery] ' + name + ' failed:', err);
      if (name === 'reveal' && E.reveal) E.reveal.showAll();
    }
  });
})();
