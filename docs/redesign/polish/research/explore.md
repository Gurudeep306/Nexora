# Research: Explore (lane C2, 2026-12-18)

The owner: "lots of options are not at all visible … we are unable to reach
them." Explore lists every feature (`pages/explore/features.ts`); it was a
plain list of grey rows.

## What the sources say

| Source | Finding | Link |
|---|---|---|
| Nielsen Norman Group | Findability (looking for a known thing) and discoverability (coming across a new one) are different jobs; a page must serve both | [Findability vs. Discoverability](https://www.nngroup.com/videos/findability-vs-discoverability/) |
| Baymard (app research) | Many people search, but about a third prefer to browse categories; the way into categories must be plainly labelled, or people fall back to a search too narrow for them | [Mobile app UX](https://baymard.com/blog/mobile-app-ux-trends) |
| Primer (GitHub) | A discovery area sits apart from where the feature lives and clicks straight through to it | [Feature onboarding](https://primer.style/ui-patterns/feature-onboarding) |
| Frill, Eleken | Feature lists and dashboards decide adoption; discovery works best grouped by what people are doing | [Frill](https://frill.co/blog/posts/feature-discovery), [Eleken](https://www.eleken.co/blog-posts/feature-discovery) |
| shadcn blocks (Command Menu Spotlight, quick-filter combobox) | Category tabs or chips beside a search; matches highlighted | [Spotlight](https://www.shadcn.io/blocks/command-menu-spotlight), [quick filters](https://www.shadcn.io/examples/combobox-with-quick-filters) |
| Raycast | Each category's tiles in their own colour, chrome neutral | [Raycast notes](https://design.hagicode.com/designs/raycast/DESIGN.md) |

## What we built

- **Search** stays first (`/` focuses it; matches names, lines, places, tags
  and Hinglish synonyms; matched words marked).
- **Category chips** under it (Baymard's labelled way into categories): All
  plus one chip per group, each with its colour dot and count; `?in=gate`
  keeps the choice in the address. They scroll sideways on a phone, never the
  page.
- **Most used** as six large cards.
- **Every group** as a grid of cards in its area colour (Learn blue, Practice
  jade, GATE amber, Together violet, AI and voice cyan, Make it yours orange):
  icon tile, name, one line, where it lives, and "New" for 30 days. The
  whole card is the link; account-only features say "Sign in to use it".
- One column on phones, two on tablets, three on desktop; descriptions cut at
  three lines on phones.
