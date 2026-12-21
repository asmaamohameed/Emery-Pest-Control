/**
 * "Open now" status and today's row in the hours table, in Loma Linda time
 * (America/Los_Angeles) whatever the visitor's own time zone.
 * Hours: Mon–Fri 9 AM–5 PM, Sat 9 AM–3 PM, Sun closed (Google listing).
 */
window.Emery = window.Emery || {};

window.Emery.hours = {
  // [open, close] in minutes after midnight, by day (0 = Sunday)
  HOURS: { 0: null, 1: [540, 1020], 2: [540, 1020], 3: [540, 1020], 4: [540, 1020], 5: [540, 1020], 6: [540, 900] },
  DAYS: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],

  now: function () {
    try {
      var parts = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/Los_Angeles', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23'
      }).formatToParts(new Date());
      var get = function (type) { for (var i = 0; i < parts.length; i++) if (parts[i].type === type) return parts[i].value; };
      return { day: this.DAYS.indexOf(get('weekday')), minutes: (parseInt(get('hour'), 10) % 24) * 60 + parseInt(get('minute'), 10) };
    } catch (err) {
      return null;
    }
  },

  label: function (m) {
    var h = Math.floor(m / 60), min = m % 60, suffix = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    return h + (min ? ':' + (min < 10 ? '0' : '') + min : '') + ' ' + suffix;
  },

  status: function (t) {
    var today = this.HOURS[t.day];
    if (today && t.minutes >= today[0] && t.minutes < today[1]) {
      return { open: true, text: 'Open now · until ' + this.label(today[1]) };
    }
    if (today && t.minutes < today[0]) return { open: false, text: 'Closed · opens ' + this.label(today[0]) };
    for (var i = 1; i <= 7; i++) {
      var d = (t.day + i) % 7;
      if (this.HOURS[d]) {
        var when = i === 1 ? 'tomorrow' : this.DAYS[d];
        return { open: false, text: 'Closed · opens ' + when + ' ' + this.label(this.HOURS[d][0]) };
      }
    }
    return { open: false, text: 'Closed' };
  },

  render: function () {
    var t = this.now();
    if (!t || t.day < 0) return;
    var s = this.status(t);
    document.querySelectorAll('[data-open-status]').forEach(function (el) {
      el.classList.toggle('is-open', s.open);
      el.classList.toggle('is-closed', !s.open);
      var text = el.querySelector('[data-open-text]');
      if (text) text.textContent = s.text;
    });
    document.querySelectorAll('.hours-table tr[data-day]').forEach(function (row) {
      row.classList.toggle('is-today', Number(row.getAttribute('data-day')) === t.day);
    });
  },

  init: function () {
    var self = this;
    this.render();
    setInterval(function () { self.render(); }, 60000);
  }
};
