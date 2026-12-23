/* Page turns: each project hands over to the next in its own language.
     into Paperling   Snipflag's capture marquee opens until it is the whole screen
     into Paperwren   Paperling's page is turned like a sheet of paper
     into Vuoom       the record dot in Vuoom's own logo opens like an iris
     into coldframe   ten render slabs rise in parallel, in the three blues of its logo
   On wide screens with a mouse, every band is a tall slot holding a sticky page (site.css, .turns).
   The arriving page is held still in the window and uncovered with a clip-path as you scroll, so
   the turn is always exactly where the scrollbar is. Elsewhere the bands simply follow each other.
   Also: the roots that grow from the tree into the catalogue.
   Exposes window.Turns = { mount(opts), roots(host) }. */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var inOut = function (t) { t = clamp(t, 0, 1); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var smooth = function (t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  var px = function (v) { return Math.round(v * 10) / 10; };
  function el(tag, attrs, parent) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  function points(list, unit) { return list.map(function (p) { return px(p[0]) + unit + ' ' + px(p[1]) + unit; }).join(unit ? ',' : ' '); }

  /* Each turn draws its own trim into an SVG under the arriving page and returns the page's clip-path. */
  var TURNS = {
    paperling: function (svg) {
      var dim = el('rect', { width: '100%', height: '100%', fill: '#071411' }, svg);
      var corners = el('path', { fill: 'none', stroke: '#FFB25B', 'stroke-width': 9 }, svg);
      var tag = el('g', {}, svg); el('rect', { width: 132, height: 30, fill: '#FFB25B' }, tag);
      var size = el('text', { x: 66, y: 20, 'text-anchor': 'middle', 'class': 'm', 'font-size': 14, fill: '#0C1F1B' }, tag);
      return function (p, W, H) {
        var e = inOut(p * 1.04), cx = W * .68, cy = H * .5, w = lerp(0, W, e), h = lerp(0, H, Math.pow(e, .92));
        var x = lerp(cx, 0, e), y = lerp(cy, 0, e), X = x + w, Y = y + h, o = 9, k = Math.min(64, 12 + w * .12);
        dim.setAttribute('opacity', .6 * clamp(p * 5, 0, 1));
        corners.setAttribute('opacity', p < .02 ? 0 : 1);
        corners.setAttribute('d', 'M' + px(x - o) + ' ' + px(y + k) + 'V' + px(y - o) + 'H' + px(x + k) + 'M' + px(X - k) + ' ' + px(y - o) + 'H' + px(X + o) + 'V' + px(y + k) + 'M' + px(X + o) + ' ' + px(Y - k) + 'V' + px(Y + o) + 'H' + px(X - k) + 'M' + px(x + k) + ' ' + px(Y + o) + 'H' + px(x - o) + 'V' + px(Y - k));
        tag.setAttribute('transform', 'translate(' + px(X - 122) + ' ' + px(y - 48) + ')');
        tag.setAttribute('opacity', p < .06 ? 0 : 1);
        size.textContent = Math.round(w) + ' × ' + Math.round(h);
        return 'inset(' + px(y) + 'px ' + px(W - X) + 'px ' + px(H - Y) + 'px ' + px(x) + 'px)';
      };
    },
    /* A sheet of paper, rolled over a cylinder. t is the distance from the bottom right corner along the
       direction of the pull. Paper that has not reached the roll (t > s) lies flat; the next half turn wraps
       around it; the rest lies face down on top. Edges are sampled, so they bend as real paper does. */
    paperwren: function (svg, page) {
      var defs = el('defs', {}, svg), id = 0;
      function shade(stops) { var g = el('linearGradient', { id: 'peel-' + (++id), gradientUnits: 'userSpaceOnUse' }, defs); stops.forEach(function (c) { el('stop', { offset: c[0], 'stop-color': c[1], 'stop-opacity': c[2] === undefined ? 1 : c[2] }, g); }); return g; }
      var castG = shade([[0, '#081613', .42], [.3, '#081613', .2], [1, '#081613', 0]]), frontG = shade([[0, '#A85200'], [.35, '#E67C00'], [1, '#FF8C00']]);
      var backG = shade([[0, '#B4884F'], [.1, '#D9B881'], [.27, '#F3DFB9'], [.42, '#FFFAEE'], [.62, '#FCF0D8'], [1, '#F9EACB']]);
      var cast = el('polygon', { fill: 'url(#peel-1)' }, svg);
      var soft = [30, 18, 8].map(function (w) { return el('polygon', { fill: 'none', stroke: '#4A2500', 'stroke-width': w, 'stroke-linejoin': 'round', opacity: .07 }, svg); });
      var front = el('polygon', { fill: 'url(#peel-2)' }, svg), back = el('polygon', { fill: 'url(#peel-3)' }, svg);
      var ghosts = [0, 1, 2, 3].map(function () { return el('polygon', { fill: '#1C1206', opacity: .03 }, svg); });
      var prev = page.closest('.band').previousElementSibling, marks = [], marksFor = 0;
      function clip(poly, f) {
        var out = [];
        for (var i = 0; i < poly.length; i++) { var q = poly[i], r = poly[(i + 1) % poly.length], a = f(q), b = f(r); if (a <= 0) out.push(q); if (a * b < 0) { var k = a / (a - b); out.push([lerp(q[0], r[0], k), lerp(q[1], r[1], k)]); } }
        return out;
      }
      function dense(poly, n) { var out = []; for (var i = 0; i < poly.length; i++) { var q = poly[i], r = poly[(i + 1) % poly.length]; for (var k = 0; k < n; k++) out.push([lerp(q[0], r[0], k / n), lerp(q[1], r[1], k / n)]); } return out; }
      function box(r) { return [[r.left, r.top], [r.right, r.top], [r.right, r.bottom], [r.left, r.bottom]]; }
      return function (p, W, H) {
        if (marksFor !== W) { // what is printed on the front, for the faint show-through
          marksFor = W; var o = prev.querySelector('.band-page').getBoundingClientRect();
          marks = ['.ed rect', '.name', '.what', '.visit'].map(function (c) { var e = prev.querySelector(c); if (!e) return []; var r = e.getBoundingClientRect(); return box({ left: r.left - o.left, right: r.right - o.left, top: r.top - o.top, bottom: r.bottom - o.top }); });
        }
        var k = clamp(p, 0, 1), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        var a = lerp(46, 9, smooth(k * 1.15)) * Math.PI / 180, n = [-Math.cos(a), -Math.sin(a)], r = lerp(18, Math.min(104, W * .07), Math.sin(Math.PI * Math.min(1, k * .9 + .06)));
        var s = e * (W * Math.cos(a) + H * Math.sin(a) + r * 1.1), half = Math.PI * r / 2, full = Math.PI * r, sheet = [[0, 0], [W, 0], [W, H], [0, H]];
        var t = function (q) { return (q[0] - W) * n[0] + (q[1] - H) * n[1]; }, at = function (d) { return [W + n[0] * d, H + n[1] * d]; };
        var roll = function (q) { var u = t(q), d = s - u; if (d <= 0) return q; var v = d < full ? s - r * Math.sin(d / r) : s + d - full; return [q[0] + (v - u) * n[0], q[1] + (v - u) * n[1]]; };
        var turned = function (poly, seg) { var c = clip(poly, function (q) { return t(q) - (s - half); }); return c.length > 2 ? points(dense(c, seg).map(roll), '') : ''; };
        function run(g, from, to) { var u = at(from), v = at(to); g.setAttribute('x1', px(u[0])); g.setAttribute('y1', px(u[1])); g.setAttribute('x2', px(v[0])); g.setAttribute('y2', px(v[1])); }
        var over = turned(sheet, 22), edge = clip(clip(sheet, function (q) { return t(q) - s - 1.5; }), function (q) { return s - half - t(q); });
        run(castG, s - r * .75, s - r - 70 - r); run(frontG, s - r, s); run(backG, s - r, s + r * 2.1);
        var under = clip(clip(sheet, function (q) { return t(q) - s; }), function (q) { return s - r * 2 - 70 - t(q); });
        cast.setAttribute('points', under.length > 2 ? points(under, '') : '');
        front.setAttribute('points', edge.length > 2 ? points(dense(edge, 10).map(roll), '') : '');
        soft.forEach(function (b) { b.setAttribute('points', over); }); back.setAttribute('points', over);
        ghosts.forEach(function (g, i) { g.setAttribute('points', marks[i].length ? turned(marks[i], 8) : ''); });
        var bare = clip(sheet, function (q) { return t(q) - s; });
        return bare.length > 2 ? 'polygon(' + points(bare, 'px') + ')' : 'polygon(0 0, 0 0, 0 0)';
      };
    },
    vuoom: function (svg, page) {
      var red = el('circle', { fill: '#E5484D' }, svg), dot = page.querySelector('.logo circle');
      return function (p, W, H) {
        // The dot of the logo, where it will be once the page has arrived.
        var d = dot.getBoundingClientRect(), o = page.getBoundingClientRect(), cx = d.left - o.left + d.width / 2, cy = d.top - o.top + d.height / 2;
        var R = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy)) + 4;
        red.setAttribute('cx', px(cx)); red.setAttribute('cy', px(cy));
        red.setAttribute('r', px(R * inOut(p * 1.3) + d.width / 2 * clamp(p * 12, 0, 1)));
        return 'circle(' + px(R * inOut((p - .2) / .8)) + 'px at ' + px(cx) + 'px ' + px(cy) + 'px)';
      };
    },
    coldframe: function (svg) {
      var N = 10, ice = el('polygon', { fill: '#7FD6EE' }, svg), pale = el('polygon', { fill: '#B8E9F6' }, svg);
      var late = [.1, .3, .02, .22, .38, .14, .34, .06, .26, .18];
      function slabs(p, lead, W, H) {
        var out = [[0, H + 2]], w = W / N, tilt = 34;
        for (var i = 0; i < N; i++) { var k = smooth((p * 1.42 - late[i] + lead) / .82), y = lerp(H + tilt + 4, -tilt - 4, k); out.push([i * w, y - tilt / 2], [(i + 1) * w, y + tilt / 2]); }
        out.push([W, H + 2]); return out;
      }
      return function (p, W, H) {
        ice.setAttribute('points', points(slabs(p, p > .001 ? .17 : 0, W, H), '')); pale.setAttribute('points', points(slabs(p, p > .001 ? .08 : 0, W, H), ''));
        return 'polygon(' + points(slabs(p, 0, W, H), 'px') + ')';
      };
    }
  };

  function mount(opts) {
    var bands = Array.prototype.slice.call(document.querySelectorAll('.band')), shelf = document.querySelector('.shelf');
    var W = 0, H = 0, lastY = -1, dirty = true, alive = true, current = -1;
    var items = bands.map(function (band) {
      var page = band.querySelector('.band-page'), item = { band: band, page: page, top: 0, p: -1, arrived: false, off: null };
      if (TURNS[band.id]) {
        var svg = el('svg', { 'class': 'turn', 'aria-hidden': 'true' }); band.insertBefore(svg, page);
        if (band.id === 'paperwren') svg.classList.add('over'); // the turning sheet lies on top of both pages
        item.svg = svg; item.draw = TURNS[band.id](svg, page);
      }
      return item;
    });
    function measure() {
      var y = window.scrollY; W = document.documentElement.clientWidth; H = window.innerHeight;
      items.forEach(function (it) { it.top = it.band.getBoundingClientRect().top + y; it.p = -1; });
      items.shelf = shelf.getBoundingClientRect().top + y;
      dirty = true;
    }
    function away(it, off) { if (it.off !== off) { it.off = off; it.band.toggleAttribute('data-off', off); } }
    // Called once per frame, straight after the scroll position has moved.
    function tick() {
      var y = window.scrollY; if (!alive || (y === lastY && !dirty)) return; lastY = y; dirty = false;
      var on = -1;
      items.forEach(function (it, i) {
        var top = it.top - y, p = clamp(1 - top / H, 0, 1), next = i + 1 < items.length ? items[i + 1].top : items.shelf, cover = clamp(1 - (next - y) / H, 0, 1);
        if (p > .5) on = i;
        away(it, p < .85 || cover > .3);
        if (p > .3 && !it.arrived) { it.arrived = true; opts.onArrive(it.band); }
        var awake = top < H * 1.15 && cover < .995; if (awake !== it.awake) { it.awake = awake; opts.onWake(it.band, awake); }
        // Films stand still while a page is moving: the turn gets the whole computer.
        var still = (p >= .97 || !it.draw) && cover <= .03; if (still !== it.still) { it.still = still; opts.onStill(it.band, still); }
        if (p <= .02 && it.arrived) { it.arrived = false; opts.onLeave(it.band); }
        // Fully covered by the next page: its film can rest.
        if (it.arrived && (cover > .995) !== !!it.covered) { it.covered = cover > .995; if (it.covered) opts.onLeave(it.band); else opts.onArrive(it.band); }
        if (!it.draw || p === it.p) return;
        it.p = p;
        var live = p > 0 && p < 1;
        it.svg.style.visibility = live ? 'visible' : 'hidden';
        it.page.style.transform = it.svg.style.transform = live ? 'translate3d(0,' + (-top) + 'px,0)' : '';
        it.page.style.clipPath = live ? it.draw(p, W, H) : '';
      });
      if (on !== current) current = on;
    }
    // Tabbing must never land on a page that is still covered. Only Tab counts: browsers repeat the
    // focus event when you come back to the window, and that must not move the page.
    var tabbed = 0;
    function key(e) { if (e.key === 'Tab') tabbed = performance.now(); }
    function focus(e) {
      if (performance.now() - tabbed > 120) return;
      var it = items.filter(function (i) { return i.band.contains(e.target); })[0];
      if (it && (window.scrollY < it.top - 2 || it.off)) opts.jump(it.top);
    }
    document.addEventListener('keydown', key, true); document.addEventListener('focusin', focus);
    window.addEventListener('resize', measure);
    var ro = new ResizeObserver(measure); ro.observe(document.body);
    measure(); tick();
    return {
      tick: tick, measure: measure,
      // Mid-turn, where should the page come to rest? null when it already is at rest.
      rest: function () {
        for (var i = 1; i < items.length; i++) { var p = 1 - (items[i].top - window.scrollY) / H; if (p > .02 && p < .985) return p > .42 ? items[i].top : items[i].top - H; }
        return null;
      },
      destroy: function () {
        alive = false; ro.disconnect(); window.removeEventListener('resize', measure); document.removeEventListener('keydown', key, true); document.removeEventListener('focusin', focus);
        items.forEach(function (it) { if (it.svg) it.svg.remove(); it.page.style.transform = it.page.style.clipPath = ''; it.band.removeAttribute('data-off'); });
      }
    };
  }

  /* Five roots, one for each project, ending in its colour. Each is three strokes of falling weight, so it tapers. */
  var ROOTS = [
    ['M470 -20C462 40 392 52 352 96S250 120 214 178', '#FFB25B', 26], ['M492 -20C486 60 444 96 430 150S372 214 380 286', '#FF8C00', 24],
    ['M508 -20C510 70 520 112 508 176S540 270 516 352', '#5FB0A3', 28], ['M526 -20C536 58 590 84 612 150S676 206 664 270', '#E5484D', 24], ['M546 -20C560 34 640 48 690 88S800 104 838 168', '#7FD6EE', 26]
  ];
  var HAIRS = ['M352 96C330 88 300 96 282 82', 'M430 150C408 156 392 148 372 160', 'M508 176C530 196 552 190 566 206', 'M612 150C634 150 650 138 676 146', 'M690 88C712 74 744 78 760 62', 'M392 60C380 80 372 96 344 128', 'M590 92C596 120 580 140 588 168'];
  function roots(host) {
    var svg = el('svg', { 'class': 'roots', viewBox: '0 0 1000 380', 'aria-hidden': 'true' }), strokes = [], tips = [];
    HAIRS.forEach(function (d) { strokes.push({ e: el('path', { d: d, pathLength: 1, 'stroke-width': 3.5 }, svg), a: .35, b: .9 }); });
    ROOTS.forEach(function (r, i) {
      [[1, .3], [.84, .44], [.68, .57], [.52, .7], [.36, .84], [.2, 1]].forEach(function (w) { strokes.push({ e: el('path', { d: r[0], pathLength: 1, 'stroke-width': r[2] * w[0] }, svg), a: 0, b: .82 + i * .035, len: w[1] }); });
      var end = r[0].match(/(\d+) (\d+)$/);
      tips.push(el('rect', { x: end[1] - 6, y: end[2] - 2, width: 12, height: 12, fill: r[1], 'class': 'root-tip' }, svg));
    });
    host.insertBefore(svg, host.firstChild);
    function set(p) {
      strokes.forEach(function (s) { var k = smooth((p - s.a) / (s.b - s.a)) * (s.len || 1); s.e.setAttribute('stroke-dasharray', k.toFixed(3) + ' 2'); s.e.style.opacity = k < .004 ? 0 : 1; });
      tips.forEach(function (t, i) { t.classList.toggle('on', p > .84 + i * .035); });
    }
    set(0);
    return { el: svg, set: set };
  }

  window.Turns = { mount: mount, roots: roots };
})();
