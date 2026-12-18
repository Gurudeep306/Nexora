# Research: the premium design-system layer (lane C2, 2026-12-18)

The owner's brief: the site looks plain and flat; make it premium. This note
records what the best products do, what we took, and why. The code is
`client/src/styles/ink-premium.css`, `client/src/components/ink/areas.ts` and
`premium.tsx`; the parts are shown in `/kit?section=premium`.

## What the best products do

| Product or source | What it does | Link |
|---|---|---|
| Linear (2024–25 redesign) | Dark surfaces lift by luminance, not by dark shadows: white at 2–5% over the ground plus one hairline; near-black ground; Inter Variable with `cv01`/`ss03`; one accent; hierarchy from greys, not colours | [Frontend Design Basics case](https://frontenddesignbasics.vercel.app/docs/cases/linear-redesign), [uiscanner](https://uiscanner.com/blog/linear-design-language-explained), [Linear tokens](https://designmd.cc/benchmarks/linear) |
| Vercel Geist | A high-contrast, accessible scale; materials (surface levels) as named tokens; Geist Sans/Mono; tight display tracking | [Geist colours](https://vercel.com/design/color), [Geist materials](https://vercel.com/geist/material) |
| Material 3 | Tonal elevation: higher surfaces are lighter in dark; surface-container roles; components keep their elevation level | [M3 tone-based surfaces](https://material.io/blog/tone-based-surface-color-m3), [M2 dark theme](https://m2.material.io/design/color/dark-theme) |
| Atlassian | Always pair a raised surface with its shadow; light comes from the front, so higher looks lighter | [Atlassian elevation](https://atlassian.design/foundations/elevation) |
| Raycast | Neutral chrome; saturated colour only in category tiles and illustrations; icon tiles are rounded squares; tonal greys for lift | [Raycast design notes](https://design.hagicode.com/designs/raycast/DESIGN.md), [Raycast colours API](https://developers.raycast.com/api-reference/user-interface/colors), [A fresh look](https://www.raycast.com/blog/a-fresh-look-and-feel) |
| Radix Colors | 12-step scales: 3–5 component backgrounds, 9 the solid fill, 11–12 text that meets contrast on 1–2 | [Understanding the scale](https://www.radix-ui.com/colors/docs/palette-composition/understanding-the-scale), [Composing a palette](https://www.radix-ui.com/colors/docs/palette-composition/composing-a-palette) |
| Tremor (Apache-2.0) | KPI tiles built from Card + Metric + a small area chart | [@tremor/react](https://npmjs.com/package/@tremor/react) |
| shadcn/ui blocks, REUI, Shadcnblocks | The stat block: label, big number, tone-coded delta, sparkline; bento grids for home pages | [Stats grid](https://www.shadcnblocks.com/blocks/stats/grid), [REUI dashboard](https://reui.io/blocks/application/dashboard), [Bento](https://shadcnblocks.com/group/bento) |
| Magic UI, Origin UI | Animated and static shadcn-style parts (bento, number tickers) | [roundup](https://dev.to/vaibhavg/best-shadcn-ui-blocks-for-building-real-products-faster-4ll8) |
| Brilliant, Duolingo | Home is about resuming: the unfinished lesson gets the strongest card; a streak and a daily goal; course maps as paths | [Brilliant gamification](https://trophy.so/blog/brilliant-gamification-case-study), [home screens](https://screensdesign.com/articles/mobile-app-home-screen-design/), [Duolingo streak redesign](https://designfolio.substack.com/p/crazy-ux-redesign-duolingo) |
| Learning dashboards (LearnHouse, guides) | Welcome, Continue, then upcoming and progress; say what stands out in words before a chart | [LearnHouse design](https://www.learnhouse.app/design), [Justinmind e-learning](https://www.justinmind.com/ui-design/how-to-design-e-learning-platform) |
| Apple HIG, GitLab, navigation guides | Group the sidebar, short labels, a stable top, mark where you are; hidden navigation hurts findability | [Apple sidebars](https://developer.apple.com/design/human-interface-guidelines/sidebars.md), [GitLab sidebar](https://design.gitlab.com/usability/navigation-sidebar) |

## What we took, and why

1. **Colour per area** (Raycast's tiles + Radix's scales). Each part of the
   site has a hue: Learn blue, GATE amber, Practice jade, Community violet,
   Live ruby, Progress orange, Saved pink, Engineering cyan, Home and Staff
   indigo. A page reads `--area-tint` / `--area-solid` / `--area-text` (steps
   3 / 9 / 11). The chrome stays neutral; the colour marks where you are and
   what kind of thing a card is. In light, six step-11 values are a few
   percent darker than Radix so text reads at 4.5:1 on our grey card as well
   (checked for every area, both modes, by `tests/ink-premium.test.js`).
2. **Depth** (Linear, Material, Atlassian). Dark: a hairline ring of white at
   6%, a light top edge, a soft drop. Light: a hairline ring and a two-layer
   soft shadow. Hover raises a card (`--shadow-raise`).
3. **Type** (Linear's density, Geist's display). Small text never under 14
   px; page titles up to 44 px; a number size for stats.
4. **Empty states on a soft panel** with the glyph in the area's tile, a
   larger title and a readable sentence (73 pages use it, so all of them
   improve at once).
5. **Kit parts** the other lanes reuse: `AreaTile`, `StatCard` (number,
   change badge, sparkline: Tremor/shadcn stats), `Section` (title, line,
   action), `.pm-card` and `.pm-grid` (one column on phones, up to four).

## Beyond the references

- The area colour comes from the address, so a lesson, a GATE question or a
  contest is coloured the same everywhere it appears (Home, search, Explore).
- The sparkline is plain SVG (no chart library on the first load) and stays
  inside its box for any data, tested.
