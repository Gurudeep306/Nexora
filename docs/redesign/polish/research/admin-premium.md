# Admin, second pass: what the best consoles do, and what we took

Owner's ask, 2026-12-21: redesign the clumsy parts of Admin, make it look more
advanced, no needless waiting, and add useful premium features. Earlier notes:
`admin.md`, `admin-console.md`.

## Sources

| Source | What it does | What we took |
|---|---|---|
| [Stripe: home charts](https://support.stripe.com/questions/dashboard-home-charts-overview) | A date range and a comparison range over every chart | 7, 30 or 90 days, always against the same number of days before |
| [Stripe's design, taken apart (925 Studios)](https://www.925studios.co/blog/stripe-dashboard-design-breakdown) | Few numbers, each with its comparison under it; colour only for state; empty states that say what to do | Four numbers that are also the chart's tabs; amber only when something needs you |
| [Sentry: issue states and triage](https://docs.sentry.io/product/issues/states-triage/) | One issue per failure; resolved, ignored, and "regressed" when it returns | Device errors: Open, Fixed, Ignored; a fixed one that is reported again shows "Came back" |
| [PostHog: retention](https://posthog.com/docs/product-analytics/retention.md) | A grid of weekly groups, darker for more people back | "Do new members come back?", one hue, only full weeks |

No code was copied: the chart is about 100 lines of our own SVG, and every
control is the site's kit (Base UI, shadcn/ui; MIT). Recharts and the number
animation left the dashboard.

## What was wrong

- All of Admin was one 413 KB script and 117 KB of styles, loaded before the
  first section showed.
- Three page widths, so the title jumped between sections; tables lay bare on
  the page next to cards; two Find buttons; the sidebar cut off its last group
  on a 900 px screen.
- Site map opened with every part unfolded: 12,927 px tall, 21,691 on a phone.
- Device errors, the thing most needed when something breaks, sat last in
  Server health, and counted only the newest 100 reports.
- "AI tokens in 7 days" showed the all-time sum. Broken-link reports were
  stored but shown nowhere.
- A member opened in the old look: grey pills, outlined boxes, gradient rings.

## Decisions

- **Each section is its own file.** The page itself is 33 KB. Hovering a
  sidebar item fetches its section, so a click rarely waits.
- **Numbers are shared and short-lived.** The overview is kept for a minute,
  retention for ten, the bell for thirty seconds, across all staff, so a
  dashboard left open costs the database almost nothing.
- **Retention shows only weeks that are over for the whole group.** A half
  week would read as people leaving. Nobody joined is a blank, not 0%.
- **Straight lines between days.** A curve draws values nobody counted.
- **The database warning waits an hour after a restart**: a month projected
  from two minutes means nothing.
- **Saved views stay on the device.** They are a personal habit, not a site
  setting, and need no table.
