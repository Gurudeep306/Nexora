# Research: zoom in the lesson reader, and the sidebar's edge strip

Lane P-A, pull request 1 of the premium polish (`PROMPTS.md`). Two jobs:

1. **Notes zoom.** Every figure, diagram, picture, table, code block and
   display equation in a lesson opens large: a lightbox with pinch zoom, pan,
   + − 0 and Esc; wide maths scrolls by keyboard; the browser's own zoom is
   never blocked.
2. **The overlap.** On desktop the hidden sidebar's 8 px hover strip at the
   left edge of the screen opened the floating sidebar over the reader's own
   lesson list.

## What leading products do

| Product | What happens | What we take |
|---|---|---|
| **Wikipedia Media Viewer** (MediaWiki) | Tap a picture: full-screen viewer, caption under it, Esc closes; "Enlarge" was used 12× more than true full screen; zoom was the most asked-for addition (21 % of requests). | Open in a page-sized viewer, not the browser's full-screen mode; keep the caption; zoom is the core, not an extra. |
| **Medium** | Click a picture: it grows in place over a dimmed page; click or scroll closes. The open-source `medium-zoom` copies it. | The instant "click a picture to enlarge" for pictures. |
| **Notion** | Click an image block: a full view with its caption (described by Obsidian and Joplin users asking for the same). | Pictures open on a click; captions travel with them. |
| **Apple Books** | Double-tap a picture to enlarge; tables in "web view" pan and zoom; authors can mark an object "Goes full-screen". | Double-tap zooms; tables are first-class zoom targets, not only pictures. |
| **Kindle (Enhanced Typesetting)** | Tap a table: a "table viewer" opens at full-size text with pan and zoom; pictures have a magnifier, then pinch. | A table opens at a **readable** size and pans — never shrunk to fit a phone. |
| **GitHub** | Code blocks scroll sideways; the copy button sits in the block's top corner and shows on hover. | The block's action sits in its top corner, quiet until hover (always shown on touch). |
| **Obsidian** (Fullscreen Image, Click Image to Zoom) | Click: full screen; wheel, pinch and buttons zoom; + − 0 and Esc. | The exact key set: + − 0, arrows, Esc. |
| **Docusaurus** | No built-in zoom (open request); sites add `medium-zoom` through a plugin. | Proof that docs readers expect it; the plugin is the common fix. |
| **PhotoSwipe** (its history module, used by many news and shop sites) | The phone's Back gesture closes the viewer instead of leaving the page. | Back closes the viewer (Indian students mostly read on Android phones). |
| **Furo / Sphinx docs** | A copy button fixed to a scrolling code block covers the end of long lines. | Our button lives in a layer over the column, not inside the scroller, so it never drifts or hides text while scrolled. |
| **GitLab** (navigation redesign) | Removed the 6 px hover "hot spot" at the screen edge that opened the sidebar; it opens from a button. | Readers keep the left edge; the sidebar opens from the top bar's button or ⌘\\. |
| **ServiceTitan Anvil "peek"** | Peek panels open only from an explicit trigger, never from the pointer passing by. | Same rule for the reader's edge. |

## Open-source code looked at

