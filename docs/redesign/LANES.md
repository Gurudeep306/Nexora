# Nexora Ink: two agents, one plan

On 2026-12-17 the owner split the redesign between two agents working at the same time. Both follow
`README.md`, `00-decisions.md`, `07-build-order.md` and the owner's answers in `OWNER-REVIEW.md`. This
file says **who builds what** and **who owns which files**, so the two never edit the same thing.

- **Lane C1, "the look"**: the agent that did phase 0. It owns the critical path (phases 1–3), then the
  learning, practice and GATE pages.
- **Lane C2, "the engine room"**: the second agent. It starts with server work and real bugs that don't
  need the new kit. Once phase 3 is merged, it builds the people, live, brand, account and admin pages.

---

## 1. Who builds what, in order

| Step | Lane C1 (the look) | Lane C2 (the engine room) |
|---|---|---|
| 1 | Phase 1: the `ui_ink` switch, tokens, fonts, `<Icon>`, banned-list lint, contrast test, screenshot rig (`01`) | **S1, counts.** One script and one server source for every number on the site, each naming its scope (OWNER-REVIEW fact 73). Fix every screen that shows a count, `client/index.html` OG alt text included. |
| 2 | Phase 2: the kit, every `components/sc` part, code theme, `/kit` gallery (`01`) | **S2, real bugs** (README §3 and the plan files): Solve's "Accepted" next to "differs", and "∅" shown for empty output; the dry run's empty stage; signed-out unknown addresses showing sign-in instead of a 404 (server and router logic only); the exam submit summary missing "Answered and marked for review". Each one gets a test. |
| 3 | Phase 3: the shell (sidebar, top bar, phone tab bar, ⌘K, page templates, states, toasts, Inbox panel, call pill) (`02`) | **S3, sign-in server** (`06` B6, B7, B1): password minimum 8 plus the Pwned Passwords range check; passkeys with SimpleWebAuthn (table, routes, tests); "Stay signed in on this computer"; the real 503 maintenance mode (`06` D). Server and tests only; the screens come in phase 4. |
| 4 | Phase 6: Home, Welcome, Explore (`03`) | **S4, server APIs the plans add for later screens**: Inbox (read, snooze, clear, bulk; `05`), Saved (one list of every saved thing; `05`), reading position (`03` E), account deletion as the owner decided (OWNER-REVIEW 67), per-section admin addresses with redirects (`06` F). Each one gets a test. |
| 5 | Phase 7: Nexora Motion figure grammar, reader, subjects, Courses, skills, languages, AI and Engineering frames (`03`) | *Waits for phase 3 to merge.* Then phase 4: brand, the mark with the vermilion stop, loader, sign-in and every auth state (`06` A, B) |
| 6 | Phase 8: problems, sets, Solve, submissions, contests, workshop (`04` §2) | Phase 5: the landing (`06` C) |
| 7 | Phase 9: every GATE page and the exam console (`04` §3) | Phase 11: Community, Messages, quick chat, Inbox page, Saved (`05`) |
| 8 | Phase 10: profile, milestones, analytics, share card, gamification changes (`04` §4) | Phase 12a–c: Live, lecture, calls, tablet board, handwriting, video recorder and player, Guru, voice (`05`) |
| 9 | | Phase 12d–f: settings, Appearance and the saved-look migration, admin console, system pages, emails, OG images, favicons, PWA, desktop window, print (`06`) |
| 10 | **Phase 13, the flip**: only after both lanes are done, and only with the owner's separate yes. Lane C1 runs it; Lane C2 reviews it. | |

If a lane finishes its column early, it takes the next unstarted row from the bottom of the other
lane's column. First, it writes "C1 → C2" or "C2 → C1" in that row of the status table (§3) and merges
that change, so the other lane sees it.

---

## 2. Who owns which files

