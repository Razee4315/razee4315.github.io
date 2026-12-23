/* Page behaviour (docs/05). The birds and the catalogue work without any library; GSAP, ScrollTrigger,
   SplitText and Lenis add the choreography when they load: the morning (tree, sun, headline), the five
   product films (films.js), the page turns between them (turns.js), the shelf, and dusk (night.js). */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ================= pace: the page looks after slow computers =================
     If frames keep arriving late the page drops to a lighter gear, once, for the rest of the visit: ambient
     loops stop, the animals and the night run at half the frames, films at 24 a second. Nothing disappears. */
  function lighten() {
    if (window.__lite) return;
    window.__lite = true; root.classList.add('lite');
    try { sessionStorage.setItem('pace', 'lite'); } catch (e) {}
    if (window.__films) window.__films.resync();
    if (window.__lenis) window.__lenis.options.lerp = .16;
  }
  (function () {
    var saved = null; try { saved = sessionStorage.getItem('pace'); } catch (e) {}
    var net = navigator.connection;
    if (saved === 'lite' || navigator.deviceMemory <= 2 || navigator.hardwareConcurrency <= 2 || (net && net.saveData)) { lighten(); return; }
    if (reduce) return;
    var before = 0, mean = 16.7, late = 0, used = -1e4;
    ['wheel', 'pointermove', 'touchstart'].forEach(function (n) { window.addEventListener(n, function () { used = performance.now(); }, { passive: true }); });
    requestAnimationFrame(function watch(now) {
      var dt = now - before; before = now;
      // Only a window in use counts: browsers slow background windows down on purpose.
      if (dt < 250 && now > 3200 && (document.hasFocus() || now - used < 4000)) { mean += (dt - mean) * .06; late = mean > 23 ? late + dt : Math.max(0, late - dt * 2); }
      if (late > 800) lighten(); else requestAnimationFrame(watch);
    });
  })();

  /* ================= the tree and the flock ================= */
  var sceneArt = $('.scene-art'), label = $('[data-invite-label]'), live = $('[data-live]'), inviteBtn = $('[data-invite]');
  var sceneSvg = $('[data-tree]');
  var tree = window.Birds ? Birds.tree(sceneSvg) : null;
  var flock = window.Birds ? Birds.flock({
    sky: $('[data-sky]'), tree: tree,
    // Tell the meadow when a bird lands in the tree so the animals can look up.
    onLand: function (spot) { if (spot && spot.kind === 'tree') document.dispatchEvent(new CustomEvent('flock:tree-landing')); },
    onChange: function (n, max) {
      var roostInvite = $('[data-roost-invite]');
      if (roostInvite && n >= max) { roostInvite.disabled = true; roostInvite.textContent = 'The flock is complete'; }
      live.textContent = n >= max ? 'Ten birds. The flock is complete.' : (n === 1 ? 'One bird is out.' : n + ' birds are out.');
      if (n >= max) { inviteBtn.disabled = true; label.textContent = 'The flock is full'; }
    }
  }) : null;

  if (flock) {
    flock.setSound(false);
    // The tree grows, the sun comes up behind the hills, then the first wren flies in and lands.
    var atTop = window.scrollY < window.innerHeight * .6;
    requestAnimationFrame(function () {
      sceneArt.classList.add('grown');
      if (atTop && !window.__lite) tree.grow(); // a computer known to be slow gets the grown tree at once
    });
    if (reduce) flock.spawnOnTree(1); else setTimeout(function () { if (!flock.count()) flock.flyIn(1); }, atTop ? 1250 : 200);

    inviteBtn.addEventListener('click', function () { flock.spawnFromHouse(); });
    // The tree owns its click so the document's no-bird guard cannot swallow it.
    sceneSvg.addEventListener('click', function (event) { flock.spawnAt(event.clientX, event.clientY); });
    sceneSvg.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); flock.spawnFromHouse(); }
    });
    sceneSvg.addEventListener('pointerdown', function () { sceneSvg.classList.remove('keyboard-focus'); });
    document.addEventListener('keydown', function (event) { if (event.key === 'Tab') sceneSvg.classList.add('keyboard-focus'); });

    document.addEventListener('click', function (e) {
      var t = e.target; if (e.button !== 0 || !t || !t.closest || t.closest('a, button, input, textarea, select, label, [data-no-bird]')) return;
      var sel = window.getSelection && String(window.getSelection()); if (sel) return;
      flock.spawnAt(e.clientX, e.clientY);
    });
  }

  /* ================= the scene answers the cursor ================= */
  if (fine && !reduce) {
    var mouse = { x: 0, y: 0 }, eased = { x: 0, y: 0 }, moving = false, sweep = { x: 0, t: 0, last: 0 };
    var glide = function () {
      eased.x += (mouse.x - eased.x) * .06; eased.y += (mouse.y - eased.y) * .06;
      sceneArt.style.setProperty('--mx', eased.x.toFixed(3)); sceneArt.style.setProperty('--my', eased.y.toFixed(3));
      if (Math.abs(mouse.x - eased.x) + Math.abs(mouse.y - eased.y) > .004) requestAnimationFrame(glide); else moving = false;
    };
    $('.hero').addEventListener('pointermove', function (e) {
      mouse.x = e.clientX / innerWidth * 2 - 1; mouse.y = e.clientY / innerHeight * 2 - 1;
      if (!moving) { moving = true; requestAnimationFrame(glide); }
      // Sweeping through the leaves rustles the limb underneath.
      var now = performance.now(), dt = now - sweep.t, vx = (e.clientX - sweep.x) / Math.max(8, dt);
      sweep.x = e.clientX; sweep.t = now;
      if (tree && dt < 90 && Math.abs(vx) > .25 && now - sweep.last > 280 && e.target.closest('[data-tree]')) { sweep.last = now; tree.rustle(e.clientX, e.clientY, vx); }
    }, { passive: true });
  }

  /* Meadow residents live in assets/meadow.js, the night sky in assets/night.js. */

  /* ================= nav: hide going down, show going up; mark the project on screen ================= */
  var nav = $('[data-nav]'), lastY = window.scrollY, navLinks = $$('[data-nav-link]'), marked = null;
  var places = navLinks.map(function (a) { return { a: a, el: document.getElementById(a.getAttribute('href').slice(1)) }; });
  function onScroll(y) {
    if (y > lastY + 6 && y > 160) nav.classList.add('hide'); else if (y < lastY - 6 || y < 160) nav.classList.remove('hide');
    lastY = y;
    // The last section whose top has passed the middle of the window.
    var on = null; places.forEach(function (p) { if (p.el && p.el.getBoundingClientRect().top < innerHeight * .5) on = p; });
    if (on !== marked) { marked = on; places.forEach(function (p) { p.a.setAttribute('aria-current', p === on ? 'true' : 'false'); }); }
  }
  window.addEventListener('scroll', function () { onScroll(window.scrollY); }, { passive: true });
  onScroll(window.scrollY);
  nav.addEventListener('focusin', function () { nav.classList.remove('hide'); });

  // Emblems on the shelf move only while they can be seen.
  if ('IntersectionObserver' in window) {
    var emblemIO = new IntersectionObserver(function (entries) { entries.forEach(function (e) { e.target.classList.toggle('in-view', e.isIntersecting); }); });
    $$('.shelf-label').forEach(function (el) { emblemIO.observe(el); });
  }

  /* ================= choreography (GSAP) ================= */
  // Start local artwork before the optional, deferred CDN scripts finish.
  document.addEventListener('DOMContentLoaded', function () {
    if (!root.classList.contains('js') || !window.gsap || !window.ScrollTrigger || !window.SplitText) {
      root.classList.replace('js', 'static');
      return;
    }
    window.__hubReady = true;
    gsap.registerPlugin(ScrollTrigger, SplitText);
    gsap.defaults({ ease: 'expo.out', duration: .9 });

    /* ---- the five films ---- */
    var films = window.__films = Films.mount(gsap, { reduce: reduce });
    $$('.band-shot').forEach(function (f) { if ($('.has-film', f)) f.classList.add('has-film-col'); });
    if (!reduce) {
      var stopped = false;
      $$('.band-meta').forEach(function (meta) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'film-toggle'; b.setAttribute('aria-label', 'Pause animations');
        b.innerHTML = '<svg viewBox="0 0 14 14" aria-hidden="true"><path class="to-pause" d="M2 1h3.6v12H2zM8.4 1H12v12H8.4z"/><path class="to-play" d="M2.5 1 13 7 2.5 13z"/></svg>';
        meta.appendChild(b);
        b.addEventListener('click', function () {
          stopped = !stopped; films.pause(stopped); root.classList.toggle('films-paused', stopped);
          $$('.film-toggle').forEach(function (t) { t.setAttribute('aria-label', stopped ? 'Play animations' : 'Pause animations'); });
        });
      });
    }

    /* ---- smooth scrolling ---- */
    var lenis = null, turns = null;
    if (!reduce && fine && window.Lenis) {
      lenis = window.__lenis = new Lenis({ lerp: window.__lite ? .16 : .1, smoothWheel: true, syncTouch: false });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); if (turns) turns.tick(); });
      gsap.ticker.lagSmoothing(0);
      root.classList.add('lenis');
      $$('a[href^="#"]').forEach(function (a) {
        a.addEventListener('click', function (e) {
          var id = a.getAttribute('href'), target = id.length > 1 && document.getElementById(id.slice(1));
          if (!target) return;
          e.preventDefault();
          // Long jumps riffle through the pages in between, so give them a little longer.
          var far = Math.abs(target.getBoundingClientRect().top) / innerHeight;
          lenis.scrollTo(target, { duration: Math.min(2.6, 1.15 + far * .16), easing: function (t) { return t < .5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2; } });
          target.setAttribute('tabindex', '-1'); target.focus({ preventScroll: true });
        });
      });
    }

    /* ---- a band's parts arrive in order ---- */
    function arrive(band) {
      films.release(band.id);
      if (band.classList.contains('is-in')) return;
      band.classList.add('is-in');
      var name = $('.name', band), what = $('.what', band);
      gsap.to($$('.band-meta, .band-foot, .band-title, .band-shot, .what, .more', band), { opacity: 1, y: 0, duration: .7, stagger: .05, overwrite: true });
      name.classList.add('rising');
      var letters = SplitText.create(name, { type: 'chars', aria: 'none' });
      gsap.from(letters.chars, { yPercent: 118, rotation: 7, transformOrigin: '0% 100%', duration: 1.05, stagger: .035, onComplete: function () { letters.revert(); name.classList.remove('rising'); } });
      var words = SplitText.create(what, { type: 'lines', mask: 'lines', aria: 'none' });
      gsap.from(words.lines, { yPercent: 110, duration: .95, stagger: .08, delay: .18, onComplete: function () { words.revert(); } });
    }

    var mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', function () {
      // Opacity only, never visibility: links stay reachable by keyboard, and focus reveals a section at once.
      gsap.set('[data-reveal]', { opacity: 0, y: 40 });
      gsap.set('.band .visit', { opacity: 1, y: 0 }); // the button has its own wipe in site.css
      $$('.shelf-block').forEach(function (block) {
        var shown = false, rows = $$('[data-rows] > li', block);
        function show() {
          if (shown) return; shown = true; block.classList.add('is-in');
          gsap.to($$('[data-reveal]', block), { opacity: 1, y: 0, stagger: .08, overwrite: true });
          if (rows.length) gsap.fromTo(rows, { opacity: 0, y: 26, clipPath: 'inset(0% 100% 0% -20px)' }, { opacity: 1, y: 0, clipPath: 'inset(0% -20px 0% -20px)', duration: 1.1, stagger: .06, clearProps: 'clipPath,transform' });
        }
        ScrollTrigger.create({ trigger: block, start: 'top 72%', once: true, onEnter: show });
        block.addEventListener('focusin', show);
      });

      // Roots follow the trunk down into the catalogue.
      var roots = Turns.roots($('#snipflag .band-page'));
      ScrollTrigger.create({ trigger: '#snipflag', start: 'top 92%', end: 'top 8%', onUpdate: function (s) { roots.set(s.progress); }, onRefresh: function (s) { roots.set(s.progress); } });

      // The sun goes down a little slower than the page goes up.
      gsap.fromTo('[data-dusk-sun]', { y: 0 }, { y: function () { return $('.dusk-haze').offsetHeight * .52; }, ease: 'none', scrollTrigger: { trigger: '.foot', start: 'top 75%', end: 'top -35%', scrub: true, invalidateOnRefresh: true } });
      gsap.from('.moon', { yPercent: 160, opacity: 0, duration: 1.8, scrollTrigger: { trigger: '#roost', start: 'top 55%', toggleActions: 'play none none reverse' } });

      document.fonts.ready.then(function () {
        var h1 = $('[data-split]');
        h1.setAttribute('aria-label', h1.innerText.replace(/\s+/g, ' ').trim());
        var split = SplitText.create(h1, { type: 'lines', mask: 'lines', aria: 'none', autoSplit: true, onSplit: function (self) { self.lines.forEach(function (l) { l.setAttribute('aria-hidden', 'true'); }); } });
        gsap.timeline()
          .fromTo('.nav', { autoAlpha: 0 }, { autoAlpha: 1, duration: .8 }, 0)
          .from(split.lines, { yPercent: 110, duration: 1.2, stagger: .12 }, .1)
          .fromTo('.lede', { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0 }, .45)
          .fromTo('.actions', { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0 }, .6)
          .fromTo('.tally', { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.2 }, 1.3); // last, once the tree has its leaves
        ScrollTrigger.refresh();
      });
    });

    // Wide screens with a mouse turn pages; everything else reveals each band as it scrolls in.
    var TURN = '(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine) and (min-width: 961px) and (min-height: 620px)';
    mm.add({ turn: TURN, flow: '(prefers-reduced-motion: no-preference)' }, function (c) {
      if (c.conditions.turn && lenis) {
        root.classList.add('turns');
        $$('.band').forEach(function (b) { if (!b.classList.contains('is-in')) films.hold(b.id); });
        turns = Turns.mount({ onArrive: arrive, onLeave: function (b) { films.hold(b.id); }, onStill: function (b, still) { films.freeze(b.id, !still); }, onWake: function (b, on) { films.wake(b.id, on); }, jump: function (y) { lenis.scrollTo(y, { immediate: true, force: true }); turns.tick(); } });
        ScrollTrigger.refresh();
        // Let go mid-turn and the page finishes turning by itself.
        var idle = 0, down = false, moved = false, touch = function () { idle = performance.now(); moved = true; };
        lenis.on('scroll', function () { moved = true; });
        var press = function () { down = true; touch(); }, lift = function () { down = false; touch(); };
        var settle = function () {
          if (!moved || down || lenis.isStopped || performance.now() - idle < 260 || Math.abs(lenis.velocity) > .15 || lenis.isScrolling === 'smooth') return;
          var y = turns.rest(); if (y === null) { moved = false; return; }
          idle = performance.now() + 1100; lenis.scrollTo(y, { duration: 1.05, easing: function (t) { return 1 - Math.pow(1 - t, 3); } });
        };
        ['wheel', 'keydown', 'touchmove'].forEach(function (n) { window.addEventListener(n, touch, { passive: true }); });
        window.addEventListener('pointerdown', press); window.addEventListener('pointerup', lift); gsap.ticker.add(settle);
        return function () {
          ['wheel', 'keydown', 'touchmove'].forEach(function (n) { window.removeEventListener(n, touch); });
          window.removeEventListener('pointerdown', press); window.removeEventListener('pointerup', lift); gsap.ticker.remove(settle);
          turns.destroy(); turns = null; root.classList.remove('turns');
          $$('.band').forEach(function (b) { films.freeze(b.id, false); films.wake(b.id, null); films.release(b.id); });
        };
      }
      $$('.band').forEach(function (band) {
        var go = function () { arrive(band); };
        ScrollTrigger.create({ trigger: band, start: 'top 62%', once: true, onEnter: go });
        band.addEventListener('focusin', go);
      });
    });

    mm.add('(prefers-reduced-motion: reduce)', function () { gsap.set('[data-hero-fade], [data-reveal], [data-rows] > li', { autoAlpha: 1, y: 0 }); $$('.shelf-block').forEach(function (b) { b.classList.add('is-in'); }); });
    window.addEventListener('load', function () { ScrollTrigger.refresh(); if (turns) turns.measure(); });
  }, { once: true });
})();
