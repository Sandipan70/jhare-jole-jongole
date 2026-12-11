/* =====================================================================
   Jhore Jole Jongole — Homepage sections (after the hero):
   section-wise animation and moving graphics.

   Each section has its own builder: it adds decorative graphics that
   belong to its subject (all aria-hidden, no text content), its own
   heading treatment and its own scroll timeline.
   - Uses the page's single GSAP + ScrollTrigger (footer.php).
   - Never touches the hero (.jjj-hero) or its triggers; every trigger
     here has refreshPriority -1 so it is measured after the hero's pin.
   - Loops run only while their section is on screen.
   - prefers-reduced-motion: graphics stay still, nothing animates.
   ===================================================================== */
(function () {
  'use strict';

  /* the homepage sections, with GSAP. The inner pages get only the footer (the
     same night road, lamps, car and fireflies as the homepage); without GSAP the
     page renders normally */
  var FOOTER_ONLY = !document.querySelector('.hp-sec');
  if (!window.gsap || !window.ScrollTrigger || (FOOTER_ONLY && !document.querySelector('.footer'))) {
    document.documentElement.classList.remove('hp-wait');
    return;
  }
  if (FOOTER_ONLY) document.documentElement.classList.remove('hp-wait');

  var gsap = window.gsap, ST = window.ScrollTrigger;
  gsap.registerPlugin(ST);


  var PRIO = -1;
  var REDUCE = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var SMALL = window.matchMedia('(max-width: 767.98px)').matches;
  var DESK = window.matchMedia('(min-width: 992px)').matches;
  var SVGNS = 'http://www.w3.org/2000/svg';

  /* ------------------------------------------------------------------
     Small helpers
     ------------------------------------------------------------------ */
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function rand(a, b) { return a + Math.random() * (b - a); }
  function f1(v) { return Math.round(v * 10) / 10; }
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html) e.innerHTML = html;
    return e;
  }
  /* a decorative layer behind a section's content */
  function layer(host, name, html) {
    var d = el('div', 'hp-fx hp-fx--' + name, html);
    d.setAttribute('aria-hidden', 'true');
    host.insertBefore(d, host.firstChild);
    return d;
  }
  function deco(e) { e.setAttribute('aria-hidden', 'true'); return e; }
  /* an entrance that plays once when its block comes into view. It also plays
     when the page starts (or jumps) below the block, e.g. a refresh near the
     footer: otherwise the block would wait, hidden, in its start state. */
  function trig(trigger, start) {
    return { trigger: trigger, start: start || 'top 82%', refreshPriority: PRIO, toggleActions: 'play play none none' };
  }
  function scrub(trigger, s) {
    return { trigger: trigger, start: 'top bottom', end: 'bottom top', scrub: s || true, refreshPriority: PRIO };
  }

  /* loops of a section: paused until the section is on screen */
  function Loops() { this.list = []; this.live = false; }
  Loops.prototype.add = function (t) { this.list.push(t); if (!this.live) t.pause(); return t; };
  Loops.prototype.set = function (on) {
    this.live = on;
    this.list.forEach(function (t) { if (on) t.resume(); else t.pause(); });
  };
  function liveZone(host, loops, extra, zoneEl) {
    host.style.setProperty('--hp-ps', 'paused');
    ST.create({
      /* measured after every pin (PRIO), so a pinned section's extra scroll counts as on screen */
      trigger: zoneEl || host, start: 'top bottom', end: 'bottom top', refreshPriority: PRIO - 1,
      onToggle: function (s) {
        host.classList.toggle('hp-live', s.isActive);
        host.style.setProperty('--hp-ps', s.isActive ? 'running' : 'paused');
        if (loops) loops.set(s.isActive);
        if (extra) extra(s.isActive);
      }
    });
  }

  /* split a heading's text into words (and optionally letters), keeping its inner spans */
  function splitWords(h) {
    var words = [];
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          if (!n.textContent.trim()) return;
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            var o = el('span', 'hp-w'), i = el('span', 'hp-wi');
            i.textContent = part;
            o.appendChild(i);
            frag.appendChild(o);
            words.push(i);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1 && n.tagName !== 'IMG') {
          walk(n);
        }
      });
    })(h);
    return words;
  }
  function splitChars(h) {
    var label = h.textContent.replace(/\s+/g, ' ').trim();
    var chars = [];
    splitWords(h).forEach(function (w) {
      var t = w.textContent;
      w.textContent = '';
      for (var i = 0; i < t.length; i++) {
        var c = el('span', 'hp-c');
        c.textContent = t[i];
        w.appendChild(c);
        chars.push(c);
      }
      w.parentNode.setAttribute('aria-hidden', 'true');
    });
    h.setAttribute('aria-label', label);
    return chars;
  }

  /* the brush-stroke line image next to a heading draws itself */
  function drawLine(tl, h, at) {
    var line = h && h.querySelector('img.line-img');
    if (line) tl.fromTo(line, { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: 'power2.inOut', clearProps: 'clipPath' }, at);
  }

  /* ------------------------------------------------------------------
     Shared graphics
     ------------------------------------------------------------------ */
  var BIRD = '<span><svg viewBox="0 0 40 16"><path d="M0,8.5C5,3 11,1.8 17,6.4L20,8.6L23,6.4C29,1.8 35,3 40,8.5C34.5,5.6 28.5,6 23.5,10.2L20,12.2L16.5,10.2C11.5,6 5.5,5.6 0,8.5Z"/></svg></span>';

  /* a loose flock crossing a box now and then. The wingbeats and the crossing are
     CSS animations (they run on the compositor, no work on the page each frame);
     the ends of the crossing come from the box's size */
  function flock(box, loops, n, size, yr, dur, delay) {
    var f = el('div', 'hp-flock');
    box.appendChild(f);
    for (var i = 0; i < n; i++) {
      var b = el('span', 'hp-bird', BIRD);
      b.style.width = size + 'px';
      f.appendChild(b);
      var rank = Math.ceil(i / 2), side = i % 2 ? 1 : -1;
      gsap.set(b, { x: -rank * size * 1.5 + rand(-4, 4), y: side * rank * size * 0.55 + rand(-3, 3), scale: rand(0.8, 1.1) });
      b.firstChild.style.setProperty('--fl', f1(rand(2.3, 2.9)) + 's');
      b.firstChild.style.setProperty('--fld', f1(-rand(0, 2.5)) + 's');
    }
    /* 80% of a cycle crossing, the rest out of sight (keyframes in home-fx.css) */
    var yAt = rand(yr[0], yr[1]), drift = rand(-20, 12);
    f.style.setProperty('--ft', f1(rand(dur[0], dur[1]) / 0.8) + 's');
    f.style.setProperty('--fdl', f1(delay || 0) + 's');
    var place = function () {
      var y0 = Math.round(box.clientHeight * yAt);
      f.style.setProperty('--fx1', (box.clientWidth + 160) + 'px');
      f.style.setProperty('--fy0', y0 + 'px');
      f.style.setProperty('--fy1', Math.round(y0 + drift) + 'px');
    };
    place();
    var rz = 0;
    window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(place, 250); });
  }

  /* flowing line set (river current, reviews, footer): two identical 1440-wide
     tiles side by side drift sideways on the compositor, no repainting */
  function flowLines(color, count, height, seedAmp, dur) {
    var dashes = ['160 40 60 40', '220 80', '90 30 30 50', '300 100 100 100', '120 30 20 30'];
    var paths = '';
    for (var i = 0; i < count; i++) {
      var y = height * (0.2 + 0.65 * i / Math.max(1, count - 1));
      var a = seedAmp * rand(0.6, 1.2);
      var d = 'C360,' + f1(y - a) + ' 520,' + f1(y + a) + ' 760,' + f1(y + a * 0.2) + ' S1180,' + f1(y - a * 0.8) + ' 1440,' + f1(y);
      var attrs = ' vector-effect="non-scaling-stroke" fill="none" stroke-linecap="round" stroke="' + color(i) + '" stroke-width="' + f1(rand(0.8, 1.8)) + '" stroke-dasharray="' + dashes[i % dashes.length] + '"';
      paths += '<path' + attrs + ' d="M0,' + f1(y) + d + '"/><path' + attrs + ' transform="translate(1440 0)" d="M0,' + f1(y) + d + '"/>';
    }
    return '<div class="hp-flowlines"><svg class="hp-flowsvg" style="--d:' + (dur || 80) + 's" viewBox="0 0 2880 ' + height + '" preserveAspectRatio="none">' + paths + '</svg></div>';
  }

  /* Sundari (Heritiera fomes) leaf: obovate, rounded tip, pointing along +x */
  function leafD(L) {
    var w = L * 0.24;
    return 'M0,0C' + f1(L * 0.18) + ',' + f1(-w) + ' ' + f1(L * 0.62) + ',' + f1(-w * 1.15) + ' ' + f1(L * 0.94) + ',' + f1(-w * 0.35) +
      'C' + f1(L * 1.02) + ',' + f1(-w * 0.05) + ' ' + f1(L * 1.02) + ',' + f1(w * 0.12) + ' ' + f1(L * 0.92) + ',' + f1(w * 0.3) +
      'C' + f1(L * 0.6) + ',' + f1(w * 1.05) + ' ' + f1(L * 0.18) + ',' + f1(w * 0.9) + ' 0,0Z';
  }
  function bez(P, t) {
    var u = 1 - t;
    return [u * u * u * P[0][0] + 3 * u * u * t * P[1][0] + 3 * u * t * t * P[2][0] + t * t * t * P[3][0],
            u * u * u * P[0][1] + 3 * u * u * t * P[1][1] + 3 * u * t * t * P[2][1] + t * t * t * P[3][1]];
  }
  /* a hanging twig with alternate leaves; leaves carry .hp-lf so they can sway */
  function twigSVG(o) {
    var P = o.pts, id = o.id;
    var s = '<svg viewBox="0 0 ' + o.w + ' ' + o.h + '"><defs>' +
      '<linearGradient id="' + id + 'a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + o.top[0] + '"/><stop offset="1" stop-color="' + o.top[1] + '"/></linearGradient>' +
      '<linearGradient id="' + id + 'b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + o.under[0] + '"/><stop offset="1" stop-color="' + o.under[1] + '"/></linearGradient>' +
      '</defs><g class="hp-twigart">' +
      '<path d="M' + P[0] + 'C' + P[1] + ' ' + P[2] + ' ' + P[3] + '" fill="none" stroke="' + o.stem + '" stroke-width="' + o.sw + '" stroke-linecap="round"/>';
    for (var i = 0; i < o.n; i++) {
      var t = 0.08 + i * (0.88 / (o.n - 1));
      var p = bez(P, t), q = bez(P, Math.min(1, t + 0.01));
      var ang = Math.atan2(q[1] - p[1], q[0] - p[0]) * 57.3;
      var side = i % 2 ? 1 : -1;
      var a = ang + side * rand(48, 74) + o.droop;
      var L = o.L * (1 - t * 0.3) * rand(0.86, 1.1);
      var under = Math.random() < o.underRatio;
      s += '<g transform="translate(' + f1(p[0]) + ' ' + f1(p[1]) + ') rotate(' + f1(a) + ')"><g class="hp-lf" data-side="' + side + '">' +
        '<path d="M0,0L' + f1(L * 0.08) + ',0" stroke="' + o.stem + '" stroke-width="1.4"/>' +
        '<path d="' + leafD(L) + '" transform="translate(' + f1(L * 0.06) + ' 0)" fill="url(#' + id + (under ? 'b' : 'a') + ')"/>' +
        (o.rib ? '<path d="M' + f1(L * 0.06) + ',0Q' + f1(L * 0.5) + ',' + f1(-L * 0.02) + ' ' + f1(L * 0.95) + ',' + f1(L * 0.02) + '" fill="none" stroke="' + o.rib + '" stroke-width=".9"/>' : '') +
        '</g></g>';
    }
    return s + '</g></svg>';
  }

  /* golpata (nipa palm) fronds as a dark silhouette */
  function frondsSVG(color) {
    var W = 360, H = 260, s = '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMax meet"><g fill="none" stroke="' + color + '" stroke-linecap="round">';
    var fr = [[60, -62, 250], [90, -38, 270], [120, -18, 230], [150, 6, 200], [40, -80, 190], [170, 24, 160]];
    fr.forEach(function (c) {
      var bx = c[0], by = H + 6, a = c[1] * Math.PI / 180, L = c[2];
      var dx = Math.sin(a), dy = -Math.cos(a);
      var tip = [bx + dx * L + L * 0.18, by + dy * L + L * 0.22];       // droops toward the tip
      var ctl = [bx + dx * L * 0.55, by + dy * L * 0.62];
      s += '<g class="hp-frond" style="transform-origin:' + bx + 'px ' + by + 'px"><path d="M' + bx + ',' + by + 'Q' + f1(ctl[0]) + ',' + f1(ctl[1]) + ' ' + f1(tip[0]) + ',' + f1(tip[1]) + '" stroke-width="3"/>';
      var leaflets = '';
      for (var k = 1; k <= 22; k++) {
        var t = 0.12 + k * 0.04;
        if (t > 0.98) break;
        var u = 1 - t;
        var px = u * u * bx + 2 * u * t * ctl[0] + t * t * tip[0], py = u * u * by + 2 * u * t * ctl[1] + t * t * tip[1];
        var tx = 2 * u * (ctl[0] - bx) + 2 * t * (tip[0] - ctl[0]), ty = 2 * u * (ctl[1] - by) + 2 * t * (tip[1] - ctl[1]);
        var tl = Math.hypot(tx, ty); tx /= tl; ty /= tl;
        var len = 46 * (1 - t * 0.7);
        [1, -1].forEach(function (sd) {
          var ca = Math.cos(sd * 0.95), sa = Math.sin(sd * 0.95);
          var lx = tx * ca - ty * sa, ly = tx * sa + ty * ca;
          leaflets += 'M' + f1(px) + ',' + f1(py) + 'q' + f1(lx * len * 0.5) + ',' + f1(ly * len * 0.5 + 4) + ' ' + f1(lx * len) + ',' + f1(ly * len + 10);
        });
      }
      s += '<path d="' + leaflets + '" stroke-width="1.7"/></g>';
    });
    return s + '</g></svg>';
  }

  /* ------------------------------------------------------------------
     A. About — a peaceful Sundarban morning
     ------------------------------------------------------------------ */
  /* ------------------------------------------------------------------
     Hero -> About: river mist rises off the banner's water and the cream
     page arrives on a gently rippling bank. Built entirely on the About
     side (it overlaps the hero from above); the hero itself is untouched.
     ------------------------------------------------------------------ */
  function waveTile(y, a, ph) {
    /* one 1440-wide wave; drawn twice side by side so it can slide seamlessly */
    var d = '';
    for (var k = 0; k < 2; k++) {
      var o = k * 1440;
      d += (k ? '' : 'M' + o + ',' + y) + 'C' + (o + 180) + ',' + f1(y - a) + ' ' + (o + 360) + ',' + f1(y + a * ph) + ' ' + (o + 540) + ',' + y +
        'S' + (o + 900) + ',' + f1(y - a * 0.8) + ' ' + (o + 1080) + ',' + f1(y + a * 0.15) + 'S' + (o + 1350) + ',' + f1(y + a) + ' ' + (o + 1440) + ',' + y;
    }
    return d;
  }
  function buildSeam(sec) {
    var back = waveTile(58, 26, 0.9), front = waveTile(76, 20, 1.1);
    var seam = el('div', 'hp-seam',
      '<div class="hp-seam__mist"></div>' +
      '<div class="hp-seam__wave hp-seam__wave--back"><svg viewBox="0 0 2880 130" preserveAspectRatio="none"><path d="' + back + 'V130H0Z"/></svg></div>' +
      '<div class="hp-seam__wave hp-seam__wave--front"><svg viewBox="0 0 2880 130" preserveAspectRatio="none"><path d="' + front + 'V130H0Z"/>' +
      '<path class="hp-seam__gold" vector-effect="non-scaling-stroke" d="' + front + '"/></svg></div>');
    deco(seam);
    sec.insertBefore(seam, sec.firstChild);
    if (REDUCE) return;

    var mist = $('.hp-seam__mist', seam);
    var wb = $('.hp-seam__wave--back svg', seam), wf = $('.hp-seam__wave--front svg', seam);
    /* from the moment the bank appears until it reaches the top of the screen */
    var st = { trigger: sec, start: 'top bottom', end: 'top top', scrub: 0.6, refreshPriority: PRIO };
    gsap.timeline({ scrollTrigger: st })
      .fromTo(mist, { opacity: 0.25, scaleY: 0.55 }, { opacity: 1, scaleY: 1, transformOrigin: '50% 100%', ease: 'none' }, 0)
      .fromTo(wb, { xPercent: 0 }, { xPercent: -18, ease: 'none' }, 0)
      .fromTo(wf, { xPercent: -24 }, { xPercent: -6, ease: 'none' }, 0)
      .fromTo($('.hp-seam__wave--back', seam), { yPercent: 40 }, { yPercent: 0, ease: 'none' }, 0)
      .fromTo(sec.querySelector('.container'), { y: 70 }, { y: 0, ease: 'none' }, 0);
    /* the slow idle drift that keeps the bank breathing like water is a CSS
       animation (.hp-seam__wave, home-fx.css), paused with the About section */
  }

  function buildAbout(sec) {
    buildSeam(sec);
    var loops = new Loops();
    /* a Sundari branch, drawn reaching right and mirrored in CSS so it hangs in from the right */
    var branchArt = twigSVG({
      id: 'hpAbB', w: 340, h: 230, pts: [[-12, 46], [90, 26], [190, 70], [318, 168]], n: 13, L: 62, droop: 16,
      sw: 5, stem: '#4b3727', top: ['#46754c', '#21412d'], under: ['#a9bea4', '#7f9a80'], underRatio: 0.25, rib: 'rgba(230,240,220,.35)'
    });
    var fx = layer(sec, 'about',
      flowLines(function (i) { return i % 2 ? 'rgba(205,141,3,.22)' : 'rgba(18,109,95,.2)'; }, 5, 260, 34) +
      '<div class="hp-sky"></div><div class="hp-fall"></div>');
    var sky = $('.hp-sky', fx), fall = $('.hp-fall', fx);

    /* the branch grows in from the right edge of the screen, over the arch */
    var arch = $('.bus-section', sec);
    var tree = deco(el('div', 'hp-tree', branchArt));
    sec.appendChild(tree);               /* pinned to the right edge of the screen */

    if (!REDUCE) {
      flock(sky, loops, SMALL ? 3 : 5, 13, [0.15, 0.45], [30, 40], 2);

      /* the branch dips and lifts gently in the breeze: a CSS animation (.hp-tree) */

      /* a few leaves let go of the branch and drift down */
      var shades = ['#3d6a45', '#548c58', '#7f9a80', '#2a5a37', '#9db897'];
      var leafPoint = function () {
        var s = sec.getBoundingClientRect(), b = tree.getBoundingClientRect();
        return { x: b.left - s.left + b.width * rand(0.15, 0.8), y: b.top - s.top + b.height * rand(0.3, 0.75) };
      };
      for (var i = 0; i < (SMALL ? 2 : 3); i++) {
        var lf = el('span', '', '<span><svg viewBox="0 0 64 30"><path d="' + leafD(56) + '" transform="translate(4 15)" fill="' + shades[i % shades.length] + '"/></svg></span>');
        fall.appendChild(lf);
        (function (lf) {
          var start, fallFor = rand(13, 18);
          loops.add(gsap.timeline({ repeat: -1, repeatRefresh: true, delay: 2 + i * 3.4 })
            .fromTo(lf,
              { x: function () { start = leafPoint(); return start.x; }, y: function () { return start.y; }, rotation: function () { return rand(0, 360); }, opacity: 0 },
              { x: '-=' + f1(rand(160, 420)), y: function () { return sec.clientHeight + 40; }, rotation: '+=' + f1(rand(200, 420)), duration: fallFor, ease: 'power1.in' })
            .to(lf, { opacity: 1, duration: 1.2, ease: 'none' }, 0)
            .to(lf, { opacity: 0, duration: 2.4, ease: 'power1.in' }, fallFor - 3)
            .to({}, { duration: rand(1, 4) }));
          /* the flutter is a CSS animation (on the compositor) */
          lf.firstChild.style.setProperty('--fx', f1(rand(26, 44)) + 'px');
          lf.firstChild.style.setProperty('--ft', f1(rand(1.6, 2.4)) + 's');
        })(lf);
      }
    }

    /* the resort tour in the arch (it also works, without motion, with reduced motion) */
    var tour = aboutTour(sec);
    liveZone(sec, loops, function (on) { if (tour) tour.live(on); });
    if (REDUCE) return;

    /* heading: the label slides in, each word rises out of a mask, the words follow */
    var h2 = $('.heading h2', sec);
    h2.classList.add('hp-mask');
    var words = splitWords(h2);
    var text = $('.about-slider', sec);
    gsap.timeline({ scrollTrigger: trig($('.heading', sec)) })
      .from($('.head_spn', sec), { x: -26, opacity: 0, duration: 0.9, ease: 'power2.out' })
      .from(words, { yPercent: 115, duration: 1.15, ease: 'expo.out', stagger: 0.055 }, 0.1)
      .from(text, { y: 30, opacity: 0, duration: 1.2, ease: 'power3.out', clearProps: 'transform,opacity' }, 0.5);

    /* the arch: green heritage shutters swing open onto the resort, the photo
       settles, the two small prints come up beside it, the branch swings in;
       then the tour of the grounds begins */
    var card = $('.bus-card', sec), img = card && $('img', card);
    var shutters = card ? $$('.hp-shutter', sec) : [];

    /* the arch's photos, the two prints and the thumbnails are loaded and
       decoded a little before About comes into view (a screen and a half ahead),
       in idle time, so none of it happens in the very frames the shutters open
       (that made the opening jerk), and nothing extra loads while the visitor is
       still on the banner (page-speed tests count that) */
    function predecode() {
      var imgs = $$('.bus-card > img:first-child, .hp-snap img, .hp-tour__thumbs img', sec);
      imgs.forEach(function (im) {
        var ds = im.getAttribute('data-src');
        if (ds && !im.getAttribute('src')) im.src = ds;
        if (im.loading === 'lazy') im.loading = 'eager';
      });
      var i = 0;
      (function next() {
        var im = imgs[i++];
        if (!im) return;
        var go = function () { (im.decode ? im.decode() : Promise.resolve()).catch(function () {}).then(function () {
          if (window.requestIdleCallback) window.requestIdleCallback(next, { timeout: 500 }); else setTimeout(next, 30);
        }); };
        if (im.complete) go(); else { im.addEventListener('load', go, { once: true }); im.addEventListener('error', next, { once: true }); }
      })();
    }
    if ('IntersectionObserver' in window) {
      var nearAbout = new IntersectionObserver(function (en) {
        if (!en[0].isIntersecting) return;
        nearAbout.disconnect();
        predecode();
      }, { rootMargin: '150% 0px 150% 0px' });
      nearAbout.observe(sec);
    } else {
      predecode();
    }
    if (card) {
      var open = gsap.timeline({ scrollTrigger: trig(card, 'top 82%'), onComplete: function () { if (tour) tour.start(); } });
      if (shutters.length === 2) {
        sec.classList.add('hp-shut', 'hp-snaps-wait');
        gsap.set(shutters, { transformPerspective: 900 });
        open.to(shutters[0], { rotationY: -104, duration: 1.7, ease: 'power3.inOut' }, 0.15)
          .to(shutters[1], { rotationY: 104, duration: 1.7, ease: 'power3.inOut' }, 0.25)
          .set(shutters, { autoAlpha: 0 }, 1.95)
          .from(img, { scale: 1.2, duration: 2.4, ease: 'expo.out', clearProps: 'transform' }, 0.2)
          .add(function () { sec.classList.remove('hp-snaps-wait'); }, 0.95);
      } else {
        open.fromTo(card, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'expo.inOut', clearProps: 'clipPath' })
          .from(img, { scale: 1.25, duration: 2, ease: 'expo.out', clearProps: 'transform' }, 0);
      }
      open.from(tree, { xPercent: 25, opacity: 0, duration: 1.6, ease: 'power3.out' }, 0.7);
    }

    /* depth: the arch drifts against the page, the two prints at their own pace */
    if (DESK && arch) {
      gsap.fromTo(arch, { y: 40 }, { y: -40, ease: 'none', scrollTrigger: scrub(sec) });
      gsap.fromTo($('.hp-flowlines', fx), { y: 40 }, { y: -40, ease: 'none', scrollTrigger: scrub(sec) });
      gsap.fromTo(sky, { y: 30 }, { y: -30, ease: 'none', scrollTrigger: scrub(sec) });
      var hall = $('.hp-snap--hall', sec), room = $('.hp-snap--room', sec);
      if (hall) gsap.fromTo(hall, { y: 46 }, { y: -46, ease: 'none', scrollTrigger: scrub(sec) });
      if (room) gsap.fromTo(room, { y: -24 }, { y: 30, ease: 'none', scrollTrigger: scrub(sec) });
    }
  }

  /* About: a short tour of the resort's grounds in the arch. Five photos (the
     first is the page's own; the others load as they are needed) cross-fade
     with a slow zoom; the place's name changes at the foot of the arch, a gold
     line times each photo, and the round thumbnails pick one. It rests while
     About is off screen; with reduced motion the thumbnails still switch. */
  function aboutTour(sec) {
    var card = $('.bus-card', sec);
    var thumbs = $$('.hp-tour__thumbs button', sec);
    if (!card || !thumbs.length) return null;
    var slides = [$('img', card)].concat($$('.hp-tour__slide', card));
    var N = Math.min(slides.length, thumbs.length);
    var capN = $('.hp-tour__cap b', card), capT = $('.hp-tour__cap span', card);
    var line = $('.hp-tour__time i', card);
    var HOLD = 5.5, FADE = 1.4;
    var cur = 0, live = false, started = false, flip = false;

    sec.classList.add('hp-tour-on');
    gsap.set(slides[0], { position: 'relative', zIndex: 1 });

    function load(i) {
      var s = slides[i], u = s && s.getAttribute('data-tour');
      if (u) { s.src = u; s.removeAttribute('data-tour'); }
    }
    load(1);

    function mark(n) {
      thumbs.forEach(function (t, i) {
        var on = i === n;
        t.classList.toggle('is-on', on);
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
      });
    }

    function caption(n) {
      var num = (n < 9 ? '0' : '') + (n + 1), txt = slides[n].getAttribute('data-cap') || '';
      if (!capN || !capT) return;
      if (REDUCE) { capN.textContent = num; capT.textContent = txt; return; }
      gsap.killTweensOf([capN, capT]);
      gsap.timeline()
        .to([capN, capT], { yPercent: -70, opacity: 0, duration: 0.3, ease: 'power2.in' })
        .add(function () { capN.textContent = num; capT.textContent = txt; })
        .fromTo([capN, capT], { yPercent: 70, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.55, ease: 'power3.out', stagger: 0.06 });
    }

    /* a slow zoom, in on one photo and out on the next, and the timer line: both
       CSS animations (css/home.css), so they run on the GPU with no work on the
       page's main thread; they rest with the section (--hp-ps) */
    function restart(node, cls) {
      node.classList.remove('is-zin', 'is-zout', 'is-run');
      void node.offsetWidth;            /* so the same animation can start again */
      node.classList.add(cls);
    }
    function zoom(s) {
      if (REDUCE) return;
      flip = !flip;
      restart(s, flip ? 'is-zin' : 'is-zout');
    }

    function run() {
      if (REDUCE || !started || !line) return;
      restart(line, 'is-run');
    }
    if (line) line.addEventListener('animationend', function () { if (started && !REDUCE) go(cur + 1); });

    function go(n) {
      n = (n + N) % N;
      if (n === cur) return;
      var prev = cur;
      cur = n;
      load(n);
      load((n + 1) % N);
      mark(n);
      caption(n);
      var s = slides[n];
      slides.forEach(function (o, i) {
        if (i !== n && i !== prev) { gsap.killTweensOf(o, 'opacity'); gsap.set(o, { opacity: 0, zIndex: 0 }); }
      });
      gsap.set(slides[prev], { zIndex: 1 });
      gsap.set(s, { zIndex: 2 });
      gsap.killTweensOf(s, 'opacity');
      gsap.fromTo(s, { opacity: 0 }, {
        opacity: 1, duration: REDUCE ? 0.01 : FADE, ease: 'power2.inOut',
        onComplete: function () {
          if (cur === n && prev !== n) { gsap.set(slides[prev], { opacity: 0, zIndex: 0 }); slides[prev].classList.remove('is-zin', 'is-zout'); }
        }
      });
      zoom(s);
      run();
    }

    thumbs.forEach(function (t, i) { t.addEventListener('click', function () { go(i); }); });
    $('.hp-tour__thumbs', sec).addEventListener('keydown', function (e) {
      var k = e.key, i = cur;
      if (k === 'ArrowRight' || k === 'ArrowDown') i = cur + 1;
      else if (k === 'ArrowLeft' || k === 'ArrowUp') i = cur - 1;
      else return;
      e.preventDefault();
      go(i);
      thumbs[(i + N) % N].focus();
    });

    return {
      start: function () {
        if (started) return;
        started = true;
        zoom(slides[cur]);
        run();
      },
      live: function (on) { live = on; }   /* the CSS loops rest through --hp-ps */
    };
  }

  /* ------------------------------------------------------------------
     B. Jalsaghar — the music room: chandelier light, gold
     ------------------------------------------------------------------ */
  function chandelierSVG() {
    var s = '<svg viewBox="0 0 200 230"><defs><radialGradient id="hpHalo"><stop offset="0" stop-color="#ffd98a" stop-opacity=".7"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="hpFl" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ff9a2e"/><stop offset=".6" stop-color="#ffd36b"/><stop offset="1" stop-color="#fff6d6"/></linearGradient></defs>' +
      '<g class="hp-art">' +
      '<path pathLength="1" d="M100,0V58"/>' +                                               // chain
      '<path pathLength="1" d="M100,58c-8,6-8,16 0,22c8-6 8-16 0-22z"/>' +                  // crown bead
      '<path pathLength="1" d="M100,80v22"/>' +
      '<path pathLength="1" d="M52,112c0,14 21,24 48,24s48-10 48-24"/>' +                  // lower ring
      '<path pathLength="1" d="M60,110c10-8 26-12 40-12s30,4 40,12"/>' +                     // upper ring
      '<path pathLength="1" d="M100,102c-6,22-30,30-54,22c-10-4-14-16-6-24"/>' +              // arms
      '<path pathLength="1" d="M100,102c6,22 30,30 54,22c10-4 14-16 6-24"/>' +
      '<path pathLength="1" d="M100,102c-2,18-12,26-26,26"/><path pathLength="1" d="M100,102c2,18 12,26 26,26"/>' +
      '<path pathLength="1" d="M100,136v30"/><path pathLength="1" d="M100,166c-6,4-6,12 0,16c6-4 6-12 0-16z"/>';
    var drops = [[62, 128], [76, 134], [90, 137], [110, 137], [124, 134], [138, 128]];
    drops.forEach(function (d) { s += '<path pathLength="1" d="M' + d[0] + ',' + d[1] + 'v' + f1(rand(10, 18)) + '"/>'; });
    s += '</g>';
    CANDLES.forEach(function (c) {
      s += '<path d="M' + (c[0] - 3) + ',' + c[1] + 'h6v-8h-6z" fill="#f3e6c4" opacity=".9"/>';
    });
    drops.forEach(function (d) { s += '<circle cx="' + d[0] + '" cy="' + (d[1] + 20) + '" r="1.8" fill="#ffeab0" opacity=".8"/>'; });
    s += '</svg>';
    /* flames and their halos are HTML layers so they flicker on the compositor */
    CANDLES.forEach(function (c, i) {
      var left = f1(c[0] / 2), top = f1((c[1] - 8) / 2.3);
      s += '<span class="hp-chalo" style="left:' + left + '%;top:' + f1((c[1] - 12) / 2.3) + '%;animation-delay:' + f1(-i * 0.5) + 's"></span>' +
        '<span class="hp-cflame" style="left:' + left + '%;top:' + top + '%;animation-delay:' + f1(-i * 0.37) + 's"></span>';
    });
    return s;
  }
  var CANDLES = [[40, 100], [74, 128], [126, 128], [160, 100], [100, 98]];

  /* web-sized copies of the hall photos (the page's own thumbnails are 227px wide);
     the lightbox still opens the originals */
  var BQ_IMG = { 'bn-1': 'bq-01', 'bn-2': 'bq-02', 'bn-6': 'bq-03', 'bnq-6': 'bq-04', 'bnq-7': 'bq-05',
    'bnq-8': 'bq-06', 'bnq-11': 'bq-07', 'bn-5': 'bq-08', 'bnq-12': 'bq-09', 'bnq-13': 'bq-10' };
  var BQ_DELAY = 5;          /* seconds a photo stays in front */
  var BQ_SHOW = 4;           /* photos visible in the stack */

  /* Jalsaghar: the heading on the left, the photos on the right as a stack of
     prints, the hall in front. The front print flies off to the left and the
     next comes forward: by itself (the gold line in the counter shows when),
     with the arrows, a swipe or a click on a print behind; a click on the front
     print opens it in the lightbox. Depth is a CSS variable (--d) per print. */
  function bqDeck(sec) {
    var list = $('.rooms-lists', sec), head = $('.inner-heading', sec);
    var lis = $$('.rooms-lists > li', sec);
    var N = lis.length;
    if (!list || !head || N < 2) return null;
    var key = function (a) { return ((a.getAttribute('href') || '').split('/').pop() || '').replace(/\.[^.]+$/, ''); };

    lis.forEach(function (li) {
      var a = $('a', li), im = a && $('img', a), copy = a && BQ_IMG[key(a)];
      if (im && copy) {
        var src = 'images/home/banquet/' + copy + '.webp';
        im.setAttribute('data-src', src);
        if (im.getAttribute('src')) im.setAttribute('src', src);
        im.setAttribute('draggable', 'false');
      }
      if (a) a.appendChild(deco(el('span', 'hp-bq-shade')));
    });
    sec.classList.add('hp-bq-on');

    var nav = el('div', 'hp-bq-nav',
      '<button type="button" class="hp-bq-btn hp-bq-btn--prev" aria-label="Previous photo">' + ARROW + '</button>' +
      '<span class="hp-bq-num" aria-hidden="true"><b>01</b><span class="hp-bq-line"><i></i></span><span>' + pad2(N) + '</span></span>' +
      '<button type="button" class="hp-bq-btn hp-bq-btn--next" aria-label="Next photo">' + ARROW + '</button>');
    head.appendChild(nav);
    var num = $('b', nav), bar = $('.hp-bq-line i', nav);

    /* the hall photo starts in front */
    var cur = 0;
    lis.forEach(function (li, i) { var a = $('a', li); if (a && key(a) === 'bn-2') cur = i; });
    var firstIdx = cur;

    function render() {
      lis.forEach(function (li, i) {
        var d = (i - cur + N) % N;
        li.style.setProperty('--d', d);
        li.classList.toggle('is-front', d === 0);
        li.classList.toggle('is-far', d >= BQ_SHOW);
        var a = $('a', li);
        if (a) a.setAttribute('tabindex', d === 0 ? '0' : '-1');
      });
      num.textContent = pad2(((cur - firstIdx + N) % N) + 1);
    }

    var busy = false;
    function next() {
      if (busy) return;
      var out = lis[cur];
      cur = (cur + 1) % N;
      if (REDUCE) { render(); restart(); return; }
      busy = true;
      out.classList.add('is-out');
      render();
      setTimeout(function () {
        out.classList.add('no-anim');
        out.classList.toggle('is-out', false);
        void out.offsetWidth;
        out.classList.toggle('no-anim', false);
        busy = false;
      }, 650);
      restart();
    }
    function prev() {
      if (busy) return;
      var back = (cur - 1 + N) % N, card = lis[back];
      if (REDUCE) { cur = back; render(); restart(); return; }
      busy = true;
      card.classList.add('no-anim', 'is-out');
      void card.offsetWidth;
      card.classList.toggle('no-anim', false);
      cur = back;
      render();
      requestAnimationFrame(function () { card.classList.toggle('is-out', false); });
      setTimeout(function () { busy = false; }, 650);
      restart();
    }
    function goTo(i) {
      if (i === cur) return;
      cur = i;
      render();
      restart();
    }

    /* the timer is the gold line filling up (CSS animation); when it ends, the next photo */
    var timed = !REDUCE, live = false, hover = false;
    if (timed) {
      bar.style.animationDuration = BQ_DELAY + 's';
      bar.addEventListener('animationend', next);
    }
    function sync() { if (timed) bar.style.animationPlayState = live && !hover ? 'running' : 'paused'; }
    function restart() {
      if (!timed) return;
      bar.classList.toggle('is-run', false);
      void bar.offsetWidth;
      bar.classList.add('is-run');
      sync();
    }

    $('.hp-bq-btn--prev', nav).addEventListener('click', prev);
    $('.hp-bq-btn--next', nav).addEventListener('click', next);
    list.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { hover = true; sync(); } });
    list.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') { hover = false; sync(); } });
    list.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); next(); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); prev(); }
    });

    /* a print behind: bring it to the front instead of opening the lightbox */
    lis.forEach(function (li, i) {
      var a = $('a', li);
      if (!a) return;
      a.addEventListener('click', function (e) {
        if (i === cur) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        goTo(i);
      });
    });

    /* swipe */
    var drag = null, dragged = false;
    list.addEventListener('pointerdown', function (e) { dragged = false; if (e.pointerType === 'mouse' && e.button !== 0) return; drag = { x: e.clientX, y: e.clientY }; });
    list.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (Math.abs(dy) > 14 && Math.abs(dy) > Math.abs(dx)) { drag = null; return; }
      if (Math.abs(dx) > 10) dragged = true;
    });
    list.addEventListener('pointerup', function (e) {
      if (!drag) return;
      var dx = e.clientX - drag.x;
      drag = null;
      if (Math.abs(dx) > 40) { if (dx < 0) next(); else prev(); }
    });
    list.addEventListener('pointercancel', function () { drag = null; });
    list.addEventListener('click', function (e) { if (dragged) { e.preventDefault(); e.stopImmediatePropagation(); dragged = false; } }, true);
    list.addEventListener('dragstart', function (e) { e.preventDefault(); });

    render();
    return {
      live: function (on) { live = on; if (on && timed && !bar.classList.contains('is-run')) restart(); else sync(); },
      visible: function () { return lis.filter(function (li) { return !li.classList.contains('is-far'); }).map(function (li) { return $('a', li); }); },
      nav: nav
    };
  }

  function buildBanquet(sec) {
    var loops = new Loops();
    var fx = layer(sec, 'banquet', '<div class="hp-chand">' + chandelierSVG() + '</div>');
    var chand = $('.hp-chand', fx);
    /* sparkles of light around the chandelier */
    for (var i = 0; i < (SMALL ? 4 : 7); i++) {
      var sp = el('span', 'hp-spark');
      var nearChand = i < 3;
      sp.style.left = (nearChand ? rand(72, 96) : rand(4, 96)) + '%';
      sp.style.top = (nearChand ? rand(4, 26) : rand(30, 92)) + '%';
      sp.style.setProperty('--t', f1(rand(2.6, 4.8)) + 's');
      sp.style.setProperty('--dl', f1(-rand(0, 5)) + 's');
      fx.appendChild(sp);
    }

    var deck = bqDeck(sec);
    liveZone(sec, loops, function (on) { if (deck) deck.live(on); });
    if (REDUCE) return;

    /* heading: letters rise in perspective, then a gold wave runs through them */
    var h2 = $('h2', sec);
    var chars = splitChars(h2);
    var line = h2.querySelector('img.line-img');
    var tl = gsap.timeline({ scrollTrigger: trig($('.inner-heading', sec)) })
      .from($('.bnqet-para', sec), { x: -26, opacity: 0, duration: 0.9, ease: 'power2.out' })
      .from(chars, { yPercent: 70, rotationX: -80, opacity: 0, transformOrigin: '50% 100%', duration: 1, ease: 'power3.out', stagger: 0.028 }, 0.1)
      .to(chars, { color: '#fccd52', duration: 0.28, ease: 'sine.inOut', stagger: 0.035, yoyo: true, repeat: 1 }, 0.9)
      .from(chand, { y: -140, duration: 2, ease: 'power3.out' }, 0)
      .fromTo($$('.hp-art path', chand), { strokeDashoffset: 1, strokeDasharray: 1 }, { strokeDashoffset: 0, duration: 2.2, ease: 'power2.inOut', stagger: 0.04 }, 0.2);
    if (line) drawLine(tl, h2, 0.8);
    if (deck) tl.from(deck.nav, { y: 20, opacity: 0, duration: 0.8, ease: 'power2.out', clearProps: 'transform,opacity' }, 0.8);

    /* the stack is dealt onto the table, back print first */
    if (deck) {
      gsap.from(deck.visible().reverse(), {
        y: 70, opacity: 0, duration: 1, ease: 'power3.out', stagger: 0.14, clearProps: 'transform,opacity',
        scrollTrigger: trig($('.rooms-lists', sec), 'top 80%')
      });
    }
  }

  /* ------------------------------------------------------------------
     C. Ghore Baire — a calm, sunlit room
     ------------------------------------------------------------------ */
  function buildRooms(sec) {
    var loops = new Loops();
    var cards = $$('.room_dtls', sec);
    cards.forEach(function (card) {
      var slick = $('.syning-slick', card);
      var forEl = $('.slider-for', card);
      /* window light and the dust floating in it */
      var sun = deco(el('div', 'hp-sunbeam', '<i></i><i></i>'));
      for (var i = 0; i < (SMALL ? 3 : 5); i++) {
        var m = el('b');
        m.style.setProperty('--x', f1(rand(10, 70)) + '%');
        m.style.setProperty('--y', f1(rand(15, 75)) + '%');
        m.style.setProperty('--dx', f1(rand(-30, 40)) + 'px');
        m.style.setProperty('--dy', f1(rand(-40, 20)) + 'px');
        m.style.setProperty('--t', f1(rand(7, 12)) + 's');
        m.style.setProperty('--dl', f1(-rand(0, 10)) + 's');
        sun.appendChild(m);
      }
      slick.appendChild(sun);
      var wipe = deco(el('div', 'hp-wipe'));
      slick.appendChild(wipe);
      var outline = document.createElementNS(SVGNS, 'svg');
      outline.setAttribute('class', 'hp-outline');
      outline.setAttribute('aria-hidden', 'true');
      outline.innerHTML = '<rect x="0" y="0" width="100%" height="100%" rx="24" ry="24" pathLength="1"/>';
      card.appendChild(outline);
      if (!REDUCE) {
        var cur = deco(el('div', 'hp-curtain', '<i></i><i></i>'));
        slick.appendChild(cur);
        card._cur = cur;
      }
      /* the whole card books the room, like its Book Now button, except the three
         small photos (they keep switching the picture) and the button itself */
      var book = $('.room_txt .book_btn', card);
      if (book) {
        card.classList.add('hp-room-link');
        card.addEventListener('click', function (e) {
          var t = e.target;
          if (t.closest && (t.closest('.slider-nav') || t.closest('a'))) return;
          book.click();
        });
      }
      /* a soft light passes over the photo when it changes */
      if (window.jQuery && forEl && !REDUCE) {
        window.jQuery(forEl).on('beforeChange', function () {
          gsap.fromTo(wipe, { xPercent: -110 }, { xPercent: 110, duration: 1.1, ease: 'power2.inOut' });
        });
      }
    });
    liveZone(sec, loops);
    if (REDUCE) return;

    /* heading opens from the centre like curtains */
    var h2 = $('.heading h2', sec);
    gsap.timeline({ scrollTrigger: trig($('.room-hed', sec)) })
      .from($('.head_spn', sec), { opacity: 0, letterSpacing: '0.6em', duration: 1.1, ease: 'power2.out' })
      .fromTo(h2, { clipPath: 'inset(-10% 50% -20% 50%)' }, { clipPath: 'inset(-10% -4% -20% -4%)', duration: 1.5, ease: 'expo.inOut', clearProps: 'clipPath' }, 0.1)
      .from($('.view_btn', sec), { opacity: 0, x: 20, duration: 0.9, ease: 'power2.out' }, 0.7);

    cards.forEach(function (card, i) {
      var tl = gsap.timeline({ scrollTrigger: trig(card, 'top 84%'), delay: i * 0.15 });
      tl.from(card, { y: 60, opacity: 0, duration: 1.1, ease: 'power3.out', clearProps: 'transform,opacity' });
      if (card._cur) {
        var c = card._cur.children;
        tl.to(c[0], { scaleX: 0.06, skewY: -2, duration: 1.7, ease: 'power3.inOut' }, 0.35)
          .to(c[1], { scaleX: 0.06, skewY: 2, duration: 1.7, ease: 'power3.inOut' }, 0.35)
          .to(card._cur, { opacity: 0, duration: 0.5 }, 1.75)
          .set(card._cur, { display: 'none' });
      }
      tl.from($('.slider-for .slick-current img, .slider-for img', card), { scale: 1.15, duration: 2.2, ease: 'expo.out', clearProps: 'transform' }, 0.4)
        .to($('.hp-outline rect', card), { strokeDashoffset: 0, duration: 2, ease: 'power2.inOut' }, 0.6)
        .from($$('.room_txt > *', card), { y: 18, opacity: 0, duration: 0.9, ease: 'power2.out', stagger: 0.12, clearProps: 'transform,opacity' }, 1.1);
    });
  }

  /* ------------------------------------------------------------------
     D. Aranyer Ahar — an evening buffet beside a bonfire
     ------------------------------------------------------------------ */
  function bonfire(canvas) {
    var ctx = canvas.getContext('2d');
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var W = 0, H = 0, k = 1;
    function size() {
      W = canvas.clientWidth; H = canvas.clientHeight; k = W / 150;
      canvas.width = Math.max(1, Math.round(W * dpr));
      canvas.height = Math.max(1, Math.round(H * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function sprite(stops) {
      var c = document.createElement('canvas');
      c.width = c.height = 64;
      var g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      stops.forEach(function (s) { r.addColorStop(s[0], s[1]); });
      g.fillStyle = r;
      g.fillRect(0, 0, 64, 64);
      return c;
    }
    var core = sprite([[0, 'rgba(255,250,228,1)'], [0.35, 'rgba(255,214,120,.85)'], [1, 'rgba(255,160,40,0)']]);
    var mid = sprite([[0, 'rgba(255,186,80,.95)'], [0.45, 'rgba(244,106,24,.55)'], [1, 'rgba(200,50,10,0)']]);
    var outer = sprite([[0, 'rgba(205,68,20,.55)'], [0.5, 'rgba(120,25,8,.22)'], [1, 'rgba(60,10,5,0)']]);
    var parts = [], embers = [], level = 0, target = 0, acc = 0;
    size();

    function step(dt) {
      level += (target - level) * Math.min(1, dt * 1.2);
      var baseY = H * 0.86, cx = W / 2;
      acc += dt * 120 * level;
      while (acc > 1) {
        acc -= 1;
        parts.push({ x: cx + (Math.random() + Math.random() + Math.random() - 1.5) * W * 0.16, y: baseY, vx: rand(-6, 6) * k, vy: -rand(85, 150) * k,
          life: rand(0.42, 0.85), age: 0, s: rand(20, 32) * k, ph: Math.random() * 6.28 });
      }
      if (Math.random() < dt * 5 * level) {
        embers.push({ x: cx + rand(-W * 0.14, W * 0.14), y: baseY - 10 * k, vx: rand(-10, 10) * k, vy: -rand(35, 75) * k, life: rand(1.6, 3), age: 0, r: rand(0.8, 1.7) * k, ph: Math.random() * 6.28 });
      }
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      for (var i = parts.length - 1; i >= 0; i--) {
        var p = parts[i];
        p.age += dt;
        var t = p.age / p.life;
        if (t >= 1) { parts.splice(i, 1); continue; }
        p.x += (p.vx + Math.sin(p.age * 9 + p.ph) * 16 * t * k) * dt;
        p.x += (cx - p.x) * dt * 2.2 * t;                     // flames lean in to a point
        p.y += p.vy * dt;
        var sz = p.s * (1 - t * 0.7);
        ctx.globalAlpha = Math.min(1, (1 - t) * 1.5) * level;
        /* tall narrow tongues rather than round puffs */
        ctx.drawImage(t < 0.28 ? core : t < 0.62 ? mid : outer, p.x - sz * 0.34, p.y - sz * 0.9, sz * 0.68, sz * 1.8);
      }
      ctx.fillStyle = '#ffc66e';
      for (var j = embers.length - 1; j >= 0; j--) {
        var e = embers[j];
        e.age += dt;
        var u = e.age / e.life;
        if (u >= 1 || e.y < 0) { embers.splice(j, 1); continue; }
        e.x += (e.vx + Math.sin(e.age * 3 + e.ph) * 14 * k) * dt;
        e.y += e.vy * dt;
        ctx.globalAlpha = (1 - u) * (0.55 + 0.45 * Math.sin(e.age * 18 + e.ph)) * level;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.r, 0, 6.2832);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    }
    return { step: step, size: size, light: function (on) { target = on ? 1 : 0; }, level: function () { return level; } };
  }

  var LOGS = '<svg class="hp-fire__logs" viewBox="0 0 160 56"><defs>' +
    '<linearGradient id="hpLog" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a4522"/><stop offset=".45" stop-color="#3d2112"/><stop offset="1" stop-color="#170d06"/></linearGradient>' +
    '<radialGradient id="hpBed" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ff9a3c" stop-opacity=".75"/><stop offset="1" stop-color="#ff6a1c" stop-opacity="0"/></radialGradient></defs>' +
    '<ellipse cx="80" cy="46" rx="70" ry="9" fill="url(#hpBed)"/>' +
    '<g transform="rotate(-15 80 38)"><rect x="14" y="30" width="132" height="15" rx="7.5" fill="url(#hpLog)"/><path class="hp-crack" d="M44,33q10-3 20,0M86,32q12-2 22,1M58,41q8,1 14-1" stroke="#ff8a2a" stroke-width="1.5" fill="none" stroke-linecap="round"/></g>' +
    '<g transform="rotate(13 80 38)"><rect x="16" y="31" width="128" height="14" rx="7" fill="url(#hpLog)"/><path class="hp-crack" d="M52,34q9-2 18,0M92,35q10-2 20,1" stroke="#ffb14a" stroke-width="1.3" fill="none" stroke-linecap="round"/></g>' +
    '<ellipse cx="34" cy="50" rx="9" ry="5" fill="#2a2420"/><ellipse cx="128" cy="50" rx="10" ry="5" fill="#2e2722"/><ellipse cx="80" cy="52" rx="8" ry="4" fill="#26201c"/>' +
    '</svg>';

  function buildCuisine(sec) {
    var loops = new Loops();
    var fx = layer(sec, 'dine', '<div class="hp-lights"></div>');

    /* two swags of warm bulbs strung across the top */
    var lights = $('.hp-lights', fx);
    var swags = [[0, 0.52, 46], [0.48, 1, 40]];
    var paths = '';
    swags.forEach(function (sw) {
      var x0 = sw[0] * 1440, x1 = sw[1] * 1440, sag = sw[2];
      paths += '<path vector-effect="non-scaling-stroke" d="M' + f1(x0) + ',8Q' + f1((x0 + x1) / 2) + ',' + f1(8 + sag * 2) + ' ' + f1(x1) + ',8"/>';
    });
    lights.innerHTML = '<svg viewBox="0 0 1440 110" preserveAspectRatio="none">' + paths + '</svg>';
    var bulbs = [];
    swags.forEach(function (sw) {
      var n = SMALL ? 5 : 9;
      for (var i = 1; i < n; i++) {
        var t = i / n;
        var b = el('span', 'hp-bulb');
        b.style.left = f1((sw[0] + (sw[1] - sw[0]) * t) * 100) + '%';
        b.style.top = f1(((8 + sw[2] * 4 * t * (1 - t)) / 110) * 100) + '%';
        b.style.setProperty('--t', f1(rand(2, 4)) + 's');
        b.style.setProperty('--dl', f1(-rand(0, 4)) + 's');
        if (i % 3 === 1) b.classList.add('is-tw');
        lights.appendChild(b);
        bulbs.push(b);
      }
    });

    /* the bonfire sits in the heading row */
    var head = $('.room-hed', sec);
    var fire = deco(el('div', 'hp-fire', '<div class="hp-fire__glow"></div><canvas></canvas>' + LOGS));
    head.appendChild(fire);
    var glow = $('.hp-fire__glow', fire);
    var firelight = deco(el('div', 'hp-firelight', '<i></i>'));
    sec.appendChild(firelight);

    /* the dishes are served on a banana leaf */
    var menu = buildFeast(sec);

    var flame = REDUCE ? null : bonfire($('canvas', fire));
    var tick = function (time, dtMs) {
      var dt = Math.min(dtMs, 50) / 1000;
      flame.step(dt);
    };
    var ticking = false;
    liveZone(sec, loops, function (on) {
      if (menu) menu.live(on);
      if (!flame) return;
      if (on && !ticking) { flame.size(); gsap.ticker.add(tick); ticking = true; }
      if (!on && ticking) { gsap.ticker.remove(tick); ticking = false; }
    });
    if (flame) window.addEventListener('resize', function () { flame.size(); });
    if (REDUCE) return;

    gsap.set(firelight, { opacity: 0 });
    gsap.set(glow, { scale: 0.15, opacity: 0 });

    /* heading: words catch light like embers, then settle to cream */
    var h2 = $('.heading h2', sec);
    var words = splitWords(h2);
    var tl = gsap.timeline({ scrollTrigger: trig(head, 'top 85%'), onStart: function () {
        flame.light(true);
        gsap.to(firelight, { opacity: 1, duration: 2.2, ease: 'power2.out' });
        gsap.to(glow, { scale: 1, opacity: 1, duration: 2.2, ease: 'power2.out', clearProps: 'opacity' });
      } })
      .from(bulbs, { opacity: 0, scale: 0.3, duration: 0.5, ease: 'power2.out', stagger: 0.05 })
      .from($('.head_spn', sec), { opacity: 0, x: -24, duration: 0.8, ease: 'power2.out' }, 0.2)
      .from(words, { opacity: 0, color: '#ffb347', textShadow: '0 0 26px rgba(255,140,40,.95)', duration: 1.2, ease: 'power2.out', stagger: 0.12 }, 0.35)
      .from($('.view_btn', sec), { opacity: 0, x: 20, duration: 0.8, ease: 'power2.out' }, 0.9);
    drawLine(tl, h2, 1);

    /* the leaf is laid down, then the plates are served one after another,
       each name tag following its plate */
    if (menu) {
      var across = window.matchMedia('(min-width: 992px)').matches;
      gsap.timeline({ scrollTrigger: trig(menu.el, 'top 84%') })
        .from(menu.leaf, { x: across ? -70 : 0, y: across ? 0 : -50, rotation: across ? -2.5 : 0, opacity: 0, duration: 1.3, ease: 'power3.out', clearProps: 'transform,opacity' })
        .from(menu.cards, { y: -44, scale: 1.12, opacity: 0, duration: 0.9, ease: 'back.out(1.7)', stagger: 0.16, clearProps: 'transform,opacity' }, 0.55)
        .from(menu.cards.map(function (c) { return $('figcaption', c); }), { y: 10, opacity: 0, duration: 0.6, ease: 'power2.out', stagger: 0.16, clearProps: 'transform,opacity' }, 1);
    }
  }

  /* The dishes are served on a banana leaf (kola pata), as at a Bengali
     feast: the five existing photos become brass-rimmed plates laid along
     the leaf, each with its own name below, and a click still opens the
     photo. The figures (links, images, captions) are moved, no text is
     added. Wide screens: the leaf lies across and the plates run along it.
     Phones and tablets: the leaf stands upright, the plates zig-zag down. */
  var FEAST = {
    /* plates as [place along the leaf 0..1, distance off the midrib] */
    wide: { W: 1280, H: 432, p0: [24, 250], p1: [1262, 174], hw: 166, d: 196, along: true,
      plates: [[0.1, -24], [0.26, 30], [0.42, -22], [0.58, 32], [0.74, -24]],
      garnish: [1142, 180, -6, 1], warm: [1040, -2, 560] },
    /* plates as plain [x, y] centres */
    tall: { W: 360, H: 640, p0: [182, 6], p1: [176, 634], hw: 140, d: 142,
      plates: [[98, 92], [262, 198], [98, 306], [262, 412], [98, 520]],
      garnish: [252, 546, 78, 0.75], warm: [330, 20, 380] }
  };

  /* where each plate sits, as percentages of the leaf's box */
  function feastPlaces(c) {
    var dx = c.p1[0] - c.p0[0], dy = c.p1[1] - c.p0[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
    return c.plates.map(function (p) {
      var q = c.along ? [c.p0[0] + ux * p[0] * L - uy * p[1], c.p0[1] + uy * p[0] * L + ux * p[1]] : p;
      return { x: f1(q[0] / c.W * 100) + '%', y: f1((q[1] - c.d / 2) / c.H * 100) + '%', d: f1(c.d / c.W * 100) + '%' };
    });
  }

  /* salt, half a lemon, a green chilli and a red one at the side of the leaf */
  function garnishSVG(g, id) {
    var seed = 3;
    var R = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    var salt = '', spokes = '';
    for (var i = 0; i < 12; i++) salt += '<circle cx="' + f1(-63 + R() * 22) + '" cy="' + f1(5 + R() * 11) + '" r="' + f1(0.6 + R() * 0.8) + '" fill="#fff"/>';
    for (var k = 0; k < 9; k++) spokes += 'M0,0L' + f1(Math.cos(k * 0.698) * 16) + ',' + f1(Math.sin(k * 0.698) * 16);
    function chili(x, y, rot, fill) {
      return '<g transform="translate(' + x + ' ' + y + ') rotate(' + rot + ')">' +
        '<path d="M0,-3C14,-7 36,-7 54,-2C60,0 66,3 70,7C62,5.5 55,5 48,5.5C32,7 14,6 0,3Z" fill="url(#' + id + (fill || 'P') + ')"/>' +
        '<path d="M6,-2.4C20,-5 36,-5 50,-1.6" stroke="' + (fill ? '#ffb4a0' : '#d6f5a8') + '" stroke-opacity=".55" stroke-width="1.1" fill="none" stroke-linecap="round"/>' +
        '<path d="M1,-3.4C-3,-4 -6,-2 -6.5,0.5C-6,3 -3,4 1,3Z" fill="#4d6b22"/>' +
        '<path d="M-6,0Q-12,-1 -15,-6" stroke="#6b8a33" stroke-width="2" fill="none" stroke-linecap="round"/></g>';
    }
    return '<g transform="translate(' + g[0] + ' ' + g[1] + ') rotate(' + g[2] + ') scale(' + g[3] + ')">' +
      /* soft shadows on the leaf */
      '<ellipse cx="3" cy="5" rx="24" ry="21" fill="#04160a" opacity=".38"/>' +
      '<ellipse cx="-50" cy="15" rx="18" ry="10" fill="#04160a" opacity=".32"/>' +
      '<ellipse cx="50" cy="38" rx="40" ry="8" fill="#04160a" opacity=".3"/>' +
      '<ellipse cx="-52" cy="11" rx="16" ry="10" fill="url(#' + id + 'S)"/>' + salt +
      '<circle r="21" fill="#d4ac1f"/><circle r="18.3" fill="#fbf1bd"/><circle r="16" fill="#f4d64e"/>' +
      '<path d="' + spokes + '" stroke="#fdf3c4" stroke-width="1.5"/><circle r="2.4" fill="#fdf3c4"/>' +
      /* one green chilli and one red one */
      '<linearGradient id="' + id + 'Kr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff5a3a"/><stop offset=".5" stop-color="#d11f12"/><stop offset="1" stop-color="#8a0e07"/></linearGradient>' +
      chili(14, 26, 8) + chili(22, 40, -1, 'Kr') + '</g>';
  }

  /* the banana leaf from its cut end p0 to its tip p1: midrib, fine slanted
     veins, a few natural splits at the edges, firelight on the far side */
  function leafSVG(c, id, cls) {
    var p0 = c.p0, hw = c.hw;
    var dx = c.p1[0] - p0[0], dy = c.p1[1] - p0[1], L = Math.hypot(dx, dy);
    var ux = dx / L, uy = dy / L;
    function Q(u, v) { return [p0[0] + ux * u - uy * v, p0[1] + uy * u + ux * v]; }
    function P(u, v) { var q = Q(u, v); return f1(q[0]) + ',' + f1(q[1]); }
    /* half-width: cut square at the stem end, a long even body, a round tip */
    function half(t) {
      if (t > 0.8) { var k = (t - 0.8) / 0.2; return Math.sqrt(Math.max(0, 1 - k * k)); }
      return 0.92 + 0.08 * Math.min(1, t / 0.1);
    }
    function rib(t) { return 7 * Math.pow(1 - t, 0.7) + 0.8; }
    var SLANT = 0.5, N = 160, notch = Math.min(4.8, 0.6 * L / N);
    function edge(s, tears) {
      var pts = [];
      for (var i = 0; i <= N; i++) {
        var t = i / N, u = t * L, h = hw * half(t) * (1 + 0.012 * Math.sin(t * 41 + s * 2));
        pts.push(P(u, s * h));
        for (var k = 0; k < tears.length; k++) {
          if (i === Math.round(tears[k][0] * N) && h > 30) {
            var d = h * tears[k][1];
            pts.push(P(u + notch / 2 - SLANT * d, s * (h - d)), P(u + notch, s * h));
          }
        }
      }
      return pts;
    }
    var outline = 'M' + edge(-1, [[0.23, 0.38], [0.55, 0.26], [0.72, 0.42]]).join('L') + 'L' +
      edge(1, [[0.17, 0.32], [0.43, 0.48], [0.62, 0.26]]).reverse().join('L') + 'Z';
    var ra = [], rb = [];
    for (var i = 0; i <= 60; i++) { var t = 0.97 * i / 60; ra.push(P(t * L, -rib(t))); rb.push(P(t * L, rib(t))); }
    var dark = '', light = '';
    for (var u = 5, n = 0; u < L * 0.985; u += (L > 900 ? 7 : 5.5), n++) {
      var tt = u / L, m = rib(tt), h = hw * half(tt);
      for (var s = -1; s <= 1; s += 2) {
        var seg = 'M' + P(u, s * m) + 'L' + P(u + SLANT * (h - m), s * (h + 3));
        if (n % 3) dark += seg; else light += seg;
      }
    }
    var A = Q(L / 2, -hw), B = Q(L / 2, hw), G = Q(L / 2, -hw * 0.95), M = Q(L / 2, 0), w = c.warm;
    var lg = function (gid, a, b, stops) {
      return '<linearGradient id="' + gid + '" gradientUnits="userSpaceOnUse" x1="' + f1(a[0]) + '" y1="' + f1(a[1]) + '" x2="' + f1(b[0]) + '" y2="' + f1(b[1]) + '">' + stops + '</linearGradient>';
    };
    return '<svg class="' + cls + '" viewBox="0 0 ' + c.W + ' ' + c.H + '" aria-hidden="true"><defs>' +
      lg(id + 'B', A, B, '<stop offset="0" stop-color="#1e4b1b"/><stop offset=".36" stop-color="#2e7027"/><stop offset=".5" stop-color="#3f8a33"/><stop offset=".64" stop-color="#2e7027"/><stop offset="1" stop-color="#1b4418"/>') +
      lg(id + 'G', G, M, '<stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".55" stop-color="#fff" stop-opacity=".09"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>') +
      '<radialGradient id="' + id + 'W" gradientUnits="userSpaceOnUse" cx="' + w[0] + '" cy="' + w[1] + '" r="' + w[2] + '"><stop offset="0" stop-color="#ffb35c" stop-opacity=".34"/><stop offset="1" stop-color="#ffb35c" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="' + id + 'S" cx=".45" cy=".35" r=".7"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#d6d3c4"/></radialGradient>' +
      '<linearGradient id="' + id + 'P" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5dbb40"/><stop offset="1" stop-color="#22701c"/></linearGradient>' +
      '<clipPath id="' + id + 'C"><path d="' + outline + '"/></clipPath></defs>' +
      '<path d="' + outline + '" fill="url(#' + id + 'B)"/>' +
      '<g clip-path="url(#' + id + 'C)">' +
        '<path d="' + dark + '" stroke="#0f3a12" stroke-opacity=".3" stroke-width="1.1" fill="none"/>' +
        '<path d="' + light + '" stroke="#c9f0a0" stroke-opacity=".13" stroke-width=".9" fill="none"/>' +
        '<rect width="' + c.W + '" height="' + c.H + '" fill="url(#' + id + 'G)"/>' +
        '<rect width="' + c.W + '" height="' + c.H + '" fill="url(#' + id + 'W)"/></g>' +
      '<path d="M' + ra.join('L') + 'L' + rb.reverse().join('L') + 'Z" fill="#b9cf7e"/>' +
      '<path d="M' + P(0, 0) + 'L' + P(L * 0.96, 0) + '" stroke="#7e9a48" stroke-width="1.1" opacity=".8"/>' +
      '<path d="' + outline + '" fill="none" stroke="#a8dc7a" stroke-opacity=".3" stroke-width="1.2"/>' +
      garnishSVG(c.garnish, id) + '</svg>';
  }

  function buildFeast(sec) {
    var figs = $$('.acti-fig figure', sec);
    var row = $('.container > .row', sec);
    if (!figs.length || !row) return null;

    var feast = el('div', 'hp-feast');
    var leaf = deco(el('div', 'hp-feast__leaf', leafSVG(FEAST.wide, 'hpLfW', 'is-wide') + leafSVG(FEAST.tall, 'hpLfT', 'is-tall')));
    feast.appendChild(leaf);
    var wide = feastPlaces(FEAST.wide), tall = feastPlaces(FEAST.tall);
    figs.forEach(function (fig, i) {
      var a = wide[i % wide.length], b = tall[i % tall.length], st = fig.style;
      fig.classList.add('hp-plate');
      st.setProperty('--x', a.x); st.setProperty('--y', a.y); st.setProperty('--d', a.d);
      st.setProperty('--mx', b.x); st.setProperty('--my', b.y); st.setProperty('--md', b.d);
      var link = $('a', fig);
      /* the link already points at the full-size photo: show it once loaded */
      if (link && link.getAttribute('href')) {
        var hi = deco(el('span', 'hp-dish__hi'));
        hi.setAttribute('data-src', link.getAttribute('href'));
        link.appendChild(hi);
      }
      /* the food is hot */
      var steam = deco(el('span', 'hp-plate__steam', '<i></i><i></i>'));
      $$('i', steam).forEach(function (w, k) {
        w.style.setProperty('--x', f1(rand(18, 46) + k * 8) + '%');
        w.style.setProperty('--sx', f1(rand(-18, 18)) + '%');
        w.style.setProperty('--t', f1(rand(4.2, 6)) + 's');
        w.style.setProperty('--dl', f1(-rand(0, 6)) + 's');
      });
      fig.appendChild(steam);
      feast.appendChild(fig);
    });
    row.insertBefore(feast, row.children[1] || null);
    sec.classList.add('hp-menu-on');

    var loaded = false;
    return {
      el: feast, leaf: leaf, cards: figs,
      live: function (on) {
        if (!on || loaded) return;
        loaded = true;
        $$('.hp-dish__hi', feast).forEach(function (hi) {
          var src = hi.getAttribute('data-src'), im = new Image();
          im.onload = function () { hi.style.backgroundImage = 'url("' + src + '")'; hi.classList.add('is-ready'); };
          im.src = src;
        });
      }
    };
  }

  /* gentle parallax inside photos (they are 116% tall in CSS on desktop) */
  function imageDepth(tiles, amp) {
    tiles.forEach(function (t) {
      var img = $('figure img', t);
      if (img) gsap.fromTo(img, { yPercent: -amp }, { yPercent: amp, ease: 'none', scrollTrigger: scrub(t, 0.6) });
    });
  }

  /* ------------------------------------------------------------------
     E. Aranyer Din Ratri — river, boat, forest edge, routes
     ------------------------------------------------------------------ */
  /* the safari jeep, seen from above, pointing right */
  var JEEP = '<svg viewBox="0 0 56 30" aria-hidden="true">' +
    '<rect x="9" y="0.5" width="9" height="4" rx="1.5" fill="#111"/><rect x="38" y="0.5" width="9" height="4" rx="1.5" fill="#111"/>' +
    '<rect x="9" y="25.5" width="9" height="4" rx="1.5" fill="#111"/><rect x="38" y="25.5" width="9" height="4" rx="1.5" fill="#111"/>' +
    '<circle cx="4.5" cy="15" r="4.5" fill="#1b1b1b"/><circle cx="4.5" cy="15" r="2" fill="#444"/>' +
    '<rect x="5" y="3" width="46" height="24" rx="6" fill="#56693a"/>' +
    '<rect x="11" y="5.5" width="19" height="19" rx="2.5" fill="#3d4c29"/>' +
    '<path d="M13 9h15M13 15h15M13 21h15" stroke="#2f3b20" stroke-width="1"/>' +
    '<rect x="32" y="5.5" width="9" height="19" rx="2.5" fill="#a9c6cc" opacity=".9"/>' +
    '<rect x="43" y="6" width="6" height="18" rx="2" fill="#4a5c31"/>' +
    '<circle class="hp-hl" cx="50.5" cy="7.5" r="1.9" fill="#fff4c4"/><circle class="hp-hl" cx="50.5" cy="22.5" r="1.9" fill="#fff4c4"/>' +
    '</svg>';

  /* road through the forest: desktop climbs from the bottom-left to the resort
     gate at the top-right; on phones it runs down the left to the resort below */
  var ROAD = {
    wide: { vb: [1600, 700], d: 'M60,690C160,640 230,565 340,560C530,552 610,450 820,425C1010,402 1040,285 1170,270C1230,262 1260,220 1290,180' },
    tall: { vb: [60, 1000], d: 'M30,-20C55,120 5,240 30,360S55,600 30,720S5,900 30,1000' }
  };

  /* the resort at the end of the road, at dusk: two blocks with red roofs,
     lit windows, palms and the teal gate the road runs into (gate at x≈25%) */
  var RESORT = '<svg viewBox="0 0 360 230" aria-hidden="true">' +
    '<defs><linearGradient id="hpThatch" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9a7740"/><stop offset="1" stop-color="#6e5228"/></linearGradient>' +
    '<linearGradient id="hpPool" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2f9fb8"/><stop offset="1" stop-color="#6cc9d8"/></linearGradient></defs>' +
    /* lawn */
    '<ellipse cx="200" cy="212" rx="172" ry="16" fill="#0f2a22"/>' +
    /* left cottage, golpata thatch */
    '<rect x="84" y="168" width="52" height="40" fill="#d9c8a4"/><rect x="104" y="184" width="12" height="24" fill="#5a3f22"/>' +
    '<path d="M74,170L110,134L146,170Z" fill="url(#hpThatch)"/><path d="M84,162L136,162M92,154L128,154M100,146L120,146" stroke="#5c431f" stroke-width="1.2"/>' +
    '<rect class="hp-win" x="90" y="178" width="9" height="10" rx="1" fill="#ffcf6e"/><rect class="hp-win" x="121" y="178" width="9" height="10" rx="1" fill="#ffcf6e"/>' +
    /* main lodge: two floors, a verandah on columns, terracotta hip roof */
    '<rect x="150" y="104" width="138" height="44" fill="#e6eeee"/>' +
    '<rect x="142" y="148" width="156" height="60" fill="#eef3f2"/>' +
    '<path d="M136,150L304,150L296,140L144,140Z" fill="#9a3626"/>' +
    '<path d="M142,106L219,70L296,106Z" fill="#b8412f"/><path d="M142,106L296,106L292,111L146,111Z" fill="#8e2f22"/>' +
    '<g fill="#cfd9d7"><rect x="150" y="150" width="3" height="58"/><rect x="186" y="150" width="3" height="58"/><rect x="222" y="150" width="3" height="58"/><rect x="258" y="150" width="3" height="58"/><rect x="292" y="150" width="3" height="58"/></g>' +
    '<rect x="142" y="150" width="156" height="4" fill="#6fb3c8"/>' +
    '<g class="hp-win" fill="#ffcf6e">' +
    '<rect x="160" y="116" width="14" height="20" rx="2"/><rect x="186" y="116" width="14" height="20" rx="2"/><rect x="212" y="116" width="14" height="20" rx="2"/><rect x="238" y="116" width="14" height="20" rx="2"/><rect x="264" y="116" width="14" height="20" rx="2"/>' +
    '<rect x="160" y="164" width="18" height="26" rx="2"/><rect x="196" y="164" width="18" height="26" rx="2"/><rect x="232" y="164" width="18" height="26" rx="2"/><rect x="268" y="164" width="18" height="26" rx="2"/>' +
    '</g>' +
    /* right cottage */
    '<rect x="304" y="174" width="44" height="34" fill="#d9c8a4"/><path d="M296,176L326,146L356,176Z" fill="url(#hpThatch)"/>' +
    '<rect class="hp-win" x="320" y="184" width="10" height="12" rx="1" fill="#ffcf6e"/>' +
    /* pool with loungers in front of the lodge */
    '<rect x="164" y="212" width="112" height="12" rx="6" fill="url(#hpPool)"/>' +
    '<path d="M176,217h20M210,220h26M246,216h16" stroke="rgba(255,255,255,.55)" stroke-width="1.2" stroke-linecap="round"/>' +
    '<g fill="#e9e1cf"><rect x="286" y="214" width="16" height="4" rx="2"/><rect x="306" y="214" width="16" height="4" rx="2"/></g>' +
    /* palms */
    '<g fill="#173f2c"><path d="M68,210c2-34 0-58-5-80l4-1c6 22 7 47 5 81z"/><path d="M64,130c-12-7-26-5-34 4 10-4 22-2 32 4zM64,130c3-12 14-19 26-19-10 4-19 11-22 21zM64,130c12-5 26-2 33 7-10-5-22-5-31-3z"/>' +
    '<path d="M352,210c-1-26 1-46 5-62l3 1c-4 17-5 37-4 61z"/><path d="M357,148c-9-7-20-7-27 0 8-2 18-1 26 3zM357,148c3-10 12-15 21-14-8 3-15 9-18 17z"/></g>' +
    /* flag on the lodge roof, carrying the resort's logo */
    '<rect x="217.5" y="14" width="3" height="58" fill="#c9b07a"/><circle cx="219" cy="13" r="2.6" fill="#e6c36a"/>' +
    '<g class="hp-flag"><path d="M220.5,16h56l-6,18 6,18h-56z" fill="#105248" stroke="#cd8d03" stroke-width="1"/>' +
    '<image href="images/foot-logo.png" x="224" y="19" width="40" height="31" preserveAspectRatio="xMidYMid meet"/></g>' +
    /* entrance gate the road runs into (x≈12%), with the logo on its board */
    '<g fill="#1b7c6e"><rect x="27" y="150" width="7" height="62"/><rect x="52" y="150" width="7" height="62"/><path d="M23,152Q43,126 63,152L63,158Q43,134 23,158Z"/></g>' +
    '<rect x="29" y="160" width="28" height="22" rx="2" fill="#0d3b33" stroke="#cd8d03" stroke-width=".8"/>' +
    '<image href="images/foot-logo.png" x="31" y="162" width="24" height="18" preserveAspectRatio="xMidYMid meet"/>' +
    '<circle class="hp-lamp" cx="30" cy="146" r="3.2" fill="#ffd27a"/><circle class="hp-lamp" cx="56" cy="146" r="3.2" fill="#ffd27a"/>' +
    '</svg>';
  /* where the road meets the gate inside the resort drawing (fractions of its box) */
  var RESORT_GATE = [0.12, 0.93];

  /* scatter forest round the road: rounded crowns in deep greens, larger and
     brighter towards the front, kept off the road, the stops and the resort */
  /* W/H: the forest layer (full screen width); offX: where the stage starts inside it;
     sw/sh: the stage size the road is drawn to; keepOut boxes are in stage coordinates */
  function forestSVG(W, H, offX, sw, sh, samples, vb, keepOut) {
    if (!W || !H) return '';
    var sx = sw / vb[0], sy = sh / vb[1];
    var pts = samples.map(function (s) { return [offX + s[0] * sx, s[1] * sy]; });
    keepOut = keepOut.map(function (b) { return [b[0] + offX, b[1], b[2] + offX, b[3]]; });
    var seed = 31;
    var R = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    var greens = ['#0d2a21', '#11332a', '#163d31', '#1c4838', '#245441', '#2e6249'];
    var trees = [];
    for (var n = 0; n < 1400 && trees.length < 130; n++) {
      var x = R() * W, y = R() * H;
      var depth = y / H;                                        /* nearer the bottom = nearer the viewer */
      var r = 14 + depth * 26 + R() * 10;
      var ok = true;
      for (var i = 0; i < pts.length && ok; i += 3) { var dx = pts[i][0] - x, dy = pts[i][1] - y; if (dx * dx + dy * dy < Math.pow(r + 34, 2)) ok = false; }
      for (var j = 0; j < keepOut.length && ok; j++) { var b = keepOut[j]; if (x > b[0] - r && x < b[2] + r && y > b[1] - r && y < b[3] + r) ok = false; }
      for (var t = 0; t < trees.length && ok; t++) { var q = trees[t]; if (Math.hypot(q[0] - x, q[1] - y) < (q[2] + r) * 0.8) ok = false; }
      if (ok) trees.push([x, y, r, depth]);
    }
    trees.sort(function (a, b) { return a[1] - b[1]; });        /* far ones first */
    var s = '<svg class="hp-trip__forest" viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true">';
    trees.forEach(function (tr) {
      var x = tr[0], y = tr[1], r = tr[2], g = Math.min(greens.length - 2, Math.floor(tr[3] * 4 + R() * 2));
      s += '<rect x="' + f1(x - r * 0.08) + '" y="' + f1(y + r * 0.4) + '" width="' + f1(r * 0.16) + '" height="' + f1(r * 0.6) + '" fill="#1a1410"/>';
      s += '<ellipse cx="' + f1(x) + '" cy="' + f1(y + r * 0.62) + '" rx="' + f1(r * 0.9) + '" ry="' + f1(r * 0.22) + '" fill="#050d0b" opacity=".5"/>';
      for (var c = 0; c < 4; c++) {
        var cx = x + (R() - 0.5) * r * 0.9, cy = y + (R() - 0.6) * r * 0.7, cr = r * (0.5 + R() * 0.3);
        s += '<circle cx="' + f1(cx) + '" cy="' + f1(cy) + '" r="' + f1(cr) + '" fill="' + greens[g] + '"/>';
      }
      s += '<circle cx="' + f1(x + r * 0.22) + '" cy="' + f1(y - r * 0.28) + '" r="' + f1(r * 0.32) + '" fill="' + greens[g + 1] + '"/>';
    });
    return s + '</svg>';
  }

  /* The resort flag as thin vertical strips of the cloth, each an HTML layer that
     rises and falls a little later than the one before it, and further the nearer
     it is to the free end: a wave runs along the flag. CSS moves the strips (on the
     compositor), so the waving never repaints the page. The logo sits on top, still.
     Box: the cloth (x 220.5-276.5, y 16-52 in the drawing) plus its stroke. */
  var FLAG_BOX = [220, 15.5, 57, 37], FLAG_N = 14;
  function flagStrips(resort) {
    var g = $('.hp-flag', resort);
    if (!g) return;
    var b = FLAG_BOX, pc = function (v, of) { return f1(v / of * 100) + '%'; };
    var cloth = '<svg viewBox="' + b.join(' ') + '" preserveAspectRatio="none" aria-hidden="true"><path d="M220.5,16h56l-6,18 6,18h-56z" fill="#105248" stroke="#cd8d03" stroke-width="1"/></svg>';
    var html = '';
    for (var i = 0; i < FLAG_N; i++) html += '<i style="--i:' + i + ';--u:' + ((i + 0.5) / FLAG_N).toFixed(3) + '"><b>' + cloth + '</b></i>';
    html += '<img src="images/foot-logo.png" alt="" style="left:' + pc(224 - b[0], b[2]) + ';top:' + pc(19 - b[1], b[3]) + ';width:' + pc(40, b[2]) + ';height:' + pc(31, b[3]) + '">';
    var flag = deco(el('div', 'hp-flagx', html));
    flag.style.left = pc(b[0], 360);
    flag.style.top = pc(b[1], 230);
    flag.style.width = pc(b[2], 360);
    flag.style.height = pc(b[3], 230);
    resort.appendChild(flag);
    resort.classList.add('hp-flag-on');
  }

  function buildSafari(sec) {
    var loops = new Loops();
    var fx = layer(sec, 'safari',
      '<div class="hp-sky"></div>' +
      '<div class="hp-fronds hp-fronds--l">' + frondsSVG('#020b09') + '</div>' +
      '<div class="hp-fronds hp-fronds--r">' + frondsSVG('#020b09') + '</div>');

    /* ---- the road trip: the three existing trip cards become stops along a forest road ---- */
    var row = $('.container > .row', sec);
    /* the drive runs Hourly -> Half Day -> Full Day (the markup lists them the other way) */
    var cards = $$('.root-details', sec).reverse();
    var STOP_X = [340, 820, 1060];          /* where on the road (viewBox x) each stop stands, wide screens */
    var stage = el('div', 'hp-trip');
    var wide = window.matchMedia('(min-width: 992px)').matches;
    var road = wide ? ROAD.wide : ROAD.tall;
    stage.innerHTML =
      '<svg class="hp-trip__road" viewBox="0 0 ' + road.vb[0] + ' ' + road.vb[1] + '" preserveAspectRatio="none" aria-hidden="true">' +
      '<path class="hp-road-edge" vector-effect="non-scaling-stroke" d="' + road.d + '"/>' +
      '<path class="hp-road-base" vector-effect="non-scaling-stroke" d="' + road.d + '"/>' +
      '<path class="hp-road-line" vector-effect="non-scaling-stroke" d="' + road.d + '"/>' +
      '<path class="hp-road-trail" vector-effect="non-scaling-stroke" pathLength="1000" d="' + road.d + '"/></svg>' +
      '<div class="hp-jeep" aria-hidden="true"><span class="hp-jeep__beam"></span>' + JEEP + '</div>';
    var stops = cards.map(function (card, i) {
      var stop = el('div', 'hp-stop hp-stop--' + (i + 1));
      stop.innerHTML = '<span class="hp-stop__pin" aria-hidden="true"></span><span class="hp-stop__post" aria-hidden="true"></span>';
      stop.appendChild(card);
      stage.appendChild(stop);
      return stop;
    });
    row.insertBefore(stage, row.children[1] || null);
    sec.classList.add('hp-trip-on');
    /* the forest scene replaces the tiger GIF that used to be this section's background */
    sec.removeAttribute('data-src');
    sec.classList.remove('lazy');
    sec.style.backgroundImage = 'none';
    var resort = deco(el('div', 'hp-resort', RESORT));
    stage.appendChild(resort);
    var forestBox = deco(el('div', 'hp-trip__forestwrap'));
    stage.insertBefore(forestBox, stage.firstChild);

    var svgRoad = $('.hp-trip__road', stage);
    var path = $('.hp-road-base', stage), trail = $('.hp-road-trail', stage), jeep = $('.hp-jeep', stage);
    /* the road's own box inside the stage (on phones it is a narrow strip on the left) */
    function roadBox() { var r = svgRoad.getBoundingClientRect(), b = stage.getBoundingClientRect(); return { x: r.left - b.left, y: r.top - b.top, w: r.width, h: r.height, sl: b.left, st: b.top }; }
    var L = path.getTotalLength();
    var samples = [];
    for (var k = 0; k <= 300; k++) { var pt = path.getPointAtLength(L * k / 300); samples.push([pt.x, pt.y]); }

    /* where along the road (0..1) each stop sits */
    var marks = [];
    function measure() {
      var rb = roadBox();
      if (wide) {
        /* stand each stop on the road, and the resort with its gate at the road's end */
        stops.forEach(function (stop, i) {
          var best = samples[0], bd = 1e9;
          samples.forEach(function (sp) { var d = Math.abs(sp[0] - STOP_X[i]); if (d < bd) { bd = d; best = sp; } });
          stop.style.left = (best[0] / road.vb[0] * 100) + '%';
          stop.style.top = (best[1] / road.vb[1] * 100) + '%';
        });
        var end = samples[samples.length - 1];
        var gx = rb.x + end[0] / road.vb[0] * rb.w, gy = rb.y + end[1] / road.vb[1] * rb.h;
        resort.style.left = Math.round(gx - resort.offsetWidth * RESORT_GATE[0]) + 'px';
        resort.style.top = Math.round(gy - resort.offsetHeight * RESORT_GATE[1]) + 'px';
        fitCards();
      } else {
        /* phones: the road runs down beside the cards and bends, so each stop's
           pin is slid sideways onto the middle of the road at its height */
        stops.forEach(function (stop) {
          var pin = $('.hp-stop__pin', stop);
          pin.style.left = '';
          var r = pin.getBoundingClientRect();
          var py = (r.top + r.height / 2 - rb.st - rb.y) / rb.h * road.vb[1];
          var best = samples[0], bd = 1e9;
          samples.forEach(function (s) { var d = Math.abs(s[1] - py); if (d < bd) { bd = d; best = s; } });
          var tx = best[0] / road.vb[0] * rb.w + rb.x + rb.sl;
          pin.style.left = Math.round(parseFloat(getComputedStyle(pin).left) + tx - (r.left + r.width / 2)) + 'px';
        });
      }
      marks = stops.map(function (stop) {
        var pin = $('.hp-stop__pin', stop).getBoundingClientRect();
        var px = (pin.left + pin.width / 2 - rb.sl - rb.x) / rb.w * road.vb[0], py = (pin.top + pin.height / 2 - rb.st - rb.y) / rb.h * road.vb[1];
        var best = 0, bd = 1e9;
        samples.forEach(function (s, idx) { var d = wide ? Math.abs(s[0] - px) : Math.abs(s[1] - py); if (d < bd) { bd = d; best = idx; } });
        return best / 300;
      });
    }

    /* short screens (laptops ~650-800px tall): the cards are drawn smaller (CSS zoom,
       --tz) so each stays inside the map: none rises into the heading or sinks under
       the booking bar. Each card hangs above or below its stop at a fixed distance, so
       at zoom z it reaches stopY -/+ z x (its reach at zoom 1). */
    function fitCards() {
      stage.style.setProperty('--tz', '1');
      stage.classList.add('is-fitting');            /* measure the cards at full size, unscaled */
      var b = stage.getBoundingClientRect(), z = 1;
      stops.forEach(function (stop) {
        var s = stop.getBoundingClientRect().top - b.top;
        var c = $('.root-details', stop).getBoundingClientRect();
        var top = c.top - b.top, bot = c.bottom - b.top;
        if (bot <= s) { if (s - top > 0) z = Math.min(z, (s - 24) / (s - top)); }
        else if (bot - s > 0) z = Math.min(z, (b.height - 10 - s) / (bot - s));
      });
      stage.classList.remove('is-fitting');
      stage.style.setProperty('--tz', Math.max(0.66, Math.min(1, z)).toFixed(3));
    }

    function plantForest() {
      if (!wide) { forestBox.innerHTML = ''; return; }
      var b = stage.getBoundingClientRect();
      var box = function (e, pad) { var r = e.getBoundingClientRect(); return [r.left - b.left - pad, r.top - b.top - pad, r.right - b.left + pad, r.bottom - b.top + pad]; };
      var keep = stops.map(function (st) { return box($('.root-details', st), 14); });
      keep.push(box(resort, 4));
      keep.push([0, b.height * 0.86, b.width * 0.08, b.height]);          /* the jeep's starting spot */
      var fw = forestBox.getBoundingClientRect();
      forestBox.innerHTML = forestSVG(fw.width, fw.height, b.left - fw.left, b.width, b.height, samples, road.vb, keep);
    }

    var state = { p: 0 };
    function drive() {
      var rb = roadBox(), sx = rb.w / road.vb[0], sy = rb.h / road.vb[1];
      var a = path.getPointAtLength(Math.max(0, state.p * L)), b = path.getPointAtLength(Math.min(L, state.p * L + 4));
      gsap.set(jeep, { x: rb.x + a.x * sx, y: rb.y + a.y * sy, rotation: Math.atan2((b.y - a.y) * sy, (b.x - a.x) * sx) * 57.2958 });
      trail.style.strokeDashoffset = (1000 * (1 - state.p)).toFixed(1);
      resort.classList.toggle('is-lit', state.p > 0.97);
      /* parked at the gate: headlights off */
      jeep.classList.toggle('is-parked', state.p > 0.985);
      stops.forEach(function (stop, i) {
        var on = state.p >= marks[i] - 0.012;
        if (on !== stop.classList.contains('is-reached')) {
          stop.classList.toggle('is-reached', on);
          if (on && !REDUCE) gsap.fromTo($$('h4, li', stop), { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: 0.5, stagger: 0.06, ease: 'power2.out', overwrite: true, clearProps: 'opacity,transform' });
        }
        stop.classList.toggle('is-here', on && (i === stops.length - 1 || state.p < marks[i + 1] - 0.012));
      });
    }

    if (!REDUCE) {
      flock($('.hp-sky', fx), loops, SMALL ? 3 : 6, 16, [0.05, 0.3], [24, 32], 1);
      /* the palm fronds sway: CSS animations (.hp-fronds--l/--r) */
      /* the resort flag flies (see flagStrips): a wave runs along the cloth, still
         at the pole and widest at the free end; the logo stays put */
      flagStrips(resort);

      /* the jeep idles with a small engine shudder: a CSS animation (.hp-jeep svg) */
    }

    if (REDUCE) {
      liveZone(sec, loops);
      /* no driving: every stop is shown, the jeep waits at the end of the road */
      requestAnimationFrame(function () { measure(); plantForest(); state.p = 1; drive(); });
      return;
    }

    /* heading: letters arrive from the centre like a film title */
    var h2 = $('h2', sec);
    var chars = splitChars(h2);
    gsap.timeline({ scrollTrigger: trig($('.room-hed', sec), 'top 85%') })
      .from(chars, { opacity: 0, scale: 1.7, duration: 1.2, ease: 'power3.out', stagger: { each: 0.03, from: 'center' } })
      .from($$('.hp-fronds', fx), { yPercent: 40, opacity: 0, duration: 1.8, ease: 'power3.out' }, 0);

    /* scrolling drives the jeep: on wide screens the section holds while it drives,
       on phones the road runs down beside the cards and the jeep follows the scroll */
    gsap.to(state, {
      p: 1, ease: 'none',
      onUpdate: drive,
      scrollTrigger: wide
        ? { trigger: sec, start: 'top top', end: '+=220%', pin: true, pinSpacing: true, scrub: 0.8, anticipatePin: 1, invalidateOnRefresh: true, refreshPriority: PRIO, onRefresh: function () { measure(); plantForest(); drive(); } }
        : { trigger: stage, start: 'top 70%', end: 'bottom 60%', scrub: 0.6, invalidateOnRefresh: true, refreshPriority: PRIO, onRefresh: function () { measure(); drive(); } }
    });
    /* the section itself is pinned, so its pin-spacer spans the whole drive: use that
       as the on-screen zone, or the loops (flag, birds) would stop half-way */
    liveZone(sec, loops, null, wide && sec.parentElement && sec.parentElement.classList.contains('pin-spacer') ? sec.parentElement : sec);
    measure();
    plantForest();
    drive();
    var rz = 0;
    window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { measure(); plantForest(); drive(); }, 200); });
  }

  /* ------------------------------------------------------------------
     F. Activities — a small moving glyph for each activity
     ------------------------------------------------------------------ */
  /* Each glyph is a stack of same-size SVG layers: the still drawing plus one
     layer per moving part. Only whole layers move (CSS transform/opacity),
     so the browser composites them instead of re-laying out the SVG. */
  var WAVE = function (y) { return '<path d="M-8,' + y + 'q2-2.5 4,0t4,0t4,0t4,0t4,0t4,0t4,0t4,0t4,0t4,0t4,0t4,0t4,0t4,0"/>'; };
  function glyph(base, layers) {
    var s = '<svg class="hp-ly" viewBox="0 0 48 48">' + base + '</svg>';
    layers.forEach(function (l) { s += '<svg class="hp-ly ' + l[0] + '" viewBox="0 0 48 48">' + l[1] + '</svg>'; });
    return s;
  }
  var ICONS = {
    cycle: glyph('<path d="M14 30l6-11h10l-6 11zM30 19l4 11M20 19l-1.5-3M16.5 16h4.5M30 19l1-3.5h3"/>', [
      ['hp-ly--whl-a', '<circle cx="14" cy="30" r="7.5"/><path d="M14 23v14M7 30h14M9 25l10 10M19 25L9 35" stroke-width=".7"/>'],
      ['hp-ly--whl-b', '<circle cx="34" cy="30" r="7.5"/><path d="M34 23v14M27 30h14M29 25l10 10M39 25L29 35" stroke-width=".7"/>']]),
    badminton: glyph('<g transform="rotate(-35 17 18)"><ellipse cx="17" cy="15" rx="7" ry="9"/><path d="M17 24v15"/><path d="M12 11h10M11 15h12M12 19h10M17 6v18" stroke-width=".6"/></g>', [
      ['hp-ly--shut', '<path d="M0 0l-3.5-6.5h7z" stroke-width="1.1"/><circle cx="0" cy="1.2" r="1.6"/>']]),
    pool: glyph('<path d="M15 9v20M25 9v20M15 14h10M15 20h10M15 9q0-3 3-3M25 9q0-3 3-3"/>', [
      ['hp-ly--wv', WAVE(32)], ['hp-ly--wv2', WAVE(38)]]),
    carrom: glyph('<rect x="8" y="8" width="32" height="32" rx="3"/><circle cx="12" cy="12" r="1.6"/><circle cx="36" cy="12" r="1.6"/><circle cx="12" cy="36" r="1.6"/><circle cx="36" cy="36" r="1.6"/>', [
      ['hp-ly--coin', '<circle cx="24" cy="22" r="2.6"/>'], ['hp-ly--striker', '<circle cx="24" cy="33" r="3.4"/>']]),
    hall: glyph('<rect x="19" y="8" width="10" height="18" rx="5"/><path d="M15 21a9 9 0 0 0 18 0M24 30v8M18 38h12"/>', [
      ['hp-ly--sw', '<path d="M36 14a10 10 0 0 1 0 13M12 14a10 10 0 0 0 0 13"/>'],
      ['hp-ly--sw2', '<path d="M40 10a16 16 0 0 1 0 21M8 10a16 16 0 0 0 0 21"/>']]),
    fishing: glyph('<path d="M7 41L30 8"/><path d="M30 8q6 5 6 10" stroke-width=".9"/><path d="M22 31h24" stroke-width=".8"/>', [
      ['hp-ly--float', '<path d="M36 18v3"/><ellipse cx="36" cy="24.5" rx="2.2" ry="3"/>'],
      ['hp-ly--rip', '<ellipse cx="36" cy="31" rx="5" ry="1.3" stroke-width=".9"/>']]),
    paddle: glyph('', [
      ['hp-ly--boat', '<path d="M8 30h32l-4 6H12z"/><path d="M13 30V20M35 30V20M10 20h28l-3-5H13z"/>'],
      ['hp-ly--wv', WAVE(40)]])
  };
  function activityKind(caption) {
    var c = (caption || '').toLowerCase();
    if (c.indexOf('cycl') > -1) return 'cycle';
    if (c.indexOf('badminton') > -1) return 'badminton';
    if (c.indexOf('pool') > -1 || c.indexOf('swim') > -1) return 'pool';
    if (c.indexOf('carrom') > -1) return 'carrom';
    if (c.indexOf('conference') > -1 || c.indexOf('hall') > -1) return 'hall';
    if (c.indexOf('fish') > -1 || c.indexOf('angling') > -1) return 'fishing';
    if (c.indexOf('paddle') > -1 || c.indexOf('boat') > -1) return 'paddle';
    return null;
  }

  /* Activities as an expanding accordion: the seven existing figures (links,
     images, captions) are laid side by side as tall panels; the one under the
     pointer (or tapped) opens wide with its animated glyph, the others stay
     narrow with their name running up the side. Nothing is added or rewritten. */
  function buildActivities(sec) {
    var loops = new Loops();
    var figs = $$('.acti-fig figure', sec);
    var row = $('.container > .row', sec);
    if (!figs.length || !row) return;

    var acc = el('div', 'hp-acc');
    var panels = figs.map(function (fig, i) {
      var cap = $('figcaption', fig), a = $('a', fig);
      var name = cap ? cap.textContent.trim() : '';
      fig.classList.add('hp-acc__panel');
      fig.setAttribute('data-label', name);            /* the narrow panel shows its own caption sideways */
      fig.setAttribute('data-no', (i < 9 ? '0' : '') + (i + 1));
      fig.setAttribute('tabindex', '-1');
      /* the link already points at the full-size photo: show it once loaded */
      if (a && a.getAttribute('href')) {
        var hi = deco(el('span', 'hp-dish__hi'));
        hi.setAttribute('data-src', a.getAttribute('href'));
        a.appendChild(hi);
      }
      var kind = activityKind(name);
      if (kind) {
        fig.appendChild(deco(el('span', 'hp-ico hp-ico--' + kind, ICONS[kind])));
        if (kind === 'pool' || kind === 'paddle' || kind === 'fishing') fig.appendChild(deco(el('span', 'hp-tripple', '<i></i><i></i><i></i>')));
      }
      acc.appendChild(fig);
      return fig;
    });
    row.insertBefore(acc, row.children[1] || null);
    sec.classList.add('hp-acc-on');

    var cur = -1;
    function open(i) {
      if (i === cur) return;
      cur = i;
      panels.forEach(function (p, k) { p.classList.toggle('is-open', k === i); });
    }
    panels.forEach(function (p, i) {
      p.addEventListener('mouseenter', function () { open(i); });
      var a = $('a', p);
      if (a) {
        a.addEventListener('focus', function () { open(i); });
        /* touch: the first tap opens the panel, the next one opens the photo */
        a.addEventListener('click', function (e) {
          if (cur !== i) { e.preventDefault(); e.stopImmediatePropagation(); open(i); }
        }, true);
      }
    });
    open(0);

    var loaded = false;
    liveZone(sec, loops, function (on) {
      if (!on || loaded) return;
      loaded = true;
      $$('.hp-dish__hi', acc).forEach(function (hi) {
        var src = hi.getAttribute('data-src'), im = new Image();
        im.onload = function () { hi.style.backgroundImage = 'url("' + src + '")'; hi.classList.add('is-ready'); };
        im.src = src;
      });
    });
    if (REDUCE) return;

    /* heading: words glide in, the brush line draws under them */
    var h2 = $('.heading h2', sec);
    var words = splitWords(h2);
    var tl = gsap.timeline({ scrollTrigger: trig($('.room-hed', sec)) })
      .from(words, { xPercent: 40, skewX: -14, opacity: 0, duration: 1.1, ease: 'power3.out', stagger: 0.08 })
      .from($('.view_btn', sec), { opacity: 0, x: 20, duration: 0.8, ease: 'power2.out' }, 0.4);
    drawLine(tl, h2, 0.3);

    /* the panels rise one after another like cards being dealt, the first opens */
    gsap.timeline({ scrollTrigger: trig(acc, 'top 85%') })
      .from(panels, { yPercent: 18, opacity: 0, duration: 1, ease: 'power3.out', stagger: 0.07, clearProps: 'transform,opacity' })
      .from(panels.map(function (p) { return $('a', p); }), { scale: 1.2, duration: 1.6, ease: 'expo.out', stagger: 0.07, clearProps: 'transform' }, 0);
  }

  /* ------------------------------------------------------------------
     Sundorboner Aahar + Honey — medallions roll in, bees at the honey
     ------------------------------------------------------------------ */
  function beeSVG(i) {
    /* wings are their own HTML layer, so their fast beat is composited */
    return '<span class="hp-bee__w"><svg viewBox="0 0 26 20">' +
      '<ellipse cx="11" cy="5.5" rx="4.6" ry="6" fill="rgba(235,245,255,.55)" stroke="rgba(255,255,255,.7)" stroke-width=".4"/>' +
      '<ellipse cx="15" cy="6" rx="3.8" ry="5" fill="rgba(235,245,255,.45)" stroke="rgba(255,255,255,.6)" stroke-width=".4"/></svg></span>' +
      '<svg viewBox="0 0 26 20"><defs><clipPath id="hpBee' + i + '"><ellipse cx="13" cy="12" rx="8" ry="5"/></clipPath></defs>' +
      '<ellipse cx="13" cy="12" rx="8" ry="5" fill="#e3a41c"/>' +
      '<g clip-path="url(#hpBee' + i + ')"><path d="M9 6v12M13 6v12M17 6v12" stroke="#24160a" stroke-width="1.9"/></g>' +
      '<circle cx="21.6" cy="11.6" r="3" fill="#24160a"/><path d="M5.2 12l-2.8.7 2.8.8z" fill="#24160a"/></svg>';
  }

  /* the tree at the right edge (a picture) with a wild honeycomb hanging under
     its lower-left branch (css: .hp-hive). The bees come and go through the
     comb's mouth: HIVE_MOUTH is where it is in the comb's own box. */
  var TREE_IMG = 'images/home/ahar-tree.webp?v=2';
  var HIVE_MOUTH = [0.5, 99 / 116];
  var HIVE = '<svg viewBox="76 274 88 116" aria-hidden="true"><defs>' +
    '<radialGradient id="hpHive" cx=".38" cy=".3" r=".75"><stop offset="0" stop-color="#e2a43f"/><stop offset=".6" stop-color="#b9792a"/><stop offset="1" stop-color="#7d4c18"/></radialGradient></defs>' +
    /* the stalk it hangs by, then a golden teardrop with ridges and a dark mouth */
    '<path d="M115,274h10l-2,16h-6z" fill="#3b2918"/>' +
    '<path d="M120,288C152,290 164,330 154,362C146,390 94,390 86,362C76,330 88,290 120,288Z" fill="url(#hpHive)"/>' +
    '<path d="M96,304Q120,298 144,304M88,320Q120,313 152,320M86,336Q120,329 154,336M88,352Q120,345 152,352M94,368Q120,362 146,368" fill="none" stroke="#7a4914" stroke-width="2" stroke-linecap="round" opacity=".7"/>' +
    '<path d="M102,300Q110,296 118,298" stroke="#f4c870" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".8"/>' +
    '<ellipse cx="120" cy="373" rx="8" ry="4.5" fill="#2a1708"/></svg>';

  /* where an element sits inside one of its positioned ancestors, from layout
     alone: entrance animations (transforms) do not move the answer */
  function posIn(node, root) {
    var x = 0, y = 0;
    while (node && node !== root) { x += node.offsetLeft; y += node.offsetTop; node = node.offsetParent; }
    return { x: x, y: y };
  }

  function buildAhar(sec) {
    var loops = new Loops();
    var items = $$('.ahar-im', sec);
    var honey = items.filter(function (it) { return /honey/i.test(it.textContent); })[0];
    var aahar = items.filter(function (it) { return it !== honey; })[0];

    if (aahar) {
      aahar.insertBefore(deco(el('div', 'hp-orbit', '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="48.5" fill="none" stroke="rgba(18,109,95,.45)" stroke-width=".5" stroke-dasharray="1.2 3"/>' +
        '<path d="M50,1.5c3,2 4,5 0,8c-4-3-3-6 0-8z" fill="#3d6a45"/><circle cx="98.5" cy="50" r="1.4" fill="#cd8d03"/><circle cx="1.5" cy="50" r="1.1" fill="#b3451c"/></svg>')), aahar.firstChild);
    }
    if (honey) honey.insertBefore(deco(el('div', 'hp-comb')), honey.firstChild);

    /* the tree with the hive, and the bees that live in it */
    var fx = layer(sec, 'ahar', '<div class="hp-hivetree"><div class="hp-hivetree__sway">' +
      '<img src="' + TREE_IMG + '" alt="" width="1080" height="1253" loading="lazy" decoding="async">' +
      '<span class="hp-hive">' + HIVE + '</span></div></div>');
    var tree = $('.hp-hivetree', fx), comb = $('.hp-hive', fx);
    var swarm = deco(el('div', 'hp-swarm'));
    sec.appendChild(swarm);

    var hive = { x: 0, y: 0 }, area = { w: 0, h: 0 }, honeyAt = null;
    function measureHive() {
      var c = posIn(comb, sec);
      hive.x = c.x + comb.offsetWidth * HIVE_MOUTH[0];
      hive.y = c.y + comb.offsetHeight * HIVE_MOUTH[1];
      area.w = sec.offsetWidth; area.h = sec.offsetHeight;
      var im = honey && honey.querySelector('img');
      if (im && im.offsetWidth) { var q = posIn(im, sec); honeyAt = { x: q.x + im.offsetWidth / 2, y: q.y + im.offsetHeight / 2, r: im.offsetWidth / 2 }; }
    }

    /* a few guard the hive, circling close; the rest fly out, roam, and come home */
    var guards = SMALL ? 2 : 3, foragers = SMALL ? 3 : 5;
    var bees = [];
    for (var i = 0; i < guards + foragers; i++) {
      var b = deco(el('span', 'hp-bee', beeSVG(i)));
      swarm.appendChild(b);
      bees.push(i < guards
        ? { el: b, guard: true, ph: rand(0, 6.28), sp: rand(1.1, 1.7), r: rand(26, 46), x: 0, y: 0 }
        : { el: b, guard: false, mode: 'rest', wait: rand(0.2, 3) + i * 0.7, x: 0, y: 0, t: 0 });
    }

    function bez(p0, p1, p2, p3, t) {
      var u = 1 - t;
      return { x: u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x,
               y: u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y };
    }
    function pickTarget() {
      /* somewhere in the section, now and then right round the honey */
      if (honeyAt && Math.random() < 0.4) {
        var a = rand(0, 6.28);
        return { x: honeyAt.x + Math.cos(a) * honeyAt.r * 1.25, y: honeyAt.y + Math.sin(a) * honeyAt.r * 1.1 };
      }
      return { x: area.w * rand(0.06, 0.78), y: area.h * rand(0.12, 0.85) };
    }
    function flight(from, to) {
      return { p0: from, p1: { x: from.x + rand(-160, 40), y: from.y + rand(-140, 60) }, p2: { x: to.x + rand(-120, 120), y: to.y + rand(-120, 80) }, p3: to };
    }

    var clock = 0;
    function tick(time, dtMs) {
      var dt = Math.min(dtMs, 50) / 1000;
      clock += dt;
      bees.forEach(function (bee) {
        var px = bee.x, py = bee.y, show = 1, s;
        if (bee.guard) {
          var t = clock * bee.sp + bee.ph;
          bee.x = hive.x + Math.cos(t) * bee.r + Math.sin(t * 2.7) * 6;
          bee.y = hive.y + 10 + Math.sin(t * 1.3) * bee.r * 0.55 + Math.cos(t * 3.3) * 4;
        } else if (bee.mode === 'rest') {
          bee.wait -= dt; show = 0;
          bee.x = hive.x; bee.y = hive.y;
          if (bee.wait <= 0) { bee.mode = 'out'; bee.t = 0; bee.dur = rand(3, 4.6); bee.path = flight({ x: hive.x, y: hive.y }, pickTarget()); }
        } else if (bee.mode === 'out' || bee.mode === 'back') {
          bee.t += dt / bee.dur;
          var k = Math.min(1, bee.t);
          s = bez(bee.path.p0, bee.path.p1, bee.path.p2, bee.path.p3, k);
          bee.x = s.x + Math.sin(clock * 9 + bee.dur) * 3; bee.y = s.y + Math.cos(clock * 11) * 3;
          if (bee.mode === 'out') show = Math.min(1, k * 8);
          else show = Math.min(1, (1 - k) * 8);
          if (k >= 1) {
            if (bee.mode === 'out') { bee.mode = 'hover'; bee.hold = rand(1.4, 3.2); bee.cx = bee.x; bee.cy = bee.y; bee.ph = rand(0, 6.28); }
            else { bee.mode = 'rest'; bee.wait = rand(0.6, 2.4); show = 0; }
          }
        } else if (bee.mode === 'hover') {
          bee.hold -= dt;
          var h = clock * 2.6 + bee.ph;
          bee.x = bee.cx + Math.cos(h) * 18 + Math.sin(h * 2.2) * 6;
          bee.y = bee.cy + Math.sin(h * 1.4) * 12;
          if (bee.hold <= 0) { bee.mode = 'back'; bee.t = 0; bee.dur = rand(2.8, 4); bee.path = flight({ x: bee.x, y: bee.y }, { x: hive.x, y: hive.y }); }
        }
        var vx = bee.x - px, vy = bee.y - py;
        if (Math.abs(vx) > 0.05) bee.face = vx < 0 ? -1 : 1;
        var tilt = Math.max(-25, Math.min(25, Math.atan2(vy, Math.abs(vx) + 0.001) * 57.3));
        gsap.set(bee.el, { x: bee.x, y: bee.y, scaleX: bee.face || 1, rotation: tilt * (bee.face || 1), opacity: show, scale: 0.55 + 0.45 * show });
      });
    }

    var ticking = false;
    liveZone(sec, loops, function (on) {
      if (REDUCE) return;
      if (on && !ticking) { measureHive(); gsap.ticker.add(tick); ticking = true; }
      if (!on && ticking) { gsap.ticker.remove(tick); ticking = false; }
    });
    window.addEventListener('resize', function () { if (ticking) measureHive(); });
    if (REDUCE) {
      /* still picture: the guards hang about the hive */
      requestAnimationFrame(function () {
        measureHive();
        bees.forEach(function (bee, i) { gsap.set(bee.el, { x: hive.x + (i - 1) * 34, y: hive.y + 18 - (i % 2) * 22, opacity: bee.guard ? 1 : 0 }); });
      });
      return;
    }

    /* the round medallions roll in from either side; the tree grows in from the right */
    items.forEach(function (it, i) {
      var img = $('img', it);
      gsap.timeline({ scrollTrigger: trig(it, 'top 86%') })
        .from(img, { x: i ? 140 : -140, rotation: i ? 200 : -200, opacity: 0, duration: 1.7, ease: 'expo.out', clearProps: 'transform,opacity' })
        .from($('.hp-orbit, .hp-comb', it), { scale: 0.6, opacity: 0, duration: 1.4, ease: 'power3.out' }, 0.5)
        .from($('h3', it), { y: 24, opacity: 0, duration: 0.9, ease: 'power2.out' }, 0.7);
    });
    /* the bees show once the tree has come in */
    gsap.timeline({ scrollTrigger: trig(sec, 'top 80%') })
      .from(tree, { xPercent: 30, opacity: 0, duration: 1.6, ease: 'power3.out' })
      .from(swarm, { opacity: 0, duration: 0.8, ease: 'power1.out' }, 1.1);
  }

  /* ------------------------------------------------------------------
     G. Edutourism — a field notebook: sketch draws itself, photos are placed
     ------------------------------------------------------------------ */
  var SKETCH = '<svg class="hp-sketch" viewBox="0 0 300 210">' +
    /* mangrove sprig */
    '<path pathLength="1" d="M40,200C70,160 104,120 150,92C188,70 228,56 270,50"/>' +
    '<path pathLength="1" d="M96,138C86,112 92,92 112,82C118,104 112,124 96,138Z"/>' +
    '<path pathLength="1" d="M128,108C134,80 154,66 176,66C170,90 154,104 128,108Z"/>' +
    '<path pathLength="1" d="M170,80C162,56 170,38 190,30C194,52 186,70 170,80Z"/>' +
    '<path pathLength="1" d="M206,62C216,40 236,32 256,36C246,56 228,64 206,62Z"/>' +
    '<path pathLength="1" d="M150,94C160,112 160,132 148,146C138,128 140,110 150,94Z"/>' +
    '<path pathLength="1" d="M112,82L96,138M176,66L128,108M190,30L170,80M256,36L206,62" stroke-width=".7"/>' +
    /* hanging propagules */
    '<path pathLength="1" d="M222,56C224,80 224,110 220,138C218,146 214,146 213,138C212,110 214,80 218,58"/>' +
    '<path pathLength="1" d="M240,52C244,72 246,94 243,114C242,120 238,120 237,114C236,94 236,72 236,54"/>' +
    /* a small fiddler crab on the mud line */
    '<path pathLength="1" d="M18,206H120" stroke-dasharray="1"/>' +
    '<ellipse pathLength="1" cx="76" cy="196" rx="12" ry="7"/>' +
    '<path pathLength="1" d="M66,200l-8,6M68,202l-5,8M86,200l8,6M84,202l5,8M88,192c8-4 14-4 18,2c-6,2-12,2-16,0"/>' +
    '<path pathLength="1" d="M72,189v-5M80,189v-5"/>' +
    /* field-note ticks */
    '<path class="hp-note" pathLength="1" d="M200,160h60M200,172h44M200,184h52"/>' +
    '</svg>';

  /* Edutourism — the seven field-trip photos fanned out like a hand of prints:
     the one in the middle is large, the others step away to both sides,
     smaller, tilted and shaded. The fan turns by itself (the gold line shows
     when) and with the arrows, a swipe, the arrow keys or a click on a side
     photo; a click on the middle photo opens it. Each photo appears once. */
  /* sharper web-sized copies for the fan; the lightbox still opens the originals */
  var EDU_IMG = [[/edutourism_01\./, 'edu-01'], [/edu-new-3\./, 'edu-02'], [/edu-new-1\./, 'edu-03'], [/edu-new-2\./, 'edu-04'],
    [/edutourism_05\./, 'edu-05'], [/edutourism_06\./, 'edu-06'], [/edu-1\./, 'edu-07']];
  /* per step out from the middle: scale, and the strip that shows past the neighbour (card widths) */
  var FAN_S = [1, 0.84, 0.72, 0.62, 0.54];
  var FAN_V = [0, 0.3, 0.26, 0.22, 0.2];
  var FAN_TILT = 4.5, FAN_DROP = 0.026, FAN_DELAY = 4.8;
  var ARROW = '<svg viewBox="0 0 24 12" aria-hidden="true"><path d="M0 6h22M17 1l5 5-5 5"/></svg>';
  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  function buildFan(sec) {
    var figs = $$('.acti-fig figure', sec);
    var row = $('.container > .row', sec);
    if (figs.length < 2 || !row) return null;
    var N = figs.length;

    var wrap = el('div', 'hp-fan');
    var stage = el('div', 'hp-fan__stage');
    var deck = el('div', 'hp-fan__deck');
    stage.appendChild(deck);
    stage.setAttribute('role', 'region');
    stage.setAttribute('aria-roledescription', 'carousel');
    stage.setAttribute('aria-label', 'Edutourism photos');
    var nav = el('div', 'hp-fan__nav',
      '<button type="button" class="hp-fan__btn hp-fan__btn--prev" aria-label="Previous photo">' + ARROW + '</button>' +
      '<span class="hp-fan__num" aria-hidden="true"><b>01</b></span>' +
      '<span class="hp-fan__line" aria-hidden="true"><i></i></span>' +
      '<span class="hp-fan__num hp-fan__num--all" aria-hidden="true">' + pad2(N) + '</span>' +
      '<button type="button" class="hp-fan__btn hp-fan__btn--next" aria-label="Next photo">' + ARROW + '</button>');
    wrap.appendChild(stage);
    wrap.appendChild(nav);

    var cards = figs.map(function (fig) {
      var card = el('div', 'hp-fan__card'), lift = el('div', 'hp-fan__lift');
      var shade = deco(el('span', 'hp-fan__shade'));
      fig.classList.add('hp-fan__print');
      var a = $('a', fig), im = $('img', fig), href = (a && a.getAttribute('href')) || '';
      if (im) {
        EDU_IMG.forEach(function (m) {
          if (!m[0].test(href)) return;
          var src = 'images/home/edu/' + m[1] + '.webp';
          im.setAttribute('data-src', src);
          if (im.getAttribute('src')) im.setAttribute('src', src);
        });
        im.setAttribute('draggable', 'false');
      }
      lift.appendChild(fig);
      lift.appendChild(shade);
      card.appendChild(lift);
      deck.appendChild(card);
      return { el: card, shade: shade, a: a, d: 0, tl: null };
    });
    row.insertBefore(wrap, row.children[1] || null);
    sec.classList.add('hp-fan-on');

    var cur = 0, reach = 3, W = 0, H = 0, live = false, entered = REDUCE, hover = false, focusIn = false;
    var num = $('.hp-fan__num b', nav), bar = $('.hp-fan__line i', nav);

    function offset(i) {
      var d = ((i - cur) % N + N) % N;
      return d > N / 2 ? d - N : d;
    }
    function rightOf(k) { var r = 0.5; for (var j = 1; j <= k; j++) r += FAN_V[j]; return r; }
    function slot(d) {
      var k = Math.min(Math.abs(d), FAN_S.length - 1), sg = d < 0 ? -1 : 1, s = FAN_S[k];
      return {
        x: k ? Math.round(sg * (rightOf(k) - s / 2) * W) : 0,
        y: Math.round(FAN_DROP * k * k * W),
        rotation: sg * k * FAN_TILT,
        scale: s,
        zIndex: 10 - k,
        opacity: k > reach ? 0 : 1
      };
    }
    function shadeOf(d) { return Math.min(0.5, Math.abs(d) * 0.16); }

    function measure() {
      var vw = window.innerWidth;
      reach = vw >= 1200 ? 3 : vw >= 768 ? 2 : 1;
      if (reach === 1) W = Math.min(vw * 0.74, 440);
      else {
        var s = FAN_S[reach], t = reach * FAN_TILT * Math.PI / 180;
        var half = rightOf(reach) - s / 2 + s * (0.5 * Math.cos(t) + 0.375 * Math.sin(t));
        W = Math.min(540, (stage.clientWidth / 2 - 28) / half);
      }
      W = Math.round(W);
      H = Math.round(W * 0.75);
      var sk = FAN_S[reach], tk = reach * FAN_TILT * Math.PI / 180;
      var low = FAN_DROP * reach * reach * W + sk * (H / 2 * Math.cos(tk) + W / 2 * Math.sin(tk));
      var top = 26;
      stage.style.setProperty('--fw', W + 'px');
      stage.style.setProperty('--fh', H + 'px');
      stage.style.setProperty('--ftop', Math.round(top + H / 2) + 'px');
      stage.style.height = Math.round(top + H / 2 + Math.max(H / 2, low) + 34) + 'px';
    }

    function layout() {
      measure();
      cards.forEach(function (c, i) {
        if (c.tl) c.tl.kill();
        gsap.killTweensOf(c.el);
        c.d = offset(i);
        var s = slot(c.d);
        if (!entered) s.opacity = 0;
        gsap.set(c.el, s);
        gsap.set(c.shade, { opacity: shadeOf(c.d) });
        c.el.classList.toggle('is-active', c.d === 0);
      });
    }

    function go(n) {
      var next = ((n % N) + N) % N;
      var step = ((next - cur) % N + N) % N;
      if (step > N / 2) step -= N;
      if (!step) { restart(); return; }
      cur = next;
      cards.forEach(function (c, i) {
        var from = c.d, to = offset(i), s = slot(to);
        c.d = to;
        c.el.classList.toggle('is-active', to === 0);
        if (c.tl) c.tl.kill();
        gsap.killTweensOf(c.el);
        if (REDUCE) { gsap.set(c.el, s); gsap.set(c.shade, { opacity: shadeOf(to) }); return; }
        gsap.to(c.shade, { opacity: shadeOf(to), duration: 0.9, ease: 'power2.inOut', overwrite: true });
        if (Math.abs(from - step) <= (N - 1) / 2) {
          c.tl = gsap.to(c.el, { x: s.x, y: s.y, rotation: s.rotation, scale: s.scale, opacity: s.opacity, zIndex: s.zIndex, snap: 'zIndex', duration: 0.9, ease: 'power3.inOut' });
        } else {
          /* round the back: out past one end, in again past the other */
          var out = slot((from < 0 ? -1 : 1) * (reach + 1)), back = slot((to < 0 ? -1 : 1) * (reach + 1));
          c.tl = gsap.timeline()
            .set(c.el, { zIndex: 1 })
            .to(c.el, { x: out.x, y: out.y, rotation: out.rotation, scale: out.scale, opacity: 0, duration: 0.42, ease: 'power2.in' })
            .set(c.el, { x: back.x, y: back.y, rotation: back.rotation, scale: back.scale, zIndex: s.zIndex })
            .to(c.el, { x: s.x, y: s.y, rotation: s.rotation, scale: s.scale, opacity: s.opacity, duration: 0.55, ease: 'power3.out' });
        }
      });
      num.textContent = pad2(cur + 1);
      if (!REDUCE) gsap.fromTo(num, { yPercent: 70, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.5, ease: 'power3.out', overwrite: true });
      restart();
    }

    /* the timer is the gold line filling up, a CSS animation (on the compositor):
       when it ends, the fan turns */
    var timed = !REDUCE;
    if (timed) {
      bar.style.animationDuration = FAN_DELAY + 's';
      bar.addEventListener('animationend', function () { go(cur + 1); });
    }
    function sync() {
      if (!timed) return;
      bar.style.animationPlayState = entered && live && !hover && !focusIn ? 'running' : 'paused';
    }
    function restart() {
      if (!timed) return;
      bar.classList.remove('is-run');
      void bar.offsetWidth;                   /* start the line again from empty */
      bar.classList.add('is-run');
      sync();
    }

    /* arrows, keys, pointer, focus */
    $('.hp-fan__btn--prev', nav).addEventListener('click', function () { go(cur - 1); });
    $('.hp-fan__btn--next', nav).addEventListener('click', function () { go(cur + 1); });
    wrap.addEventListener('keydown', function (e) {
      var k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!k) return;
      e.preventDefault();
      var onCard = document.activeElement && document.activeElement.closest && document.activeElement.closest('.hp-fan__card');
      go(cur + k);
      if (onCard && cards[cur].a) cards[cur].a.focus({ preventScroll: true });
    });
    wrap.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { hover = true; sync(); } });
    wrap.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') { hover = false; sync(); } });
    wrap.addEventListener('focusin', function (e) {
      var kb = false;
      try { kb = e.target.matches(':focus-visible'); } catch (err) { kb = true; }
      focusIn = kb; sync();
    });
    wrap.addEventListener('focusout', function (e) { if (!wrap.contains(e.relatedTarget)) { focusIn = false; sync(); } });

    var drag = null, dragged = false, pointing = false;
    stage.addEventListener('pointerdown', function (e) {
      pointing = true;
      dragged = false;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      drag = { x: e.clientX, y: e.clientY, on: false };
    });
    stage.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.on) {
        if (Math.abs(dy) > 14 && Math.abs(dy) > Math.abs(dx)) { drag = null; return; }
        if (Math.abs(dx) < 8) return;
        drag.on = dragged = true;
        try { stage.setPointerCapture(e.pointerId); } catch (err) {}
      }
      gsap.set(deck, { x: dx * 0.35 });
    });
    function release(e) {
      pointing = false;
      if (!drag) return;
      var dx = e.clientX - drag.x, was = drag.on;
      drag = null;
      if (!was) return;
      gsap.to(deck, { x: 0, duration: 0.6, ease: 'power3.out' });
      if (Math.abs(dx) > 40) go(cur + (dx < 0 ? 1 : -1));
    }
    stage.addEventListener('pointerup', release);
    stage.addEventListener('pointercancel', function () { drag = null; pointing = false; gsap.to(deck, { x: 0, duration: 0.4 }); });
    stage.addEventListener('click', function (e) { if (dragged) { e.preventDefault(); e.stopImmediatePropagation(); dragged = false; } }, true);
    stage.addEventListener('dragstart', function (e) { e.preventDefault(); });

    cards.forEach(function (c, i) {
      if (!c.a) return;
      c.a.addEventListener('click', function (e) {
        if (cur === i) return;                 /* the middle photo: the lightbox opens */
        e.preventDefault();
        e.stopImmediatePropagation();
        go(i);
      });
      c.a.addEventListener('focus', function () { if (!pointing && cur !== i) go(i); });
    });

    layout();
    var lastW = window.innerWidth, rz = 0;
    window.addEventListener('resize', function () {
      if (Math.abs(window.innerWidth - lastW) < 2) return;
      lastW = window.innerWidth;
      clearTimeout(rz);
      rz = setTimeout(layout, 200);
    });

    /* dealt out from a pile in the middle when it comes into view */
    function enter() {
      if (entered) return;
      entered = true;
      cards.forEach(function (c, i) {
        var s = slot(c.d);
        gsap.fromTo(c.el, { x: 0, y: Math.round(W * 0.06), rotation: (i % 2 ? 1 : -1) * rand(2, 7), scale: 0.82, opacity: 0, zIndex: s.zIndex },
          { x: s.x, y: s.y, rotation: s.rotation, scale: s.scale, opacity: s.opacity, duration: 1.15, ease: 'power3.out', delay: 0.1 + Math.abs(c.d) * 0.12 });
      });
      gsap.from(nav, { y: 20, opacity: 0, duration: 0.8, ease: 'power2.out', delay: 0.5, clearProps: 'transform,opacity' });
      gsap.delayedCall(1.2, restart);
    }
    if (!REDUCE) ST.create({ trigger: stage, start: 'top 80%', once: true, refreshPriority: PRIO, onEnter: enter, onLeave: enter });

    return { live: function (on) { live = on; sync(); } };
  }

  function buildEdu(sec) {
    var fx = layer(sec, 'edu', SKETCH);
    var h2 = $('.heading h2', sec);
    var pencil = document.createElementNS(SVGNS, 'svg');
    pencil.setAttribute('class', 'hp-pencil');
    pencil.setAttribute('viewBox', '0 0 360 16');
    pencil.setAttribute('preserveAspectRatio', 'none');
    pencil.setAttribute('aria-hidden', 'true');
    pencil.innerHTML = '<path pathLength="1" vector-effect="non-scaling-stroke" d="M2,10C60,4 120,13 180,8S300,5 358,9"/>';
    h2.parentNode.insertBefore(pencil, h2.nextSibling);

    var fan = buildFan(sec);
    liveZone(sec, null, function (on) { if (fan) fan.live(on); });

    if (REDUCE) {
      $$('path, ellipse', fx).concat([$('path', pencil)]).forEach(function (p) { p.style.strokeDashoffset = 0; });
      return;
    }

    /* heading is written left to right, then underlined in pencil */
    gsap.timeline({ scrollTrigger: trig($('.room-hed', sec)) })
      .fromTo(h2, { clipPath: 'inset(-10% 100% -25% 0%)' }, { clipPath: 'inset(-10% -4% -25% 0%)', duration: 1.4, ease: 'power1.inOut', clearProps: 'clipPath' })
      .to($('path', pencil), { strokeDashoffset: 0, duration: 0.9, ease: 'power2.out' }, 1.1)
      .from($('.view_btn', sec), { opacity: 0, x: 20, duration: 0.8, ease: 'power2.out' }, 0.6);

    /* the botanical sketch draws itself, stroke by stroke */
    gsap.to($$('path, ellipse', fx), {
      strokeDashoffset: 0, duration: 2.8, ease: 'power1.inOut', stagger: 0.09,
      scrollTrigger: trig(sec, 'top 70%')
    });
  }

  /* ------------------------------------------------------------------
     H. Gallery — zoom parallax: the six photos sit in a collage; as you
     scroll they all grow and fly outwards at different rates, and the
     walkway to the resort in the middle grows until it fills the screen.
     Then the videos, as a shelf of reels.
     ------------------------------------------------------------------ */
  /* [centre x %, centre y %, width %, height %, scale]: offsets from the middle of
     the screen. The first entry is the photo that ends up filling the screen. */
  var ZOOM = [
    [0, 0, 26, 30, 4],
    [-27.5, -28.5, 25, 23, 5],
    [-2.5, -30.5, 21, 27, 6],
    [26.5, -9, 23, 42, 5],
    [-25.5, 6.5, 21, 43, 6],
    [15, 28.5, 40, 23, 7]
  ];
  /* web-sized copy of a very large original (the centre photo, banq-18, is
     already web-sized in the page: images/home/banq-18-1600.webp) */
  var ZOOM_HIRES = [[/gal37/, 'images/home/gal37-1000.jpg']];

  function buildGallery(sec) {
    var loops = new Loops();
    var figs = $$('.row > .col-lg-4 .acti-fig figure', sec);
    var row = $('.container > .row', sec);
    var panel = $('.service-info', sec);
    var stage = null, layers = [];

    if (figs.length && row) {
      var hrefOf = function (f) { var a = $('a', f); return (a && a.getAttribute('href')) || ''; };
      var centre = figs.filter(function (f) { return /banq-18/.test(hrefOf(f)); })[0] || figs[figs.length - 1];
      var order = [centre].concat(figs.filter(function (f) { return f !== centre; }));
      stage = el('div', 'hp-zoom');
      layers = order.map(function (fig, i) {
        var z = ZOOM[i % ZOOM.length], S = z[4];
        /* the centre photo is laid out at its final, full-screen size and starts
           scaled down, so it is sharp when it fills the screen */
        var k = (i || REDUCE) ? 1 : S;
        var L = el('div', 'hp-zoom__layer' + (i ? '' : ' hp-zoom__layer--hero'));
        fig.classList.add('hp-zoom__item');
        fig.style.width = f1(z[2] * k) + '%';
        fig.style.height = f1(z[3] * k) + '%';
        fig.style.left = f1(50 + z[0] * k - z[2] * k / 2) + '%';
        fig.style.top = f1(50 + z[1] * k - z[3] * k / 2) + '%';
        var a = $('a', fig), href = hrefOf(fig);
        ZOOM_HIRES.forEach(function (h) {
          if (h[0].test(href)) { var hi = deco(el('span', 'hp-dish__hi')); hi.setAttribute('data-src', h[1]); a.appendChild(hi); }
        });
        L.appendChild(fig);
        stage.appendChild(L);
        return { el: L, S: S, hero: !i, fig: fig };
      });
      row.insertBefore(stage, row.children[1] || null);
      sec.classList.add('hp-zoom-on');
    }

    /* the zoom: pinned while you scroll through it (created before this section's
       live zone so the zone is measured with the pin's extra length) */
    if (stage && !REDUCE) {
      gsap.set(layers[0].el, { scale: 1 / layers[0].S });
      var tl = gsap.timeline({
        scrollTrigger: { trigger: stage, start: 'top top', end: '+=170%', pin: true, pinSpacing: true, scrub: 0.6, anticipatePin: 1, invalidateOnRefresh: true, refreshPriority: PRIO }
      });
      layers.forEach(function (L) {
        if (L.hero) tl.fromTo(L.el, { scale: 1 / L.S }, { scale: 1, ease: 'power1.in', immediateRender: false }, 0);
        else tl.fromTo(L.el, { scale: 1 }, { scale: L.S, ease: 'power1.in' }, 0);
      });
      /* the centre photo also settles inside its frame as it grows */
      tl.fromTo($('a', layers[0].fig), { scale: 1.25 }, { scale: 1, ease: 'none' }, 0)
        .to({}, { duration: 0.2 });                 /* hold on the full-screen photo a moment */
    }

    var loaded = false;
    liveZone(sec, loops, function (on) {
      if (!on || loaded || !stage) return;
      loaded = true;
      $$('.hp-dish__hi', stage).forEach(function (hi) {
        var src = hi.getAttribute('data-src'), im = new Image();
        im.onload = function () { hi.style.backgroundImage = 'url("' + src + '")'; hi.classList.add('is-ready'); };
        im.src = src;
      });
    });
    if (REDUCE) return;

    /* heading words open like a camera aperture */
    var h2 = $('.room-hed h2', sec);
    var words = splitWords(h2);
    var htl = gsap.timeline({ scrollTrigger: trig($('.room-hed', sec)) })
      .fromTo(words, { clipPath: 'inset(50% 0% 50% 0%)', scale: 1.1 }, { clipPath: 'inset(-20% -10% -30% -10%)', scale: 1, duration: 1, ease: 'expo.out', stagger: 0.12, clearProps: 'clipPath,transform' })
      .from($('.view_btn', sec), { opacity: 0, x: 20, duration: 0.8, ease: 'power2.out' }, 0.4);
    drawLine(htl, h2, 0.3);

    /* the collage gathers as it arrives */
    if (stage) {
      gsap.from($$('.hp-zoom__item', stage), {
        opacity: 0, y: 40, duration: 1.1, ease: 'power3.out', stagger: { each: 0.08, from: 'center' }, clearProps: 'opacity,transform',
        scrollTrigger: trig(stage, 'top 80%')
      });
    }

    /* videos: the title flickers on like a projector, the reels rise one by one */
    if (panel) {
      var vh = $('.inner-heading h2', panel);
      var chars = splitChars(vh);
      gsap.timeline({ scrollTrigger: trig(panel, 'top 85%') })
        .from(panel, { y: 70, opacity: 0, duration: 1.2, ease: 'power3.out', clearProps: 'transform,opacity' })
        .from(chars, { opacity: 0, duration: 0.05, stagger: { each: 0.04, from: 'random' } }, 0.4)
        .to(chars, { opacity: 0.25, duration: 0.06, yoyo: true, repeat: 3, stagger: { each: 0.02, from: 'random' } }, 0.8)
        .set(chars, { opacity: 1 })
        .from($$('.rooms-lists li', panel), { y: 60, opacity: 0, duration: 0.9, ease: 'power3.out', stagger: 0.08, clearProps: 'transform,opacity' }, 0.6);
    }
  }

  /* ------------------------------------------------------------------
     Aranyer Probad — guest stories
     ------------------------------------------------------------------ */
  function buildReviews(sec) {
    var loops = new Loops();
    layer(sec, 'reviews', '<div class="hp-glow-drift"></div>' +
      flowLines(function (i) { return i % 2 ? 'rgba(205,141,3,.2)' : 'rgba(18,109,95,.16)'; }, 4, 500, 70));
    liveZone(sec, loops);
    if (REDUCE) return;
    var h2 = $('.heading h2', sec);
    var words = splitWords(h2);
    var tl = gsap.timeline({ scrollTrigger: trig($('.heading', sec)) })
      .from($('.head_spn', sec), { opacity: 0, x: -24, duration: 0.9, ease: 'power2.out' })
      .from(words, { opacity: 0, yPercent: 60, rotationX: -50, transformOrigin: '50% 100%', duration: 1.1, ease: 'power3.out', stagger: 0.09 }, 0.15);
    drawLine(tl, h2, 0.6);
    var frame = $('.google-frame', sec);
    if (frame) gsap.from(frame, { y: 60, rotationX: 10, transformPerspective: 1400, opacity: 0, duration: 1.4, ease: 'power3.out', clearProps: 'transform,opacity', scrollTrigger: trig(frame, 'top 88%') });
  }

  /* ------------------------------------------------------------------
     Footer road — the forest edge at night, a road, and a safari jeep that
     drives slowly across with its headlights on. Once built it is all CSS
     animation (composited), paused while the footer is off screen.
     ------------------------------------------------------------------ */
  /* the jeep from the side, facing right; the wheels are separate so they can turn */
  var CAR = '<svg viewBox="0 0 136 60" aria-hidden="true"><defs>' +
    '<linearGradient id="hpCarBody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6d8250"/><stop offset=".3" stop-color="#536538"/><stop offset="1" stop-color="#303c22"/></linearGradient>' +
    '<linearGradient id="hpCarTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c7b27e"/><stop offset="1" stop-color="#8f7d52"/></linearGradient>' +
    '<radialGradient id="hpCarLamp"><stop offset="0" stop-color="#fffbe6"/><stop offset=".3" stop-color="#ffeeb4" stop-opacity=".8"/><stop offset="1" stop-color="#ffeeb4" stop-opacity="0"/></radialGradient></defs>' +
    /* spare wheel on the tailgate, seen edge-on */
    '<rect x="4.5" y="25" width="7" height="17" rx="2.8" fill="#151915"/>' +
    /* roll cage and canvas top */
    '<path d="M15,24V10M52,24V10" stroke="#262e1e" stroke-width="2.2" stroke-linecap="round"/>' +
    '<path d="M11,11.5Q11,6.5 16,6.5H86Q89.6,6.5 89,9.8L88.6,11.5Z" fill="url(#hpCarTop)"/>' +
    '<path d="M11.5,11.5H88.6" stroke="#6a5c3b" stroke-width="1.1"/>' +
    /* windscreen, leaning back */
    '<path d="M90.2,23.5L86.4,11.2H88.8L92.8,23.5Z" fill="#a9c6cc" fill-opacity=".35"/>' +
    '<path d="M91.6,24L87.4,10" stroke="#2b3423" stroke-width="2.4" stroke-linecap="round"/>' +
    /* body with the two wheel arches */
    '<path d="M12,46Q10,46 10,44V26Q10,23.5 12.5,23.5H90L95,28.5L123,30Q129.5,30.6 129.5,36V44Q129.5,46 127.5,46H119.5A13.5,13.5 0 0 0 92.5,46H45.5A13.5,13.5 0 0 0 18.5,46Z" fill="url(#hpCarBody)"/>' +
    /* door seam, side strip, moonlight along the top edges */
    '<path d="M56,25.5V44.5M11,34.5H91" stroke="#28321e" stroke-width="1"/>' +
    '<path d="M11,24.1H89.6L94.6,29.1L123,30.7" fill="none" stroke="#d2ebd7" stroke-opacity=".45" stroke-width=".9"/>' +
    /* bumper and lamps */
    '<rect x="124" y="40.5" width="10" height="3.6" rx="1.5" fill="#1b2017"/>' +
    '<circle cx="129" cy="34" r="9" fill="url(#hpCarLamp)"/>' +
    '<circle cx="128.8" cy="34" r="2.2" fill="#fffbe6"/>' +
    '<rect x="9.6" y="27" width="2.6" height="5" rx="1" fill="#ff5a3c"/>' +
    '</svg>';
  var WHEEL = '<svg viewBox="0 0 24 24" aria-hidden="true">' +
    '<circle cx="12" cy="12" r="11.6" fill="#0f110f"/>' +
    '<circle cx="12" cy="12" r="10.3" fill="none" stroke="#232720" stroke-width="1.4" stroke-dasharray="1.5 1.7"/>' +
    '<circle cx="12" cy="12" r="6.2" fill="#5e6852"/>' +
    '<path d="M12,7.2V9.6M16.6,10.5L14.3,11.3M14.8,15.9L13.4,13.9M9.2,15.9L10.6,13.9M7.4,10.5L9.7,11.3" stroke="#272c23" stroke-width="1.5" stroke-linecap="round"/>' +
    '<circle cx="12" cy="12" r="1.7" fill="#272c23"/></svg>';

  /* the dark forest edge behind the road: a dense far canopy with a few taller
     trees above it, palms, and low bushes in front, drawn once from a fixed seed */
  function treelineSVG() {
    var seed = 29;
    var R = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    var rr = function (a, b) { return a + (b - a) * R(); };
    var W = 1600, H = 72;
    /* a crown of three overlapping lobes, its top at `top` */
    function crown(x, top, r) {
      var cy = top + r * 0.85;
      return '<ellipse cx="' + f1(x) + '" cy="' + f1(cy) + '" rx="' + f1(r * 1.05) + '" ry="' + f1(r * 0.85) + '"/>' +
        '<ellipse cx="' + f1(x - r * 0.7) + '" cy="' + f1(cy + r * 0.45) + '" rx="' + f1(r * 0.8) + '" ry="' + f1(r * 0.6) + '"/>' +
        '<ellipse cx="' + f1(x + r * 0.72) + '" cy="' + f1(cy + r * 0.4) + '" rx="' + f1(r * 0.78) + '" ry="' + f1(r * 0.58) + '"/>';
    }
    /* crowns shoulder to shoulder on a solid undergrowth band: no stems show */
    function row(hMin, hMax, rMin, rMax, step, base) {
      var s = '<rect x="-40" y="' + f1(H - base) + '" width="' + (W + 80) + '" height="' + f1(base) + '"/>';
      for (var x = -30; x < W + 30; x += rr(step * 0.6, step * 1.3)) s += crown(x, H - rr(hMin, hMax), rr(rMin, rMax));
      return s;
    }
    /* a taller tree standing out of the canopy on a slim trunk */
    function tall(x, h, r) {
      return '<path d="M' + f1(x - 1.6) + ',' + H + 'L' + f1(x - 0.8) + ',' + f1(H - h + r) + 'H' + f1(x + 0.8) + 'L' + f1(x + 1.6) + ',' + H + 'Z"/>' + crown(x, H - h, r);
    }
    function palm(x, h, lean) {
      var tx = x + lean, ty = H - h, mx = x + lean * 0.3, my = H - h * 0.5;
      var s = '<path d="M' + f1(x - 1.7) + ',' + H + 'Q' + f1(mx - 1) + ',' + f1(my) + ' ' + f1(tx - 0.6) + ',' + f1(ty) +
        'L' + f1(tx + 0.6) + ',' + f1(ty) + 'Q' + f1(mx + 1) + ',' + f1(my) + ' ' + f1(x + 1.7) + ',' + H + 'Z"/>';
      var fronds = '';
      for (var k = 0; k < 9; k++) {
        var a = (-190 + k * 25 + rr(-6, 6)) * Math.PI / 180, len = rr(13, 19);
        fronds += 'M' + f1(tx) + ',' + f1(ty) +
          'Q' + f1(tx + Math.cos(a) * len * 0.55) + ',' + f1(ty + Math.sin(a) * len * 0.75 - 2.5) +
          ' ' + f1(tx + Math.cos(a) * len) + ',' + f1(ty + Math.sin(a) * len * 0.5 + len * 0.42);
      }
      return s + '<path d="' + fronds + '" fill="none" stroke-width="1.6" stroke-linecap="round"/>';
    }
    var far = row(26, 42, 10, 17, 22, 22);
    for (var x = 60; x < W; x += rr(150, 260)) far += tall(x, rr(52, 66), rr(9, 13));
    var palms = palm(150, 62, 6) + palm(430, 54, -5) + palm(760, 66, 4) + palm(1040, 58, -7) + palm(1330, 64, 5);
    var near = row(8, 20, 6, 11, 16, 6);
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMax slice" aria-hidden="true">' +
      '<g fill="#08201b">' + far + '</g>' +
      '<g fill="#041210" stroke="#041210">' + palms + near + '</g></svg>';
  }

  /* tufts of grass along the near edge of the road */
  function grassSVG() {
    var seed = 5;
    var R = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    var rr = function (a, b) { return a + (b - a) * R(); };
    var W = 1600, H = 16, d = '';
    for (var x = 4; x < W; x += rr(18, 70)) {
      for (var k = 0, n = Math.round(rr(3, 7)); k < n; k++) {
        var bx = x + rr(-6, 6), h = rr(5, 15), lean = rr(-4, 4);
        d += 'M' + f1(bx - 1.2) + ',' + H + 'Q' + f1(bx + lean * 0.4) + ',' + f1(H - h * 0.6) + ' ' + f1(bx + lean) + ',' + f1(H - h) +
          'Q' + f1(bx + lean * 0.3 + 0.6) + ',' + f1(H - h * 0.5) + ' ' + f1(bx + 1.2) + ',' + H + 'Z';
      }
    }
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="' + d + '" fill="#030b09"/></svg>';
  }

  /* a street lamp on a shepherd's-crook post, the lantern hanging to the right */
  var LAMP = '<svg viewBox="0 0 44 100" aria-hidden="true"><g fill="#050f0d">' +
    '<path d="M16.5,100H27.5L26,91.5H18Z"/><path d="M20.6,92L21,30H23L23.4,92Z"/>' +
    '<rect x="19.4" y="62" width="5.2" height="2.2" rx="1"/><rect x="19.8" y="88.5" width="4.4" height="3" rx="1"/>' +
    '<path d="M33.5,21L35.5,18.3H40.5L42.5,21Z"/><path d="M35,29H41L39.6,31.2H36.4Z"/></g>' +
    '<path d="M22,31V20Q22,9 31,9Q38,9 38,15.5V18.5" fill="none" stroke="#050f0d" stroke-width="2"/>' +
    '<path d="M22,40Q22,28 30,24" fill="none" stroke="#050f0d" stroke-width="1.1"/>' +
    '<rect x="35" y="21" width="6" height="8" rx="1" fill="#ffe3a0"/><circle cx="38" cy="25" r="2" fill="#fffbea"/></svg>';
  function lampHTML(side) {
    return '<div class="hp-post hp-post--' + side + '"><span class="hp-post__pool"></span>' + LAMP +
      '<span class="hp-post__halo"></span><span class="hp-post__moths"><i></i><i></i><i></i></span></div>';
  }

  /* the night sky over the footer: still stars, a few groups that twinkle, a
     few brighter ones, and now and then a shooting star (all CSS) */
  function buildSky(fx) {
    var seed = 11;
    var R = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    var sky = el('div', 'hp-stars'), groups = [];
    for (var g = 0; g < 5; g++) {
      var grp = el('span', 'hp-stars__g' + (g ? ' hp-stars__g--tw' : ''));
      if (g) { grp.style.setProperty('--t', f1(2.4 + g * 0.9) + 's'); grp.style.setProperty('--dl', f1(-g * 1.3) + 's'); }
      sky.appendChild(grp);
      groups.push(grp);
    }
    for (var i = 0, n = SMALL ? 46 : 92; i < n; i++) {
      var st = el('i'), big = i % 15 === 0, y = Math.pow(R(), 1.25) * 92 + 2;
      var size = big ? 2.6 : 0.8 + R() * 1.4;
      st.style.left = f1(1 + R() * 98) + '%';
      st.style.top = f1(y) + '%';
      st.style.width = st.style.height = f1(size) + 'px';
      st.style.opacity = f1(big ? 0.95 : 0.3 + R() * 0.55);
      if (big) st.className = 'is-big';
      else if (R() < 0.2) st.className = 'is-warm';
      groups[big ? 1 + (i % 4) : (R() < 0.45 ? 0 : 1 + Math.floor(R() * 4))].appendChild(st);
    }
    [[62, 8, 13, -3], [16, 4, 21, -14]].forEach(function (m, k) {
      if (SMALL && k) return;
      var sh = el('span', 'hp-shoot', '<i></i>');
      sh.style.left = m[0] + '%';
      sh.style.top = m[1] + '%';
      sh.style.setProperty('--t', m[2] + 's');
      sh.style.setProperty('--dl', m[3] + 's');
      sky.appendChild(sh);
    });
    fx.insertBefore(sky, fx.firstChild);
  }

  function buildRoad(foot, fx) {
    var lane = el('div', 'hp-lane',
      '<div class="hp-lane__trees">' + treelineSVG() + '</div>' +
      '<div class="hp-lane__road"></div>' +
      lampHTML('l') + lampHTML('r') +
      '<div class="hp-car">' +
        '<span class="hp-car__pool"></span><span class="hp-car__tail"></span>' +
        '<span class="hp-car__jolt"><span class="hp-car__beam"><i></i></span>' + CAR + '</span>' +
        '<span class="hp-car__wheel hp-car__wheel--r">' + WHEEL + '</span>' +
        '<span class="hp-car__wheel hp-car__wheel--f">' + WHEEL + '</span>' +
      '</div>' +
      '<span class="hp-post__cone hp-post__cone--l"></span><span class="hp-post__cone hp-post__cone--r"></span>' +
      '<div class="hp-lane__grass">' + grassSVG() + '</div>');
    fx.appendChild(lane);
    foot.classList.add('hp-lane-on');

    /* an unhurried crawl: the crossing time follows the width and the wheels
       turn with the speed (both read by the CSS animations) */
    var car = $('.hp-car', lane), lastW = 0;
    function pace() {
      var w = lane.offsetWidth, cw = car.offsetWidth;
      if (!w || !cw || Math.abs(w - lastW) < 40) return;
      lastW = w;
      var speed = cw * 0.45;                                   /* px a second */
      lane.style.setProperty('--drive', f1((w + 30 + cw * 3.4) / speed / 0.9) + 's');
      lane.style.setProperty('--spin', (Math.PI * cw * 24 / 136 / speed).toFixed(2) + 's');
    }
    pace();
    window.addEventListener('resize', pace);
    return lane;
  }

  /* ------------------------------------------------------------------
     Footer — night falls: fireflies, twigs under the canopy, river lines
     ------------------------------------------------------------------ */
  function buildFooter(foot) {
    var loops = new Loops();
    var twig = function (id) {
      return twigSVG({ id: id, w: 240, h: 170, pts: [[0, -4], [70, 10], [110, 70], [196, 118]], n: 9, L: 54, droop: 22,
        sw: 2.4, stem: '#0b1d1a', top: ['#0e2421', '#0a1c19'], under: ['#12302b', '#0e2622'], underRatio: 0.35, rib: '' });
    };
    var fx = layer(foot, 'footer',
      flowLines(function (i) { return i % 2 ? 'rgba(252,205,82,.12)' : 'rgba(56,210,186,.1)'; }, 3, 200, 26) +
      '<div class="hp-twig hp-twig--l">' + twig('hpFtA') + '</div><div class="hp-twig hp-twig--r">' + twig('hpFtB') + '</div>');
    buildSky(fx);
    var lane = buildRoad(foot, fx);
    if (!REDUCE) {
      /* fireflies: most drift over the whole footer, every third one low
         over the roadside trees */
      for (var i = 0, flies = SMALL ? 14 : 28; i < flies; i++) {
        var low = i % 3 === 2;
        var fl = el('span', 'hp-fly');
        var st = fl.style, size = f1(rand(3, 6)) + 'px';
        st.width = size;
        st.height = size;
        st.setProperty('--x', f1(rand(2, 98)) + '%');
        st.setProperty('--y', f1(low ? rand(4, 58) : rand(8, 86)) + '%');
        ['1', '2', '3'].forEach(function (n) {
          st.setProperty('--dx' + n, f1(rand(-70, 70)) + 'px');
          st.setProperty('--dy' + n, f1(low ? rand(-20, 20) : rand(-50, 50)) + 'px');
        });
        st.setProperty('--t', f1(rand(12, 20)) + 's');
        st.setProperty('--b', f1(rand(2, 4)) + 's');
        st.setProperty('--dl', f1(-rand(0, 12)) + 's');
        (low ? lane : fx).appendChild(fl);
      }
      /* the twigs sway: CSS animations (.hp-twig--l/--r) */
    }
    liveZone(foot, loops);
    if (REDUCE) return;
    gsap.timeline({ scrollTrigger: trig(foot, 'top 92%') })
      .from($$('.container > .row > .col-lg-3', foot), { y: 36, opacity: 0, duration: 1, ease: 'power3.out', stagger: 0.1, clearProps: 'transform,opacity' })
      .from($$('.hp-twig', fx), { y: -50, opacity: 0, duration: 1.6, ease: 'power3.out' }, 0)
      .from($$('.foot-bottom, .foot-bottom-para', foot), { y: 24, opacity: 0, duration: 1, ease: 'power3.out', stagger: 0.1, clearProps: 'transform,opacity' }, 0.5);
  }

  /* ------------------------------------------------------------------
     Build everything once the page has loaded and the browser is idle,
     so the hero intro gets the main thread first.
     ------------------------------------------------------------------ */
  /* About rises over the banner. While the hero is pinned (desktop), the
     About section is pulled up over the last three quarters of the pin, so
     it slides up across the zooming banner like a sheet. Only the About
     section's margin changes; the hero and its pin are left as they are. */
  var RISE = 0.75;
  function riseOverHero() {
    var hero = document.querySelector('.jjj-hero');
    var about = document.querySelector('.hp-about');
    if (!hero || !about) return;
    var spacer = hero.parentElement && hero.parentElement.classList.contains('pin-spacer') ? hero.parentElement : null;
    var pinned = spacer && window.matchMedia('(min-width: 992px)').matches;
    /* the pin lasts 85% of the viewport height (js/hero.js) */
    var lift = pinned ? Math.round(window.innerHeight * 0.85 * RISE) : 0;
    /* The pull-up lives on an empty marker just before About, never on About
       itself: About is pinned later and ScrollTrigger moves a pinned element's
       margins around, which made the overlap come and go. */
    var gap = document.querySelector('.hp-rise-gap');
    if (!gap) {
      gap = deco(el('div', 'hp-rise-gap'));
      var anchor = about.parentElement && about.parentElement.classList.contains('pin-spacer') ? about.parentElement : about;
      anchor.parentNode.insertBefore(gap, anchor);
    }
    about.style.marginTop = '';
    var cur = parseFloat(gap.style.marginBottom) || 0;
    about.classList.toggle('hp-rise', !!lift);
    if (Math.abs(cur + lift) < 1) return false;
    gap.style.marginBottom = lift ? -lift + 'px' : '';
    return true;
  }

  /* A reload (or Back/Forward) starts at the top. The browser, and ScrollTrigger's
     own scroll memory, would put the page back where it was before the pinned
     sections (banner, safari, gallery) are built; they add a lot of height, so
     that spot is somewhere else, with that section's entrance half-played.
     A link to #section still goes to its section. */
  function fromTheTop() {
    var nav = window.performance && performance.getEntriesByType ? performance.getEntriesByType('navigation')[0] : null;
    if (location.hash || !nav || (nav.type !== 'reload' && nav.type !== 'back_forward')) return;
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    ST.clearScrollMemory('manual');
    if (window.jjjLenis) window.jjjLenis.scrollTo(0, { immediate: true, force: true });
    window.scrollTo(0, 0);
  }

  /* The sections are built one at a time, each in its own short task, with the
     browser free to paint and to run the banner's intro in between (one long
     build used to block the page for a long moment, right while the banner
     plays). It starts at the visitor's first scroll, touch, click, key or mouse
     move, or 7s after load, whichever comes first. The page's own content
     shows as it is until then; nothing is hidden before its section is built. */
  var building = false;
  function init() {
    building = true;
    /* the carousels first (js/main.js may still be waiting for idle time); the room
       sliders start on their own when their room nears the screen */
    if (window.jjjSliders) { try { window.jjjSliders(true); } catch (err) { if (window.console) console.warn(err); } }
    document.documentElement.classList.remove('hp-wait');
    var builders = [
      ['.hp-about', buildAbout],
      ['.hp-banquet', buildBanquet],
      ['.hp-rooms', buildRooms],
      ['.hp-cuisine', buildCuisine],
      ['.hp-safari', buildSafari],
      ['.hp-activities', buildActivities],
      ['.hp-ahar', buildAhar],
      ['.hp-edu', buildEdu],
      ['.hp-gallery', buildGallery],
      ['.hp-reviews', buildReviews],
      ['.footer', buildFooter]
    ];
    var idle = window.requestIdleCallback
      ? function (fn) { window.requestIdleCallback(fn, { timeout: 300 }); }
      : function (fn) { setTimeout(fn, 16); };
    var i = 0;
    (function step() {
      var b = builders[i++];
      if (!b) { building = false; ST.refresh(); return; }
      var node = document.querySelector(b[0]);
      if (node) {
        try { b[1](node); } catch (err) { if (window.console) console.warn('home section', b[0], err); }
      }
      idle(step);
    })();
  }

  var started = false;
  /* what wakes the build: the visitor's first interaction (scroll, wheel, touch,
     click, key, mouse move), or 7s after load. A visitor who interacts gets the
     sections built long before reaching them (the pinned jungle safari needs it);
     a page-speed test, which never interacts, sees no build work while it measures.
     It never starts while the banner is still opening: an early interaction waits
     for 'jjj:hero-ready' (js/hero.js), so the intro stays smooth. */
  var WAKE = ['scroll', 'wheel', 'touchstart', 'pointerdown', 'keydown', 'mousemove'];
  function start() {
    if (started) return;
    if (!window.jjjHeroReady && document.getElementById('jjj-hero')) {
      document.addEventListener('jjj:hero-ready', start, { once: true });
      WAKE.forEach(function (e) { window.removeEventListener(e, start, { passive: true }); });
      return;
    }
    started = true;
    WAKE.forEach(function (e) { window.removeEventListener(e, start, { passive: true }); });
    whenFxCss(init);
  }
  /* css/home.css and css/home-fx.css load without blocking the first paint; the sections are
     built (and measured) only once it applies, or after 3s whatever happens */
  function whenFxCss(cb) {
    var links = ['hp-fx-css', 'hp-css'].map(function (id) { return document.getElementById(id); }), n = 0;
    function ready(l) { return !l || (l.rel === 'stylesheet' && l.sheet); }
    (function check() {
      if (links.every(ready) || n++ > 180) cb();
      else requestAnimationFrame(check);
    })();
  }
  function arm() {
    /* cheap, and needed before the first scroll: a reload starts at the top,
       and About is pulled up over the banner's pin */
    fromTheTop();
    riseOverHero();
    ST.addEventListener('refreshInit', riseOverHero);
    WAKE.forEach(function (e) { window.addEventListener(e, start, { passive: true }); });
    setTimeout(start, 7000);
  }
  /* inner pages: build the footer once the page has loaded and the browser is idle */
  function armFooter() {
    var go = function () {
      var foot = document.querySelector('.footer');
      try { buildFooter(foot); } catch (err) { if (window.console) console.warn('footer', err); }
      ST.refresh();
    };
    if (window.requestIdleCallback) window.requestIdleCallback(go, { timeout: 1500 }); else setTimeout(go, 200);
  }
  if (FOOTER_ONLY) {
    if (document.readyState === 'complete') armFooter(); else window.addEventListener('load', armFooter);
    return;
  }
  if (document.readyState === 'complete') arm();
  else window.addEventListener('load', arm);

  /* re-measure trigger positions when the page height settles
     (the hero builds its pin late, lazy images can change heights) */
  var lastH = 0, timer = 0;
  function settle() {
    clearTimeout(timer);
    timer = setTimeout(function () {
      /* before the sections are built there is nothing below the banner to
         measure, and while they are being built the build refreshes once at its end */
      if (building || !started) return;
      var h = document.documentElement.scrollHeight;
      if (Math.abs(h - lastH) > 2) { lastH = h; ST.refresh(); }
    }, 400);
  }
  if ('ResizeObserver' in window) new ResizeObserver(settle).observe(document.body);
  window.addEventListener('load', settle);
})();
