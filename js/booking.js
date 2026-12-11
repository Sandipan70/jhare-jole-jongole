/* =====================================================================
   Jhore Jole Jongole — Book Now helpers (every page)

   The resort books through its own booking engine, so every button here
   simply opens the same Book Now link as the header (new tab):
   - a floating booking bar along the bottom of the screen (every screen
     size), once the banner has scrolled away: the resort's name, a call
     button and a gold Book Now;
   - Book Now buttons placed in the page itself (.bk-inline, e.g. under the
     homepage feast), which rise in when they come into view;
   - a "Book your stay" band just before the footer.
   The bar steps aside while the band or the footer is in view, and while
   the phone menu or a lightbox is open.
   Each click on one of these pushes a "book_now_click" event to the GTM
   dataLayer, so the buttons can be measured.
   ===================================================================== */
(function () {
  'use strict';

  var root = document.documentElement;
  function $(s, c) { return (c || document).querySelector(s); }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; }

  /* the link and the phone number come from the page itself (header / footer) */
  var headerBook = $('.header-sec .booking_btn a');
  var BOOK = headerBook ? headerBook.getAttribute('href') : 'https://reservations.hotel-spider.com/03m67c56482208c5';
  var telLink = $('.footer a[href^="tel:"]');
  var tel = telLink ? telLink.getAttribute('href') : '';
  var telText = telLink ? telLink.textContent.trim() : '';

  var ARROW = '<svg class="bk-arrow" viewBox="0 0 24 12" aria-hidden="true"><path d="M0 6h22M17 1l5 5-5 5"/></svg>';
  var PHONE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 3.5h2.8l1.4 4.2-2 1.5a12 12 0 0 0 6 6l1.5-2 4.2 1.4v2.8a2 2 0 0 1-2.2 2A16.8 16.8 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2z"/></svg>';

  function bookLink(cls, where) {
    return '<a class="' + cls + '" href="' + BOOK + '" target="_blank" rel="noopener" data-bk="' + where + '"><span>Book Now</span>' + ARROW + '</a>';
  }

  /* the band before the footer */
  var footer = $('.footer');
  var band = el('section', 'bk-band',
    '<div class="container"><div class="bk-band__card">' +
      '<div class="bk-band__head"><span class="bk-band__eyebrow">Plan your stay</span>' +
      '<h2 class="bk-band__title">Book your stay at <em>Jhore Jole Jongole</em></h2>' +
      (tel ? '<a class="bk-band__call" href="' + tel + '">' + PHONE + '<span>Prefer to talk? Call ' + telText + '</span></a>' : '') +
      '</div>' +
      '<div class="bk-band__act">' + bookLink('bk-btn bk-btn--lg', 'band') + '</div>' +
    '</div></div>');
  band.setAttribute('aria-label', 'Book your stay');
  if (footer && footer.parentNode) footer.parentNode.insertBefore(band, footer);
  /* the section just above the band keeps only a little of its bottom space
     (it was sized for the footer's treeline, which now rises into the band) */
  var above = band.previousElementSibling;
  while (above && above.lastElementChild && !/SECTION/.test(above.tagName) && above.querySelector('section')) {
    var kids = above.querySelectorAll(':scope > section');
    if (!kids.length) break;
    above = kids[kids.length - 1];
  }
  if (above) {
    above.classList.add('bk-above');
    /* the same paper colour as the section above, so no seam shows between them */
    var bg = getComputedStyle(above).backgroundColor;
    if (bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') band.style.backgroundColor = bg;
  }

  /* the floating booking bar (all screen sizes): logo and name, call, Book Now.
     The name and the place are the ones the site already uses. */
  var bar = el('div', 'bk-bar',
    '<div class="bk-bar__in">' +
      '<div class="bk-bar__brand">' +
        '<span class="bk-bar__logo"><img src="images/foot-logo.png" alt="" width="215" height="166" decoding="async"></span>' +
        '<span class="bk-bar__txt"><b>Jhore Jole Jongole</b><small>Eco Heritage Resort<span class="bk-bar__where">&nbsp;&middot; Jharkhali, Sundarbans</span></small></span>' +
      '</div>' +
      (tel ? '<a class="bk-bar__call" href="' + tel + '" data-bk="call" aria-label="Call ' + telText + '">' + PHONE + '<span>' + telText + '</span></a>' : '') +
      bookLink('bk-btn bk-bar__book', 'floating') +
    '</div>');
  bar.setAttribute('role', 'region');
  bar.setAttribute('aria-label', 'Book your stay');
  document.body.appendChild(bar);

  /* Book Now buttons placed in the page rise in when they come into view */
  var reveals = document.querySelectorAll('[data-bk-reveal]');
  if (reveals.length && 'IntersectionObserver' in window) {
    var rio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); rio.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -12% 0px' });
    Array.prototype.forEach.call(reveals, function (r) { r.classList.add('is-wait'); rio.observe(r); });
  }

  /* measure the clicks */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-bk]');
    if (a && window.dataLayer) window.dataLayer.push({ event: a.getAttribute('data-bk') === 'call' ? 'call_click' : 'book_now_click', placement: a.getAttribute('data-bk') });
  });

  /* when the bar shows: past the banner (the first screen), and not over the
     band, the footer, the open phone menu or a lightbox */
  var past = false, near = false;
  /* how far down the bar and the back-to-top button appear: past the first screen
     on the homepage; on the inner pages, whose banner is short, a little way into it */
  var ib = document.querySelector('.inner-banner');
  function firstScreen() { return ib ? Math.max(100, ib.offsetHeight * 0.4) : window.innerHeight * 0.85; }
  var FIRST = firstScreen();
  window.addEventListener('resize', function () { FIRST = firstScreen(); });
  function show() {
    var free = !near && !root.classList.contains('nav-open') && !document.body.classList.contains('fancybox-active');
    var on = past && free;
    if (on === bar.classList.contains('is-on')) return;
    bar.classList.toggle('is-on', on);
    root.classList.toggle('bk-bar-on', on);
  }
  function onScroll() {
    var p = (window.pageYOffset || 0) > FIRST;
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

  /* ------------------------------------------------------------------
     Back to top: a round button at the bottom right, once the first screen
     has scrolled away. Its gold ring fills as the page is read. It sits
     beside the booking bar, or just above it where the screen is narrow.
     ------------------------------------------------------------------ */
  var R = 22, C = 2 * Math.PI * R;
  var top = el('button', 'bk-top',
    '<svg class="bk-top__ring" viewBox="0 0 50 50" aria-hidden="true"><circle cx="25" cy="25" r="' + R + '"/><circle class="bk-top__fill" cx="25" cy="25" r="' + R + '"/></svg>' +
    '<svg class="bk-top__arrow" viewBox="0 0 12 24" aria-hidden="true"><path d="M6 22V2M1 7l5-5 5 5"/></svg>');
  top.type = 'button';
  top.setAttribute('aria-label', 'Back to top');
  document.body.appendChild(top);
  var fill = top.querySelector('.bk-top__fill');
  fill.style.strokeDasharray = C.toFixed(2);
  fill.style.strokeDashoffset = C.toFixed(2);

  /* The position and the page's length come from Lenis (the smooth scroller,
     js/site.js), which already knows them: reading them from the page here,
     in the same frame as the scroll animations write their styles, made the
     browser lay the whole page out again on every frame. Without Lenis
     (reduced motion) the length is measured only on load and resize. */
  var lenis = window.jjjLenis;
  var topQueued = false, docMax = 0, lastP = -1, vh = window.innerHeight;
  function measureMax() { docMax = document.documentElement.scrollHeight - window.innerHeight; vh = window.innerHeight; }
  function topUpdate() {
    topQueued = false;
    var y = lenis ? lenis.animatedScroll : (window.pageYOffset || 0);
    var max = lenis ? lenis.limit : docMax;
    var p = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
    if (Math.abs(p - lastP) > 0.0005) {
      lastP = p;
      fill.style.strokeDashoffset = (C * (1 - p)).toFixed(2);
    }
    var on = y > FIRST && !root.classList.contains('nav-open') && !document.body.classList.contains('fancybox-active');
    if (on !== top.classList.contains('is-on')) top.classList.toggle('is-on', on);
  }
  function topQueue() { if (!topQueued) { topQueued = true; requestAnimationFrame(topUpdate); } }
  if (lenis) {
    lenis.on('scroll', topUpdate);
  } else {
    measureMax();
    window.addEventListener('scroll', topQueue, { passive: true });
    window.addEventListener('load', measureMax);
  }
  window.addEventListener('resize', function () { measureMax(); topQueue(); });
  if ('MutationObserver' in window) new MutationObserver(topQueue).observe(root, { attributes: true, attributeFilter: ['class'] });

  top.addEventListener('click', function () {
    var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (window.jjjLenis && !still) window.jjjLenis.scrollTo(0, { duration: 1.6 });
    else window.scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' });
    /* keyboard users land at the top of the page too */
    var first = document.querySelector('.header-sec a');
    if (first) setTimeout(function () { first.focus({ preventScroll: true }); }, still ? 0 : 900);
  });
  topUpdate();
})();
