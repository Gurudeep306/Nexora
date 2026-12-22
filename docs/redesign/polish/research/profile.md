# Research: the profile (lane P-B, pull request 1)

The page: `/profile`, `/profile/<name>` and `/u/<name>` (`client/src/pages/ink/ProfileInk.tsx`).
The owner's ask: a premium profile like GitHub, LeetCode and Codeforces, with a
cover, a big avatar, a level ring, a year heatmap, a rating graph, subject
strengths, badges, recent solves and posts, pinned items, and follow, message
and share, all from real data.

## Products studied (13)

| Product | What it does well | What we take | What we leave |
|---|---|---|---|
| GitHub profile | Identity first (big avatar, name, handle, bio, links), pinned work, a year contribution graph with a total and a legend | Avatar left of the name on wide screens, pinned grid of up to six, "N active days in the last year", Less → More legend | The badge wall READMEs build; it is noise ([readmedesign](https://readmedesign.com/blog/best-github-profile-readme-examples), [markdownstudios](https://www.markdownstudios.com/blog/github-profile-readme-guide)) |
| LeetCode profile | Solved ring split by difficulty, contest rating graph, heatmap, badges, recent accepted, posts and solutions together ([feedback thread](https://leetcode.com/discuss/post/1771797/share-your-feedback-to-the-new-user-prof-m25u/)) | Difficulty split beside the solved count, rating graph with the latest and best, recent solves list | Acceptance rate (LeetCode removed it after feedback), a busy rainbow of cards |
| Codeforces profile | Rating graph over rank-coloured bands, max rating, the rank written beside the name ([blog 126](https://codeforces.com/blog/entry/126), [82401](https://codeforces.com/blog/entry/82401)) | A rating line with each contest a point; the rank is written in words, never colour alone ([82648](https://codeforces.com/blog/entry/82648)) | Colour as the only signal of rank |
| AtCoder | Rating history with every contest listed in a table under the graph | "Show as table" under every chart (our ChartFrame) | — |
| CodeChef | Stars, global and country rank, a heatmap and a rating graph | Linked judge accounts with their own rating and best | Star glyph as the only rank sign |
| HackerRank | Badges by track with tiers, certificates ([scoring](https://www.hackerrank.com/scoring)) | Badges shown as a short shelf, latest first, with "see all" | Gold, silver, bronze medal art |
| Codewars | Rank, honour, languages with their own counts ([Wikipedia](https://en.wikipedia.org/wiki/Codewars), [Codewars Red](https://medium.com/@Codewars/introducing-codewars-red-780fc9eaf89a)) | Languages used, with accepted runs | Kyu belts |
| Kaggle | Tiers per area, awards and certificates on the profile ([536045](https://www.kaggle.com/discussions/product-announcements/536045), [563952](https://www.kaggle.com/discussions/product-announcements/563952)) | Strength per subject as its own bar | — |
| Duolingo | Stats row (streak, XP, league), achievements shelf, follow and compare ([badges](https://blog.duolingo.com/achievement-badges), [follow](https://www.duolingo.com/help/find-follow-and-block-users), [uxsnaps](https://www.uxsnaps.com/user-profile)) | A row of four big key numbers under the header; the streak with its best | Cartoon art, bouncy motion |
| Strava | Personal records and a year of activity on the profile ([citrusbits](https://citrusbits.com/how-gamification-has-catapulted-duolingo-strava-and-forest-to-the-top-of-their-respective-app-categories/)) | "Best" numbers beside "current" ones | — |
| Stack Overflow | Reputation, top tags with counts, "member for" | Top topics as bars with counts | — |
| LinkedIn | Cover image, avatar overlapping the cover, one primary action | Cover band with the avatar overlapping its bottom edge | Endless sections |
| Brilliant | Calm learning profile: courses in progress with a bar each | Subject strengths as progress bars with words ("Builder, 42%") | — |

A UX study of LeetCode's profile ([Medium case study](https://medium.com/design-bootcamp/ux-case-study-evaluate-coding-experience-on-leetcode-1-26ef0a2825ca))
found students most want contest rankings, their posts and privacy control on
the profile; all three are here.

## Open source used (licences checked)

| Source | Licence | Used for |
|---|---|---|
| [react-activity-calendar](https://github.com/grubersjoe/react-activity-calendar) 3.2.6 (already a dependency) | MIT | The year heatmap: month labels, weekday labels, legend, a `<title>` per day |
| [Recharts](https://github.com/recharts/recharts) 3 (already a dependency) | MIT | The rating graph (line with dots, reference band for the best) |
| [shadcn/ui charts](https://ui.shadcn.com/docs/components/base/chart) | MIT | Chart look: hairline grid, no axis lines, quiet ticks (our `ChartFrame` came from it) |
| [Magic UI animated circular progress bar](https://github.com/magicuidesign/magicui) | MIT | The level ring: two SVG circles, dash offset for progress, one transition (still under reduced motion) |
| [@uiw/react-heat-map](https://github.com/uiwjs/react-heat-map), [react-calendar-heatmap](https://github.com/kevinsqi/react-calendar-heatmap) | MIT | Compared for the heatmap; react-activity-calendar won (smaller, has labels and legend, already shipped) |
| [Radix Colors](https://github.com/radix-ui/colors) | MIT | Area colours for difficulty and the heatmap ramp (through our tokens) |

Accessibility sources: [uxpatterns.dev user profile](https://uxpatterns.dev/patterns/authentication/user-profile)
(the name is the `h1`, own and others' actions differ, avatar at least 80 px,
no sideways scroll), [A11y Collective on charts](https://www.a11y-collective.com/blog/accessible-charts/) and
[Qualibooth on data visualisation](https://www.qualibooth.com/resources/accessible-data-visualization/)
(never colour alone; a table for every chart; title, legend and time range).

## What we build

1. **Header.** The member's chosen cover (their paper-cut scene from Edit
   profile, kept still: decoration never moves) as a band; a 112 px avatar
   (96 on phones) overlapping its bottom edge, wrapped in the **level ring**
   (progress to the next Rift level; the level written beside it). Name as the
   `h1`, handle, role, pronouns, bio, location, website and links, joined
   date, followers and following. Actions: yours are Edit profile and Share;
   someone else's are Follow (the one primary), Message, Share and a menu
   (mute, block, report).
2. **Key numbers** (four big numbers, Duolingo and LeetCode): solved (with
   the difficulty split as words and a thin bar), current streak (best
   beside it), contest rating (best beside it, or "Unrated"), GATE accuracy
   (or "No answers yet").
3. **Year heatmap** with months, weekdays, Less → More legend, the year's
   total, active days and the longest streak, and a table of each month for
   screen readers.
4. **Rating graph**: NexoraGuru contests (everyone starts at 1200, the house
   rule) and the member's verified Codeforces and AtCoder history, one
   series at a time (a segmented switch), each contest a point, with
   "Show as table". With no rated contest, a clear empty state and a link to
   Contests.
5. **Subject strengths**: mastery per subject from the member's Courses
   progress (the same numbers as Courses → Ranks), top eight as bars with
   the rank word (Novice … Master) and the percentage.
6. **Topics and languages**: top topics solved and languages with accepted
   runs, as bars with counts.
7. **Badges**: earned milestones, latest first, and a link to all of them.
8. **Pinned** (up to six, GitHub's grid) and **Recent**: solves and posts in
   one timeline.
9. **Linked judges**: verified Codeforces, AtCoder, LeetCode, CodeChef and
   DMOJ accounts with rating and best, linking out.

Every number comes from the server: nothing invented, and an honest empty
state ("No rated contests yet") wherever data is missing. A private profile
(or a block) shows the header only.

## Going beyond the references (Indian GATE students, phones, slow networks)

- One request for the page's data after the header (the summary and the
  showcase load together); the heatmap and charts are in the profile's own
  chunk, so other pages don't pay for them.
- Phone first: one column at 360 px; the heatmap scrolls inside its own box
  (never the page) and starts at the latest month.
- GATE accuracy sits among the key numbers, since most members prepare for
  GATE, not only for coding contests.
- Every chart has a table; ranks are words, not only colours.

## Round two (owner, 2026-12-18): "way way premium", a new picture set, a dynamic picture and cover

The owner found the first Ink profile plain, the grey cover boring and the
pictures dated, and asked for a premium look in the landing's Brilliant
style, a new set of profile pictures, and a picture and cover that move.

What the references do:

- **Discord** (avatar decorations and profile effects): an animated frame
  drawn around the round picture, chosen from a set, and an effect that plays
  over the banner. The picture itself stays the member's own. This is the
  model for our frames.
- **X / Twitter, LinkedIn, Peerlist**: a wide banner with the round picture
  overlapping its lower edge, name and handle under it, actions on the right.
- **GitHub**: the year heatmap and pinned items; **Duolingo**: coloured
  stat tiles (streak in orange, a week of dots) that read at a glance.
- **DiceBear** (dicebear.com): open avatar styles with published licences,
  used for the new picture set.

What we built:

1. **New picture set** (72 new, 104 in all), in five styles made with
   DiceBear 9.4.3: Sketch (Lorelei, CC0, the new default), Warm (Toon Head,
   CC BY 4.0, Johan Melin), Line (Notionists, CC0), Pop (Personas, CC BY 4.0,
   Draftbit) and Abstract (Shapes, CC0), each on one of seven soft grounds.
   Credits in `docs/brand/avatars/CREDITS.md`; the old Portraits and Clay
   stay, so nobody loses the picture they chose.
2. **Animated frames** (`components/profile/frames.tsx`, saved as
   `social_profiles.frame`): Comet (a light chasing round the ring), Orbit,
   Pulse, Code ring (`while (alive) { learn(); build(); share(); }` going
   round), Halo, or the level ring only; drawn in the member's accent, around
   the level ring, picked in Edit profile with live previews. Comet is the
   default.
3. **Live covers, "Ideas"** (`coverIdeas.ts`, `IdeaCovers.tsx`): eight
   pictures that really run: breadth-first search spreading level by level,
   insertion sort moving its bars, a root-to-leaf walk, a grid path filling,
   columns counting in binary, sine waves, orbits and a constellation. A
   line on the cover says what is running ("Insertion sort · comparison 10
   of 286"), true to the frame on screen. Seeded by the username, so every
   profile is its own; a profile that never chose a cover gets one of them
   ("Yours"), replacing the old grey band. The sixteen paper-cut scenes stay.
4. **Header**: one card; a 288 px cover, the picture in its frame and level
   ring over the cover's edge with a level medal, the name in the reading
   serif with a role chip, bio, facts as chips, and a strip with followers,
   following, posts and the level bar ("800 XP to level 2").
5. **Key numbers** as coloured tiles (solved in jade with the difficulty
   split, streak in orange with the last seven days as dots, rating in blue,
   GATE accuracy in violet with a bar), each with its icon; section headings
   carry a small coloured icon; badges are coloured medals.

Motion follows the site's lag rule: covers step through React state at
0.45 s only while on screen and the tab is visible, frames are CSS
transform/opacity, and both stand still under reduced motion (a cover then
shows one telling frame).

## Second pass (owner's ask, 2026-12-20)

The owner found the first version "very unuseful and not premium at all" and
asked for "most premium, with no fancy things", with smaller boxes. Sources:
GitHub's profile (identity in a side column, pinned grid of up to six, a year
contribution graph; [GitHub Docs](https://docs.github.com/en/enterprise-server@3.21/account-and-profile/concepts/contributions-on-your-profile)),
shadcn/ui profile blocks ([shadcnblocks user profile](https://www.shadcnblocks.com/blocks/user-profile),
[ReUI profile](https://reui.io/blocks/application/profile/profile-1)): neutral
cards with 16–24px inside space, underline tabs, and one number per stat cell.

What changed:

1. No cover band, animated frame, level ring, medal or coloured tiles.
   The picture is a plain circle; the level is one thin bar in the side column.
2. The four key numbers sit in one card split by hairlines, not four tinted tiles.
3. Headings are plain text (no icon tiles); badges use a neutral mark.
4. On someone else's profile, empty sections (subjects, badges, pins, rating) are
   left out. On your own, "Set up your profile" lists what is left (bio, first
   solve, first GATE answer, pins), each one tap away; it hides once all are done.
5. The rating graph shows only when there is a rating to draw.
