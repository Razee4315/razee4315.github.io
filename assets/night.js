/* The night sky over the roost: stars, an occasional shooting star and fireflies on one canvas.
   Fireflies wander near the nests and drift toward a cursor. When all ten birds are home they rise
   and become a constellation: a wren. Runs only while the roost is on screen; still for reduced motion. */
(function () {
  'use strict';
  var canvas = document.querySelector('[data-night]'), foot = document.querySelector('[data-foot]');
  if (!canvas || !foot || !canvas.getContext) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ctx = null, W = 0, H = 0, T = 0, last = 0, running = false, visible = false;
  var rand = function (a, b) { return a + Math.random() * (b - a); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  // The Paperwren bird as stars, in its own 64-unit box; pairs of indices are the lines between them.
  var WREN = [[4, 8], [15, 21], [24, 27], [31, 21], [36, 14], [43, 11.5], [50, 16], [61, 22], [52, 25], [51, 36], [44, 48], [33, 54], [21, 50], [15, 41], [9, 18], [42, 34], [30, 28.5], [14, 38], [31, 42], [28, 61], [36, 61], [45, 19.5]];
  var LINES = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 12], [12, 13], [13, 14], [14, 0], [15, 16], [16, 17], [17, 18], [18, 15], [11, 19], [11, 20]];
  var stars = [], flies = [], shot = null, nextShot = 5, home = 0, form = 0, mouse = { x: 0, y: 0, on: false }, box = { x: 0, y: 0, s: 1 }, clear = { l: 2, r: 2, t: 2, b: 2 };
  for (var i = 0; i < 120; i++) stars.push({ x: Math.random(), y: Math.pow(Math.random(), 1.35), r: rand(.5, 1.5), p: rand(0, 7), v: rand(.5, 1.8) });
  for (i = 0; i < WREN.length; i++) flies.push({ x: rand(.05, .95), y: rand(.35, .8), vx: 0, vy: 0, a: rand(0, 7), p: rand(0, 7), v: rand(.9, 2), k: 0 });

  function size() {
    var r = canvas.getBoundingClientRect(), dpr = window.__lite ? 1 : Math.min(2, window.devicePixelRatio || 1);
    if (!r.width) return;
    W = r.width; H = r.height; canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // Beside the heading when there is room, above it on small screens.
    var spot = document.querySelector('[data-constellation]').getBoundingClientRect(), t = document.querySelector('.roost-intro').getBoundingClientRect(), mid = r.left + W / 2, half = Math.min(t.width / 2, 250);
    clear = { l: (mid - half - r.left) / W, r: (mid + half - r.left) / W, t: (t.top - r.top - 14) / H, b: (t.bottom - r.top + 14) / H }; // no stars behind the words
    box = { x: spot.left - r.left, y: spot.top - r.top, s: spot.width / 64 };
    if (reduce) draw(0); else start();
  }
  function draw(dt) {
    T += dt; ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#FFF3D5';
    stars.forEach(function (s) {
      var sy = s.y * .72; if (s.x > clear.l && s.x < clear.r && sy > clear.t && sy < clear.b) return;
      ctx.globalAlpha = clamp((.35 + .65 * Math.abs(Math.sin(T * s.v * .5 + s.p))) * (1 - s.y * .6), 0, 1);
      ctx.beginPath(); ctx.arc(s.x * W, s.y * H * .72, s.r, 0, 6.3); ctx.fill();
    });
    if (shot) {
      shot.t += dt / .9;
      var e = 1 - Math.pow(1 - clamp(shot.t, 0, 1), 3), x = shot.x + e * shot.d * 340, y = shot.y + e * 130, tail = (1 - clamp(shot.t, 0, 1)) * 130;
      ctx.globalAlpha = 1 - clamp(shot.t, 0, 1); ctx.strokeStyle = '#FFF3D5'; ctx.lineWidth = 2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - shot.d * tail * .93, y - tail * .36); ctx.stroke();
      if (shot.t >= 1) shot = null;
    } else if (!reduce && (nextShot -= dt) < 0) { nextShot = rand(7, 14); shot = { t: 0, x: rand(.15, .85) * W, y: rand(.04, .2) * H, d: Math.random() < .5 ? -1 : 1 }; }

    var together = home >= 10;
    form = clamp(form + (together ? dt / 2.6 : -dt / .7), 0, 1);
    if (form > .4) {
      ctx.strokeStyle = '#FFDF97'; ctx.lineWidth = 1.4;
      LINES.forEach(function (l, n) {
        var k = clamp((form - .4) / .6 * (LINES.length + 5) - n, 0, 5) / 5; if (!k) return;
        var a = flies[l[0]], b = flies[l[1]]; ctx.globalAlpha = .62 * k;
        ctx.beginPath(); ctx.moveTo(a.x * W, a.y * H); ctx.lineTo((a.x + (b.x - a.x) * k) * W, (a.y + (b.y - a.y) * k) * H); ctx.stroke();
      });
    }
    flies.forEach(function (f, n) {
      var px = f.x * W, py = f.y * H;
      if (together) {
        var tx = box.x + WREN[n][0] * box.s, ty = box.y + WREN[n][1] * box.s;
        f.k = reduce ? 1 : clamp(f.k + dt / 1.6, 0, 1); // a slow gathering, then a firm hold
        var pull = 1 - Math.exp(-(1 + 7 * f.k) * f.k * (dt || .1)); if (reduce) pull = 1;
        px += (tx - px) * pull; py += (ty - py) * pull; f.vx = f.vy = 0;
      } else {
        f.k = 0; f.a += rand(-2.6, 2.6) * dt;
        f.vx += Math.cos(f.a) * 26 * dt; f.vy += Math.sin(f.a) * 20 * dt;
        if (mouse.on) { var dx = mouse.x - px, dy = mouse.y - py, d = Math.hypot(dx, dy) || 1; if (d < 260) { var g = (d < 46 ? -90 : 46) * dt / d; f.vx += dx * g; f.vy += dy * g; } }
        if (py < H * .3) f.vy += 30 * dt; if (py > H * .72) f.vy -= 40 * dt; if (px < 20) f.vx += 40 * dt; if (px > W - 20) f.vx -= 40 * dt;
        var drag = Math.exp(-.9 * dt); f.vx *= drag; f.vy *= drag; px += f.vx * dt; py += f.vy * dt;
      }
      f.x = px / W; f.y = py / H;
      var glow = f.k > .6 ? .85 + .15 * Math.sin(T * 2 + f.p) : Math.pow(.5 + .5 * Math.sin(T * f.v + f.p), 2);
      ctx.fillStyle = '#FFDF97';
      ctx.globalAlpha = .14 * glow; ctx.beginPath(); ctx.arc(px, py, 9, 0, 6.3); ctx.fill();
      ctx.globalAlpha = .25 + .75 * glow; ctx.beginPath(); ctx.arc(px, py, 2.2, 0, 6.3); ctx.fill();
    });
    ctx.globalAlpha = 1;
  }
  var skip = false;
  function frame(now) {
    if (!visible || !ctx || document.hidden) { running = false; last = 0; return; }
    if (window.__lite && (skip = !skip)) { requestAnimationFrame(frame); return; }
    var dt = last ? Math.min((now - last) / 1000, .05) : 1 / 60; last = now; draw(dt); requestAnimationFrame(frame);
  }
  function start() { if (!reduce && visible && ctx && !running && !document.hidden) { running = true; requestAnimationFrame(frame); } }
  document.addEventListener('flock:home', function (e) { home = e.detail; foot.classList.toggle('all-home', home >= 10); if (reduce && ctx) { form = home >= 10 ? 1 : 0; draw(0); } });
  document.addEventListener('pointermove', function (e) { if (!visible) return; var r = canvas.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; mouse.on = mouse.y > 0; }, { passive: true });
  document.addEventListener('visibilitychange', start);
  // The canvas is set up when the reader is a screen away, not while the page is loading.
  var near = new IntersectionObserver(function (e) {
    if (!e[0].isIntersecting) return;
    near.disconnect(); ctx = canvas.getContext('2d'); size(); new ResizeObserver(size).observe(canvas);
  }, { rootMargin: '100% 0px' });
  near.observe(foot);
  new IntersectionObserver(function (e) { visible = e[0].isIntersecting; foot.classList.toggle('awake', visible); start(); }).observe(canvas);
})();
