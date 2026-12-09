/* =====================================================================
   Jhore Jole Jongole: homepage banner motion.
   Uses GSAP + ScrollTrigger, which the page already loads (js/vendor).
   - Behind the homepage loader the banner waits for its artwork and the
     title font; then the words fade up once (.is-in, CSS) and the sun
     rises into place from behind the river (its light fades in, CSS).
   - The sun's glow, rays and glitter on the water breathe (CSS loops).
   - Fish: three shadows glide under the surface, and every few seconds
     one fish leaps with a splash where it leaves and where it lands.
   - Scroll: on computers the banner holds (pinned for 85% of the screen
     height) while the scene zooms slowly towards the setting sun, each
     layer at its own pace, the words lift away and the light dims; the
     About section slides up over it (js/home.js relies on this pin).
     On phones and tablets the same zoom plays as the banner scrolls away.
   - The layers lean a little with the mouse.
   - Everything rests while the banner is off screen, and nothing moves
     with prefers-reduced-motion.
   Everything is scoped to #jjj-hero.jb.
   ===================================================================== */
(function () {
  'use strict';

  var hero = document.getElementById('jjj-hero');
  if (!hero || !hero.classList.contains('jb') || hero.__jb) return;
  hero.__jb = true;

  function $(s) { return hero.querySelector(s); }
  function $$(s) { return Array.prototype.slice.call(hero.querySelectorAll(s)); }

  var gsap = window.gsap;
  var ST = window.ScrollTrigger;
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var anim = !!(gsap && ST) && !still;
  var phone = window.matchMedia('(max-width: 767.98px)');

  var layers = $$('.jb-layer');
  var far = $('.jb-far'), resort = $('.jb-resort'), fishLayer = $('.jb-fish');
  var river = $('.jb-river'), bank = $('.jb-bank');
  var copy = $('.jb-copy'), sun = $('.jb-sun'), water = $('.jb-water'), shade = $('.jb-shade');

  var visible = true;
  var loops = [];                         /* GSAP loops to rest while off screen */
  function rest() {
    var off = !visible || document.hidden;
    hero.classList.toggle('is-off', !visible);
    loops.forEach(function (t) { off ? t.pause() : t.resume(); });
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { visible = en[0].isIntersecting; rest(); }).observe(hero);
  }
  document.addEventListener('visibilitychange', rest);

  if (anim) {
    gsap.registerPlugin(ST);
    ST.config({ ignoreMobileResize: true });
    /* if the page stalls (third-party scripts while loading), resume gently */
    gsap.ticker.lagSmoothing(45, 33);
    /* the pin is made at once, so js/home.js finds it when it lays out About */
    buildScroll();
    refreshHooks();
  }

  /* ---------------- ready: artwork decoded + title font, then open ---------------- */
  function shown(img) { return img.getClientRects().length > 0; }
  function decode(img) {
    if (img.complete && img.naturalWidth) return img.decode ? img.decode().catch(function () {}) : Promise.resolve();
    return new Promise(function (res) {
      img.addEventListener('load', res, { once: true });
      img.addEventListener('error', res, { once: true });
    });
  }
  function fonts() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    return Promise.all([
      document.fonts.load('500 1em "Cormorant Garamond"', 'Jhore Jole Jongole'),
      document.fonts.load('italic 500 1em "Cormorant Garamond"', 'Drive all the way')
    ]).catch(function () {});
  }
  function within(p, ms) { return Promise.race([p, new Promise(function (r) { setTimeout(r, ms); })]); }

  var imgs = $$('img').filter(shown);
  var loader = !!window.jjjLoaderClose;
  within(Promise.all(imgs.map(decode).concat(fonts())), loader ? 10000 : 2000).then(function () {
    if (loader) { window.jjjLoaderClose(); return window.jjjLoader; }
  }).then(function () {
    requestAnimationFrame(function () {
      hero.classList.add('is-in');
      if (anim) intro();
      /* tell js/home.js the banner is open, so it builds the sections below in
         the browser's idle time now, well before the visitor scrolls down to
         them (pinned sections such as the jungle safari need to be ready when
         they arrive). The intro itself is all CSS, so this work can't jerk it. */
      setTimeout(function () {
        window.jjjHeroReady = true;
        document.dispatchEvent(new CustomEvent('jjj:hero-ready'));
      }, anim ? 400 : 0);
    });
  });

  function intro() {
    /* the sun rises by CSS (css/hero.css .jb-sun::before), on the GPU */
    buildPointer();
    if (!phone.matches) gsap.delayedCall(1.2, buildFish);
  }

  /* ---------------- scroll: hold, zoom towards the sun, About rises over ---------------- */
  function buildScroll() {
    var zoom = [far, resort, fishLayer, river, bank].filter(Boolean);
    /* the vanishing point: the sun on the horizon, in px of the banner's box */
    function aim() {
      gsap.set(zoom, { transformOrigin: sun.offsetLeft + 'px ' + water.offsetTop + 'px' });
    }
    aim();
    ST.addEventListener('refreshInit', aim);

    var mm = gsap.matchMedia();
    mm.add({
      desk: '(min-width: 992px)',
      tab: '(min-width: 768px) and (max-width: 991.98px)',
      phone: '(max-width: 767.98px)'
    }, function (ctx) {
      var desk = ctx.conditions.desk;
      var tl = gsap.timeline({
        defaults: { ease: 'none', duration: 0.5 },
        scrollTrigger: {
          trigger: hero,
          start: 'top top',
          end: desk ? '+=85%' : 'bottom top',
          scrub: desk ? 1 : 0.6,
          pin: desk,
          pinSpacing: true,          /* the body is a flex column, where ScrollTrigger would default to false */
          anticipatePin: 1,
          invalidateOnRefresh: true
        }
      });
      /* a slow forward dolly towards the river: the near things grow fastest */
      tl.to(copy, { yPercent: -30, opacity: 0, duration: 0.55 }, 0)
        .to(far, { scale: 1.06 }, 0)
        .to(sun, { yPercent: 35 }, 0)
        .to(resort, { scale: 1.14 }, 0)
        .to(fishLayer, { scale: 1.22 }, 0)
        .to(river, { scale: 1.2 }, 0)
        .to(bank, { scale: 1.32, xPercent: -8, yPercent: 5 }, 0)
        .to(shade, { opacity: desk ? 0.5 : 0.35 }, 0.25);
    });
  }

  /* refresh the pin once fonts and the whole page are in */
  function refreshHooks() {
    var t;
    function soon() { clearTimeout(t); t = setTimeout(function () { ST.refresh(); }, 250); }
    window.addEventListener('load', soon);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(soon);
  }

  /* ---------------- the layers lean with the mouse (computers) ---------------- */
  function buildPointer() {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    var q = layers.map(function (l) {
      return {
        d: parseFloat(l.getAttribute('data-px')) || 0,
        x: gsap.quickTo(l, 'x', { duration: 1.4, ease: 'power3' }),
        y: gsap.quickTo(l, 'y', { duration: 1.4, ease: 'power3' })
      };
    });
    /* the window's size, not the banner's box: no layout read on every move */
    var vw = window.innerWidth, vh = window.innerHeight;
    window.addEventListener('resize', function () { vw = window.innerWidth; vh = window.innerHeight; });
    hero.addEventListener('pointermove', function (e) {
      var nx = (e.clientX / vw - 0.5) * 2, ny = (e.clientY / vh - 0.5) * 2;
      for (var i = 0; i < q.length; i++) { q[i].x(-nx * q[i].d); q[i].y(-ny * q[i].d * 0.35); }
    });
    hero.addEventListener('pointerleave', function () {
      for (var i = 0; i < q.length; i++) { q[i].x(0); q[i].y(0); }
    });
  }

  /* ---------------- fish ---------------- */
  var fishBuilt = false;
  function buildFish() {
    if (!fishLayer || fishBuilt) return;
    fishBuilt = true;
    var rand = gsap.utils.random;
    /* the banner's size and its horizon, read once (and on resize), never per
       frame; the fish keep to the river whatever the banner's height */
    var hw, hh, hz, shadows = [];
    function deep(f) { return hz + (hh - hz) * f; }        /* f of the way down the river */
    function measure() {
      hw = hero.clientWidth; hh = hero.clientHeight; hz = water.offsetTop;
      /* the shadows swim by CSS (css/hero.css jbSwim) across this width, at these depths */
      fishLayer.style.setProperty('--hw', hw + 'px');
      shadows.forEach(function (s) { s.f.style.setProperty('--fy', Math.round(deep(s.c[0])) + 'px'); });
    }
    measure();
    window.addEventListener('resize', measure);

    function img(cls, w) {
      var f = document.createElement('img');
      f.src = cls === 'is-shadow' ? 'images/hero/fish-shadow.svg' : 'images/hero/fish.svg';
      f.alt = '';
      f.decoding = 'async';
      if (cls) f.className = cls;
      f.style.width = w + 'px';
      fishLayer.appendChild(f);
      return f;
    }

    /* shadows gliding just under the surface, right to left:
       [how far down the river, width, seconds to cross]. They are CSS
       animations (on the GPU, no work on the main thread per frame); the
       script only gives each its depth, pace and start. */
    var LANES = [[0.3, 58, 30], [0.48, 44, 38], [0.65, 70, 34]];
    LANES.forEach(function (c, i) {
      var f = img('is-shadow', c[1]);
      f.style.setProperty('--fd', c[2] + 's');
      f.style.setProperty('--fdl', (i * 7) + 's');
      f.style.setProperty('--fwd', (1.6 + i * 0.3) + 's');
      shadows.push({ f: f, c: c });
    });
    measure();

    /* now and then one leaps: an arc out of the water and back, a ring of
       ripples where it leaves and where it lands */
    var leaper = img('', 40);
    leaper.style.opacity = '0';
    var rings = [0, 1].map(function () {
      var r = document.createElement('span');
      r.className = 'jb-splash';
      fishLayer.appendChild(r);
      return r;
    });

    function leap() {
      if (!visible || document.hidden) { gsap.delayedCall(4, leap); return; }
      var x = hw * rand(0.42, 0.9);
      var y = deep(rand(0.2, 0.5));
      var dist = rand(70, 110), height = rand(48, 78), size = rand(32, 46);
      gsap.set(leaper, { width: size, x: x, y: y, xPercent: -50, yPercent: -50, rotation: 38, opacity: 0 });
      gsap.timeline({ onComplete: function () { gsap.delayedCall(rand(6, 11), leap); } })
        .fromTo(rings[0], { x: x, y: y, scale: 0.2, opacity: 0.9 }, { scale: 1.7, opacity: 0, duration: 1.4, ease: 'power2.out' }, 0)
        .set(leaper, { opacity: 1 }, 0.02)
        .to(leaper, { x: x - dist, duration: 1.0, ease: 'none' }, 0.02)
        .to(leaper, { y: y - height, duration: 0.5, ease: 'power2.out' }, 0.02)
        .to(leaper, { y: y, duration: 0.5, ease: 'power2.in' }, 0.52)
        .to(leaper, { rotation: -42, duration: 1.0, ease: 'sine.inOut' }, 0.02)
        .set(leaper, { opacity: 0 }, 1.0)
        .fromTo(rings[1], { x: x - dist, y: y, scale: 0.2, opacity: 0.95 }, { scale: 2.1, opacity: 0, duration: 1.6, ease: 'power2.out' }, 1.0);
    }
    gsap.delayedCall(3.5, leap);
    rest();
  }
})();
