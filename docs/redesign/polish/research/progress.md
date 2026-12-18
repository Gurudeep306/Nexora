# Research: progress, analytics, milestones and saved (lane P-B, pull request 3)

The pages: `/analytics` (`pages/ink/AnalyticsInk.tsx`), `/milestones` and
`/achievements` (`pages/ink/MilestonesInk.tsx`), `/saved`
(`pages/saved/SavedPageInk.tsx`). The owner's ask: no more one-line grey
empty pages; layouts that use the width, real charts, illustrated empty states
with a clear first step, visible filters.

## Where it stands (measured before this change)

| Page | At 1440 px | At 360 px |
|---|---|---|
| Analytics | A 720 px column in a 1440 window; one bar chart, two tables, a grey line at the end | Fits, but long tables |
| Milestones | One list per group: a red dot, the name, the date, "100% of members"; Next is a list of names with "3 / 5" | Fits |
| Saved, empty | One grey line, "Nothing saved yet", nothing to click | Same |

## Products studied (12)

| Product | What it does well | What we take |
|---|---|---|
| LeetCode progress page | Solved ring by difficulty, submissions by language, skills by topic (fundamental, intermediate, advanced) with counts | Language bars, difficulty chart, topics as bars |
| Codeforces (problemset stats, Carrot / cf-stats) | Verdict distribution (WA, TLE, RE…) and problem ratings solved | "Where your attempts go": verdict bars with words and counts |
| GitHub Insights | Cards on a grid with a title, the number and a chart | Card grid at the dashboard width (1280) |
| Strava training log | Time of day and week patterns | "When you solve": submissions by hour of day, India time |
| Duolingo | Achievements as a shelf of badges, next ones with a progress bar | Next milestones as cards with a progress bar and "3 more to go" |
| Apple Fitness awards | Earned awards in a grid, the date under each; locked ones greyed | Earned as a grid of badge cards; the rest dimmed in All |
| Khan Academy mastery | Progress per skill with clear words (Familiar, Proficient, Mastered) | Topic strength in words beside each bar |
| Brilliant | Calm learning stats, encouraging copy | Kind, plain sentences |
| Coursera / edX progress | Next step always visible | Each empty state has one first step button |
| Notion / Linear empty states | A small drawing, a title, one sentence and one button | The illustrated empty state |
| Raindrop.io / Pocket | Saved items by kind with filters always shown | Saved: the kinds as visible filter chips even when empty, with what each holds |
| Stripe Dashboard | KPI with change in words | KPI cards with "Up 4 on the 4 weeks before" |

## Open source used (licences checked)

| Source | Licence | Used for |
|---|---|---|
| [Recharts](https://github.com/recharts/recharts) 3 | MIT | Bar charts (weekly, difficulty, hours) |
| [shadcn/ui charts](https://ui.shadcn.com/charts) | MIT | Bar chart styling: hairline grid, rounded bars, no axis lines; our `ChartFrame` |
| [Tremor BarList](https://github.com/tremorlabs/tremor) | Apache-2.0 | The horizontal "bar list" for topics, verdicts and languages (name, bar, value) |
| [Primer Blankslate](https://primer.style/product/ui-patterns/empty-states/) | MIT | Empty state anatomy: visual, heading, one sentence, primary action, secondary link |
| [Lucide](https://github.com/lucide-icons/lucide) | ISC | Glyphs inside the illustrations |
| [unDraw](https://undraw.co/license) | Own licence (free, no attribution) | Looked at and not used: people-heavy, colour-filled art reads cartoonish against the Ink look, and its licence forbids redistributing the set. Our drawings are made in code from the site's own shapes and tokens |

## What we build

1. **Analytics at the dashboard width.** Period switch kept. Four KPI cards
   (solved with the change, accuracy of judged runs, active days, attempts
   per solve). Weekly solves (wide) beside **Where your attempts go**
   (accepted, wrong answer, time limit, runtime error, compile error,
   others). **Topics** as a bar list with accuracy in words, beside
   **Languages**. **By difficulty** as a bar chart beside **When you
   solve** (accepted runs by hour, India time). Every chart keeps its table.
   The server adds `byVerdict`, `byLanguage` and `byHour` to the summary
   (same rows it already reads, one more column).
2. **Milestones.** Next: cards with a progress bar, "3 more to go" and the
   rarity. Earned: a grid of badge cards (a medal mark, the name, the date,
   rarity). All: grouped rows, earned ones marked, the rest dimmed with
   their progress.
3. **Saved.** An illustrated empty state with three first steps (a
   problem, a GATE question, a lesson), and the kinds shown as filters with
   what each will hold.
4. **The illustrated empty state** (`components/page/Illustrated.tsx`):
   small drawings in code (surfaces, a link-colour accent, Lucide glyphs),
   light and dark, still under reduced motion, hidden from screen readers.

Every number comes from the member's own rows; nothing invented.

## Built on the shared kit (lane C2, #581)

The KPI cards are the kit's `StatCard` with its area tile; bars, charts, the
milestone bars and the illustrations take the page's area colour
(`--area-solid`, Progress orange; Saved pink), so these pages match the rest
of the site. The profile's level ring and bars follow the same rule.
