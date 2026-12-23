/* The wren tree and the flock (docs/02 signature).
   Tree: drawn once as SVG; it only moves when a bird lands or leaves (the branch dips) or a gust passes.
   Flock: up to ten birds on a page-wide sky layer, in the spirit of the flying wren on Paperwren's site.
   Click anywhere and a bird pops out there, hops and flies across to perch on a letter, an edge, the tree
   or the footer. Birds hop, bow, turn, sing, talk to each other with drawn symbols, flee from a close
   cursor, and follow you down the page. One requestAnimationFrame loop; transforms only.
   Exposes window.Birds = { tree(svg), flock(opts), STYLES }. No library needed. */
(function () {
  'use strict';

  var NS = 'http://www.w3.org/2000/svg';
  function el(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  // Reapplying the same SVG transform still invalidates style in Chromium.
  function pose(part, value) {
    if (part.getAttribute('transform') !== value) part.setAttribute('transform', value);
  }
  var rand = function (a, b) { return a + Math.random() * (b - a); };
  var pick = function (a) { return a[Math.floor(Math.random() * a.length)]; };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var smooth = function (t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  var damp = function (a, b, k, dt) { return a + (b - a) * (1 - Math.exp(-k * dt)); };
  var f1 = function (v) { return (Math.round(v * 10) / 10).toString(); };
  function seeded(s) { return function () { s |= 0; s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function shade(hex, amt) {
    var n = parseInt(hex.slice(1), 16), r = n >> 16, g = n >> 8 & 255, b = n & 255;
    var f = function (c) { return clamp(Math.round(amt < 0 ? c * (1 + amt) : c + (255 - c) * amt), 0, 255); };
    return '#' + ((1 << 24) + (f(r) << 16) + (f(g) << 8) + f(b)).toString(16).slice(1);
  }
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ================================================================== TREE */
  var bark = '#503e33', wood = '#806048';
  var greens = ['#234d40', '#356249', '#4a7951', '#729252', '#98ae60', '#c3c776'];
  function tree(svg) {
    var world = svg.querySelector('[data-world]'), rng = seeded(4315);
    var perches = [], limbs = [], leafSources = [], sprays = [], active = false;
    function path(parent, d, fill, attrs) {
      return el('path', Object.assign({ d: d, fill: fill }, attrs), parent);
    }
    function ink(parent, d, colour, weight, opacity) {
      return path(parent, d, 'none', { stroke: colour, 'stroke-width': weight, 'stroke-linecap': 'round', opacity: opacity || 1 });
    }
    function point(x, y) { return f1(x) + ' ' + f1(y); }
    function spot(x, y, r) {
      return 'M' + point(x - r, y) + 'a' + r + ' ' + r + ' 0 1 0 ' + r * 2 + ' 0a' + r + ' ' + r + ' 0 1 0 ' + (-2 * r) + ' 0';
    }

    // Light through the upper right of the crown.
    // It hangs in its own layer behind the hills, so it can rise from behind them.
    var back = svg.parentNode.querySelector('[data-back]') || world;
    var sun = el('g', { 'class': 'sun' }, back);
    el('circle', { cx: 914, cy: 248, r: 190, fill: '#f5c883' }, sun);
    path(sun, 'M738 178q72-134 234-99-156-50-234 99M1054 360l33-43q-11 28-33 43', '#ffdf97');
    [['M960 197q20-10 43-8 26-33 68-10 27-3 42 10l63 6zM1026 215h92l-43 4z', 'a'], ['M51 364q32-10 61-9 21-21 51-12 17-33 70-14l55 35z', 'b']].forEach(function (c) {
      path(el('g', { 'class': 'cloud cloud-' + c[1] }, back), c[0], '#fffcf2', { opacity: .78 });
    });

    // Each branch is a single articulated group. Perches, leaf clusters and the
    // house inherit its pivot so contact points follow both wind and landings.
    function limb(x, y, outline, grain) {
      var g = el('g', {}, world);
      g.style.transformOrigin = x + 'px ' + y + 'px';
      g.setAttribute('class', 'branch');
      path(g, outline, bark);
      path(g, grain, wood);
      limbs.push(g);
      return g;
    }
    function perch(g, x, y, side) { perches.push({ layer: g, x: x, y: y, side: side }); }

    // Paint in overlapping sprays. Light comes from above and right. Merge all
    // strokes of a pigment on one limb so a gust moves only a handful of paths.
    function crown(g, patches) {
      var fills = greens.map(function () { return ''; }), marks = '', petals = '', buds = '';
      patches.forEach(function (patch) {
        var x = patch[0], y = patch[1], w = patch[2], h = patch[3], tone = patch[4] || 0;
        sprays.push({ x: x, y: y, limb: g, w: w });
        // Shadow in the heart of each spray, with a broken silhouette at its edge.
        var base = 'M';
        for (var j = 0; j < 30; j++) {
          var theta = j * Math.PI / 15, radius = .51 + .16 * Math.sin(j * 11 + x);
          base += point(x + w * radius * Math.cos(theta), y + h * radius * Math.sin(theta)) + ' ';
        }
        fills[tone < 0 ? 0 : 1] += base + 'Z';
        var count = Math.round(w * h / 78);
        for (var i = 0; i < count; i++) {
          var a = rng() * Math.PI * 2, r = Math.sqrt(rng()) * (.91 + .08 * Math.sin(5 * a));
          var u = r * Math.cos(a), v = r * Math.sin(a);
          var lx = x + u * w, ly = y + v * h - u * 10;
          var light = .38 + u * .14 - v * .32 + tone + (rng() - .5) * .55;
          var ci = clamp(Math.floor(light * greens.length), 0, greens.length - 1);
          var ang = (u < 0 ? Math.PI : 0) + (u < 0 ? -1 : 1) * (v * .95 - .35 + (rng() - .5) * 1.5);
          var length = (20 + rng() * 24) * (1.22 - r * .42);
          var dx = length * Math.cos(ang), dy = length * Math.sin(ang), breadth = .18 + rng() * .22;
          var start = point(lx - dx * .48, ly - dy * .48), end = point(lx + dx * .52, ly + dy * .52);
          fills[ci] += 'M' + start + 'Q' + point(lx - dy * breadth, ly + dx * breadth) + ' ' + end +
            'Q' + point(lx + dy * breadth * .86, ly - dx * breadth * .86) + ' ' + start + 'Z';
          if (ci > 1 && i % 4 === 0) {
            marks += 'M' + start + 'l' + point(dx * .69, dy * .69);
            leafSources.push({ x: lx, y: ly, angle: ang * 180 / Math.PI, scale: length / 40, color: greens[ci] });
          }
        }
        if (patch[5]) {
          for (var j = 0; j < 3; j++) {
            var bx = x + (rng() - .5) * w, by = y + (rng() - .3) * h;
            for (var k = 0; k < 5; k++) {
              var angle = k * 1.257 + j;
              petals += spot(bx + Math.cos(angle) * 6, by + Math.sin(angle) * 6, 4);
            }
            buds += spot(bx, by, 3) + spot(bx + 12, by + 12, 4) + spot(bx + 22, by + 8, 3);
          }
        }
      });
      var group = el('g', { 'data-foliage': '' }, g);
      group.bud = patches.reduce(function (c, p) { return [c[0] + p[0] / patches.length, c[1] + p[1] / patches.length]; }, [0, 0]);
      fills.forEach(function (d, i) { if (d) path(group, d, greens[i]); });
      ink(group, marks, '#17372e', 1.25, .36);
      if (petals) { path(group, petals, '#ffd4ab'); path(group, buds, '#f28b54'); }
    }

    // Recessed foliage and the fork behind the trunk.
    var leader = limb(600, 644,
      'M574 611Q632 499 617 389L577 285 602 146 590 287 628 362Q659 288 746 245L793 183 757 251Q657 314 646 392L626 579Z',
      'M596 565Q660 431 597 316Q667 408 596 565');
    ink(leader, 'M630 382Q574 369 484 340M638 384Q680 345 764 326M601 180l38-60', bark, 6);
    crown(leader, [[445,374,158,109,-.28],[636,351,222,135,-.26],[771,437,132,90,-.24],[572,198,146,93],[698,224,147,89,.04,1],[619,119,108,64,.04],[756,152,75,49]]);
    var trunk = el('g', { 'class': 'trunk' }, world);
    path(trunk, 'M445 990Q536 973 550 918C571 825 560 780 570 705Q579 644 527 565L496 492 561 566 600 612Q642 579 686 499L715 511Q646 627 640 685C619 796 655 830 635 918Q640 961 758 993L646 976 686 1000 566 991 510 1000 533 974Z', bark);
    path(trunk, 'M488 984Q569 956 570 867Q574 797 592 757C570 824 613 942 488 984M626 947Q609 856 635 820Q643 891 626 947M631 629Q606 690 610 740Q619 692 631 678Z', wood);
    path(trunk, 'M551 986Q602 910 592 832Q617 916 551 986M571 814Q605 715 548 607Q587 653 598 713Z', '#342d29');
    ink(trunk, 'M576 805q28-76-3-144M566 944q21-33 21-83M607 952q-6-55 1-81M625 896q-2-29 5-42M611 787q-6-71 2-96M591 738l-4 36', '#b0875d', 2, .8);
    path(trunk, 'M602 849q-17-19-3-44 18-23 15-50 11 38-2 55-9 11-10 39', '#352d27');
    ink(trunk, 'M616 797c2 13-18 33-17 47M609 773q1 11-6 20', wood, 3);

    var left = limb(588, 637,
      'M596 647Q551 590 504 514Q438 411 317 357L206 333 128 272 219 323 315 341 273 284 260 197 287 279 353 349Q446 386 476 420L429 318 394 281 442 308 493 397 482 267 500 229 492 280Q493 419 543 489L604 588Z',
      'M546 550Q445 383 288 344Q440 373 546 550M536 491Q488 428 494 386Z');
    crown(left, [[174,291,77,55],[266,277,96,80,-.08,1],[317,213,106,69,.02],[367,303,89,65,-.1],[453,253,107,75],[455,151,87,63,.07,1],[520,175,84,71,.06],[536,292,89,60,-.09]]);
    var right = limb(608, 637,
      'M605 633Q695 488 727 410L725 318 741 255 737 340 748 393 818 332 855 243 852 187 866 244 840 318 946 279 1018 221 954 287 838 345Q766 383 721 499L630 647Z',
      'M682 521Q742 387 813 350Q752 395 682 521M746 394L735 303 735 391Z');
    crown(right, [[697,294,95,74,-.08],[834,270,88,72,.06,1],[888,324,114,57],[979,256,75,52,.12],[782,364,70,63,-.08]]);

    var lowLeft = limb(584, 734,
      'M596 761Q561 718 496 691C421 663 384 632 286 625Q174 624 146 623L53 571 156 613 288 609Q216 578 208 541L189 494Q205 550 247 569L314 610Q394 612 471 647L433 577 362 525 279 510 364 513 406 537 374 458 386 412 384 461 424 540 454 565Q500 666 588 703Z',
      'M579 726Q522 673 379 635Q550 670 579 726M332 618L175 618 272 614Z');
    path(lowLeft, 'M190 502Q184 477 232 448L187 476 166 474 197 485ZM201 529Q162 513 110 532Q175 504 192 512ZM451 564Q484 603 538 558Q517 585 473 587ZM365 644Q408 666 431 667L400 652Z', bark);
    crown(lowLeft, [[113,555,75,53,-.05,1],[157,487,90,58],[241,455,95,60,.04],[332,469,94,62,-.13,1],[377,410,70,53],[499,569,64,45,-.07],[402,657,49,30,-.12]]);
    var lowRight = limb(613, 695,
      'M608 697Q655 651 731 623L813 572 862 461 883 442 863 497 844 558Q943 534 1000 471L1046 379 1020 465 1143 435 1021 484Q968 552 835 583L787 623 926 603 988 569 952 606 866 631Q702 640 620 733Z',
      'M637 695Q684 648 815 631Q679 665 637 695M838 574Q935 546 990 498Q945 541 838 574');
    path(lowRight, 'M715 647Q730 594 708 568Q735 581 731 631ZM1012 491Q1010 521 1053 534L1024 516 1022 476ZM1043 396L1090 370 1051 396 1032 434Z', bark);
    crown(lowRight, [[862,450,99,59,-.14,1],[939,421,99,63,-.12],[1034,360,80,59,.03],[1099,421,73,60,.04,1],[1042,528,64,49],[983,592,62,44,.02],[720,578,70,45,-.08]]);
    [[165,614],[273,610],[439,635]].forEach(function (p) { perch(lowLeft, p[0], p[1], -1); });
    [[786,621],[915,533],[1006,469]].forEach(function (p) { perch(lowRight, p[0], p[1], 1); });
    perch(left, 414, 384, -1); perch(left, 183, 270, -1);
    perch(right, 831, 318, 1); perch(right, 966, 264, 1);
    perch(leader, 598, 150, 1); perch(leader, 715, 209, 1);

    var house = el('g', {}, lowRight);
    house.style.transformOrigin = '861px 624px';
    ink(house, 'M855 619q8-10 12 5l-6 6v68', '#6e5740', 3);
    path(house, 'M808 736l53-47 51 47v97H808Z', '#cc8956');
    path(house, 'M811 736l50-43 35 41v91h-85Z', '#f3c788');
    ink(house, 'M824 752v68m54-80v76m-28-96v11m-14 65v28m67-66v64', '#b5754a', 2, .74);
    path(house, 'M805 743l56-52 51 48v15l-51-46-49 47Z', '#b97549');
    path(house, 'M788 744l69-66 28 1 54 67h-35l-46-47-59 53Z', '#97412f');
    path(house, 'M788 744l69-66 12 5-70 69Z', '#dc6e44');
    path(house, 'M857 678l28 1 54 67h-24Z', '#bd5136');
    path(house, 'M801 822h121v12H801Z', '#704031');
    path(house, 'M801 822h96v6h-96Z', '#aa6542');
    path(house, spot(854,765,21), '#b3764b');
    path(house, spot(854,767,18), '#302921');
    ink(house, 'M854 800l-20 4', bark, 8);
    path(house, spot(834,804,4), '#956442');
    perch(house, 858, 679, 1);
    perches[perches.length - 1].house = true;

    // Falling leaves have a layer of their own: moving one must never repaint the whole crown.
    var air = svg.parentNode.querySelector('[data-leaves]') || world;
    // A few real canopy positions seed falling leaves. Only transforms/opacity animate;
    // foliage and its fine stems stay in their limb group during gusts and bird landings.
    for (var fi = 0; fi < 5; fi++) {
      var source = leafSources[Math.floor((fi + .5) * leafSources.length / 5)];
      var anchor = el('g', { transform: 'translate(' + f1(source.x) + ' ' + f1(source.y) + ')' }, air);
      var falling = el('g', { 'class': 'falling-leaf' }, anchor);
      falling.style.setProperty('--drop', f1(990 - source.y) + 'px');
      falling.style.setProperty('--drift', (fi % 2 ? -1 : 1) * (35 + fi * 12) + 'px');
      falling.style.animationDuration = (12 + fi * 1.7) + 's';
      falling.style.animationDelay = (2 + fi * 2.8) + 's';
      el('path', { d: 'M0 0C8 -9 24 -10 36 0C24 10 8 9 0 0Z', fill: source.color,
        transform: 'rotate(' + f1(source.angle) + ') scale(' + f1(source.scale) + ')' }, falling);
    }
    var scene = svg.parentNode;
    function sceneActive(on) {
      active = on;
      svg.classList.toggle('tree-active', on);
      scene.classList.toggle('scene-active', on); scene.classList.toggle('asleep', !on);
    }
    if ('IntersectionObserver' in window) {
      // Off-screen the whole scene sleeps (site.css), so it costs nothing while you read the rest of the page.
      new IntersectionObserver(function (entries) { sceneActive(entries[0].isIntersecting); }, { rootMargin: '25% 0px' }).observe(scene.parentNode);
    } else sceneActive(true);
    // Reuse idle leaves, growing only when showers overlap. Never interrupt a fall.
    var shower = [], showerSize = 12, maxShowerLeaves = 96;
    function makeShowerLeaf() {
      var origin = el('g', { 'data-leaf-burst': '' }, air), fall = el('g', { opacity: 0 }, origin);
      var shape = el('path', { d: 'M0 0C8 -9 24 -10 36 0C24 10 8 9 0 0Z' }, fall);
      var part = { origin: origin, fall: fall, shape: shape, animation: null };
      shower.push(part);
      return part;
    }
    for (var si = 0; si < showerSize; si++) makeShowerLeaf();
    // Drop up to n leaves; `from` picks where each one leaves the canopy.
    function dropLeaves(n, from) {
      if (reduce) return;
      var available = shower.filter(function (part) { return !part.animation; }).slice(0, n);
      while (available.length < n && shower.length < maxShowerLeaves) available.push(makeShowerLeaf());
      // At the cap, let the existing shower finish instead of recycling active leaves.
      available.forEach(function (part, i) {
        var source = from(), drop = 990 - source.y, drift = (rng() - .5) * 180;
        part.origin.setAttribute('transform', 'translate(' + f1(source.x) + ' ' + f1(source.y) + ')');
        part.shape.setAttribute('fill', source.color);
        part.shape.setAttribute('transform', 'rotate(' + f1(source.angle) + ') scale(' + f1(source.scale * 1.4) + ')');
        part.animation = part.fall.animate([
          { opacity: 0, transform: 'translate(0,0) rotate(0deg)' },
          { opacity: 1, transform: 'translate(0,0) rotate(0deg)', offset: .06 },
          { opacity: 1, transform: 'translate(' + f1(drift) + 'px,' + f1(drop * .3) + 'px) rotate(70deg) scaleX(.6)', offset: .38 },
          { opacity: .9, transform: 'translate(' + f1(-drift * .4) + 'px,' + f1(drop * .65) + 'px) rotate(-35deg)', offset: .68 },
          { opacity: 0, transform: 'translate(' + f1(drift * .6) + 'px,' + f1(drop) + 'px) rotate(150deg)' }
        ], { duration: 3500 + rng() * 1600, delay: i * 55, easing: 'linear' });
        part.animation.onfinish = function () { part.animation = null; };
      });
    }
    var anyLeaf = function () { return leafSources[Math.floor(rng() * leafSources.length)]; };
    function shakeLeaves() { dropLeaves(showerSize, anyLeaf); }
    svg.addEventListener('click', shakeLeaves);
    svg.addEventListener('keydown', function (event) { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); shakeLeaves(); } });

    // A narrow strip of short grass along the walking paths. Taller plants
    // frame the animals at the edges, with separate silhouettes for phones.
    var flowersUp = [];
    function meadow() {
      var ground = svg.parentNode.querySelector('[data-ground]'), bed = svg.parentNode.querySelector('[data-flowers]') || ground;
      var compact = matchMedia('(max-width: 960px)');
      function paint() {
        ground.replaceChildren(); bed.replaceChildren(); flowersUp = [];
        var small = compact.matches, width = small ? 920 : 1600;
        [ground, bed].forEach(function (g) { g.ownerSVGElement.setAttribute('viewBox', '0 0 ' + width + ' 150'); });
        var random = seeded(781), grass = ['', '', '', ''];
        function blade(x, y, dx, h, w) {
          return 'M' + point(x - w, y) + 'q' + point(w + dx * .24, -h * .66) + ' ' + point(w + dx, -h) +
            'Q' + point(x + dx * .4 + w, y - h * .61) + ' ' + point(x + w, y) + 'Z';
        }
        path(bed, 'M0 136Q280 128 540 137T1100 136T1600 137V150H0Z', '#31523e');
        for (var x = 0; x <= width; x += 2) {
          var accent = Math.max(0, 1 - Math.min(x, width - x) / (width * .11));
          var wave = 5 + Math.sin(x * .03) * 3 + Math.sin(x * .12) * 2;
          for (var i = 0; i < 4; i++) {
            var h = 10 + (wave + random() * 11 + 65 * accent * random()) * (1.7 - i * .32);
            grass[i] += blade(x, 141 + i * 3, (random() - .38) * h * .68, h, 1 + random() * 2.3);
          }
        }
        var flowers = small ? [12, 63, 364, 514, 853, 901] : [14, 84, 158, 345, 694, 807, 1025, 1192, 1490, 1568];
        flowers.forEach(function (x, idx) {
          var g = el('g', { 'class': 'wildflowers' }, bed);
          g.style.transformOrigin = x + 'px 144px'; flowersUp.push({ g: g, at: x / width });
          var tall = x < 170 || x > width - 130;
          var y = tall ? 35 : 76;
          var stems = '', leaves = '', cream = '', gold = '', red = '';
          for (var i = -1; i <= 1; i++) {
            var dx = i * (15 + random() * 12), px = x + dx, py = y + random() * 27 + Math.abs(i) * 12;
            stems += 'M' + x + ' 144Q' + point(x + dx * .2, py + 30) + ' ' + point(px, py);
            leaves += blade(x + dx * .27, 124, dx + 12, 30 + random() * 26, 6);
            leaves += blade(x + dx * .12, 132, dx - 14, 25 + random() * 18, 5);
            if (idx % 3 === 1) {
              red += 'M' + point(px, py + 3) + 'q-11-2-9-14l6 1 3-3 3 4 7-3q1 12-10 15Z';
              gold += spot(px - 1, py - 3, 2);
            } else {
              for (var k = 0; k < 6; k++) cream += spot(px + Math.cos(k * 1.047) * 4, py + Math.sin(k * 1.047) * 4, 3);
              gold += spot(px, py, 3);
            }
          }
          ink(g, stems, '#385b40', 2);
          path(g, leaves, '#49724a');
          path(g, cream || red, cream ? '#fff7dc' : '#dc6039');
          path(g, gold, '#f8b943');
        });
        grass.forEach(function (d, i) { path(ground, d, ['#758e50', '#4f7746', '#274e37', '#0C1F1B'][i]); });
        path(ground, 'M0 145H' + width + 'V150H0Z', '#0C1F1B');
      }
      compact.addEventListener('change', paint);
      paint();
    }
    meadow();

    function client(node, x, y) { var m = node.getScreenCTM(); return m ? { x: m.a * x + m.c * y + m.e, y: m.b * x + m.d * y + m.f } : null; }
    // Only moving branches need a new screen matrix each frame.
    var moving = new Map();
    function swing(g, deg, ms) {
      if (reduce || !active || !g.animate) return;
      var previous = moving.get(g);
      if (previous && previous.currentTime < 160) return;
      var from = previous ? getComputedStyle(g).transform : 'rotate(0deg)';
      if (previous) previous.cancel();
      var motion = g.animate([from, 'rotate(' + deg + 'deg)', 'rotate(' + (-deg * .45) + 'deg)',
        'rotate(' + (deg * .18) + 'deg)', 'rotate(0deg)'].map(function (transform) {
          return { transform: transform, easing: 'ease-in-out' };
        }), { duration: ms });
      moving.set(g, motion);
      motion.onfinish = function () { if (moving.get(g) === motion) moving.delete(g); };
    }
    /* The tree grows as the page opens: trunk, limbs from their forks, foliage from dark to light, blossom,
       and the birdhouse unrolls on its rope. Transforms only, about two seconds, nothing waits for it. */
    function grow() {
      if (reduce || !trunk.animate) return;
      var OUT = 'cubic-bezier(.16,1,.3,1)', SOFT = 'cubic-bezier(.22,.8,.3,1)';
      function from(node, start, end, origin, delay, ms, ease) {
        node.style.transformOrigin = origin;
        node.animate([{ transform: start }, { transform: end || 'none' }], { duration: ms, delay: delay, easing: ease || OUT, fill: 'backwards' });
      }
      from(sun, 'translateY(640px)', '', '914px 248px', 100, 1900, SOFT);
      from(trunk, 'scale(.35,0)', '', '600px 995px', 0, 950);
      [leader, left, right, lowLeft, lowRight].forEach(function (g, i) {
        var at = 180 + i * 55, side = i === 1 || i === 3 ? 1 : -1;
        from(g, 'translateY(' + (300 - i * 20) + 'px) rotate(' + side * 26 + 'deg) scale(.04)', '', g.style.transformOrigin, at, 1150);
        var leaves = g.querySelector('[data-foliage]');
        Array.prototype.forEach.call(leaves.children, function (p, c) {
          from(p, 'rotate(' + side * -14 + 'deg) scale(0)', '', f1(leaves.bud[0]) + 'px ' + f1(leaves.bud[1]) + 'px', at + 230 + c * 55, 1050);
        });
      });
      from(house, 'translateY(-60px) rotate(16deg) scale(0)', '', house.style.transformOrigin, 950, 950);
    }
    // A cursor sweeping through the leaves pushes the limb it brushes and shakes a leaf or two loose.
    function rustle(cx, cy, vx) {
      if (reduce || !active) return;
      var m = world.getScreenCTM(); if (!m) return;
      var x = (cx - m.e) / m.a, y = (cy - m.f) / m.d, near = null, best = 1;
      sprays.forEach(function (s) { var d = Math.hypot(x - s.x, y - s.y) / (s.w * .95); if (d < best) { best = d; near = s; } });
      if (!near) return;
      swing(near.limb, clamp(vx * 1.1, -1.7, 1.7), 1500);
      if (Math.abs(vx) > .5) {
        var close = leafSources.filter(function (l) { return Math.hypot(l.x - x, l.y - y) < 70; });
        if (close.length) dropLeaves(Math.abs(vx) > 1.3 ? 2 : 1, function () { return close[Math.floor(rng() * close.length)]; });
      }
    }
    return {
      count: perches.length, awake: function () { return active; }, grow: grow, rustle: rustle,
      moving: function (i) {
        var p = perches[i];
        return moving.has(p.layer) || (p.house && moving.has(lowRight));
      },
      perch: function (i) { var p = perches[i]; return client(p.layer, p.x, p.y); },
      hole: function () { return client(house, 854, 767); },
      // A landing or take-off pushes the branch; perches left of the pivot dip counter-clockwise.
      bump: function (i, strength) {
        var p = perches[i];
        if (p.house) { swing(house, 5 * strength, 1400); return; }
        swing(p.layer, p.side * 1.3 * strength, 1100);
      },
      houseSwing: function () { swing(house, 7, 1600); },
      gust: function () {
        if (!active) return;
        limbs.forEach(function (g, i) {
          setTimeout(function () { if (active) swing(g, -.85 + .08 * i, 2800); }, i * 160);
        });
        swing(house, -4, 2900);
        // The same wind crosses the meadow from left to right.
        flowersUp.forEach(function (f) {
          f.g.animate([0, 7, -3, 4, -1.5, 0].map(function (d) { return { transform: 'rotate(' + d + 'deg)', easing: 'ease-in-out' }; }), { duration: 3400, delay: f.at * 1500 });
        });
      }
    };
  }

  /* ================================================================== BIRDS */
  // 64-unit bird after the Paperwren flyer: near/far wings in flight, a folded wing when perched. Feet at (32, 59).
  var P = {
    wing: 'M44 34Q48 6 11-10L19 2 8-4Q11 6 21 12L11 8Q15 17 24 20L16 19Q20 27 28 28L23 29Q28 36 44 34',
    coverts: 'M44 34Q44 18 27 9L33 20 23 15 32 25 25 24Q30 33 44 34',
    tail: 'M24 30L9 5Q8 3 4 5L2 8 8 18 2 14Q3 21 20 37Z',
    tailShort: 'M25 31L16 21Q14.5 19.5 13 20.5L11.5 21.8Q10 23 11.2 24.6L19.5 35.5Z',
    legs: 'M29 53L27.5 59M35 53L36 59M27.5 59l-2 .6M36 59l2 .6',
    body: 'M50.5 19C48 12.5 39 11 35 17C32.5 21 29 24.5 24 26.5C15.5 30 13 38 15.5 44.5C18.5 51.5 25.5 55 33 54.5C44 54 51.5 45.5 51.5 34C51.5 29.5 52.5 26 53.5 24Z',
    belly: 'M52.6 25C51.6 28 51.5 31 51.5 34C51.5 45.5 44 53.5 33 54.5C39.5 50.5 43.5 44.5 44.8 37.5C46 31.5 48.5 27 52.6 25Z',
    bodyRound: 'M44 14C51.5 14 55 22 54 30C52.5 43 44 54.5 32.5 54.5C21 54.5 14.5 47.5 15.5 39.5C16.5 31.5 22 27.5 28 25.5C32 18.5 37 14 44 14Z',
    bellyRound: 'M53.6 29C54 40.5 47 51.5 37 54C43.5 48 46.5 41 46.5 34C46.5 30 48.5 27.5 51 26.5C52.5 27 53.3 27.8 53.6 29Z',
    fold: 'M43 34Q37 24 22 32L10 39 17 40 13 43Q27 47 37 42Q43 40 43 34',
    stripes: 'M22.5 36C28.5 33.8 36 33.4 42 34.4M25 39.2C30.5 37.8 36 37.8 40.5 38.4',
    beak: 'M51 18Q58 18 62 22L51 23Z',
    crest: {
      tuft: 'M38.5 13.8C37 9.2 39 6 41.8 5C41.3 7.4 42.2 9 43.8 10C43.4 7 45.6 5 48 5.5C45.8 8 45.6 10.7 44.6 13.8Z',
      plume: 'M39 14.2C36 8.7 36.5 3.7 39.5 .7C39.5 4.7 41.3 7.7 43 9.7C43.2 5.7 45.4 3 48.5 2.4C46.4 5.8 45.8 9.4 44.8 13.8Z'
    }
  };
  var STYLES = [
    { name: 'Wren',     body: '#318577', belly: '#FFF3D5', dark: '#123F39', tail: '#15493F', beak: '#E78037', eye: '#102D26', eyeRing: '#FFEDC9', legs: '#492F21', accent: '#246C60', stripes: '#72B1A2', size: 1.1,    pitch: 3000 },
    { name: 'Apricot',  body: '#FFB25B', belly: '#FFE2BD', dark: '#0C1F1B', tail: '#0C1F1B', beak: '#2E2620', eye: '#0C1F1B', legs: '#2E2620', accent: '#E07A1F', crest: 'tuft', crestColor: '#0C1F1B', cheek: '#F2856B', size: .95, pitch: 3400 },
    { name: 'Cobalt',   body: '#8FD9EF', belly: '#E7F8FC', dark: '#1D5FD0', tail: '#1FA0DC', beak: '#FFB25B', eye: '#0E2A6B', legs: '#0E2A6B', accent: '#1F4FD6', crest: 'plume', crestColor: '#1D5FD0', stripes: '#7FD6EE', size: 1.05, pitch: 2650 },
    { name: 'Recorder', body: '#F2F0EB', belly: '#FFFFFF', dark: '#0E0E0E', tail: '#0E0E0E', beak: '#E5484D', eye: '#0E0E0E', legs: '#0E0E0E', accent: '#D2452F', crest: 'dot', crestColor: '#E5484D', size: .97, pitch: 3250 },
    { name: 'Marker',   body: '#FFF1D6', belly: '#FFFFFF', dark: '#00A9C4', tail: '#FF8C00', beak: '#FF8C00', eye: '#1F3A2F', legs: '#1F3A2F', accent: '#E07A00', crest: 'tuft', crestColor: '#FF8C00', stripes: '#8BE7F2', letter: '#008DA6', size: .92, pitch: 3700 },
    { name: 'Moss',     body: '#C7D3A4', belly: '#EEF2DD', dark: '#3F5A45', tail: '#3F5A45', beak: '#D86C48', eye: '#2A3A2C', legs: '#4A3F35', accent: '#5E7A42', cheek: '#F2B8A2', size: 1.1, pitch: 2400 },
    { name: 'Ink',      body: '#2B2A27', belly: '#EEEBE3', dark: '#141414', tail: '#141414', beak: '#FFB25B', eye: '#141414', eyeRing: '#EEEBE3', legs: '#141414', accent: '#141414', size: 1.02, pitch: 2050 },
    { name: 'Blossom',  body: '#F4BFAA', belly: '#FCE7DD', dark: '#A5594A', tail: '#A5594A', beak: '#4A3F35', eye: '#3B2622', legs: '#4A3F35', accent: '#C2574A', crest: 'plume', crestColor: '#A5594A', cheek: '#E77F6A', size: .96, pitch: 3500 },
    { name: 'Goldie',   body: '#F3C94C', belly: '#FBECB2', dark: '#6B4E16', tail: '#6B4E16', beak: '#E26D3D', eye: '#3A2A0B', legs: '#6B4E16', accent: '#B8861A', crest: 'tuft', crestColor: '#6B4E16', stripes: '#F9DD86', size: 1, pitch: 3100 },
    { name: 'Chick',    body: '#FBE7A1', belly: '#FFF7D9', dark: '#EBBF4E', tail: '#EBBF4E', beak: '#EC8A5A', eye: '#3A2A0B', legs: '#EC8A5A', accent: '#D99A1E', crest: 'sprout', crestColor: '#3F5A45', cheek: '#F4A98E', letter: '#A87A12', round: true, size: .78, pitch: 4300 }
  ];

  function birdSVG(st) {
    var svg = el('svg', { viewBox: '0 0 64 64', overflow: 'visible', 'aria-hidden': 'true' });
    var far = el('g', { style: 'display:none' }, svg); el('path', { d: P.wing, fill: shade(st.dark, -.25) }, far);
    var tail = el('g', {}, svg); el('path', { d: st.round ? P.tailShort : P.tail, fill: st.tail }, tail);
    var legs = el('g', {}, svg); el('path', { d: P.legs, stroke: st.legs, 'stroke-width': 2.2, 'stroke-linecap': 'round', fill: 'none' }, legs);
    el('path', { d: st.round ? P.bodyRound : P.body, fill: st.body }, svg);
    el('path', { d: st.round ? P.bellyRound : P.belly, fill: st.belly }, svg);
    if (st === STYLES[0]) {
      el('path', { d: 'M52 22Q53 34 49 42Q41 56 26 53Q40 47 38 33L29 24Q41 28 52 22Z', fill: st.belly }, svg);
      el('path', { d: 'M52 24Q52 32 49 36L41 31 37 28Z', fill: '#F3AC62' }, svg);
    }
    if (st.cheek) el('ellipse', { cx: 48.4, cy: 25.6, rx: 2.3, ry: 1.4, fill: st.cheek, opacity: .85 }, svg);
    var fold = el('g', {}, svg); el('path', { d: P.fold, fill: st.dark }, fold);
    el('path', { d: 'M17 38Q33 23 42 34Q31 31 17 38Z', fill: shade(st.dark, .28) }, fold);
    if (st.stripes) el('path', { d: P.stripes, stroke: st.stripes, 'stroke-width': 1.2, 'stroke-linecap': 'round', fill: 'none', opacity: .9 }, fold);
    var near = el('g', { style: 'display:none' }, svg); el('path', { d: P.wing, fill: st.dark }, near); el('path', { d: P.coverts, fill: shade(st.dark, .22) }, near);
    if (st.crest === 'tuft' || st.crest === 'plume') el('path', { d: P.crest[st.crest], fill: st.crestColor }, svg);
    if (st.crest === 'dot') { el('circle', { cx: 40.5, cy: 12.2, r: 2.9, fill: st.crestColor }, svg); el('circle', { cx: 39.7, cy: 11.4, r: .8, fill: '#fff', opacity: .6 }, svg); }
    if (st.crest === 'sprout') { el('path', { d: 'M40 14.5C39 10.5 40.6 8 43.2 7.6', stroke: st.crestColor, 'stroke-width': 1.2, 'stroke-linecap': 'round', fill: 'none' }, svg); el('path', { d: 'M43.2 7.6C44.8 5.4 47.8 5.1 49.8 6.1C48.4 8.1 45.8 8.6 43.2 7.6Z', fill: '#7F9464' }, svg); }
    el('path', { d: P.beak, fill: st.beak }, svg);
    var jaw = el('path', { d: 'M51 22L61 22 52 26Z', fill: shade(st.beak, -.18) }, svg);
    jaw.style.transformOrigin = '52px 22px';
    var eye = el('g', {}, svg);
    if (st.eyeRing) el('circle', { cx: 45, cy: 19.5, r: 4, fill: st.eyeRing }, eye);
    el('circle', { cx: 45, cy: 19.5, r: 2.9, fill: st.eye }, eye);
    el('circle', { cx: 45.7, cy: 18.8, r: 1, fill: '#fff' }, eye);
    return { svg: svg, near: near, far: far, fold: fold, tail: tail, legs: legs, eye: eye, jaw: jaw };
  }
  function wingY(ph) { var t = ph - Math.floor(ph), n = t < .42 ? t / .42 * .5 : .5 + (t - .42) / .58 * .5; return .075 + .925 * Math.cos(n * 2 * Math.PI); }

  /* Drawn symbols for speech bubbles (24x24). */
  var SYM = {
    note: function (g, c) { el('path', { d: 'M10 17.2a3.2 3.2 0 1 1-1.8-2.9V4.5l9.6-2.2v11.9a3.2 3.2 0 1 1-1.8-2.9V6.9L10 8.3z', fill: c }, g); },
    heart: function (g, c) { el('path', { d: 'M12 21s-7.5-4.6-9.6-9.2C.8 8 3 4.5 6.6 4.5c2.2 0 3.8 1.2 5.4 3.2 1.6-2 3.2-3.2 5.4-3.2 3.6 0 5.8 3.5 4.2 7.3C19.5 16.4 12 21 12 21z', fill: c }, g); },
    quaver: function (g, c) { el('path', { d: 'M11.4 18.6a3.4 3.4 0 1 1-2-3.1V2.6c4.9 1 7.9 3.7 7.9 8.3-1.6-2.2-3.5-3.3-5.9-3.6z', fill: c }, g); },
    star: function (g, c) { el('polygon', { points: '12,2 14.9,8.6 22,9.3 16.6,14 18.2,21 12,17.3 5.8,21 7.4,14 2,9.3 9.1,8.6', fill: c }, g); },
    sparkle: function (g, c) { el('path', { d: 'M12 1.5 13.9 10.1 22.5 12 13.9 13.9 12 22.5 10.1 13.9 1.5 12 10.1 10.1z', fill: c }, g); },
    sun: function (g, c) { el('circle', { cx: 12, cy: 12, r: 4.6, fill: c }, g); var d = ''; for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4; d += 'M' + f1(12 + Math.cos(a) * 7.4) + ' ' + f1(12 + Math.sin(a) * 7.4) + 'L' + f1(12 + Math.cos(a) * 10.6) + ' ' + f1(12 + Math.sin(a) * 10.6); } el('path', { d: d, stroke: c, 'stroke-width': 2.2, 'stroke-linecap': 'round' }, g); },
    leaf: function (g, c) { el('path', { d: 'M4 20C4 10.5 10 4 20.5 3.5 20 14 13.5 20 4 20z', fill: c }, g); el('path', { d: 'M5.5 18.5 15 9', stroke: '#FBFAF6', 'stroke-width': 1.6, 'stroke-linecap': 'round' }, g); },
    question: function (g, c) { el('path', { d: 'M8.2 8.4a3.9 3.9 0 1 1 5.9 3.3c-1.3.8-2 1.6-2 3.1', stroke: c, 'stroke-width': 3, 'stroke-linecap': 'round', fill: 'none' }, g); el('circle', { cx: 12.1, cy: 19.6, r: 1.9, fill: c }, g); },
    bang: function (g, c) { el('path', { d: 'M12 3.5v10.5', stroke: c, 'stroke-width': 3.4, 'stroke-linecap': 'round' }, g); el('circle', { cx: 12, cy: 19.6, r: 2, fill: c }, g); },
    dots: function (g, c) { [5, 12, 19].forEach(function (x) { el('circle', { cx: x, cy: 13, r: 2.5, fill: c }, g); }); },
    code: function (g, c) { el('path', { d: 'M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16', stroke: c, 'stroke-width': 2.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', fill: 'none' }, g); },
    sf: function (g) { el('rect', { width: 24, height: 24, rx: 5, fill: '#0A0A0A' }, g); el('path', { d: 'M9.6 6.3H6.3v3.3M14.4 17.7h3.3v-3.3M6.3 14.4v3.3h3.3M11 13l6.5-6.5m-4.2 0h4.2v4.2', stroke: '#fff', 'stroke-width': 1.7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', fill: 'none' }, g); },
    vm: function (g) { el('rect', { width: 24, height: 24, rx: 5, fill: '#0E0E0E' }, g); el('path', { d: 'M7.1 7.9 12 16.9 16.4 8.7', stroke: '#F2F0EB', 'stroke-width': 2.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', fill: 'none' }, g); el('circle', { cx: 16.9, cy: 7.9, r: 2.3, fill: '#E5484D' }, g); },
    cf: function (g) { el('polygon', { points: '2.5,3 7.3,5.4 7.3,18.6 2.5,21', fill: '#1D5FD0' }, g); el('polygon', { points: '9.5,6.2 14.3,8.6 14.3,15.4 9.5,17.8', fill: '#1FA0DC' }, g); el('polygon', { points: '16.5,9 22,12 16.5,15', fill: '#7FD6EE' }, g); },
    pl: function (g) { el('path', { d: 'M7 5 2.5 12 7 19M9.5 10h5M9.5 14h5M11.2 8v8M12.8 8v8', stroke: '#FF8C00', 'stroke-width': 1.9, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', fill: 'none' }, g); el('path', { d: 'M17 5l4.5 7-4.5 7', stroke: '#00A9C4', 'stroke-width': 1.9, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', fill: 'none' }, g); },
    pw: function (g) { el('rect', { width: 24, height: 24, rx: 5, fill: '#2B6E66' }, g); el('path', { d: 'M16.7 8.5C16 6.8 13.8 6.4 12.8 8 12.1 9 11.3 9.8 10 10.4 7.8 11.3 7.2 13.3 7.8 15 8.6 16.8 10.4 17.7 12.3 17.5 15.1 17.4 17 15.2 17 12.3 17 11.2 17.2 10.2 17.5 9.7Z', fill: '#F6EFE4' }, g); el('path', { d: 'M16.9 8.5 19 9.3 17.1 9.8Z', fill: '#EC8A5A' }, g); }
  };
  var SAY = ['note', 'heart', 'star', 'sun', 'leaf', 'question', 'sparkle', 'sf', 'vm', 'cf', 'pl', 'pw', 'code', 'dots'];
  var REPLY = { question: ['bang', 'note', 'sparkle', 'dots'], heart: ['heart', 'sparkle'], note: ['note', 'star'], dots: ['question'], code: ['sparkle', 'bang'],
    sf: ['heart', 'sparkle', 'star'], vm: ['star', 'note'], cf: ['sparkle', 'sun'], pl: ['leaf', 'heart'], pw: ['heart', 'note'] };
  var FLAT = /[BDEFHIKLMNPRTUbdhkl1]/;

  /* ------------------------------------------------------------------ the flock */
  function flock(opts) {
    var sky = opts.sky, tr = opts.tree || null, MAX = 10, W = window.innerWidth <= 960 ? 32 : 43;
    var birds = [], view = { left: 0, top: 0, right: 0, bottom: 0 }, off = { x: 0, y: 0 };
    var T = 0, last = 0, pointer = { x: -1e4, y: -1e4, t: -1 }, scrollDir = 0, lastScroll = 0, talkT = 4, songs = 0, gustT = 8;
    var measure = document.createElement('canvas').getContext('2d'), textCache = new Map();
    var nests = Array.prototype.slice.call(document.querySelectorAll('[data-nest]')).sort(function (a, b) {
      function owner(n) { var i = Number(n.dataset.nest); return i === 6 ? 7 : i === 7 ? 6 : i; }
      return owner(a) - owner(b);
    }), homes = [], layout = 0, viewDirty = true;
    var nextExit = 0;
    var introEnd = performance.now() + (reduce ? 0 : 3000);
    // Roost letters take the bird's dark colour; two pale birds carry a deeper one so every letter clears 3:1.
    nests.forEach(function (nest, i) { nest.parentNode.style.setProperty('--bird-color', STYLES[i].letter || STYLES[i].dark); });
    function occupancy(b, on) {
      var nest = nests[birds.indexOf(b)];
      if (nest) nest.parentNode.classList.toggle('occupied', on);
      var status = document.querySelector('[data-roost-status]'), n = nests.filter(function (n) { return n.parentNode.classList.contains('occupied'); }).length;
      if (status) status.textContent = n + ' of 10 birds at home';
      document.dispatchEvent(new CustomEvent('flock:home', { detail: n }));
    }
    var nestSpots = nests.map(function (nest) { return { kind: 'nest', el: nest }; });
    function measureHomes() {
      homes = nestSpots.map(function (sp) {
        var p = resolve(sp);
        return p && visible(p) ? sp : null;
      });
    }
    var audio = null, soundOn = opts.sound !== false, running = false;

    function measureView() {
      viewDirty = false;
      var r = sky.getBoundingClientRect(); off = { x: r.left, y: r.top };
      view = { left: -r.left, top: -r.top, right: -r.left + document.documentElement.clientWidth, bottom: -r.top + innerHeight };
    }
    function sizeSky() {
      viewDirty = true; layout++;
      textCache.clear();
      W = window.innerWidth <= 960 ? 32 : 43;
      birds.forEach(function (b) {
        b.w = Math.round(W * b.style.size);
        b.node.style.width = b.node.style.height = b.w + 'px';
      });
    }
    var toSky = function (x, y) { return { x: x - off.x, y: y - off.y }; };
    var visible = function (p, pad) { pad = pad || 0; return p.y > view.top + 90 - pad && p.y < view.bottom - 50 + pad && p.x > view.left + 20 - pad && p.x < view.right - 20 + pad; };

    // Reading a position forces a layout. A perch that has not moved is read less and less often (every .3s
    // at most); scrolling, a hop or any movement puts it back to every frame.
    function steady(sp, read, key) {
      if (sp.seen && sp.layout === layout && sp.scroll === off.y && sp.key === key && T < sp.next) return sp.seen;
      var p = read(), was = sp.seen, still = p && was && sp.scroll === off.y && sp.key === key && Math.abs(p.x - was.x) + Math.abs(p.y - was.y) < .3;
      sp.gap = still ? Math.min(.3, (sp.gap || .02) * 1.7) : 0;
      sp.seen = p; sp.layout = layout; sp.scroll = off.y; sp.key = key; sp.next = T + sp.gap;
      return p;
    }
    function resolve(sp) {
      if (!sp || (sp.el && sp.el.closest('[data-off], .asleep')) || (sp.kind === 'tree' && tr && !tr.awake())) return null; // a page that is turned over holds no perches
      switch (sp.kind) {
        case 'nest': {
          if (sp.layout !== layout) {
            var nr = sp.el.getBoundingClientRect();
            sp.at = nr.width ? toSky(nr.left + nr.width / 2, nr.top + nr.height * .36) : null;
            sp.layout = layout;
          }
          return sp.at;
        }
        case 'edge': return steady(sp, function () { var r = sp.el.getBoundingClientRect(); return r.width ? toSky(r.left + sp.frac * r.width, r.top) : null; }, sp.frac);
        case 'text': {
          if (!sp.node.isConnected || sp.i >= sp.node.data.length) return null;
          return steady(sp, function () {
            var rg = document.createRange(); rg.setStart(sp.node, sp.i); rg.setEnd(sp.node, sp.i + 1);
            var q = rg.getBoundingClientRect(); return q.width ? toSky(q.left + q.width / 2, q.top + sp.lift) : null;
          }, 0);
        }
        case 'tree': {
          if (!tr) return null;
          // Document coordinates survive scroll. Refresh once after motion settles.
          var moving = performance.now() < introEnd || tr.moving(sp.i);
          if (moving || sp.layout !== layout) {
            var t = tr.perch(sp.i);
            sp.at = t ? toSky(t.x, t.y) : null;
            sp.layout = moving ? -1 : layout;
          }
          return sp.at;
        }
        case 'air': return sp.at;
      }
      return null;
    }
    function textSpots(node) {
      var c = textCache.get(node); if (c && c.length && c[0].node.isConnected) return c;
      var out = [], w = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
      for (var n = w.nextNode(); n; n = w.nextNode()) {
        var pe = n.parentElement; if (!pe) continue;
        var cs = getComputedStyle(pe); measure.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
        for (var i = 0; i < n.data.length; i++) {
          if (!FLAT.test(n.data[i])) continue;
          var m = measure.measureText(n.data[i]);
          out.push({ kind: 'text', el: node, node: n, i: i, lift: m.fontBoundingBoxAscent - m.actualBoundingBoxAscent });
        }
      }
      textCache.set(node, out); return out;
    }
    // Film props come and go: a bird only trusts an edge it can see.
    var solid = function (e) { return !e.checkVisibility || e.checkVisibility({ opacityProperty: true, checkOpacity: true }); };
    var keyOf = function (sp) { return sp.kind === 'tree' ? 'tree' + sp.i : sp.el; };
    function taken(p, self) {
      for (var i = 0; i < birds.length; i++) {
        var b = birds[i]; if (b === self) continue;
        var q = b.mode === 'flying' && b.fl ? b.fl.planned : b.pos;
        if (Math.hypot(q.x - p.x, q.y - p.y) < W * .96) return true;
      }
      return false;
    }
    function choose(b, o) {
      o = o || {};
      var home = homes[birds.indexOf(b)]; if (home) return home;
      var cands = [];
      function add(sp, w) {
        var p = resolve(sp); if (!p || !visible(p)) return;
        if (sp.kind === 'text' && sp.el.matches('h1') && (p.y > r.top - off.y + 30 || p.y < view.top + W + 70)) return;
        var d = Math.hypot(p.x - b.pos.x, p.y - b.pos.y); if (d < 70 || taken(p, b)) return;
        var ideal = o.far ? 560 : 280, wt = w * (.25 + Math.exp(-Math.pow((d - ideal) / 360, 2)));
        var f = (p.y - view.top) / (view.bottom - view.top);
        if (scrollDir > 0) wt *= .5 + 1.6 * f; if (scrollDir < 0) wt *= .5 + 1.6 * (1 - f);
        if (o.dir) wt *= ((p.x - b.pos.x) * o.dir.x + (p.y - b.pos.y) * o.dir.y) / d > .2 ? 2.5 : .1;
        if (o.near) wt *= 4 * Math.exp(-Math.pow(Math.hypot(p.x - o.near.x, p.y - o.near.y) / 200, 2)) + .02;
        if (b.recent.indexOf(keyOf(sp)) > -1) wt *= .06;
        cands.push({ sp: sp, w: wt });
      }
      var els = document.querySelectorAll('[data-perch]');
      for (var i = 0; i < els.length; i++) {
        var e = els[i]; if (e.closest('[data-off], .asleep')) continue;
        var r = e.getBoundingClientRect();
        if (!r.width || r.bottom < 0 || r.top > innerHeight || !solid(e)) continue;
        if (e.dataset.perch === 'text') { var ts = textSpots(e); for (var k = 0; k < 3 && ts.length; k++) add(pick(ts), 1.4 / 3); }
        else { var m = Math.min(.4, 28 / r.width); add({ kind: 'edge', el: e, frac: rand(m, 1 - m) }, 1); }
      }
      if (tr && tr.awake()) for (var j = 0; j < tr.count; j++) add({ kind: 'tree', i: j }, 1.8);
      var sum = cands.reduce(function (a, c) { return a + c.w; }, 0), x = Math.random() * sum;
      for (var n = 0; n < cands.length; n++) if ((x -= cands[n].w) <= 0) return cands[n].sp;
      return null;
    }
    function airSpot(b, o) {
      var w = view.right - view.left, h = view.bottom - view.top;
      var a = { x: view.left + w * rand(.12, .88), y: view.top + h * rand(.22, .68) };
      if (o && o.dir) a = { x: clamp(b.pos.x + o.dir.x * 260, view.left + 40, view.right - 40), y: clamp(b.pos.y + o.dir.y * 200 - 60, view.top + 100, view.bottom - 80) };
      return { kind: 'air', at: a };
    }

    /* arc-length sampled cubic */
    function curve(a, b, c, d) {
      var pts = [], len = [], s = 0;
      for (var i = 0; i <= 48; i++) {
        var t = i / 48, u = 1 - t, p = { x: u * u * u * a.x + 3 * u * u * t * b.x + 3 * u * t * t * c.x + t * t * t * d.x, y: u * u * u * a.y + 3 * u * u * t * b.y + 3 * u * t * t * c.y + t * t * t * d.y };
        if (pts.length) s += Math.hypot(p.x - pts[pts.length - 1].x, p.y - pts[pts.length - 1].y);
        pts.push(p); len.push(s);
      }
      return { pts: pts, len: len, total: s };
    }
    function along(cv, s) {
      if (s <= 0) return { x: cv.pts[0].x, y: cv.pts[0].y };
      if (s >= cv.total) { var e = cv.pts[cv.pts.length - 1]; return { x: e.x, y: e.y }; }
      var lo = 0, hi = cv.len.length - 1;
      while (hi - lo > 1) { var mid = (lo + hi) >> 1; if (cv.len[mid] < s) lo = mid; else hi = mid; }
      var p = cv.pts[lo], q = cv.pts[hi], f = (s - cv.len[lo]) / ((cv.len[hi] - cv.len[lo]) || 1);
      return { x: p.x + (q.x - p.x) * f, y: p.y + (q.y - p.y) * f };
    }

    /* ---------- a bird ---------- */
    function make(style, x, y) {
      var node = document.createElement('div'); node.className = 'bird';
      var w = Math.round(W * style.size); node.style.width = node.style.height = w + 'px';
      var parts = birdSVG(style); node.appendChild(parts.svg); sky.appendChild(node);
      var b = { style: style, node: node, p: parts, w: w, pos: { x: x, y: y }, vel: { x: 0, y: 0 }, mode: 'pop', spot: null, fl: null, recent: [],
        face: Math.random() < .5 ? 1 : -1, faceS: 1, tilt: 0, squash: .5, scale: .1, tailR: 0, tailV: 0, legsS: 1, legsR: 0, flap: 0, flying: 0,
        stay: 0, fidget: 1, flee: -1, blinkT: rand(1, 3), blink: 0, singT: -1, bow: 0, hop: null, popT: 0, dir: null, far: false };
      b.faceS = b.face;
      birds.push(b);
      return b;
    }
    function flyTo(b, sp, land) {
      if (b.spot && b.spot.kind === 'nest') occupancy(b, false);
      var tgt = resolve(sp) || b.pos, p0 = { x: b.pos.x, y: b.pos.y }, dx = tgt.x - p0.x, dy = tgt.y - p0.y, L = Math.hypot(dx, dy) || 1, sp0 = Math.hypot(b.vel.x, b.vel.y);
      var c1 = sp0 > 60 ? { x: p0.x + b.vel.x / sp0 * clamp(L * .4, 50, 240), y: p0.y + b.vel.y / sp0 * clamp(L * .4, 50, 240) } : { x: p0.x + dx * .18, y: p0.y - clamp(40 + L * .22, 50, 130) };
      var wob = (Math.random() - .5) * L * .6;
      var c2 = land ? { x: tgt.x - dx * .2, y: tgt.y - clamp(L * .3, 40, 150) } : { x: tgt.x - dx * .35 - dy / L * wob, y: tgt.y - dy * .35 + dx / L * wob };
      var ceiling = view.top + 34;
      if (p0.y > ceiling) { c1.y = Math.max(c1.y, ceiling); c2.y = Math.max(c2.y, ceiling); }
      var offscreen = !visible(p0, 200);
      if (b.spot && b.spot.kind === 'tree' && tr) tr.bump(b.spot.i, .6);
      b.fl = { cv: curve(p0, c1, c2, tgt), s: 0, speed: Math.max(sp0, b.mode === 'crouch' ? 140 : 0), cruise: offscreen ? 620 : clamp(L * .75, 200, 420), land: land, spot: sp, planned: { x: tgt.x, y: tgt.y }, age: 0, check: .25, burst: 0, tuck: 0, flaps: Math.round(rand(2, 4)) };
      if (sp.kind !== 'air') { b.recent.push(keyOf(sp)); if (b.recent.length > 3) b.recent.shift(); }
      b.spot = null; b.mode = 'flying';
    }
    function depart(b) {
      var sp = !b.dir && Math.random() < .1 ? null : choose(b, { dir: b.dir, far: b.far });
      flyTo(b, sp || airSpot(b, { dir: b.dir }), !!sp);
      b.dir = null; b.far = false;
    }
    function crouch(b, dir) {
      b.dir = dir || null; b.mode = 'crouch'; b.crouchT = .1; b.hop = null; b.flee = -1;
    }
    function land(b) {
      var sp = b.fl.spot, v = Math.hypot(b.vel.x, b.vel.y);
      b.mode = 'perched'; b.spot = sp; b.fl = null; b.squash = .8; b.legsR = 0;
      b.tailV += 260; b.stay = sp.kind === 'tree' ? rand(5, 10) : rand(3, 7); b.fidget = rand(.5, 1.2);
      if (sp.kind === 'nest') { b.stay = 1e9; occupancy(b, true); }
      b.singT = Math.random() < .25 ? rand(.6, 1.4) : -1;
      if (sp.kind === 'tree' && tr) tr.bump(sp.i, clamp(.7 + v / 400, .7, 1.4));
      if (opts.onLand) opts.onLand(sp, b);
    }

    /* ---------- speech ---------- */
    function ensureAudio() {
      if (audio || !(window.AudioContext || window.webkitAudioContext)) return;
      var ctx = new (window.AudioContext || window.webkitAudioContext)(), master = ctx.createGain();
      master.gain.value = .5; master.connect(ctx.destination); audio = { ctx: ctx, master: master };
    }
    function chirp(pitch, n) {
      if (!audio || !soundOn) return;
      var ctx = audio.ctx; if (ctx.state === 'suspended') ctx.resume();
      var t0 = ctx.currentTime + .01; n = n || 1 + Math.floor(Math.random() * 3);
      for (var i = 0; i < n; i++) {
        var st = t0 + i * rand(.08, .12), base = pitch * rand(.92, 1.1), o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine'; o.frequency.setValueAtTime(base, st); o.frequency.exponentialRampToValueAtTime(base * rand(1.3, 1.6), st + .045); o.frequency.exponentialRampToValueAtTime(base * .95, st + .075);
        g.gain.setValueAtTime(.0001, st); g.gain.exponentialRampToValueAtTime(.06, st + .01); g.gain.exponentialRampToValueAtTime(.0001, st + .085);
        o.connect(g); g.connect(audio.master); o.start(st); o.stop(st + .1);
      }
    }
    function beakAt(b) { return { x: b.pos.x + Math.sign(b.faceS || 1) * b.w * .36, y: b.pos.y - b.w * .66 }; }
    function sing(b) {
      b.p.jaw.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(28deg)' }, { transform: 'rotate(0deg)' }],
        { duration: 155, iterations: 3, easing: 'ease-in-out' });
      b.tailV += 125;
    }
    function notes(b) {
      sing(b);
      var p = beakAt(b);
      for (var i = 0; i < 3; i++) (function (i) {
        var n = document.createElement('span'); n.className = 'note'; sky.appendChild(n);
        var ns = el('svg', { viewBox: '0 0 24 24' }, n); (i % 2 ? SYM.note : SYM.quaver)(ns, b.style.accent);
        var dx = Math.sign(b.faceS || 1) * rand(10, 24);
        n.animate([{ transform: 'translate(' + p.x + 'px,' + p.y + 'px) scale(.6)', opacity: 0 }, { transform: 'translate(' + (p.x + dx * .4) + 'px,' + (p.y - 12) + 'px) scale(1)', opacity: 1, offset: .25 }, { transform: 'translate(' + (p.x + dx) + 'px,' + (p.y - 34) + 'px) scale(.9)', opacity: 0 }],
          { duration: 1300, delay: i * 240, easing: 'cubic-bezier(.3,.6,.4,1)', fill: 'both' }).onfinish = function () { n.remove(); };
      })(i);
      chirp(b.style.pitch);
    }
    function say(b, sym) {
      if (b.mode !== 'perched') return;
      songs++; b.bow = .48; sing(b);
      var p = beakAt(b), left = b.faceS < 0, box = document.createElement('div'); box.className = 'bubble' + (left ? ' left' : '');
      var s = el('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' }); (SYM[sym] || SYM.note)(s, b.style.accent); box.appendChild(s); sky.appendChild(box);
      var x = p.x + (left ? -38 : 2), y = p.y - 44;
      x = clamp(x, view.left + 6, view.right - 44);
      box.animate([{ transform: 'translate(' + x + 'px,' + (y + 10) + 'px) scale(.2)', opacity: 0 }, { transform: 'translate(' + x + 'px,' + y + 'px) scale(1)', opacity: 1, offset: .14 }, { transform: 'translate(' + x + 'px,' + (y - 6) + 'px) scale(1)', opacity: 1, offset: .82 }, { transform: 'translate(' + x + 'px,' + (y - 18) + 'px) scale(.9)', opacity: 0 }],
        { duration: 2100, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'both' }).onfinish = function () { box.remove(); };
      chirp(b.style.pitch);
      if (songs % 4 === 0) snap(b);
    }
    /* Snipflag moment: brackets snap around the singer like a screenshot. */
    function snap(b) {
      var box = document.createElement('div'); box.className = 'snap';
      var w = b.w + 18, h = b.w + 14, x = b.pos.x - w / 2, y = b.pos.y - b.w - 4;
      box.style.width = w + 'px'; box.style.height = h + 'px';
      box.innerHTML = '<i></i><i></i><i></i><i></i><b></b><span>SF—01 · SNAP</span>';
      sky.appendChild(box);
      box.animate([{ transform: 'translate(' + x + 'px,' + y + 'px) scale(1.5)', opacity: 0 }, { transform: 'translate(' + x + 'px,' + y + 'px) scale(1)', opacity: 1, offset: .15 }, { transform: 'translate(' + x + 'px,' + y + 'px) scale(1)', opacity: 1, offset: .8 }, { transform: 'translate(' + x + 'px,' + y + 'px) scale(1)', opacity: 0 }],
        { duration: 1500, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'both' }).onfinish = function () { box.remove(); };
    }
    function talk() {
      var idle = birds.filter(function (b) { return b.mode === 'perched' && visible(b.pos, -10); });
      if (!idle.length) return;
      var a = pick(idle), others = idle.filter(function (b) { return b !== a && Math.hypot(b.pos.x - a.pos.x, b.pos.y - a.pos.y) < 420; });
      if (!others.length) { if (Math.random() < .6) notes(a); else say(a, pick(['note', 'question', 'sun', 'sparkle', 'dots'])); return; }
      var o = others.sort(function (p, q) { return Math.hypot(p.pos.x - a.pos.x, p.pos.y - a.pos.y) - Math.hypot(q.pos.x - a.pos.x, q.pos.y - a.pos.y); })[0];
      a.face = o.pos.x > a.pos.x ? 1 : -1; o.face = -a.face;
      var sym = pick(SAY);
      setTimeout(function () { say(a, sym); }, 220);
      setTimeout(function () { say(o, pick(REPLY[sym] || ['note', 'heart', 'sparkle', 'star'])); }, 1050);
    }

    /* ---------- per-frame updates ---------- */
    function perched(b, dt) {
      var p = resolve(b.spot);
      if (!p) { crouch(b); return; }
      var x = p.x, y = p.y;
      if (b.hop && b.spot.kind === 'edge') {
        b.hop.t += dt / .3; var k = smooth(b.hop.t);
        b.spot.frac = b.hop.from + (b.hop.to - b.hop.from) * k;
        var q = resolve(b.spot); if (q) { x = q.x; y = q.y - Math.sin(Math.PI * clamp(b.hop.t, 0, 1)) * 9; }
        if (b.hop.t >= 1) { b.hop = null; b.squash = .88; }
      }
      b.pos = { x: x, y: y }; b.vel = { x: 0, y: 0 };
      b.tilt = damp(b.tilt, Math.sin(Math.PI * clamp(b.bow, 0, 1)) * 26, 18, dt);
      b.bow = b.bow > 0 ? b.bow - dt / .24 : 0;
      if (!visible(p, 30)) { if (b.flee < 0) b.flee = rand(.12, .4); } else b.flee = -1;
      if ((b.flee >= 0 && (b.flee -= dt) < 0) || (b.stay -= dt) < 0) { crouch(b); return; }
      var head = { x: b.pos.x, y: b.pos.y - b.w * .45 }, d = Math.hypot(pointer.x - head.x, pointer.y - head.y);
      if (b.spot.kind !== 'nest' && T - pointer.t < .25 && d < 70) { crouch(b, { x: (head.x - pointer.x) / (d || 1), y: (head.y - pointer.y) / (d || 1) }); return; }
      if (b.spot.kind === 'edge' && (b.look = (b.look || 0) - dt) < 0) { b.look = .15; if (!solid(b.spot.el)) { crouch(b); return; } }
      if (b.singT > 0 && (b.singT -= dt) <= 0) notes(b);
      if ((b.fidget -= dt) < 0 && !b.hop) {
        b.fidget = rand(.6, 2.2);
        var r = Math.random();
        if (r < .36) b.face = -b.face;
        else if (r < .56) b.tailV += rand(200, 320);
        else if (r < .74) b.bow = 1;
        else if (r < .9 && b.spot.kind === 'edge') {
          var wEl = b.spot.el.getBoundingClientRect().width, m = Math.min(.4, 28 / wEl), to = clamp(b.spot.frac + b.face * rand(12, 26) / wEl, m, 1 - m);
          if (Math.abs(to - b.spot.frac) * wEl > 6) { b.hop = { from: b.spot.frac, to: to, t: 0 }; b.squash = .86; }
        }
      }
    }
    function flying(b, dt) {
      var f = b.fl; f.age += dt;
      var h = view.bottom - view.top;
      if (b.pos.y < view.top - h * .7 || b.pos.y > view.bottom + h * .7) {
        b.pos = { x: clamp(b.pos.x, view.left + 30, view.right - 30), y: b.pos.y < view.top ? view.top - 50 : view.bottom + 50 };
        b.vel = { x: 0, y: b.pos.y < view.top ? 300 : -300 };
        flyTo(b, f.spot, f.land); return;
      }
      if ((f.check -= dt) < 0) { f.check = .25; var chk = resolve(f.spot); if (!chk || !visible(chk, f.spot.kind === 'air' ? 60 : 20)) { depart(b); return; } }
      var left = f.cv.total - f.s, endV = f.land ? 30 : f.cruise * .75;
      f.speed = Math.max(Math.min(f.speed + 900 * dt, f.cruise, Math.sqrt(endV * endV + 1400 * Math.max(0, left))), Math.min(endV, 30));
      f.s = Math.min(f.cv.total, f.s + f.speed * dt);
      var p = along(f.cv, f.s);
      if (f.land) { var now = resolve(f.spot); if (now) { var k = smooth(f.s / f.cv.total); p.x += (now.x - f.planned.x) * k; p.y += (now.y - f.planned.y) * k; } }
      var landing = f.land && left < 110, bob = 0;
      if (f.age < .32 || landing || left < 60 || f.speed < 170) { b.flap += dt * (landing ? 5.4 : 7.8); b.flying = 1; f.tuck = 0; }
      else if (f.tuck > 0) { f.tuck -= dt; b.flying = 0; bob = -7 * (1 - smooth(1 - f.tuck / .22)); if (f.tuck <= 0) { f.burst = 0; f.flaps = Math.round(rand(2, 4)); } }
      else { b.flap += dt * 8; b.flying = 1; f.burst += dt; bob = -7 * smooth(f.burst / (f.flaps / 8)); if (f.burst >= f.flaps / 8) f.tuck = .22; }
      var fade = smooth(f.s / 90) * smooth(left / 140), np = { x: p.x, y: p.y + bob * fade };
      b.vel = { x: damp(b.vel.x, (np.x - b.pos.x) / dt, 20, dt), y: damp(b.vel.y, (np.y - b.pos.y) / dt, 20, dt) };
      b.pos = np;
      if (Math.abs(b.vel.x) > 30 && !(f.land && left < 24)) b.face = Math.sign(b.vel.x);
      var ang = Math.atan2(b.vel.y, Math.abs(b.vel.x)) * 180 / Math.PI;
      b.tilt = damp(b.tilt, landing ? -9 : clamp(16 + ang * .46, -22, 38), 10, dt);
      b.legsS = damp(b.legsS, landing || f.age < .12 ? 1 : 0, 14, dt);
      b.legsR = damp(b.legsR, landing ? -24 : 0, 10, dt);
      if (f.s >= f.cv.total - .5) { if (f.land) land(b); else depart(b); }
    }
    function draw(b) {
      if (b.node.hidden) return;
      var s = b.scale, sgn = Math.sign(b.faceS || 1);
      b.node.style.transform = 'translate3d(' + (b.pos.x - b.w * .5).toFixed(1) + 'px,' + (b.pos.y - b.w * 59 / 64).toFixed(1) + 'px,0)';
      var sx = sgn * Math.max(.63, Math.abs(b.faceS));
      b.p.svg.style.transform = 'rotate(' + (b.tilt * sgn).toFixed(1) + 'deg) scale(' + (sx * s * Math.sqrt(2 - b.squash)).toFixed(3) + ',' + (s * b.squash).toFixed(3) + ')';
      var fl = b.mode === 'flying';
      if (fl !== b._fl) { b._fl = fl; b.p.near.style.display = b.p.far.style.display = fl ? '' : 'none'; b.p.fold.style.display = fl ? 'none' : ''; }
      if (fl) {
        // A shorter recovery stroke folds the tips back. Extend both wings
        // just above horizontal for a glide, then flare as the feet reach out.
        var lift = b.flying ? wingY(b.flap) : .28;
        var sweep = b.flying ? Math.sin(b.flap * 2 * Math.PI) * 12 : -25;
        var span = b.flying ? 1 - Math.abs(sweep) * .017 : 1.28;
        pose(b.p.near, 'translate(36 33) rotate(' + f1(sweep) + ') scale(' + span.toFixed(2) + ' ' + lift.toFixed(2) + ') translate(-36 -33)');
        pose(b.p.far, 'translate(40 30) rotate(' + f1(sweep + 26) + ') scale(.88 ' + (b.flying ? wingY(b.flap - .055) * .85 : .38).toFixed(2) + ') translate(-36 -33)');
      }
      pose(b.p.tail, 'rotate(' + b.tailR.toFixed(1) + ' 23 30.5)');
      pose(b.p.legs, 'rotate(' + b.legsR.toFixed(1) + ' 32 53) translate(0 53) scale(1 ' + b.legsS.toFixed(3) + ') translate(0 -53)');
      var bl = b.blink > 0; if (bl !== b._bl) { b._bl = bl; pose(b.p.eye, bl ? 'translate(0 19.5) scale(1 .15) translate(0 -19.5)' : ''); }
    }
    var skip = false;
    function frame(now) {
      if (document.hidden) { running = false; last = 0; return; }
      if (window.__lite && (skip = !skip)) { requestAnimationFrame(frame); return; }
      var dt = last ? Math.min((now - last) / 1000, 1 / 20) : 1 / 60; last = now; T += dt;
      if (viewDirty) { measureView(); measureHomes(); }
      var y = -off.y; scrollDir = Math.abs(y - lastScroll) > .5 ? Math.sign(y - lastScroll) : damp(scrollDir, 0, .8, dt); lastScroll = y;
      for (var i = 0; i < birds.length; i++) {
        var b = birds[i], home = homes[i];
        if (b.node.hidden) {
          if (!home && T < b.exit) continue;
          var hole = tr.hole();
          if (hole) b.pos = toSky(hole.x, hole.y + 10);
          b.node.hidden = false;
        }
        if (home && !(b.spot && b.spot.el === home.el) && !(b.fl && b.fl.spot.el === home.el)) flyTo(b, home, true);
        if (b.mode === 'pop') {
          b.popT += dt; b.scale = damp(b.scale, 1, 16, dt);
          if (b.popT > .3 && b.popT - dt <= .3) b.bow = 1;
          b.tilt = damp(b.tilt, Math.sin(Math.PI * clamp(b.bow, 0, 1)) * 22, 18, dt); b.bow = b.bow > 0 ? b.bow - dt / .24 : 0;
          if (b.popT > (b.exit == null ? .6 : .23)) { b.far = true; crouch(b); }
        } else if (b.mode === 'perched') perched(b, dt);
        else if (b.mode === 'crouch') {
          b.squash = damp(b.squash, .8, 30, dt);
          if (b.spot) { var p = resolve(b.spot); if (p) b.pos = p; }
          if ((b.crouchT -= dt) <= 0) { b.squash = 1.08; depart(b); }
        } else flying(b, dt);
        b.faceS = damp(b.faceS, b.face, 38, dt);
        b.squash = damp(b.squash, b.mode === 'perched' ? 1 + .013 * Math.sin(T * 3 + i) : 1, 9, dt);
        if (b.mode !== 'pop') b.scale = damp(b.scale, b.mode === 'flying' ? 1.1 : 1, 4, dt);
        b.tailV += (((b.mode === 'flying' ? (b.flying ? -40 : -33) : 0) - b.tailR) * 160 - b.tailV * 14) * dt; b.tailR += b.tailV * dt;
        if (b.mode !== 'flying') { b.legsS = damp(b.legsS, b.spot && b.spot.kind === 'nest' ? 0 : 1, 14, dt); b.legsR = damp(b.legsR, 0, 12, dt); b.flying = 0; }
        if ((b.blinkT -= dt) < 0) { b.blink = .09; b.blinkT = rand(1.8, 5); }
        b.blink -= dt;
      }
      // Read all perch geometry before writing any of the rigs.
      birds.forEach(draw);
      if ((talkT -= dt) < 0) { talk(); talkT = rand(3.5, 6.5); }
      if (tr && (gustT -= dt) < 0) { tr.gust(); gustT = rand(9, 15); }
      requestAnimationFrame(frame);
    }
    function start() { if (!running) { running = true; requestAnimationFrame(frame); } }

    document.addEventListener('visibilitychange', function () {
      if (!document.hidden && !reduce && birds.length) { viewDirty = true; start(); }
    });

    /* ---------- spawning ---------- */
    function spawnAt(cx, cy, fromHouse) {
      if (soundOn) ensureAudio();
      if (viewDirty) { measureView(); measureHomes(); }
      var p = toSky(cx, cy);
      if (birds.length >= MAX) {
        if (reduce) return false;
        // All ten are out: the nearest perched bird comes over to where you clicked.
        var best = null, bd = 1e9;
        birds.forEach(function (b) { var d = Math.hypot(b.pos.x - p.x, b.pos.y - p.y); if (b.mode === 'perched' && d < bd) { bd = d; best = b; } });
        if (best) { var sp = choose(best, { near: p }); if (sp) flyTo(best, sp, true); }
        return false;
      }
      var b = make(STYLES[birds.length], p.x, p.y);
      // Queue a quick succession of invitations at the doorway. The birds
      // still count immediately, but get room to spread their wings in turn.
      if (fromHouse && !reduce) {
        b.exit = Math.max(T, nextExit);
        nextExit = b.exit + .25;
        b.node.hidden = true;
      }
      if (reduce) {
        b.scale = b.squash = 1;
        b.spot = choose(b, {}) || { kind: 'tree', i: birds.length - 1 };
        b.pos = resolve(b.spot) || p;
        b.mode = 'perched'; b.stay = 1e9;
        if (b.spot.kind === 'nest') occupancy(b, true);
        draw(b);
      }
      chirp(b.style.pitch, 2);
      if (opts.onChange) opts.onChange(birds.length, MAX);
      if (!reduce) start();
      return true;
    }
    function spawnFromHouse() {
      if (!tr) return false;
      var h = tr.hole(); if (!h) return false;
      tr.houseSwing();
      return spawnAt(h.x, h.y + 10, true);
    }
    // The first wren arrives with the morning: in from the left, over the headline, to its limb.
    function flyIn(i) {
      if (!tr) return;
      if (reduce) { spawnOnTree(i); return; }
      measureView();
      var b = make(STYLES[birds.length], view.left - 70, view.top + (view.bottom - view.top) * .34);
      b.scale = b.squash = 1; b.face = b.faceS = 1; b.vel = { x: 340, y: -90 };
      flyTo(b, { kind: 'tree', i: i }, true);
      if (opts.onChange) opts.onChange(birds.length, MAX);
      draw(b); start();
    }
    function spawnOnTree(i) {
      if (!tr) return;
      var q = tr.perch(i); if (!q) return;
      measureView();
      var p = toSky(q.x, q.y), b = make(STYLES[birds.length], p.x, p.y);
      b.spot = { kind: 'tree', i: i }; b.mode = 'perched'; b.stay = reduce ? 1e9 : rand(4, 7); b.scale = 1; b.squash = 1; b.faceS = b.face = -1;
      if (opts.onChange) opts.onChange(birds.length, MAX);
      draw(b);
      if (!reduce) start();
    }

    document.addEventListener('pointermove', function (e) { var p = toSky(e.clientX, e.clientY); pointer = { x: p.x, y: p.y, t: T }; }, { passive: true });
    var resize = new ResizeObserver(function () {
      sizeSky();
      if (reduce) placeStill();
    });
    resize.observe(document.body);
    resize.observe(document.querySelector('[data-scene]'));
    window.addEventListener('resize', sizeSky);
    window.addEventListener('scroll', function () { viewDirty = true; }, { passive: true });
    sizeSky(); measureView(); measureHomes();
    var roostInvite = document.querySelector('[data-roost-invite]');
    if (roostInvite) roostInvite.addEventListener('click', function () {
      measureView(); measureHomes(); var r = roostInvite.getBoundingClientRect(); spawnAt(r.left + r.width / 2, r.top - 20);
      if (birds.length >= MAX) { roostInvite.disabled = true; roostInvite.textContent = 'The flock is complete'; }
    });
    // Reduced motion settles birds without flight; coalesce scrolling into one layout read.
    function placeStill() {
      measureView(); measureHomes();
      birds.forEach(function (b, i) {
        if (homes[i]) {
          if (!b.spot || b.spot.kind !== 'nest') { b.rest = b.spot; occupancy(b, true); }
          b.spot = homes[i];
        } else if (b.spot && b.spot.kind === 'nest') {
          occupancy(b, false);
          b.spot = b.rest || { kind: 'tree', i: i };
        }
        var pos = resolve(b.spot);
        if (pos) { b.pos = pos; b.mode = 'perched'; draw(b); }
      });
    }
    if (reduce) {
      var homePending = false;
      function settleHomes() {
        if (homePending) return;
        homePending = true;
        requestAnimationFrame(function () { homePending = false; placeStill(); });
      }
      window.addEventListener('scroll', settleHomes, { passive: true });
      window.addEventListener('resize', settleHomes);
      document.fonts.ready.then(settleHomes);
      settleHomes();
    }

    return {
      spawnAt: spawnAt, spawnFromHouse: spawnFromHouse, spawnOnTree: spawnOnTree, flyIn: flyIn,
      count: function () { return birds.length; }, max: MAX,
      setSound: function (on) { soundOn = !!on; if (on) ensureAudio(); }, soundOn: function () { return soundOn; },
      scatter: function () { birds.forEach(function (b) { if (b.mode === 'perched') crouch(b, { x: rand(-.6, .6), y: -1 }); }); }
    };
  }

  window.Birds = { tree: tree, flock: flock, STYLES: STYLES, SYM: SYM, reduce: reduce };
})();
