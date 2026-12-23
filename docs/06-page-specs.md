# 06 Page specs (plus components, assets, content)

> Updated 2026-12-23 (ADR-46 to ADR-49): films replace the plates when scripts run, bands turn like pages on wide screens, and the footer is a sunset followed by the roost at night. Where this file and the log differ, the log wins.

> Brought back in line with the built site on 2026-10-03 (ADR-36 to ADR-39). Where this file and the decision log differ, the log wins.

## / (index.html)

Seven full pages on desktop: the hero, five project spreads and the roost. Every section is at least `100svh` and sits on the same 12-column grid (1440px, 24px gutter, 32px side padding; 16px under 700px).

0. **Nav** (floating, fixed): wren mark and name, jump links to the five bands (the one on screen is underlined; only All projects remains at 960px and under), GitHub. Solid paper with a hairline, no shadow. As wide as the page grid. Hides on the way down, returns on the way up.
1. **Hero**. The introduction and controls share a left edge. The tree stands to the right with its roots at 70% of the page width. On narrow screens the tree moves below the copy, except on short landscape screens at least 700px wide. The valley, wildflowers and grass span the page.
   - h1 reads “I’m Saqlain Abbas.” / “I build *software.*”
   - The description reads “Small, open-source apps for everyday tasks.”
   - Buttons: "See the tools" (to #catalogue), "Invite a bird" (adds a bird from the birdhouse; at ten it reads "The flock is full").
   - Scene: the tree (click or Enter: one bird plus a leaf shower), a rabbit left of the trunk, a black and a yellow chick right of it, full-width grass on dark soil.
2. **Catalogue** (#catalogue): five bands, one full page each, in the project's own colours (docs/03). The soil under the grass is the first band's colour, so the tree stands on the catalogue. Each band is a spread:
   - Header row with a hairline under it: accent square, code, kind, and "01/05" at the right.
   - Copy (4 columns): the lockup (an unboxed logo mark optically cropped to the capitals' height, on the name's baseline), one description, the Visit button.
   - Plate (7 columns): the share image mounted in the band's text colour with a caption strip (the site address and an out-arrow). The plate links to the project (not a tab stop; the name and Visit are).
   - Footer row with a hairline over it: platforms and licence at the left, "Next · [project]" at the right (the last one goes to the shelf).
   - Copy and plate swap sides on even bands. 960px and under: one column, plate under the copy, still at least one screen tall.
   - SF-01 Snipflag: "Turn screenshots into Linear issues. Snip anything on screen, mark it up, pixelate private bits, and send it straight to Linear." · "Windows · macOS · Linux · MIT"
   - PL-02 Paperling: "A calm Markdown editor with live preview, math, diagrams and optional AI. Open a file and start writing." · "Desktop · Android · Apache-2.0"
   - PW-03 Paperwren: "Open PDF, Word, Excel and PowerPoint in a blink. No account, no ads, no internet access, no permissions." · "Android · Windows · macOS · Linux · MIT"
   - VM-04 Vuoom: "Record polished demos with automatic zoom, quick edits, offline captions and GIF or MP4 export. No watermark." · "Windows · macOS · Apache-2.0"
   - CF-05 coldframe: "Render Remotion videos on free GitHub machines instead of your laptop. One setup command, parallel renders, every frame checked." · "GitHub Actions · MIT"
3. **The shelf** (#all, on paper): "Selected · N projects" / "The whole shelf." / "The best and newest of what I make, sorted by kind. The rest live on GitHub." A short pick (about fourteen) chosen by stars and recent work, featured five included, grouped by kind (Desktop apps, Android apps, Developer tools, On the web), most-starred first. Birds perch on the heading letters, the project names and the ink rule over each group label. Group label in columns 1-3 over an ink rule; rows in 4-12, each name, one short line, platforms, out-arrow, on a hairline. No images, no cards. 960px and under: label above its list. Groups rise in with the row reveal. Nav link: "All projects".
4. **The evening roost** (#roost, footer, one full page): "The evening roost" / "A place to land." / "Ten little nests. A little hello for you." Ten nests in two rows of five spell HELLO THERE as birds land. A status line, an Invite button, then on the page grid: name and "Small tools. Built in public.", GitHub, LinkedIn, Back to the tree.

## /404.html
Same paper, ink, stone and typefaces (Instrument Serif headline, Bricolage text, mono labels); one bird on a twig with a "?" bubble; links to all five; the case-fixing redirect stays.

## States
No JS or CDN failure: everything visible and static (boot safety net at 2.5s). Image failure: alt text, the band still works. Ten birds: Invite is disabled and says the flock is full. Reduced motion: no smooth scroll, no reveals, animals posed, a chick click shows a still heart, birds are placed rather than flown.

## Components
- Primary button: ink background, paper text, 0 radius, 48px tall, mono 12px uppercase. Hover background --teal. Focus-visible 2px outline in the current colour, 3px offset. Active scale .97. Disabled: stone outline and text.
- Ghost button: 1.5px inset ink, transparent; hover fills ink.
- Visit button (in a band): --fg background, --bg text, a drawn arrow that nudges on hover.
- Plate: --fg mount, 10px (8px on small screens), caption strip 40px with the address in lowercase mono and an out-arrow in --bg.
- Arrows: one drawn SVG family (2px round stroke) for every arrow on the page. No font glyphs for arrows or music notes.
- Logo mark: transparent SVG directly on the band, with a contrasting foreground and selected brand details. Tightly cropped square viewBoxes keep all five marks consistent without background tiles.
- Bird rig: tail, body, belly, folded wing, flight wings (near and far), crest, beak, eye, legs.
- Chick rig: shadow, two legs, tail, body, belly, wing, head (tuft, cheek, eye, two-part beak), heart.
- Bubble: card-coloured shape, 2.5px ink stroke, tail toward the beak; symbol drawn in the speaker's accent.

## Assets
- Five share images, copied from each project site and converted to 960×504 WebP (q80), with alt text naming the product.
- Five project logos inlined as SVG (aria-hidden beside the linked name).
- Wren rig redrawn from the Paperwren favicon geometry. Tree, leaves, animals, nests, symbols and arrows drawn for this site. The background hills live in `assets/img/valley.svg`. The three typefaces are served locally on the home page, with licenses in `assets/fonts`. Grain: SVG turbulence data URI.
