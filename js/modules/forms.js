/**
 * Free inspection form, emailed through FormSubmit (formsubmit.co): free, no
 * backend, works on any static host (Vercel, Cloudflare Pages).
 * FORM_ENDPOINT holds the owner's inbox. The very first request makes
 * FormSubmit email that inbox an "Activate Form" link; nothing is delivered
 * until the owner clicks it once (README "Inspection form").
 *
 * The email subject carries the customer's name and phone so the owner can
 * call straight from the inbox; Reply goes to the customer's email if given.
 * Errors show under each field after a failed submit, and the first invalid
 * field gets focus. The thank-you only shows when FormSubmit confirms.
 */
window.Emery = window.Emery || {};

window.Emery.forms = {
  FORM_ENDPOINT: 'https://formsubmit.co/ajax/emerypestcontrol@gmail.com',

  checks: {
    name: function (v) { return v.trim().length >= 2; },
    phone: function (v) { return v.replace(/\D/g, '').length >= 10; },
    zip: function (v) { return /^\d{5}$/.test(v.trim()); },
    email: function (v) { return !v.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()); }
  },

  setError: function (input, bad) {
    var field = input.closest('.field');
    var msg = document.getElementById(input.getAttribute('aria-describedby'));
    if (field) field.classList.toggle('has-error', bad);
    input.setAttribute('aria-invalid', bad ? 'true' : 'false');
    if (msg) msg.hidden = !bad;
  },

  validate: function (form, onlyTouched) {
    var self = this;
    var firstBad = null;
    Object.keys(this.checks).forEach(function (name) {
      var input = form.elements[name];
      if (!input) return;
      if (onlyTouched && !input.dataset.touched) return;
      var bad = !self.checks[name](input.value);
      self.setError(input, bad);
      if (bad && !firstBad) firstBad = input;
    });
    return firstBad;
  },

  init: function () {
    var self = this;
    var form = document.getElementById('leadForm');
    var success = document.getElementById('formSuccess');
    var error = document.getElementById('formError');
    if (!form) return;

    // Validate a field when the visitor leaves it, and clear errors as they fix them
    Object.keys(this.checks).forEach(function (name) {
      var input = form.elements[name];
      if (!input) return;
      input.addEventListener('blur', function () {
        if (input.value) input.dataset.touched = '1';
        self.validate(form, true);
      });
      input.addEventListener('input', function () {
        if (input.getAttribute('aria-invalid') === 'true' && self.checks[name](input.value)) self.setError(input, false);
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (error) error.hidden = true;
      var data = new FormData(form);

      // A bot filled the hidden field: pretend it worked and send nothing
      if (data.get('_honey')) { form.hidden = true; if (success) success.hidden = false; return; }

      var firstBad = self.validate(form, false);
      if (firstBad) { firstBad.focus(); return; }

      var name = String(data.get('name') || '').trim();
      var phone = String(data.get('phone') || '').trim();
      var email = String(data.get('email') || '').trim();
      var pestSelect = form.elements.pest;
      var pest = pestSelect && pestSelect.value ? pestSelect.options[pestSelect.selectedIndex].text : 'Not specified';
      var payload = {
        _subject: 'New free inspection request: ' + name + ' - ' + phone,
        _template: 'table',
        _captcha: 'false',
        Name: name,
        Phone: phone,
        'ZIP code': String(data.get('zip') || '').trim(),
        Email: email || '-',
        Pest: pest,
        Property: data.get('property') || '-',
        Details: String(data.get('message') || '').trim() || '-',
        Page: location.href
      };
      if (email) payload._replyto = email;

      var button = form.querySelector('[type="submit"]');
      button.disabled = true;
      button.classList.add('is-sending');

      fetch(self.FORM_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload)
      }).then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (body) {
          if (!res.ok || String(body.success) !== 'true') throw new Error(body.message || 'HTTP ' + res.status);
          var first = name.split(/\s+/)[0];
          var slot = success && success.querySelector('[data-success-name]');
          if (slot && first) slot.textContent = ', ' + first;
          form.hidden = true;
          if (success) { success.hidden = false; success.setAttribute('tabindex', '-1'); success.focus(); }
        });
      }).catch(function (err) {
        if (window.console) console.warn('[Emery] Inspection form not sent:', err && err.message);
        if (error) error.hidden = false;
        button.disabled = false;
        button.classList.remove('is-sending');
      });
    });
  }
};
