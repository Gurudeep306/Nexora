# Mock by subject and topic (2026-12-22)

The owner's ask: a mock of only one subject (Operating Systems, DBMS) or topic, with many filters
and as many marks as the student wants.

## What others do

- **AMBOSS**, a question bank for medical exams, "Creating a Qbank session"
  (https://support.amboss.com/hc/en-us/articles/360032477132): filters for discipline, system and
  difficulty that can be scrolled or searched, saved questions, "questions with images only", a name
  for the session. Everything is included until a filter is set.
- **PrepLadder GATE**, "Custom module"
  (https://www.prepladder.com/gate-preparation/resources/custom-module-is-now-here): topic first, then
  the number of questions, difficulty, and MCQ / MSQ / NAT; past mistakes and bookmarks can be tried again.

## What we took, and what we added

- Topics first, in one searchable list: a subject opens into its topics. Nothing chosen means everything.
- Filters: past papers or our own mocks, not tried / mistakes / weak / saved, type, 1 or 2 marks, years,
  figures. The level is only on our own mock questions, because we set it; past questions show the share
  of members who got them right, and only once 20 have answered.
- The size is **marks** by default (5 to 100), met exactly, with about 30% of them in one-mark questions,
  as in a GATE paper. A number of questions is the other choice. Time follows GATE's 1.8 minutes a mark.
- Each count follows the other filters, and the line above Start says what the mock will be.
- The report adds "By topic", weakest first, when a mock has one or two subjects.

## The page (the same day, second round)

The owner did not like the builder as a box sliding in from the side: it should be on the page, premium, with
good filters. So it is its own page, `/gate/tests/build`, with no steps. What we took:

- **Smashing Magazine**, "Frustrating design patterns: broken, frozen filters"
  (https://smashingmagazine.com/2021/07/frustrating-design-patterns-broken-frozen-filters/): no small scrolling
  panes, how many results each option leaves, options that lead nowhere are disabled and not hidden, a range
  slider comes with exact fields, nothing freezes or folds up while the numbers load.
- **Baymard**, "How to design applied filters" (https://baymard.com/blog/how-to-design-applied-filters): show the
  filters that are on, by name, each removable there; a number alone performed poorly.

What it does: a card per subject with its topics opening under its row (a tap on a topic of a whole subject takes
only that topic); every choice of every filter shows the questions it would leave (`filterCounts` in
`src/routes/gate-me.js`, one pass over the bank); a bar per year over the years slider; "Your mock" stays in view.

## Parts

Now: RadioGroup and Radio from Base UI, and Slider, Switch, Segmented and Dropdown from `components/sc`. Before:

Sheet, Tabs, Collapsible, Checkbox, Slider, Switch and Segmented from `components/sc` (shadcn/ui on
Base UI, MIT). No new package.
