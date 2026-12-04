# Art themes: how they work and how to add one

NexoraGuru has **Paper** (our own field journal, the built-in default) and
**art themes**. Each art theme is built on a real painting, print or textile
from a museum's open collection, never on drawn or AI-made pictures (owner's
choice, 2026-12). An art theme changes the whole site:

- **Colours**: page, cards, ink and accent, light and dark, fitted
  automatically to the contrast rules.
- **Type**: an interface font, a heading face and a reading face.
- **The painting** across the top of every page, and as the backdrop of the
  landing and sign-in pages.
- **A pattern** cut from the artwork, used on card caps, tab ribbons and the
  page-title ornament.
- **Shapes**: its own boxes, tabs, buttons and page titles.

Every theme dresses the same page kit, so every page works in all of them.

## The parts

| File | What it does |
|---|---|
| `client/src/theme/packs.ts` | `PACKS`: one entry per theme, plus the shape catalogues (`BOXES`, `TAB_STYLES`, `BUTTON_STYLES`, `HEADING_STYLES`) and `fitMode`, which turns a few colours into a full, checked palette |
| `client/public/theme-art/<id>/` | `hero.webp` (≤ 2000 px wide), `hero-sm.webp` (phones and theme cards), `pattern.webp` (a 640 px tile); optionally `herodark.webp` + `herodark-sm.webp` for dark mode |
| `client/src/theme/themeCss.ts` | Writes each theme's faces, corners and art variables (`--pack-hero`, `--pack-pattern`, …) into the generated sheet |
| `client/src/theme/packs.css` | The shared rules that draw every box, tab, button and heading style and the painting band. A theme needs none of its own |
| `client/src/components/look/ThemeArt.tsx` | The painting band (app layout, landing, sign-in) |
| `client/src/theme/look.ts` | Puts the theme's shapes on `<html>` as `data-box`, `data-tabs`, `data-buttons`, `data-heading`, and `data-art="on"` |

## Adding a theme

1. **Find the art.** Only open-licence works: The Met's Open Access
   (CC0, `metmuseum.org`, "Public Domain" on the object page) or Wikimedia
   Commons files marked public domain. Pick a picture with calm space on the
   left (titles sit there) and its strongest detail on the right.
2. **Make the pictures** in `client/public/theme-art/<id>/`: `hero.webp`
   (about 2000 px wide, quality ~64), `hero-sm.webp` (about 900 px) and
   `pattern.webp` (a 640 px square crop of a repeating part). Keep each file
   under 700 KB. A dark-mode band is optional (`herodark.webp`).
3. **Add one entry to `PACKS`** in `packs.ts`: `id`, `name`, `tagline`,
   `forWho`, `about`, `art` (paths, `heroPos`, `patternSize`, `credits` with
   title, artist, date, source link and licence), `light` and `dark` colours
   (`bg`, `surface`, `ink`, `accent`, optional status colours), `type`
   (`ui`, `display`, `read`) and `shape` (`radius`, `box`, `tabs`,
   `buttons`, `heading`). Pick colours from the artwork itself.
4. **Run the checks**:
   `node --test tests/theme-contrast.test.js` (contrast in both modes, every
   accent and ink, pictures on disk, credits, shapes and fonts),
   `cd client && npx tsc -b && npx vite build`.
5. **Look at it**: Home, Learn, GATE, Nexus, Settings and the sign-in page, in
   light, dark and at phone width, then run the site crawl.

That is all: the theme appears on the Appearance page, in the top-bar theme
menu and in **Admin → Site → Default theme**.

## A new box, tab, button or heading style

Add it to the catalogue in `packs.ts` and draw it once in `packs.css` under
`html[data-box='…']` (or `data-tabs`, `data-buttons`, `data-heading`). Every
theme can then use it. The theme test fails if a catalogue entry has no rule.

## The default theme (Admin → Site)

The admin picks the theme everyone sees until they choose their own. The
server writes it into the page (`src/site-index.js`, the
`<meta name="nx-default-style">` tag), so the very first paint, including the
landing and sign-in pages, already wears it. It is never saved as a visitor's
own choice, so when the admin changes it, everyone without a choice of their
own follows. "Reset" on the Appearance page goes back to it. A signed-in
account's saved theme always wins.

## Rules

- Real art only, with credits. Never AI-made or hand-drawn stand-ins.
- No glows, no gradient text, no rainbow bars (`docs/ui/premium.md`).
- The painting never sits under body text: it fades out on the left and at the
  bottom, is dimmed in dark mode, and is off on reading and solving pages and
  behind chats. Its slow drift stops for reduced motion.
