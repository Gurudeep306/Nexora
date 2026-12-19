# Research: problems, Solve and submissions (lane P-B, pull request 4)

The pages: `/problems` (`pages/problems/ProblemsInk.tsx`), `/solve/:id`
(`pages/SolvePage.tsx` drawn by `components/solve/ink/SolveInk.tsx`) and
`/submissions` (`pages/submissions/SubmissionsInk.tsx`). The owner's ask: the
Solve page with the best of LeetCode, Codeforces, AtCoder and HackerRank
(tags, editorial tabs, per-problem history, test panel, verdict details,
timer), visible filters, real charts.

## Where it stands (measured before this change)

| Page | What is there | What is missing |
|---|---|---|
| Problems | Search, a "Filter" button (status, difficulty, judge, topics in a popover), applied filters as chips, a table with status, id, title, topics, difficulty meter, "Pick one for me" | Nothing to filter by is visible until you open the popover; no picture of how far you are per difficulty |
| Solve | Statement tabs (Description, Notes, Submissions with this problem's runs), tags, difficulty, Run and Submit, tests panel (cases, add, generate), output, dry run, "how it runs", verdict strip with details | A timer; the full-screen arena still draws the old layout |
| Submissions | A table (verdict glyph, problem, verdict word, language, time, memory), search, a Filter popover, a drawer per run | Numbers at a glance; verdicts not coloured by meaning; filters hidden |
| All three | — | The difficulty bands disagreed: the list's meter says hard from 1900 (04 §2.1), the Problems summary counted hard from 1600 and the profile from 1800 |

## Products studied (11)

| Product | What it does well | What we take |
|---|---|---|
| LeetCode problem set | A row of topic chips above the list with counts; difficulty and status as visible dropdowns; a progress ring split by Easy/Medium/Hard | Visible chips for status, difficulty and the top topics, each with its count; a per-difficulty progress strip |
| LeetCode editor | A timer you start and pause beside Run and Submit; Description, Editorial, Solutions, Submissions tabs; verdict page with runtime and memory | The solve timer (start, pause, reset; kept per problem) |
| Codeforces problemset | Tags and a rating range always on the side; solved count per problem | Rating bands as chips |
| AtCoder Problems | Difficulty colours with words; a submissions table with verdict colour | Verdict colour, always with its word |
| HackerRank | Left sidebar with Status, Difficulty and Skills as checkboxes, always visible | Filters visible without a click |
| NeetCode | Progress per topic | The progress strip links to the filtered list |
| CodeChef practice | Difficulty slider and solved status | — (the chips cover it with fewer clicks) |
| CSES | Sections with "solved / total" | Counts beside every chip |
| Kattis | Clean submissions with verdict and CPU time | Run time and memory kept in the table |
| Codewars | Kata filters as chips | Chip style for filters |
| GitHub Issues | Filter bar with removable tokens and visible quick filters | Quick filters set the same tokens the popover sets, so both stay in step |

## Open source used (licences checked)

| Source | Licence | Used for |
|---|---|---|
| [shadcn/ui data table, "faceted filter" toolbar](https://ui.shadcn.com/examples/tasks) | MIT | Quick filters in a toolbar row with counts and a reset |
| [TanStack Table](https://github.com/TanStack/table) | MIT | Already the table under `components/sc/data-table` |
| [Recharts](https://github.com/recharts/recharts) | MIT | — (the stat cards use the kit's plain-SVG sparkline) |
| The kit's `StatCard` (`components/ink/premium.tsx`, lane C2) | ours | Submissions at a glance |
| [react-resizable-panels](https://github.com/bvaughn/react-resizable-panels) | MIT | Already the Solve panes |

## What we build

1. **One difficulty rule** (`src/difficulty.js`): easy < 1200, medium 1200–1899,
   hard ≥ 1900, used by the Problems summary and the profile, and tested
   against the client meter.
2. **Problems:** a progress strip (Easy, Medium, Hard: solved of total, a bar
   each, a link to that band) and a row of visible quick filters (status;
   difficulty bands; the eight most common topics with counts). They write the
   same address the Filter popover writes.
3. **Submissions:** four stat cards (runs, accepted share, most used
   language, this week) and verdict words coloured by meaning (accepted green,
   wrong answer red, limits amber), never colour alone.
4. **Solve:** a timer in the strip, LeetCode's pattern: start, pause, reset,
   kept per problem on this device, hidden on phones' bottom bar, still under
   reduced motion (it is text).
