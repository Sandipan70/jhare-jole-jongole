/* =====================================================================
   Jhore Jole Jongole — Book Now helpers (every page)

   The resort books through its own booking engine, so every button here
   simply opens the same Book Now link as the header (new tab):
   - a floating Book Now pill on wide screens, once the banner has scrolled
     away (the header slips away while reading down the page);
   - a bottom dock on phones and tablets: Call / Book Now;
   - a "Book your stay" band just before the footer.
   The pill and the dock step aside while the band or the footer is in view.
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

  /* wide screens: the floating pill */
  var pill = el('div', 'bk-pill', bookLink('bk-btn', 'floating'));
  document.body.appendChild(pill);

  /* phones and tablets: the dock */
  var dock = el('div', 'bk-dock',
    (tel ? '<a class="bk-dock__call" href="' + tel + '" data-bk="call">' + PHONE + '<span>Call</span></a>' : '') +
    bookLink('bk-btn bk-dock__book', 'dock'));
  document.body.appendChild(dock);
  root.classList.add('has-bk-dock');

  /* measure the clicks */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-bk]');
    if (a && window.dataLayer) window.dataLayer.push({ event: a.getAttribute('data-bk') === 'call' ? 'call_click' : 'book_now_click', placement: a.getAttribute('data-bk') });
  });

  /* when the pill and the dock show */
  var past = false, near = false;
  function show() {
    var free = !near && !root.classList.contains('nav-open') && !document.body.classList.contains('fancybox-active');
    pill.classList.toggle('is-on', past && free);
    dock.classList.toggle('is-on', free);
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
