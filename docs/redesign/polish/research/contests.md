# Research: contests and the workshop (lane P-B, pull request 5)

The pages: `/contests` (`pages/contests/ContestsInk.tsx`), one hosted contest
`/contests/c/:code` (now `ContestInk.tsx`), its results
`/contests/:id/results` (`ResultsInk.tsx`), the builder `/contests/:id/edit`
and `/contests/new`, and `/workshop` with its editor. The owner's ask: the
best of LeetCode, Codeforces, AtCoder and HackerRank for contests (timer,
scoreboard), real numbers, illustrated empty states, no old look.

## Where it stands (measured before this change)

| Page | What is there | What is missing |
|---|---|---|
| Contests list | Upcoming judge contests by day with reminders, Past, Yours, Join with a code, New contest | Nothing about you: your rating, how many contests, your best place |
| One contest (`/contests/c/:code`) | Join (with password), a clock, questions, a marks list | Still the old look (mono state text, outlined buttons, an old "Tabs" bar); a missing contest showed a page with no heading (axe `page-has-heading-one`) |
| Results | A DOMjudge-style scoreboard (first solve, solved, wrong, pending, untried; penalty; freeze; friends; a breakdown per person) | The winners at a glance; how each problem went; solved cells all one ink colour |
| Workshop | Yours, Everyone's, Contests; problem checks after Polygon | A plain grey line when you have no problems or contests yet |

## Products studied (12)

| Product | What it does well | What we take |
|---|---|---|
| Codeforces contest page | Problems as A, B, C… with "solved by N" and your verdict beside each; a big countdown; standings one click away | Letter tiles, your state per problem in words and colour, a big clock |
| Codeforces standings | Penalty, per-problem cells with tries and minute, first to solve marked | Kept (ours already follows DOMjudge); first solve stays marked by shape and now colour |
| AtCoder contest top | Time left with a bar, the problem list with points, your rank | The clock card with a bar of the time gone |
| AtCoder standings and statistics | Per-problem "solved / tried" table | Problem stats: solved of everyone, tried, first to solve |
| LeetCode contest | Your rank and rating change after a contest; rating line | Your rating with its line on the contests list |
| HackerRank contests | Leaderboard with medals for the top 3 | The top three as cards with their place in words |
| Kaggle leaderboard | Medal colours per place, your row highlighted | Gold, silver, bronze accents, always with "First / Second / Third" |
| DOMjudge scoreboard | The five cell states by shape | Kept; shape first, colour second |
| Kattis | Contest page with time left and problems by letter | — |
| CodeChef | Division and rating with a graph on the contests page | Your record strip |
| Polygon (problem setting) | Problem checks: statement, samples, tests, limits, editorial | Already in the Workshop; the empty state now says so |
| Google Kick Start (archived) | A clear first step for newcomers | Illustrated empty states with one first step |

## Open source used (licences checked)

| Source | Licence | Used for |
|---|---|---|
| The kit's `StatCard`, sparkline and `AreaTile` (`components/ink/premium.tsx`, lane C2) | ours | The three numbers on a contest, your record on the contests list |
| `components/page/Illustrated.tsx` (lane P-B, pull request 3) | ours | Workshop empty states |
| [DOMjudge](https://github.com/DOMjudge/domjudge) scoreboard states | GPL-2.0 (ideas only, no code copied) | The cell states, already in `resultsLogic.ts` |
| [shadcn/ui](https://ui.shadcn.com) cards and tables | MIT | Card and table shapes through the kit |
| [Radix Colors](https://github.com/radix-ui/colors) | MIT | ok, warn, err through the tokens |

## What we build

1. **One contest page in Ink** (`ContestInk.tsx`, same data and actions): the
   facts line with a phase pill; one big clock (starts in, time left with a bar
   of the time gone, or how it ended); three numbers (questions with marks,
   people, your place); problems as cards with a letter tile, marks,
   difficulty, your state ("Solved in 12 min" green, "2 wrong tries" red) and
   Solve or Open; the GATE-style part as a card; the top eight of the
   standings plus your row, with "Full results". A missing contest has its
   heading and a way back.
2. **Results:** the top three as cards (First, Second, Third, with gold,
   silver and bronze edges) and per-problem stats (solved of everyone, tried,
   first to solve). Solved cells are green, first solve solid green with its
   notch; contrast checked in both modes.
3. **Contests list:** your record (rating with its line, contests, best place)
   from your profile's data.
4. **Workshop:** illustrated empty states with a first step (New problem, New
   contest).
5. **Old look deleted:** the old Contests, Workshop, builder, results and
   contest pages and their parts.
