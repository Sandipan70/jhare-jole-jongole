/* =====================================================================
   Jhore Jole Jongole — site-wide: smooth scrolling and the header

   Smooth scrolling: wheel and trackpad scrolling glides (Lenis). It is
   driven from GSAP's ticker, so ScrollTrigger reads the same scroll
   position on the same frame and pins/scrubs stay in step. Touch screens
   keep the phone's own scrolling. Nothing changes with reduced motion.

   Header: clear over the banner, a frosted bar once the page scrolls, it
   slips away while you read down the page (wide screens) and comes back
   as soon as you scroll up.
   On small screens the menu opens as a full panel.
   ===================================================================== */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var gsap = window.gsap, ST = window.ScrollTrigger;

  /* ------------------------------------------------------------------
     Smooth scrolling
     ------------------------------------------------------------------ */
  var lenis = null;
  if (window.Lenis && !reduce) {
    lenis = new window.Lenis({
      lerp: 0.11,
      smoothWheel: true,
      syncTouch: false,               /* touch: native scrolling */
      allowNestedScroll: true,        /* boxes that scroll on their own keep doing so */
      stopInertiaOnNavigate: true,
      /* the lightbox and the phone menu handle their own wheel/touch */
      prevent: function (node) {
        return !!(node && node.closest && node.closest('.fancybox-container, #menu, [data-lenis-prevent]'));
      }
    });
    window.jjjLenis = lenis;
    if (gsap) {
      if (ST) lenis.on('scroll', ST.update);
      /* first in the tick, before GSAP renders its tweens: ScrollTrigger then reads
         the scroll position while layout is still clean (no forced reflow) */
      gsap.ticker.add(function (time) { lenis.raf(time * 1000); }, false, true);
    } else {
      var raf = function (t) { lenis.raf(t); window.requestAnimationFrame(raf); };
      window.requestAnimationFrame(raf);
    }
  }

  /* hold the page still while something sits on top of it */
  var holds = 0;
  function hold(on) {
    holds = Math.max(0, holds + (on ? 1 : -1));
    if (lenis) { if (holds) lenis.stop(); else lenis.start(); }
  }

  /* the homepage loader: the page stays still until its curtain lifts */
  if (window.jjjLoader && document.documentElement.classList.contains('jl-on')) {
    hold(true);
    window.jjjLoader.then(function () { hold(false); });
  }

  /* the photo lightbox (fancyBox 3, jQuery) */
  if (window.jQuery) {
    window.jQuery(document)
      .on('onInit.fb', function () { hold(true); })
      .on('afterClose.fb', function () { hold(false); });
    /* phones: a tap outside the photo closes it, as on computers (fancyBox's phone
       default only shows/hides the buttons, so the X was the only way out); a tap
       on the photo itself still shows/hides the buttons */
    var fb = window.jQuery.fancybox;
    if (fb && fb.defaults) {
      fb.defaults.mobile = window.jQuery.extend({}, fb.defaults.mobile, { clickSlide: 'close', clickOutside: 'close' });
    }
  }

  /* ------------------------------------------------------------------
     Header
     ------------------------------------------------------------------ */
  var header = document.querySelector('.header-sec');
  if (!header) return;

  /* the phone menu: a label for the toggle, the Book Now button inside the
     panel too, the page held still while it is open, Esc closes it */
  var toggle = header.querySelector('#menuToggle input');
  var menu = header.querySelector('#menu');
  var book = header.querySelector('.booking_btn .book_btn');
  if (menu && book && !menu.querySelector('.nav-book')) {
    var li = document.createElement('li');
    li.className = 'nav-book';
    li.appendChild(book.cloneNode(true));
    menu.appendChild(li);
  }
  if (toggle) {
    toggle.setAttribute('aria-label', 'Menu');
    var setOpen = function () {
      var open = toggle.checked;
      if (open === root.classList.contains('nav-open')) return;
      root.classList.toggle('nav-open', open);
      hold(open);
    };
    toggle.addEventListener('change', setOpen);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.checked) { toggle.checked = false; setOpen(); }
    });
  }

  var wide = window.matchMedia('(min-width: 992px)');
  var lastY = -1, travel = 0;
  /* start over from the current position (Lenis knows it without a reflow) */
  function measure() {
    lastY = -1;
    update(lenis ? lenis.animatedScroll : undefined);
  }
  function update(at) {
    /* Lenis hands over the position; reading it from the page would force a reflow */
    var y = typeof at === 'number' ? at : (window.pageYOffset || document.documentElement.scrollTop || 0);
    if (y === lastY) return;
    var dy = lastY < 0 ? 0 : y - lastY;
    lastY = y;
    header.classList.toggle('is-scrolled', y > 24);
    /* away after a little steady travel downwards, back on any scroll up */
    if (wide.matches && !root.classList.contains('nav-open') && y > window.innerHeight * 0.8) {
      travel = dy > 0 ? travel + dy : 0;
      if (travel > 60) header.classList.add('is-away');
      if (dy < -2) header.classList.remove('is-away');
    } else {
      travel = 0;
      header.classList.remove('is-away');
    }
  }
  if (lenis) lenis.on('scroll', function (e) { update(e.animatedScroll); });
  else window.addEventListener('scroll', function () { update(); }, { passive: true });
  window.addEventListener('resize', measure);
  if (ST) ST.addEventListener('refresh', measure);
  /* keyboard users tabbing into a hidden header bring it back */
  header.addEventListener('focusin', function () { header.classList.remove('is-away'); });
  measure();

  /* the Google reviews widget (SociableKIT, js/widget.js) loads only when its
     box comes near, instead of with every page: it does a lot of layout work */
  var reviews = document.querySelector('.sk-ww-google-reviews');
  if (reviews) {
    var reviewsIn = false;
    var loadReviews = function () {
      if (reviewsIn) return;
      reviewsIn = true;
      var sc = document.createElement('script');
      sc.src = 'js/widget.js';
      sc.async = true;
      document.body.appendChild(sc);
    };
    if ('IntersectionObserver' in window) {
      var near = new IntersectionObserver(function (entries) {
        if (entries.some(function (en) { return en.isIntersecting; })) { near.disconnect(); loadReviews(); }
      }, { rootMargin: '900px 0px' });
      near.observe(reviews);
    } else {
      loadReviews();
    }
  }
})();
