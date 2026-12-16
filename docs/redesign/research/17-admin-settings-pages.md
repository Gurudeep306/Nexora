# 17 — Admin console, Settings, Appearance, sign-in and system pages: a page-by-page deep dive (round 3)

Written 2026-12-16. Read `00-context.md` first. This builds on, and does not repeat:
- `02` §3 (page anatomy);
- `05` §6 (Settings sketch) and §8 (admin sketch: stat cards, Recharts palette, users table, AI key rows, health strip);
- `07` §3 (sign-in order, passkeys, reset, onboarding) and §4 (404 tone).

Where this file goes further:
1. It audits what is on screen today, per section.
2. It gives one **uniform template** that every admin and settings page must follow.
3. It specifies **every state** of every page.
4. It adds the references those files did not open (Geist component rules, Supabase layout and forms, Primer saving and delete, Stripe keys, Vercel usage and audit, Clerk sidebar and user page, Discourse review queue, Raycast settings search, web.dev sign-in, sign-up and push, MDN and Google on 503).

**Method.**
- **Screenshots:** read 77 (27 dark desktop, 26 light desktop as contact sheets, 22 phone as contact sheets).
- **Code:** read the matching code (`pages/AdminPage.tsx`, `components/admin/*`, `pages/SettingsPage.tsx`, `pages/ThemeCentrePage.tsx`, `components/look/*`, `components/site/ComingSoon.tsx`).
- **Research:** 3 passes, about 24 searches and 45 page reads.
- **Search budget:** the shared web-search budget ran out during pass 3. The remaining gaps were filled by reading known official pages directly, with no more searching. Two references were not reached: the PostHog settings layout and a Retool counter-example. Both are marked "not verified" below.
- **Licences:** checked on the raw LICENSE files, or the npm `license` field, on the date above.

---

## 0. Findings in twelve lines

