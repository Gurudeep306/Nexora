# Research: the Admin console on phones and its desktop dashboard (lane P-B, pull request 2)

The pages: `/admin` and every `/admin?section=…` (`client/src/components/admin/console/ink/`).
The owner's ask: Admin reachable and usable on phones (a full section menu,
tables as cards, charts that fit) and a premium desktop dashboard (KPI
trends, real charts, quick actions, search).

## Where it stands (measured before this change, 360 px, every section)

| Section | At 360 px |
|---|---|
| Menu | A bottom bar (Dashboard, Users, Moderation, More) and the ☰ sheet with every section, grouped: reachable |
| Dashboard | Fits; the chart fits; but the stat strip shows "Code judged · last 30 days" with the all-time count (a real bug) and no trend |
| Users, Staff, Site map, AI models | Row lists that fit |
| Live | The three-service comparison is a 560 px table scrolling sideways inside 318 px |
| Code runners | A three-column table: the description squeezes into ~170 px and the status wraps word by word |
| Problem sources | A four-column table; status wraps ("Never / synced") |
| Server health, Audit, Moderation, Voice, Announcements, Authored, Settings | Fit |

## Products studied (12)

| Product | What it does well | What we take |
|---|---|---|
| Stripe Dashboard | KPI tiles with the value, the change against the last period in words and a sparkline; one chart with a metric switcher | KPI cards with a 30-day sparkline and "Up 4 on last week"; a metric switcher on the main chart |
| Vercel dashboard | Quiet cards, a usage meter per limit, "Observability" one click away | Budgets as meters (already there), quick links to health |
| Linear (workspace settings) | Grouped sidebar, ⌘K to any setting | Already there (Shadcn Admin layout); kept |
| Shopify admin app (iOS/Android) | On phones every table becomes a list of cards: the title, then two or three facts, then the action | Code runners and Problem sources become cards under 640 px |
| Supabase dashboard | Usage per service side by side; on phones the comparison becomes one card per service | Live's comparison becomes one card per service on phones |
| Cloudflare dashboard | Per-product analytics with a time range and sparklines | Sparklines on every KPI |
| Firebase console | "Needs attention" first | The "Needs you" line stays first |
| PostHog | Insights with a metric picker; quick actions on the home | Quick actions row |
| Plausible | One chart, metric tabs above it (visitors, pageviews…), numbers are the tabs | The KPI cards switch the chart (each card is a button for its metric) |
| GitHub org Insights | Simple counts with the period beside them | Period always written ("last 30 days", "this week") |
| Discord Server Insights | Growth and engagement, week over week | Week-over-week change on each card |
| Retool / Django admin | Search a record from the home | "Find a member" on the dashboard opens Users with the search filled |

## Open source used (licences checked)

| Source | Licence | Used for |
|---|---|---|
| [Shadcn Admin](https://github.com/satnaing/shadcn-admin) | MIT | The console layout (already the base); its dashboard's stat cards and "Recent" list |
| [shadcn/ui dashboard-01 block](https://ui.shadcn.com/blocks) "section cards" | MIT | KPI card shape: label, big value, trend line in words, footnote |
| [Tremor](https://github.com/tremorlabs/tremor) SparkAreaChart / KPI card | Apache-2.0 | The sparkline idea (an area with no axes, in the card's corner); drawn with Recharts we already ship |
| [Recharts](https://github.com/recharts/recharts) 3 | MIT | Sparklines and the main chart (already installed) |
| [NumberFlow](https://github.com/barvian/number-flow) | MIT | Numbers that change in place (already installed) |
| [Refine](https://github.com/refinedev/refine) and [React Admin](https://github.com/marmelab/react-admin) | MIT | `SimpleList` on small screens in place of `Datagrid`: the cards-on-phones rule |

Responsive tables: [CSS-Tricks, "Responsive data tables"](https://css-tricks.com/responsive-data-tables/)
and [Adrian Roselli, "A responsive accessible table"](https://adrianroselli.com/2017/11/a-responsive-accessible-table.html):
keep the real `<table>` for wide screens and screen readers; on narrow screens
re-flow rows as blocks without losing the header-to-cell link. For a
transposed comparison (services as columns) render one card per column.

## What we build

Phones:
1. Live: the comparison shows one card per service (Cloudflare, LiveKit,
   Direct) below 768 px; the table stays for wider screens.
2. Code runners and Problem sources: each row becomes a card below 640 px
   (name and note, then status, then the switch and menu on one line).

Desktop dashboard:
3. KPI cards: members, active today, code judged and GATE answers, each with
   its 30-day sparkline and the change against the week before in words. The
   numbers are true to their labels (the code judged and GATE answers counts
   are the sums of the 30-day series).
4. The main chart follows the card you pick (Plausible's pattern): each KPI
   card is a toggle button, the chart and its table switch with it.
5. Quick actions: Find a member (a search box that opens Users with the
   search filled), Review reports, Post an announcement, Server health.

Nothing invented: every number comes from `/api/admin/overview`,
`/api/admin/db-stats` and `/api/admin/vitals`.
