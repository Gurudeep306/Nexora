# Jobs: research note (2026-12-20)

The owner's ask: the best jobs area on the internet for CSE students. It should be
premium and clean, never cluttered, with a proper JD on each opening, real company
logos and many sources with no duplicates. After the first draft (three panes with
the JD in a preview), the owner said it felt clumsy. The JD and Apply belong on the
opening's own page. The list should show highlights (CTC, experience…) and nothing else.

## Sources

- **Two-pane boards vs a list plus a page.** Smartjobboard and Callings.ai both
  describe the two-pane list-and-detail board. Callings.ai notes that Back then steps
  through every job viewed. Both draw the list and detail into one view, which is why
  ours felt crowded with the JD beside the list. We kept the list and the page apart.
  - https://smartjobboard.com/blog/?p=1502
  - https://www.callings.ai/docs/job-tracker/split-view
- **Detail pages that put the decision first.** Contra's tech job board case study
  shows the decision facts first and keeps Apply always in reach (fixed at the bottom
  on phones). Simplify puts role, company, fit and the action in one place.
  - https://contra.com/p/2rUeBWB2-a-mobile-job-board-app
  - https://help.simplify.jobs/articles/2830264-viewing-jobs-on-simplifys-job-board
- **Faceted filters with counts.** We followed the shadcn/ui data table's faceted
  filter (a popover listing values with counts, MIT) and TanStack Table's faceting,
  where each filter's counts ignore that filter's own choices.
  - https://www.shadcnblocks.com/block/data-table12
  - https://tanstack.com/table/latest/docs/framework/react/guide/column-faceting.md
- **Components (all already in the kit):** shadcn/ui on Base UI (MIT): `Popover`
  for the filter pills, `Select` for Where and Sort (no native dropdowns), `Drawer`
  for the phone filter sheet, `Dialog` for Share and Report, and `Skeleton`.
- **Logos.** Simple Icons (CC0-1.0, https://simpleicons.org) provides brand marks.
  We use exact name matches only, and checked by hand every match whose source is
  not the company's own site (`content/jobs/brand-icons-overrides.json`). Trademarks
  belong to their owners and are used only to name the company. The company's own
  sharp icon comes first; a favicon under 96 px is never used.
- **Structured data:** schema.org `JobPosting` (Google's job posting guidance),
  with the official apply link.

## What was built

| Part | Choice |
|---|---|
| Feed `/jobs` | One centred column (920 px), never hugging the left. Search, then a row of filter pills (Job type, Experience, Location, Work mode, Pay, Posted, More). Each pill opens a small panel of values with counts; zero-count values stay, dimmed. |
| Rows | One surface with hairline rows: logo, title, company and place, then highlights: pay (only when stated, in green), experience or level, type when not full time, work mode, "Apply by …". Save is the only button on a row; the row opens the opening's page. |
| Opening page | A hero (logo, company, title, place), a highlights strip (pay, experience, type, last date), the trust line, then the description in one reading column, with a sticky panel holding Apply (it names the site it goes to), Save, Share, Report and every fact with its quote. Phones keep Apply fixed at the bottom. |
| The JD | Shown in the order students read best (overview, the role, what you'll do, requirements, nice to have, stack, eligibility, pay, place, process, how to apply, the company, legal). Each part has one heading; when the employer's heading differs, it is shown beside ours. Typed "•" bullets become real lists and capitalised lines become headings, with no word lost (`src/jobs/text.js`, tested). "As posted" shows the original order. |
| Companies | A grid of quiet cards: logo, name, kind, open roles in India. The company page has the same hero, four facts, the hiring timeline (India in the area colour) and its open roles. |
| Tracker | List or board, stage chips with counts, the stage changed from each row's menu (works by keyboard and on phones). |
| Phone | Filters, Where and Sort in one row; filters in a bottom sheet whose button shows the result count; no sideways scroll at 360 px. |
| Keys | j/k move, o opens, s saves, / searches; single keys follow Settings → Keyboard. |
