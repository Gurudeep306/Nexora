# Premium polish: audit and the three agent prompts (2026-12-18)

The owner's brief (2026-12-18, after the flip): the site works but looks too
plain. Many options are hard to find from Home, the notes do not zoom, the admin
panel is hard to reach, the profile is bare. Not a new redesign: take the
Nexora Ink pages that exist and bring every one of them, end to end, to a top,
premium quality, with the best features from the best products, all of it
working and accessible.

## What the audit found (every main page, 1440 px and 390 px, signed in as the owner; site crawl of 900 pages)

Works: no page says "page not found" (900 pages crawled), no failed API call
that is not a rate limit the crawl itself caused.

Fixed in the same pass (lane C2): the subject page's chapter map made
`/courses/<id>` scroll sideways on desktop; the page-change animation threw an
error on heavy lessons.

Looks and use (the owner's points, confirmed on the screenshots):

1. **Everything is flat and grey.** Pages are lists of small grey text on one
   dark ground. Almost no hierarchy, no depth, no imagery, no colour that means
   anything except one pale blue button on Live. Body text is small (sidebar
   ~12 px). Many pages use a narrow column and leave half the screen empty
   (Milestones, Analytics, Submissions, Problems, Contests, Community).
2. **Home does not show the site.** `/hub` shows one "continue" box, two rows
   and a tiny activity grid. Nothing on it leads to GATE, Practice, Live,
   Engineering, Notes, the Review queue, Contests or Community. A new member
   cannot see what NexoraGuru can do.
3. **Navigation.** The sidebar's "Shortcuts" repeats items (Milestones twice,
   Profile twice) and the Staff block takes a third of it. On phones Admin is
   only inside the avatar sheet. Many features (Review, Planner, Notebook,
   Report, Explain videos, Handwritten work, Dry run, Voice) are reachable only
   by knowing where they are.
4. **Notes and lessons.** Figures, diagrams, tables and maths cannot be zoomed
   or opened large; wide maths cannot be scrolled by keyboard. On desktop the
   sidebar's peek strip covers the lesson list.
5. **Profile** is a letter avatar, three counts and an empty "Pinned" box. No
   cover, no activity heatmap, no subject strengths, no badges, no rating
   graph, no recent solves.
