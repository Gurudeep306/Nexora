# Admin console: research note (lane C2, 2026-12-18)

The owner asked for "a proper top tier upgrade of the admin system". Admin is
staff only: the server checks every request, and each section shows only to
staff who hold its permission. This round builds on lane B's work
(`admin.md`).

## Sources

| Source | What we took |
|---|---|
| [Dev.to, "The dashboard should show what needs attention, not everything"](https://dev.to/miran969/the-dashboard-should-show-what-needs-attention-not-everything-545p) | Lead with triage: what is fine, waiting or at risk, then the detail one click away. |
| [Domo, dashboard best practices 2026](https://www.domo.com/learn/article/dashboard-design-examples-best-practices) | Three to seven numbers above the fold; exceptions first. |
| [PatternFly dashboard guidelines](https://patternfly.org/patterns/dashboard/design-guidelines) | Status uses an icon as well as a colour; healthy states stay calm. |
| [AdminLTE, 25 dashboard examples 2026](https://adminlte.io/blog/25-best-dashboard-design-examples-for-2026-real-products-principles/) | Vercel's look: monochrome with a deliberate accent. Stripe's: dense, but every number explained. |
| Shadcn Admin (MIT) and shadcn/ui sidebar-07, already our layout | Grouped sidebar that folds to icons, ⌘K, breadcrumbs. |

## What changed

1. **A status board in place of one line.** Four cards: reports waiting,
   server errors today, signed in now, joined this week. Each one has an icon
   and a word ("All clear" or how to act), not colour alone. A card that
   needs you gets an amber edge, and each card opens its section. The heading
   says how many things need you.
2. **Key numbers in colour.** Each card has a tile in its own area colour and
   a plain-SVG sparkline (the kit's `Sparkline`) in place of the full-bleed
   chart, which showed as a stray curve when there was little data.
3. **Quick actions with tiles**, plus Site settings. An action shows only
   when that staff member can open its section (`can`).
4. **The sidebar matches the member sidebar.** Each group has a colour (People
   violet, Content blue, Site jade, AI cyan, System orange). Section glyphs
   sit on tiles. The open section is tinted, with the pen line at the edge
   ending in the stop. Counts show as pills.

All numbers come from the existing `/api/admin/overview`; nothing is made up.
Checked in dark and light at 1440 and on a 390 px phone with no sideways
scroll.
