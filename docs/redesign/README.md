# Nexora Ink: the redesign of NexoraGuru

This folder is the complete plan for the final redesign of NexoraGuru. The owner asked for it on
2026-12-16. It covers every page, part and icon, signed in and signed out, including the hidden pages.

**The goal:** one premium, calm look with exactly two modes, black (**Ink night**) and white (**Paper**).
It should feel exclusive to NexoraGuru, never childish, cartoonish or "diagram-like", and still look right
in 30 years.

The agent who builds it is **Lane C** in `docs/engineering/HANDOFF.md`. Its rules on merging and
reviewing after the fact apply here too.

---

## 1. Reading order

Read everything in this order before writing any code.

| # | File | What it is | When to read |
|---|---|---|---|
| 1 | `/AGENTS.md` | The repository's rules. Where it disagrees with `00-decisions.md` on looks, this plan wins once the owner approves §4. Until the flip, the old rules still hold for the old look. | First |
| 2 | `00-decisions.md` | **The ruling document.** The idea, rulings D1–D45, the tokens for both modes, the banned list and what makes the look unique. If any other file disagrees, this one wins. | First |
| 3 | `07-build-order.md` | How to ship: the `ui_ink` switch, the phases 0–13, the checklist every pull request passes, the performance budget. | First |
| 4 | `01-foundations.md` | Tokens in code, fonts, the `<Icon>` wrapper and the Nexora Line icons, the kit (every `components/sc` part), the code theme, the `/kit` gallery, the lint and contrast tests. | Phases 1–2 |
| 5 | `02-shell.md` | Sidebar (248 / 56 / hidden, `⌘\` or `[`, hover peek), top bar, phone tab bar, ⌘K, shortcut sheet, page header and templates, empty / loading / error states, toasts, Inbox, call pill, AI panel frame. | Phase 3 |
| 6 | `03-learn.md` | Home, Welcome, Explore, Nexora Motion's figure grammar, the lesson reader, subject pages, Courses (index and map), skills, the languages, AI and engineering course pages. | Phases 6–7 |
| 7 | `04-practice-gate.md` | Problems, sets, Solve (every pane, dry run, editor), submissions, contests, every GATE page, the exam console (Calm and Classic), review, report, planner, notebook, leaderboards, profile, milestones, analytics. | Phases 8–10 |
| 8 | `05-social-live-ai.md` | Community, Messages, quick chat, notifications, Live (lobby, pre-join, stage, lecture, calls), the tablet teaching board, handwriting pad, video recorder and player, Guru and the voice parts. | Phases 11–12c |
| 9 | `06-brand-account-admin.md` | The mark and loader, sign-in and every auth state, landing, settings (every tab), Appearance, the admin console (every section), system pages, emails, OG images, favicons, PWA, desktop app window, print. | Phases 4, 5, 12d–f |
| 11 | `LANES.md` | Who builds what when two agents work at once, file ownership, status and asks. | First, if you are one of two Lane C agents |
| — | `perf-budget.md` | The performance budget measured on the phone profile (1h): the check (`npm run ink:budget`, `npm run ink:vitals`), the numbers with the switch off and on, and what is still over. | Before any change to fonts, the first load or a page's loading |
| 10 | `research/` | The evidence. `00-context.md` describes the site today. Files 01–17 are the research rounds, `18-critic-gaps.md` is the final critic. Read a file when a plan section points to it. | As needed |

Every plan file uses the same sections for each part: **Job**, **Today**, **Target layout** (with
wireframes), **Parts**, **Features**, **States**, **Motion**, **Accessibility**, **Data and API**,
**Build steps**, and **Done when**.

---

## 2. How to use this plan

1. Do phase 0 (§4 below): ask the owner every approval question in one message, record the answers in
   `OWNER-REVIEW.md`, and add a short "Nexora Ink (in progress)" section to AGENTS.md that points here.
2. Build the phases in `07-build-order.md`, in order: 1 → 2 → 3 first, then 4–12 in any order, then 13.
   Use one pull request per phase at least, and split big phases.
3. For each part, follow its plan section's **Build steps** exactly, and tick its **Done when** list in
   the pull request.
4. Everything new lives behind the `ui_ink` switch until phase 13, so members never see a half-old,
   half-new site.
5. **Research first (AGENTS.md):** every part starts from the published code the plan names. Pin the
   version, check the licence, and say in the pull request where each part came from. If a named source
   has changed since the plan was written (renamed, licence changed, archived), pick the closest MIT,
   ISC or Apache option and note it in `OWNER-REVIEW.md` → Notes.
6. **Keep every feature.** The redesign changes looks and placement, never silently what the site can
   do. Moved pages keep their old addresses as redirects.
7. When the plan is silent or wrong, decide by `00-decisions.md` §1 and §5, write down what you chose
   in `OWNER-REVIEW.md` → Notes, and carry on.

---

## 3. Things found broken during the research (fix while redesigning)

The final critic (`research/18-critic-gaps.md`) found real bugs, not just looks. Fix each one in the
phase that owns the page, with a test where one fits.

| Where | Problem | Phase |
|---|---|---|
| Light mode, every page | Cards render **darker** than the page (`#F4F4F4`–`#F8F8F8` on `#F9F9FC`), most likely greyed by the frost material. The sign-in box differs between desktop and phone. Nexora Ink fixes this with white cards and a shadow. Add a crawl check: **no box may be darker than the page in light mode**. | 1, 3 |
| Dark mode, ⌘K and the submit dialog | The backdrop **lightens** the page. It must dim it. | 2, 3 |
| Solve | Shows "Accepted" next to "differs from Sample 1", and "expected 15 but got ∅" when the program printed nothing. Show empty output as "(no output)" and make the verdict and the sample check agree. | 8 |
| Dry run | Shows an empty stage ("Nothing made yet on this step"), which AGENTS.md forbids. | 7, 8 |
| Signed out | Any unknown address shows the sign-in page, so visitors never see a 404. | 12f |
| Counts | The landing, past questions, Courses, the sign-in panel and AGENTS.md give different numbers (3,987 / 54 papers vs 3,792 / 51; 65 vs 66 vs 69 subjects; 1,394 vs 1,395 lessons). Every number must name its scope ("past questions with verified answers", "subject maps") and come from one server source. | 4, 5, 9 |
| Landing | The two feature pictures render as blank browser frames. | 5 |
| `client/index.html` | The OG image alt text still says "graph". | 12f |
| Captures | Light ⌘K, AI panel and exam-console error were captured in dark. The desktop lesson animation, "practice answered" and "practice solution" missed their target. The real sign-in with Google and GitHub buttons has never been captured. Retake all of these before redesigning those parts. | Before each |

---

## 4. Owner approvals (ask all of these in phase 0, in one message)

The plan is decided. These points change the owner's earlier rules in AGENTS.md or need the owner's
taste, so the agent must ask first. Each has a recommended answer.

| # | Question | Recommended |
|---|---|---|
| A1 | Retire, under the new look, these AGENTS.md rules: the 8 box materials and texture strength, FeatureFx, Specks, meteors, shine borders, `ui-neon`, the Dock, the tones (Indigo night, Graphite, Frost, Paper), accent and ink choices, and the "boxes are solid with `--ui-solid`" rule (Nexora Ink uses flat surfaces, D12–D14). | Yes |
| A2 | Base colours: blue-black ink `#0D0E12` / `#151922` on neutral white `#F9FAFB`, with no cream or warm tint (D1, D2). | Yes |
| A3 | A separate link colour (blue) for links, focus and the current item, and the vermilion stop used only as a dot (D3, D4). The old clay colour leaves the mark. | Yes |
| A4 | A serif (Newsreader) for reading lessons and notes, with a "Plain" switch in Appearance (D7). | Yes |
| A5 | Delete about 45 font packages and four icon packs. Lucide plus about 24 custom "Nexora Line" icons remain (D10, D21). | Yes |
| A6 | Replace the Dock with a collapsible left sidebar and a phone tab bar, and delete the floating AI button (Ask moves to the top bar) (D24, D25). | Yes |
| A7 | Facts instead of game rewards: remove XP, levels, quests, streak flames and "First Blood" from home and lists, and keep XP and level as one line on the Profile that can be hidden (D26). Rift levels stay in the data. | Yes |
| A8 | Difficulty shown in ink on one scale, never green, yellow or red (D27). | Yes |
| A9 | Retire the 32 cartoon avatars, and fall back to initials (D22). | Yes |
| A10 | Motion on sign-in: the mark writes itself once per session (1.1s), an exception to "nothing moves on sign-in" (D20, D37). The landing stays still except one stroke drawn once (D38). | Yes |
| A11 | Passwords: a minimum of 8 characters plus a check against known leaked passwords (k-anonymity, Have I Been Pwned's free range API, so the password never leaves the server in full) (D37). Existing accounts are asked only at their next password change. | Yes |
| A12 | Add passkeys (WebAuthn, free, through an MIT library) next to password, Google and GitHub. | Yes |
| A13 | Toasts only for undo and background events; errors show inline (D36). | Yes |
| A14 | The exam console gets two looks: Calm (default) and Classic (the real GATE colours) (D43). | Yes |
| A15 | The 404 page puzzle is dropped for a plain, well-set 404 page with search. | Yes |
| A16 | The admin console gets its own frame (own sidebar, no member top bar) (D40). | Yes |
| A17 | Merging: Lane C squash-merges its own pull requests after green CI, behind the `ui_ink` switch, under `HANDOFF.md` §1. | Yes |
| A18 | The flip (phase 13): turn `ui_ink` on for everyone and delete the old look. This is asked again, separately, when everything is ready. | Ask at the end |
| A19 | Any paid service: none is needed. The plan uses only free and open-source parts. If one ever seems needed, the agent stops and asks. | — |

**Also ask, in the same phase-0 message, every question from these sections:**

- `01-foundations.md` §15;
- `02-shell.md` §28;
- `03-learn.md`, its last section;
- `04-practice-gate.md`, its last section;
- `05-social-live-ai.md` §37;
- `06-brand-account-admin.md` §0.1 (O1–O11) and its Q list.

Group the questions by topic, give each one its recommended answer, and drop any that repeat A1–A19.
Where the owner does not answer a question, use the default its plan file gives, and note that in
`OWNER-REVIEW.md`.

---

## 5. What is not changing

- Features, data, addresses and APIs, except where a plan file adds a redirect.
- Nexora Motion stays the one animation library. Only its look changes (figure grammar, `research/12`).
- The exam console's behaviour, which mirrors the real GATE CBT.
- AGENTS.md's rules on security, private mode, tokens, push, voice zero-spend and tests.