| Area | Owner | The other lane |
|---|---|---|
| `client/src/theme/`, `client/src/styles/`, `client/src/components/sc/`, `components/layout/` (the shell), `components/icon/`, fonts, the `ui_ink` switch and `useInk()`, `scripts/redesign/banned.mjs`, `tests/theme-contrast.test.js` | **C1** | Uses them and never edits them. If C2 needs a change, it writes a row in §4 (Asks). |
| `client/src/motion/`, `client/src/learn/`, `pages/gate/`, `client/src/gate/`, practice and Solve pages, `client/src/dryrun/` (look only) | **C1** | C2 may fix *logic* bugs there in S2 (small, tested). If a C1 pull request on the same file is open, C2 asks first. |
| `src/routes/auth.js`, `src/password-reset.js`, new `src/passkeys*.js`, `src/email.js`, maintenance and 503, site counts (`scripts/site/counts*.mjs`, the counts endpoint) | **C2** | Calls them and never edits them. |
| New server routes and tables for Inbox, Saved, reading position, account deletion and admin addresses | **C2** | Uses them. |
| Social, live, explain, hand, voice and Guru client code; `components/brand/`; `pages/AuthPage.tsx`; landing; settings; admin pages | **C2** (from step 5) | C1 doesn't touch them. |
| `AGENTS.md`, `docs/redesign/*.md` | Both | Edit only your own lines. Before merging, merge `main` in and keep both sides. |

---

## 3. Status (each lane updates its own rows in the pull request that changes them)

| Item | Lane | State | Pull request |
|---|---|---|---|
| Phase 0, approvals | C1 | done | Gurudeep306/Nexora#418 |
| Phase 1 | C1 | next | |
| Phase 2 | C1 | | |
| Phase 3 | C1 | | |
| S1, counts | C2 | in review | Gurudeep306/Nexora#420 |
| S2, real bugs | C2 | done | Gurudeep306/Nexora#422 |
| S3, sign-in server | C2 | in review: S3a passwords (this pull request), S3b passkeys #424, S3c 503 maintenance #426; "stay signed in" next | |
| S4, server APIs | C2 | | |
| Phase 4 | C2 | waits for phase 3 | |
| Phase 5 | C2 | | |
| Phase 6 | C1 | | |
| Phase 7 | C1 | | |
| Phase 8 | C1 | | |
| Phase 9 | C1 | | |
| Phase 10 | C1 | | |
| Phase 11 | C2 | | |
| Phase 12a–c | C2 | | |
| Phase 12d–f | C2 | | |
| Phase 13, the flip | C1 | owner's yes needed | |

---

## 4. Asks between the two lanes

Write a row when you need something in the other lane's files. The other lane answers in its next pull
request. Never edit the other lane's files yourself.

| Date | From → To | Ask | Answer |
|---|---|---|---|
| 2026-12-17 | C3 (T2) → C2 | Member search and who-to-follow show the "deleted-member" account (`src/account-delete.js` GHOST). Please filter it with `notHiddenSql(col)` / `isHiddenMember(name)` from `src/members/hidden.js` in `GET /api/user/search` (`src/routes/auth.js`; the copy in `src/server.js` is shadowed by it), and in `src/routes/social.js` search, suggestions and member lists, with a test like `tests/hidden-members.test.js`. | |
| 2026-12-17 | C3 (T2) → C2 | "Private profile" (04 §4.3) is stored in `member_profile.private` and enforced by the new `/api/profile/:username/*` routes. The old profile routes still show a private member's activity to others: please return the locked answer from `GET /api/profiles/:username/showcase` (and leave out `last_seen`) when `hiddenFromViewer({ get }, req, username)` from `src/routes/profile.js` is true. | |
| 2026-12-17 | C3 (T2) → C3 (T1) | `GET /api/gate/leaderboard` (`src/routes/gate-me.js`): leave the deleted-member account out with `notHiddenSql("<table>.username")` from `src/members/hidden.js`. | |

---

## 5. Rules for both lanes

1. Before starting an item, fetch `main`, read this file and check the open pull requests, so two
   sessions never build the same thing.
2. Use one item per pull request (split big ones). Titles: `Nexora Ink <phase or S#>: <what>`.
3. Follow the checklist in `07-build-order.md` §3 and merge after green CI (HANDOFF §1). Update your row
   in §3 in the same pull request.
4. Before merging, merge `main` into your branch. If a conflict is in the other lane's files, keep their
   side and ask in §4.
5. Anything for the owner goes in `OWNER-REVIEW.md`. Don't stop to ask unless the action is
   irreversible, costs money or needs a permission the owner hasn't given.
