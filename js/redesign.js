/* =====================================================================
   Jhore Jole Jongole — redesign animations (Phase 1: home page banner)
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

  var hero = $('#jjj-hero');
  if (!hero) return; // only the home page banner is redesigned for now

  if (!gsap || !ScrollTrigger) {
    root.classList.remove('js');
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  // If the page stalls (third-party scripts while loading), resume the motion
  // gently instead of jumping ahead.
  gsap.ticker.lagSmoothing(45, 33);

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var rand = gsap.utils.random;

  initHero(hero);
  initRefreshHooks();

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

  // Hero images decoded + web fonts ready (so the title is revealed in its final font,
  // without a reflow half-way through the animation). Capped by a timeout.
  function waitForImages(scope, timeout) {
    var imgs = $$('img', scope);
    var jobs = imgs.map(function (img) {
      if (img.complete && img.naturalWidth) return img.decode ? img.decode().catch(function () {}) : Promise.resolve();
      if (img.decode) return img.decode().catch(function () {});
      return new Promise(function (res) { img.addEventListener('load', res); img.addEventListener('error', res); });
    });
    jobs.push(webFonts(scope));
    return Promise.race([
      Promise.all(jobs),
      new Promise(function (res) { setTimeout(res, timeout); })
    ]);
  }

  // The banner's own fonts actually loaded. The Google Fonts stylesheets load without
  // blocking the page, so document.fonts.ready alone can resolve before they are even
  // read (nothing pending yet): first wait for those stylesheets, then load the exact
  // faces the title and the lines around it use.
  function webFonts(scope) {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    var links = $$('link[href*="fonts.googleapis.com/css2"]').filter(function (l) { return l.rel === 'preload' || l.rel === 'stylesheet'; });
    return new Promise(function (res) {
      var n = 0;
      (function check() {
        var ready = links.every(function (l) { return l.rel === 'stylesheet' && l.sheet; });
        if (ready || n++ > 600) res(); else requestAnimationFrame(check);
      })();
    }).then(function () {
      var loads = $$('h1, .banner-spn, .follow-us h4, .follow-span', scope).map(function (el) {
        var cs = getComputedStyle(el);
        return document.fonts.load(cs.fontStyle + ' ' + cs.fontWeight + ' 1em ' + cs.fontFamily, el.textContent.trim().slice(0, 40) || 'A').catch(function () {});
      });
      return Promise.all(loads);
    }).then(function () { return document.fonts.ready; }).catch(function () {});
  }

  // Resolve after n rendered frames. While the scene is still invisible (opacity .001)
  // these frames carry its first rasterisation, so the intro then starts on a warm GPU.
  function afterFrames(n) {
    return new Promise(function (res) {
      (function step() { if (n-- <= 0) { res(); return; } requestAnimationFrame(step); })();
    });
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
    var win = $('.jh-window', hero);
    var tiger = $('.jh-tiger', hero);
    var tigerImg = $('.jh-tiger__img', hero);

    if (reduceMotion) {
      gsap.set([scene, spn, follow, cue, tiger, h1, win, '.jh-cta'], { opacity: 1 });
      /* the still loader stays until the pictures and fonts are in, so the banner
         is never seen half drawn or in a stand-in font */
      if (window.jjjLoaderClose) waitForImages(hero, 12000).then(window.jjjLoaderClose);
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
    /* Read the transforms of elements about to be animated all in one go, before
       any of them is written. GSAP keeps what it read, so starting each tween no
       longer makes the browser recalculate the whole page's styles mid-animation
       (dozens of those made the intro stutter). Nothing visible changes. */
    function prime(list) {
      for (var i = 0; i < list.length; i++) if (list[i]) gsap.getProperty(list[i], 'x');
    }

    // Hide the words before the first paint of the intro
    gsap.set(words, { yPercent: 115 });
    gsap.set(h1, { opacity: 1 });   /* hidden by CSS until the words are under their masks */

    /* behind the loader the banner waits for its pictures (up to 12s on a slow
       connection) so it never opens half drawn; without the loader, 2.2s as before */
    waitForImages(hero, window.jjjLoaderClose ? 12000 : 2200).then(function () {
      /* the homepage loader lifts first; the intro starts as its curtain goes up */
      if (window.jjjLoaderClose) { window.jjjLoaderClose(); return window.jjjLoader.then(function () { return afterFrames(3); }); }
      return afterFrames(3);
    }).then(function () {
      prime($$('[class*="jh-"]', hero).concat(words));
      intro();
      buildScroll();
      buildPointer();
    });

    /* ---------------- intro ---------------- */
    function intro() {
      var tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      tl.fromTo(scene, { opacity: 0.001 }, { opacity: 1, duration: 1.8, ease: 'power2.out' }, 0)
        .from('.jh-sun', { y: 90, duration: 3.6, ease: 'power2.out' }, 0)
        .from('.jh-sky__glow', { opacity: 0, duration: 3, ease: 'power1.out' }, 0.2)
        .from('.jh-far .jh-tl', { yPercent: 16, duration: 2.6 }, 0.15)
        .from('.jh-mid .jh-tl', { yPercent: 12, duration: 2.8 }, 0.2)
        .from('.jh-bank__inner', { xPercent: -9, duration: 3 }, 0.25)
        .from('.jh-fg--left img', { xPercent: -28, yPercent: 8, duration: 3, ease: 'power4.out' }, 0.3)
        .from('.jh-fg--right img', { xPercent: 28, yPercent: 8, duration: 3, ease: 'power4.out' }, 0.3)
        .from(['.jh-boats', '.jh-ships'], { opacity: 0, duration: 2.4, ease: 'power1.out' }, 0.9)
        .fromTo(spn, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 1.6, ease: 'power2.out' }, 0.8)
        .to(words, { yPercent: 0, duration: 1.6, stagger: 0.14, ease: 'power4.out' }, 1.0)
        .fromTo(follow, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 1.3, ease: 'power2.out' }, 1.75)
        .fromTo('.jh-cta', { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 1.2, ease: 'power2.out' }, 2.05)
        .fromTo(win, { opacity: 0, y: 46 }, { opacity: 1, y: 0, duration: 1.8, ease: 'power3.out' }, 1.3)
        .add(function () { hero.dispatchEvent(new CustomEvent('jjj:hero-in')); }, 2.4)
        .fromTo(cue, { opacity: 0 }, { opacity: 1, duration: 1.2 }, 2.6)
        .add(startTiger, 1.2)
        .add(startAmbient, 0.5);
    }

    /* ---------------- tiger: walks out of the forest ---------------- */
    // ground line of the near bank, in its 1200 x 560 artwork units (same curve as bank-left.svg)
    function groundAt(x) {
      if (x < 600) return 372 + (x / 600) * 98;
      if (x < 980) return 470 + ((x - 600) / 380) * 8;
      return 478 + Math.pow((x - 980) / 200, 1.4) * 70;
    }

    // The tiger SVG is inlined so GSAP can move its legs, head and tail.
    function startTiger() {
      if (!tiger || !tigerImg || !window.fetch) { gsap.to(tiger, { opacity: 1, duration: 2 }); return; }
      fetch(tigerImg.getAttribute('src')).then(function (r) { return r.text(); }).then(function (txt) {
        var box = document.createElement('div');
        box.innerHTML = txt.trim();
        var svg = box.querySelector('svg');
        if (!svg || !svg.querySelector('.tg-leg')) throw new Error('rig missing');
        svg.setAttribute('class', 'jh-tiger__img tg');
        svg.setAttribute('aria-hidden', 'true');
        svg.setAttribute('focusable', 'false');
        tigerImg.parentNode.replaceChild(svg, tigerImg);
        runTiger(svg);
      }).catch(function () {
        gsap.to(tiger, { opacity: 1, duration: 2 }); // still picture as a fallback
      });
    }

    function runTiger(svg) {
      var turn = $('.jh-tiger__turn', hero);
      var nums = function (el) { return el.getAttribute('data-o').split(' ').map(Number); };
      var legs = $$('.tg-leg', svg).map(function (g) {
        var cls = g.getAttribute('class');
        var hind = cls.indexOf('--hind') > -1, far = cls.indexOf('--far') > -1;
        var low = g.querySelector('.tg-lower');
        // lateral-sequence walk: near hind, near fore, far hind, far fore
        return { g: g, o: nums(g), low: low, lo: nums(low), hind: hind, phase: (hind ? 0 : 0.25) + (far ? 0.5 : 0) };
      });
      var body = $('.tg-body', svg), head = $('.tg-head', svg), tail = $('.tg-tail', svg);
      var ho = nums(head), to = nums(tail);

      var START = -88;      // hidden in the undergrowth (xPercent of its own width)
      var SPEED = 9.5;      // xPercent per second at full stride: matches the stride, so paws don't slide
      var PERIOD = 1.15;    // seconds per stride
      var st = { t: 0, amp: 0, dir: 1, pos: START, look: 0, tail: 0 };

      function upper(p) { return p < 0.62 ? -18 + 34 * (p / 0.62) : 16 - 34 * (1 - Math.cos(Math.PI * (p - 0.62) / 0.38)) / 2; }
      function lower(p, hind) { return p < 0.62 ? 0 : (hind ? 30 : 40) * Math.sin(Math.PI * (p - 0.62) / 0.38); }
      function rot(a, o) { return 'rotate(' + a.toFixed(2) + ' ' + o[0] + ' ' + o[1] + ')'; }

      function frame(time, deltaTime) {
        if (!heroVisible) return;
        var d = Math.min(deltaTime, 50) / 1000;
        st.t = (st.t + (d / PERIOD) * Math.min(1, 0.25 + st.amp)) % 1;
        st.pos += st.dir * SPEED * st.amp * d;
        legs.forEach(function (l) {
          var p = (st.t + l.phase) % 1;
          l.g.setAttribute('transform', rot(upper(p) * st.amp, l.o));
          l.low.setAttribute('transform', rot(lower(p, l.hind) * st.amp, l.lo));
        });
        var bob = Math.cos(st.t * Math.PI * 4) * 1.3 * st.amp;
        body.setAttribute('transform', 'translate(0 ' + bob.toFixed(2) + ')');
        head.setAttribute('transform', 'translate(0 ' + (Math.sin(st.t * Math.PI * 4 + 0.6) * 1.5 * st.amp + bob * 0.4).toFixed(2) + ') ' + rot(st.look, ho));
        tail.setAttribute('transform', 'translate(0 ' + bob.toFixed(2) + ') ' + rot(st.tail + Math.sin(st.t * Math.PI * 2) * 5 * st.amp, to));

        // keep the paws on the sloping mud and lean with it; fade in out of the shade
        var cx = 700 + st.pos * 4.2;            // its centre in bank units (width = 35% of 1200)
        var g = groundAt(cx);
        var slope = Math.atan2(groundAt(cx + 20) - g, 20) * 57.3;
        gsap.set(tiger, { xPercent: st.pos, yPercent: (g - groundAt(700)) / 2.1, rotation: slope * 0.6, opacity: Math.max(0, Math.min(1, (st.pos - START) / 26)) });
      }
      gsap.ticker.add(frame);

      // full-stride time so that ramp-up + cruise + ramp-down covers the whole path
      var cruise = (-START - SPEED * 0.6 - SPEED * 0.7) / SPEED;
      function walk(tl, dir) {
        tl.set(st, { dir: dir })
          .to(st, { amp: 1, duration: 1.2, ease: 'sine.inOut' })
          .to(st, { amp: 0, duration: 1.4, ease: 'sine.inOut' }, '+=' + cruise.toFixed(2));
      }
      // steps out of the forest once, then stays on the bank watching the river
      var tl = gsap.timeline({ onComplete: watch });
      tl.set(st, { pos: START, amp: 0 }).set(turn, { scaleX: 1 });
      walk(tl, 1);
      tl.to(st, { look: -5, duration: 1.6, ease: 'sine.inOut' }, '+=0.4')  // lifts its head, scents the air
        .to(st, { tail: 9, duration: 1.1, ease: 'sine.inOut' }, '<0.3')
        .to(st, { tail: -3, duration: 1.4, ease: 'sine.inOut' });

      // while it stands there: slow looks up and down the river, lazy tail swishes
      function watch() {
        var w = gsap.timeline({ onComplete: watch });
        w.to(st, { look: rand(-6, 6), duration: rand(1.8, 2.8), ease: 'sine.inOut' }, '+=' + rand(1.2, 3).toFixed(2))
          .to(st, { tail: rand(5, 10), duration: rand(1, 1.4), ease: 'sine.inOut' }, '<' + rand(0.2, 0.8).toFixed(2))
          .to(st, { tail: rand(-4, 0), duration: rand(1.2, 1.8), ease: 'sine.inOut' });
      }
    }

    /* ---------------- ambient life ---------------- */
    function startAmbient() {
      prime($$('[class*="jh-"]', hero));
      // clouds drift
      $$('.jh-cloud', hero).forEach(function (c, i) {
        loop(gsap.to(c, { xPercent: i % 2 ? -9 : 8, duration: rand(45, 70), repeat: -1, yoyo: true, ease: 'sine.inOut' }));
      });
      // light rays + sun glow breathe (opacity only: composited, no repaint)
      loop(gsap.to('.jh-rays', { opacity: 0.32, duration: 7, repeat: -1, yoyo: true, ease: 'sine.inOut' }));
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

      /* the ship, croc, birds, fish and motes are each built in a task of their own,
         a frame or two apart, instead of all in one long frame early in the intro;
         each one's elements are read (prime) before its first tweens start */
      /* phones: no birds or jumping fish (the ship, croc, boats, tiger, water and
         the whole intro stay), so the banner opens smoothly on slower phones */
      var phone = window.matchMedia('(max-width: 767.98px)').matches;
      /* calmer banner (2026-12-09): no crocodile, fish or light motes, one flock of
         birds; the resort window (js/hero.js) is the focus now */
      var parts = phone ? [buildShip] : [buildShip, buildBirds];
      (function nextPart() {
        var part = parts.shift();
        if (!part) return;
        part();
        prime($$('[class*="jh-"]', hero));
        setTimeout(nextPart, 40);
      })();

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

    /* ---------------- distant ship + funnel smoke ---------------- */
    function buildShip() {
      var ship = $('.jh-ship', hero);
      if (!ship) return;
      var W = function () { return hero.clientWidth; };
      var sw = function () { return ship.offsetWidth || 80; };

      // Crosses the open water in front of the setting sun (CSS left: 60%), from behind
      // the right-hand island to behind the left-hand one; fades at both ends, then repeats.
      var run = 90;
      var voyage = gsap.timeline({ repeat: -1, repeatRefresh: true });
      voyage.fromTo(ship, { x: function () { return W() * 0.17; } },
        { x: function () { return -W() * 0.15 - sw() * 0.6; }, duration: run, ease: 'none' }, 0)
        .fromTo(ship, { opacity: 0 }, { opacity: 1, duration: 7, ease: 'sine.inOut' }, 0)
        .to(ship, { opacity: 0, duration: 7, ease: 'sine.inOut' }, run - 7);
      loop(voyage.progress(0.36));

      // gentle swell
      var bob = $('.jh-ship__bob', ship);
      loop(gsap.to(bob, { y: 0.7, rotation: 0.3, duration: 3.4, repeat: -1, yoyo: true, ease: 'sine.inOut' }));

      // smoke: puffs rise from the funnel, swell and drift back on the breeze as they thin out
      // (overlapping puffs make one continuous plume: it climbs first, then bends back)
      var puffs = $$('.jh-smoke i', ship);
      var life = 6.6;
      puffs.forEach(function (p, i) {
        var t = gsap.timeline({ repeat: -1, repeatRefresh: true, delay: (i * life) / puffs.length });
        t.fromTo(p, { xPercent: -50, yPercent: -70, x: 0, y: 0, scale: 0.55, rotation: 0 },
          { y: function () { return -sw() * rand(0.4, 0.52); }, scale: function () { return rand(3, 3.6); }, rotation: function () { return rand(-30, 30); }, duration: life, ease: 'power1.out' }, 0)
          .to(p, { x: function () { return sw() * rand(0.6, 0.78); }, duration: life, ease: 'power2.in' }, 0)
          .fromTo(p, { opacity: 0 }, { opacity: 0.8, duration: life * 0.08, ease: 'sine.out' }, 0)
          .to(p, { opacity: 0, duration: life * 0.7, ease: 'sine.in' }, life * 0.3);
        loop(t);
      });
    }

    /* ---------------- crocodile swimming across the river ---------------- */
    function buildCroc() {
      var croc = $('.jh-croc', hero);
      if (!croc) return;
      var dir = $('.jh-croc__dir', croc);
      var wakes = $$('.jh-croc__wake i', croc);
      var leftward = true;

      // surfaces on one side, glides across with only eyes and back ridge showing, dives
      function swim(first) {
        if (!heroVisible || document.hidden) { gsap.delayedCall(4, function () { swim(first); }); return; }
        var W = hero.clientWidth, cw = croc.offsetWidth || 220;
        var a = W * 0.97, b = W * 0.1 - cw;
        gsap.set(dir, { scaleX: leftward ? -1 : 1 });
        var dur = rand(58, 72);
        var t = gsap.timeline({ onComplete: function () { leftward = !leftward; gsap.delayedCall(rand(6, 12), swim); } });
        t.fromTo(croc, { x: leftward ? a : b, y: 5 }, { x: leftward ? b : a, duration: dur, ease: 'none' }, 0)
          .to(croc, { opacity: 1, y: 0, duration: 4, ease: 'sine.out' }, 0)
          .to(croc, { opacity: 0, y: 5, duration: 4, ease: 'sine.in' }, dur - 4);
        if (first) t.progress(0.3);
      }
      swim(true);

      // body sways a little as the tail sweeps under water
      loop(gsap.to(dir, { rotation: 0.7, duration: 1.9, repeat: -1, yoyo: true, ease: 'sine.inOut' }));
      wakes.forEach(function (w, i) {
        loop(gsap.timeline({ repeat: -1, delay: i * 1.1 })
          .fromTo(w, { scaleX: 0.12, scaleY: i % 2 ? -0.3 : 0.3, opacity: 0.75 },
            { scaleX: 1, scaleY: i % 2 ? -1 : 1, opacity: 0, duration: 3.3, ease: 'sine.out' }));
      });
    }

    /* ---------------- birds crossing the sky ---------------- */
    function buildBirds() {
      var layer = $('.jh-birds', hero);
      if (!layer) return;
      var SHAPE = '<span class="jh-bird__w"><svg viewBox="0 0 40 16" aria-hidden="true" focusable="false"><path d="M0,8.5C5,3 11,1.8 17,6.4L20,8.6L23,6.4C29,1.8 35,3 40,8.5C34.5,5.6 28.5,6 23.5,10.2L20,12.2L16.5,10.2C11.5,6 5.5,5.6 0,8.5Z"/></svg></span>';

      function flock(n, firstDelay, scale) {
        var f = document.createElement('div');
        f.className = 'jh-flock';
        layer.appendChild(f);
        var birds = [];
        for (var k = 0; k < n; k++) {
          var nb = document.createElement('div');
          nb.className = 'jh-bird';
          nb.innerHTML = SHAPE;
          f.appendChild(nb);
          birds.push(nb);
        }
        /* all the birds read in one go before any is moved (see prime) */
        prime([f].concat(birds, birds.map(function (x) { return x.firstChild; })));
        for (var i = 0; i < n; i++) {
          var b = birds[i];
          // loose V: the leader in front, the others trailing on both sides
          var rank = Math.ceil(i / 2), side = i % 2 ? 1 : -1;
          gsap.set(b, { x: -rank * 27 * scale + rand(-5, 5), y: side * rank * 10 * scale + rand(-4, 4), scale: scale * rand(0.82, 1.12) });
          var wing = b.firstChild;
          var flaps = 2 * Math.round(rand(3, 6));
          var fl = gsap.timeline({ repeat: -1, delay: rand(0, 0.6) });
          fl.to(wing, { scaleY: -0.5, duration: rand(0.19, 0.24), ease: 'sine.inOut', repeat: flaps - 1, yoyo: true })
            .to(wing, { scaleY: 0.85, duration: 0.3, ease: 'sine.out' })
            .to({}, { duration: rand(0.6, 1.5) });            // glide
          loop(fl);
          loop(gsap.to(b, { y: '+=' + rand(3, 7), duration: rand(1.6, 2.6), repeat: -1, yoyo: true, ease: 'sine.inOut' }));
        }
        function fly() {
          if (!heroVisible || document.hidden) { gsap.delayedCall(5, fly); return; }
          var W = hero.clientWidth, H = hero.clientHeight;
          var ltr = Math.random() < 0.6;
          var y0 = H * rand(0.37, 0.47);
          gsap.set(f, { scaleX: ltr ? 1 : -1 });
          gsap.fromTo(f, { x: ltr ? -140 : W + 140, y: y0 }, {
            x: ltr ? W + 180 : -180, y: y0 + H * rand(-0.07, 0.02), duration: rand(26, 34), ease: 'none',
            onComplete: function () { gsap.delayedCall(rand(8, 18), fly); }
          });
        }
        gsap.delayedCall(firstDelay, fly);
      }
      flock(6, 4, 1);
    }

    /* ---------------- fish ---------------- */
    function buildFish() {
      if (!fishLayer) return;
      /* the banner's size, read once (and again on resize) instead of at every
         pass of a fish, which made the browser lay the page out mid-animation */
      var hw = hero.clientWidth, hh = hero.clientHeight;
      window.addEventListener('resize', function () { hw = hero.clientWidth; hh = hero.clientHeight; });
      var W = function () { return hw; };
      var H = function () { return hh; };

      // soft shadows gliding just under the surface
      var FISH = [[0.8, 58, 26], [0.88, 44, 34], [0.93, 70, 30]];
      var shadows = FISH.map(function (cfg) {
        var s = document.createElement('img');
        s.src = 'images/hero/fish.svg';
        s.alt = '';
        s.className = 'is-shadow';
        s.style.width = cfg[1] + 'px';
        fishLayer.appendChild(s);
        return s;
      });
      prime(shadows);           /* read together before any of them moves */
      FISH.forEach(function (cfg, i) {
        var f = shadows[i];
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
      prime([leaper].concat(rings));

      function leap() {
        if (!heroVisible || document.hidden) { gsap.delayedCall(4, leap); return; }
        var w = hw, h = hh;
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
      var motes = [];
      for (var k = 0; k < n; k++) {
        var nm = document.createElement('span');
        nm.className = 'jh-mote';
        nm.style.left = rand(35, 92) + '%';
        nm.style.top = rand(30, 72) + '%';
        motesLayer.appendChild(nm);
        motes.push(nm);
      }
      prime(motes);
      for (var i = 0; i < n; i++) {
        var m = motes[i];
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
        gsap.set(['.jh-ships', '.jh-birds', '.jh-boats', '.jh-bank'], { transformOrigin: vp });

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
          .to('.jh-ships', { scale: 1.08 }, 0)
          .to('.jh-mid', { scale: 1.12 }, 0)
          .to(['.jh-water', '.jh-ripples'], { scale: 1.1 }, 0)
          .to('.jh-boats', { scale: 1.2 }, 0)
          .to('.jh-bank', { scale: 1.32 }, 0)
          .to('.jh-birds', { scale: 1.06 }, 0)
          .to('.jh-fg--left', { xPercent: -34, yPercent: 6, scale: 1.35 }, 0)
          .to('.jh-fg--right', { xPercent: 34, yPercent: 6, scale: 1.35 }, 0)
          .to('.jh-mist--near', { yPercent: -40, opacity: 0.95 }, 0)
          .fromTo(win, { opacity: 1, y: 0 }, { opacity: 0, y: -50, duration: 0.5, immediateRender: false }, 0.01)
          .to('.jh-shade', { opacity: desk ? 0.5 : 0.35 }, 0.25);

        return function () { /* matchMedia reverts automatically */ };
      });
    }

    /* ---------------- pointer parallax (desktop, fine pointer) ---------------- */
    function buildPointer() {
      if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
      var layers = [
        ['.jh-sky', 6], ['.jh-birds', 9], ['.jh-far', 10], ['.jh-ships', 13], ['.jh-mid', 16], ['.jh-boats', 22],
        ['.jh-bank', 28], ['.jh-fg--left', 46], ['.jh-fg--right', 46]
      ].map(function (l) {
        var el = $(l[0], hero);
        return el ? { x: gsap.quickTo(el, 'x', { duration: 1.4, ease: 'power3' }), y: gsap.quickTo(el, 'y', { duration: 1.4, ease: 'power3' }), d: l[1] } : null;
      }).filter(Boolean);

      // window size instead of getBoundingClientRect(): no forced layout on every mouse move
      var vw = window.innerWidth, vh = window.innerHeight;
      window.addEventListener('resize', function () { vw = window.innerWidth; vh = window.innerHeight; });
      hero.addEventListener('pointermove', function (e) {
        var nx = e.clientX / vw - 0.5;
        var ny = e.clientY / vh - 0.5;
        layers.forEach(function (l) { l.x(-nx * l.d); l.y(-ny * l.d * 0.35); });
      });
      hero.addEventListener('pointerleave', function () {
        layers.forEach(function (l) { l.x(0); l.y(0); });
      });
    }
  }

  /* ------------------------------------------------------------------ */
  /* Keep ScrollTrigger in sync with late layout changes                 */
  /* ------------------------------------------------------------------ */
  // Only the banner (at the very top) is animated for now, so nothing loading below it
  // can move its trigger: refresh once after fonts and once after the full page load,
  // not on every lazy image (each refresh re-measures the page and can stutter a scroll).
  function initRefreshHooks() {
    var timer;
    function refreshSoon() {
      clearTimeout(timer);
      timer = setTimeout(function () { ScrollTrigger.refresh(); }, 250);
    }
    window.addEventListener('load', refreshSoon);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(refreshSoon);
  }
})();
