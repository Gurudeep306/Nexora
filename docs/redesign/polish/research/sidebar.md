# The sidebar: research note (lane C2, 2026-12-18)

The owner's brief: "I didn't like the sidebar at all. Change it to an upper
premium level, very unique." It must stay calm (no glows, gradients or
rainbow), keep every area one click away, and keep Admin visible to staff
only.

## What the best products do (sources)

| Source | What it teaches |
|---|---|
| [Linear, "Behind the latest design refresh"](https://linear.app/now/behind-the-latest-design-refresh) and [the personalised sidebar](https://linear.app/changelog/2024-12-18-personalized-sidebar) | Navigation should recede once it has done its job: quiet rows, and colour only where it means something. People choose what they see; counts and dots show what is new. |
| [Atlassian, "Designing Atlassian's new navigation"](https://www.atlassian.com/blog/design/designing-atlassians-new-navigation) | Research with real users found two needs: find frequent items fast (starred and recent) and adjust the sidebar to how you work. Too many folded sections becomes hard to read. |
| [Plane, "Navigation 2.0"](https://plane.so/blog/introducing-plane-navigation-2) | Global things (search, inbox) belong in the top bar; the sidebar is for places. Sections fold. |
| [Apple HIG, Sidebars](https://developer.apple.com/design/human-interface-guidelines/sidebars) | A sidebar is a calm list of places with clear icons; people can hide it. Use a custom treatment sparingly. |
| [Notion's sidebar](https://www.notion.com/help/sidebar) and Arc's Spaces | A colour per space is recognised faster than an icon alone. |
| Duolingo and Mobbin's streak study | A learning app shows the streak and the next lesson where the learner looks first. |
| [shadcn/ui sidebar-07](https://ui.shadcn.com/blocks/sidebar) (MIT), already our structure | Header, search, groups, collapsible section, footer with the account; folds to icons with tooltips. |

## What we built and why

1. **The study card on top** (`SidebarToday.tsx`). No other site we studied
   puts the learner's day in the sidebar; for NexoraGuru it is the most
   useful thing to see on every page: the streak, the level with the XP still
   needed (hidden when "Show XP and levels" is off) and **Continue**, the last
   learning page left (Courses, GATE, Practice or Engineering). It costs no
   request: the numbers are already on the signed-in user and the recents list
   is in memory.
2. **Area tiles.** Every area, Explore and the staff rows carry their glyph on
   a small tile in the area's colour (Learn blue, GATE amber, Practice jade,
   Community violet, Live ruby, Progress orange, Saved pink). The colours are
   the premium layer's, already contrast-tested in both modes.
3. **The pen line.** The current page is marked by a stroke drawn down the
   sidebar's left edge in the area's colour, ending in the vermilion stop,
   the way the NexoraGuru mark is written. It draws itself (240 ms) on each
   move and stays still under reduced motion. Its row takes the area's tint
   and its tile rises onto a card.
4. **Quiet rest.** Group labels, recents and the footer stay neutral (Linear's
   rule); the count on Community is a small pill in its area's colour.
5. **Admin for staff only.** Admin shows only when the server says the
   account is staff (`isStaff`); the admin page refuses everyone else.

## Checks

Dark and light at 1440 and 1280, the icon rail, a phone (the sidebar becomes
the tab bar and You sheet), axe on the shell, and the site crawl.

## Round 2: tools, still uncluttered (owner: "add features, not cluttered")

| Tool | Why | Source |
|---|---|---|
| **New** (+ beside search): start a study room, take a timed test, write a post, open the notebook, start a focus timer | One create menu instead of hunting page by page | Linear's and Notion's create button; Atlassian's research on finding frequent actions |
| **Light / dark** switch in the header | The most-changed setting, one click | Apple HIG: let people change appearance where they are |
| **Live now** on Live: the number of rooms live, with a beating dot | Shows what is happening, not just a place | Linear's counts and dots |
| **Review due** on GATE as a number, not a dot | The number says how much work is waiting | — |

Each tool shows only what the person may open. The live count refreshes when
the tab comes back and every two minutes while it is shown. The dot stays
still under reduced motion.

## Round 3: "way more premium, with better features" (owner, 2026-12-20)

The owner still found the sidebar plain and hard to use: every area was one
row, so GATE's ten sections, Practice's contests and Community's sections
needed a page load first; the footer (Explore, Staff, Admin, account) took a
fifth of the height; the pen line sat on the window's very edge and read as a
rendering fault.

| Source | What it teaches | What we took |
|---|---|---|
| [SaaS UI, sidebar navigation UX patterns](https://www.saasui.design/blog/saas-sidebar-navigation-ux-patterns) | One or two levels of nesting at most; mark the open parent when a child is active; a strong active marker that still shows in the icon rail; remember the collapse | Each area folds its own pages open under it (one level), the area keeps a tint when a page under it is marked |
| [shadcn/ui Sidebar, `SidebarMenuSub`](https://ui.shadcn.com/docs/components/base/sidebar) (MIT; our generated copy is `components/sc/sidebar.tsx`) | Sub-items on a left guide line: `mx-3.5 border-l px-2.5`, rows `h-7` | `.sb-sub` and `.sb-sub-item` use the same geometry (17px in, 9px pad, 30px rows) in our tokens |
| [Atlassian's new navigation](https://www.atlassian.com/blog/design/designing-atlassians-new-navigation), Supabase's rail | A folded rail opens a flyout with the section's pages on hover | Rail icons with pages open a flyout (Base UI preview card): name, `g` key, news, pages |
| [Linear, personalised sidebar](https://linear.app/changelog/2024-12-18-personalized-sidebar) | Hide what you don't use behind "More"; choose a count or a dot; right-click or "Customize sidebar" | Customize sidebar (header button, header menu, "More", item menu → Hide), kept with the account (`ui_shell`) |
| [Vercel's dashboard navigation](https://vercel.com/changelog/dashboard-navigation-redesign-rollout) | Navigation moved into one resizable, hideable sidebar with consistent sections | Kept our three widths; Explore and Staff moved into the list so the footer is only the account |
| Fluent 2 navigation view (Windows 11) | A short pill marker that slides from the old item to the new | `SidebarGlide.tsx`: one marker in the area's colour ending in the vermilion stop, gliding between rows (one transform; instant under reduced motion) |
| Linear's hover hints | The shortcut shows when you rest on a row | `G C`, `G G`… appear on hover (hidden on touch) |

Checked in dark and light at 1440 and 1280, the icon rail with a flyout,
Customize sidebar with a hidden place under More, the glide mid-move, and a
390 px phone (no sideways scroll; the phone keeps its tab bar).