1. **The admin console is not its own place.** It sits inside the member frame:
   - the 8-icon top bar, the member breadcrumb "Account › Admin", the Dock and the floating AI button all stay on screen;
   - the Dock covers content on almost every admin screenshot (the Live footnote, Sources rows, the Site map tree);
   - on phones the member tab bar (Home, Courses, Problems, Contests, Social) stays under the console.

   Clerk (2026-11), Vercel and Supabase give their consoles a dedicated frame: their own sidebar, breadcrumb row and ⌘K, and nothing from the consumer app ([Clerk sidebar](https://clerk.com/changelog/2026-11-23-dashboard-sidebar.md), [Vercel navigation](https://vercel.com/changelog/new-dashboard-navigation-available), [Supabase layout](https://supabase.com/design-system/docs/ui-patterns/layout)).
2. **The admin sidebar is clipped.** At 900 px tall, the "System" group shows only a dot: Server health and Audit log cannot be seen without hunting. The sidebar is also a frosted floating slab with its own shadow.
3. **Every section is "Panel header bar with icon + title + paragraph, then body".** Pages are therefore boxes in boxes with long explanations: "How it works", "Who sees what", "The order", "Where code runs". Supabase puts the summary beside the content (`PageSection` horizontal) and Geist says "inline help first" ([Vercel guidelines](https://vercel.com/design/guidelines)).
4. **Status chips are mono, outlined and coloured** ("Never synced", "Working", "Public only", "Off", "Not set up", "Always on", "Owner"). That breaks AGENTS.md (no mono except code) and is noisy.
5. **Several lavender primary buttons per screen.** Examples: Add runner plus Check for new versions; Add provider plus four "Not set"; Invite plus Open the Site map. The accent toggles are lavender too, and in Settings "Reset all progress" is a filled salmon button.
6. **Light mode for signed-in pages was not captured.** All in-app `l_*` shots came out dark because the stored member mode overrides. Only sign-in, reset and forgot rendered in light. Re-capture with the stored mode cleared before judging light.
7. **Settings is a book, not a settings page.**
   - "Part I–IV" in Roman numerals.
   - Gamer copy: "How other players see you in the arena", "Tell the arena who you are".
   - A stale line: "Twelve themes, each with its own paper…".
   - Preferences mixes the editor, daily goal, app, voice, a Kokoro download, Guru-on-device and a consent checkbox.
   - "Danger zone" holds harmless Sync and Export next to the destructive Reset.
   - Missing sections: notifications, sessions/devices, sign-in methods (password, passkeys, Google/GitHub links), privacy.
8. **Appearance (`/theme`) has about 25 controls.** Mode, 2×2 tones, 2×8 box materials with strength, accent, text colour, 3 fonts, corners, "drawings", and 7 Dock options including magnify and colour icons. The owner wants Light/Dark plus very few options. Linear, the most admired settings in the field, offers theme, font size, pointer cursors and underlined links ([Linear preferences](https://linear.app/docs/account-preferences)). Raycast offers follow-system, interface size and window mode ([Raycast manual](https://manual.raycast.com/settings.md)).
9. **Sign-in is good in structure but generic in look.**
   - The card is frosted glass on a grid background.
   - "Sign in / Create account" appears both as tabs and as a link.
   - The username field has an "@" adornment, and there is no passkey.
   - The right column has three checkmark bullets and a blurry, illegible product screenshot.
   - Nothing in it is ownable except the small mark.
10. **The 404 is playful in the wrong way.**
    - A 76 px bold grotesk headline: "This page wandered off the map."
    - A binary-search puzzle of route chips, with a lavender chip.
    - "Back to Today" and "Browse the Library" are names of pages that no longer exist.
    - The full member frame and the Dock stay on screen.
11. **The private-mode page breaks the stillness rule.** `ComingSoon` puts a pointer-following light (`nx-pointer`) and a dots atmosphere behind a looping mark. AGENTS.md says "nothing follows the pointer; nothing moves on the landing, sign-in or private-mode pages".
12. **The good parts to keep:**
    - Sources' three-number stat strip with hairline dividers, which is the right pattern;
    - the Site map's segmented visibility control;
    - the Live 3-up provider comparison;
    - the sealed-key copy ("only the last four characters");
    - the typed "SIGN OUT EVERYONE" confirmation;
    - honest empty-state copy.

    They need a calmer surface, not new ideas.

---

## 1. The uniform template (applies to every admin, settings and account page)

### 1.1 Frame: one per area, never two

| Area | Frame | Hidden there |
|---|---|---|
| Member app | site shell (`02` §1.2) | — |
| **Admin** (`/admin/*`) | **console frame**: own left sidebar, own 48 px top row (breadcrumb · ⌘K · site status · avatar), no Dock, no AI button, no member tab bar | Dock, AI FAB, top-bar icons, member tab bar |
| **Settings/Account** (`/settings/*`, `/theme`) | member shell, but the content uses the settings layout (§1.3); Dock allowed | AI FAB hidden (it overlaps the Save row on phones today) |
| **Auth & system** (`/auth`, `/reset/*`, 404, 500, 503, private mode) | bare page: mark top-left, mode switch top-right, nothing else | everything |

Why this split:
- Clerk folded its "Configure" tab into a sidebar where "settings moved to the feature they control", with `[` to collapse and ⌘K "Find" ([Clerk](https://clerk.com/changelog/2026-11-23-dashboard-sidebar.md)).
- Vercel's sidebar is "resizable or collapsible" and becomes "a floating bottom bar … for one-handed use" on phones ([Vercel](https://vercel.com/changelog/new-dashboard-navigation-available)).
- On phones the admin gets **its own** bottom bar with four items: Dashboard, Users, Moderation, More.

### 1.2 Page anatomy (admin and settings)

```
┌ breadcrumb row 48px: Admin / People / Users                 [⋯ page menu] ┐
│ Title (serif 28/32)                               [Primary action] (max 1) │
│ One sentence, muted, ≤ 90 characters                                       │
│ Tabs (underline, optional)                                                 │
├────────────────────────────────────────────────────────────────────────────┤
│ Content in a width class: narrow 720 · default 1080 · full                 │
└────────────────────────────────────────────────────────────────────────────┘
```

- **Width classes** follow Supabase: `small` for "settings, forms, and focused configuration", `default` for lists, tables and detail pages, `full` for logs, code and charts ([Supabase layout](https://supabase.com/design-system/docs/ui-patterns/layout)).
  - Users, Audit and Site map: `full`.
  - Dashboard, Sources, Live, Runners, Authored, Moderation and Announcements: `default`.
  - Site, AI, Voice, Staff and System: `small` or `default`.
  - All Settings pages: `small`.
- **Tabs** sit directly under the header, aligned top-left, as a sibling of the header and never inside it ([Supabase layout](https://supabase.com/design-system/docs/ui-patterns/layout)).
- **The "Public" pill moves.** It sits once in the sidebar header as **Site status: Public · Private · Maintenance**, which links to Site. It is not repeated on 15 pages.

### 1.3 Building blocks (only these, on every page)

| Block | Use | Source to adapt |
|---|---|---|
| **Section** | A group of settings. Horizontal on ≥ 1024 px: 240–280 px summary (title + one line) on the left, one solid box on the right. Stacked on phones. No icon in the header. | Supabase `PageSection` horizontal ([layout](https://supabase.com/design-system/docs/ui-patterns/layout)) |
| **Row** | One setting: title + description left, control right; hairline between rows inside the box | shadcn `Field orientation="responsive"` + `FieldContent`/`FieldTitle` ([Field](https://ui.shadcn.com/docs/components/base/field)) |
| **Entity row** | A thing with one or two actions (provider, runner, source, judge account, session, invite). More than two actions go into a ⋯ menu; labels are Verb + Noun ("Remove runner") | Geist Entity ([entity](https://vercel.com/geist/entity)), shadcn `Item` ([item](https://ui.shadcn.com/docs/components/base/item)) |
| **Stat strip** | 2–4 numbers on one solid strip with hairline dividers (as Sources does now). Not four separate cards. | current `SourcesSection` strip |
| **Table** | Rows of the same shape with a column worth comparing | Geist Table ([table](https://vercel.com/geist/table)); openstatus data-table-filters (MIT, checked) ([docs](https://data-table.openstatus.dev/docs/introduction.md)) |
| **Note** | Inline, persistent message next to what it describes. No dismiss; one action at most. | Geist Note ([note](https://vercel.com/geist/note)) |
| **Empty** | Blank slate, no results, cleared, permission, error | Geist Empty State ([empty](https://vercel.com/geist/empty-state)), shadcn `Empty` ([empty](https://ui.shadcn.com/docs/components/base/empty)) |
| **Danger zone** | Last section of a page; for high-impact actions only | Primer delete ([delete](https://primer.style/product/scenario-patterns/delete)) |
| **Sheet** | Detail of a row (user, report, audit event, provider edit) from the right; full screen on phones | Base UI Drawer (see `05` §0) |

### 1.4 Status language (replaces every mono chip)

- **Form:** a 6 px dot plus sentence-case text in the interface face, 13 px, secondary ink:
  - `● Working`
  - `● Not set up`
  - `● Off`
  - `● Never synced`
  - `● Error: key refused`
- **Dot colours:**
  - ink-400 for neutral or off;
  - `state-success` for working;
  - `state-warning` for needs attention;
  - `state-error` for failing.
- **Rules:**
  - The text always carries the meaning (Primer: destructive intent must not rely on colour alone, [delete](https://primer.style/product/scenario-patterns/delete)).
  - No outline, no mono, no fill.
  - Roles ("Owner", "Admin") are plain text in the role column. No crown emoji, no badge.

### 1.5 Saving (one rule site-wide)

Follow Primer's split exactly ([Primer saving](https://primer.style/ui-patterns/saving)):

- **Save at once** for toggles, segmented controls and custom single selects. Show a small "Saved" in muted text beside the control for 1.5 s. No toast.
- **Explicit save** for text fields, checkbox groups, radio groups and native selects. Use one Save per section, at the section footer, labelled Verb + Noun: "Save profile", "Save voice limit".
  - Cancel shows only while the section is dirty ([Supabase forms](https://supabase.com/design-system/docs/ui-patterns/forms)).
  - Warn on `beforeunload` while anything is dirty.
- **Never mix the two kinds in one section.** Today Settings mixes them: editor font size is a select inside the same card as Save.
- **While saving:** the button stays labelled and shows a spinner plus "Saving…".
- **On error:** keep the input and show the error under the field ([Vercel guidelines](https://vercel.com/design/guidelines)).

### 1.6 Every page has every state

From Vercel's "All states designed: empty, sparse, dense, and error" and "No dead ends" ([guidelines](https://vercel.com/design/guidelines)):

| State | Spec |
|---|---|
| Loading | Skeleton with the exact final layout (row height kept, Primer). Show it after 150–300 ms and keep it at least 300–500 ms (Vercel). |
| Empty, first use | Geist "Informational": what it is, one Verb + Noun action, a "Learn more" link. Title Case title, sentence-case description that adds information ([empty](https://vercel.com/geist/empty-state)). |
| No results | Quote the query in curly quotes, plus "Clear filters". Wrap in `aria-live="polite"`. |
| Cleared | "Nothing to review." For queues only. |
| Permission | Full-page empty state for a route; Note for one tile. |
| Error | Plain sentence, copyable request ID, "Try again" ([empty](https://vercel.com/geist/empty-state); MDN's 503 example includes "a request ID for administrators", [MDN 503](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/503)). |
| Stale | Muted "Updated 3 min ago · Refresh" at the section's top right, instead of a Refresh button in every panel header. |
| Partial | Each section loads alone. One failed section never blanks the page. |

### 1.7 Phone (≤ 640 px) rules for all of these pages

- Breadcrumb collapses to "‹ Users". Today it wraps to two lines on every phone shot.
- Title 24/28.
- Rows stack: title, description, then the control full width.
- **Tables:**
  - Primer suggests "removing less important columns" ([data table](https://primer.style/product/components/data-table/guidelines)), and Supabase hides columns below md ([tables](https://supabase.com/design-system/docs/ui-patterns/tables)).
  - **Users, Audit and Moderation become an Entity list on phones:** avatar, name, one line of meta, a status dot, a ⋯ menu.
- **No floating buttons over content.** The AI FAB covers content on every phone admin shot.
- Inputs at least 16 px text, so iOS does not zoom ([Vercel guidelines](https://vercel.com/design/guidelines)).

---

## 2. Admin console, section by section

### 2.0 Console shell

**Wrong now**

- The sidebar is a floating frosted slab with a "NexoraGuru" subtitle and a "Jump to a section ⌘K" pill.
- The System group is clipped (finding 2).
- "View as member" is a button-shaped slab.
- Group labels are 11 px bold.
- The member top bar, member breadcrumb, Dock and AI FAB are all present.

**Target**

- **Sidebar.**
  - Flat panel, one tone below content (Linear "a few notches dimmer", already in `05`), 240 px wide, scrolls independently.
  - Header: mark + "Admin" + **site status dot**.
  - Then a ⌘K "Find" row: Clerk names it "Find" ([Clerk](https://clerk.com/changelog/2026-11-23-dashboard-sidebar.md)).
  - Groups, sentence case, muted 12 px:
    - **Overview:** Dashboard.
    - **People:** Users, Staff access, Moderation.
    - **Content:** Problem sources, Authored problems (rename from "Add a problem", since it is a list), Announcements.
    - **Site:** Settings (rename "Site"), Site map, Live, Code runners.
    - **AI:** AI models, Voice recognition.
    - **System:** Server health, Audit log.
  - Footer: avatar row ("@owner · Owner"), then "Back to NexoraGuru" (replaces "View as member"; it is a link).
- **Collapse.** `[` collapses the sidebar to a 56 px icon rail, and hover opens it for a moment (Clerk).
  - Source: shadcn `sidebar-07` "collapses down to icons" ([blocks](https://ui.shadcn.com/blocks/sidebar)).
  - Starter: shadcn-admin (MIT, checked) already ships this shell plus auth, errors, settings, users and tasks features ([repo](https://github.com/satnaing/shadcn-admin), [features tree](https://github.com/satnaing/shadcn-admin/tree/main/src/features)).
- **Top row.** 48 px: breadcrumb · spacer · "Find ⌘K" · notifications for staff (moderation count) · avatar. No member icons.
- **Phone.** A sheet sidebar from the ☰ button, plus a bottom bar with four items: Dashboard, Users, Moderation, More.
- **States.**
  - A section the staff member cannot see is not listed at all.
  - Opening its address directly gives a full-page "You don't have access to this section" with one link, "Back to Dashboard".

### 2.1 Dashboard (overview)

**Wrong now**

- Four separate stat cards with "– new" and "– 0%" delta chips that mean nothing on day one.
- Two charts of four ticks each, with mono axis labels.
- "Site health" is a box holding four more boxes.
- "Database budget" is buried at the bottom right.
- The Dock overlaps the cards.

**Target**

The page must answer one question, as Grafana says: "A dashboard should tell a story or answer a question" and "should reduce cognitive load" ([Grafana](https://grafana.com/docs/grafana/latest/visualizations/dashboards/build-dashboards/best-practices/)). Plausible's bar: "all the important stats on one single page … No menus to dig through" ([Plausible](https://plausible.io/simple-web-analytics)).

The question here is **"Is NexoraGuru healthy and growing, and does anything need me?"**

1. **"Needs you" line.** It appears only when non-zero and lists open reports, failing runners, providers in error, and the database over 80%. Each item is a link: "3 reports waiting · 1 runner failing". When everything is fine, one muted line reads "Nothing needs you."
2. **One stat strip.** Members · Active today · Code judged (30 d) · GATE answers (30 d). Each shows a value, then a delta in text ("+12 vs previous 30 days"), and the delta is hidden while there is no previous period. NumberFlow animates the value (MIT 0.6.2, checked on npm).
3. **One chart.** Sign-ups and active members in a single area chart with a 30 d / 90 d / 12 m segmented control. Both series in ink at different opacities (`05` §8.2). Clerk rebuilt its overview around user growth: new, reactivated, retained ([Clerk overview](https://clerk.com/changelog/2025-05-28-redesigned-dashboard-overview)).
4. **Two columns of Entity lists.**
   - **Recent sign-ups:** avatar, name, joined, five rows, "All users →".
   - **Budgets:** database rows read and written, Live GB, AI tokens today, voice minutes. Each budget is one row with a 4 px meter and a tabular "2.8 M of 500 M · 1%". This follows Vercel's usage pattern: summary, then a table per product with "included" amounts ([Vercel usage](https://vercel.com/docs/limits/usage)).

**States**

- **Day one, no data:** the chart shows a flat baseline and a Note: "Charts fill in after a few days of activity."
- **A failed tile:** that tile alone shows "Couldn't load · Try again".

**Phone:** the strip becomes 2×2, the chart takes full width, and the lists stack.

### 2.2 Users (table) and user panel

**Wrong now**

- **Filters:** five selects in a bordered toolbar box, one truncated ("Joined any t…").
- **Count and export:** "1 user" floats loose; "Export CSV" is a quiet link.
- **Rows:**
  - a crown emoji and a cartoon avatar;
  - mono outlined "Owner" and "Online" chips;
  - a green presence dot on the avatar and a second "Online" chip, which repeats the same fact.
- **Phone:** filters take 3 rows and the table is cut at "Role".

**Target**

- **Toolbar, one line.**
  - Search on the left, with the hint "Search name, username or email…" ending in an ellipsis ([Vercel guidelines](https://vercel.com/design/guidelines)).
  - Then **"+ Filter"**: Linear's filter model, where you press F, pick a property, and get a formula chip like "Role is Admin", "Status is either of Suspended, Banned" or "Joined before 1 Dec". Operator and value are each clickable ([Linear filters](https://linear.app/docs/filters)).
  - Right side: "View" (column visibility, density 36/44 px) and a ⋯ page menu with "Export CSV…".
  - All of it is in the URL, so a link reproduces the view (Linear; Vercel "Deep-link everything").
  - Code source: openstatus **data-table-filters**, MIT (LICENSE checked: "Copyright (c) 2024 OpenStatus"). It has checkbox, input, slider and time-range filters, a command filter input, and a row-detail sheet, and installs through the shadcn registry ([docs](https://data-table.openstatus.dev/docs/introduction.md)).
- **Columns:** checkbox · Member (avatar 24 + name + @username, email muted below) · Role (text) · Status (dot + text: Active, Online now, Suspended, Banned) · Joined · Last seen.
  - Joined and Last seen use short relative times under 7 days ("2m ago") and full dates after that ("14 Mar 2026") ([Geist table](https://vercel.com/geist/table)).
  - Numbers are tabular.
  - Unknown values: Geist says "—" and Primer says leave blank ([Geist](https://vercel.com/geist/table), [Primer](https://primer.style/product/components/data-table/guidelines)). Pick blank cells plus an `sr-only` "none", for screen readers.
- **Selection.**
  - A muted line: "3 of 120 selected" ([Supabase tables](https://supabase.com/design-system/docs/ui-patterns/tables)).
  - A **floating action bar** rises at the bottom: "3 selected · Verify · Suspend · Reset link · Export · ✕".
  - Source: Dice UI **Action Bar**, MIT (LICENSE checked). It is a WAI-ARIA toolbar with `role="toolbar"`, arrow keys inside the group and Esc to close, and it runs on Base UI ([Dice UI](https://www.diceui.com/docs/components/action-bar)).
- **Row click:** opens the **user sheet** (right side, 560 px; full screen on phones).
- **User sheet layout**, modelled on Clerk's user page (details, identifiers, metadata, then lock/ban/delete/impersonate) ([Clerk](https://clerk.com/docs/guides/dashboard/user-profile)) and Discourse's split of metadata, notes and actions ([Discourse](https://meta.discourse.org/t/a-new-review-queue-layout-with-all-new-features/388194/?tl=en)):
  - **Header:** avatar 48, name, @username, email (copy button), role text, status dot. Header actions: "Send reset link" plus ⋯ (Verify, Early access, Reset avatar, Sign out of all devices).
  - **Tabs:** Overview · Permissions · Activity · Sessions · History. Today the sheet has 13 stacked sections: At a glance, Active days, Bio, Joined, Role, Permissions, Account, Danger zone, Warn, Ban history, Recent submissions, Sessions, Admin history.
    - **Overview:** stat strip (solved, GATE answered, streak, last seen), active-days heat row, bio, joined.
    - **Permissions:** role select, then a permission table with three states per permission (Role default / Granted / Revoked) as a segmented control, like the Site map control.
    - **Activity:** recent submissions as an Entity list.
    - **Sessions:** device, browser, place (country), last active, Revoke ([GitHub sessions](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/viewing-and-managing-your-sessions)).
    - **History:** admin actions on this member, a warn/ban timeline, and staff notes.
  - **Danger zone**, at the end of Overview:
    - Warn, Suspend and Ban, each with a reason field.
    - Delete, with typed confirmation of the username, because it is permanent and wide-impact. Primer reserves typed confirmation for exactly that case ([Primer delete](https://primer.style/product/scenario-patterns/delete)).
    - Suspend is the reversible alternative and is offered first (Primer: "offer [a reversible alternative] alongside permanent deletion").
- **Reset link flow:** "Send reset link" opens a small dialog:
  - "Email it to them" if email is set up;
  - otherwise "Copy link (valid 24 h)", with a monospace link field, Copy, and the line "Their other devices will be signed out when they use it".
  - This matches the AGENTS.md behaviour.
- **CSV export:**
  - A dialog: "Export 120 members as CSV. Includes username, name, email, role, verified, joined, last seen. This export is recorded in the audit log." Then [Export CSV].
  - With a filter on, the choice is between "Only the filtered 12" and "All 120". Vercel's usage CSV "matches the filtered view" ([Vercel usage](https://vercel.com/docs/limits/usage)).
- **States:**
  - Loading: 10 skeleton rows.
  - No results: "No members match “ravi”" with a Clear filters action.
  - More than 200 rows: virtualised (already noted in `05`).

### 2.3 Staff access

**Wrong now**

- An explainer box "How it works", then a "Give someone access" box with a full-width username field and an outlined button.
- An "Owner 1" group with a mono "Owner" badge and a lone "+" on the right.

**Target**

- **Header action:** "Add staff member" opens a dialog: username combobox (search members), role, then the sections they may open.
- **Table:** member · role · access summary ("All sections" / "6 of 15 sections") · last admin action · ⋯ (Edit access, Remove from staff).
- **Edit access:** a sheet with the **permission matrix**. Rows are admin sections, grouped like the sidebar; columns are None / View / Change as a segmented control; "Role default" is the reset link. This mirrors Linear moving admin lists into "data-rich tables" ([Linear](https://linear.app/changelog/2024-12-18-personalized-sidebar)).
- **The explainer** becomes one muted line under the title: "The server checks every request; a hidden section stays shut even by address."
- **States:**
  - Your own row is read-only, with a "You" tag in text.
  - Empty: "Only you have staff access", with "Add staff member".

### 2.4 Moderation queue

**Wrong now**

- Underline tabs (Open, Resolved, Dismissed, All) over a big boxed empty state with an icon tile.

**Target** (Discourse's consolidated review queue: "Filters sit across the top … Each reviewable has a consistent detail view" with metadata, notes and actions, plus an Insights tab: times flagged, trust level, prior flags ([Discourse](https://meta.discourse.org/t/a-new-review-queue-layout-with-all-new-features/388194/?tl=en)))

- **Layout:** a list on the left (420 px) and the detail on the right. On phones, list then full-screen detail.
- **List row:** kind (Post, Comment, Message, Profile) · excerpt (2 lines) · reported by N · reason · age.
- **Filters:** Status (Open default) · Kind · Reason, as chips in the URL.
- **Detail:**
  - the reported content, quoted in a reader block with context: the post before it in the thread;
  - **Insights:** times reported, author's join date, prior reports, prior actions;
  - **Notes:** staff-only;
  - **Actions:** **Remove content**, **Keep (dismiss report)**, **Warn author…** and **Suspend author…**.
- **Action labels** are explicit verbs and objects. Discourse users complained about Yes/No ambiguity ("Approving or rejecting what? The flag or the post?", [thread](https://meta.discourse.org/t/approving-or-rejecting-what-the-flag-or-the-post/115299/3?tl=en)).
- **Keyboard:** J/K to move, R to remove, D to dismiss. Each action has a 5-second Undo (Vercel: "Require confirmation or provide Undo with a safe window").
- **States:**
  - Cleared: "Nothing to review." with "Last report resolved 2 h ago" (Geist "Cleared" variant).
  - Error: request ID and Try again.

### 2.5 Problem sources (importers)

**Wrong now**

- **Repetition:** a stat strip (good), then a second header box repeating "Problem sources".
- **Each judge is a tall row with:**
  - a chevron;
  - a mono "Never synced" chip;
  - two outlined buttons (Test, Sync now) plus a lavender toggle;
  - a description sentence;
  - "0 problems · 0 statements saved".
- The Dock covers rows.

**Target**

- Keep the stat strip: "6 of 11 on · 0 problems shown · 0 statements saved".
- **Table** (rows share a shape and the counts are worth comparing):

  | Columns | Detail |
  |---|---|
  | Judge | monochrome logo (Simple Icons, CC0), name |
  | Status | ● Synced 2 h ago, ● Never synced, ● Failing |
  | Problems | tabular |
  | Statements | tabular |
  | Last sync | time |
  | On | switch; saves at once |
  | ⋯ | Sync now, Test connection, Rename…, Backfill…, Topics… |

- **Row click** opens a sheet with the description, sync log, gaps and topics. These are today's `SourceGaps`, `SourceTopics` and `SourceBackfill`.
- **Page action:** "Sync all".
- **States:**
  - Syncing: an inline progress line in the row ("Syncing · 1,240 of 9,800"), never a modal.
  - Test failed: a red dot plus "Couldn't reach Codeforces (timeout)" and a "View log" link.

### 2.6 Authored problems ("Add a problem")

**Wrong now**

- The section is named after an action.
- A box headed "Your problems" with a lavender "New problem", then a big empty box with an icon tile.

**Target**

- Rename to **Authored problems**. Header action: "New problem".
- **Table:** title · status (Draft, Checking, Live, with a dot) · tests · languages passing as "5 of 5" in text · last edit · author.
- The editor stays its own full page (`/admin/author/:id`, `AuthorProblemPage`), with a left outline (Statement, Tests, Checker, Editorial, Solutions) and a right "Readiness" list. Each item is a check row ("C++ passes 24 of 24 tests"), and "Publish" stays disabled until all pass, with the reason on hover and inline (Vercel: "Don't pre-disable submit… surface validation"; here the gate is a real server rule, so the reason must be stated in text).
- **Empty:** Geist "Informational". "No Authored Problems Yet": "Write a statement, tests and solutions in five languages; it goes live only when every solution passes every test." Then "New problem".

### 2.7 Announcements

**Wrong now**

- A form card with Banner/Broadcast tabs.
- **Five colour dots** (lavender, blue, green, amber, pink): the rainbow-per-item pattern AGENTS.md forbids.
- An expiry select, a Pin toggle with a crown icon, and a full-width lavender "Post banner".
- The "Posted" box is half-empty.

**Target**

- **Header action:** "New announcement" opens a sheet with:
  - Kind: Banner (the bar above every page) or Notification (to everyone), each as a choice card ([Field](https://ui.shadcn.com/docs/components/base/field) choice-card pattern);
  - Message (required) and Title (optional);
  - Link: "/contests or https://…";
  - **Tone:** Info / Success / Warning, the three state meanings only, never decorative colours;
  - Ends: Never / 1 day / 1 week / custom;
  - Pin (switch);
  - a **live preview** of the actual banner bar in both modes;
  - [Post banner] or [Send notification].
- **Page body:** an Entity list. Each row shows the kind, message, tone dot, "Live · ends in 3 d" or "Ended", the author, and a ⋯ menu (Edit, End now, Delete…).
- **Before sending to everyone,** a confirmation: "Send to 4,210 members? This cannot be unsent." Use a simple dialog, not a typed one (Primer: single resource, simple dialog).
- **Empty:** "Nothing posted yet".

### 2.8 Site settings (Site → private mode, early access, sign-ups, maintenance, email, appearance control, iPad Notes shortcut, sections)

**Wrong now**

- **Private mode** is a hero-sized box with a serif 22 px title, an icon tile, a toggle, an underlined link, three icon bullets, and a mono-like counter "67/280".
- **Early access and Sections** sit side by side as unequal boxes. One holds a big "No invites yet" empty state; the other is mostly empty with an outlined "Open the Site map" button.
- **Email, Appearance Control and iPad Notes shortcut** are below the fold.
- **"Appearance Control"** copy says "Manage the unified Light & Dark UI, typography, tabs, and corners", which conflicts with a two-theme site.

**Target:** a narrow (720) page, with sub-navigation as tabs: **General · Access · Email · Appearance · Integrations**.

- **General**
  - Site status: Public / Private / Maintenance, as a segmented control that saves at once.
  - Private: the "coming-soon line" textarea with explicit save and a character count "67 of 280" in muted text, not mono. "Preview the page ↗" opens a static preview.
  - Maintenance: the banner text plus, separately, a **full maintenance mode** that serves 503 with `Retry-After`. Google says to serve 503 with Retry-After for short closures and never 403/404, and to keep robots.txt reachable ([Google](https://developers.google.com/search/docs/crawling-indexing/pause-online-business)). MDN says 503 pages "shouldn't usually be cached" ([MDN](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/503)). The admin row should say: "Serves a 503 page with a 'back at' time; search engines keep your pages."
- **Access**
  - Sign-ups: Open / Invite only / Closed.
  - Early access: an Entity list of invites (username or email, note, invited by, ⋯ Revoke), with "Invite…" as the section action.
  - "Sections" becomes one row: "Who sees each part of the site → Site map".
- **Email**
  - Provider (Brevo / Resend / Off) as a choice card.
  - The key as a **sealed key field**: after saving it shows "•••• a1b2 · Replace key… · Remove", never the value. This follows Stripe's live-key rule: shown "one time before you save it … you can't reveal it later" ([Stripe keys](https://docs.stripe.com/keys)).
  - Sender name and address, then "Send a test email to me".
  - **States:** ● Working (last sent 3 h ago) · ● Key refused · ● Off ("Members see: email isn't set up; ask staff for a link").
- **Appearance (site default)**
  - Only what survives the two-theme decision: default mode (Dark/Light), default accent if one is kept (§3.2), and "Let members change it" (switch).
  - Remove materials, texture strength, corners and fonts from the admin once the owner approves §3.2.
- **Integrations**
  - The iPad Notes Shortcut link field plus a "How to make it" link (`docs/hand/NOTES_SHORTCUT.md`).
  - The GitHub OAuth app (the "Not set up on this site yet" text in Settings → Platforms points here).
  - Web Push keys status (read-only: "● Ready").

### 2.9 Site map

**Wrong now**

- An explainer box with a 4-term legend plus two more paragraphs, then a "Find a part" field with two outlined buttons.
- A deep tree where **every row** repeats a 4-option segmented control plus a "Code" button: noisy at 66 subjects.

**Target**

- **Header:** the explainer becomes one sentence. The legend moves into the segmented control's tooltip, and a "What these mean" disclosure goes under the title.
- **Toolbar:** search ("Digital Logic, Messages, Moderation…"), a filter "Show: All / Changed from Everyone", Expand all, and Collapse all as icon buttons with labels.
- **Tree table:** name + path (mono path is code, so allowed) · visibility · ⋯ (Open code ↗, Copy path).
- **Visibility display:** a row that is "Everyone" shows plain muted text. The segmented control appears **only on hover or focus**, or when the row is not "Everyone". The page then reads as a quiet list with the exceptions standing out.
- **Rule** (keep, and state inline when blocked): a child can never be more open than its parent. The disabled options get a tooltip: "Courses is Staff only, so this can't be Everyone."
- **States:**
  - A change saves at once with "Saved" beside the row.
  - The audit log records it.
  - Error: the row reverts, with "Couldn't save · Try again" (optimistic update with rollback, [Vercel guidelines](https://vercel.com/design/guidelines)).

### 2.10 Live (Cloudflare / LiveKit / direct, usage)

**Wrong now** (it already has tabs: Overview, Connections, Rules, Rooms, Test)

- The overview header box "New rooms now use Direct" carries a Refresh button.
- The stat box has huge unlabeled numbers.
- Three provider cards hold mono "Not set up" chips, key-value lists, an empty meter, and a footnote hidden under the Dock.

**Target**

- **Overview**
  - A Note at the top: "New rooms use **Direct** (Cloudflare and LiveKit aren't set up). Direct holds 5 devices a room." Action: "Set up Cloudflare".
  - Stat strip: Rooms open · Devices in them · Room size limit.
  - **Provider comparison as a 3-column table, not 3 boxes.** Rows: Status, Free amount, Your limit, Used this month (with meter), Beyond free, People at once. Columns: Cloudflare, LiveKit, Direct. The current order is shown as "1st, 2nd, 3rd" in the header.
  - The footnote "Estimates from what devices report…" sits under the table as muted text with links to the pricing pages.
- **Connections:** one Section per provider, with sealed key fields (§2.8), "Test connection", and status.
- **Rules:** order (a drag list with handles and keyboard ↑/↓), monthly limits, and parts of Live as switches.
- **Rooms:** a table of open rooms (code, kind, host, devices, mode, started, ⋯ End room…).
- **Test:** keep "Runs in this browser", with a result list of each check: camera → server → back, and audio.
- **Month by month:** a bar chart in ink, with the free line as a dashed rule.

### 2.11 Code runners (judge)

**Wrong now**

- **Three boxes:**
  - "Where code runs", with a yellow mono "Public only" chip;
  - "Our runners", with a lavender Add runner and an empty line;
  - "Public runners", with "Check for new versions".
- Each public runner row has green mono "Working" chips and lavender toggles.

**Target**

- A Note: "Code runs on free public runners only. Add your own (Piston or Judge0) for speed and for Clojure, PowerShell, Groovy and Nim." Action: "Add runner".
- Section **Our runners:** a priority list (drag), Entity rows with URL, status dot plus latency ("● 120 ms"), languages count, a sealed password, and ⋯ (Test, Edit, Remove…).
- Section **Public runners:**
  - Table columns: name · status · compilers (tabular) · list read (time) · On (switch).
  - Section-level action: "Check for new versions".
  - The rule "a newer version is used only after it passes a test program" stays as muted helper text.
- **Health:** a 24 h tracker per runner (1 px-gap bars).
  - Source: Tremor **Tracker**, copy-paste ([Tracker](https://tremor.so/docs/visualizations/tracker)). The copy-paste blocks are MIT: tremor-blocks LICENSE "The MIT License (MIT) Copyright (c) 2025 Tremor Labs, Inc.", made free after Vercel's acquisition ([Vercel](https://vercel.com/blog/vercel-acquires-tremor)).
  - Licence note: the main `tremorlabs/tremor` repo is **Apache-2.0**, which is also free. Note which file came from which licence.

### 2.12 AI models (providers, sealed keys, per-feature slots)

**Wrong now**

- **Five stacked boxes,** each with an icon and paragraph header: Which AI, Providers, Models, Per feature, Budget.
- The yellow mono "Off" chip.
- Three "Not set" selects with no context.

**Target**

- **Top Note** (state): "AI is off: no provider is set. Groq, Gemini, OpenRouter, Cerebras and Mistral have free tiers." Action: "Add provider".
- **Providers:**
  - Entity rows: name · base URL (muted) · key "•••• a1b2" · status ("● Answering · 340 ms", "● Key refused", "● Rate-limited until 14:20") · ⋯ (Test, Replace key…, Remove…).
  - **Add provider** is a sheet: presets (choice cards for Groq, Gemini, OpenRouter, Cerebras, Mistral, Custom OpenAI-compatible), base URL prefilled, key field, then "Test and save".
  - Stripe's pattern for secrets: shown once, never revealed, rotate rather than reveal ([Stripe keys](https://docs.stripe.com/keys)).
- **Models:** a table of slots. Columns: Slot (Main, Fast, Fallback) · Model (combobox grouped by provider) · Last test · Test.
- **Per feature:** a table. Rows: tutor, Guru, explain-back, second-solve and others. Columns: feature · uses (Main or an override) · model. "Main" shows as muted text, so overrides stand out.
- **Budget:** one Row: "Tokens per person per day", a number field, explicit Save, and muted "Empty = server default (200,000)".
- **Usage:** a small "Today" strip: tokens used, people, failovers. Link to Dashboard → Budgets.

### 2.13 Voice recognition (STT chain)

**Wrong now**

- The order box has a 3-line explainer, a nested bordered toggle box, an empty line, and a **native `<select>`** "Choose…" with a stray "+".
- Then a 3-line terms paragraph.
- "Fair share" is a box with one number field, and "Save" floats alone, overlapped by the AI FAB.
- "Natural voice" is cut off.

**Target**

- **Section "Order":**
  - Switch "Arrange automatically" (saves at once), with one line of description.
  - A **chain list**: numbered rows. Each row shows the service, a status dot, this month's use as a meter of its free limit, accuracy (answers/failures, reported confidence), median latency, and ⋯ (Keys…, Move up/down, Turn off, Remove…).
  - When automatic is on, the drag handles hide and an "Order set by results" note appears.
  - The last row is always the fixed "This device's own recognition (always free)", which explains the fallback without a paragraph.
- **"Add service":** a combobox, then a sheet with the key, the owner name (required, unique), and the consent checkbox with the exact terms sentence. "Add another person's key" sits inside a service's sheet, as now.
- **Section "Fair share":** "Minutes per student per day" with explicit Save.
- **Section "Natural voice":** the TTS settings, same row pattern.
- **Section "Test":** record clips (existing).
- **Rule:** the terms sentence on several accounts appears **once**, as a Note in the Add-key sheet where the decision is made (Vercel: "Don't place critical persistent warnings in an empty state").

### 2.14 Server health (system) — including "sign everyone out"

**Wrong now**

- **Four stat cards,** two with progress bars.
- "The server" is a box of six boxes.
- **"Database"** repeats the budget from the Dashboard.
- **"Data":** an Export CSV that duplicates Users.
- "Sign everyone out" is at the bottom, under the Dock.

**Target**

- **Stat strip:** Up for (8 min, since 21:16) · Memory (312 MB, machine 13%) · Load 1 min (1.23 on 4 CPUs) · Sessions (6, 1 online).
- **Section "Server":** a description list (Geist "Description: static key/value metadata", [entity](https://vercel.com/geist/entity)): version, mode, Node.js, machine, heap, load 1/5/15. No boxes per value.
- **Section "Services":** a status list with a 24 h Tracker per item: API, database (Turso, Mumbai), push, email, judge, Live. Each row: service · state text · latency · last check.
- **Section "Database budget":** one meter per row plus the "Projected from 9 min…" caveat and "Top queries by rows read" as a disclosure table. Remove it from the Dashboard (the Dashboard links here).
- **Remove "Data / Export users"** from this page. Export lives in Users (⋯ → Export CSV…). One place only.
- **Danger zone** (owner only, last section, separated by space, not a red box):
  - **"Sign everyone out":** "Ends every session on every device, except this one." Button "Sign everyone out…" opens a dialog that asks you to type `sign out everyone` and has a confirm button labelled **"Sign everyone out"** ([Primer delete](https://primer.style/product/scenario-patterns/delete): typed confirmation for wide-impact irreversible actions; confirm button names the action).

### 2.15 Audit log

**Wrong now**

- A boxed filter bar (select, two inputs) over a big boxed empty state. No columns or detail visible.

**Target**

- **Toolbar:** "+ Filter" chips for Actor, Action, Target and Date range. Search by target. ⋯ → "Export CSV…" (the export itself is audited, as Vercel logs `auditlog.export.requested`/`downloaded`) ([Vercel audit](https://vercel.com/docs/audit-log)).
- **Table** (full width): time (relative, exact on hover) · actor (avatar + @name) · action as a sentence ("Changed role of @ravi to Admin"), not a code; the code `user.role.updated` shows in the detail · target · from (country + IP, muted).
- **Row sheet:** every field Vercel exports (`timestamp`, `action`, actor, `location`, `user_agent`, `request_id`, **`previous` → `next`**), rendered as a **before/after diff** ([Vercel audit](https://vercel.com/docs/audit-log)). GitHub's security log offers the same qualifiers and JSON/CSV export ([GitHub](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/reviewing-your-security-log)).
- **States:**
  - No events yet: "Admin actions will appear here."
  - No results: "No actions match your filters", with Clear filters.
  - Retention line: "Kept for N days."

---

## 3. Member settings, Appearance and account pages

### 3.1 Settings (`/settings`)

**Wrong now** (see finding 7)

- "Contents" rail with Roman numerals; "Part I" kicker; the whole page is one long scroll.
- Inset input wells with inner shadow; frosted cards.
- **Gamer copy:** "arena", "players", "permanent-ish".
- **Save buttons:** a Save in the Platforms card overlapping the Dock, and "Save profile" under the FAB.
- **Platforms:** five judges each with an input and a lavender Link button. GitHub says "the owner adds a GitHub OAuth app first", which is an admin problem shown to members.
- **Preferences:** a checkbox-in-box grid for word wrap, minimap and bracket colours; daily goal as 6 boxed number buttons with "Steady climb."; a voice radio list with a Kokoro download; Guru on device; "Bharat Code Speech" consent.
- **Danger zone:** Sync and Export (harmless) beside a filled salmon "Reset all progress".

**Target**

The structure is Linear's account area (Account: personal settings, notifications, preferences) ([Linear](https://linear.app/changelog/2024-12-18-personalized-sidebar)) and shadcn-admin's settings feature (profile, account, appearance, notifications, display) ([tree](https://github.com/satnaing/shadcn-admin/tree/main/src/features/settings)). The settings sidebar search follows Raycast's "⌘F … search across extensions, commands, and settings" ([Raycast 0.59](https://www.raycast.com/changelog/macos/0-59.md)) and is the site's ⌘K scoped to settings.

| Page (left nav, 200 px; phone: list → page) | Sections |
|---|---|
| **Profile** | Picture (upload, remove), display name, username (with "Changing it breaks old links to your profile" instead of "permanent-ish"), bio (280), links. Explicit "Save profile". |
| **Account & security** | Email (verify state); **Password** (change… sheet with `current-password`/`new-password`); **Passkeys** (list + "Add a passkey"; web.dev: offer to create one after a password sign-in, [web.dev](https://web.dev/articles/passkey-form-autofill)); **Sign-in methods** (Google, GitHub: Connected · Disconnect… / Connect); **Devices** (sessions list: device, browser, place, last active, "This device", Revoke, and "Sign out of other devices"). |
| **Notifications** | Linear's model: channels (On this site, Push to this device, Email) each with a dot for enabled, then grouped types per channel (Messages, Mentions and replies, Calls, Live lectures, GATE daily question, Review queue due, Announcements) ([Linear notifications](https://linear.app/docs/notifications)). Push: the toggle asks the browser only when switched on (web.dev "double permission", never on load, [web.dev](https://web.dev/articles/push-notifications-permissions-ux)); if the browser blocked it, show a Note with "how to allow it in your browser". Email digest: Immediately / Daily / Off. Quiet hours. |
| **Judge accounts** (was Platforms) | Entity rows per judge: logo, name, state ("Not linked" / "@tourist · 1,240 solved · synced 2 h ago" / "Verifying: submit the code to …"), action "Link…" opens a sheet with the verify steps; ⋯ Sync now, Unlink…. GitHub row hidden until the owner sets the OAuth app (no admin text to members). |
| **Editor** | Default language, font size, tab size, judge time limit (selects, save at once as custom selects); word wrap, minimap, bracket colours (switches, save at once). |
| **Learning** | Daily goal (segmented 1·2·3·5·8·10, saves at once, no "Steady climb." label), GATE paper (CSE/DA), first day of week. |
| **Voice & Guru** | Voice (radio cards: Best available · Natural Indian voice · Kokoro on this device [Download 90–330 MB…] · This device's voice) + "Try the voice"; Guru on this device (state Note when the GPU can't: "This browser can't use the graphics chip…"); Bharat Code Speech (consent, its own subsection with the 18+/guardian checkbox). |
| **Appearance** | → §3.2 (inline here, the `/theme` page stays as a deep link). |
| **Dock** | Pins (sortable list with checkbox per item, max shown), position (bottom/left), names (show/hide). Remove magnify and colour icons (§3.2). |
| **Privacy** | Profile visibility (Everyone / Signed-in members / Friends), who can message you, show online status, show on leaderboards, handwritten solutions default (private until shared). |
| **Data** | Export my data (JSON) · Sync solved from judges. |
| **Danger zone** (last, inside Data or own) | Reset all progress… (typed confirmation "reset my progress", reversible alternative noted: "Export your data first"); Delete account… (typed username, 2-step like GitHub's repo delete: consequences list → type → confirm, [GitHub](https://docs.github.com/en/repositories/creating-and-managing-repositories/deleting-a-repository)). Buttons are neutral with red text, not filled salmon; the dialog's confirm uses the danger style with its verb label (Primer). |

**Desktop layout**

- 200 px settings nav: a search at the top, then pages grouped "Account" (Profile, Account & security, Notifications, Privacy), "App" (Appearance, Dock, Editor, Learning, Voice & Guru, Judge accounts) and "Data".
- Content at 720 px. Sections are horizontal (summary left, box right).
- **Each page is its own URL** (`/settings/notifications`) so Back works and links can deep-link (Vercel "Deep-link everything").

**Phone:** a settings list as the first screen, like iOS. Tapping opens the page with "‹ Settings". Sections stack.

**Copy**

- No "arena", "players" or "climb".
- Sentence case.
- Each description adds information.

**States**

- Saved: inline "Saved".
- Errors: under the field.
- Linked judge verifying: a progress Note with the exact step.
- Push unsupported, for example iOS outside a home-screen app: Note "Add NexoraGuru to your Home Screen to get alerts".

### 3.2 Appearance (`/theme`) — shrink to two modes plus very few options

**Wrong now**

- A mode pair, a tone pair per mode, a box material grid per mode with strength, then "Make it yours":
  - accent and text colour;
  - interface, heading and reading fonts;
  - corners and drawings;
  - Dock position, bar, size, names, magnify, colour icons and hide.
- Also "Reset" plus a preview card.
- About 25 decisions on one page.

**Target:** the whole page fits one screen.

1. **Mode:** two large cards, **Dark** and **Light**. Each is a *real* miniature of the home page, rendered live from the same components at 0.25 scale, not an illustration. Saves at once.
2. **Accent:** at most 5 swatches. This needs the owner's call: the round-1 "Ink" direction proposes one accent only. In that case drop this row entirely, which is the recommendation.
3. **Text size:** Small / Default / Large (segmented). Raycast's Interface Size is exactly this ([Raycast](https://manual.raycast.com/settings.md)); so is Linear's font size ([Linear](https://linear.app/docs/account-preferences)).
4. **Reduce motion:** System / On.
5. **Underline links:** switch. Linear offers it as an accessibility preference ([Linear](https://linear.app/docs/account-preferences)).

**Removed** (owner sign-off needed, because they are AGENTS.md rules today):

- tones (Indigo night/Graphite, Frost/Paper): pick one per mode;
- box materials and texture strength;
- the three font choices;
- corners and "drawings";
- the Dock's bar, size, magnify and colour icons (the Dock moves to Settings → Dock with only pins, position and names).

Code fonts stay in Settings → Editor.

**States:** while a change applies, the mini previews update live. There is no Save and no Reset, because each control saves at once and the defaults are obvious.

### 3.3 Desktop app (Settings → Desktop app, and `/download`)

**Target**

- **Page `/download`** (members and visitors), after Linear's download page: title, one line, then platform cards (macOS, Windows, Web) each with one button ([Linear download](https://linear.app/download)). Improve on Linear by **detecting the visitor's platform** and making that card the primary one; the existing `lib/desktopApp.ts` already orders by the visitor's computer.
- **Shown on each card:** version, size, minimum OS, "Updates itself".
- **Inside the app:** Settings → Desktop app shows the current version, "Check for updates", "Open links in the app" (switch; Linear has the same, [prefs](https://linear.app/docs/account-preferences)), launch at login, and the notification badge.

---

## 4. Landing, sign-in, sign-up, forgot and reset, error and system pages

### 4.1 Sign-in and sign-up (`/auth`) — the "unique and superb" brief

**Keep** (it is already right): one ink button per screen, Light/Dark only, the trust line "Passwords are hashed; links work once", the browser hand-off for the desktop app (AGENTS.md).

**Wrong now**

- **The left card:**
  - frosted glass on a faint grid;
  - a boxed mark tile;
  - **tabs and a link** for the same switch;
  - "@" and key icon adornments;
  - a username (not email) identifier.
- **The right column:**
  - three green checkmark bullets;
  - a "Get the app" capsule;
  - a 560 px screenshot where nothing can be read.
- The layout is a generic SaaS split.

**Target concept: "The proof page"**

The one thing NexoraGuru owns is *worked solutions, written once in ink*.

**Layout, desktop:**
- **Two unequal halves on one paper surface.** No card, no glass, no grid.
- **Left column, 400 px, vertically centred:**
  - **the one-line NG mark** at 40 px. It writes itself **once** on first load (`LogoMark interactive`), which AGENTS.md already allows on sign-in; it is still under reduced motion.
  - The serif title "Sign in" or "Create your account", 32/36.
  - One muted line: "Pick up exactly where you stopped."
- **Right half, a still "plate":**
  - **today's GATE daily question, typeset**, with its year and marks: the real question, the real options, and the worked solution's first line set in the serif;
  - a caption "From GATE CSE 2019 · one of 3,987 past questions with checked solutions";
  - one quiet link, "See it solved after you sign in".
- **The plate changes once a day.** It is true (it uses the existing daily question), still (nothing moves), and unique to the site: no other product's sign-in teaches something. It replaces the illegible screenshot and the checkmark list.
- The "Get the app" capsule moves under the plate as a single text link, "Get the desktop app", detected per platform and hidden on phones (as now).

**Form, in order:**
1. **Continue with Google**, then **Continue with GitHub**: full-width neutral buttons with monochrome glyphs. Vercel orders Email, Google, GitHub, then Passkey ([Vercel login](https://vercel.com/login)); for students, Google comes first.
2. A hairline with "or".
3. **Email or username** (one field):
   - `autocomplete="username webauthn"`;
   - `spellcheck="false"`;
   - `autocapitalize="none"`;
   - a label above, never the placeholder as the label ([web.dev sign-in](https://web.dev/articles/sign-in-form-best-practices)).
   - On load, call `navigator.credentials.get({ mediation: 'conditional' })` with an AbortController, after checking `getClientCapabilities().conditionalGet` ([web.dev passkeys](https://web.dev/articles/passkey-form-autofill)).
4. **Password**:
   - `autocomplete="current-password"`;
   - a "Show password" text button (`type="button"`, toggles to "Hide password");
   - "Forgot password?" right-aligned on the label row ([web.dev](https://web.dev/articles/sign-in-form-best-practices)).
5. **[Sign in]**: the one ink button. It stays enabled and shows "Signing in…" while working.
6. A muted line: "New to NexoraGuru? **Create an account**". Remove the tabs.
7. Under it, quiet: "Sign in with a passkey" (a GitHub-style text link), which aborts the conditional request first and then calls an explicit `get()`.

**Two-step option.** Show the identifier first and the password on the next step. This is web.dev's alternative for phones so the keyboard does not cover the button ([web.dev](https://web.dev/articles/sign-in-form-best-practices)). If built, **always** go to step 2, whether or not the account exists. That keeps AGENTS.md's "never reveal whether an account exists".

**Sign-up form:**
- Fields: name (optional), username, email, password.
- `new-password`, no "confirm password", and inline rules that do not block generated passwords.
- Reject breached passwords (HIBP k-anonymity range API, free) ([web.dev sign-up](https://web.dev/articles/sign-up-form-best-practices)).
- Optional email code: **input-otp** (MIT, 1.5.0; LICENSE checked "Copyright (c) 2024 Guilherme Rodz"). It is one real input with `autocomplete="one-time-code"` and paste support, and it handles password-manager badges ([repo](https://github.com/guilhermerodz/input-otp)).

**After a password sign-in:** offer "Create a passkey for next time" once, and stop asking if it is dismissed (web.dev "avoid excessive passkey creation prompts").

**States**

| State | What shows |
|---|---|
| Error | Inline under the field: "That username and password don't match." Focus moves to the first error. |
| Rate-limited | A Note: "Too many tries. Try again in 2 minutes." |
| Account suspended | A full panel with the reason and an appeal link. |
| OAuth returning | The mark plus "Finishing sign-in…". |
| Desktop app hand-off | "Continue in your browser" with the one-time pass. |
| Private mode | The sign-in page stays reachable (as now). |

**Phone:** one column. The plate shrinks to a one-line "Today's question: GATE CSE 2019 · Q17" link under the form. The form sits top-aligned so the keyboard never covers the button.

### 4.2 Forgot password (`/auth?mode=forgot`)

**Now:** good structure; the same glass card.

**Target**
- Same page and plate.
- Title "Reset your password". One field, "Email or username". [Send reset link].
- **After submit, always:** "If an account matches, we've sent a link to its email. It works once, for 30 minutes."
  - "Didn't get it?" offers a resend with a 60 s countdown, and a line "Email not set up here? Ask a NexoraGuru staff member for a link."
  - OWASP's cheat sheet requires the same answer whether or not the account exists, plus rate limiting ([OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet)).
- **With email off on the site:** say so plainly before the field (AGENTS.md).

### 4.3 Reset (`/reset/<token>`)

**Now:** expired state seen. A glass card, a boxed info icon note, and a white button "Ask for a new link".

**Target states**

| State | Content | Action |
|---|---|---|
| **Valid** | "Choose a new password", with `new-password` autocomplete and rules as plain text. | [Save password] |
| **Success** | "Password changed. Your other devices were signed out." | [Sign in], prefilled with the username |
| **Expired or used** | "This link has expired. Reset links work once, for a short time." Plus a muted line: "Sent by NexoraGuru staff? Ask them for a new one." | [Send a new link] (goes to forgot, prefilled if known) |
| **Invalid** | Same as expired, with no detail. | — |

### 4.4 404 / 500 / maintenance (503) / private mode

**404, wrong now** (finding 10): the full frame, a game, stale links ("Today", "Library"), a lavender primary.

**404 target**
- **Bare page** (no member frame). If signed in, a slim top row with only the mark and avatar.
- **Content, 560 px column:**
  - mark;
  - "404" in muted tabular numerals;
  - serif title "This page isn't here.";
  - one line with the path in code: "Nothing at `/notfound-xyz`. It may have moved.";
  - **"Did you mean"**: up to 3 nearest real routes, by edit distance over the route list plus the lesson search index (`lib/lessonSearch.ts`), as Entity links;
  - a search field (shadcn `Empty` has exactly this "search field on a 404 page" example, [empty](https://ui.shadcn.com/docs/components/base/empty));
  - buttons: [Go home], ink and primary; "Report a broken link" as a text link that prefills a report.
- **Drop the binary-search puzzle.** Owner's call: it is clever, but it is the "childish" register the brief rejects.
- **Old addresses** keep redirecting through `Moved` (AGENTS.md), so real 404s are rare.

**500 / unexpected error**
- Title "Something broke on our side." Line "We've been told. Try again in a moment."
- [Try again] and [Go home].
- A copyable request ID ([Geist empty](https://vercel.com/geist/empty-state), [MDN](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/503)).
- Static HTML served by the server, so it works when the app bundle fails.

**Maintenance (503)**
- **Static HTML,** no app bundle, and **not cached**.
- Title "NexoraGuru is being updated." Line "Back by 21:30 IST" (from the admin field), which feeds `Retry-After`.
- A link to the status line or announcements.
- Mark and mode only ([Google](https://developers.google.com/search/docs/crawling-indexing/pause-online-business), [MDN](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/503)).

**Private mode ("Coming soon")**
- **Remove `nx-pointer` and `nx-dots`, and stop the looping mark.** It writes once, then rests. This matches the AGENTS.md stillness rule.
- **Content:**
  - mark;
  - serif "Coming soon";
  - the admin's line;
  - for signed-out visitors, "Staff sign in", as a quiet text link;
  - for signed-in people without access, "Signed in as @x · Sign out".
- The server-drawn twin (`src/authz/coming-soon.js`) must match pixel for pixel.

### 4.5 Landing (`/`, unsigned)

Not captured unsigned in this pass: `d_.png`, `l_.png` and `p_.png` show the signed-in home. Re-capture signed out. Direction stays as `07` Concept A.

One addition that ties the landing to sign-in: use the **same "plate" component** (a typeset real question or trace) as the hero's still picture, so landing → sign-in reads as one continuous document. Every number on it must stay true (AGENTS.md).

---

## 5. Component sources for these pages (licences checked 2026-12-16)

| Need | Use | Licence (how checked) |
|---|---|---|
| Admin shell, settings feature, error pages, auth pages | satnaing/shadcn-admin | MIT (raw LICENSE "Copyright (c) 2024 Sat Naing") |
| Sidebar collapse to icons | shadcn `sidebar-07`; settings-in-dialog `sidebar-13` | MIT (shadcn) |
| Settings rows | shadcn `Field` (Base UI build), `Item`, `Empty` | MIT |
| Filterable tables with URL state and row sheet | openstatus data-table-filters | MIT (raw LICENSE "Copyright (c) 2024 OpenStatus") |
| Bulk action bar | Dice UI Action Bar (Base UI) | MIT (raw LICENSE "Copyright (c) 2024 Sadman Sakib") |
| Uptime and health strips | Tremor Tracker (copy-paste; tremor-blocks) | MIT (raw LICENSE.md "Copyright (c) 2025 Tremor Labs, Inc."). The `tremorlabs/tremor` npm repo is Apache-2.0, also free. |
| Dashboard template reference | tremorlabs/template-dashboard | MIT (raw LICENSE.md) |
| Animated numbers in stat strips | @number-flow/react 0.6.2 | MIT (npm field; raw LICENSE "Maxwell Barvian") |
| One-time code field | input-otp 1.5.0 | MIT (npm field; raw LICENSE) |
| Judge and language glyphs | Simple Icons | CC0 (see `05` §7) |
| Sign-in blocks (current source) | Tailark "Veil" | AGENTS.md says MIT. **The raw LICENSE was not found at `tailark/blocks/main` this pass; re-check before copying more.** |

Not verified (search budget spent): PostHog's settings layout and a Retool counter-example. Grafana is cited only for its dashboard rules.

---

## 6. Build order and checks

1. **Console frame:** own sidebar, top row, phone bar, Dock and FAB hidden, status in the sidebar. This fixes findings 1, 2 and 12 across 15 pages at once.
2. **The block kit:** Section, Row, Entity, Stat strip, Note, Empty, Danger zone, status dot. Replace `Panel` in `components/admin/kit.tsx` with them, and delete the mono `Chip`.
3. **Admin pages in this order:**
   - Users with the user sheet;
   - Moderation;
   - Dashboard;
   - AI;
   - Voice;
   - Site (tabs);
   - Live;
   - Runners;
   - Sources;
   - System;
   - Audit;
   - Staff;
   - Site map;
   - Announcements;
   - Authored.
4. **Settings split into URL pages,** then Notifications, Devices and Passkeys (new server work: the passkey tables and a sessions list per member).
5. **Appearance shrink.** Owner sign-off first, because AGENTS.md rules (tones, materials, fonts) change.
6. **Auth "proof page",** reset and forgot states, then 404, 500, 503 and private mode as static or bare pages.
7. **Checks per page:**
   - `node scripts/site/crawl.cjs` at 360 px, dark and light;
   - axe at 0 violations;
   - the Dock and FAB covering nothing;
   - every state in §1.6 reachable in Storybook or a dev query flag (`?state=empty|error|loading`);
   - re-take the light screenshots with the stored mode cleared (finding 6).

---

## Sources (all opened 2026-12-16)

**Product changelogs and docs**
- Vercel: [new navigation](https://vercel.com/changelog/new-dashboard-navigation-available), [rollout](https://vercel.com/changelog/dashboard-navigation-redesign-rollout), [usage](https://vercel.com/docs/limits/usage), [audit log](https://vercel.com/docs/audit-log), [login](https://vercel.com/login), [Tremor acquisition](https://vercel.com/blog/vercel-acquires-tremor)
- Vercel Geist and guidelines: [Table](https://vercel.com/geist/table), [Empty State](https://vercel.com/geist/empty-state), [Entity](https://vercel.com/geist/entity), [Note](https://vercel.com/geist/note), [Web Interface Guidelines](https://vercel.com/design/guidelines)
- Linear: [settings and admin tables](https://linear.app/changelog/2024-12-18-personalized-sidebar), [filters](https://linear.app/docs/filters), [notifications](https://linear.app/docs/notifications), [account preferences](https://linear.app/docs/account-preferences), [download](https://linear.app/download), [team owners](https://linear.app/changelog/2025-12-17-team-owners)
- Clerk: [dashboard sidebar](https://clerk.com/changelog/2026-11-23-dashboard-sidebar.md), [overview redesign](https://clerk.com/changelog/2025-05-28-redesigned-dashboard-overview), [user profile page](https://clerk.com/docs/guides/dashboard/user-profile)
- Supabase: [layout](https://supabase.com/design-system/docs/ui-patterns/layout), [forms](https://supabase.com/design-system/docs/ui-patterns/forms), [tables](https://supabase.com/design-system/docs/ui-patterns/tables), [project settings move](https://supabase.com/changelog/37655-dashboard-navigation-updates-project-settings)
- Stripe: [API keys](https://docs.stripe.com/keys), [customer page layout](https://support.stripe.com/questions/updates-to-the-customer-detail-page)
- Cloudflare: [unified navigation](https://developers.cloudflare.com/changelog/post/2026-10-12-unified-dashboard-navigation/), [Cloudflare One navigation](https://developers.cloudflare.com/changelog/new-cloudflare-one-navigation-and-product-experience/)
- Railway: [new dashboard layout](https://railway.com/changelog/2026-03-20-new-dashboard-layout)
- PlanetScale: [side navigation](https://planetscale.com/changelog/side-navigation)
- GitHub: [security log](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/reviewing-your-security-log), [sessions](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/viewing-and-managing-your-sessions), [deleting a repository](https://docs.github.com/en/repositories/creating-and-managing-repositories/deleting-a-repository)
- Primer: [delete](https://primer.style/product/scenario-patterns/delete), [saving](https://primer.style/ui-patterns/saving), [data table](https://primer.style/product/components/data-table/guidelines)
- Raycast: [settings manual](https://manual.raycast.com/settings.md), [settings search 0.59](https://www.raycast.com/changelog/macos/0-59.md)
- Discourse: [new review queue](https://meta.discourse.org/t/a-new-review-queue-layout-with-all-new-features/388194/?tl=en), [approve/reject confusion](https://meta.discourse.org/t/approving-or-rejecting-what-the-flag-or-the-post/115299/3?tl=en)
- Grafana: [dashboard best practices](https://grafana.com/docs/grafana/latest/visualizations/dashboards/build-dashboards/best-practices/)
- Plausible: [one-page dashboard](https://plausible.io/simple-web-analytics)
- macOS 26 context: [MacRumors Tahoe features](https://www.macrumors.com/2025/09/24/all-the-new-macos-tahoe-features/), [Eclectic Light on Tahoe appearance](https://eclecticlight.co/2025/09/15/appearance-matters-get-tahoe-looking-in-better-shape/). Tahoe's Clear icon style made System Settings sidebar icons hard to tell apart, which is a warning against low-contrast glass in navigation.

**Auth, errors, web platform**
- web.dev: [sign-in form](https://web.dev/articles/sign-in-form-best-practices), [sign-up form](https://web.dev/articles/sign-up-form-best-practices), [passkey autofill](https://web.dev/articles/passkey-form-autofill), [push permission UX](https://web.dev/articles/push-notifications-permissions-ux)
- [OWASP forgot password cheat sheet](https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet)
- [MDN 503](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/503), [Google: pause a website](https://developers.google.com/search/docs/crawling-indexing/pause-online-business)
- [UXPin 404 best practices](https://uxpin.com/studio/blog/404-page-best-practices)

**Code**
- [shadcn-admin](https://github.com/satnaing/shadcn-admin) and its [features](https://github.com/satnaing/shadcn-admin/tree/main/src/features) and [settings](https://github.com/satnaing/shadcn-admin/tree/main/src/features/settings) folders
- shadcn: [Field](https://ui.shadcn.com/docs/components/base/field), [Item](https://ui.shadcn.com/docs/components/base/item), [Empty](https://ui.shadcn.com/docs/components/base/empty), [sidebar blocks](https://ui.shadcn.com/blocks/sidebar), [data table](https://ui.shadcn.com/docs/components/base/data-table)
- [openstatus data-table-filters](https://data-table.openstatus.dev/docs/introduction.md), [Dice UI Action Bar](https://www.diceui.com/docs/components/action-bar), [Tremor Tracker](https://tremor.so/docs/visualizations/tracker), [input-otp](https://github.com/guilhermerodz/input-otp)
- [WorkOS audit logs](https://workos.com/audit-logs): actor, event, target and date filters plus CSV
