(function () {
  'use strict';

  var PHONE_INTL = '+639050478962';
  var EMAIL = 'cabrillos.dental.clinic@gmail.com';
  var MESSENGER = 'https://m.me/drcabrillosdental';

  /* Year */
  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();

  /* Sticky header shadow + mobile booking bar */
  var header = document.querySelector('.site-header');
  var mobileBook = document.querySelector('.mobile-book');
  var contact = document.getElementById('contact');
  function onScroll() {
    var sy = window.scrollY;
    header.classList.toggle('scrolled', sy > 10);
    if (mobileBook && contact) {
      var nearForm = contact.getBoundingClientRect().top < window.innerHeight * 0.9;
      mobileBook.classList.toggle('show', sy > 600 && !nearForm);
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Mobile menu */
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.getElementById('site-nav');
  function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    nav.classList.toggle('open', open);
  }
  toggle.addEventListener('click', function () {
    setMenu(toggle.getAttribute('aria-expanded') !== 'true');
  });
  nav.addEventListener('click', function (e) {
    if (e.target.closest('a')) setMenu(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); toggle.focus(); }
  });
  document.addEventListener('click', function (e) {
    if (nav.classList.contains('open') && !nav.contains(e.target) && !toggle.contains(e.target)) setMenu(false);
  });

  /* Active nav link */
  var links = Array.prototype.slice.call(document.querySelectorAll('.nav ul a'));
  var sections = links.map(function (a) { return document.querySelector(a.getAttribute('href')); }).filter(Boolean);
  if ('IntersectionObserver' in window) {
    var navObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          links.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id); });
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { navObs.observe(s); });

    /* Reveal on scroll */
    var revObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); revObs.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.reveal').forEach(function (el) { revObs.observe(el); });
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); });
  }

  /* Open-now status (Asia/Manila, Tue–Sat 9:00–17:00) */
  var statusEl = document.getElementById('open-status');
  if (statusEl) {
    try {
      var parts = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Manila', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date());
      var get = function (t) { var p = parts.find(function (x) { return x.type === t; }); return p ? p.value : ''; };
      var day = get('weekday');
      var mins = (parseInt(get('hour'), 10) % 24) * 60 + parseInt(get('minute'), 10);
      var openDay = ['Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(day) !== -1;
      if (openDay && mins >= 540 && mins < 1020) {
        statusEl.textContent = 'Usually open now';
        statusEl.classList.add('is-open');
      } else {
        statusEl.textContent = 'Closed now · message us anytime';
      }
    } catch (err) { /* keep default text */ }
  }

  /* Service tabs */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.svc-tabs [role="tab"]'));
  function selectTab(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tab.focus();
    tab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { selectTab(tab, false); });
    tab.addEventListener('keydown', function (e) {
      var n = null;
      if (e.key === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
      if (e.key === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
      if (e.key === 'Home') n = tabs[0];
      if (e.key === 'End') n = tabs[tabs.length - 1];
      if (n) { e.preventDefault(); selectTab(n, true); }
    });
  });

  /* Cases slider buttons */
  var track = document.querySelector('.cases-track');
  document.querySelectorAll('[data-cases]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var fig = track.querySelector('figure');
      var step = fig ? fig.getBoundingClientRect().width + 19 : 320;
      track.scrollBy({ left: btn.dataset.cases === 'next' ? step : -step, behavior: 'smooth' });
    });
  });

  /* Gallery lightbox */
  var items = Array.prototype.slice.call(document.querySelectorAll('.g-item'));
  var lb = document.getElementById('lightbox');
  var lbImg = document.getElementById('lb-img');
  var lbCap = document.getElementById('lb-caption');
  var current = 0, lastFocus = null;
  function show(i) {
    current = (i + items.length) % items.length;
    var it = items[current];
    lbImg.src = it.dataset.full;
    lbImg.alt = it.querySelector('img').alt;
    lbCap.textContent = it.dataset.caption || '';
  }
  function openLb(i) {
    lastFocus = document.activeElement;
    show(i);
    lb.hidden = false;
    document.body.style.overflow = 'hidden';
    lb.querySelector('.lb-close').focus();
  }
  function closeLb() {
    lb.hidden = true;
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }
  items.forEach(function (it, i) { it.addEventListener('click', function () { openLb(i); }); });
  lb.querySelector('.lb-close').addEventListener('click', closeLb);
  lb.querySelector('.lb-prev').addEventListener('click', function () { show(current - 1); });
  lb.querySelector('.lb-next').addEventListener('click', function () { show(current + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
  document.addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') closeLb();
    if (e.key === 'ArrowRight') show(current + 1);
    if (e.key === 'ArrowLeft') show(current - 1);
    if (e.key === 'Tab') {
      var f = Array.prototype.slice.call(lb.querySelectorAll('button'));
      var idx = f.indexOf(document.activeElement);
      e.preventDefault();
      f[(idx + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  });
  var touchX = null;
  lb.addEventListener('touchstart', function (e) { touchX = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) {
    if (touchX === null) return;
    var dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
    touchX = null;
  });

  /* Appointment form */
  var form = document.getElementById('appt-form');
  var success = document.getElementById('form-success');
  var preview = document.getElementById('request-preview');
  var dateInput = document.getElementById('f-date');

  function manilaToday() {
    var p = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Manila', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
    return p; // YYYY-MM-DD
  }
  if (dateInput) dateInput.min = manilaToday();

  function setError(id, msg) {
    var el = document.getElementById('e-' + id);
    var field = document.getElementById('f-' + id).closest('.field');
    el.textContent = msg || '';
    field.classList.toggle('invalid', !!msg);
    document.getElementById('f-' + id).setAttribute('aria-invalid', msg ? 'true' : 'false');
    if (msg) document.getElementById('f-' + id).setAttribute('aria-describedby', 'e-' + id);
  }
  function normalizePhone(v) { return v.replace(/[\s\-().]/g, ''); }
  function validPhone(v) { return /^(09\d{9}|\+639\d{9}|639\d{9})$/.test(normalizePhone(v)); }

  function validate() {
    var ok = true;
    var name = form.name.value.trim();
    if (name.length < 2) { setError('name', 'Please enter your name.'); ok = false; } else setError('name');

    if (!validPhone(form.phone.value)) { setError('phone', 'Enter a PH mobile number, e.g. 0917 123 4567.'); ok = false; } else setError('phone');

    if (!form.service.value) { setError('service', 'Please choose a service.'); ok = false; } else setError('service');

    var d = form.date.value;
    if (!d) { setError('date', 'Please pick a preferred date.'); ok = false; }
    else if (d < manilaToday()) { setError('date', 'Please choose today or a later date.'); ok = false; }
    else {
      var dow = new Date(d + 'T12:00:00').getDay(); // 0 Sun, 1 Mon
      if (dow === 0 || dow === 1) { setError('date', 'The clinic is open Tuesday to Saturday.'); ok = false; }
      else setError('date');
    }
    return ok;
  }

  ['name', 'phone', 'service', 'date'].forEach(function (id) {
    var el = document.getElementById('f-' + id);
    el.addEventListener('blur', function () { if (form.dataset.tried) validate(); });
    el.addEventListener('change', function () { if (form.dataset.tried) validate(); });
  });

  function formatDate(d) {
    return new Date(d + 'T12:00:00').toLocaleDateString('en-PH', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  }

  var requestText = '';
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    form.dataset.tried = '1';
    if (!validate()) {
      var firstBad = form.querySelector('[aria-invalid="true"]');
      if (firstBad) firstBad.focus();
      return;
    }
    var lines = [
      'Hi Doc! I would like to request an appointment.',
      '',
      'Name: ' + form.name.value.trim(),
      'Mobile: ' + normalizePhone(form.phone.value),
      'Service: ' + form.service.value,
      'Preferred date: ' + formatDate(form.date.value),
      'Preferred time: ' + form.time.value
    ];
    var msg = form.message.value.trim();
    if (msg) lines.push('Message: ' + msg);
    requestText = lines.join('\n');
    preview.textContent = requestText;

    document.getElementById('send-sms').href = 'sms:' + PHONE_INTL + '?body=' + encodeURIComponent(requestText);
    document.getElementById('send-email').href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent('Appointment request – ' + form.name.value.trim()) + '&body=' + encodeURIComponent(requestText);
    document.getElementById('copy-status').textContent = '';

    form.hidden = true;
    success.hidden = false;
    success.focus();
  });

  document.getElementById('send-messenger').addEventListener('click', function () {
    var status = document.getElementById('copy-status');
    var win = window.open(MESSENGER, '_blank');
    if (win) { try { win.opener = null; } catch (err) { /* ignore */ } }
    function done(copied) {
      status.textContent = copied
        ? 'Copied! Paste the message in the Messenger chat that just opened.'
        : 'Messenger opened. Copy the message above and paste it in the chat.';
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(requestText).then(function () { done(true); }, function () { done(false); });
    } else {
      var ta = document.createElement('textarea');
      ta.value = requestText; ta.setAttribute('readonly', ''); ta.style.position = 'absolute'; ta.style.left = '-9999px';
      document.body.appendChild(ta); ta.select();
      var ok = false; try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
      document.body.removeChild(ta);
      done(ok);
    }
    if (!win) status.textContent += ' If nothing opened, go to m.me/drcabrillosdental.';
  });

  document.getElementById('edit-request').addEventListener('click', function () {
    success.hidden = true;
    form.hidden = false;
    form.name.focus();
  });
})();
