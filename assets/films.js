/* The five product films: one looping motion graphic per project, drawn in SVG and timed with GSAP.
   Each one shows what the app does instead of a still share image:
     snipflag   snip a broken screen, mark it up, file the issue
     paperling  Markdown types on the left, the page renders on the right, then folds into a paper plane
     paperwren  four kinds of file open on a phone, each in a blink
     vuoom      a click makes the camera zoom, in step with the recording's timeline
     coldframe  twenty machines render twenty frames, which come home as one film
   The share image stays in the HTML as the fallback: films are only built once GSAP has loaded.
   A film plays while its page is on screen, and stops for reduced motion (it holds on a telling frame),
   hidden tabs and the pause button. Exposes window.Films = { mount(gsap, opts) }. */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var INK = '#141414';
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  function times(n, fn) { var s = ''; for (var i = 0; i < n; i++) s += fn(i); return s; }
  function text(x, y, size, fill, str, extra) { return '<text x="' + x + '" y="' + y + '" font-size="' + size + '" fill="' + fill + '" ' + (extra || '') + '>' + str + '</text>'; }
  function rect(x, y, w, h, fill, extra) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + fill + '" ' + (extra || '') + '/>'; }
  function line(d, stroke, w, extra) { return '<path d="' + d + '" fill="none" stroke="' + stroke + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round" ' + (extra || '') + '/>'; }
  var DRAW = 'pathLength="1" stroke-dasharray="1 2" stroke-dashoffset="1"';
  // Undrawn lines with round caps would leave a dot at their start, so they also begin invisible.
  function draw(tl, el, at, dur, ease) {
    tl.set(el, { opacity: 1 }, at).fromTo(el, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: dur || .5, ease: ease || 'power3.inOut' }, at);
  }
  var CURSOR = '<g class="cur"><path d="M0 0V25l6.4-5.6 4.4 9.8 5-2.2-4.4-9.6 8.6-.8Z" fill="' + INK + '" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"/></g>';

  var FILMS = {};

  /* ============================================================ SF-01 Snipflag */
  FILMS.snipflag = {
    label: 'Animation: Snipflag captures a broken billing page, hides the email address, marks the wrong total and files a Linear issue.',
    poster: 8.9,
    svg: function () {
      var INKY = '#17302A', SOFT = '#6C7F77', HAIR = '#D3DDD7', RED = '#E5484D';
      // The part of the page inside the capture. Drawn twice: live, and as the finished screenshot.
      function page(done) {
        var o = done ? '' : ' opacity="0"', dash = done ? '' : DRAW, k = done ? 'z' : 'a';
        return text(98, 126, 21, INKY, 'Billing', 'class="b"') + text(98, 147, 12, SOFT, 'Your plan and payment') +
          [['Email', 'dana@acme.app'], ['Plan', 'Team'], ['Seats', '5'], ['Renews', '1 January']].map(function (r, i) { var y = 187 + i * 35; return text(98, y, 12.5, SOFT, r[0]) + text(378, y, 12.5, INKY, r[1], 'text-anchor="end"') + (i < 3 ? rect(98, y + 12, 280, 1, HAIR) : ''); }).join('') +
          rect(410, 104, 204, 204, '#DFE8E3') + text(430, 134, 12, SOFT, 'Total due') + text(430, 170, 29, INKY, '$0.00', 'class="b"') + text(430, 192, 11.5, SOFT, 'for 5 seats') + rect(430, 212, 164, 1, '#C8D4CD') + rect(430, 252, 164, 36, '#246C60') + text(512, 274.5, 12.5, '#fff', 'Pay now', 'text-anchor="middle" class="b"') +
          '<g class="' + k + '-px"' + (done ? '' : ' clip-path="url(#sf-px)"') + '>' + times(45, function (i) { return rect((280 + (i % 15) * 6.7).toFixed(1), 174 + Math.floor(i / 15) * 6, 6.9, 6.2, ['#93A69D', '#BAC8C1', '#74897F', '#A7B7AF', '#CFDAD4'][(i * 7 + Math.floor(i / 15) * 2) % 5]); }) + '</g>' +
          line('M420 143H520V181H420Z', RED, 3, 'class="' + k + '-box" ' + dash + o) +
          line('M584 128Q560 126 533 154M534 140l-2 15 15-1', RED, 3, 'class="' + k + '-arrow" ' + dash + o) +
          '<g class="' + k + '-badge"' + o + '><circle cx="420" cy="143" r="9.5" fill="' + RED + '"/>' + text(420, 147, 11, '#fff', '1', 'text-anchor="middle" class="b"') + '</g>';
      }
      var TOOLS = ['M-5 5L5-5M-2-5H5V2', 'M-5-5H5V5H-5Z', 'M-2.5-3.5L.5-5.5V5.5M-2.5 5.5H3.5', 'M-5.5-5.5H0V0H-5.5ZM0 0H5.5V5.5H0Z', 'M-5-5H5M0-5V5.5'];
      return '<defs><clipPath id="sf-clip"><rect x="80" y="84" width="552" height="246"/></clipPath><clipPath id="sf-px"><rect class="px-in" x="279" y="172" width="103" height="22"/></clipPath></defs>' +
        '<g class="win">' + rect(60, 40, 592, 404, '#F1F5F2', 'data-perch="edge"') + rect(60, 40, 592, 32, '#D6E0DA') +
          '<circle cx="78" cy="56" r="4" fill="#A3B4AB"/><circle cx="92" cy="56" r="4" fill="#A3B4AB"/><circle cx="106" cy="56" r="4" fill="#A3B4AB"/>' +
          rect(262, 47, 188, 18, '#F1F5F2') + text(356, 60, 10.5, SOFT, 'acme.app/billing', 'class="m" text-anchor="middle"') + page(false) +
          text(98, 366, 12.5, INKY, 'Invoices', 'class="b"') + [0, 1].map(function (i) { return rect(98, 384 + i * 24, 92 - i * 14, 6, HAIR) + rect(300, 384 + i * 24, 50, 6, HAIR) + rect(556 + i * 8, 384 + i * 24, 58 - i * 8, 6, HAIR); }).join('') + '</g>' +
        '<path class="dim" fill="#0A1A16" fill-opacity=".6" fill-rule="evenodd" opacity="0"/>' + rect(60, 40, 592, 404, '#0C1F1B', 'class="veil" opacity="0"') +
        '<g class="mq" opacity="0">' + line('', '#FFB25B', 3.5, 'class="mq-c"') + '<g class="mq-l">' + rect(0, 0, 76, 19, '#FFB25B') + text(38, 13.3, 10.5, '#0C1F1B', '', 'class="m mq-t" text-anchor="middle"') + '</g></g>' +
        '<g class="tools" opacity="0">' + rect(276, 344, 160, 34, '#0C1F1B') + rect(281, 349, 24, 24, '#8FE0C2', 'class="tool-on"') +
          TOOLS.map(function (d, i) { return '<path class="tool" transform="translate(' + (293 + i * 31.5) + ' 361)" d="' + d + '" fill="none" stroke="' + (i ? '#EEF2EE' : '#0C1F1B') + '" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>'; }).join('') + '</g>' +
        '<g class="keys">' + ['Ctrl', 'Shift', '2'].map(function (k, i) { var x = [60, 112, 170][i], w = [46, 52, 32][i]; return '<g class="key">' + rect(x, 470, w, 28, '#71877E') + '<g class="cap">' + rect(x, 465, w, 28, '#E3EBE6') + text(x + w / 2, 483, 11.5, '#0C1F1B', k, 'class="m" text-anchor="middle"') + '</g></g>'; }).join('') + '</g>' +
        '<g class="issue" opacity="0">' + rect(476, 318, 304, 214, '#1B3D35', 'data-perch="edge"') +
          text(496, 345, 11, '#8FE0C2', 'ACM-142', 'class="m"') + '<g class="prio">' + rect(746, 341, 3.5, 4, '#FFB25B') + rect(751.5, 338, 3.5, 7, '#FFB25B') + rect(757, 335, 3.5, 10, '#FFB25B') + '</g>' +
          '<g class="it">' + text(496, 370, 14.5, '#EEF2EE', 'Billing shows $0.00 for a team plan', 'class="b"') + '</g>' + rect(496, 386, 166, 74, '#0C1F1B') +
          '<g class="chip">' + rect(676, 386, 52, 21, '#0F2822') + '<circle cx="687" cy="396.5" r="3" fill="' + RED + '"/>' + text(696, 400.5, 11, '#D5E0DA', 'Bug') + '</g>' +
          '<g class="chip">' + rect(676, 412, 66, 21, '#0F2822') + '<circle cx="687" cy="422.5" r="3" fill="#FFB25B"/>' + text(696, 426.5, 11, '#D5E0DA', 'Billing') + '</g>' +
          rect(496, 477, 264, 1, '#2E544A') + '<circle cx="504" cy="505" r="8" fill="#8FE0C2"/>' + text(504, 508.6, 9.5, '#0C1F1B', 'D', 'class="b" text-anchor="middle"') + text(520, 509, 11.5, '#A9C1B5', 'Web team') +
          '<g class="cta">' + rect(668, 491, 92, 28, '#8FE0C2', 'class="cta-b"') + text(714, 509, 11.5, '#0C1F1B', 'Create issue', 'class="b cta-a" text-anchor="middle"') +
          '<g class="cta-d" opacity="0">' + line('M682 505l4.5 4.5 8-9', '#0C1F1B', 2.2, 'class="tick" ' + DRAW + ' opacity="0"') + text(701, 509, 11.5, '#0C1F1B', 'Created', 'class="b"') + '</g></g></g>' +
        '<g class="shot" opacity="0"><g clip-path="url(#sf-clip)">' + rect(80, 84, 552, 246, '#F1F5F2') + page(true) + '</g></g>' +
        rect(80, 84, 552, 246, '#fff', 'class="flash" opacity="0"') + '<g transform="scale(1)">' + CURSOR + '</g>';
    },
    play: function (q, g) {
      var tl = g.timeline(), r = { x: 80, y: 84, w: 0, h: 0 };
      var dim = q('.dim')[0], corners = q('.mq-c')[0], tag = q('.mq-l')[0], tagText = q('.mq-t')[0], cur = q('.cur');
      function box() {
        var x = r.x, y = r.y, X = x + r.w, Y = y + r.h, k = Math.min(18, r.w / 2, r.h / 2);
        dim.setAttribute('d', 'M60 40H652V444H60ZM' + x + ' ' + y + 'V' + Y + 'H' + X + 'V' + y + 'Z');
        corners.setAttribute('d', 'M' + x + ' ' + (y + k) + 'V' + y + 'H' + (x + k) + 'M' + (X - k) + ' ' + y + 'H' + X + 'V' + (y + k) + 'M' + X + ' ' + (Y - k) + 'V' + Y + 'H' + (X - k) + 'M' + (x + k) + ' ' + Y + 'H' + x + 'V' + (Y - k));
        tag.setAttribute('transform', 'translate(' + (X - 76) + ' ' + (y - 25) + ')');
        var t = Math.round(r.w / 12) * 24 + ' × ' + Math.round(r.h / 12) * 24; if (tagText.textContent !== t) tagText.textContent = t;
      }
      box();
      g.set(cur, { x: 330, y: 480, scale: .78, transformOrigin: '0 0' });
      g.set(q('.shot'), { svgOrigin: '80 84' });
      tl.from(q('.win'), { y: 36, opacity: 0, duration: .9 }, 0)
        .from(q('.key'), { y: 20, opacity: 0, duration: .6, stagger: .08 }, .3)
        .from(cur, { opacity: 0, duration: .3 }, .5)
        .to(q('.cap'), { y: 5, duration: .1, stagger: .1, ease: 'power2.in' }, 1)
        .to(cur, { x: 80, y: 84, duration: .7, ease: 'power3.inOut' }, .8)
        .to(q('.cap'), { y: 0, duration: .35 }, 1.5)
        .to(dim, { opacity: 1, duration: .3 }, 1.35)
        .set(q('.mq'), { opacity: 1 }, 1.5)
        .to(r, { w: 552, h: 246, duration: 1.05, ease: 'power3.inOut', onUpdate: box }, 1.5)
        .to(cur, { x: 632, y: 330, duration: 1.05, ease: 'power3.inOut' }, 1.5)
        .fromTo(q('.tools'), { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .5 }, 2.55)
        .to(q('.keys'), { opacity: 0, y: 10, duration: .4, ease: 'power2.in' }, 2.6);
      var tools = q('.tool');
      function use(i, at) {
        tl.to(cur, { x: 293 + i * 31.5, y: 362, duration: .38, ease: 'power3.inOut' }, at)
          .to(q('.tool-on'), { x: i * 31.5, duration: .25 }, at + .36)
          .to(tools, { stroke: function (n) { return n === i ? '#0C1F1B' : '#EEF2EE'; }, duration: .12, ease: 'none' }, at + .36);
      }
      use(3, 2.75);
      tl.to(cur, { x: 284, y: 176, duration: .42, ease: 'power3.inOut' }, 3.25)
        .to(cur, { x: 380, y: 190, duration: .42, ease: 'none' }, 3.68)
        .fromTo(q('.px-in'), { scaleX: 0, svgOrigin: '280 172' }, { scaleX: 1, duration: .42, ease: 'steps(15)' }, 3.68);
      use(1, 4.2);
      tl.to(cur, { x: 420, y: 143, duration: .4, ease: 'power3.inOut' }, 4.7)
        .to(cur, { x: 520, y: 181, duration: .4, ease: 'power2.inOut' }, 5.1);
      draw(tl, q('.a-box'), 5.1, .45);
      tl.fromTo(q('.a-badge'), { opacity: 0, scale: .2, svgOrigin: '420 143' }, { opacity: 1, scale: 1, duration: .4 }, 5.45);
      draw(tl, q('.a-arrow'), 5.7, .5);
      tl.to(cur, { x: 548, y: 158, duration: .5, ease: 'power2.inOut' }, 5.65)
        // the shutter
        .set(q('.shot'), { opacity: 1 }, 6.4)
        .set(q('.flash'), { opacity: .9 }, 6.4).to(q('.flash'), { opacity: 0, duration: .5, ease: 'power2.out' }, 6.42)
        .to([dim, q('.mq'), q('.tools')], { opacity: 0, duration: .25, ease: 'none' }, 6.4)
        .to(q('.veil'), { opacity: .74, duration: .6, ease: 'power2.out' }, 6.45)
        .fromTo(q('.issue'), { x: 70, opacity: 0 }, { x: 0, opacity: 1, duration: .9 }, 6.55)
        .to(q('.shot'), { rotation: -3, duration: .4, ease: 'power2.out' }, 6.5)
        .to(q('.shot'), { x: 416, duration: .85, ease: 'power2.inOut' }, 6.75)
        .to(q('.shot'), { y: 302, scale: .3007, rotation: 0, duration: .85, ease: 'power3.in' }, 6.75)
        .from(q('.it'), { y: 10, opacity: 0, duration: .5 }, 7.2)
        .from(q('.prio rect'), { scaleY: 0, transformOrigin: '50% 100%', duration: .35, stagger: .06 }, 7.35)
        .from(q('.chip'), { x: 16, opacity: 0, duration: .5, stagger: .1 }, 7.6)
        .to(cur, { x: 724, y: 508, duration: .7, ease: 'power3.inOut' }, 7.4)
        .to(q('.cta'), { scale: .95, svgOrigin: '714 505', duration: .1, ease: 'power2.in' }, 8.15)
        .to(q('.cta'), { scale: 1, duration: .4 }, 8.26)
        .set(q('.cta-a'), { opacity: 0 }, 8.24).set(q('.cta-d'), { opacity: 1 }, 8.24)
        .set(q('.cta-b'), { fill: '#FFB25B' }, 8.24);
      draw(tl, q('.tick'), 8.26, .3);
      tl.to(cur, { x: 660, y: 570, opacity: 0, duration: .8, ease: 'power2.inOut' }, 8.9)
        .to([q('.issue'), q('.shot')], { opacity: 0, y: '-=18', duration: .5, ease: 'power2.in' }, 11.2)
        .to([q('.win'), q('.veil')], { opacity: 0, duration: .5, ease: 'power2.in' }, 11.2);
      return tl;
    }
  };

  /* ============================================================ PL-02 Paperling */
  // [markdown, colour runs]: the part before the bar is syntax, the rest is prose.
  var MD = [['# ', 'Paper plane club'], ['- [x] ', 'Fold the wings'], ['- [x] ', 'Check the wind'], ['- [ ] ', 'Take a test flight'], ['$$ ', 'v = d / t $$'], ['```', 'mermaid'], ['', 'Fold --&gt; Launch --&gt; Land'], ['```', '']];
  var MD_Y = [150, 206, 240, 274, 330, 386, 420, 454];
  FILMS.paperling = {
    label: 'Animation: Markdown typed on the left renders live on the right as a heading, a checklist, an equation and a diagram. The finished page folds into a paper plane and flies off.',
    poster: 7.1,
    svg: function () {
      var CREAM = '#FFF8EA', K = '#1C1206';
      function node(x, w, fill, ink, label) { return '<g class="nd">' + rect(x, 430, w, 44, fill) + text(x + w / 2, 458, 17, ink, label, 'class="b" text-anchor="middle"') + '</g>'; }
      return '<defs>' + MD.map(function (m, i) { return '<clipPath id="pl-c' + i + '"><rect class="ty" x="52" y="' + (MD_Y[i] - 22) + '" width="0" height="32"/></clipPath>'; }).join('') + '</defs>' +
        '<g class="ed">' + rect(20, 78, 400, 430, K, 'data-perch="edge"') + text(52, 112, 13, '#C98A3E', 'planes.md', 'class="m"') +
          MD.map(function (m, i) { return '<text class="m" x="52" y="' + MD_Y[i] + '" font-size="18" xml:space="preserve" clip-path="url(#pl-c' + i + ')"><tspan fill="#FF8C00">' + m[0] + '</tspan><tspan fill="#FFF1D6">' + m[1] + '</tspan></text>'; }).join('') +
          rect(52, 132, 10, 23, '#FFF1D6', 'class="caret"') + '</g>' +
        '<g class="trail">' + times(34, function () { return '<circle r="3.4" fill="' + K + '" opacity="0"/>'; }) + '</g>' +
        '<g class="plane">' +
          '<polygon class="hl" fill="' + CREAM + '" stroke="' + CREAM + '" points="396,40 586,40 586,556 396,556"/><polygon class="hr" fill="' + CREAM + '" stroke="' + CREAM + '" points="776,40 586,40 586,556 776,556"/>' +
          '<polygon class="fl" fill="#F0DDB8" opacity="0" points="586,40 396,230 396,40"/><polygon class="fr" fill="#E3CB9E" opacity="0" points="586,40 776,230 776,40"/></g>' +
        rect(396, 40, 380, 1, CREAM, 'class="edge" data-perch="edge"') +
        '<g class="pv"><g class="h">' + text(430, 116, 37, K, 'Paper plane club', 'class="x" letter-spacing="-.6"') + '</g>' + rect(430, 136, 312, 3, K, 'class="rule"') +
          ['Fold the wings', 'Check the wind', 'Take a test flight'].map(function (t, i) { var y = 184 + i * 38; return '<g class="li">' + rect(431, y - 17, 21, 21, i < 2 ? '#FF8C00' : 'none', 'stroke="' + (i < 2 ? '#FF8C00' : K) + '" stroke-width="2.4"') + (i < 2 ? line('M436 ' + (y - 6) + 'l5 5 8-10', K, 3, 'class="ck" ' + DRAW + ' opacity="0"') : '') + text(468, y, 20, K, t) + '</g>'; }).join('') +
          '<g class="eq">' + text(524, 350, 42, K, 'v', 'class="s"') + text(556, 350, 36, K, '=', 'class="s"') + '<g class="nu">' + text(608, 332, 38, K, 'd', 'class="s"') + '</g>' + rect(600, 341, 36, 2.6, K, 'class="fb"') + '<g class="de">' + text(612, 376, 38, K, 't', 'class="s"') + '</g></g>' +
          node(430, 80, '#FFD79B', K, 'Fold') + line('M518 452h20m-6-6 6 6-6 6', K, 2.8, 'class="ar" ' + DRAW + ' opacity="0"') + node(546, 92, '#FF8C00', K, 'Launch') + line('M646 452h20m-6-6 6 6-6 6', K, 2.8, 'class="ar" ' + DRAW + ' opacity="0"') + node(674, 68, K, '#FFF1D6', 'Land') +
          text(430, 526, 13, '#94713E', 'Live preview', 'class="m"') + '</g>' +
        '<path class="fly" fill="none" d="M586 298C720 150 700 -20 520 0S250 150 350 270 640 300 760 130 900 -110 1160 -240"/>';
    },
    play: function (q, g) {
      var tl = g.timeline(), caret = q('.caret'), clips = q('.ty'), t = .7, CH = 10.8;
      var li = q('.li'), nd = q('.nd'), ck = q('.ck'), ar = q('.ar');
      tl.from(q('.ed'), { y: 50, opacity: 0, duration: .9 }, 0)
        .from([q('.plane'), q('.edge')], { y: 70, opacity: 0, duration: .9 }, .12)
        .set(q('.pv'), { opacity: 1 }, 0);
      var rise = { y: 18, opacity: 0, duration: .55 };
      var shows = [
        function (at) { tl.from(q('.h'), rise, at).from(q('.rule'), { scaleX: 0, transformOrigin: '0 50%', duration: .7 }, at + .1); },
        function (at) { tl.from(li[0], rise, at); draw(tl, ck[0], at + .15, .3); },
        function (at) { tl.from(li[1], rise, at); draw(tl, ck[1], at + .15, .3); },
        function (at) { tl.from(li[2], rise, at); },
        function (at) { tl.from(q('.eq > text'), { y: 16, opacity: 0, duration: .5, stagger: .06 }, at).from(q('.fb'), { scaleX: 0, transformOrigin: '0 50%', duration: .4 }, at + .15).from(q('.nu'), { y: 18, opacity: 0, duration: .5 }, at + .2).from(q('.de'), { y: -18, opacity: 0, duration: .5 }, at + .2); },
        null,
        function (at) { tl.from(nd, { scaleX: 0, transformOrigin: '0 50%', duration: .5, stagger: .16 }, at); draw(tl, ar[0], at + .2, .3); draw(tl, ar[1], at + .36, .3); },
        null
      ];
      MD.forEach(function (m, i) {
        var n = (m[0] + m[1]).replace(/&gt;/g, '>').length, d = n * .032;
        tl.set(caret, { attr: { y: MD_Y[i] - 18 }, x: 0 }, t)
          .to(clips[i], { attr: { width: n * CH + 2 }, duration: d, ease: 'steps(' + n + ')' }, t)
          .to(caret, { x: n * CH + 2, duration: d, ease: 'steps(' + n + ')' }, t);
        if (shows[i]) shows[i](t + d * (i === 0 ? .7 : .85));
        t += d + .16;
      });
      tl.to(caret, { opacity: 0, duration: .01, repeat: 5, yoyo: true, repeatDelay: .28 }, t);
      // the page folds: corners in, then the dart closes and turns into its flight
      var f = 7.7, HL = q('.hl'), HR = q('.hr'), FL = q('.fl'), FR = q('.fr'), plane = q('.plane')[0], path = q('.fly')[0], total = path.getTotalLength();
      tl.to(q('.pv'), { opacity: 0, duration: .28, ease: 'none' }, f)
        .set([FL, FR], { opacity: 1 }, f + .2)
        .to(HL, { attr: { points: '396,230 586,40 586,556 396,556' }, duration: .01 }, f + .2)
        .to(HR, { attr: { points: '776,230 586,40 586,556 776,556' }, duration: .01 }, f + .2)
        .to(FL, { attr: { points: '586,40 396,230 586,230' }, duration: .5, ease: 'power3.inOut' }, f + .2)
        .to(FR, { attr: { points: '586,40 776,230 586,230' }, duration: .5, ease: 'power3.inOut' }, f + .32)
        .to(HL, { attr: { points: '544,298 586,196 575,352 512,372' }, duration: .6, ease: 'power3.inOut' }, f + .85)
        .to(HR, { attr: { points: '628,298 586,196 597,352 660,372' }, duration: .6, ease: 'power3.inOut' }, f + .85)
        .to(FL, { attr: { points: '586,196 575,352 586,388' }, duration: .6, ease: 'power3.inOut' }, f + .85)
        .to(FR, { attr: { points: '586,196 597,352 586,388' }, duration: .6, ease: 'power3.inOut' }, f + .85);
      var dots = q('.trail circle'), pose = { s: 0 };
      Array.prototype.forEach.call(dots, function (c, i) { var p = path.getPointAtLength(total * (i + 2) / 40); c.setAttribute('cx', p.x); c.setAttribute('cy', p.y); });
      function fly() {
        var s = pose.s * total, p = path.getPointAtLength(s), a = path.getPointAtLength(Math.max(0, s - 4)), b = path.getPointAtLength(Math.min(total, s + 4));
        var want = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI + 90, k = Math.min(1, pose.s / .08);
        plane.setAttribute('transform', pose.s === 0 ? '' : 'translate(' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + ') rotate(' + (want * k).toFixed(1) + ') scale(' + (1 - .28 * k).toFixed(3) + ') translate(-586 -298)');
      }
      var F = f + 1.45, D = 2.9;
      tl.set(q('.edge'), { opacity: 0 }, f + .2)
        .to(pose, { s: 1, duration: D, ease: 'power1.in', onUpdate: fly }, F);
      Array.prototype.forEach.call(dots, function (c, i) { var at = F + D * Math.sqrt((i + 3) / 40); tl.set(c, { opacity: .85 }, at).to(c, { opacity: 0, duration: .5, ease: 'none' }, at + .55); });
      tl.to(clips, { attr: { width: 0 }, duration: .35, stagger: { each: .05, from: 'end' }, ease: 'power2.in' }, F + D - .7)
        .to(q('.ed'), { opacity: 0, duration: .4, ease: 'power2.in' }, F + D - .1);
      return tl;
    }
  };

  /* ============================================================ PW-03 Paperwren */
  var KINDS = [['PDF', '#D9503F', 'Lecture 07.pdf'], ['DOCX', '#3D73C9', 'Invoice 114.docx'], ['XLSX', '#2F8A5B', 'Inventory.xlsx'], ['PPTX', '#EC8A5A', 'Q3 review.pptx']];
  FILMS.paperwren = {
    label: 'Animation: a PDF, a Word file, a spreadsheet and a slide deck each drop into a phone and open in a blink.',
    poster: 3.5,
    svg: function () {
      var P = '#F6EFE4', D = '#10312D', L = '#D9CDB9';
      function ln(x, y, w) { return rect(x, y, w, 7, L); }
      var docs = [
        text(326, 158, 22, D, 'The cell', 'class="x"') + text(326, 183, 22, D, 'membrane', 'class="x"') + rect(322, 226, 150, 15, '#FFD27A', 'class="hl0"') + [204, 230, 256, 282].map(function (y, i) { return ln(326, y, [180, 142, 176, 120][i]); }).join('') +
          rect(326, 312, 178, 98, '#E7DCC8') + '<g class="mem">' + times(18, function (i) { return '<circle cx="' + (342 + (i % 9) * 18.2) + '" cy="' + (i < 9 ? 340 : 382) + '" r="6.4" fill="' + (i < 9 ? '#D9503F' : '#2B6E66') + '"/>'; }) + times(9, function (i) { return line('M' + (342 + i * 18.2) + ' 348v26', '#2B6E66', 2.4); }) + '</g>' + [430, 456, 482].map(function (y, i) { return ln(326, y, [178, 160, 96][i]); }).join(''),
        text(326, 164, 30, D, 'Invoice', 'class="x"') + ln(326, 184, 90) + ln(326, 200, 64) + ['Design', 'Build', 'Support'].map(function (t, i) { return '<g class="row">' + text(326, 256 + i * 40, 16, D, t) + text(504, 256 + i * 40, 16, D, ['$900', '$1,400', '$300'][i], 'text-anchor="end"') + rect(326, 268 + i * 40, 178, 1.5, L) + '</g>'; }).join('') + rect(326, 374, 178, 48, '#3D73C9', 'class="tot"') + text(340, 404, 17, '#fff', 'Total', 'class="b"') + text(492, 404, 19, '#fff', '$2,600', 'class="b" text-anchor="end"') + line('M334 486q14-30 22-6t18-12 16 10 22-14 30 8', D, 3, 'class="sig" ' + DRAW + ' opacity="0"') + rect(326, 500, 130, 1.5, D),
        times(9, function (i) { return rect(326, 142 + i * 24, 178, 1.2, L); }) + times(5, function (i) { return rect(326 + i * 44.5, 142, 1.2, 192, L); }) + rect(326, 142, 178, 24, '#2F8A5B') + times(28, function (i) { return rect(334 + (i % 4) * 44.5, 175 + Math.floor(i / 4) * 24, 14 + (i * 7) % 18, 6, i % 4 ? L : '#8AA79A'); }) + '<g class="bars">' + [54, 92, 70, 118, 88, 136].map(function (h, i) { return rect(330 + i * 29, 496 - h, 21, h, i === 5 ? '#EC8A5A' : '#2F8A5B'); }).join('') + '</g>' + rect(326, 496, 178, 2, D),
        rect(318, 190, 194, 122, '#EC8A5A') + text(332, 222, 19, D, 'Quarter three', 'class="x"') + rect(332, 238, 62, 6, D) + rect(332, 252, 48, 6, D) + '<circle cx="466" cy="264" r="25" fill="none" stroke="#F9C7A7" stroke-width="13"/><circle class="pie" cx="466" cy="264" r="25" fill="none" stroke="' + D + '" stroke-width="13" transform="rotate(-90 466 264)" pathLength="1" stroke-dasharray="1 2" stroke-dashoffset="1"/>' + [0, 1].map(function (i) { return '<g class="th">' + rect(318 + i * 101, 332, 93, 58, '#E7DCC8') + rect(328 + i * 101, 344, 44, 6, D) + rect(328 + i * 101, 356, 62, 5, L) + rect(328 + i * 101, 367, 52, 5, L) + '</g>'; }).join('') + '<g class="th">' + rect(318, 402, 194, 104, '#E7DCC8') + rect(330, 420, 80, 7, D) + rect(330, 438, 140, 6, L) + rect(330, 452, 120, 6, L) + '</g>'
      ];
      var home = '<g class="home">' + rect(303, 42, 224, 502, P) + text(324, 104, 11, '#7C8A80', 'Good morning') + text(324, 127, 20, D, 'Paperwren', 'class="x"') +
        rect(324, 144, 182, 30, '#E9DFCF') + '<circle cx="338" cy="158" r="4.5" fill="none" stroke="#7C8A80" stroke-width="1.8"/><path d="M341.5 161.5l3.500 3.5" stroke="#7C8A80" stroke-width="1.8" stroke-linecap="round"/>' + text(353, 163, 11.5, '#7C8A80', 'Search your files') +
        text(324, 204, 11, '#7C8A80', 'Recent', 'class="b"') + KINDS.map(function (k, i) { var y = 218 + i * 56; return '<g class="hr">' + rect(324, y, 28, 34, k[1]) + text(338, y + 21, 8.5, '#fff', k[0], 'class="b" text-anchor="middle"') + text(363, y + 15, 12.5, D, k[2], 'class="b"') + rect(363, y + 24, [64, 50, 72, 58][i], 5, L) + rect(324, y + 44, 182, 1, L) + '</g>'; }).join('') + '</g>';
      return '<defs><clipPath id="pw-s"><rect x="302.5" y="41.5" width="225" height="503" rx="22.5"/></clipPath></defs>' +
        '<g class="fan">' + KINDS.map(function (k, i) { return '<g class="card" data-i="' + i + '"><path d="M-68 -92H40L68 -64V92H-68Z" fill="' + P + '"/><path d="M40 -92V-64H68Z" fill="' + L + '"/>' + rect(-54, -80, 74, 30, k[1]) + text(-17, -59, 16, '#fff', k[0], 'class="b" text-anchor="middle"') + [-26, -6, 14, 34, 54].map(function (y, j) { return rect(-54, y, [106, 88, 100, 72, 96][j], 7, L); }).join('') + '</g>'; }).join('') + '</g>' +
        '<g class="phone">' + '<rect x="290" y="28" width="250" height="530" rx="34" fill="' + D + '"/>' + '<rect x="303" y="42" width="224" height="502" rx="22" fill="' + P + '"/>' + rect(326, 28, 178, 1, D, 'data-perch="edge"') +
          '<g clip-path="url(#pw-s)">' + home + docs.map(function (d, i) { return '<g class="doc" opacity="0">' + rect(303, 42, 224, 502, P) + rect(326, 78, 26, 26, KINDS[i][1]) + text(362, 97, 15, D, KINDS[i][2], 'class="b"') + rect(303, 118, 224, 1.5, L) + d + '</g>'; }).join('') +
          '<path class="lid-a" fill="#174A44"/><path class="lid-b" fill="#174A44"/>' + '</g>' + '<rect x="386" y="54" width="58" height="13" rx="6.5" fill="' + D + '"/></g>' +
        '<g class="list">' + KINDS.map(function (k, i) { var y = 236 + i * 46; return '<g class="k">' + rect(592, y - 7, 26, 3, P, 'class="kl"') + text(632, y, 17, P, k[0], 'class="m kt" opacity=".62"') + '</g>'; }).join('') + '</g>';
    },
    play: function (q, g) {
      var tl = g.timeline(), cards = q('.card'), docs = q('.doc'), lid = { v: 0 }, a = q('.lid-a')[0], b = q('.lid-b')[0];
      // Two eyelids: v = 0 open, 1 shut.
      function blink() {
        var m = 293, top = 38 + (m - 34) * lid.v, bot = 548 - (552 - m) * lid.v, bow = 70 * Math.sin(Math.PI * Math.min(1, lid.v)); // the lids overlap when shut
        a.setAttribute('d', 'M303 30H527V' + top.toFixed(1) + 'Q415 ' + (top - bow).toFixed(1) + ' 303 ' + top.toFixed(1) + 'Z');
        b.setAttribute('d', 'M303 560H527V' + bot.toFixed(1) + 'Q415 ' + (bot + bow).toFixed(1) + ' 303 ' + bot.toFixed(1) + 'Z');
        a.style.display = b.style.display = lid.v < .01 ? 'none' : '';
      }
      blink();
      var home = function (i) { return { x: 118 + i * 25, y: 214 + i * 60, rotation: -7 + i * 3.4, scale: 1 }; };
      Array.prototype.forEach.call(cards, function (c, i) { g.set(c, home(i)); });
      tl.from(q('.phone'), { y: 80, opacity: 0, duration: 1 }, 0)
        .from(cards, { x: 20, y: '+=120', opacity: 0, duration: .9, stagger: .06 }, .1)
        .from(q('.k'), { x: 24, opacity: 0, duration: .6, stagger: .06 }, .2)
        .from(q('.hr'), { y: 16, opacity: 0, duration: .6, stagger: .06 }, .15);
      var inside = [
        function (at) { tl.fromTo(q('.hl0'), { scaleX: 0, transformOrigin: '0 50%' }, { scaleX: 1, duration: .6, ease: 'power3.inOut' }, at + .3).from(q('.mem circle'), { scale: 0, transformOrigin: '50% 50%', duration: .4, stagger: .02 }, at + .1).from(q('.mem path'), { opacity: 0, duration: .3, stagger: .03 }, at + .5); },
        function (at) { tl.from(q('.row'), { x: -20, opacity: 0, duration: .5, stagger: .08 }, at).from(q('.tot'), { scaleX: 0, transformOrigin: '0 50%', duration: .6 }, at + .2); draw(tl, q('.sig'), at + .55, .7); },
        function (at) { tl.from(q('.bars rect'), { scaleY: 0, transformOrigin: '50% 100%', duration: .7, stagger: .06 }, at + .1); },
        function (at) { tl.fromTo(q('.pie'), { strokeDashoffset: 1 }, { strokeDashoffset: .32, duration: .9, ease: 'power3.inOut' }, at + .1).from(q('.th'), { y: 26, opacity: 0, duration: .5, stagger: .08 }, at + .1); }
      ];
      for (var i = 0; i < 4; i++) {
        var s = .7 + i * 2.5, c = cards[i], open = s + .78;
        tl.to(c, { y: 60, rotation: 6, duration: .5, ease: 'power2.out' }, s)
          .to(c, { x: 415, duration: .72, ease: 'power2.inOut' }, s)
          .to(c, { y: 250, scale: .34, rotation: 0, duration: .3, ease: 'power2.in' }, s + .46)
          .to(lid, { v: 1, duration: .13, ease: 'power2.in', onUpdate: blink }, s + .64)
          .set(c, { opacity: 0 }, s + .76)
          .set(docs, { opacity: 0 }, open - .01).set(docs[i], { opacity: 1 }, open)
          .to(lid, { v: 0, duration: .42, ease: 'expo.out', onUpdate: blink }, open)
          .to(q('.kt'), { opacity: .62, duration: .2 }, open).to(q('.kt')[i], { opacity: 1, x: 22, duration: .4 }, open)
          .to(q('.kl')[i], { scaleX: 1.8, transformOrigin: '0 50%', duration: .4 }, open)
          .to(q('.kt')[i], { x: 0, duration: .4 }, open + 2.1).to(q('.kl')[i], { scaleX: 1, duration: .4 }, open + 2.1)
          // back to the fan once it has been read
          .set(c, Object.assign(home(i), { x: home(i).x - 90 }), open + 1.2)
          .to(c, { x: home(i).x, opacity: 1, duration: .7 }, open + 1.25);
        inside[i](open);
      }
      tl.to(lid, { v: 1, duration: .14, ease: 'power2.in', onUpdate: blink }, 10.9).set(docs, { opacity: 0 }, 11.05)
        .to(lid, { v: 0, duration: .42, onUpdate: blink }, 11.06).to({}, { duration: .3 }, 11.6);
      return tl;
    }
  };

  /* ============================================================ VM-04 Vuoom */
  FILMS.vuoom = {
    label: 'Animation: a screen recording. Each click makes the camera zoom in smoothly, matched by zoom blocks on the timeline below.',
    poster: 5.9,
    svg: function () {
      var W = '#F2F0EB', S = '#D8D3C8', wave = '<path fill="currentColor" d="' + times(90, function (i) { var h = 5 + 15 * Math.abs(Math.sin(i * .7) * Math.sin(i * .23 + 1)) + (i * 13 % 7); return 'M' + (44 + i * 8) + ' ' + (530 - h / 2).toFixed(1) + 'h3.4v' + h.toFixed(1) + 'h-3.4z'; }) + '"/>';
      return '<defs><clipPath id="vm-s"><rect x="40" y="24" width="720" height="420"/></clipPath><clipPath id="vm-p"><rect class="done" x="40" y="500" width="720" height="60"/></clipPath></defs>' +
        '<g class="scr">' + rect(40, 24, 720, 1, '#E5484D', 'data-perch="edge"') + '<g clip-path="url(#vm-s)"><g class="cam">' + rect(-400, -400, 1600, 1300, '#E5484D') + '<circle cx="690" cy="60" r="190" fill="#F07A5E"/><circle cx="120" cy="430" r="150" fill="#C93A44"/>' +
          rect(104, 68, 592, 332, W) + rect(104, 68, 138, 332, '#E2DED4') + '<circle cx="128" cy="94" r="9" fill="#141414"/>' + rect(146, 89, 62, 9, '#141414') +
          rect(116, 118, 114, 26, W) + times(5, function (i) { return rect(128, 127 + i * 32, 9, 9, i ? '#B4AD9F' : '#E5484D') + rect(146, 127 + i * 32, [58, 44, 66, 40, 52][i], 8, i ? '#B4AD9F' : '#141414'); }) +
          text(266, 112, 25, '#141414', 'Launch week', 'class="x"') +
          '<g class="ship">' + rect(556, 88, 116, 34, '#141414', 'class="ship-b"') + text(614, 110, 14.5, W, 'Ship it', 'class="b ship-a" text-anchor="middle"') + '<g class="ship-d" opacity="0">' + line('M573 105l5 5 9-11', W, 3, 'class="tick" ' + DRAW + ' opacity="0"') + text(596, 110, 14.5, W, 'Shipped', 'class="b"') + '</g></g>' +
          times(3, function (i) { var x = 266 + i * 138; return rect(x, 138, 130, 66, '#fff') + rect(x + 12, 152, 52, 6, S) + text(x + 12, 190, 21, '#141414', ['Mon', 'Tue', 'Wed'][i], 'class="x"') + rect(x + 86, 180, 32, 8, ['#E5484D', '#F07A5E', S][i]); }) +
          rect(266, 214, 406, 168, '#fff') + times(4, function (i) { return rect(282, 244 + i * 32, 374, 1.2, '#E7E3DA'); }) + line('M284 352C320 346 330 318 362 322S410 344 440 316 486 250 522 262 590 300 652 236', '#E5484D', 4.5, 'class="graph" ' + DRAW + ' opacity="0"') +
          '<g class="tip" opacity="0"><circle cx="522" cy="262" r="8" fill="#fff" stroke="#E5484D" stroke-width="4"/>' + rect(470, 214, 104, 30, '#141414') + '<path d="M515 243h14l-7 8z" fill="#141414"/>' + text(522, 234, 13.5, W, 'Demo day', 'class="b" text-anchor="middle"') + '</g>' +
          '<circle class="ring" r="20" fill="none" stroke="#141414" stroke-width="3" opacity="0"/>' + CURSOR + '</g>' +
          '<rect class="vf" fill="none" stroke="#fff" stroke-width="3" opacity="0"/></g></g>' +
        '<g class="deck"><circle class="rec" cx="50" cy="480" r="7.5" fill="#E5484D"/>' + text(68, 485, 13, W, '00:00', 'class="m clock"') + text(756, 485.5, 13, '#A8A49A', 'Auto-zoom', 'class="m" text-anchor="end"') +
          rect(40, 500, 720, 60, '#232220') + '<g color="#6E6A62">' + wave + '</g><g color="' + W + '" clip-path="url(#vm-p)">' + wave + '</g>' +
          '<g class="zooms"></g><g class="head">' + rect(38.5, 494, 3, 78, W) + '<path d="M31 490h18v8l-9 8-9-8z" fill="' + W + '"/></g></g>';
    },
    play: function (q, g) {
      var D = 10.4, tl = g.timeline(), cam = q('.cam')[0], cur = q('.cur'), v = { s: 1, x: 400, y: 234 }, clock = q('.clock')[0], ring = q('.ring');
      function frame() { cam.setAttribute('transform', 'translate(' + (400 - v.x * v.s).toFixed(2) + ' ' + (234 - v.y * v.s).toFixed(2) + ') scale(' + v.s.toFixed(4) + ')'); }
      frame();
      function shoot(at, to, d) { tl.to(v, Object.assign({ duration: d || .95, ease: 'power3.inOut', onUpdate: frame }, to), at); }
      function click(at, x, y) {
        tl.to(cur, { scale: .82, duration: .09, ease: 'power2.in' }, at - .09).to(cur, { scale: 1, duration: .3 }, at)
          .set(ring, { attr: { cx: x, cy: y, r: 4 }, opacity: 1 }, at).to(ring, { attr: { r: 30 }, opacity: 0, duration: .6 }, at + .01);
      }
      // The viewfinder closes on what the camera is about to frame.
      function finder(at, x, y, s) {
        var w = 720 / s, h = 420 / s, el = q('.vf');
        tl.set(el, { attr: { x: 40, y: 24, width: 720, height: 420 } }, at)
          .to(el, { opacity: 1, duration: .1, ease: 'none' }, at).to(el, { attr: { x: x - w / 2, y: y - h / 2, width: w, height: h }, duration: .5, ease: 'expo.out' }, at)
          .to(el, { attr: { x: 40, y: 24, width: 720, height: 420 }, duration: .95, ease: 'power3.inOut' }, at + .3).to(el, { opacity: 0, duration: .2, ease: 'none' }, at + 1.05);
      }
      var zooms = [[1.75, 4.05], [4.05, 7.7]].map(function (z, i) { var a = 40 + z[0] / D * 720, b = 40 + z[1] / D * 720; return '<path d="M' + a.toFixed(1) + ' 560L' + (a + 26).toFixed(1) + ' 572H' + (b - 26).toFixed(1) + 'L' + b.toFixed(1) + ' 560Z" fill="' + (i ? '#F07A5E' : '#E5484D') + '"/>' + text(((a + b) / 2).toFixed(1), 591, 13, '#F2F0EB', i ? '1.9×' : '2.4×', 'class="m" text-anchor="middle"'); }).join('');
      q('.zooms')[0].innerHTML = zooms;
      g.set(cur, { x: 420, y: 350, transformOrigin: '0 0' });
      tl.from(q('.scr'), { y: 46, opacity: 0, duration: .9 }, 0).from(q('.deck'), { y: 30, opacity: 0, duration: .8 }, .15)
        .to(q('.head'), { x: 720, duration: D, ease: 'none', onUpdate: function () { var t = '00:' + pad(Math.floor(tl.time())); if (clock.textContent !== t) clock.textContent = t; } }, 0)
        .fromTo(q('.done'), { scaleX: 0, svgOrigin: '40 500' }, { scaleX: 1, duration: D, ease: 'none' }, 0)
        .to(q('.rec'), { opacity: .15, duration: .5, repeat: 19, yoyo: true, ease: 'steps(1)' }, 0)
        .to(cur, { x: 628, y: 106, duration: 1, ease: 'power3.inOut' }, .65);
      click(1.75, 628, 106); finder(1.75, 575, 128, 2.4);
      shoot(1.95, { s: 2.4, x: 560, y: 130 });
      tl.to(q('.ship'), { scale: .95, svgOrigin: '614 105', duration: .09 }, 1.75).to(q('.ship'), { scale: 1, duration: .4 }, 1.85)
        .set(q('.ship-a'), { opacity: 0 }, 1.95).set(q('.ship-d'), { opacity: 1 }, 1.95).set(q('.ship-b'), { fill: '#E5484D' }, 1.95);
      draw(tl, q('.tick'), 2.05, .4);
      tl.to(cur, { x: 526, y: 268, duration: 1.1, ease: 'power3.inOut' }, 3.1);
      shoot(3.35, { s: 1.9, x: 486, y: 290 }, 1.15);
      draw(tl, q('.graph'), 3.8, 1.5, 'power2.inOut');
      click(5.1, 526, 266);
      tl.fromTo(q('.tip'), { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .45 }, 5.15)
        .to(cur, { x: 470, y: 420, duration: 1.2, ease: 'power2.inOut' }, 6.3);
      shoot(6.75, { s: 1, x: 400, y: 234 }, 1.2);
      tl.to([q('.scr'), q('.deck')], { opacity: 0, duration: .45, ease: 'power2.in' }, D - .45);
      return tl;
    }
  };

  /* ============================================================ CF-05 coldframe */
  FILMS.coldframe = {
    label: 'Animation: a laptop sends twenty frames to twenty cloud machines. They render in parallel, every frame is checked, and the frames come back as one film of a bird in flight.',
    poster: 9.6,
    svg: function () {
      // One frame of the film: the bird crosses from left to right and beats its wings.
      function pic(i) {
        var x = 14 + i * 2.6, y = 34 - Math.sin(i / 19 * Math.PI) * 14, w = Math.cos(i / 5 * 2 * Math.PI);
        return '<circle cx="' + (84 - i * .7).toFixed(1) + '" cy="17" r="8" fill="#FFD27A"/><path d="M0 62V' + (50 - i * .2) + 'Q' + (30 - i) + ' ' + 40 + ' ' + (62 - i) + ' 50T108 ' + (44 + i * .3).toFixed(1) + 'V62Z" fill="#7FD6EE"/>' +
          '<g transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') scale(.42)"><path d="M12 26L-10 14-6 32Z" fill="#0E2A6B"/><ellipse cx="26" cy="24" rx="21" ry="13" fill="#1D5FD0"/><circle cx="45" cy="16" r="10" fill="#1D5FD0"/><path d="M54 13l13 4-13 4Z" fill="#FF8C00"/><circle cx="48" cy="14" r="2.4" fill="#fff"/><path transform="translate(26 20) scale(1 ' + w.toFixed(2) + ')" d="M12 0Q0-36-26-40-12-18-14 0Z" fill="#0E2A6B"/></g>';
      }
      this.pic = pic;
      return '<defs><clipPath id="cf-t"><rect width="108" height="62"/></clipPath></defs>' +
        '<g class="lap">' + rect(24, 398, 176, 112, '#fff', 'data-perch="edge"') + rect(33, 407, 158, 94, '#0E2A6B') + '<path d="M4 510H220L206 528H18Z" fill="#B8E9F6"/>' +
          text(44, 432, 12.5, '#7FD6EE', '$ coldframe', 'class="m"') + '<g class="l1">' + text(44, 454, 12.5, '#fff', '20 machines', 'class="m"') + '</g><g class="l2" opacity="0">' + text(44, 476, 12.5, '#FFD27A', 'film.mp4', 'class="m"') + '</g>' +
          '<g class="cold">' + times(3, function (i) { return line('M112 356v-24M' + 101.6 + ' 350l20.8-12M' + 101.6 + ' 338l20.8 12', '#B8E9F6', 3.4, 'class="flake" transform="translate(' + (i - 1) * 46 + ' ' + (i === 1 ? -10 : 8) + ')"'); }) + '</g></g>' +
        '<g class="sent">' + times(20, function () { return '<circle r="5" cx="112" cy="398" fill="#FFD27A" opacity="0"/>'; }) + '</g>' +
        '<g class="reel" opacity="0">' + rect(256, 356, 500, 62, '#0E2A6B') + times(20, function (i) { return rect(263 + i * 24.6, 361, 12, 5, '#3E6AE0') + rect(263 + i * 24.6, 408, 12, 5, '#3E6AE0'); }) + '</g>' +
        '<g class="tiles">' + times(20, function (i) { return '<g class="tile" transform="translate(' + (216 + (i % 5) * 116) + ' ' + (26 + Math.floor(i / 5) * 72) + ')"><g class="tin" clip-path="url(#cf-t)">' + rect(0, 0, 108, 62, '#3E6AE0') + rect(0, 0, 108, 62, '#B8E9F6', 'class="fill"') + '<g class="pic" opacity="0">' + rect(0, 0, 108, 62, '#fff') + pic(i) + '</g><g class="ok" opacity="0">' + rect(84, 40, 24, 22, '#0E2A6B') + line('M90 51l4 4 8-9', '#fff', 2.8, 'class="okp" ' + DRAW) + '</g></g></g>'; }) + '</g>' +
        rect(208, 18, 588, 5, '#FFD27A', 'class="scan" opacity="0"') +
        '<g class="player" opacity="0">' + rect(256, 44, 500, 288, '#fff', 'data-perch="edge"') + '<g transform="translate(264 52) scale(4.4815)"><g clip-path="url(#cf-t)">' + times(20, function (i) { return '<g class="fr" ' + (i ? 'opacity="0"' : '') + '>' + rect(0, 0, 108, 62, '#EAF7FC') + pic(i) + '</g>'; }) + '</g></g></g>' +
        '<g class="reel" opacity="0">' + rect(256, 350, 4, 74, '#FFD27A', 'class="ph"') + '</g>' +
        '<g class="cap-a">' + text(216, 344, 15, '#fff', 'Rendering 20 frames at once', 'class="m"') + '</g><g class="cap-b" opacity="0">' + text(256, 450, 15, '#fff', 'Every frame checked', 'class="m"') + '</g>';
    },
    play: function (q, g) {
      var tl = g.timeline(), tiles = q('.tile'), tin = q('.tin'), fills = q('.fill'), pics = q('.pic'), oks = q('.ok'), sent = q('.sent circle'), frames = q('.fr');
      var slow = [.9, 1.5, .7, 1.2, 1.7, 1.1, .8, 1.6, 1, 1.3, 1.4, .75, 1.75, .95, 1.15, .85, 1.45, 1.05, 1.6, .9];
      tl.from(q('.lap'), { y: 60, opacity: 0, duration: .9 }, 0)
        .from(tin, { scale: 0, transformOrigin: '50% 50%', duration: .6, stagger: { each: .025, grid: [4, 5], from: [0, 1] } }, .15)
        .from(q('.cap-a'), { opacity: 0, x: -16, duration: .6 }, .7)
        .from(q('.l1'), { opacity: 0, duration: .01 }, .8);
      Array.prototype.forEach.call(sent, function (c, i) {
        var x = 270 + (i % 5) * 116, y = 57 + Math.floor(i / 5) * 72, at = .95 + i * .035;
        tl.set(c, { opacity: 1 }, at).to(c, { attr: { cx: x }, duration: .55, ease: 'power1.in' }, at).to(c, { attr: { cy: y }, duration: .55, ease: 'power2.out' }, at).set(c, { opacity: 0 }, at + .55)
          .fromTo(fills[i], { scaleY: 0, transformOrigin: '50% 100%' }, { scaleY: 1, duration: slow[i], ease: 'power1.inOut' }, at + .55)
          .to(pics[i], { opacity: 1, duration: .15, ease: 'none' }, at + .5 + slow[i]);
      });
      tl.set(q('.scan'), { opacity: 1 }, 4).to(q('.scan'), { y: 292, duration: 1.1, ease: 'power1.inOut' }, 4)
        .to(q('.scan'), { opacity: 0, duration: .15 }, 5.05);
      Array.prototype.forEach.call(oks, function (o, i) { var at = 4.2 + Math.floor(i / 5) * .23 + (i % 5) * .03; tl.set(o, { opacity: 1 }, at).fromTo(q('.okp')[i], { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: .3 }, at); });
      // The frames travel to their place on the reel, in order.
      var at0 = 5.5;
      tl.to(q('.cap-a'), { opacity: 0, duration: .3 }, at0).fromTo(q('.reel'), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: .5 }, at0).to(oks, { opacity: 0, duration: .2 }, at0);
      Array.prototype.forEach.call(tin, function (t, i) {
        var ox = 216 + (i % 5) * 116, oy = 26 + Math.floor(i / 5) * 72, s = 24.2 / 108;
        tl.to(t, { x: 261 + i * 24.6 - ox, duration: .8, ease: 'power2.inOut' }, at0 + .1 + i * .03)
          .to(t, { y: 380 - oy, scale: s, transformOrigin: '0 0', duration: .8, ease: 'power3.in' }, at0 + .1 + i * .03);
      });
      tl.fromTo(q('.player'), { opacity: 0, scaleY: 0, svgOrigin: '506 332' }, { opacity: 1, scaleY: 1, duration: .6 }, 6.95)
        .fromTo(q('.cap-b'), { opacity: 0, x: -16 }, { opacity: 1, x: 0, duration: .5 }, 7.1).set(q('.l2'), { opacity: 1 }, 7.2)
        .to(q('.flake'), { rotation: 60, transformOrigin: '50% 50%', duration: 11, ease: 'none' }, 0);
      var film = { f: 0 }, last = 0;
      tl.to(film, { f: 59.99, duration: 5, ease: 'none', onUpdate: function () { var n = Math.floor(film.f) % 20; if (n === last) return; frames[last].setAttribute('opacity', 0); frames[n].setAttribute('opacity', 1); last = n; } }, 7.3);
      for (var k = 0; k < 3; k++) tl.fromTo(q('.ph'), { x: 0 }, { x: 496, duration: 5 / 3, ease: 'none', immediateRender: false }, 7.3 + k * 5 / 3);
      tl.to([q('.player'), q('.reel'), q('.cap-b'), q('.tiles'), q('.lap')], { opacity: 0, duration: .5, ease: 'power2.in' }, 12.3);
      return tl;
    }
  };

  /* ================================================================== mounting */
  var START = .95; // a waiting film shows its first full picture, so an arriving page is never empty
  function mount(gsap, opts) {
    var reduce = opts.reduce, films = [], paused = false;
    Object.keys(FILMS).forEach(function (id) {
      var band = document.getElementById(id), plate = band && band.querySelector('.plate'), F = FILMS[id];
      if (!plate) return;
      var stage = document.createElement('div');
      stage.className = 'film film-' + id;
      stage.setAttribute('role', 'img'); stage.setAttribute('aria-label', F.label);
      stage.innerHTML = '<div class="film-art asleep"><svg xmlns="' + NS + '" viewBox="0 0 800 600" aria-hidden="true">' + F.svg() + '</svg></div>';
      plate.insertBefore(stage, plate.firstChild);
      plate.classList.add('has-film'); plate.removeAttribute('data-perch');
      var img = plate.querySelector('img'); if (img) img.remove();
      var q = function (s) { return stage.querySelectorAll(s); };
      var film = { id: id, band: band, stage: stage, on: false, tl: null, F: F };
      film.build = function () {
        if (film.tl) return;
        film.tl = F.play(q, gsap).pause(0);
        if (reduce) film.tl.time(F.poster); else film.tl.repeat(-1).repeatDelay(.35);
        film.total = film.tl.duration() + .35;
        if (!reduce) film.tl.time(START);
      };
      film.art = stage.firstChild;
      // An unseen film sleeps: the browser keeps its place on the page but does not style, lay out or paint it.
      film.wake = function (on) { if (film.awake !== on) { film.awake = on; film.art.classList.toggle('asleep', !on); } };
      films.push(film);
    });
    function sync(film) {
      var run = film.on && !film.frozen && !paused && !reduce && !document.hidden;
      if (!film.tl && (film.on || reduce)) film.build();
      film.run = run;
      if (film.tl) film.tl.paused(!run || window.__lite);
    }
    // On a slow computer films are stepped by hand, 24 pictures a second like any other film.
    var clock = 0;
    gsap.ticker.add(function (t, dt) {
      if (!window.__lite || (clock += dt) < 41) return;
      var step = Math.min(clock, 120) / 1000; clock = 0;
      films.forEach(function (f) { if (f.run && f.tl) { f.at = ((f.at === undefined ? f.tl.time() : f.at) + step) % f.total; f.tl.time(Math.min(f.at, f.tl.duration())); } });
    });
    if (reduce) films.forEach(function (f) { f.build(); f.wake(true); });
    else {
      // Built on first sight. An off-screen film rewinds, so you always meet it from the start.
      films.forEach(function (film) {
        new IntersectionObserver(function (e) {
          film.seen = e[0].isIntersecting; film.on = film.seen && !film.held;
          sync(film);
          if (!film.seen && film.tl) { film.tl.time(START); film.at = START; }
        }, { threshold: .12 }).observe(film.stage);
        new IntersectionObserver(function (e) { film.close = e[0].isIntersecting; if (!film.turned) film.wake(film.close); }, { rootMargin: '40% 0px' }).observe(film.stage);
      });
      document.addEventListener('visibilitychange', function () { films.forEach(sync); });
      // Timelines are built one at a time in quiet moments, so no page turn has to wait for one.
      var idle = window.requestIdleCallback || function (f) { return setTimeout(f, 200); };
      var queue = films.slice(), next = function () { var f = queue.shift(); if (!f) return; f.build(); idle(next, { timeout: 1500 }); };
      setTimeout(function () { idle(next, { timeout: 1500 }); }, 3000);
    }
    return {
      // Page turns hold a film back until its page has arrived.
      hold: function (id) { films.forEach(function (f) { if (f.id === id && !f.held) { f.held = true; f.on = false; sync(f); if (f.tl) { f.tl.time(START); f.at = START; } } }); },
      release: function (id) { films.forEach(function (f) { if (f.id === id && f.held) { f.held = false; f.on = !!f.seen; sync(f); } }); },
      // Page turns know best which film is about to be seen; null hands the decision back to scrolling.
      wake: function (id, on) { films.forEach(function (f) { if (f.id === id) { f.turned = on !== null; f.wake(on === null ? !!f.close : on); } }); },
      freeze: function (id, on) { films.forEach(function (f) { if (f.id === id) { f.frozen = on; sync(f); } }); },
      resync: function () { films.forEach(sync); },
      pause: function (on) { paused = on; films.forEach(sync); },
      list: films
    };
  }

  window.Films = { mount: mount, FILMS: FILMS };
})();
