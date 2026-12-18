# Research: Home (lane C2, 2026-12-18)

The owner: "lots of options are not at all visible in the home screen, and we
are unable to reach them." The old Ink Home was one calm column: a Continue
card, Today, a small activity grid, Pick up. Nothing on it led to GATE,
Practice, Live, Engineering or Community.

## What the best products do

| Product or source | What Home does | Link |
|---|---|---|
| Brilliant | A resume-first Home: the unfinished lesson gets the strongest card and a Continue action before anything else; a streak with freezes; courses as a path of units | [Brilliant gamification](https://trophy.so/blog/brilliant-gamification-case-study), [home screens](https://screensdesign.com/articles/mobile-app-home-screen-design/), [Brilliant UI breakdown](https://screensdesign.com/showcase/brilliant-learn-by-doing) |
| Duolingo | The streak is the habit engine; one lesson keeps it (that change alone raised 7-day streaks by over 40%) | [Duolingo streak redesign](https://designfolio.substack.com/p/crazy-ux-redesign-duolingo) |
| A Brilliant-style open app | "Today": review queue size, next lesson, streak and goal progress together | [brilliantApp Today screen](https://github.com/joeizang/brilliantApp/pull/54) |
| Learning dashboard guides | Welcome, then Continue, then upcoming and progress; exam platforms put the countdown and deadlines high | [Justinmind e-learning](https://www.justinmind.com/ui-design/how-to-design-e-learning-platform), [LearnHouse](https://www.learnhouse.app/design) |
| GitHub, LeetCode profiles | A year of activity as a coloured grid; the number of active days | (pattern, widely used) |
| Linear, Vercel dashboards | Four KPI cards on top, each with a trend; then work | [shadcn stats blocks](https://www.shadcnblocks.com/blocks/stats/grid), [REUI dashboard](https://reui.io/blocks/application/dashboard) |
| Raycast, Apple launchers | Every destination as a coloured icon tile, so nothing hides behind menus | [Raycast notes](https://design.hagicode.com/designs/raycast/DESIGN.md) |
| Navigation research | Hidden navigation lowers findability; show destinations | [navigation best practices](https://tms-outsource.com/blog/posts/best-practices-for-designing-intuitive-navigation-in-web-applications/) |

## What we built

1. **Greeting and date** with the GATE countdown, in amber in the last week.
2. **Four stat cards** (the dashboard pattern): day streak, Rift level with
   points to the next, problems solved and lesson pages read, each with its
   8-week trend. Each card opens the page behind it.
3. **Continue beside Today** (Brilliant's resume-first card, tinted in the
   Learn colour, `c` to continue): Today's items are cards in their area's
   colour: review due, the question of the day, the daily challenge.
4. **Everything on NexoraGuru**: twelve tiles, one per main part of the site
   (Courses, GATE, Past questions, Mock tests, Review, Notebook, Problems,
   Contests, Engineering, Live, Community, Explore), each with its area
   colour and one true line. Tested: every tile is a real route.
5. **Coming up**: the next three contests (with "in 3 h", "tomorrow 20:00")
   and the live rooms open now; shown only when there are some.
6. **Your activity** (a GitHub-style grid in the Progress colour) and
   **Pick up** side by side.

Phones: stats in a 2×2 grid and tiles in two columns, so the whole page is a
few screens long. Every number is real; nothing shows while its data is
unknown.
