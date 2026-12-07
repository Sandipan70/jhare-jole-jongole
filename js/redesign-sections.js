/* Phase 2 draft (NOT loaded yet): full-site restyle kept for later approval. */
/* =====================================================================
   Jhore Jole Jongole — redesign animations
   GSAP 3 + ScrollTrigger. Visual behaviour only: it never touches
   forms, links, PHP output or the existing plugins in main.js.
   ===================================================================== */
(function () {
  'use strict';

  // Guard against double initialisation (duplicate ScrollTriggers)
  if (window.__jjjRedesignInit) return;
  window.__jjjRedesignInit = true;

  var root = document.documentElement;
  var gsap = window.gsap;
  var ScrollTrigger = window.ScrollTrigger;

  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }

  // Header + menu behaviour works even without GSAP
  initHeader();
  initMenu();

  if (!gsap || !ScrollTrigger) {
    root.classList.remove('js');
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var rand = gsap.utils.random;

  var hero = $('#jjj-hero');
  if (hero) initHero(hero);
  initInnerBanner();
  initReveals();
  initRefreshHooks();

  /* ------------------------------------------------------------------ */
  /* Header                                                              */
  /* ------------------------------------------------------------------ */
  function initHeader() {
    var header = $('.header-sec');
    if (!header) return;
    var ticking = false;
    function update() {
      header.classList.toggle('is-scrolled', (window.scrollY || window.pageYOffset) > 40);
      ticking = false;
    }
    update();
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    }, { passive: true });
  }

  /* ------------------------------------------------------------------ */
  /* Mobile menu (keeps the original checkbox toggle)                    */
  /* ------------------------------------------------------------------ */
  function initMenu() {
    var toggle = $('#menuToggle input');
    var menu = $('#menu');
    if (!toggle || !menu) return;

    var scrim = document.createElement('div');
    scrim.className = 'jj-menu-scrim';
    scrim.setAttribute('aria-hidden', 'true');
    document.body.appendChild(scrim);

    toggle.setAttribute('aria-label', 'Menu');
    toggle.setAttribute('aria-controls', 'menu');

    function sync() {
      var open = toggle.checked;
      root.classList.toggle('jj-menu-open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open && window.gsap && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        window.gsap.fromTo(menu.children,
          { x: 30, opacity: 0 },
          { x: 0, opacity: 1, duration: 0.6, delay: 0.15, stagger: 0.05, ease: 'power3.out', overwrite: true });
      }
    }
    function close() {
      if (!toggle.checked) return;
      toggle.checked = false;
      sync();
    }

    toggle.addEventListener('change', sync);
    scrim.addEventListener('click', close);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 991) close();
    });
    sync();
  }

  /* ------------------------------------------------------------------ */
  /* Utilities                                                           */
  /* ------------------------------------------------------------------ */
  // Wrap each word of a heading in mask spans for a reveal, keeping the text identical
  function splitWords(el) {
    if (!el || el.getAttribute('data-split')) return [];
    var text = el.textContent.replace(/\s+/g, ' ').trim();
    if (!text) return [];
    var words = text.split(' ');
    el.setAttribute('aria-label', text);
    el.setAttribute('data-split', '1');
    el.innerHTML = '';
    words.forEach(function (w, i) {
      var outer = document.createElement('span');
      outer.className = 'jh-word';
      outer.setAttribute('aria-hidden', 'true');
      var inner = document.createElement('span');
      inner.className = 'jh-word__in';
      inner.textContent = w;
      outer.appendChild(inner);
      el.appendChild(outer);
      if (i < words.length - 1) el.appendChild(document.createTextNode(' '));
    });
    return $$('.jh-word__in', el);
  }

  function waitForImages(scope, timeout) {
    var imgs = $$('img', scope);
    var jobs = imgs.map(function (img) {
      if (img.complete && img.naturalWidth) return Promise.resolve();
      if (img.decode) return img.decode().catch(function () {});
      return new Promise(function (res) { img.addEventListener('load', res); img.addEventListener('error', res); });
    });
    return Promise.race([
      Promise.all(jobs),
      new Promise(function (res) { setTimeout(res, timeout); })
    ]);
  }

  /* ------------------------------------------------------------------ */
  /* HERO                                                                */
  /* ------------------------------------------------------------------ */
  function initHero(hero) {
    var scene = $('.jh-scene', hero);
    var content = $('.jh-content', hero);
    var h1 = $('h1', content);
    var spn = $('.banner-spn', content);
    var follow = $('.follow-us', content);
    var cue = $('.jh-scroll', hero);
    var tiger = $('.jh-tiger', hero);
    var tigerImg = $('.jh-tiger__img', hero);

    if (reduceMotion) {
      gsap.set([scene, spn, follow, cue, tiger], { opacity: 1 });
      return;
    }

    // scroll cue: smooth scroll to the next section (CSS smooth-scroll would break ScrollTrigger measurements)
    if (cue) {
      cue.addEventListener('click', function (e) {
        var target = document.getElementById('about');
        if (!target) return;
        e.preventDefault();
        var st = ScrollTrigger.getAll().filter(function (s) { return s.pin === hero; })[0];
        var y = st ? st.end : target.getBoundingClientRect().top + window.pageYOffset;
        window.scrollTo({ top: y, behavior: 'smooth' });
      });
    }

    var words = splitWords(h1);
    var loops = [];          // ambient tweens, paused while the hero is off-screen
    var heroVisible = true;
    var fishLayer = $('.jh-fish', hero);
    var motesLayer = $('.jh-motes', hero);

    function loop(t) { loops.push(t); return t; }

    // Hide the words before the first paint of the intro
    gsap.set(words, { yPercent: 115 });

    waitForImages(hero, 1800).then(function () {
      intro();
      buildScroll();
      buildPointer();
    });

    /* ---------------- intro ---------------- */
    function intro() {
      var tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      tl.fromTo(scene, { opacity: 0 }, { opacity: 1, duration: 1.8, ease: 'power2.out' }, 0)
        .from('.jh-sun', { y: 90, duration: 3.6, ease: 'power2.out' }, 0)
        .from('.jh-sky__glow', { opacity: 0, duration: 3, ease: 'power1.out' }, 0.2)
        .from('.jh-far .jh-tl', { yPercent: 16, duration: 2.6 }, 0.15)
        .from('.jh-mid .jh-tl', { yPercent: 12, duration: 2.8 }, 0.2)
        .from('.jh-bank__inner', { xPercent: -9, duration: 3 }, 0.25)
        .from('.jh-fg--left img', { xPercent: -28, yPercent: 8, duration: 3, ease: 'power4.out' }, 0.3)
        .from('.jh-fg--right img', { xPercent: 28, yPercent: 8, duration: 3, ease: 'power4.out' }, 0.3)
        .from('.jh-boats', { opacity: 0, duration: 2.4, ease: 'power1.out' }, 0.9)
        .fromTo(spn,
          { opacity: 0, y: 16, letterSpacing: '0.32em', filter: 'blur(6px)' },
          { opacity: 1, y: 0, letterSpacing: '0.03em', filter: 'blur(0px)', duration: 1.8, clearProps: 'filter,letterSpacing' }, 0.8)
        .to(words, { yPercent: 0, duration: 1.6, stagger: 0.14, ease: 'power4.out' }, 1.0)
        .fromTo(follow, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 1.3 }, 1.75)
        .fromTo(cue, { opacity: 0 }, { opacity: 1, duration: 1.2 }, 2.6)
        .add(tigerReveal(), 2.0)
        .add(startAmbient, 0.5);
    }

    /* ---------------- tiger ---------------- */
    function tigerReveal() {
      var t = gsap.timeline();
      // the tiger steps out of the shaded undergrowth into the evening light
      t.fromTo(tiger,
        { opacity: 0, xPercent: -40, filter: 'brightness(0.15) blur(3px)' },
        { opacity: 1, duration: 1.6, ease: 'power1.out' }, 0)
        .to(tiger, { xPercent: 0, duration: 5.6, ease: 'power1.out' }, 0)
        .to(tiger, { filter: 'brightness(1) blur(0px)', duration: 3.8, ease: 'power2.inOut' }, 0.2)
        .fromTo(tigerImg, { y: 0 }, { y: -1.4, duration: 0.45, repeat: 11, yoyo: true, ease: 'sine.inOut' }, 0)
        .to(tigerImg, { y: 0, duration: 0.4, ease: 'sine.out' })
        .set(tiger, { filter: 'none' })
        .add(function () {
          // slow breathing while it watches the river
          loop(gsap.to(tigerImg, { scaleY: 1.008, duration: 2.4, repeat: -1, yoyo: true, ease: 'sine.inOut', transformOrigin: '50% 100%' }));
        });
      return t;
    }

    /* ---------------- ambient life ---------------- */
    function startAmbient() {
      // clouds drift
      $$('.jh-cloud', hero).forEach(function (c, i) {
        loop(gsap.to(c, { xPercent: i % 2 ? -9 : 8, duration: rand(45, 70), repeat: -1, yoyo: true, ease: 'sine.inOut' }));
      });
      // light rays + sun glow breathe
      loop(gsap.to('.jh-rays', { rotation: 4, duration: 18, repeat: -1, yoyo: true, ease: 'sine.inOut' }));
      loop(gsap.to('.jh-sky__glow', { opacity: 0.82, duration: 5.5, repeat: -1, yoyo: true, ease: 'sine.inOut' }));

      // water surface
      var bands = $$('.jh-ripples__band', hero);
      if (bands[0]) loop(gsap.fromTo(bands[0], { xPercent: 0 }, { xPercent: -50, duration: 80, repeat: -1, ease: 'none' }));
      if (bands[1]) loop(gsap.fromTo(bands[1], { xPercent: 50 }, { xPercent: 0, duration: 120, repeat: -1, ease: 'none' }));
      var glints = $$('.jh-glitter i', hero);
      if (glints[0]) loop(gsap.to(glints[0], { opacity: 0.3, y: 2, duration: 1.1, repeat: -1, yoyo: true, ease: 'sine.inOut' }));
      if (glints[1]) loop(gsap.to(glints[1], { opacity: 1, y: -2, duration: 1.4, repeat: -1, yoyo: true, ease: 'sine.inOut' }));
      loop(gsap.to('.jh-glitter', { scaleX: 1.08, duration: 4, repeat: -1, yoyo: true, ease: 'sine.inOut' }));

      // mist
      loop(gsap.to('.jh-mist--far', { xPercent: 6, duration: 32, repeat: -1, yoyo: true, ease: 'sine.inOut' }));
      loop(gsap.to('.jh-mist--near', { xPercent: -7, duration: 26, repeat: -1, yoyo: true, ease: 'sine.inOut' }));

      // foliage moving in the river breeze
      loop(gsap.to('.jh-fg--left img', { rotation: 1.4, duration: 5.5, repeat: -1, yoyo: true, ease: 'sine.inOut', transformOrigin: '0% 100%' }));
      loop(gsap.to('.jh-fg--right img', { rotation: -1.2, duration: 6.6, repeat: -1, yoyo: true, ease: 'sine.inOut', transformOrigin: '100% 100%', delay: 0.8 }));
      loop(gsap.to('.jh-bank__front', { skewX: 1.2, duration: 4.8, repeat: -1, yoyo: true, ease: 'sine.inOut', transformOrigin: '50% 100%' }));
      loop(gsap.to('.jh-bank__img', { skewX: 0.35, duration: 7.5, repeat: -1, yoyo: true, ease: 'sine.inOut', transformOrigin: '50% 100%' }));

      // boats
      var main = $('.jh-boat--main', hero);
      var far = $('.jh-boat--far', hero);
      if (main) {
        // drifts right-to-left and slips behind the mangrove bank
        loop(gsap.fromTo(main, { xPercent: 380 }, { xPercent: -560, duration: 150, repeat: -1, ease: 'none' }).progress(0.4));
        var bob = $('.jh-boat__bob', main);
        loop(gsap.to(bob, { rotation: 0.9, duration: 2.7, repeat: -1, yoyo: true, ease: 'sine.inOut' }));
        loop(gsap.to(bob, { y: 2.5, duration: 3.4, repeat: -1, yoyo: true, ease: 'sine.inOut' }));
        var wakes = $$('.jh-wake i', main);
        if (wakes.length) {
          var w = gsap.timeline({ repeat: -1 });
          wakes.forEach(function (el, i) {
            w.fromTo(el, { scaleX: 0.15, scaleY: 0.4, opacity: 0.75 }, { scaleX: 1, scaleY: 1.3, opacity: 0, duration: 3.6, ease: 'sine.out' }, i * 1.2);
          });
          loop(w);
        }
      }
      if (far) {
        var fb = gsap.timeline({ repeat: -1 });
        fb.fromTo(far, { xPercent: -60 }, { xPercent: 640, duration: 220, ease: 'none' })
          .to(far, { opacity: 0, duration: 4 }, '-=4')
          .set(far, { xPercent: -260 })
          .to(far, { opacity: 0.85, duration: 6 });
        loop(fb.progress(0.05));
        loop(gsap.to($('.jh-boat__bob', far), { rotation: -1.2, duration: 2.2, repeat: -1, yoyo: true, ease: 'sine.inOut' }));
      }

      buildFish();
      buildMotes(14);

      // only animate while the hero is on screen
      ScrollTrigger.create({
        trigger: hero,
        start: 'top bottom',
        end: 'bottom top',
        onToggle: function (self) {
          heroVisible = self.isActive;
          loops.forEach(function (t) { heroVisible ? t.resume() : t.pause(); });
        }
      });
    }

    /* ---------------- fish ---------------- */
    function buildFish() {
      if (!fishLayer) return;
      var W = function () { return hero.clientWidth; };
      var H = function () { return hero.clientHeight; };

      // soft shadows gliding just under the surface
      [[0.8, 58, 26], [0.88, 44, 34], [0.93, 70, 30]].forEach(function (cfg, i) {
        var f = document.createElement('img');
        f.src = 'images/hero/fish.svg';
        f.alt = '';
        f.className = 'is-shadow';
        f.style.width = cfg[1] + 'px';
        fishLayer.appendChild(f);
        loop(gsap.fromTo(f,
          { x: function () { return W() + 80; }, y: function () { return H() * cfg[0]; } },
          { x: -120, duration: cfg[2], ease: 'none', repeat: -1, repeatRefresh: true, delay: i * 7 }));
        loop(gsap.to(f, { rotation: 4, duration: 1.6 + i * 0.3, repeat: -1, yoyo: true, ease: 'sine.inOut' }));
      });

      // occasional leap with splash rings
      var leaper = document.createElement('img');
      leaper.src = 'images/hero/fish.svg';
      leaper.alt = '';
      leaper.style.width = '40px';
      leaper.style.opacity = '0';
      fishLayer.appendChild(leaper);
      var rings = [0, 1].map(function () {
        var r = document.createElement('span');
        r.className = 'jh-splash';
        fishLayer.appendChild(r);
        return r;
      });

      function leap() {
        if (!heroVisible || document.hidden) { gsap.delayedCall(4, leap); return; }
        var w = hero.clientWidth, h = hero.clientHeight;
        var x = w * rand(0.38, 0.92);
        var y = h * rand(0.72, 0.86);
        var dist = rand(70, 110);
        var height = rand(48, 78);
        var size = rand(32, 46);
        gsap.set(leaper, { width: size, x: x, y: y, xPercent: -50, yPercent: -50, rotation: 38, opacity: 0 });
        var t = gsap.timeline({ onComplete: function () { gsap.delayedCall(rand(6, 11), leap); } });
        t.fromTo(rings[0], { x: x, y: y, scale: 0.2, opacity: 0.9 }, { scale: 1.7, opacity: 0, duration: 1.4, ease: 'power2.out' }, 0)
          .set(leaper, { opacity: 1 }, 0.02)
          .to(leaper, { x: x - dist, duration: 1.0, ease: 'none' }, 0.02)
          .to(leaper, { y: y - height, duration: 0.5, ease: 'power2.out' }, 0.02)
          .to(leaper, { y: y, duration: 0.5, ease: 'power2.in' }, 0.52)
          .to(leaper, { rotation: -42, duration: 1.0, ease: 'sine.inOut' }, 0.02)
          .set(leaper, { opacity: 0 }, 1.0)
          .fromTo(rings[1], { x: x - dist, y: y, scale: 0.2, opacity: 0.95 }, { scale: 2.1, opacity: 0, duration: 1.6, ease: 'power2.out' }, 1.0);
      }
      gsap.delayedCall(3.5, leap);
    }

    /* ---------------- light motes ---------------- */
    function buildMotes(n) {
      if (!motesLayer || window.innerWidth < 600) return;
      for (var i = 0; i < n; i++) {
        var m = document.createElement('span');
        m.className = 'jh-mote';
        m.style.left = rand(35, 92) + '%';
        m.style.top = rand(30, 72) + '%';
        motesLayer.appendChild(m);
        var d = rand(7, 13);
        var t = gsap.timeline({ repeat: -1, repeatRefresh: true, delay: rand(0, 8) });
        t.fromTo(m, { x: 0, y: 0, opacity: 0 }, { x: function () { return rand(-30, 30); }, y: function () { return rand(-120, -50); }, duration: d, ease: 'sine.inOut' }, 0)
          .to(m, { opacity: rand(0.45, 0.9), duration: d * 0.35, ease: 'sine.out' }, 0)
          .to(m, { opacity: 0, duration: d * 0.45, ease: 'sine.in' }, d * 0.55);
        loop(t);
      }
    }

    /* ---------------- scroll storytelling ---------------- */
    function buildScroll() {
      var mm = gsap.matchMedia();
      mm.add({ desk: '(min-width: 992px)', mob: '(max-width: 991px)' }, function (ctx) {
        var desk = ctx.conditions.desk;
        var vp = '63% 58%'; // vanishing point (sun on the horizon)

        gsap.set('.jh-sky', { transformOrigin: vp });
        gsap.set(['.jh-far', '.jh-mid'], { transformOrigin: '63% 100%' });
        gsap.set(['.jh-water', '.jh-ripples'], { transformOrigin: '63% 0%' });
        gsap.set(['.jh-boats', '.jh-bank', '.jh-fish'], { transformOrigin: vp });

        var tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: hero,
            start: 'top top',
            end: desk ? '+=85%' : 'bottom top',
            scrub: desk ? 1 : 0.6,
            pin: desk,
            pinSpacing: true, // body is a flex column, where ScrollTrigger would otherwise default to false
            anticipatePin: 1,
            invalidateOnRefresh: true
          }
        });

        // a slow forward dolly towards the river, foliage parting at the edges
        tl.to(content, { yPercent: -30, opacity: 0, duration: 0.55 }, 0)
          .to(cue, { opacity: 0, duration: 0.15 }, 0)
          .to('.jh-sky', { scale: 1.04 }, 0)
          .to('.jh-sun', { yPercent: 35 }, 0)
          .to('.jh-far', { scale: 1.06 }, 0)
          .to('.jh-mid', { scale: 1.12 }, 0)
          .to(['.jh-water', '.jh-ripples'], { scale: 1.1 }, 0)
          .to('.jh-boats', { scale: 1.2 }, 0)
          .to('.jh-bank', { scale: 1.32 }, 0)
          .to('.jh-fish', { scale: 1.25 }, 0)
          .to(tigerImg, { xPercent: 14 }, 0)
          .to('.jh-fg--left', { xPercent: -34, yPercent: 6, scale: 1.35 }, 0)
          .to('.jh-fg--right', { xPercent: 34, yPercent: 6, scale: 1.35 }, 0)
          .to('.jh-mist--near', { yPercent: -40, opacity: 0.95 }, 0)
          .to('.jh-shade', { opacity: desk ? 0.5 : 0.35 }, 0.25);

        return function () { /* matchMedia reverts automatically */ };
      });
    }

    /* ---------------- pointer parallax (desktop, fine pointer) ---------------- */
    function buildPointer() {
      if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
      var layers = [
        ['.jh-sky', 6], ['.jh-far', 10], ['.jh-mid', 16], ['.jh-boats', 22],
        ['.jh-bank', 28], ['.jh-fish', 26], ['.jh-fg--left', 46], ['.jh-fg--right', 46]
      ].map(function (l) {
        var el = $(l[0], hero);
        return el ? { x: gsap.quickTo(el, 'x', { duration: 1.4, ease: 'power3' }), y: gsap.quickTo(el, 'y', { duration: 1.4, ease: 'power3' }), d: l[1] } : null;
      }).filter(Boolean);

      hero.addEventListener('pointermove', function (e) {
        var r = hero.getBoundingClientRect();
        var nx = (e.clientX - r.left) / r.width - 0.5;
        var ny = (e.clientY - r.top) / r.height - 0.5;
        layers.forEach(function (l) { l.x(-nx * l.d); l.y(-ny * l.d * 0.35); });
      });
      hero.addEventListener('pointerleave', function () {
        layers.forEach(function (l) { l.x(0); l.y(0); });
      });
    }
  }

  /* ------------------------------------------------------------------ */
  /* Inner page banners                                                  */
  /* ------------------------------------------------------------------ */
  function initInnerBanner() {
    var banner = $('.inner-banner');
    if (!banner) return;
    var item = $('.banner-slider .item', banner);
    var h1 = $('.banner-content h1', banner);
    if (!item) return;

    if (reduceMotion) {
      if (h1) gsap.set(h1, { opacity: 1 });
      return;
    }

    var words = splitWords(h1);
    gsap.set(h1, { opacity: 1 });
    gsap.from(item, { scale: 1.12, duration: 2.6, ease: 'power2.out' });
    if (words.length) gsap.from(words, { yPercent: 115, duration: 1.4, stagger: 0.12, ease: 'power4.out', delay: 0.25 });

    gsap.to(item, {
      yPercent: 16,
      ease: 'none',
      scrollTrigger: { trigger: banner, start: 'top top', end: 'bottom top', scrub: true }
    });
  }

  /* ------------------------------------------------------------------ */
  /* Scroll reveals for existing sections                                */
  /* ------------------------------------------------------------------ */
  function initReveals() {
    if (reduceMotion) return;

    // headings & section intros
    $$('.heading, .inner-heading, .room-hed .view_btn, .bnqet-para, .about-slider').forEach(function (el) {
      if (el.closest('#jjj-hero') || el.closest('.slick-slider')) return;
      gsap.from(el, {
        y: 40,
        opacity: 0,
        duration: 1.2,
        ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true }
      });
    });

    // repeated items reveal in staggered batches
    var selector = [
      '.acti-fig', '.bus-card', '.room-sec .room_dtls', '.root-details', '.ahar-im',
      '.banquet-section .rooms-lists li', '.guest-info .rooms-lists li',
      '.room_row', '.check-service', '.inner-room .rooms-lists li', '.room-details-lists li',
      '.activity-wrapper', '.enq_form', '.contact-about', '.contact-info-dtlls',
      '.footer .col-lg-3', '.foot-bottom', '.content_page'
    ].join(',');

    var items = $$(selector).filter(function (el) {
      if (el.closest('#jjj-hero') || el.closest('.slick-slider') || el.closest('.owl-carousel')) return false;
      // skip elements whose ancestor is already animated, to avoid double fades
      var p = el.parentElement;
      while (p) {
        if (p.matches && p.matches(selector)) return false;
        p = p.parentElement;
      }
      return true;
    });

    if (items.length) {
      gsap.set(items, { opacity: 0, y: 46 });
      ScrollTrigger.batch(items, {
        start: 'top 92%',
        once: true,
        onEnter: function (batch) {
          gsap.to(batch, { opacity: 1, y: 0, duration: 1.1, stagger: 0.09, ease: 'power3.out', overwrite: true });
        }
      });

      // safety net: never leave something hidden that is already in view
      window.addEventListener('load', function () {
        setTimeout(function () {
          items.forEach(function (el) {
            var r = el.getBoundingClientRect();
            if (r.top < window.innerHeight && gsap.getProperty(el, 'opacity') < 0.05) {
              gsap.to(el, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' });
            }
          });
        }, 1200);
      });
    }

    // gentle depth inside mosaic photos (desktop only)
    gsap.matchMedia().add('(min-width: 768px)', function () {
      $$('.acti-fig figure').forEach(function (fig) {
        var img = $('img', fig);
        if (!img) return;
        gsap.fromTo(img, { yPercent: -5, scale: 1.13 }, {
          yPercent: 5,
          ease: 'none',
          scrollTrigger: { trigger: fig, start: 'top bottom', end: 'bottom top', scrub: true }
        });
      });
    });
  }

  /* ------------------------------------------------------------------ */
  /* Keep ScrollTrigger in sync with lazy images, sliders and fonts      */
  /* ------------------------------------------------------------------ */
  function initRefreshHooks() {
    var timer;
    function refreshSoon() {
      clearTimeout(timer);
      timer = setTimeout(function () { ScrollTrigger.refresh(); }, 250);
    }
    window.addEventListener('load', refreshSoon);
    document.addEventListener('load', function (e) {
      if (e.target && e.target.tagName === 'IMG') refreshSoon();
    }, true);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(refreshSoon);
  }
})();
