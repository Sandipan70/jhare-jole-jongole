/* =========================================================================
   Inner pages: the banner's label, breadcrumb and slow photo drift, and light
   scroll reveals for the sections. Styles: css/inner.css. Nothing here is
   needed to read the page: without it the content simply shows at once.
   ========================================================================= */
(function () {
  'use strict';

  var REDUCE = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- banner ---------------------------------------------------------------- */
  var banner = document.querySelector('.inner-banner');
  if (banner) {
    var item = banner.querySelector('.banner-slider .item');
    var content = banner.querySelector('.banner-content');
    var h1 = content && content.querySelector('h1');

    /* The banner is an illustrated evening river scene like the homepage's (sky, sun
       and far forest are CSS, css/inner.css). Here: the shimmer on the water, a few
       birds, and the page's own photo in an arched frame on the right. The photo is
       read from the slide's inline style, which the CSS scene paints over. */
    if (item) {
      var m = (item.getAttribute('style') || '').match(/url\(\s*['"]?([^'")]+)['"]?\s*\)/);
      var glitter = document.createElement('span');
      glitter.className = 'ib-glitter';
      glitter.setAttribute('aria-hidden', 'true');
      item.insertBefore(glitter, item.firstChild);
      var birds = document.createElement('span');
      birds.className = 'ib-birds';
      birds.setAttribute('aria-hidden', 'true');
      birds.innerHTML = '<i></i><i></i><i></i>';
      item.insertBefore(birds, item.firstChild);
      if (m) {
        var frame = document.createElement('span');
        frame.className = 'ib-frame';
        frame.setAttribute('aria-hidden', 'true');
        frame.style.backgroundImage = 'url("' + m[1] + '")';
        item.appendChild(frame);
      }
    }

    if (h1) {
      var eyebrow = document.createElement('span');
      eyebrow.className = 'ib-eyebrow';
      eyebrow.textContent = 'Jhore Jole Jongole';
      content.insertBefore(eyebrow, h1);

      var crumbs = document.createElement('nav');
      crumbs.className = 'ib-crumbs';
      crumbs.setAttribute('aria-label', 'Breadcrumb');
      var home = document.createElement('a');
      home.href = 'index.php';
      home.textContent = 'Home';
      var here = document.createElement('span');
      here.textContent = h1.textContent.trim();
      crumbs.appendChild(home);
      crumbs.appendChild(document.createElement('i'));
      crumbs.appendChild(here);
      h1.parentNode.insertBefore(crumbs, h1.nextSibling);
    }
  }

  /* ---- section headings: a small gold label and the title, its last word in gold
     italic, like the homepage. "Ghore Baire (Accommodation)" becomes the label
     "Accommodation" over "Ghore Baire". Only plain-text headings are changed. ---- */
  Array.prototype.forEach.call(document.querySelectorAll('.inner-room .inner-heading > h2'), function (h2) {
    if (h2.classList.contains('ih-title')) return;
    var kids = Array.prototype.filter.call(h2.children, function (c) { return !(c.tagName === 'SPAN' && !c.textContent.trim()); });
    if (kids.length) return;
    var line = h2.querySelector('span');
    var text = h2.textContent.replace(/\s+/g, ' ').trim();
    if (!text) return;
    var label = '', title = text, pm = text.match(/^(.*?)\s*\(([^)]+)\)\s*$/);
    if (pm && pm[1]) { title = pm[1]; label = pm[2]; }
    while (h2.firstChild) h2.removeChild(h2.firstChild);
    if (label) {
      var lb = document.createElement('span');
      lb.className = 'ih-label';
      lb.textContent = label;
      h2.appendChild(lb);
    }
    var words = title.split(' ');
    if (words.length > 1) {
      var last = words.pop();
      h2.appendChild(document.createTextNode(words.join(' ') + ' '));
      var em = document.createElement('em');
      em.textContent = last;
      h2.appendChild(em);
    } else {
      h2.appendChild(document.createTextNode(title));
    }
    if (line) h2.appendChild(line);
    h2.classList.add('ih-title');
  });

  var ARROW = '<svg viewBox="0 0 24 12" aria-hidden="true"><path d="M1 6h20M16 1l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  /* ---- the same gap under every section heading on every inner page ------------
     The pages are built differently (a list right under the title, paragraphs inside
     the heading box, a form after an empty span...), so the real gap is measured:
     from the bottom of the title to the first thing below it, using layout positions
     (offsetTop: no transforms, so the reveal animation doesn't count), and the title's
     bottom margin is set so the gap is 24px on every screen. */
  var HEAD_SEL = 'img, p, li, h3, h4, h5, form, iframe, input, label, table, button, .room_row, .food-service, .sf-card, .activity-wrapper, .book_btn, .rdx-time, .rdx-policy, .room_dtls_list, .inner-heading > :not(h2)';
  function layoutTop(el) { var t = 0; while (el) { t += el.offsetTop; el = el.offsetParent; } return t; }
  function evenHeadings() {
    var want = 24;
    /* section titles, and the titles of the photo groups (More Food, the gallery's groups);
       not the dish names under the photos in the cuisine cards */
    var heads = document.querySelectorAll('.inner-room .inner-heading > h2, .inner-room .col-md-12 > .food-service > h4.food-with-icon');
    Array.prototype.forEach.call(heads, function (h2) {
      var room = h2.closest('.inner-room');
      var list = Array.prototype.filter.call(room.querySelectorAll(HEAD_SEL), function (e) {
        return !h2.contains(e) && (h2.compareDocumentPosition(e) & 4) && e.offsetHeight > 7 && !e.closest('.lg-toc, .rdx-aside');
      });
      for (var pass = 0; pass < 3; pass++) {
        var bottom = layoutTop(h2) + h2.offsetHeight, next = Infinity;
        for (var i = 0; i < list.length && i < 60; i++) {
          var t = layoutTop(list[i]);
          if (t >= bottom - 1 && t < next) next = t;
        }
        if (next === Infinity) return;
        var gap = next - bottom;
        if (Math.abs(gap - want) < 1) return;
        var mb = parseFloat(getComputedStyle(h2).marginBottom) || 0;
        h2.style.setProperty('margin-bottom', Math.round(mb + want - gap) + 'px', 'important');
      }
    });
  }
  evenHeadings();
  var ehTimer;
  window.addEventListener('resize', function () { clearTimeout(ehTimer); ehTimer = setTimeout(evenHeadings, 200); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(evenHeadings);
  window.addEventListener('load', evenHeadings);

  /* ---- safari page: the trips as stops on a jungle road -------------------------
     The four trip cards go into .sf-route (they zig-zag either side of the road,
     css/inner.css). A winding road is drawn through a stop beside each card; as
     you scroll, a jeep drives down it leaving a gold trail, and each card lights
     up when the jeep reaches its stop (the homepage's safari section, smaller). */
  (function () {
    var cards = document.querySelectorAll('.inner-room .safari-service');
    if (!cards.length) return;
    var col = cards[0].parentNode;
    var route = document.createElement('div');
    route.className = 'sf-route';
    col.insertBefore(route, cards[0]);
    Array.prototype.forEach.call(cards, function (c) { c.classList.add('sf-card'); route.appendChild(c); });

    /* key points: the label without its trailing colon (it is shown as a title) */
    Array.prototype.forEach.call(document.querySelectorAll('.safari-inner-lists li > b:first-child'), function (b) {
      b.textContent = b.textContent.replace(/\s*:\s*$/, '');
    });

    var NS = 'http://www.w3.org/2000/svg';
    var road = document.createElement('div');
    road.className = 'sf-road';
    road.setAttribute('aria-hidden', 'true');
    road.innerHTML = '<svg><path class="sf-road__edge"/><path class="sf-road__base"/><path class="sf-road__dash"/><path class="sf-road__trail"/><g class="sf-pins"></g><g class="sf-flags"></g></svg>';
    route.appendChild(road);
    var jeep = document.createElement('div');
    jeep.className = 'sf-jeep';
    jeep.setAttribute('aria-hidden', 'true');
    jeep.innerHTML = '<svg viewBox="0 0 56 30"><rect x="9" y="0.5" width="9" height="4" rx="1.5" fill="#111"/><rect x="38" y="0.5" width="9" height="4" rx="1.5" fill="#111"/><rect x="9" y="25.5" width="9" height="4" rx="1.5" fill="#111"/><rect x="38" y="25.5" width="9" height="4" rx="1.5" fill="#111"/><circle cx="4.5" cy="15" r="4.5" fill="#1b1b1b"/><circle cx="4.5" cy="15" r="2" fill="#444"/><rect x="5" y="3" width="46" height="24" rx="6" fill="#56693a"/><rect x="11" y="5.5" width="19" height="19" rx="2.5" fill="#3d4c29"/><path d="M13 9h15M13 15h15M13 21h15" stroke="#2f3b20" stroke-width="1"/><rect x="32" y="5.5" width="9" height="19" rx="2.5" fill="#a9c6cc" opacity=".9"/><rect x="43" y="6" width="6" height="18" rx="2" fill="#4a5c31"/><circle cx="50.5" cy="7.5" r="1.9" fill="#fff4c4"/><circle cx="50.5" cy="22.5" r="1.9" fill="#fff4c4"/></svg>';
    route.appendChild(jeep);

    var svg = road.querySelector('svg');
    var paths = road.querySelectorAll('path');
    var trail = road.querySelector('.sf-road__trail');
    var pinsG = road.querySelector('.sf-pins');
    var flagsG = road.querySelector('.sf-flags');
    var L = 0, stops = [], progress = REDUCE ? 1 : 0;

    function build() {
      var W = route.clientWidth, H = route.clientHeight;
      if (!W || !H) return;
      svg.setAttribute('width', W);
      svg.setAttribute('height', H);
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      var phone = window.innerWidth < 768;
      var cx = phone ? 22 : W / 2;
      var swing = phone ? 8 : Math.min(30, W * 0.025);
      /* a stop level with the middle of each card, a little towards it */
      var top0 = 0;
      var pts = [[cx, top0]];
      stops = Array.prototype.map.call(cards, function (c, i) {
        var y = c.offsetTop + c.offsetHeight / 2;
        var x = phone ? cx + (i % 2 ? swing : -swing) : cx + (i % 2 ? swing : -swing);
        pts.push([x, y]);
        return { card: c, x: x, y: y, len: 0 };
      });
      pts.push([cx, H]);
      /* a smooth curve through the points (Catmull-Rom as cubic Béziers) */
      var d = 'M' + pts[0][0].toFixed(1) + ' ' + pts[0][1].toFixed(1);
      for (var i = 0; i < pts.length - 1; i++) {
        var p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
        d += ' C' + (p1[0] + (p2[0] - p0[0]) / 6).toFixed(1) + ' ' + (p1[1] + (p2[1] - p0[1]) / 6).toFixed(1) + ' ' +
          (p2[0] - (p3[0] - p1[0]) / 6).toFixed(1) + ' ' + (p2[1] - (p3[1] - p1[1]) / 6).toFixed(1) + ' ' +
          p2[0].toFixed(1) + ' ' + p2[1].toFixed(1);
      }
      Array.prototype.forEach.call(paths, function (p) { p.setAttribute('d', d); });
      L = trail.getTotalLength();
      trail.style.strokeDasharray = L + ' ' + L;
      /* where each stop falls along the road */
      var step = 6;
      stops.forEach(function (s) {
        var best = 0, bd = Infinity;
        for (var l = 0; l <= L; l += step) {
          var q = trail.getPointAtLength(l), dd = (q.x - s.x) * (q.x - s.x) + (q.y - s.y) * (q.y - s.y);
          if (dd < bd) { bd = dd; best = l; }
        }
        s.len = best;
      });
      pinsG.innerHTML = '';
      flagsG.innerHTML = '';
      stops.forEach(function (s) {
        var pulse = document.createElementNS(NS, 'circle');
        pulse.setAttribute('class', 'sf-pulse');
        pulse.setAttribute('cx', s.x); pulse.setAttribute('cy', s.y); pulse.setAttribute('r', 10);
        var pin = document.createElementNS(NS, 'circle');
        pin.setAttribute('class', 'sf-pin');
        pin.setAttribute('cx', s.x); pin.setAttribute('cy', s.y); pin.setAttribute('r', 8);
        pinsG.appendChild(pulse); pinsG.appendChild(pin);
        s.pin = pin; s.pulse = pulse;
        /* the JJJ flag planted at the stop once the jeep has passed: on the side of
           the stop's card (to the right on phones) */
        var dir = phone ? 1 : (s.x < cx ? -1 : 1);
        var g = document.createElementNS(NS, 'g');
        g.setAttribute('class', 'sf-stopflag');
        g.setAttribute('transform', 'translate(' + s.x.toFixed(1) + ' ' + s.y.toFixed(1) + ')');
        var fx = dir > 0 ? 1 : -27;
        g.innerHTML = '<g class="sf-stopflag__in"><line x1="0" y1="-2" x2="0" y2="-40" stroke="#a8813d" stroke-width="2" stroke-linecap="round"/>' +
          '<circle cx="0" cy="-41" r="2.6" fill="#f2d48b"/>' +
          '<g class="sf-stopflag__cloth" style="transform-origin:' + (dir > 0 ? 'left' : 'right') + ' center">' +
          '<path d="' + (dir > 0 ? 'M1 -39 H27 L22 -31.5 L27 -24 H1 Z' : 'M-1 -39 H-27 L-22 -31.5 L-27 -24 H-1 Z') + '" fill="#1f3a2e" stroke="#c9a45c" stroke-width="1.2"/>' +
          '<image href="images/foot-logo.png" x="' + (dir > 0 ? 3 : -21) + '" y="-37.5" width="18" height="12" preserveAspectRatio="xMidYMid meet"/>' +
          '</g></g>';
        flagsG.appendChild(g);
        s.flag = g;
      });
      render(progress);
    }

    function render(p) {
      progress = p;
      if (!L) return;
      var len = Math.max(0.5, L * p);
      var a = trail.getPointAtLength(len), b = trail.getPointAtLength(Math.min(L, len + 2));
      var ang = Math.atan2(b.y - a.y, b.x - a.x) * 57.2958;
      if (len >= L - 2) { var c = trail.getPointAtLength(L - 3); ang = Math.atan2(a.y - c.y, a.x - c.x) * 57.2958; }
      jeep.style.transform = 'translate(' + a.x.toFixed(1) + 'px,' + a.y.toFixed(1) + 'px) translate(-50%,-50%) rotate(' + ang.toFixed(1) + 'deg)';
      trail.style.strokeDashoffset = (L - len).toFixed(1);
      var here = -1;
      stops.forEach(function (s, i) { if (len >= s.len - 2) here = i; });
      stops.forEach(function (s, i) {
        var on = i <= here;
        s.card.classList.toggle('is-reached', on);
        s.card.classList.toggle('is-here', i === here);
        s.pin.classList.toggle('is-on', on);
        s.pulse.classList.toggle('is-on', i === here);
        if (s.flag) s.flag.classList.toggle('is-planted', on);
      });
    }

    build();
    if (typeof evenHeadings === 'function') evenHeadings();
    var bt;
    window.addEventListener('resize', function () { clearTimeout(bt); bt = setTimeout(build, 200); });
    window.addEventListener('load', build);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(build);

    var gsap = window.gsap, ST = window.ScrollTrigger;
    if (REDUCE || !gsap || !ST) { render(1); return; }
    gsap.registerPlugin(ST);
    var drive = { p: 0 };
    gsap.to(drive, {
      p: 1,
      ease: 'none',
      /* from the very top of the page (the road is already on screen when the page
         opens, so a later start made the jeep leap half way on the first scroll)
         until the road's end is a little above the middle of the screen */
      scrollTrigger: { trigger: route, start: 0, end: 'bottom 60%', scrub: 0.8, invalidateOnRefresh: true },
      onUpdate: function () { render(drive.p); }
    });
  })();

  /* ---- gallery page: each photo group as a compact mosaic ------------------------
     The groups keep their headings (with the number of photos); each group's photos
     are packed into a grid of big (2x2), wide (2x1) and small tiles so that every row
     is full, whatever the number of photos (6 columns, 4 on tablets, 2 on phones). */
  (function () {
    if (!document.getElementById('honey-img')) return;
    var groups = document.querySelectorAll('.inner-room .food-service');
    /* edutourism uses the same page frame: one photo list, no group headings */
    if (!groups.length) groups = document.querySelectorAll('.inner-room .check-service');
    if (!groups.length) return;
    var lists = [];
    Array.prototype.forEach.call(groups, function (g) {
      var ul = g.querySelector('.rooms-lists');
      var h = g.querySelector('h4.food-with-icon');
      if (!ul) return;
      var items = Array.prototype.filter.call(ul.children, function (li) { return li.tagName === 'LI'; });
      if (h && !h.querySelector('.gm-count')) {
        var em = document.createElement('em');
        em.className = 'gm-count';
        em.textContent = items.length + (items.length === 1 ? ' photo' : ' photos');
        h.appendChild(em);
      }
      ul.classList.add('gm-grid');
      lists.push({ ul: ul, items: items });
    });

    function cols() { return window.innerWidth < 768 ? 2 : (window.innerWidth < 992 ? 4 : 6); }
    /* The grid is built only from full rows and two-row bands, so no row is ever
       left half empty. Each pattern lists its tiles as [row, col, width, height].
       The patterns are chosen (bands and rows taking turns) so the number of
       tiles adds up exactly to the number of photos. */
    var S = function (r, c) { return [r, c, 1, 1]; };
    var PATTERNS = {
      6: {
        band: [
          [[0, 0, 2, 2]].concat([2, 3, 4, 5].map(function (c) { return S(0, c); }), [2, 3, 4, 5].map(function (c) { return S(1, c); })),
          [[0, 0, 2, 2], [0, 2, 2, 1], S(0, 4), S(0, 5), S(1, 2), S(1, 3), [1, 4, 2, 1]],
          [[0, 0, 2, 2], S(0, 2), S(0, 3), S(1, 2), S(1, 3), [0, 4, 2, 2]]
        ],
        row: [
          [0, 1, 2, 3, 4, 5].map(function (c) { return S(0, c); }),
          [[0, 0, 2, 1], S(0, 2), S(0, 3), S(0, 4), S(0, 5)],
          [[0, 0, 2, 1], S(0, 2), S(0, 3), [0, 4, 2, 1]],
          [[0, 0, 2, 1], [0, 2, 2, 1], [0, 4, 2, 1]],
          [[0, 0, 3, 1], [0, 3, 3, 1]],
          [[0, 0, 6, 1]]
        ]
      },
      4: {
        band: [
          [[0, 0, 2, 2], S(0, 2), S(0, 3), S(1, 2), S(1, 3)],
          [[0, 0, 2, 2], [0, 2, 2, 1], [1, 2, 2, 1]]
        ],
        row: [
          [0, 1, 2, 3].map(function (c) { return S(0, c); }),
          [[0, 0, 2, 1], S(0, 2), S(0, 3)],
          [[0, 0, 2, 1], [0, 2, 2, 1]],
          [[0, 0, 4, 1]]
        ]
      },
      2: {
        band: [[[0, 0, 2, 2]]],
        row: [[S(0, 0), S(0, 1)], [[0, 0, 2, 1]]]
      }
    };
    function pack(n, C) {
      var P = PATTERNS[C], all = P.band.concat(P.row);
      /* which totals can still be made exactly (so a choice never strands photos) */
      var ok = [true];
      for (var t = 1; t <= n; t++) { ok[t] = all.some(function (p) { return p.length <= t && ok[t - p.length]; }); }
      var pos = [], row = 0, left = n, wantBand = true, mirror = false;
      while (left > 0) {
        var pool = wantBand ? P.band : P.row, pick = null;
        for (var i = 0; i < pool.length && !pick; i++) if (pool[i].length <= left && ok[left - pool[i].length]) pick = pool[i];
        if (!pick) { var other = wantBand ? P.row : P.band; for (var j = 0; j < other.length && !pick; j++) if (other[j].length <= left && ok[left - other[j].length]) pick = other[j]; }
        var h = 1;
        pick.forEach(function (t) {
          var c = mirror ? C - t[1] - t[2] : t[1];
          pos.push([row + t[0], c, t[2], t[3]]);
          h = Math.max(h, t[0] + t[3]);
        });
        if (h > 1) mirror = !mirror;          /* bands alternate sides */
        row += h; left -= pick.length; wantBand = !wantBand;
      }
      return pos;
    }
    function layout() {
      var C = cols();
      lists.forEach(function (l) {
        l.ul.style.setProperty('--gm-cols', C);
        var pos = pack(l.items.length, C);
        l.items.forEach(function (li, k) {
          var p = pos[k];
          li.style.setProperty('grid-column', (p[1] + 1) + ' / span ' + p[2], 'important');
          li.style.setProperty('grid-row', (p[0] + 1) + ' / span ' + p[3], 'important');
        });
      });
    }
    layout();
    var lt, lastC = cols();
    window.addEventListener('resize', function () {
      clearTimeout(lt);
      lt = setTimeout(function () { if (cols() !== lastC) { lastC = cols(); layout(); } }, 150);
    });
  })();

  /* ---- room details pages: a hotel-style room page ---------------------------------
     The room's photos (the ones the rooms page shows for it) as a gallery across the
     top; under it the room's name, its key facts, amenities, facilities and services,
     beside a booking card that stays in view. Services become a check-in card and
     the cancellation rules a "charge meter": one bar per rule, filling to the share of
     the tariff charged. Every word comes from the page itself. */
  (function () {
    var info = document.querySelector('.inner-room .book_info');
    if (!info) return;
    var col = info.parentNode;
    col.classList.add('rdx');
    var title = info.querySelector('.room_txt');
    var price = info.querySelector('.room_price_dtls');
    var occ = col.querySelector('.booking_info');
    var secs = Array.prototype.filter.call(col.children, function (e) { return e.classList.contains('room_dtls_info'); });
    var name = ((title && title.querySelector('h2')) || {}).textContent || '';
    name = name.trim();

    /* the gallery */
    var PHOTOS = {
      kanchanjangha: 'images/room-im/rom-slid-1.png',
      mayurakshi: 'images/room-im/rom-slid-2.png',
      bhagirathi: 'images/room-im/rom-slid-3.png',
      tribani: 'images/room-im/rom-slid-4.png'
    };
    var first = PHOTOS[name.toLowerCase()];
    var pics = ['images/rr-1.jpg', 'images/rr-3.jpg'].concat(first ? [first] : []);
    var gal = document.createElement('div');
    gal.className = 'rdx-gallery';
    gal.innerHTML = pics.map(function (src) {
      return '<a data-fancybox="room" href="' + src + '"><img src="' + src + '" alt="' + name + '" decoding="async"></a>';
    }).join('') + '<button type="button" class="rdx-gallery__all">View photos <em>' + pics.length + '</em></button>';
    gal.querySelector('.rdx-gallery__all').addEventListener('click', function () { gal.querySelector('a').click(); });

    /* the two columns */
    var layout = document.createElement('div');
    layout.className = 'rdx-layout';
    var main = document.createElement('div');
    main.className = 'rdx-main';
    var aside = document.createElement('aside');
    aside.className = 'rdx-aside';
    layout.appendChild(main);
    layout.appendChild(aside);
    if (title) main.appendChild(title);

    /* key facts: the room's bed, air conditioning and wi-fi, from its own lists */
    var facts = document.createElement('div');
    facts.className = 'rdx-facts';
    Array.prototype.forEach.call(col.querySelectorAll('.room_ame_dtls'), function (a) {
      var t = (a.querySelector('p') || {}).textContent || '';
      if (!/queen size bed|air condition\b|^\s*wi-?fi/i.test(t) || facts.children.length >= 3) return;
      if (facts.querySelector('[data-t="' + t.trim().toLowerCase() + '"]')) return;
      var chip = document.createElement('span');
      chip.className = 'rdx-fact';
      chip.setAttribute('data-t', t.trim().toLowerCase());
      var img = a.querySelector('img');
      chip.innerHTML = (img ? '<i><img src="' + img.getAttribute('src') + '" alt=""></i>' : '') + '<b></b>';
      chip.querySelector('b').textContent = t.replace(/\.\s*$/, '').trim();
      facts.appendChild(chip);
    });
    if (occ) main.appendChild(occ);
    if (facts.children.length) main.appendChild(facts);
    secs.forEach(function (s) { main.appendChild(s); });

    /* the booking card */
    var card = document.createElement('div');
    card.className = 'rdx-card';
    if (price) card.appendChild(price);
    var head = document.querySelector('.header-sec a[href*="hotel-spider"], a[href*="hotel-spider"]');
    if (head) {
      var bk = document.createElement('a');
      bk.className = 'rdx-book';
      bk.href = head.href;
      bk.target = '_blank';
      bk.rel = 'noopener';
      bk.setAttribute('data-bk', 'room-details');
      bk.innerHTML = 'Book this room ' + ARROW;
      card.appendChild(bk);
    }
    var tel = document.querySelector('.footer a[href^="tel:"]');
    if (tel) {
      var call = document.createElement('a');
      call.className = 'rdx-call';
      call.href = tel.getAttribute('href');
      call.innerHTML = '<i class="fa-solid fa-phone"></i><span><small>Prefer to talk?</small><b></b></span>';
      call.querySelector('b').textContent = tel.textContent.replace(/\s+/g, ' ').trim();
      card.appendChild(call);
    }
    aside.appendChild(card);

    col.insertBefore(gal, info);
    col.insertBefore(layout, info);
    info.parentNode.removeChild(info);

    /* services: a check-in card and a charge meter per cancellation policy */
    var svc = secs.filter(function (s) { return /services/i.test((s.querySelector('h2') || {}).textContent || ''); })[0];
    var ul = svc && svc.querySelector('ul.check-in');
    if (ul) {
      var times = [], policies = [], cur = null;
      Array.prototype.forEach.call(ul.children, function (li) {
        var t = li.textContent.replace(/\s+/g, ' ').trim();
        if (!t) return;
        if (li.classList.contains('serv_grn_txt')) times.push(t);
        else if (li.classList.contains('serv_yel_txt')) { cur = { title: t, rules: [] }; policies.push(cur); }
        else if (cur) cur.rules.push(t);
      });
      var box = document.createElement('div');
      box.className = 'rdx-svc';
      var esc = function (t) { var d = document.createElement('div'); d.textContent = t; return d.innerHTML; };
      var html = '';
      times.forEach(function (t) {
        var m = t.match(/^(.*?)\s*time\s+(.+)$/i);
        html += '<div class="rdx-time"><i class="fa-regular fa-clock"></i><span><small>' + esc(m ? m[1] : 'Time') + '</small><b>' + esc(m ? m[2] : t) + '</b></span></div>';
      });
      html += '<div class="rdx-policies">';
      policies.forEach(function (p) {
        var m = p.title.match(/^cancellation policy\s*:\s*(.*)$/i), head2 = m ? m[1] : p.title, note = '';
        var n = head2.match(/\(([^)]+)\)\s*$/);
        if (n) { note = n[1]; head2 = head2.replace(n[0], '').trim(); }
        var rows = p.rules.map(function (r) {
          var k = r.indexOf(':'), when = k > 0 ? r.slice(0, k) : r, what = k > 0 ? r.slice(k + 1).trim() : '';
          var pc = (what.match(/(\d+)\s*%/) || [])[1];
          var none = !pc && /no\s+(refund|cancellation)/i.test(what);
          return { when: when, what: what, p: pc ? +pc : (none ? 100 : 0), label: pc ? pc + '% charged' : (none ? 'No refund' : what) };
        }).sort(function (a, b) { return a.p - b.p; });
        html += '<div class="rdx-policy"><small>Cancellation policy</small><h3>' + esc(head2) + '</h3>' + (note ? '<p class="rdx-note">' + esc(note) + '</p>' : '') +
          '<div class="rdx-meter">' + rows.map(function (r) {
            return '<div class="rdx-rule' + (r.p >= 100 ? ' is-full' : '') + '" style="--p:' + r.p + '" title="' + esc(r.when + ': ' + r.what) + '">' +
              '<span class="rdx-when">' + esc(r.when) + '</span><span class="rdx-bar"><i></i></span><span class="rdx-pct">' + esc(r.label) + '</span></div>';
          }).join('') + '</div></div>';
      });
      html += '</div>';
      box.innerHTML = html;
      ul.parentNode.insertBefore(box, ul);
      ul.hidden = true;
      /* the bars fill when the meter comes into view */
      if ('IntersectionObserver' in window && !REDUCE) {
        var mio = new IntersectionObserver(function (en) {
          en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-on'); mio.unobserve(e.target); } });
        }, { threshold: 0.3 });
        Array.prototype.forEach.call(box.querySelectorAll('.rdx-meter'), function (m) { mio.observe(m); });
      } else {
        Array.prototype.forEach.call(box.querySelectorAll('.rdx-meter'), function (m) { m.classList.add('is-on'); });
      }
    }
    if (typeof evenHeadings === 'function') evenHeadings();
  })();

  /* ---- privacy policy and terms: a legal document with an "On this page" index ---
     The page's own sections (its h4 titles) get numbers and anchors; a sticky index
     beside the text links to them and lights up the one being read. */
  (function () {
    var doc = document.querySelector('.inner-room .content_page');
    if (!doc) return;
    var heads = doc.querySelectorAll('h4');
    if (heads.length < 2) return;
    var col = doc.parentNode;
    col.classList.add('lg-col');
    doc.id = doc.id || 'lg-top';
    var nav = document.createElement('nav');
    nav.className = 'lg-toc';
    nav.setAttribute('aria-label', 'On this page');
    var items = '<li><a href="#' + doc.id + '" data-i="-1">Overview</a></li>';
    Array.prototype.forEach.call(heads, function (h, i) {
      h.id = h.id || 'lg-' + (i + 1);
      h.classList.add('lg-h');
      var t = document.createElement('div');
      t.textContent = h.textContent.replace(/\s+/g, ' ').trim();
      items += '<li><a href="#' + h.id + '" data-i="' + i + '"><em>' + (i < 9 ? '0' : '') + (i + 1) + '</em>' + t.innerHTML + '</a></li>';
    });
    nav.innerHTML = '<small>On this page</small><ol>' + items + '</ol>';
    col.appendChild(nav);
    var links = nav.querySelectorAll('a');
    function mark(i) {
      Array.prototype.forEach.call(links, function (a) { a.classList.toggle('is-on', +a.getAttribute('data-i') === i); });
      /* tablets and phones: the index is a sideways strip held under the header;
         slide it so the part being read stays in view */
      var on = nav.querySelector('a.is-on'), ol = nav.querySelector('ol');
      if (on && ol && ol.scrollWidth > ol.clientWidth) {
        var li = on.parentNode;
        ol.scrollTo({ left: Math.max(0, li.offsetLeft - ol.offsetLeft - 16), behavior: 'smooth' });
      }
    }
    mark(-1);
    Array.prototype.forEach.call(links, function (a) {
      a.addEventListener('click', function (e) {
        var target = document.getElementById(a.getAttribute('href').slice(1));
        if (!target) return;
        e.preventDefault();
        var y = target.getBoundingClientRect().top + window.pageYOffset - (window.matchMedia('(max-width: 991px)').matches ? nav.offsetHeight + 110 : 120);
        if (window.jjjLenis) window.jjjLenis.scrollTo(y); else window.scrollTo({ top: y, behavior: 'smooth' });
      });
    });
    if ('IntersectionObserver' in window) {
      var seen = [];
      var tio = new IntersectionObserver(function (en) {
        en.forEach(function (e) { var i = Array.prototype.indexOf.call(heads, e.target); seen[i] = e.isIntersecting || e.boundingClientRect.top < 0; });
        var last = -1;
        Array.prototype.forEach.call(heads, function (h, i) { if (h.getBoundingClientRect().top < window.innerHeight * 0.35) last = i; });
        mark(last);
      }, { rootMargin: '0px 0px -60% 0px' });
      Array.prototype.forEach.call(heads, function (h) { tio.observe(h); });
    }
  })();

  /* ---- contact page: the map in a framed panel with a small "find us" card ------
     The address is the one already on the page; the directions link goes to the
     same place as the embedded map. */
  (function () {
    var frame = document.querySelector('.jjj-frame:not(.index-map)');
    var iframe = frame && frame.querySelector('iframe');
    if (!iframe || frame.querySelector('.jf-card')) return;
    frame.classList.add('jf-on');
    /* on the page colour, like the section above it and the booking band below */
    var wrap = document.createElement('div');
    wrap.className = 'jf-wrap';
    frame.parentNode.insertBefore(wrap, frame);
    wrap.appendChild(frame);
    var addr = '';
    Array.prototype.some.call(document.querySelectorAll('.inner-room p'), function (p) {
      if (/Lot No|West Bengal/i.test(p.textContent)) { addr = p.textContent.replace(/\s+/g, ' ').trim(); return true; }
      return false;
    });
    var src = iframe.getAttribute('src') || '';
    var lat = (src.match(/!3d(-?[\d.]+)/) || [])[1], lng = (src.match(/!2d(-?[\d.]+)/) || [])[1];
    var dir = lat && lng ? 'https://www.google.com/maps/dir/?api=1&destination=' + lat + ',' + lng : 'https://www.google.com/maps/search/?api=1&query=Jhore+Jole+Jongole';
    var card = document.createElement('div');
    card.className = 'jf-card';
    card.innerHTML = '<span class="jf-label">Find us</span>' +
      '<strong class="jf-title">Jhore Jole Jongole</strong>' +
      (addr ? '<p class="jf-addr"></p>' : '') +
      '<a class="jf-btn" target="_blank" rel="noopener" href="' + dir + '">Get directions ' + ARROW + '</a>';
    if (addr) card.querySelector('.jf-addr').textContent = addr;
    frame.appendChild(card);
  })();

  /* ---- cuisine page: arrows for the sideways beverage strip ---------------------- */
  Array.prototype.forEach.call(document.querySelectorAll('.inner-room .col-md-12'), function (col) {
    if (col.querySelector('.food-service') || !document.querySelector('.food-service')) return;
    var strip = col.querySelector('.rooms-lists');
    if (!strip) return;
    var arrows = document.createElement('div');
    arrows.className = 'cu-arrows';
    arrows.innerHTML = '<button type="button" aria-label="Previous" style="transform:scaleX(-1)">' + ARROW + '</button><button type="button" aria-label="Next">' + ARROW + '</button>';
    col.insertBefore(arrows, col.firstChild);
    function step(dir) {
      var li = strip.querySelector('li');
      strip.scrollBy({ left: dir * (li ? li.offsetWidth + 14 : 300) * 2, behavior: 'smooth' });
    }
    arrows.children[0].addEventListener('click', function () { step(-1); });
    arrows.children[1].addEventListener('click', function () { step(1); });
    /* jquery.lazy only watches the window: tell it when the strip moves */
    var t;
    strip.addEventListener('scroll', function () {
      clearTimeout(t);
      t = setTimeout(function () { window.dispatchEvent(new Event('scroll')); }, 80);
    }, { passive: true });
  });

  /* ---- rooms page: a number, arrows and a count on each room ------------------- */
  Array.prototype.forEach.call(document.querySelectorAll('.rom_dtls .room_row'), function (row, i) {
    var info = row.querySelector('.room_info');
    if (info) {
      var num = document.createElement('span');
      num.className = 'rm-num';
      num.setAttribute('aria-hidden', 'true');
      num.textContent = (i < 9 ? '0' : '') + (i + 1);
      info.insertBefore(num, info.firstChild);
    }
    var group = row.querySelector('.syning-slick');
    var forEl = group && group.querySelector('.slider-for');
    var jq = window.jQuery;
    if (!forEl || !jq || !jq.fn.slick || !forEl.classList.contains('slick-initialized')) return;
    var total = jq(forEl).slick('getSlick').slideCount;
    if (total < 2) return;
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    var ctrl = document.createElement('div');
    ctrl.className = 'rm-ctrl';
    ctrl.innerHTML = '<span class="rm-count">01 / ' + pad(total) + '</span>' +
      '<button type="button" class="rm-prev" aria-label="Previous photo" style="transform:scaleX(-1)">' + ARROW + '</button>' +
      '<button type="button" class="rm-next" aria-label="Next photo">' + ARROW + '</button>';
    group.appendChild(ctrl);
    var count = ctrl.querySelector('.rm-count');
    ctrl.querySelector('.rm-prev').addEventListener('click', function () { jq(forEl).slick('slickPrev'); });
    ctrl.querySelector('.rm-next').addEventListener('click', function () { jq(forEl).slick('slickNext'); });
    jq(forEl).on('afterChange', function (e, s, cur) { count.textContent = pad(cur + 1) + ' / ' + pad(total); });
  });

  /* ---- scroll reveals ---------------------------------------------------------- */
  if (REDUCE || !('IntersectionObserver' in window)) return;

  /* [selector, kind, stagger with the others that come into view at once?] */
  /* small pieces first (photos, amenities, paragraphs of a policy page), then the
     blocks around them; a block that already holds revealed pieces is left alone */
  var RULES = [
    ['.rooms-lists > li', 'ir-zoom', true],
    ['.room_ame_dtls, .food-with-icon, .occu_info', '', true],
    ['.content_page p, .content_page h4, .content_page ul', '', false],
    ['.inner-heading > h2', 'ir-head', false],
    ['.room_row, .room_dtls_info, .contact_form, .jjj-frame, .contact-about', '', false],
    ['.activity-wrapper, .check-service:not(.content_page), .check-in:not(.content_page), .guest-info, .all-service-info', '', true],
    ['.inner-room p', '', false]
  ];
  var MAX_STAGGER = 8, STEP = 0.07;

  var root = document.querySelectorAll('.inner-room, .inner-room ~ section:not(.bk-band)');
  var picked = [];
  function inside(el) {
    for (var i = 0; i < picked.length; i++) if (picked[i] !== el && picked[i].contains(el)) return true;
    return false;
  }
  Array.prototype.forEach.call(root, function (sec) {
    RULES.forEach(function (rule) {
      var list = sec.querySelectorAll(rule[0]);
      Array.prototype.forEach.call(list, function (el) {
        if (el.classList.contains('ir-r') || inside(el) || el.querySelector('.ir-r')) return;
        el.classList.add('ir-r');
        if (rule[1]) el.classList.add(rule[1]);
        if (rule[2]) el.setAttribute('data-ir-stagger', '');
        picked.push(el);
      });
    });
  });

  /* items of a list that come into view together follow one another */
  var io = new IntersectionObserver(function (entries) {
    var n = 0;
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      if (e.target.hasAttribute('data-ir-stagger')) e.target.style.setProperty('--d', (Math.min(n++, MAX_STAGGER) * STEP).toFixed(2) + 's');
      e.target.classList.add('is-in');
      io.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.01 });
  picked.forEach(function (el) { io.observe(el); });

  /* never leave anything hidden: a lightbox, a print, a jump link... */
  window.addEventListener('beforeprint', function () { picked.forEach(function (el) { el.classList.add('is-in'); }); });
})();
