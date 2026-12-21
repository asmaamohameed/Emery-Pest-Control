/**
 * Pest library. Three group tabs (In the house / Around the yard / Damages
 * the home), each with three pests. Tabs follow the ARIA tabs pattern
 * (arrow keys, Home/End); inside a tab, the pest buttons switch the detail
 * card. A pill (.tab-glider) slides under the selected tab; it only moves
 * with transform, and its size is re-measured if the tabs change size.
 * Without JavaScript every group and pest is shown in full, so all the
 * content stays readable and indexable.
 */
window.Emery = window.Emery || {};

window.Emery.pests = {
  init: function () {
    var lib = document.querySelector('[data-pest-lib]');
    if (!lib) return;
    var tabs = Array.prototype.slice.call(lib.querySelectorAll('[role="tab"]'));
    var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute('aria-controls')); });
    var tablist = lib.querySelector('[role="tablist"]');
    var current = 0;
    var glider = null;

    if (tablist && tabs.length) {
      glider = document.createElement('span');
      glider.className = 'tab-glider no-anim';
      glider.setAttribute('aria-hidden', 'true');
      tablist.appendChild(glider);
      tablist.classList.add('has-glider');
    }

    function moveGlider(instant) {
      if (!glider) return;
      var tab = tabs[current];
      if (instant) glider.classList.add('no-anim');
      glider.style.width = tab.offsetWidth + 'px';
      glider.style.height = tab.offsetHeight + 'px';
      glider.style.transform = 'translate(' + tab.offsetLeft + 'px, ' + tab.offsetTop + 'px)';
      if (instant) { void glider.offsetWidth; glider.classList.remove('no-anim'); }
    }

    function showPest(panel, button, animate) {
      var picks = panel.querySelectorAll('.pest-pick');
      Array.prototype.forEach.call(picks, function (b) {
        var on = b === button;
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        var detail = document.getElementById(b.getAttribute('aria-controls'));
        if (!detail) return;
        detail.hidden = !on;
        if (on && animate) {
          detail.classList.remove('is-entering');
          void detail.offsetWidth;
          detail.classList.add('is-entering');
        }
      });
    }

    function select(index, focus) {
      tabs.forEach(function (tab, i) {
        var on = i === index;
        tab.setAttribute('aria-selected', on ? 'true' : 'false');
        tab.tabIndex = on ? 0 : -1;
        if (panels[i]) panels[i].hidden = !on;
      });
      current = index;
      moveGlider(false);
      if (focus) tabs[index].focus();
      var panel = panels[index];
      var pressed = panel && (panel.querySelector('.pest-pick[aria-pressed="true"]') || panel.querySelector('.pest-pick'));
      if (pressed) showPest(panel, pressed, true);
    }

    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { select(i, false); });
      tab.addEventListener('keydown', function (e) {
        var next = null;
        if (e.key === 'ArrowRight') next = (i + 1) % tabs.length;
        else if (e.key === 'ArrowLeft') next = (i - 1 + tabs.length) % tabs.length;
        else if (e.key === 'Home') next = 0;
        else if (e.key === 'End') next = tabs.length - 1;
        if (next === null) return;
        e.preventDefault();
        select(next, true);
      });
    });

    panels.forEach(function (panel) {
      if (!panel) return;
      panel.querySelectorAll('.pest-pick').forEach(function (button) {
        button.addEventListener('click', function () { showPest(panel, button, true); });
      });
      var first = panel.querySelector('.pest-pick[aria-pressed="true"]') || panel.querySelector('.pest-pick');
      if (first) showPest(panel, first, false);
    });

    var start = tabs.findIndex(function (t) { return t.getAttribute('aria-selected') === 'true'; });
    select(start < 0 ? 0 : start, false);
    moveGlider(true);

    // Keep the pill on its tab when fonts load or the layout changes size
    if (glider && 'ResizeObserver' in window) {
      new ResizeObserver(function () { moveGlider(true); }).observe(tablist);
    } else {
      window.addEventListener('resize', function () { moveGlider(true); });
    }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { moveGlider(true); });
  }
};
