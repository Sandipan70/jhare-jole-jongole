/* =====================================================================
   Jhore Jole Jongole — booking helpers (every page)

   One availability form (arrival, departure, guests) shown in three places:
   - a floating bar on wide screens, once the banner has scrolled away;
   - a sheet that rises from a small bottom bar (Call / Check availability)
     on phones and tablets;
   - a "Book your stay" band just before the footer.
   The search opens the resort's booking engine (Hotel Spider) with the
   dates and guests already filled in (it reads checkIn, checkOut in
   YYYY-MM-DD and nbAdults from the address), in a new tab like the
   site's other Book Now links. All copies of the form stay in step.
   ===================================================================== */
(function () {
  'use strict';

  var ENGINE = 'https://reservations.hotel-spider.com/03m67c56482208c5';
  var MAX_GUESTS = 12;
  var root = document.documentElement;
  var state = { checkIn: '', checkOut: '', adults: 2 };

  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; }

  /* dates as YYYY-MM-DD in local time */
  function ymd(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function addDays(s, n) { var p = s.split('-'); var d = new Date(+p[0], +p[1] - 1, +p[2]); d.setDate(d.getDate() + n); return ymd(d); }
  var today = ymd(new Date());

  /* the resort's phone number, read from the footer (no second copy to keep up to date) */
  var telLink = $('.footer a[href^="tel:"]');
  var tel = telLink ? telLink.getAttribute('href') : '';

  var CAL = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>';
  var PPL = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.2"/><path d="M3 19c.6-3.4 3-5.2 6-5.2s5.4 1.8 6 5.2"/><path d="M15.5 5.2a3 3 0 0 1 0 5.6M17.5 13.9c2 .6 3.1 2.3 3.5 5.1"/></svg>';
  var PHONE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 3.5h2.8l1.4 4.2-2 1.5a12 12 0 0 0 6 6l1.5-2 4.2 1.4v2.8a2 2 0 0 1-2.2 2A16.8 16.8 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2z"/></svg>';

  var uid = 0;
  function formHTML() {
    var n = ++uid;
    return '<form class="bk-form" novalidate>' +
      '<label class="bk-f" for="bkIn' + n + '"><span class="bk-l">' + CAL + 'Arrival</span><input id="bkIn' + n + '" type="date" name="checkIn" min="' + today + '"></label>' +
      '<label class="bk-f" for="bkOut' + n + '"><span class="bk-l">' + CAL + 'Departure</span><input id="bkOut' + n + '" type="date" name="checkOut" min="' + addDays(today, 1) + '"></label>' +
      '<div class="bk-f bk-guests"><span class="bk-l">' + PPL + 'Guests</span>' +
        '<div class="bk-step"><button type="button" data-d="-1" aria-label="Fewer guests">&minus;</button>' +
        '<output aria-live="polite">' + state.adults + '</output>' +
        '<button type="button" data-d="1" aria-label="More guests">+</button></div></div>' +
      '<button type="submit" class="bk-go">Check availability</button>' +
      '</form>';
  }

  /* every copy of the form shows the same choice */
  function render() {
    $$('.bk-form').forEach(function (f) {
      var i = f.elements.checkIn, o = f.elements.checkOut;
      if (i.value !== state.checkIn) i.value = state.checkIn;
      if (o.value !== state.checkOut) o.value = state.checkOut;
      o.min = state.checkIn ? addDays(state.checkIn, 1) : addDays(today, 1);
      $('output', f).textContent = state.adults;
      $('[data-d="-1"]', f).disabled = state.adults <= 1;
      $('[data-d="1"]', f).disabled = state.adults >= MAX_GUESTS;
    });
  }

  function search() {
    var p = [];
    if (state.checkIn) {
      if (!state.checkOut || state.checkOut <= state.checkIn) state.checkOut = addDays(state.checkIn, 1);
      p.push('checkIn=' + state.checkIn, 'checkOut=' + state.checkOut);
    }
    p.push('nbAdults=' + state.adults);
    render();
    if (window.dataLayer) window.dataLayer.push({ event: 'booking_search', checkIn: state.checkIn || '', checkOut: state.checkOut || '', nbAdults: state.adults });
    window.open(ENGINE + '?' + p.join('&'), '_blank', 'noopener');
  }

  function wire(scope) {
    $$('.bk-form', scope).forEach(function (f) {
      f.addEventListener('change', function (e) {
        var t = e.target;
        if (t.name === 'checkIn') {
          state.checkIn = t.value && t.value >= today ? t.value : '';
          /* a departure on or before the new arrival moves to the next day */
          if (state.checkIn && (!state.checkOut || state.checkOut <= state.checkIn)) state.checkOut = addDays(state.checkIn, 1);
        }
        if (t.name === 'checkOut') {
          state.checkOut = t.value;
          if (state.checkIn && state.checkOut && state.checkOut <= state.checkIn) state.checkOut = addDays(state.checkIn, 1);
        }
        render();
      });
      f.addEventListener('click', function (e) {
        var b = e.target.closest('[data-d]');
        if (!b) return;
        state.adults = Math.min(MAX_GUESTS, Math.max(1, state.adults + +b.getAttribute('data-d')));
        render();
      });
      f.addEventListener('submit', function (e) { e.preventDefault(); search(); });
    });
  }

  /* ------------------------------------------------------------------
     The "Book your stay" band, just before the footer
     ------------------------------------------------------------------ */
  var footer = $('.footer');
  var band = el('section', 'bk-band',
    '<div class="container"><div class="bk-band__card">' +
      '<div class="bk-band__head"><span class="bk-band__eyebrow">Plan your stay</span>' +
      '<h2 class="bk-band__title">Book your stay at <em>Jhore Jole Jongole</em></h2>' +
      (tel ? '<a class="bk-band__call" href="' + tel + '">' + PHONE + '<span>Prefer to talk? Call ' + telLink.textContent.trim() + '</span></a>' : '') +
      '</div>' + formHTML() + '</div></div>');
  band.setAttribute('aria-label', 'Book your stay');
  if (footer && footer.parentNode) footer.parentNode.insertBefore(band, footer);

  /* ------------------------------------------------------------------
     Wide screens: the floating bar
     ------------------------------------------------------------------ */
  var bar = el('div', 'bk-bar', formHTML());
  bar.setAttribute('role', 'region');
  bar.setAttribute('aria-label', 'Check availability');
  document.body.appendChild(bar);

  /* ------------------------------------------------------------------
     Phones and tablets: a bottom bar and a sheet with the form
     ------------------------------------------------------------------ */
  var dock = el('div', 'bk-dock',
    (tel ? '<a class="bk-dock__call" href="' + tel + '">' + PHONE + '<span>Call</span></a>' : '') +
    '<button type="button" class="bk-dock__book">' + CAL + '<span>Check availability</span></button>');
  var sheet = el('div', 'bk-sheet',
    '<div class="bk-sheet__scrim" data-close></div>' +
    '<div class="bk-sheet__panel" role="dialog" aria-modal="true" aria-labelledby="bkSheetTitle">' +
      '<button type="button" class="bk-sheet__close" data-close aria-label="Close">&times;</button>' +
      '<h2 id="bkSheetTitle" class="bk-sheet__title">Check availability</h2>' + formHTML() +
    '</div>');
  document.body.appendChild(dock);
  document.body.appendChild(sheet);
  root.classList.add('has-bk-dock');

  var lastFocus = null;
  function openSheet(open) {
    if (open === root.classList.contains('bk-sheet-open')) return;
    root.classList.toggle('bk-sheet-open', open);
    sheet.classList.toggle('is-open', open);
    var lenis = window.jjjLenis;
    if (lenis) { if (open) lenis.stop(); else lenis.start(); }
    if (open) { lastFocus = document.activeElement; setTimeout(function () { var i = $('input', sheet); if (i) i.focus({ preventScroll: true }); }, 350); }
    else if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  $('.bk-dock__book', dock).addEventListener('click', function () { openSheet(true); });
  sheet.addEventListener('click', function (e) { if (e.target.closest('[data-close]')) openSheet(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') openSheet(false); });

  wire(document);
  render();

  /* ------------------------------------------------------------------
     When the bars show: after the first screen, and not while the band or
     the footer is in view (the form is already there), the phone menu is
     open or the photo lightbox is up
     ------------------------------------------------------------------ */
  var past = false, near = false;
  function show() {
    var on = past && !near && !root.classList.contains('nav-open') && !document.body.classList.contains('fancybox-active');
    bar.classList.toggle('is-on', on);
    dock.classList.toggle('is-on', !near && !root.classList.contains('nav-open'));
  }
  function onScroll() {
    var p = (window.pageYOffset || 0) > window.innerHeight * 0.85;
    if (p !== past) { past = p; show(); }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  if ('IntersectionObserver' in window) {
    var seen = new Set();
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) seen.add(en.target); else seen.delete(en.target); });
      near = seen.size > 0;
      show();
    }, { rootMargin: '0px 0px -10% 0px' });
    io.observe(band);
    if (footer) io.observe(footer);
  }
  if ('MutationObserver' in window) {
    new MutationObserver(show).observe(root, { attributes: true, attributeFilter: ['class'] });
    new MutationObserver(show).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  }
  onScroll();
  show();
})();