| Source | Licence | Notes | Verdict |
|---|---|---|---|
| [d3-zoom](https://github.com/d3/d3-zoom) | ISC | Wheel, drag, pinch, double-click/tap; programmatic transforms; already in our bundle under React Flow (`@xyflow/react`). | **Used** — no new download, proven on maps and graphs. |
| [react-zoom-pan-pinch](https://github.com/ajuhos/react-zoom-pan-pinch) | MIT | Good React API; about 1M weekly downloads. | Close second; a new dependency for what d3-zoom already does. |
| [yet-another-react-lightbox](https://yet-another-react-lightbox.com/plugins/zoom) zoom plugin | MIT | Pinch, double-tap, wheel, + − keys, arrows pan. | **Key map and toolbar order taken** from it. |
| [PhotoSwipe](https://photoswipe.com/) | MIT | Back closes; tap targets; image focus. | **Back-to-close taken.** |
| [medium-zoom](https://github.com/francoischalifour/medium-zoom) | MIT | Pictures only; no pan or keys. | Pattern taken for pictures (click to open). |
| [ramka](https://github.com/arturbien/ramka) | MIT | Accessible lightbox: focus trap, return focus, Ctrl+scroll. | Focus rules taken (done by Base UI's Dialog). |
| [frontendsupply/lightbox](https://github.com/frontendsupply/lightbox) | MIT | Base UI Dialog + Motion lightbox. | **Same base as ours** (Base UI Dialog). |
| [Base UI Dialog](https://base-ui.com/react/components/dialog) | MIT | Focus trap, Esc, `initialFocus`, `finalFocus`. | **Used** for the viewer shell. |
| [react-svg-pan-zoom](https://github.com/chrvadala/react-svg-pan-zoom) | MIT | SVG only. | Not needed: we zoom the whole block. |

## Articles and rules

- NN/g, [Overuse of overlays](https://www.nngroup.com/articles/overuse-of-overlays/):
  an overlay needs a visible close and must be worth the interruption — ours
  opens only when asked and has a labelled Close.
- Baymard, [mobile image gestures](https://baymard.com/research-articles/mobile-image-gestures):
  people try pinch and double-tap first; deep zoom matters — both work, up to 8×.
- WCAG 2.5.1 and 2.5.7 (pointer gestures, dragging): every gesture has a
  one-pointer, no-drag twin — the toolbar's − / size / + / Fit / Close and
  the arrow keys (raised in [findable-ui #1130](https://github.com/DataBiosphere/findable-ui/issues/1130)).
- axe [scrollable-region-focusable](https://dequeuniversity.com/rules/axe/4.11/scrollable-region-focusable)
  and the [W3C ACT rule](https://www.w3.org/WAI/standards-guidelines/act/rules/0ssw9k/):
  a sideways-scrolling region must be reachable by keyboard — tables, code
  and display maths already are; inline equations wider than their line now
  become such boxes too.
- web.dev, [meta viewport](https://web.dev/meta-viewport) and Adrian
  Roselli, [Don't disable zoom](https://adrianroselli.com/2015/10/dont-disable-zoom.html):
  never `user-scalable=no` or a low `maximum-scale`; only the viewer's own
  stage takes over touch gestures (`touch-action: none`), tested.
- Wikipedia [Media Viewer research](https://www.mediawiki.org/wiki/Multimedia/Media_Viewer/Research_2014)
  and [T429434](https://phabricator.wikimedia.org/T429434): don't upscale a
  small photo past its pixels.
- GitLab [#390773](https://gitlab.com/gitlab-org/gitlab/-/issues/390773),
  [#402488](https://gitlab.com/gitlab-org/gitlab/-/issues/402488): hover
  hot spots at a screen edge open things by accident.

## What we built, and why

- **One layer, no changes to lesson markup.** `ZoomLayer` (in the reader
  frame) finds the blocks, puts one quiet button at each block's top corner
  (a captioned notes table: on its caption line, clear of the cells), shows
  it on hover or focus and always on touch. Changing the lessons' own
  markup would break the reader's spacing rules and the notes renderer.
- **Keyboard:** the blocks are already focus stops (they scroll sideways), so
  Enter on a focused block opens it, the button shows "Enter", and the block
  is described "Press Enter to enlarge". Focus returns to the block on close.
- **The viewer** (`ZoomViewer`, loaded only on first open): the whole screen,
  a top bar with the caption and − / size / + / Fit / Close, d3-zoom for
  wheel, pinch, drag and double-tap, keys + − 0 and arrows (Shift: further),
  Esc and Back close. The copy keeps the reader's classes, so it looks as on
  the page, in light and dark.
- **Readable first** (beyond the references): a table is laid out as wide
  as the screen allows (fewer wrapped cells than in the column); text never
  opens below 75 % — if it does not fit, it opens readable at its top-left
  corner and is moved by hand (Kindle's table viewer); pictures open whole,
  never past their own pixels; small equations grow up to 2.5× on a big
  screen.
- **Animations are left out**: they already have their own full screen (F)
  and must stay live.
- **Wide inline maths** no longer pushes a phone page sideways: an equation
  wider than its line becomes a small sideways-scrolling box reachable by
  keyboard. (A lesson scrolled 67 px sideways at 360 px before.)
- **The edge strip** is gone on reading pages (notes, DSA and language
  lessons, Engineering lessons): those pages keep their own lesson list on
  the left. The sidebar still opens from the top bar's button and ⌘\\. Solve
  keeps the strip.

## For our students

- Phone-first: pinch, double-tap and the Back gesture all work; the hint
  under the viewer changes to touch words on touch screens.
- Slow networks: the viewer's code (and d3-zoom) is fetched only when someone
  opens a block; a lesson that is only read downloads nothing more.
- GATE tables and derivations are the long, wide content students squint
  at — they are the main targets, not only pictures.