6. **Empty states** are one grey line ("No problems imported yet", "Follow
   people…", "Analytics start after…") with no picture, no example and often
   no useful next step.
7. **Admin** works on desktop, but on phones it is a long scroll with a bottom
   bar of four items; tables, charts and forms are cramped.

## Rules for all three agents

- Read `AGENTS.md`, `docs/redesign/README.md`, `docs/redesign/00-decisions.md`
  and this file first. Use `gh api` REST only. Never commit to `main`; one
  topic per pull request; squash-merge only when every check is green; never
  skip, loosen or delete a test.
- **The owner's new direction overrides the calm minimalism where they
  disagree:** premium and rich, not plain. Keep the Ink foundations (tokens
  under `:root[data-ui='ink']`, kit parts from `components/sc`, icons via
  `@/components/icon/lucide`, `useInk()` pages) but raise every page to the
  level of Linear, Vercel, Raycast, Arc, Stripe Dashboard, Notion, Duolingo,
  Brilliant, LeetCode, Codeforces and GitHub profiles. Allowed now: richer
  hierarchy, larger type for titles and key numbers, cards with real depth,
  meaningful colour per area and per state, illustrations or product pictures
  in empty states and heroes, charts, gentle purposeful motion. Still banned:
  gradient text, neon glows, rainbow bars, emoji icons, anything cartoonish.
- **Deep research is required for every part. It is the owner's first rule
  for this work: "research as much as possible on each part, because I want
  the best thing."** Before you build any page or feature:
  1. Search the web in depth (use the extended web search, not one quick
     query): at least **10 leading products** that do the same job (for
     example Linear, Vercel, Stripe, Raycast, Arc, Notion, GitHub, LeetCode,
     Codeforces, Brilliant, Duolingo, Khan Academy, Coursera, Discord, Slack,
     Figma, Apple's own apps) and at least **5 open-source UI sources** with
     real code (shadcn/ui blocks, Origin UI, Magic UI, Aceternity UI, Tremor,
     Recharts, Radix, React Flow, Motion, Mantine, Park UI, HyperUI,
     Tailark), plus current articles on the pattern (Nielsen Norman Group,
     Smashing, web.dev, Baymard for forms and checkout-like flows).
  2. Write what you found in `docs/redesign/polish/research/<page>.md`: what
     the best ones do, the features worth taking, the layout and interaction
     patterns, accessibility notes, and the links. Pick the best idea for each
     part and say why.
  3. Build from that note with real, published, licence-checked code, and
     link the note in the pull request with a "came from" list (which piece,
     which source). A pull request without its research note is not done.
  4. Then go beyond the references: add the features they lack that fit our
     students (Indian, GATE, phone-first, slow networks).
- **Every page you touch must be complete:** light and dark, 1440 / 1024 /
  768 / 360 px, keyboard, screen reader names, axe 0, no sideways scroll,
  reduced motion, real loading, empty and error states, and every action
  wired to the server (no fake buttons, no invented numbers). Check with
  Playwright screenshots and look at them before you push.
- **Discoverability is a feature:** every feature on your pages must be
  findable in at most two clicks from Home or the sidebar, and listed in
  `pages/explore/features.ts` and the ⌘K palette.
- **The old look is being deleted** (phase 13b). In your area, when a file has
  `useInk() ? New : Old`, keep only the new side and delete the old component
  and its CSS in the same pull request. Never edit an old-look file otherwise.
- Keep the performance budget (`npm run ink:budget`) and the lesson
  smoothness check green: no `[data-slot] + *` style sibling selectors (they
  slow every page; see `ink-kit.css` avatar group), no animating long lists
  with per-item scripts.
- Report to the owner in short, simple sentences with a table after each merge.

---

## Prompt 1: Agent A (lane P-A): learning, notes and GATE

```
You are lane P-A of the Nexora premium polish in Gurudeep306/Nexora. Read
AGENTS.md, docs/redesign/README.md, docs/redesign/00-decisions.md and
docs/redesign/polish/PROMPTS.md (the audit and the rules for every agent)
first, and follow those rules exactly. gh api REST only. Never commit to main;
squash-merge only when every check is green; never skip or loosen a test.

Your area (only these; other lanes own the rest):
- Courses: /courses (index, map, ranks, tutorials, guided paths), subject
  pages /courses/<id> (lessons, map, questions, skills, plan, leaderboard),
  skill pages, the DSA course, /learn/languages, /learn/ai-courses.
- The reader: every notes lesson and DSA lesson (styles/reader.css,
  components/reader/*), highlights, Listen, Explain videos, Mirror Run, the
  lesson animations' frame (Figure / MotionPlayer shell, not the motion
  library's drawing).
- GATE: /gate home, past questions, practice, tests and the exam console
  (/gate/cbt), review, report, syllabus, planner, notebook, lessons,
  leaderboard, daily question, handwritten working panel.
- Engineering: /engineering hub, module pages, lessons, labs.

Must fix (the owner's reports):
1. Notes zoom: every figure, diagram, image, table, code block and display
   maths in lessons and GATE solutions opens large on click or tap (a
   lightbox with pinch zoom, pan, keyboard +/-/0 and Esc, focus returned),
   and wide maths scrolls by keyboard (axe scrollable-region-focusable).
   Browser pinch zoom must never be blocked.
2. On desktop the sidebar's peek strip covers the reader's lesson list: fix
   the overlap at every width.
3. Make learning look premium: subject pages with a real hero (subject
   picture or diagram, progress ring, time left, next lesson, GATE weight),
   chapter cards with progress, the reader with better typography (larger
   reading size, line length, headings, callouts, key-idea boxes, step
   lists), a sticky lesson progress bar, "next lesson" end card.
4. GATE: a home that shows the exam countdown, today's plan, weak topics,
   streak and accuracy charts; past questions with subject cards (counts,
   your accuracy, a sparkline) instead of a bare table; practice with a
   clearer question card, answer states, timer, solution reveal and related
   questions; the report with real charts.
5. Research the best (Brilliant, Khan Academy, Coursera, Udemy, Duolingo,
   Testbook, Unacademy, PrepInsta, GATE Overflow, LeetCode explore cards) and
   add the features that make studying better: chapter quizzes summary,
   bookmarks and notes inline, "resume where you left off", keyboard
   shortcuts sheet for the reader, reading settings (size, width, serif/sans)
   on the page.
6. Delete the old look in your area: every useInk() ? New : Old in your
   files keeps only New; delete the Old component and its CSS.

Research is the first step of every pull request, as the rules say: deep
web research on each part (10+ products, 5+ open-source sources, written to
docs/redesign/polish/research/<page>.md) before any code. The owner wants
the best possible result, so never skip or shorten it.

Work one page group per pull request, in this order: reader zoom and overlap
fix; subject pages; courses index; GATE home and past questions; practice and
exam console; report, review, planner, notebook; Engineering. For each:
research, build, screenshot at 1440/1024/768/360 in light and dark, axe 0,
no sideways scroll, tests + typecheck + build + site crawl pass, then PR,
green CI, squash-merge, check the live site. Tell the owner progress in short
sentences with a table: merged, open, next.
```

## Prompt 2: Agent B (lane P-B): practice, community, profile, settings, admin

```
You are lane P-B of the Nexora premium polish in Gurudeep306/Nexora. Read
AGENTS.md, docs/redesign/README.md, docs/redesign/00-decisions.md and
docs/redesign/polish/PROMPTS.md (the audit and the rules for every agent)
first, and follow those rules exactly. gh api REST only. Never commit to main;
squash-merge only when every check is green; never skip or loosen a test.

Your area (only these; other lanes own the rest):
- Practice: /problems, problem sets, the Solve page (editor, run, submit,
  dry run, AI tests, voice code), /submissions, /contests (list, room,
  results, join with code), /workshop.
- Community: /social (feed, posts, topics, inbox, messages, friends, rooms,
  leaderboard), the quick chat, message alerts, share sheet.
- Live: /live, rooms, lectures, the board, tablet join.
- You: /profile and public profiles, Progress (/achievements milestones,
  /analytics), /saved, /settings (every page), the You sheet's content.
- Admin: the whole console /admin (every section), on desktop and phone.

Must fix (the owner's reports):
1. Profile is "very simple": build a premium profile in the style of GitHub,
   LeetCode and Codeforces profiles: cover and large avatar, level and rank
   with a progress ring, a year activity heatmap, rating graph, subject
   strengths (radar or bars from real mastery), badges and milestones,
   recent solves and posts, pinned items, links, follow / message / share,
   and a public view. Everything from real data.
2. Admin "not accessible": on phones every admin section must be reachable
   (a proper section menu, not only four tabs and More), tables become
   cards, charts fit, forms are usable with one thumb; on desktop make the
   console feel like a premium dashboard (Vercel / Stripe / Linear admin):
   KPI cards with trends, real charts, quick actions, global search.
3. Progress, analytics, milestones, submissions, contests, problems,
   community: no more one-line grey empty pages. Rich layouts that use the
   width (two columns on desktop), real charts (Tremor / Recharts style),
   illustrated empty states with a clear first step and examples, filters
   and sorting that are visible, not hidden in menus.
4. The Solve page and contests: research LeetCode, Codeforces, AtCoder,
   HackerRank, CodeSignal; bring their best features (problem tags, editorial
   tabs, submissions history per problem, test case panel, verdict details,
   contest timer and scoreboard polish) where we have the data.
5. Settings: every page complete and clear, with previews (appearance live
   preview, notification channels, privacy explained).
6. Delete the old look in your area: every useInk() ? New : Old in your
   files keeps only New; delete the Old component and its CSS.

Research is the first step of every pull request, as the rules say: deep
web research on each part (10+ products, 5+ open-source sources, written to
docs/redesign/polish/research/<page>.md) before any code. The owner wants
the best possible result, so never skip or shorten it.

Work one page group per pull request, in this order: profile; admin on
phones then desktop; progress and analytics; problems, solve and
submissions; contests and workshop; community and messages; live;
settings. For each: research, build, screenshot at 1440/1024/768/360 in
light and dark, axe 0, no sideways scroll, tests + typecheck + build + site
crawl pass, then PR, green CI, squash-merge, check the live site. Tell the
owner progress in short sentences with a table: merged, open, next.
```

## Prompt 3: lane C2 (this agent): the frame, Home, discoverability and the design system

```
Lane C2 of the Nexora premium polish. Same rules as above.

Your area: the design system (Ink tokens: type scale, spacing, surfaces,
elevation, colour per area and state, motion), the shell (sidebar, top bar,
phone top bar, tab bar, You sheet, ⌘K palette, search, inbox panel), Home
(/hub), Explore, Welcome, the landing and sign-in pages, the 404, and the
rest of phase 13b (delete the old shell, Dock, effects, box materials, old
CSS and unused packages, and update AGENTS.md).

Research is the first step of every pull request (10+ products, 5+
open-source sources, a note in docs/redesign/polish/research/<page>.md).

Must do:
1. Design system upgrade first, in one pull request, so the other lanes build
   on it: a larger, clearer type scale; richer surfaces with depth; colour
   per area (Learn, GATE, Practice, Community, Live, Engineering) used for
   icons, headers and charts; card, stat, chart, hero and empty-state
   patterns in the kit gallery (/kit) with code the other lanes reuse.
2. Home that shows the whole site: greeting with streak and level, "continue"
   cards (lesson, GATE practice, problem), today's plan, quick launch tiles
   for every area, review due, daily question, upcoming contests and live
   rooms, friends' activity, recommendations; beautiful at every width.
3. Navigation: clean the sidebar (no repeated shortcuts, Staff folded), make
   every feature reachable in two clicks (sidebar, Home tiles, ⌘K), Admin
   reachable on phones from the tab bar's You sheet and the top bar.
4. Finish phase 13b: the old look's code goes, area by area, without breaking
   the other lanes.
```
